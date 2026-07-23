package com.warwind.domain;

import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "economic_intelligence")
public class EconomicRecord extends IntelligenceRecord {
    private String indicator;
    private String market;
    private double inflationDelta;
    private double currencyPressure;
    private double supplyChainStress;

    public EconomicRecord() {
        setDomain(ThreatDomain.ECONOMIC);
    }

    public String getIndicator() {
        return indicator;
    }

    public void setIndicator(String indicator) {
        this.indicator = indicator;
    }

    public String getMarket() {
        return market;
    }

    public void setMarket(String market) {
        this.market = market;
    }

    public double getInflationDelta() {
        return inflationDelta;
    }

    public void setInflationDelta(double inflationDelta) {
        this.inflationDelta = inflationDelta;
    }

    public double getCurrencyPressure() {
        return currencyPressure;
    }

    public void setCurrencyPressure(double currencyPressure) {
        this.currencyPressure = clamp(currencyPressure, 0, 100);
    }

    public double getSupplyChainStress() {
        return supplyChainStress;
    }

    public void setSupplyChainStress(double supplyChainStress) {
        this.supplyChainStress = clamp(supplyChainStress, 0, 100);
    }

    @Override
    public double calculateRiskScore() {
        double economicFactor = (Math.abs(inflationDelta) * 1.8) + (currencyPressure * 0.12) + (supplyChainStress * 0.15);
        return weightedSeverity(economicFactor);
    }
}

