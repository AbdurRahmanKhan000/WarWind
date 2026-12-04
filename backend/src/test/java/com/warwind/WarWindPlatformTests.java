package com.warwind;

import com.warwind.domain.CybersecurityRecord;
import com.warwind.domain.EconomicRecord;
import com.warwind.domain.MilitaryIntelligenceRecord;
import com.warwind.domain.SeverityLevel;
import com.warwind.domain.ThreatDomain;
import com.warwind.dto.ai.PredictionRequest;
import com.warwind.dto.ai.PredictionResponse;
import com.warwind.dto.intelligence.CreateThreatRequest;
import com.warwind.service.IntelligenceService;
import com.warwind.service.PredictionService;
import com.warwind.service.risk.RiskScoringEngine;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class WarWindPlatformTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PredictionService predictionService;

    @Autowired
    private RiskScoringEngine riskScoringEngine;

    @Autowired
    private IntelligenceService intelligenceService;

    @Test
    void unauthenticatedProtectedEndpointReturns401Json() throws Exception {
        mockMvc.perform(get("/api/dashboard/overview"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void healthEndpointIsPublic() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void loginWithDefaultUserSucceeds() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"strategist@warwind.local\",\"password\":\"WarWind@2026\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value("strategist@warwind.local"));
    }

    @Test
    void predictionServiceScoresAndClassifies() {
        PredictionRequest request = new PredictionRequest(
                ThreatDomain.CYBER,
                Map.of("severity", 90.0, "confidence", 0.9, "targetValue", 85.0, "velocity", 80.0, "anomalyScore", 75.0)
        );
        PredictionResponse risk = predictionService.scoreStrategicRisk(request);
        PredictionResponse cls = predictionService.classifyThreat(request);
        assertThat(risk.riskScore()).isBetween(70.0, 100.0);
        assertThat(cls.prediction()).isEqualTo("coordinated-cyber-campaign");
    }

    @Test
    void riskScoringEngineHandlesAllDomains() {
        MilitaryIntelligenceRecord mil = new MilitaryIntelligenceRecord();
        mil.setSeverity(SeverityLevel.HIGH);
        mil.setConfidence(0.8);
        mil.setForceSize(5000);
        mil.setPosture("escalating");

        CybersecurityRecord cyb = new CybersecurityRecord();
        cyb.setSeverity(SeverityLevel.CRITICAL);
        cyb.setConfidence(0.9);
        cyb.setDataSensitivity(85);
        cyb.setBlocked(false);

        EconomicRecord eco = new EconomicRecord();
        eco.setSeverity(SeverityLevel.MEDIUM);
        eco.setConfidence(0.7);
        eco.setCurrencyPressure(70);
        eco.setSupplyChainStress(65);

        assertThat(riskScoringEngine.score(mil)).isBetween(0.0, 100.0);
        assertThat(riskScoringEngine.score(cyb)).isBetween(0.0, 100.0);
        assertThat(riskScoringEngine.score(eco)).isBetween(0.0, 100.0);
    }

    @Test
    void intelligenceSearchCreateAndDeleteWork() {
        var created = intelligenceService.createThreat(new CreateThreatRequest(
                ThreatDomain.CYBER, SeverityLevel.HIGH, "Test Region", "Test Country",
                12.34, 56.78, 0.88, "JUnit test threat entry"
        ));
        assertThat(created.getEventCode()).startsWith("CYB-MAN-");

        Map<String, Object> search = intelligenceService.search("CYBER", "HIGH", created.getEventCode(), 0, 10);
        assertThat(((Number) search.get("total")).longValue()).isGreaterThanOrEqualTo(1L);

        boolean deleted = intelligenceService.deleteThreat("CYBER", created.getEventCode());
        assertThat(deleted).isTrue();
    }
}
