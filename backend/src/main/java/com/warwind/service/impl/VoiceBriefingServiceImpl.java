package com.warwind.service.impl;

import com.warwind.dto.dashboard.DashboardOverview;
import com.warwind.dto.dashboard.HotspotDto;
import com.warwind.dto.voice.VoiceBriefing;
import com.warwind.service.DashboardService;
import com.warwind.service.VoiceBriefingService;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class VoiceBriefingServiceImpl implements VoiceBriefingService {
    private final DashboardService dashboardService;

    public VoiceBriefingServiceImpl(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @Override
    public VoiceBriefing currentBriefing() {
        DashboardOverview overview = dashboardService.overview();
        List<HotspotDto> hotspots = dashboardService.hotspots();
        String highestThreat = hotspots.stream()
                .max(Comparator.comparingDouble(HotspotDto::riskScore))
                .map(this::threatLocation)
                .orElse("no active hotspot");
        String lowestThreat = hotspots.stream()
                .min(Comparator.comparingDouble(HotspotDto::riskScore))
                .map(this::threatLocation)
                .orElse("no active hotspot");

        String briefing = "WarWind briefing. Detected threats: military " + overview.militaryRecords()
                + ", cyber " + overview.cybersecurityRecords()
                + ", economic " + overview.economicRecords()
                + ". Highest threat: " + highestThreat
                + ". Lowest tracked threat: " + lowestThreat + ".";
        return new VoiceBriefing("WarWind Briefing", briefing, overview.activeAlerts(), Instant.now());
    }

    private String threatLocation(HotspotDto hotspot) {
        return hotspot.country() + ", " + hotspot.region()
                + ", " + hotspot.domain().toLowerCase() + " risk " + hotspot.riskScore();
    }
}
