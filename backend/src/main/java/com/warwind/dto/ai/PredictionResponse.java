package com.warwind.dto.ai;

import com.warwind.domain.SeverityLevel;
import com.warwind.domain.ThreatDomain;
import java.util.List;

public record PredictionResponse(
        ThreatDomain domain,
        String model,
        String prediction,
        SeverityLevel severity,
        double riskScore,
        double confidence,
        List<String> drivers
) {
}

