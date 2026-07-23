package com.warwind.service;

import com.warwind.dto.dashboard.DashboardOverview;
import com.warwind.dto.dashboard.HotspotDto;
import com.warwind.dto.dashboard.TimelinePoint;
import java.util.List;

public interface DashboardService {
    DashboardOverview overview();

    List<HotspotDto> hotspots();

    List<TimelinePoint> timeline();
}

