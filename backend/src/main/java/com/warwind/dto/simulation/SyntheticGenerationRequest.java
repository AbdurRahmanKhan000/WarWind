package com.warwind.dto.simulation;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record SyntheticGenerationRequest(
        @Min(0) @Max(50000) int military,
        @Min(0) @Max(50000) int cyber,
        @Min(0) @Max(50000) int economic,
        @Min(0) @Max(20000) int logs,
        boolean storeInMongo
) {
}

