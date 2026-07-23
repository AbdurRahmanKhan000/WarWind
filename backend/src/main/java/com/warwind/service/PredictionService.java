package com.warwind.service;

import com.warwind.dto.ai.PredictionRequest;
import com.warwind.dto.ai.PredictionResponse;

public interface PredictionService {
    PredictionResponse classifyThreat(PredictionRequest request);

    PredictionResponse scoreStrategicRisk(PredictionRequest request);
}

