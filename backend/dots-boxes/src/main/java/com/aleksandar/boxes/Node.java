package com.aleksandar.boxes;

import java.util.ArrayList;

public class Node {
    public static int MAX = 0, MIN = 1;
    private int depth;
    private CharIntPair moveLine;
    private int evolutionFunction;
    private int chainsPoints;
    private ArrayList<Node> children = new ArrayList<Node>();
    private Node parent;
    private int type;
    private ArrayList<Character> horizontalLinesState, verticalLinesState;
    private ArrayList<CharIntPair> moves;
    private boolean leaf;

    private ArrayList<Chain> chains = new ArrayList<Chain>();

    public Node(int depth, CharIntPair moveLine, Node parent, int type, 
                ArrayList<Character> horizontalState, ArrayList<Character> verticalState, 
                ArrayList<CharIntPair> moves) {
        this.depth = depth;
        this.moveLine = moveLine;
        this.parent = parent;
        this.type = type;
        this.horizontalLinesState = horizontalState;
        this.verticalLinesState = verticalState;
        this.moves = moves;
        leaf = moves.size() == 0;
        chainsPoints = 0;
    }

    public int getEvolutionFunction() {
        return evolutionFunction;
    }

    public void setEvolutionFunction(int evolutionFunction) {
        this.evolutionFunction = evolutionFunction;
    }

    public ArrayList<Node> getChildren() {
        return children;
    }

    public CharIntPair getMoveLine() {
        return moveLine;
    }

    public int getDepth() {
        return depth;
    }

    public boolean isLeaf() {
        return leaf;
    }

    public int getType() {
        return type;
    }

    public ArrayList<CharIntPair> getMoves() {
        return moves;
    }

    public ArrayList<Character> getHorizontalLinesState() {
        return horizontalLinesState;
    }

    public ArrayList<Character> getVerticalLinesState() {
        return verticalLinesState;
    }

    public int getChainsPoints() {
        return chainsPoints;
    }
}
