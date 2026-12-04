package com.warwind.service;

import com.warwind.domain.CybersecurityRecord;
import com.warwind.domain.EconomicRecord;
import com.warwind.domain.IntelligenceRecord;
import com.warwind.domain.MilitaryIntelligenceRecord;
import com.warwind.dto.dashboard.RecentIntelligenceResponse;
import com.warwind.dto.intelligence.CreateThreatRequest;
import java.util.List;
import java.util.Map;

public interface IntelligenceService {
    RecentIntelligenceResponse recent(int limit);

    Map<String, Object> search(String domain, String severity, String query, int page, int size);

    IntelligenceRecord createThreat(CreateThreatRequest request);

    boolean deleteThreat(String domain, String eventCode);

    int seedDemoData(int countPerDomain);

    Map<String, Integer> seedVariedDemoData(int baseCount);

    Map<String, Integer> resetAndSeedDemoData(int baseCount);

    void clearIntelligenceData();

    List<MilitaryIntelligenceRecord> latestMilitary();

    List<CybersecurityRecord> latestCyber();

    List<EconomicRecord> latestEconomic();
}
