package com.warwind.service.impl;

import com.warwind.domain.SeverityLevel;
import com.warwind.dto.ai.PredictionRequest;
import com.warwind.dto.ai.PredictionResponse;
import com.warwind.service.PredictionService;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class PredictionServiceImpl implements PredictionService {
    @Override
    public PredictionResponse classifyThreat(PredictionRequest request) {
        double risk = score(request.features());
        SeverityLevel severity = severity(risk);
        String prediction = switch (request.domain()) {
            case CYBER -> risk > 72 ? "coordinated-cyber-campaign" : "contained-cyber-pressure";
            case MILITARY -> risk > 72 ? "escalating-force-posture" : "watchlist-movement";
            case ECONOMIC -> risk > 72 ? "systemic-economic-instability" : "localized-market-stress";
            case MULTI_DOMAIN -> risk > 72 ? "multi-domain-escalation" : "strategic-monitoring";
        };
        return new PredictionResponse(request.domain(), "java-heuristic-v1", prediction, severity, round(risk),
                confidence(request.features()), drivers(request.features()));
    }

    @Override
    public PredictionResponse scoreStrategicRisk(PredictionRequest request) {
        double base = score(request.features());
        double risk = Math.min(100, base + domainModifier(request.domain()));
        return new PredictionResponse(request.domain(), "strategic-risk-v1", "risk-score-" + severity(risk).name().toLowerCase(),
                severity(risk), round(risk), confidence(request.features()), drivers(request.features()));
    }

    private double score(Map<String, Double> features) {
        Map<String, Double> safe = features == null ? Map.of() : features;
        double severity = safe.getOrDefault("severity", 50.0);
        double confidence = safe.getOrDefault("confidence", 0.72) * 100;
        double targetValue = safe.getOrDefault("targetValue", 50.0);
        double velocity = safe.getOrDefault("velocity", 35.0);
        double anomaly = safe.getOrDefault("anomalyScore", 40.0);
        return clamp((severity * 0.32) + (confidence * 0.18) + (targetValue * 0.20) + (velocity * 0.14) + (anomaly * 0.16));
    }

    private SeverityLevel severity(double risk) {
        if (risk >= 84) {
            return SeverityLevel.CRITICAL;
        }
        if (risk >= 66) {
            return SeverityLevel.HIGH;
        }
        if (risk >= 38) {
            return SeverityLevel.MEDIUM;
        }
        return SeverityLevel.LOW;
    }

    private double confidence(Map<String, Double> features) {
        return round(Math.max(0.52, Math.min(0.98, features == null ? 0.72 : features.getOrDefault("confidence", 0.72))));
    }

    private List<String> drivers(Map<String, Double> features) {
        Map<String, Double> safe = features == null ? Map.of() : features;
        List<String> drivers = new ArrayList<>();
        safe.entrySet().stream()
                .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
                .limit(3)
                .forEach(entry -> drivers.add(entry.getKey() + "=" + round(entry.getValue())));
        if (drivers.isEmpty()) {
            drivers.add("baseline-severity");
            drivers.add("estimated-confidence");
        }
        return drivers;
    }

    private double domainModifier(com.warwind.domain.ThreatDomain domain) {
        return switch (domain) {
            case CYBER -> 4.5;
            case MILITARY -> 5.5;
            case ECONOMIC -> 2.5;
            case MULTI_DOMAIN -> 8.0;
        };
    }

    private double clamp(double value) {
        return Math.max(0, Math.min(100, value));
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}

