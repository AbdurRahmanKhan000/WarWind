package com.warwind.service.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.warwind.domain.CybersecurityRecord;
import com.warwind.domain.EconomicRecord;
import com.warwind.domain.IntelligenceRecord;
import com.warwind.domain.MilitaryIntelligenceRecord;
import com.warwind.repository.CybersecurityRepository;
import com.warwind.repository.EconomicRepository;
import com.warwind.repository.MilitaryIntelligenceRepository;
import com.warwind.service.risk.RiskScoringEngine;
import java.util.List;
import java.util.Map;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class IntelligenceServiceImplTests {
    @Mock
    private MilitaryIntelligenceRepository militaryRepository;
    @Mock
    private CybersecurityRepository cybersecurityRepository;
    @Mock
    private EconomicRepository economicRepository;
    @Mock
    private RiskScoringEngine riskScoringEngine;

    private IntelligenceServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new IntelligenceServiceImpl(
                militaryRepository,
                cybersecurityRepository,
                economicRepository,
                riskScoringEngine
        );
    }

    @Test
    void resetAndSeedDemoDataClearsOldDataAndCreatesExactGlobalDataset() {
        when(riskScoringEngine.score(any(IntelligenceRecord.class))).thenReturn(77.0);

        Map<String, Integer> result = service.resetAndSeedDemoData(19_000);

        assertThat(result)
                .containsEntry("military", 10_000)
                .containsEntry("cyber", 5_000)
                .containsEntry("economic", 4_000)
                .containsEntry("generated", 19_000);
        verify(militaryRepository).deleteAll();
        verify(cybersecurityRepository).deleteAll();
        verify(economicRepository).deleteAll();

        List<MilitaryIntelligenceRecord> military = capturedMilitary();
        List<CybersecurityRecord> cyber = capturedCyber();
        List<EconomicRecord> economic = capturedEconomic();

        assertThat(military).hasSize(10_000);
        assertThat(cyber).hasSize(5_000);
        assertThat(economic).hasSize(4_000);
        assertThat(military).allSatisfy(record -> {
            assertThat(record.getCreatedAt()).isNotNull();
            assertThat(record.getRiskScore()).isEqualTo(77.0);
        });
        assertThat(military.stream().map(MilitaryIntelligenceRecord::getCountry).distinct())
                .contains("United States", "Brazil", "India", "Australia")
                .hasSizeGreaterThan(30);
    }

    private List<MilitaryIntelligenceRecord> capturedMilitary() {
        @SuppressWarnings("unchecked")
        ArgumentCaptor<Iterable<MilitaryIntelligenceRecord>> captor = ArgumentCaptor.forClass(Iterable.class);
        verify(militaryRepository).saveAll(captor.capture());
        return toList(captor.getValue());
    }

    private List<CybersecurityRecord> capturedCyber() {
        @SuppressWarnings("unchecked")
        ArgumentCaptor<Iterable<CybersecurityRecord>> captor = ArgumentCaptor.forClass(Iterable.class);
        verify(cybersecurityRepository).saveAll(captor.capture());
        return toList(captor.getValue());
    }

    private List<EconomicRecord> capturedEconomic() {
        @SuppressWarnings("unchecked")
        ArgumentCaptor<Iterable<EconomicRecord>> captor = ArgumentCaptor.forClass(Iterable.class);
        verify(economicRepository).saveAll(captor.capture());
        return toList(captor.getValue());
    }

    private static <T> List<T> toList(Iterable<T> records) {
        return StreamSupport.stream(records.spliterator(), false).toList();
    }
}
