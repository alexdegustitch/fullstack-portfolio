package com.aleksandar.boxes;

import java.util.ArrayList;

public class HardPlayer {
    private static final HardPlayer INSTANCE = new HardPlayer();
    private int evaluationFunction = 0;
    private int depth = 6; // search depth for hard difficulty

    // Time management fields
    private static final long MAX_TIME_NANOS = 500_000_000; // 0.5 seconds
    private static long endTime;
    private static boolean timedOut;

    // Helper field for endgame strategies
    private boolean num0_found = false;

    private HardPlayer() { /* private to prevent external instantiation */ }

    public static HardPlayer getInstance() {
        return INSTANCE;
    }

    public CharIntPair playMove(int computerPoints, int playerPoints, int m, int n,
                                 ArrayList<Character> horizontalLines,
                                 ArrayList<Character> verticalLines,
                                 ArrayList<CharIntPair> availableMoves) {
        if (availableMoves == null || availableMoves.isEmpty()) {
            return null;
        }
        int horizontalCount = (m + 1) * n;
        int verticalCount = m * (n + 1);
        int totalEdges = horizontalCount + verticalCount;

        // 1. Check if the game can be finished by taking all remaining boxes (chain reaction).
        boolean[] finishState = new boolean[totalEdges];
        for (int i = 0; i < horizontalCount; i++) {
            finishState[i] = (horizontalLines.get(i) == 'F');
        }
        for (int j = 0; j < verticalCount; j++) {
            finishState[horizontalCount + j] = (verticalLines.get(j) == 'F');
        }
        for (int id = 0; id < totalEdges; id++) {
            if (!finishState[id]) {
                simulateFinishGame(id, finishState, m, n);
            }
        }
        boolean done = true;
        for (int id = 0; id < totalEdges; id++) {
            if (!finishState[id]) {
                done = false;
                break;
            }
        }
        if (done) {
            // If we can finish all boxes, take any immediate scoring move if available
            CharIntPair scoringMove = findRandomScoringMove(m, n, horizontalLines, verticalLines, availableMoves);
            if (scoringMove != null) {
                evaluationFunction++;  // we expect to score a box with this move
                return scoringMove;
            }
        }

        // 2. Determine how many safe moves remain
        int movesLeft = countSafeMoves(m, n, horizontalLines, verticalLines);
        if (movesLeft > 4) {
            num0_found = false;
            // If plenty of safe moves remain, take a random scoring move if available
            CharIntPair scoringMove = findRandomScoringMove(m, n, horizontalLines, verticalLines, availableMoves);
            if (scoringMove != null) {
                evaluationFunction++;
                return scoringMove;
            }
        } else if (movesLeft == 0) {
            // Chain phase – apply advanced strategy
            int moveId = advancedStrategy(m, n, horizontalLines, verticalLines);
            if (moveId >= 0) {
                CharIntPair move = (moveId < horizontalCount)
                        ? new CharIntPair('H', moveId)
                        : new CharIntPair('V', moveId - horizontalCount);
                // evaluationFunction was set in advancedStrategy for chain heuristic
                return move;
            }
        } else if (movesLeft == 4) {
            // Final moves scenario
            if (num0_found) {
                // If an empty square existed, play a normal move first
                num0_found = false;
                CharIntPair scoringMove = findRandomScoringMove(m, n, horizontalLines, verticalLines, availableMoves);
                if (scoringMove != null) {
                    evaluationFunction++;
                    return scoringMove;
                }
            } else {
                // Otherwise, use clever endgame strategy
                int moveId = cleverEndgameStrategy(m, n, horizontalLines, verticalLines);
                if (moveId >= 0) {
                    CharIntPair move = (moveId < horizontalCount)
                            ? new CharIntPair('H', moveId)
                            : new CharIntPair('V', moveId - horizontalCount);
                    return move;
                }
            }
        }

        // 3. No special-case move found – use minimax search with alpha-beta and time limit
        boolean[] state = new boolean[totalEdges];
        for (int i = 0; i < horizontalCount; i++) {
            state[i] = (horizontalLines.get(i) == 'F');
        }
        for (int j = 0; j < verticalCount; j++) {
            state[horizontalCount + j] = (verticalLines.get(j) == 'F');
        }
        timedOut = false;
        endTime = System.nanoTime() + MAX_TIME_NANOS;
        int evalStart = computerPoints - playerPoints;
        int bestValue = Integer.MIN_VALUE;
        CharIntPair bestMove = availableMoves.get(0);

        // Order moves by how many adjacent squares currently have one filled line (fewer = safer move)
        ArrayList<MoveOption> moveOptions = new ArrayList<>();
        for (CharIntPair move : availableMoves) {
            char dir = move.character();
            int idx = move.idx();
            if (Utility.getInstance().isMoveBad(n, m, dir, idx, horizontalLines, verticalLines)) {
                continue;
            }
            int onesCount = 0;
            ArrayList<Integer> neighborCounts = Utility.getInstance().countAdjacentFilled(m, n, idx, dir, horizontalLines, verticalLines);
            for (int count : neighborCounts) {
                if (count == 1) {
                    onesCount++;
                }
            }
            moveOptions.add(new MoveOption(move, onesCount));
        }
        if (moveOptions.isEmpty()) {
            // If every move is "bad", take the first available move (should not normally happen due to chain handling)
            CharIntPair fallback = availableMoves.get(0);
            evaluationFunction = evalStart;
            return fallback;
        }
        moveOptions.sort((a, b) -> Integer.compare(a.onesCount, b.onesCount));

        int alpha = Integer.MIN_VALUE;
        int beta = Integer.MAX_VALUE;
        for (MoveOption option : moveOptions) {
            if (timedOut) break;
            CharIntPair move = option.move;
            char dir = move.character();
            int idx = move.idx();
            int globalId = (dir == 'H') ? idx : (horizontalCount + idx);
            // Simulate this move
            state[globalId] = true;
            boolean scored = closesSquare(globalId, state, m, n);
            boolean nextIsMax = scored; // AI continues if scored, else opponent's turn
            int evalDelta = 0;
            if (scored) {
                evalDelta = 1;
            }
            int value = minimaxSearch(state, 1, nextIsMax, evalStart + evalDelta, alpha, beta, m, n, depth);
            state[globalId] = false;
            if (value > bestValue) {
                bestValue = value;
                bestMove = move;
            }
            if (value > alpha) {
                alpha = value;
            }
            if (beta <= alpha) {
                break;
            }
        }
        evaluationFunction = bestValue;
        return bestMove;
    }

    private int minimaxSearch(boolean[] state, int currentDepth, boolean isMaxTurn, int evalSoFar,
                              int alpha, int beta, int m, int n, int depthLimit) {
        if (System.nanoTime() > endTime) {
            timedOut = true;
        }
        if (timedOut) {
            if (currentDepth < depthLimit) {
                ArrayList<Chain> chains = findChains(m, n, state);
                int chainScore = calculateChainScore(chains);
                return isMaxTurn ? evalSoFar + chainScore : evalSoFar - chainScore;
            } else {
                return evalSoFar;
            }
        }
        boolean noMovesLeft = true;
        for (int id = 0; id < state.length; id++) {
            if (!state[id]) {
                noMovesLeft = false;
                break;
            }
        }
        if (noMovesLeft) {
            return evalSoFar;
        }
        if (currentDepth == depthLimit) {
            ArrayList<Chain> chains = findChains(m, n, state);
            int chainScore = calculateChainScore(chains);
            return isMaxTurn ? evalSoFar + chainScore : evalSoFar - chainScore;
        }
        if (isMaxTurn) {
            int bestVal = Integer.MIN_VALUE;
            for (int id = 0; id < state.length; id++) {
                if (state[id]) continue;
                state[id] = true;
                boolean scored = closesSquare(id, state, m, n);
                boolean nextIsMax = scored;
                int evalDelta = scored ? 1 : 0;
                int nodeValue = minimaxSearch(state, currentDepth + 1, nextIsMax, evalSoFar + evalDelta,
                                              alpha, beta, m, n, depthLimit);
                state[id] = false;
                if (nodeValue > bestVal) {
                    bestVal = nodeValue;
                }
                if (bestVal > alpha) {
                    alpha = bestVal;
                }
                if (beta <= alpha) {
                    break;
                }
            }
            return bestVal;
        } else {
            int bestVal = Integer.MAX_VALUE;
            for (int id = 0; id < state.length; id++) {
                if (state[id]) continue;
                state[id] = true;
                boolean scored = closesSquare(id, state, m, n);
                boolean nextIsMax = !scored;
                int evalDelta = scored ? -1 : 0;
                int nodeValue = minimaxSearch(state, currentDepth + 1, nextIsMax, evalSoFar + evalDelta,
                                              alpha, beta, m, n, depthLimit);
                state[id] = false;
                if (nodeValue < bestVal) {
                    bestVal = nodeValue;
                }
                if (bestVal < beta) {
                    beta = bestVal;
                }
                if (beta <= alpha) {
                    break;
                }
            }
            return bestVal;
        }
    }

    private CharIntPair findRandomScoringMove(int m, int n,
                                              ArrayList<Character> horizontalLines,
                                              ArrayList<Character> verticalLines,
                                              ArrayList<CharIntPair> availableMoves) {
        if (availableMoves.isEmpty()) return null;
        int startIndex = (int) (Math.random() * availableMoves.size());
        int count = 0;
        int index = startIndex;
        while (count < availableMoves.size()) {
            CharIntPair move = availableMoves.get(index);
            index = (index + 1) % availableMoves.size();
            count++;
            if (Utility.getInstance().isMoveGood(n, m, move.character(), move.idx(),
                                                 horizontalLines, verticalLines)) {
                return move;
            }
        }
        return null;
    }

    private int countSafeMoves(int m, int n,
                               ArrayList<Character> horizontalLines,
                               ArrayList<Character> verticalLines) {
        num0_found = false;
        int safeCount = 0;
        int horizontalCount = (m + 1) * n;
        int totalEdges = horizontalCount + m * (n + 1);
        for (int id = 0; id < totalEdges; id++) {
            boolean isFilled;
            if (id < horizontalCount) {
                isFilled = (horizontalLines.get(id) == 'F');
            } else {
                isFilled = (verticalLines.get(id - horizontalCount) == 'F');
            }
            if (isFilled) continue;
            int firstFilled = countAdjacentFilled(id, true, m, n, horizontalLines, verticalLines);
            if (firstFilled <= 1) {
                if (firstFilled == 0) num0_found = true;
                safeCount++;
            }
            int secondFilled = countAdjacentFilled(id, false, m, n, horizontalLines, verticalLines);
            if (secondFilled <= 1) {
                if (secondFilled == 0) num0_found = true;
                safeCount++;
            }
        }
        return safeCount;
    }

    private int advancedStrategy(int m, int n,
                                 ArrayList<Character> horizontalLines,
                                 ArrayList<Character> verticalLines) {
        ArrayList<Chain> chains = findChains(m, n, horizontalLines, verticalLines);
        evaluationFunction = calculateChainScore(chains);
        int num_closed = 0, num_half = 0, num_open = 0;
        int min_closed = Integer.MAX_VALUE;
        int min_half = Integer.MAX_VALUE;
        int sum_open = 0;
        for (Chain chain : chains) {
            switch (chain.getType()) {
                case Chain.CLOSED:
                    num_closed++;
                    if (chain.getSize() < min_closed) {
                        min_closed = chain.getSize();
                    }
                    break;
                case Chain.HALF_OPENED:
                    num_half++;
                    if (chain.getSize() < min_half) {
                        min_half = chain.getSize();
                    }
                    break;
                case Chain.OPENED:
                    num_open++;
                    sum_open += chain.getSize();
                    break;
            }
        }
        if (num_closed == 1 && min_closed == 3 && num_half == 0 && sum_open > 4 * num_open) {
            for (Chain chain : chains) {
                if (chain.getType() == Chain.CLOSED) {
                    return chain.getLines().get(1);
                }
            }
        }
        if (num_closed > 0) {
            for (Chain chain : chains) {
                if (chain.getType() == Chain.CLOSED && chain.getSize() < min_closed) {
                    return chain.getLines().get(0);
                }
            }
        }
        num_half = 0; num_open = 0; min_half = Integer.MAX_VALUE;
        for (Chain chain : chains) {
            if (chain.getType() == Chain.HALF_OPENED) {
                if (chain.getSize() < min_half) min_half = chain.getSize();
                num_half++;
            } else if (chain.getType() == Chain.OPENED) {
                num_open++;
            }
        }
        for (Chain chain : chains) {
            if (chain.getType() == Chain.HALF_OPENED && chain.getSize() == min_half) {
                if (chain.getSize() != 2 || num_half > 1 || (num_open == 0 && num_half == 1)) {
                    return chain.getStart_num();
                } else if (chain.getSize() == 2) {
                    return chain.getLast_num();
                }
            }
        }
        int min_open_size = Integer.MAX_VALUE;
        for (Chain chain : chains) {
            if (chain.getType() == Chain.OPENED && chain.getSize() < min_open_size) {
                min_open_size = chain.getSize();
            }
        }
        if (min_open_size != Integer.MAX_VALUE) {
            for (Chain chain : chains) {
                if (chain.getType() == Chain.OPENED && chain.getSize() == min_open_size) {
                    return chain.getLines().get(chain.getSize() - 1);
                }
            }
        }
        return -1;
    }

    private int cleverEndgameStrategy(int m, int n,
                                      ArrayList<Character> horizontalLines,
                                      ArrayList<Character> verticalLines) {
        int lastId = findLastMoveId(m, n, horizontalLines, verticalLines);
        if (lastId < 0) {
            return -1;
        }
        ArrayList<Integer> firstSq = getAdjacentLines(lastId, true, m, n);
        ArrayList<Integer> secondSq = getAdjacentLines(lastId, false, m, n);
        ArrayList<Integer> targetList;
        if (firstSq.isEmpty()) {
            targetList = secondSq;
        } else if (secondSq.isEmpty()) {
            targetList = firstSq;
        } else {
            boolean firstSquareWasEmpty = true;
            for (int neighborId : firstSq) {
                if (isLineFilled(neighborId, m, n, horizontalLines, verticalLines)) {
                    firstSquareWasEmpty = false;
                    break;
                }
            }
            targetList = firstSquareWasEmpty ? firstSq : secondSq;
        }
        boolean[] simState = new boolean[(m + 1) * n + m * (n + 1)];
        for (int i = 0; i < (m + 1) * n; i++) {
            simState[i] = (horizontalLines.get(i) == 'F');
        }
        for (int j = 0; j < m * (n + 1); j++) {
            simState[(m + 1) * n + j] = (verticalLines.get(j) == 'F');
        }
        Chain bestChain = null;
        int bestChainGain = Integer.MIN_VALUE;
        int bestMoveId = -1;
        for (int moveId : targetList) {
            if (simState[moveId]) continue;
            simState[moveId] = true;
            Chain chain = findSmallestCriticalChain(findChains(m, n, simState));
            if (chain != null) {
                int gain = (chain.getType() == Chain.OPENED) ? chain.getSize() - 1 : -chain.getSize();
                if (gain > bestChainGain) {
                    bestChainGain = gain;
                    bestChain = chain;
                    bestMoveId = moveId;
                }
            } else {
                bestChainGain = 0;
                bestMoveId = moveId;
            }
            simState[moveId] = false;
        }
        if (bestMoveId >= 0) {
            return bestMoveId;
        }
        return -1;
    }

    private boolean closesSquare(int lineId, boolean[] state, int m, int n) {
        ArrayList<Integer> firstSq = getAdjacentLines(lineId, true, m, n);
        if (!firstSq.isEmpty()) {
            boolean full = true;
            for (int neighbor : firstSq) {
                if (!state[neighbor]) {
                    full = false;
                    break;
                }
            }
            if (full) return true;
        }
        ArrayList<Integer> secondSq = getAdjacentLines(lineId, false, m, n);
        if (!secondSq.isEmpty()) {
            boolean full = true;
            for (int neighbor : secondSq) {
                if (!state[neighbor]) {
                    full = false;
                    break;
                }
            }
            if (full) return true;
        }
        return false;
    }

    private int countAdjacentFilled(int lineId, boolean firstSquare, int m, int n,
                                    ArrayList<Character> horizontalLines,
                                    ArrayList<Character> verticalLines) {
        ArrayList<Integer> neighbors = getAdjacentLines(lineId, firstSquare, m, n);
        int count = 0;
        for (int neighborId : neighbors) {
            if (neighborId < (m + 1) * n) {
                if (horizontalLines.get(neighborId) == 'F') count++;
            } else {
                int vid = neighborId - (m + 1) * n;
                if (verticalLines.get(vid) == 'F') count++;
            }
        }
        return count;
    }

    private int findLastMoveId(int m, int n,
                               ArrayList<Character> horizontalLines,
                               ArrayList<Character> verticalLines) {
        int horizontalCount = (m + 1) * n;
        int totalEdges = horizontalCount + m * (n + 1);
        for (int id = 0; id < totalEdges; id++) {
            boolean isFilled;
            if (id < horizontalCount) {
                isFilled = (horizontalLines.get(id) == 'F');
            } else {
                isFilled = (verticalLines.get(id - horizontalCount) == 'F');
            }
            if (!isFilled) continue;
            int firstTotal = countAdjacentIncludingSelf(id, true, m, n, horizontalLines, verticalLines);
            if (firstTotal < 2) {
                return id;
            }
            int secondTotal = countAdjacentIncludingSelf(id, false, m, n, horizontalLines, verticalLines);
            if (secondTotal < 2) {
                return id;
            }
        }
        return -1;
    }

    private ArrayList<Chain> findChains(int m, int n,
                                        ArrayList<Character> horizontalLines,
                                        ArrayList<Character> verticalLines) {
        boolean[] visited = new boolean[(m + 1) * n + m * (n + 1)];
        for (int i = 0; i < (m + 1) * n; i++) {
            visited[i] = (horizontalLines.get(i) == 'F');
        }
        for (int j = 0; j < m * (n + 1); j++) {
            visited[(m + 1) * n + j] = (verticalLines.get(j) == 'F');
        }
        return findChains(m, n, visited);
    }

    private ArrayList<Chain> findChains(int m, int n, boolean[] state) {
        ArrayList<Chain> chains = new ArrayList<>();
        int totalEdges = state.length;
        for (int id = 0; id < totalEdges; id++) {
            if (state[id]) continue;
            int num1 = countAdjacentFilled(id, true, m, n, state);
            int num2 = countAdjacentFilled(id, false, m, n, state);
            boolean loop = false;
            if (num1 == 2 && num2 == 2) {
                loop = isLoopChain(id, state, m, n);
                if (!loop) {
                    continue;
                }
            }
            Chain chain = new Chain();
            boolean firstOpen = (num1 == 0 || num2 == 0);
            boolean secondOpen = false;
            int firstId = id;
            state[id] = true;
            int currentId = id;
            while (true) {
                chain.getLines().add(currentId);
                int c1 = countAdjacentFilled(currentId, true, m, n, state);
                int c2 = countAdjacentFilled(currentId, false, m, n, state);
                if (c1 == 2) {
                    int nextId = findUnfilledNeighbor(currentId, true, state, m, n);
                    state[nextId] = true;
                    currentId = nextId;
                    continue;
                } else if (c2 == 2) {
                    int nextId = findUnfilledNeighbor(currentId, false, state, m, n);
                    state[nextId] = true;
                    currentId = nextId;
                    continue;
                }
                secondOpen = (c1 == 0 || c2 == 0);
                break;
            }
            for (int lineId : chain.getLines()) {
                state[lineId] = false;
            }
            if (loop) {
                chain.setType(Chain.OPENED);
                chain.setStart_num(firstId);
                chain.setLast_num(firstId);
            } else if (firstOpen && secondOpen) {
                chain.setType(Chain.OPENED);
            } else if (!firstOpen && !secondOpen) {
                chain.setType(Chain.CLOSED);
            } else {
                chain.setType(Chain.HALF_OPENED);
                if (firstOpen) {
                    chain.setStart_num(currentId);
                    chain.setLast_num(firstId);
                } else {
                    chain.setStart_num(firstId);
                    chain.setLast_num(currentId);
                }
            }
            chains.add(chain);
        }
        return chains;
    }

    private int calculateChainScore(ArrayList<Chain> chains) {
        int sum = 0;
        ArrayList<Chain> halfChains = new ArrayList<>();
        ArrayList<Chain> openChains = new ArrayList<>();
        for (Chain chain : chains) {
            if (chain.getType() == Chain.CLOSED) {
                sum += chain.getSize() + 1;
            } else if (chain.getType() == Chain.HALF_OPENED) {
                halfChains.add(chain);
            } else if (chain.getType() == Chain.OPENED) {
                openChains.add(chain);
            }
        }
        halfChains.sort((c1, c2) -> Integer.compare(c1.getSize(), c2.getSize()));
        openChains.sort((c1, c2) -> Integer.compare(c1.getSize(), c2.getSize()));
        for (int i = 0; i < halfChains.size() - 1; i++) {
            sum += halfChains.get(i).getSize();
        }
        if (!halfChains.isEmpty()) {
            int largestHalf = halfChains.get(halfChains.size() - 1).getSize();
            sum += openChains.isEmpty() ? largestHalf : (largestHalf - 2);
        }
        for (int i = 0; i < openChains.size() - 1; i++) {
            sum += openChains.get(i).getSize() - 3;
        }
        if (!openChains.isEmpty()) {
            int largestOpen = openChains.get(openChains.size() - 1).getSize();
            sum += largestOpen - 1;
        }
        return sum;
    }

    private int countAdjacentFilled(int lineId, boolean firstSquare, int m, int n, boolean[] state) {
        ArrayList<Integer> neighbors = getAdjacentLines(lineId, firstSquare, m, n);
        int count = 0;
        for (int neighborId : neighbors) {
            if (state[neighborId]) count++;
        }
        return count;
    }

    private int countAdjacentIncludingSelf(int lineId, boolean firstSquare, int m, int n,
                                           ArrayList<Character> horiz, ArrayList<Character> vert) {
        int count = 0;
        boolean isFilled = (lineId < (m + 1) * n)
                ? (horiz.get(lineId) == 'F')
                : (vert.get(lineId - (m + 1) * n) == 'F');
        if (isFilled) count++;
        count += countAdjacentFilled(lineId, firstSquare, m, n, horiz, vert);
        return count;
    }

    private ArrayList<Integer> getAdjacentLines(int lineId, boolean firstSquare, int m, int n) {
        ArrayList<Integer> neighbors = new ArrayList<>();
        int horizontalCount = (m + 1) * n;
        if (lineId < horizontalCount) {
            int row = lineId / n;
            int col = lineId % n;
            if (firstSquare) {
                if (row <= 0) return neighbors;
                int base = (row - 1) * (n + 1) + col;
                neighbors.add(horizontalCount + base);
                neighbors.add(horizontalCount + base + 1);
                neighbors.add(lineId - n);
            } else {
                if (row >= m) return neighbors;
                int base = row * (n + 1) + col;
                neighbors.add(horizontalCount + base);
                neighbors.add(horizontalCount + base + 1);
                neighbors.add(lineId + n);
            }
        } else {
            int vid = lineId - horizontalCount;
            int row = vid / (n + 1);
            int col = vid % (n + 1);
            if (firstSquare) {
                if (col <= 0) return neighbors;
                int l1 = row * n + (col - 1);
                neighbors.add(l1);
                neighbors.add(l1 + n);
                neighbors.add(lineId - 1);
            } else {
                if (col >= n) return neighbors;
                int l2 = row * n + col;
                neighbors.add(l2);
                neighbors.add(l2 + n);
                neighbors.add(lineId + 1);
            }
        }
        return neighbors;
    }

    private boolean isLineFilled(int lineId, int m, int n,
                                 ArrayList<Character> horizontalLines,
                                 ArrayList<Character> verticalLines) {
        int horizontalCount = (m + 1) * n;
        if (lineId < horizontalCount) {
            return horizontalLines.get(lineId) == 'F';
        } else {
            return verticalLines.get(lineId - horizontalCount) == 'F';
        }
    }

    private int findUnfilledNeighbor(int lineId, boolean firstSquare, boolean[] state, int m, int n) {
        ArrayList<Integer> neighbors = getAdjacentLines(lineId, firstSquare, m, n);
        for (int neighborId : neighbors) {
            if (!state[neighborId]) {
                return neighborId;
            }
        }
        return -1;
    }

    private boolean isLoopChain(int startId, boolean[] state, int m, int n) {
        int num1 = countAdjacentFilled(startId, true, m, n, state);
        int num2 = countAdjacentFilled(startId, false, m, n, state);
        if (!(num1 == 2 && num2 == 2)) {
            return false;
        }
        int id = startId;
        int prevId = id;
        int nextId = findUnfilledNeighbor(id, true, state, m, n);
        if (nextId == -1) {
            nextId = findUnfilledNeighbor(id, false, state, m, n);
        }
        if (nextId == -1) return false;
        do {
            int currentId = nextId;
            if (currentId == startId) {
                return true;
            }
            int c1 = countAdjacentFilled(currentId, true, m, n, state);
            int c2 = countAdjacentFilled(currentId, false, m, n, state);
            if (!(c1 == 2 && c2 == 2)) {
                return false;
            }
            int candidate = findUnfilledNeighbor(currentId, true, state, m, n);
            if (candidate == prevId) {
                candidate = findUnfilledNeighbor(currentId, false, state, m, n);
            }
            if (candidate == prevId || candidate == -1) {
                return false;
            }
            prevId = currentId;
            nextId = candidate;
        } while (true);
    }

    private Chain findSmallestCriticalChain(ArrayList<Chain> chains) {
        Chain result = null;
        int minSize = Integer.MAX_VALUE;
        for (Chain chain : chains) {
            if (chain.getType() == Chain.CLOSED || chain.getType() == Chain.HALF_OPENED) {
                if (chain.getSize() < minSize) {
                    minSize = chain.getSize();
                    result = chain;
                }
            }
        }
        return result;
    }

    public int getEvaluationFunction() {
        return evaluationFunction;
    }

    private static class MoveOption {
        CharIntPair move;
        int onesCount;
        MoveOption(CharIntPair move, int onesCount) {
            this.move = move;
            this.onesCount = onesCount;
        }
    }

    private void simulateFinishGame(int lineId, boolean[] state, int m, int n) {
        int firstCount = countAdjacentFilled(lineId, true, m, n, state);
        int secondCount = countAdjacentFilled(lineId, false, m, n, state);
        if (firstCount == 3 || secondCount == 3) {
            state[lineId] = true;
            int totalEdges = state.length;
            for (int id = 0; id < totalEdges; id++) {
                if (!state[id]) {
                    simulateFinishGame(id, state, m, n);
                }
            }
        }
    }
}
