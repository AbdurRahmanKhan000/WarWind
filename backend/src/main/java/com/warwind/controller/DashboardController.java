package com.warwind.controller;

import com.warwind.dto.dashboard.DashboardOverview;
import com.warwind.dto.dashboard.HotspotDto;
import com.warwind.dto.dashboard.TimelinePoint;
import com.warwind.service.DashboardService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/overview")
    public DashboardOverview overview() {
        return dashboardService.overview();
    }

    @GetMapping("/hotspots")
    public List<HotspotDto> hotspots() {
        return dashboardService.hotspots();
    }

    @GetMapping("/timeline")
    public List<TimelinePoint> timeline() {
        return dashboardService.timeline();
    }
}

