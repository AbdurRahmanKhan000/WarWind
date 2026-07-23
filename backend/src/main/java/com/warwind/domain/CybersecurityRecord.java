package com.warwind.domain;

import java.util.ArrayList;
import java.util.List;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "cybersecurity_intelligence")
public class CybersecurityRecord extends IntelligenceRecord {
    private String attackVector;
    private String actor;
    private String targetSector;
    private List<String> indicators = new ArrayList<>();
    private boolean blocked;
    private double dataSensitivity;

    public CybersecurityRecord() {
        setDomain(ThreatDomain.CYBER);
    }

    public String getAttackVector() {
        return attackVector;
    }

    public void setAttackVector(String attackVector) {
        this.attackVector = attackVector;
    }

    public String getActor() {
        return actor;
    }

    public void setActor(String actor) {
        this.actor = actor;
    }

    public String getTargetSector() {
        return targetSector;
    }

    public void setTargetSector(String targetSector) {
        this.targetSector = targetSector;
    }

    public List<String> getIndicators() {
        return indicators;
    }

    public void setIndicators(List<String> indicators) {
        this.indicators = indicators == null ? new ArrayList<>() : new ArrayList<>(indicators);
    }

    public boolean isBlocked() {
        return blocked;
    }

    public void setBlocked(boolean blocked) {
        this.blocked = blocked;
    }

    public double getDataSensitivity() {
        return dataSensitivity;
    }

    public void setDataSensitivity(double dataSensitivity) {
        this.dataSensitivity = clamp(dataSensitivity, 0, 100);
    }

    @Override
    public double calculateRiskScore() {
        double sensitivityFactor = dataSensitivity * 0.18;
        double containmentFactor = blocked ? -12 : 10;
        return weightedSeverity(sensitivityFactor + containmentFactor);
    }
}

