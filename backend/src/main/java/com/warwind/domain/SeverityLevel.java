package com.warwind.domain;

public enum SeverityLevel {
    LOW(25),
    MEDIUM(50),
    HIGH(75),
    CRITICAL(95);

    private final int baseline;

    SeverityLevel(int baseline) {
        this.baseline = baseline;
    }

    public int getBaseline() {
        return baseline;
    }
}

