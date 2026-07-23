package com.warwind.service.risk;

import com.warwind.domain.RiskScorable;

public interface RiskScoreStrategy<T extends RiskScorable> {
    boolean supports(Class<?> type);

    double score(T record);
}

