package com.warwind.dto.simulation;

import com.warwind.domain.SimulationStatus;
import java.time.Instant;

public record SimulationResponse(
        String simulationId,
        SimulationStatus status,
        int recordsGenerated,
        String message,
        Instant createdAt
) {
}

