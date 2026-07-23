package com.warwind.service.impl;

import com.warwind.domain.IntelligenceRecord;
import com.warwind.dto.dashboard.DashboardOverview;
import com.warwind.dto.dashboard.HotspotDto;
import com.warwind.dto.dashboard.TimelinePoint;
import com.warwind.repository.CybersecurityRepository;
import com.warwind.repository.EconomicRepository;
import com.warwind.repository.MilitaryIntelligenceRepository;
import com.warwind.repository.SimulationLogRepository;
import com.warwind.service.DashboardService;
import com.warwind.service.IntelligenceService;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class DashboardServiceImpl implements DashboardService {
    private static final int TIMELINE_BUCKETS = 6;
    private static final int HOTSPOT_LIMIT = 240;
    private static final DateTimeFormatter TIMELINE_LABEL_FORMATTER =
            DateTimeFormatter.ofPattern("HH:mm").withZone(ZoneOffset.UTC);

    private final MilitaryIntelligenceRepository militaryRepository;
    private final CybersecurityRepository cybersecurityRepository;
    private final EconomicRepository economicRepository;
    private final SimulationLogRepository simulationLogRepository;
    private final IntelligenceService intelligenceService;

    public DashboardServiceImpl(
            MilitaryIntelligenceRepository militaryRepository,
            CybersecurityRepository cybersecurityRepository,
            EconomicRepository economicRepository,
            SimulationLogRepository simulationLogRepository,
            IntelligenceService intelligenceService
    ) {
        this.militaryRepository = militaryRepository;
        this.cybersecurityRepository = cybersecurityRepository;
        this.economicRepository = economicRepository;
        this.simulationLogRepository = simulationLogRepository;
        this.intelligenceService = intelligenceService;
    }

    @Override
    public DashboardOverview overview() {
        long military = militaryRepository.count();
        long cyber = cybersecurityRepository.count();
        long economic = economicRepository.count();
        long simulations = simulationLogRepository.count();
        List<IntelligenceRecord> records = allRecords();
        double globalThreat = records.stream()
                .mapToDouble(IntelligenceRecord::getRiskScore)
                .average()
                .orElse(42.0);

        Map<String, Long> counts = new LinkedHashMap<>();
        counts.put("military", military);
        counts.put("cyber", cyber);
        counts.put("economic", economic);

        List<String> alerts = records.stream()
                .sorted(Comparator.comparingDouble(IntelligenceRecord::getRiskScore).reversed())
                .limit(4)
                .map(record -> record.getSeverity() + " - " + record.getSummary())
                .toList();

        return new DashboardOverview(military, cyber, economic, simulations, round(globalThreat),
                readiness(globalThreat), alerts, counts);
    }

    @Override
    public List<HotspotDto> hotspots() {
        return allRecords().stream()
                .sorted(Comparator.comparingDouble(IntelligenceRecord::getRiskScore).reversed())
                .limit(HOTSPOT_LIMIT)
                .map(record -> new HotspotDto(record.getEventCode(), record.getDomain().name(),
                        record.getCountry() + " " + record.getDomain().name(), record.getRegion(), record.getCountry(),
                        record.getLatitude(), record.getLongitude(), round(record.getRiskScore()),
                        record.getSeverity().name(), record.getSummary()))
                .toList();
    }

    @Override
    public List<TimelinePoint> timeline() {
        List<? extends IntelligenceRecord> military = militaryRepository.findAll();
        List<? extends IntelligenceRecord> cyber = cybersecurityRepository.findAll();
        List<? extends IntelligenceRecord> economic = economicRepository.findAll();
        List<IntelligenceRecord> records = new ArrayList<>();
        records.addAll(military);
        records.addAll(cyber);
        records.addAll(economic);
        if (records.isEmpty()) {
            return List.of();
        }

        Instant first = records.stream()
                .map(this::createdAt)
                .min(Instant::compareTo)
                .orElse(Instant.now().minus(Duration.ofHours(6)));
        Instant last = records.stream()
                .map(this::createdAt)
                .max(Instant::compareTo)
                .orElse(Instant.now());
        long spanMillis = Math.max(1, Duration.between(first, last).toMillis() + 1);
        int[] militaryBuckets = new int[TIMELINE_BUCKETS];
        int[] cyberBuckets = new int[TIMELINE_BUCKETS];
        int[] economicBuckets = new int[TIMELINE_BUCKETS];

        addToBuckets(military, militaryBuckets, first, spanMillis);
        addToBuckets(cyber, cyberBuckets, first, spanMillis);
        addToBuckets(economic, economicBuckets, first, spanMillis);

        List<TimelinePoint> points = new ArrayList<>();
        for (int i = 0; i < TIMELINE_BUCKETS; i++) {
            Instant bucketStart = first.plusMillis((spanMillis * i) / TIMELINE_BUCKETS);
            points.add(new TimelinePoint(TIMELINE_LABEL_FORMATTER.format(bucketStart),
                    militaryBuckets[i], cyberBuckets[i], economicBuckets[i]));
        }
        return points;
    }

    private List<IntelligenceRecord> latestRecords() {
        List<IntelligenceRecord> records = new ArrayList<>();
        records.addAll(intelligenceService.latestMilitary());
        records.addAll(intelligenceService.latestCyber());
        records.addAll(intelligenceService.latestEconomic());
        return records;
    }

    private List<IntelligenceRecord> allRecords() {
        List<IntelligenceRecord> records = new ArrayList<>();
        records.addAll(militaryRepository.findAll());
        records.addAll(cybersecurityRepository.findAll());
        records.addAll(economicRepository.findAll());
        return records;
    }

    private void addToBuckets(List<? extends IntelligenceRecord> records, int[] buckets, Instant first, long spanMillis) {
        records.forEach(record -> {
            long offset = Math.max(0, Duration.between(first, createdAt(record)).toMillis());
            int bucket = (int) Math.min(TIMELINE_BUCKETS - 1, (offset * TIMELINE_BUCKETS) / spanMillis);
            buckets[bucket]++;
        });
    }

    private Instant createdAt(IntelligenceRecord record) {
        return record.getCreatedAt() == null ? Instant.now() : record.getCreatedAt();
    }

    private String readiness(double score) {
        if (score >= 82) {
            return "RED WATCH";
        }
        if (score >= 64) {
            return "ORANGE WATCH";
        }
        if (score >= 42) {
            return "ELEVATED";
        }
        return "STABLE";
    }

    private double round(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
