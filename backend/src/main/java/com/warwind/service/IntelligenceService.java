package com.warwind.service;

import com.warwind.domain.CybersecurityRecord;
import com.warwind.domain.EconomicRecord;
import com.warwind.domain.MilitaryIntelligenceRecord;
import com.warwind.dto.dashboard.RecentIntelligenceResponse;
import java.util.List;
import java.util.Map;

public interface IntelligenceService {
    RecentIntelligenceResponse recent(int limit);

    int seedDemoData(int countPerDomain);

    Map<String, Integer> seedVariedDemoData(int baseCount);

    Map<String, Integer> resetAndSeedDemoData(int baseCount);

    Map<String, Integer> resetAndGenerateSyntheticData(int military, int cyber, int economic);

    void clearIntelligenceData();

    List<MilitaryIntelligenceRecord> latestMilitary();

    List<CybersecurityRecord> latestCyber();

    List<EconomicRecord> latestEconomic();
}
