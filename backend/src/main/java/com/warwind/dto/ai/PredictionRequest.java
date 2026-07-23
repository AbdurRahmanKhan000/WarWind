package com.warwind.dto.ai;

import com.warwind.domain.ThreatDomain;
import jakarta.validation.constraints.NotNull;
import java.util.Map;

public record PredictionRequest(
        @NotNull ThreatDomain domain,
        Map<String, Double> features
) {
}

