package com.warwind.domain;

import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "military_intelligence")
public class MilitaryIntelligenceRecord extends IntelligenceRecord {
    private String unitType;
    private String movementType;
    private int forceSize;
    private String posture;
    private String equipmentSignature;

    public MilitaryIntelligenceRecord() {
        setDomain(ThreatDomain.MILITARY);
    }

    public String getUnitType() {
        return unitType;
    }

    public void setUnitType(String unitType) {
        this.unitType = unitType;
    }

    public String getMovementType() {
        return movementType;
    }

    public void setMovementType(String movementType) {
        this.movementType = movementType;
    }

    public int getForceSize() {
        return forceSize;
    }

    public void setForceSize(int forceSize) {
        this.forceSize = Math.max(0, forceSize);
    }

    public String getPosture() {
        return posture;
    }

    public void setPosture(String posture) {
        this.posture = posture;
    }

    public String getEquipmentSignature() {
        return equipmentSignature;
    }

    public void setEquipmentSignature(String equipmentSignature) {
        this.equipmentSignature = equipmentSignature;
    }

    @Override
    public double calculateRiskScore() {
        double forceFactor = Math.min(18, forceSize / 500.0);
        double postureFactor = "escalating".equalsIgnoreCase(posture) ? 12 : 5;
        return weightedSeverity(forceFactor + postureFactor);
    }
}

