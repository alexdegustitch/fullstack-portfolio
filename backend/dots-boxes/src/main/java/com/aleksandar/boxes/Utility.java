package com.aleksandar.boxes;

import java.util.ArrayList;

public class Utility {
    private static final Utility INSTANCE = new Utility();

    private Utility() { /* private to prevent external instantiation */ }

    public static Utility getInstance() {
        return INSTANCE;
    }

    public boolean computerMove(int m, int n, ArrayList<Character> horizontalLines,
                                ArrayList<Character> verticalLines, ArrayList<Character> squares,
                                int level, int computerPoints, int playerPoints) {
        ArrayList<CharIntPair> availableMoves = getAvailableMoves(m, n, horizontalLines, verticalLines);
        CharIntPair move = null;
        switch (level) {
            case 0:
                move = EasyPlayer.getInstance().playMove(m, n, horizontalLines, verticalLines, availableMoves);
                break;
            case 1:
                move = MediumPlayer.getInstance().playMove(computerPoints, playerPoints, m, n,
                                                          horizontalLines, verticalLines, availableMoves);
                break;
            case 2:
                move = HardPlayer.getInstance().playMove(computerPoints, playerPoints, m, n,
                                                        horizontalLines, verticalLines, availableMoves);
                break;
            default:
                break;
        }
        if (move == null) {
            return false;
        }
        if (move.character() == 'H') {
            horizontalLines.set(move.idx(), 'F');
        } else {
            verticalLines.set(move.idx(), 'F');
        }
        ArrayList<Integer> coloredSquares = findColoredSquares(m, n, move.idx(), move.character(), horizontalLines, verticalLines);
        if (coloredSquares.size() == 0) {
            return false;
        }
        for (int squareIdx : coloredSquares) {
            squares.set(squareIdx, 'R');
        }
        return true;
    }

    public ArrayList<Integer> countAdjacentFilled(int m, int n, int lineIdx, char lineDir,
                                                  ArrayList<Character> horizontalLines,
                                                  ArrayList<Character> verticalLines) {
        ArrayList<Integer> result = new ArrayList<>();
        int numColored;
        if (lineDir == 'H') {
            int l1 = ((lineIdx / n) - 1) * (n + 1) + lineIdx % n;
            int l2 = (lineIdx / n) * (n + 1) + lineIdx % n;
            numColored = 0;
            if (lineIdx >= n) {
                if (verticalLines.get(l1) == 'F') numColored++;
                if (verticalLines.get(l1 + 1) == 'F') numColored++;
                if (horizontalLines.get(lineIdx - n) == 'F') numColored++;
            } else {
                numColored = -1;
            }
            result.add(numColored);
            numColored = 0;
            if (lineIdx < n * m) {
                if (verticalLines.get(l2) == 'F') numColored++;
                if (verticalLines.get(l2 + 1) == 'F') numColored++;
                if (horizontalLines.get(lineIdx + n) == 'F') numColored++;
            } else {
                numColored = -1;
            }
            result.add(numColored);
            return result;
        }
        if (lineDir == 'V') {
            int l2 = (lineIdx / (n + 1)) * n + lineIdx % (n + 1);
            int l1 = l2 - 1;
            numColored = 0;
            if (lineIdx % (n + 1) != 0) {
                if (horizontalLines.get(l1) == 'F') numColored++;
                if (horizontalLines.get(l1 + n) == 'F') numColored++;
                if (verticalLines.get(lineIdx - 1) == 'F') numColored++;
            } else {
                numColored = -1;
            }
            result.add(numColored);
            numColored = 0;
            if (lineIdx % (n + 1) != n) {
                if (horizontalLines.get(l2) == 'F') numColored++;
                if (horizontalLines.get(l2 + n) == 'F') numColored++;
                if (verticalLines.get(lineIdx + 1) == 'F') numColored++;
            } else {
                numColored = -1;
            }
            result.add(numColored);
        }
        return result;
    }

    private ArrayList<Integer> findColoredSquares(int m, int n, int lineIdx, char lineDir,
                                                 ArrayList<Character> horizontalLines,
                                                 ArrayList<Character> verticalLines) {
        ArrayList<Integer> squares = new ArrayList<>();
        if (lineDir == 'H') {
            int l1 = ((lineIdx / n) - 1) * (n + 1) + lineIdx % n;
            int l2 = (lineIdx / n) * (n + 1) + lineIdx % n;
            if (lineIdx >= n) {
                if (verticalLines.get(l1) == 'F' && verticalLines.get(l1 + 1) == 'F'
                    && horizontalLines.get(lineIdx - n) == 'F') {
                    squares.add(lineIdx - n);
                }
            }
            if (lineIdx < n * m) {
                if (verticalLines.get(l2) == 'F' && verticalLines.get(l2 + 1) == 'F'
                    && horizontalLines.get(lineIdx + n) == 'F') {
                    squares.add(lineIdx);
                }
            }
        }
        if (lineDir == 'V') {
            int l2 = (lineIdx / (n + 1)) * n + lineIdx % (n + 1);
            int l1 = l2 - 1;
            if (lineIdx % (n + 1) != 0) {
                if (horizontalLines.get(l1) == 'F' && horizontalLines.get(l1 + n) == 'F'
                    && verticalLines.get(lineIdx - 1) == 'F') {
                    squares.add(l1);
                }
            }
            if (lineIdx % (n + 1) != n) {
                if (horizontalLines.get(l2) == 'F' && horizontalLines.get(l2 + n) == 'F'
                    && verticalLines.get(lineIdx + 1) == 'F') {
                    squares.add(l2);
                }
            }
        }
        return squares;
    }

    public boolean isMoveBad(int n, int m, char lineDir, int lineIdx,
                              ArrayList<Character> horizontalLines, ArrayList<Character> verticalLines) {
        int numColored;
        if (lineDir == 'H') {
            int l1 = ((lineIdx / n) - 1) * (n + 1) + lineIdx % n;
            int l2 = (lineIdx / n) * (n + 1) + lineIdx % n;
            numColored = 0;
            if (lineIdx >= n) {
                if (verticalLines.get(l1) == 'F') numColored++;
                if (verticalLines.get(l1 + 1) == 'F') numColored++;
                if (horizontalLines.get(lineIdx - n) == 'F') numColored++;
                if (numColored == 2) return true;
            }
            numColored = 0;
            if (lineIdx < n * m) {
                if (verticalLines.get(l2) == 'F') numColored++;
                if (verticalLines.get(l2 + 1) == 'F') numColored++;
                if (horizontalLines.get(lineIdx + n) == 'F') numColored++;
                if (numColored == 2) return true;
            }
        }
        if (lineDir == 'V') {
            int l2 = (lineIdx / (n + 1)) * n + lineIdx % (n + 1);
            int l1 = l2 - 1;
            numColored = 0;
            if (lineIdx % (n + 1) != 0) {
                if (horizontalLines.get(l1) == 'F') numColored++;
                if (horizontalLines.get(l1 + n) == 'F') numColored++;
                if (verticalLines.get(lineIdx - 1) == 'F') numColored++;
                if (numColored == 2) return true;
            }
            numColored = 0;
            if (lineIdx % (n + 1) != n) {
                if (horizontalLines.get(l2) == 'F') numColored++;
                if (horizontalLines.get(l2 + n) == 'F') numColored++;
                if (verticalLines.get(lineIdx + 1) == 'F') numColored++;
                if (numColored == 2) return true;
            }
        }
        return false;
    }

    public boolean isMoveGood(int n, int m, char lineDir, int lineIdx,
                               ArrayList<Character> horizontalLines, ArrayList<Character> verticalLines) {
        if (lineDir == 'H') {
            int l1 = ((lineIdx / n) - 1) * (n + 1) + lineIdx % n;
            int l2 = (lineIdx / n) * (n + 1) + lineIdx % n;
            if (lineIdx >= n) {
                if (verticalLines.get(l1) == 'F' && verticalLines.get(l1 + 1) == 'F'
                    && horizontalLines.get(lineIdx - n) == 'F') {
                    return true;
                }
            }
            if (lineIdx < n * m) {
                if (verticalLines.get(l2) == 'F' && verticalLines.get(l2 + 1) == 'F'
                    && horizontalLines.get(lineIdx + n) == 'F') {
                    return true;
                }
            }
        }
        if (lineDir == 'V') {
            int l2 = (lineIdx / (n + 1)) * n + lineIdx % (n + 1);
            int l1 = l2 - 1;
            if (lineIdx % (n + 1) != 0) {
                if (horizontalLines.get(l1) == 'F' && horizontalLines.get(l1 + n) == 'F'
                    && verticalLines.get(lineIdx - 1) == 'F') {
                    return true;
                }
            }
            if (lineIdx % (n + 1) != n) {
                if (horizontalLines.get(l2) == 'F' && horizontalLines.get(l2 + n) == 'F'
                    && verticalLines.get(lineIdx + 1) == 'F') {
                    return true;
                }
            }
        }
        return false;
    }

    public ArrayList<CharIntPair> getAvailableMoves(int m, int n,
                                                    ArrayList<Character> horizontalLinesState,
                                                    ArrayList<Character> verticalLinesState) {
        ArrayList<CharIntPair> availableMoves = new ArrayList<>();
        for (int i = 0; i < horizontalLinesState.size(); i++) {
            if (horizontalLinesState.get(i) != 'F') {
                availableMoves.add(new CharIntPair('H', i));
            }
        }
        for (int j = 0; j < verticalLinesState.size(); j++) {
            if (verticalLinesState.get(j) != 'F') {
                availableMoves.add(new CharIntPair('V', j));
            }
        }
        return availableMoves;
    }

    public boolean playerMove(int m, int n, ArrayList<Character> horizontalLines,
            ArrayList<Character> verticalLines,
            int lineIdx, char lineDir, ArrayList<Character> squares) {
        if (lineDir == 'H') {
            horizontalLines.set(lineIdx, 'F');
        } else {
            verticalLines.set(lineIdx, 'F');
        }
        ArrayList<Integer> coloredSquares = checkMoveMakeSquare(m, n, lineIdx, lineDir, horizontalLines,
                verticalLines);

        if (coloredSquares.size() == 0) {
            return false;
        }

        for (int i = 0; i < coloredSquares.size(); i++) {
            int squareIdx = coloredSquares.get(i);
            squares.set(squareIdx, 'B');
        }

        return true;

    }
    public ArrayList<Integer> checkMoveMakeSquare(int n, int m, int lineIdx, char lineDir,
            ArrayList<Character> horizontalLines, ArrayList<Character> verticalLines) {
        ArrayList<Integer> squares = new ArrayList<>();
        if (lineDir == 'H') {
            int l1 = ((int) (lineIdx / n - 1)) * (n + 1) + lineIdx % n;
            int l2 = ((int) (lineIdx / n)) * (n + 1) + lineIdx % n;
            if (lineIdx >= n) {
                if (verticalLines.get(l1) == 'F' && verticalLines.get(l1 + 1) == 'F'
                        && horizontalLines.get(lineIdx - n) == 'F') {
                    squares.add(lineIdx - n);
                }
            }

            if (lineIdx < n * m) {
                if (verticalLines.get(l2) == 'F' && verticalLines.get(l2 + 1) == 'F'
                        && horizontalLines.get(lineIdx + n) == 'F') {
                    squares.add(lineIdx);
                }
            }

        }

        if (lineDir == 'V') {
            int l2 = ((int) (lineIdx / (n + 1))) * n + lineIdx % (n + 1);
            int l1 = l2 - 1;

            if (lineIdx % (n + 1) != 0) {
                if (horizontalLines.get(l1) == 'F' && horizontalLines.get(l1 + n) == 'F'
                        && verticalLines.get(lineIdx - 1) == 'F') {
                    squares.add(l1);
                }
            }
            if (lineIdx % (n + 1) != n) {
                if (horizontalLines.get(l2) == 'F' && horizontalLines.get(l2 + n) == 'F'
                        && verticalLines.get(lineIdx + 1) == 'F') {
                    squares.add(l2);
                }
            }
        }
        return squares;
    }
}
