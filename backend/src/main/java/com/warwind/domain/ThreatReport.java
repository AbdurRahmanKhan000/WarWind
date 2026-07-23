package com.warwind.domain;

import java.util.ArrayList;
import java.util.List;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "threat_reports")
public class ThreatReport extends BaseEntity {
    private String reportCode;
    private String title;
    private ThreatDomain domain = ThreatDomain.MULTI_DOMAIN;
    private double riskScore;
    private String executiveSummary;
    private List<String> recommendations = new ArrayList<>();

    public String getReportCode() {
        return reportCode;
    }

    public void setReportCode(String reportCode) {
        this.reportCode = reportCode;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public ThreatDomain getDomain() {
        return domain;
    }

    public void setDomain(ThreatDomain domain) {
        this.domain = domain == null ? ThreatDomain.MULTI_DOMAIN : domain;
    }

    public double getRiskScore() {
        return riskScore;
    }

    public void setRiskScore(double riskScore) {
        this.riskScore = Math.max(0, Math.min(100, riskScore));
    }

    public String getExecutiveSummary() {
        return executiveSummary;
    }

    public void setExecutiveSummary(String executiveSummary) {
        this.executiveSummary = executiveSummary;
    }

    public List<String> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<String> recommendations) {
        this.recommendations = recommendations == null ? new ArrayList<>() : new ArrayList<>(recommendations);
    }
}

