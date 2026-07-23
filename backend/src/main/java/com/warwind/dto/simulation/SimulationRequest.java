package com.warwind.dto.simulation;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record SimulationRequest(
        @NotBlank String mode,
        @Min(1) @Max(50000) int batchSize,
        boolean storeInMongo
) {
}
