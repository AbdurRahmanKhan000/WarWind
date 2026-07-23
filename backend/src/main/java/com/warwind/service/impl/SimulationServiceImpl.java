package com.warwind.service.impl;

import com.warwind.domain.SimulationLog;
import com.warwind.domain.SimulationStatus;
import com.warwind.dto.simulation.SimulationRequest;
import com.warwind.dto.simulation.SimulationResponse;
import com.warwind.dto.simulation.SyntheticGenerationRequest;
import com.warwind.repository.SimulationLogRepository;
import com.warwind.service.IntelligenceService;
import com.warwind.service.SimulationService;
import java.io.File;
import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SimulationServiceImpl implements SimulationService {
    private final SimulationLogRepository simulationLogRepository;
    private final IntelligenceService intelligenceService;
    private final String pythonCommand;
    private final String aiWorkingDirectory;

    public SimulationServiceImpl(
            SimulationLogRepository simulationLogRepository,
            IntelligenceService intelligenceService,
            @Value("${warwind.python.command}") String pythonCommand,
            @Value("${warwind.python.working-directory}") String aiWorkingDirectory
    ) {
        this.simulationLogRepository = simulationLogRepository;
        this.intelligenceService = intelligenceService;
        this.pythonCommand = pythonCommand;
        this.aiWorkingDirectory = aiWorkingDirectory;
    }

    @Override
    public SimulationResponse startSimulation(SimulationRequest request, String operator) {
        Map<String, Integer> generatedCounts = request.storeInMongo()
                ? intelligenceService.resetAndSeedDemoData(Math.max(9, request.batchSize()))
                : Map.of("generated", 0);
        int generated = generatedCounts.get("generated");
        if (request.storeInMongo()) {
            simulationLogRepository.deleteAll();
        }
        SimulationLog log = base(request.mode(), operator);
        log.setStatus(SimulationStatus.COMPLETED);
        log.setRecordsGenerated(generated);
        log.setMessage("Simulation completed locally. Previous intelligence cleared and generated "
                + generated + " fresh records.");
        simulationLogRepository.save(log);
        return response(log);
    }

    @Override
    public SimulationResponse launchSyntheticGenerator(SyntheticGenerationRequest request, String operator) {
        if (request.storeInMongo()) {
            simulationLogRepository.deleteAll();
            Map<String, Integer> generatedCounts = intelligenceService.resetAndGenerateSyntheticData(
                    request.military(), request.cyber(), request.economic());
            SimulationLog completedLog = base("java-global-synthetic-intelligence", operator);
            completedLog.setStatus(SimulationStatus.COMPLETED);
            completedLog.setRecordsGenerated(generatedCounts.get("generated"));
            completedLog.setMessage("Previous intelligence cleared. Generated "
                    + generatedCounts.get("generated")
                    + " fresh global records across military, cyber, and economic domains.");
            simulationLogRepository.save(completedLog);
            return response(completedLog);
        }

        SimulationLog log = base("python-synthetic-intelligence", operator);
        log.setStatus(SimulationStatus.RUNNING);
        log.setRecordsGenerated(request.military() + request.cyber() + request.economic() + request.logs());
        log.setMessage(request.storeInMongo()
                ? "Python synthetic engine launch requested after clearing previous intelligence."
                : "Python synthetic engine launch requested without changing MongoDB data.");
        simulationLogRepository.save(log);

        try {
            List<String> command = new ArrayList<>();
            command.add(pythonCommand);
            command.add("-m");
            command.add("engine.main");
            command.add("generate");
            command.add("--military");
            command.add(String.valueOf(request.military()));
            command.add("--cyber");
            command.add(String.valueOf(request.cyber()));
            command.add("--economic");
            command.add(String.valueOf(request.economic()));
            command.add("--logs");
            command.add(String.valueOf(request.logs()));
            if (request.storeInMongo()) {
                command.add("--mongo");
            }

            ProcessBuilder builder = new ProcessBuilder(command);
            builder.directory(new File(aiWorkingDirectory));
            builder.redirectErrorStream(true);
            builder.start();
            log.setMessage("Python synthetic engine started in background.");
        } catch (Exception ex) {
            log.setStatus(SimulationStatus.FAILED);
            log.setMessage("Could not start Python engine: " + ex.getMessage());
        }

        simulationLogRepository.save(log);
        return response(log);
    }

    @Override
    public List<SimulationLog> recentLogs() {
        return simulationLogRepository.findTop20ByOrderByCreatedAtDesc();
    }

    private SimulationLog base(String mode, String operator) {
        SimulationLog log = new SimulationLog();
        log.setSimulationId("SIM-" + DateTimeFormatter.ISO_INSTANT.format(Instant.now()).replaceAll("[^0-9]", ""));
        log.setMode(mode);
        log.setOperator(operator == null ? "local-operator" : operator);
        return log;
    }

    private SimulationResponse response(SimulationLog log) {
        return new SimulationResponse(log.getSimulationId(), log.getStatus(), log.getRecordsGenerated(), log.getMessage(), log.getCreatedAt());
    }
}
