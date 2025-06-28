package com.aleksandar.boxes;

import java.util.ArrayList;

public class EasyPlayer {
    private static final EasyPlayer INSTANCE = new EasyPlayer();
    private int evaluation_function = 0;

    private EasyPlayer() {
        /* private to prevent external instantiation */ 
    }

    public static EasyPlayer getInstance() {
        return INSTANCE;
    }

    public CharIntPair playMove(int m, int n, ArrayList<Character> horizontalLines,
                                ArrayList<Character> verticalLines, ArrayList<CharIntPair> availableMoves) {
        int lineIdx = (int) (Math.random() * availableMoves.size());
        int cnt = 0;
        while (cnt < availableMoves.size()) {
            ++cnt;
            CharIntPair line = availableMoves.get(lineIdx);
            lineIdx = (lineIdx + 1) % availableMoves.size();
            if (Utility.getInstance().isMoveGood(n, m, line.character(), line.idx(), horizontalLines, verticalLines)) {
                evaluation_function = 1;
                return line; // returns a line that can complete a square
            }
        }
        // No move immediately completes a square
        evaluation_function = 0;
        return availableMoves.get(lineIdx); // returns a random line
    }

    public int get_evalution_function() {
        return evaluation_function;
    }
}
