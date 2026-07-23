package com.warwind.service.risk;

import com.warwind.domain.MilitaryIntelligenceRecord;
import org.springframework.stereotype.Component;

@Component
public class MilitaryRiskScoreStrategy implements RiskScoreStrategy<MilitaryIntelligenceRecord> {
    @Override
    public boolean supports(Class<?> type) {
        return MilitaryIntelligenceRecord.class.isAssignableFrom(type);
    }

    @Override
    public double score(MilitaryIntelligenceRecord record) {
        return record.calculateRiskScore();
    }
}

