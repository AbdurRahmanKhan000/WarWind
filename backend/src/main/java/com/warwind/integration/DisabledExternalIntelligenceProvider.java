package com.warwind.integration;

import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class DisabledExternalIntelligenceProvider implements ExternalIntelligenceProvider {
    @Override
    public String providerName() {
        return "future-api-adapter-disabled";
    }

    @Override
    public boolean enabled() {
        return false;
    }

    @Override
    public List<Map<String, Object>> fetchSignals() {
        return List.of();
    }
}
