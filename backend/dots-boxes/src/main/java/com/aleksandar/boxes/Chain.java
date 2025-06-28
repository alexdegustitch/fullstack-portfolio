package com.aleksandar.boxes;

import java.util.ArrayList;

public class Chain {
    public static final int CLOSED = 0, HALF_OPENED = 1, OPENED = 2;
    private ArrayList<Integer> lines = new ArrayList<>();
    private int type;
    private int start_num;
    private int last_num;

    public Chain(int type, ArrayList<Integer> lines) {
        this.type = type;
        this.lines = lines;
    }

    public Chain() { }

    public ArrayList<Integer> getLines() {
        return lines;
    }

    public void setLines(ArrayList<Integer> lines) {
        this.lines = lines;
    }

    public int getType() {
        return type;
    }

    public void setType(int type) {
        this.type = type;
    }

    public int getSize() {
        return lines.size();
    }

    public int getStart_num() {
        return start_num;
    }

    public void setStart_num(int start_num) {
        this.start_num = start_num;
    }

    public int getLast_num() {
        return last_num;
    }

    public void setLast_num(int last_num) {
        this.last_num = last_num;
    }
}
