package com.warwind.domain;

import java.util.ArrayList;
import java.util.List;

public abstract class IntelligenceRecord extends BaseEntity implements GeoLocated, RiskScorable {
    private String eventCode;
    private ThreatDomain domain;
    private String region;
    private String country;
    private double latitude;
    private double longitude;
    private SeverityLevel severity = SeverityLevel.LOW;
    private double confidence;
    private double riskScore;
    private String summary;
    private List<String> tags = new ArrayList<>();

    public String getEventCode() {
        return eventCode;
    }

    public void setEventCode(String eventCode) {
        this.eventCode = eventCode;
    }

    public ThreatDomain getDomain() {
        return domain;
    }

    public void setDomain(ThreatDomain domain) {
        this.domain = domain;
    }

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    @Override
    public double getLatitude() {
        return latitude;
    }

    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }

    @Override
    public double getLongitude() {
        return longitude;
    }

    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }

    public SeverityLevel getSeverity() {
        return severity;
    }

    public void setSeverity(SeverityLevel severity) {
        this.severity = severity == null ? SeverityLevel.LOW : severity;
    }

    public double getConfidence() {
        return confidence;
    }

    public void setConfidence(double confidence) {
        this.confidence = clamp(confidence, 0, 1);
    }

    public double getRiskScore() {
        return riskScore;
    }

    public void setRiskScore(double riskScore) {
        this.riskScore = clamp(riskScore, 0, 100);
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags == null ? new ArrayList<>() : new ArrayList<>(tags);
    }

    protected double weightedSeverity(double domainFactor) {
        return clamp((severity.getBaseline() * 0.58) + (confidence * 100 * 0.22) + domainFactor, 0, 100);
    }

    protected double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(max, value));
    }
}

