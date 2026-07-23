package com.warwind.domain;

import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "simulation_logs")
public class SimulationLog extends BaseEntity {
    private String simulationId;
    private String mode;
    private SimulationStatus status = SimulationStatus.QUEUED;
    private int recordsGenerated;
    private String operator;
    private String message;

    public String getSimulationId() {
        return simulationId;
    }

    public void setSimulationId(String simulationId) {
        this.simulationId = simulationId;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }

    public SimulationStatus getStatus() {
        return status;
    }

    public void setStatus(SimulationStatus status) {
        this.status = status == null ? SimulationStatus.QUEUED : status;
    }

    public int getRecordsGenerated() {
        return recordsGenerated;
    }

    public void setRecordsGenerated(int recordsGenerated) {
        this.recordsGenerated = Math.max(0, recordsGenerated);
    }

    public String getOperator() {
        return operator;
    }

    public void setOperator(String operator) {
        this.operator = operator;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

