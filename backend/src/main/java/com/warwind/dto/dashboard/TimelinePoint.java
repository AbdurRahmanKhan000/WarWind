package com.warwind.dto.dashboard;

public record TimelinePoint(
        String label,
        int military,
        int cyber,
        int economic
) {
}

