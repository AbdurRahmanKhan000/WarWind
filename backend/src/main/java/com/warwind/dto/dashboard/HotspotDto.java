package com.warwind.dto.dashboard;

public record HotspotDto(
        String code,
        String domain,
        String label,
        String region,
        String country,
        double latitude,
        double longitude,
        double riskScore,
        String severity,
        String summary
) {
}

