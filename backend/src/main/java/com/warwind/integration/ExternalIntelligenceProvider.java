package com.warwind.integration;

import java.util.List;
import java.util.Map;

public interface ExternalIntelligenceProvider {
    String providerName();

    boolean enabled();

    List<Map<String, Object>> fetchSignals();
}

