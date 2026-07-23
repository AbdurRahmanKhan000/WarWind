package com.warwind.service.risk;

import com.warwind.domain.EconomicRecord;
import org.springframework.stereotype.Component;

@Component
public class EconomicRiskScoreStrategy implements RiskScoreStrategy<EconomicRecord> {
    @Override
    public boolean supports(Class<?> type) {
        return EconomicRecord.class.isAssignableFrom(type);
    }

    @Override
    public double score(EconomicRecord record) {
        return record.calculateRiskScore();
    }
}

