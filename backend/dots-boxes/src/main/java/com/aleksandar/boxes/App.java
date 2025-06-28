package com.aleksandar.boxes;

import java.util.ArrayList;
import java.util.Scanner;
import org.json.JSONObject;

public class App {
    public static void main(String[] args) {
        try (Scanner scanner = new Scanner(System.in)) {
            String inputJson = scanner.nextLine();
            JSONObject input = new JSONObject(inputJson);

            JSONObject result = new JSONObject();

            int m = input.getInt("m");
            int n = input.getInt("n");

            int level = input.getInt("level");
            // moze biti E-empty, F-filled
            ArrayList<Character> horizontalLines = new ArrayList<>();
            ArrayList<Character> verticalLines = new ArrayList<>();
            for (int i = 0; i < (m + 1) * n; i++) {
                horizontalLines.add(input.getJSONArray("horizontalLines").getString(i).charAt(0));
            }
            for (int i = 0; i < (n + 1) * m; i++) {
                verticalLines.add(input.getJSONArray("verticalLines").getString(i).charAt(0));
            }

            int lineIdx = input.getInt("lineIdx");
            char lineDir = input.getString("lineDir").charAt(0);
            char currentPlayer = input.getString("currentPlayer").charAt(0);
            int computerPoints = input.getInt("computerPoints");
            int playerPoints = input.getInt("playerPoints");
            // moze biti B-blue, R-red, E-empty
            ArrayList<Character> squares = new ArrayList<>();
            for (int i = 0; i < m * n; i++) {
                squares.add(input.getJSONArray("squares").getString(i).charAt(0));
            }

            if (currentPlayer == 'B') {
                boolean madePoints = Utility.getInstance().playerMove(m, n, horizontalLines, verticalLines, lineIdx, lineDir, squares);
                if (!madePoints) {
                    currentPlayer = 'R';
                }
            } else {
                boolean madePoints = Utility.getInstance().computerMove(m, n, horizontalLines, verticalLines, squares, level, computerPoints, playerPoints);
                // if computer did not make points, switch to player
                if (!madePoints) {
                    currentPlayer = 'B';
                }
            }

            playerPoints = computerPoints = 0;
            boolean gameOver = true;
            for (int i = 0; i < squares.size(); i++) {
                if (squares.get(i) == 'B') {
                    playerPoints++;
                } else if (squares.get(i) == 'R') {
                    computerPoints++;
                } else {
                    gameOver = false; // at least one square is still empty
                }
            }

            // create output JSON
            result.put("horizontalLines", horizontalLines);
            result.put("verticalLines", verticalLines);
            result.put("squares", squares);
            result.put("currentPlayer", String.valueOf(currentPlayer));
            result.put("playerPoints", playerPoints);
            result.put("computerPoints", computerPoints);
            result.put("gameOver", gameOver);
            System.out.println(result.toString());
        }
    }
}
