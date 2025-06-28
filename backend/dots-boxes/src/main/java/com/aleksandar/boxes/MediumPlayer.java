package com.aleksandar.boxes;

import java.util.ArrayList;

public class MediumPlayer {
    private static final MediumPlayer INSTANCE = new MediumPlayer();
    private int evaluationFunction = 0;
    private int depth = 4; // search depth for medium difficulty

    // Time management fields
    private static final long MAX_TIME_NANOS = 500_000_000; // 0.5 seconds
    private static long endTime;
    private static boolean timedOut;

    private MediumPlayer() {
        /* private to prevent external instantiation */ 
    }

    public static MediumPlayer getInstance() {
        return INSTANCE;
    }

    public CharIntPair playMove(int computerPoints, int playerPoints, int m, int n,
                                ArrayList<Character> horizontalLines,
                                ArrayList<Character> verticalLines,
                                ArrayList<CharIntPair> availableMoves) {
        if (availableMoves == null || availableMoves.isEmpty()) {
            return null;
        }
        // Try to find an immediate scoring move (greedy strategy)
        int startIndex = (int) (Math.random() * availableMoves.size());
        int count = 0;
        int idx = startIndex;
        while (count < availableMoves.size()) {
            CharIntPair move = availableMoves.get(idx);
            idx = (idx + 1) % availableMoves.size();
            count++;
            if (Utility.getInstance().isMoveGood(n, m, move.character(), move.idx(),
                                                 horizontalLines, verticalLines)) {
                // Immediate box completion move found
                evaluationFunction++;
                return move;
            }
        }
        // No immediate scoring move found, use minimax search
        int horizontalCount = (m + 1) * n;
        int verticalCount = m * (n + 1);
        int totalEdges = horizontalCount + verticalCount;
        // Prepare state representation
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
        int alpha = Integer.MIN_VALUE;
        int beta = Integer.MAX_VALUE;
        for (CharIntPair move : availableMoves) {
            if (Utility.getInstance().isMoveBad(n, m, move.character(), move.idx(), horizontalLines, verticalLines)) {
                // Skip moves that would immediately give the opponent a box
                continue;
            }
            if (timedOut) break;
            char dir = move.character();
            int idxMove = move.idx();
            int globalId = (dir == 'H') ? idxMove : (horizontalCount + idxMove);
            // Simulate the move
            state[globalId] = true;
            boolean scored = Utility.getInstance().isMoveGood(n, m, dir, idxMove, horizontalLines, verticalLines);
            boolean nextIsMax = scored; // if scored, AI (Max) continues; otherwise switch turn
            int evalDelta = scored ? 1 : 0;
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
        if (bestValue == Integer.MIN_VALUE) {
            // If no safe move was found (all moves are bad), return the first available move
            evaluationFunction = evalStart;
            return availableMoves.get(0);
        }
        evaluationFunction = bestValue;
        return bestMove;
    }

    private int minimaxSearch(boolean[] state, int currentDepth, boolean isMaxTurn, int evalSoFar,
                              int alpha, int beta, int m, int n, int depthLimit) {
        // Check time limit
        if (System.nanoTime() > endTime) {
            timedOut = true;
        }
        if (timedOut) {
            return evalSoFar; // if time is up, return current evaluation
        }
        // Terminal conditions
        boolean noMovesLeft = true;
        for (boolean filled : state) {
            if (!filled) {
                noMovesLeft = false;
                break;
            }
        }
        if (noMovesLeft) {
            return evalSoFar;
        }
        if (currentDepth == depthLimit) {
            return evalSoFar;
        }
        if (isMaxTurn) {
            int bestVal = Integer.MIN_VALUE;
            for (int id = 0; id < state.length; id++) {
                if (state[id]) continue;
                state[id] = true;
                boolean scored = closesSquare(id, state, m, n);
                boolean nextIsMax = scored;
                int evalDelta = scored ? 1 : 0;
                int nodeVal = minimaxSearch(state, currentDepth + 1, nextIsMax, evalSoFar + evalDelta,
                                            alpha, beta, m, n, depthLimit);
                state[id] = false;
                if (nodeVal > bestVal) {
                    bestVal = nodeVal;
                }
                if (nodeVal > alpha) {
                    alpha = nodeVal;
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
                int nodeVal = minimaxSearch(state, currentDepth + 1, nextIsMax, evalSoFar + evalDelta,
                                            alpha, beta, m, n, depthLimit);
                state[id] = false;
                if (nodeVal < bestVal) {
                    bestVal = nodeVal;
                }
                if (nodeVal < beta) {
                    beta = nodeVal;
                }
                if (beta <= alpha) {
                    break;
                }
            }
            return bestVal;
        }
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

    public int getEvaluationFunction() {
        return evaluationFunction;
    }
}
