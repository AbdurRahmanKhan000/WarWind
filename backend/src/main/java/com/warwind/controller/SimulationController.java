package com.warwind.controller;

import com.warwind.domain.SimulationLog;
import com.warwind.dto.simulation.SimulationRequest;
import com.warwind.dto.simulation.SimulationResponse;
import com.warwind.dto.simulation.SyntheticGenerationRequest;
import com.warwind.service.SimulationService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/simulations")
public class SimulationController {
    private final SimulationService simulationService;

    public SimulationController(SimulationService simulationService) {
        this.simulationService = simulationService;
    }

    @PostMapping("/start")
    public SimulationResponse start(@Valid @RequestBody SimulationRequest request, Principal principal) {
        return simulationService.startSimulation(request, principal == null ? null : principal.getName());
    }

    @PostMapping("/synthetic/generate")
    public SimulationResponse generate(@Valid @RequestBody SyntheticGenerationRequest request, Principal principal) {
        return simulationService.launchSyntheticGenerator(request, principal == null ? null : principal.getName());
    }

    @GetMapping("/logs")
    public List<SimulationLog> logs() {
        return simulationService.recentLogs();
    }
}

