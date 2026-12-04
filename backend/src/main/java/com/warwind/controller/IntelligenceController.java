package com.warwind.controller;

import com.warwind.domain.IntelligenceRecord;
import com.warwind.dto.dashboard.RecentIntelligenceResponse;
import com.warwind.dto.intelligence.CreateThreatRequest;
import com.warwind.service.IntelligenceService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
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

    @GetMapping("/search")
    public Map<String, Object> search(
            @RequestParam(defaultValue = "ALL") String domain,
            @RequestParam(defaultValue = "ALL") String severity,
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size
    ) {
        return intelligenceService.search(domain, severity, q, page, size);
    }

    @PostMapping("/threats")
    public IntelligenceRecord createThreat(@Valid @RequestBody CreateThreatRequest request) {
        return intelligenceService.createThreat(request);
    }

    @DeleteMapping("/threats/{domain}/{eventCode}")
    public ResponseEntity<Map<String, Object>> deleteThreat(
            @PathVariable String domain,
            @PathVariable String eventCode
    ) {
        boolean deleted = intelligenceService.deleteThreat(domain, eventCode);
        if (!deleted) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("deleted", true, "eventCode", eventCode));
    }

    @PostMapping("/seed-demo")
    public Map<String, Object> seedDemo(@RequestParam(defaultValue = "12") int countPerDomain) {
        Map<String, Integer> generated = intelligenceService.seedVariedDemoData(countPerDomain);
        return Map.of("generated", generated.get("generated"), "domainCounts", generated,
                "message", "Varied demo intelligence records seeded.");
    }

    @PostMapping("/refresh-data")
    public Map<String, Object> refreshData(@RequestParam(defaultValue = "18") int baseCount) {
        Map<String, Integer> generated = intelligenceService.resetAndSeedDemoData(baseCount);
        return Map.of("generated", generated.get("generated"), "domainCounts", generated,
                "message", "Previous intelligence cleared and fresh threats detected.");
    }
}
