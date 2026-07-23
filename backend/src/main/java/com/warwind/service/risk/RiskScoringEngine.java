package com.warwind.service.risk;

import com.warwind.domain.RiskScorable;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class RiskScoringEngine {
    private final List<RiskScoreStrategy<? extends RiskScorable>> strategies;

    public RiskScoringEngine(List<RiskScoreStrategy<? extends RiskScorable>> strategies) {
        this.strategies = strategies;
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    public double score(RiskScorable record) {
        return strategies.stream()
                .filter(strategy -> strategy.supports(record.getClass()))
                .findFirst()
                .map(strategy -> ((RiskScoreStrategy) strategy).score(record))
                .orElse(record.calculateRiskScore());
    }
}

