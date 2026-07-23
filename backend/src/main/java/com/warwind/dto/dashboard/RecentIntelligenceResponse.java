package com.warwind.dto.dashboard;

import com.warwind.domain.CybersecurityRecord;
import com.warwind.domain.EconomicRecord;
import com.warwind.domain.MilitaryIntelligenceRecord;
import java.util.List;

public record RecentIntelligenceResponse(
        List<MilitaryIntelligenceRecord> military,
        List<CybersecurityRecord> cyber,
        List<EconomicRecord> economic
) {
}

