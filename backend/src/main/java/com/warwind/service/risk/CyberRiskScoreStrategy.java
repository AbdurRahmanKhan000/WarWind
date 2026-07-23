package com.warwind.service.risk;

import com.warwind.domain.CybersecurityRecord;
import org.springframework.stereotype.Component;

@Component
public class CyberRiskScoreStrategy implements RiskScoreStrategy<CybersecurityRecord> {
    @Override
    public boolean supports(Class<?> type) {
        return CybersecurityRecord.class.isAssignableFrom(type);
    }

    @Override
    public double score(CybersecurityRecord record) {
        return record.calculateRiskScore();
    }
}

