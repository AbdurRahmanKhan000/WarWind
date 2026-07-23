package com.warwind.dto.dashboard;

import java.util.List;
import java.util.Map;

public record DashboardOverview(
        long militaryRecords,
        long cybersecurityRecords,
        long economicRecords,
        long simulationLogs,
        double globalThreatIndex,
        String readinessLevel,
        List<String> activeAlerts,
        Map<String, Long> domainCounts
) {
}

