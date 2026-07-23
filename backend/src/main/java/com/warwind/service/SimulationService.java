package com.warwind.service;

import com.warwind.domain.SimulationLog;
import com.warwind.dto.simulation.SimulationRequest;
import com.warwind.dto.simulation.SimulationResponse;
import com.warwind.dto.simulation.SyntheticGenerationRequest;
import java.util.List;

public interface SimulationService {
    SimulationResponse startSimulation(SimulationRequest request, String operator);

    SimulationResponse launchSyntheticGenerator(SyntheticGenerationRequest request, String operator);

    List<SimulationLog> recentLogs();
}

