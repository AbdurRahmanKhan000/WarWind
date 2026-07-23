package com.warwind.controller;

import com.warwind.dto.ai.PredictionRequest;
import com.warwind.dto.ai.PredictionResponse;
import com.warwind.service.PredictionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final PredictionService predictionService;

    public AiController(PredictionService predictionService) {
        this.predictionService = predictionService;
    }

    @PostMapping("/threat-classification")
    public PredictionResponse classify(@Valid @RequestBody PredictionRequest request) {
        return predictionService.classifyThreat(request);
    }

    @PostMapping("/strategic-risk")
    public PredictionResponse strategicRisk(@Valid @RequestBody PredictionRequest request) {
        return predictionService.scoreStrategicRisk(request);
    }
}

