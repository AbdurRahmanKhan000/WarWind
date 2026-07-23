package com.warwind.controller;

import com.warwind.dto.dashboard.RecentIntelligenceResponse;
import com.warwind.service.IntelligenceService;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/intelligence")
public class IntelligenceController {
    private final IntelligenceService intelligenceService;

    public IntelligenceController(IntelligenceService intelligenceService) {
        this.intelligenceService = intelligenceService;
    }

    @GetMapping("/recent")
    public RecentIntelligenceResponse recent(@RequestParam(defaultValue = "12") int limit) {
        return intelligenceService.recent(limit);
    }

    @PostMapping("/seed-demo")
    public Map<String, Object> seedDemo(@RequestParam(defaultValue = "12") int countPerDomain) {
        Map<String, Integer> generated = intelligenceService.seedVariedDemoData(countPerDomain);
        return Map.of("generated", generated.get("generated"), "domainCounts", generated,
                "message", "Varied demo intelligence records seeded.");
    }

    @PostMapping("/refresh-data")
    public Map<String, Object> refreshData(@RequestParam(defaultValue = "19000") int baseCount) {
        Map<String, Integer> generated = intelligenceService.resetAndSeedDemoData(baseCount);
        return Map.of("generated", generated.get("generated"), "domainCounts", generated,
                "message", "Previous intelligence cleared and " + generated.get("generated")
                        + " fresh global threats detected.");
    }
}
