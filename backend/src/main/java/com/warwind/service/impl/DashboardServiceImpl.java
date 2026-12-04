package com.warwind.service.impl;

import com.warwind.domain.CybersecurityRecord;
import com.warwind.domain.EconomicRecord;
import com.warwind.domain.IntelligenceRecord;
import com.warwind.domain.MilitaryIntelligenceRecord;
import com.warwind.dto.dashboard.DashboardOverview;
import com.warwind.dto.dashboard.HotspotDto;
import com.warwind.dto.dashboard.TimelinePoint;
import com.warwind.repository.CybersecurityRepository;
import com.warwind.repository.EconomicRepository;
import com.warwind.repository.MilitaryIntelligenceRepository;
import com.warwind.repository.SimulationLogRepository;
import com.warwind.service.DashboardService;
import com.warwind.service.IntelligenceService;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.bson.Document;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

@Service
public class DashboardServiceImpl implements DashboardService {
    private static final int HOTSPOT_PER_DOMAIN_LIMIT = 85;
    private static final int TIMELINE_BUCKETS = 6;
    private static final int TIMELINE_BUCKET_HOURS = 12;

    private final MilitaryIntelligenceRepository militaryRepository;
    private final CybersecurityRepository cybersecurityRepository;
    private final EconomicRepository economicRepository;
    private final SimulationLogRepository simulationLogRepository;
    private final IntelligenceService intelligenceService;
    private final MongoTemplate mongoTemplate;

    public DashboardServiceImpl(
            MilitaryIntelligenceRepository militaryRepository,
            CybersecurityRepository cybersecurityRepository,
            EconomicRepository economicRepository,
            SimulationLogRepository simulationLogRepository,
            IntelligenceService intelligenceService,
            MongoTemplate mongoTemplate
    ) {
        this.militaryRepository = militaryRepository;
        this.cybersecurityRepository = cybersecurityRepository;
        this.economicRepository = economicRepository;
        this.simulationLogRepository = simulationLogRepository;
        this.intelligenceService = intelligenceService;
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public DashboardOverview overview() {
        long military = militaryRepository.count();
        long cyber = cybersecurityRepository.count();
        long economic = economicRepository.count();
        long simulations = simulationLogRepository.count();
        double globalThreat = averageRiskAcrossCollections();

        Map<String, Long> counts = new LinkedHashMap<>();
        counts.put("military", military);
        counts.put("cyber", cyber);
        counts.put("economic", economic);

        List<String> alerts = latestRecords().stream()
                .sorted(Comparator.comparingDouble(IntelligenceRecord::getRiskScore).reversed())
                .limit(5)
                .map(record -> record.getSeverity() + " - " + record.getSummary())
                .toList();

        return new DashboardOverview(military, cyber, economic, simulations, round(globalThreat),
                readiness(globalThreat), alerts, counts);
    }

    @Override
    public List<HotspotDto> hotspots() {
        List<IntelligenceRecord> spread = new ArrayList<>();
        Query milQuery = new Query().with(Sort.by(Sort.Direction.DESC, "createdAt")).limit(HOTSPOT_PER_DOMAIN_LIMIT);
        Query cybQuery = new Query().with(Sort.by(Sort.Direction.DESC, "createdAt")).limit(HOTSPOT_PER_DOMAIN_LIMIT);
        Query ecoQuery = new Query().with(Sort.by(Sort.Direction.DESC, "createdAt")).limit(HOTSPOT_PER_DOMAIN_LIMIT);
        spread.addAll(mongoTemplate.find(milQuery, MilitaryIntelligenceRecord.class));
        spread.addAll(mongoTemplate.find(cybQuery, CybersecurityRecord.class));
        spread.addAll(mongoTemplate.find(ecoQuery, EconomicRecord.class));

        return spread.stream()
                .sorted(Comparator.comparingDouble(IntelligenceRecord::getRiskScore).reversed())
                .map(record -> new HotspotDto(record.getEventCode(), record.getDomain().name(),
                        record.getCountry() + " " + record.getDomain().name(), record.getRegion(), record.getCountry(),
                        record.getLatitude(), record.getLongitude(), round(record.getRiskScore()),
                        record.getSeverity().name(), record.getSummary()))
                .toList();
    }

    @Override
    public List<TimelinePoint> timeline() {
        Instant now = Instant.now();
        List<TimelinePoint> points = new ArrayList<>(TIMELINE_BUCKETS);
        for (int i = TIMELINE_BUCKETS - 1; i >= 0; i--) {
            Instant start = now.minus((long) (i + 1) * TIMELINE_BUCKET_HOURS, ChronoUnit.HOURS);
            Instant end = now.minus((long) i * TIMELINE_BUCKET_HOURS, ChronoUnit.HOURS);
            String label = i == 0 ? "Now" : "-" + (i * TIMELINE_BUCKET_HOURS) + "h";
            int mil = countInRange("military_intelligence", start, end);
            int cyb = countInRange("cybersecurity_intelligence", start, end);
            int eco = countInRange("economic_intelligence", start, end);
            points.add(new TimelinePoint(label, mil, cyb, eco));
        }
        return points;
    }

    private double averageRiskAcrossCollections() {
        double totalWeighted = 0;
        long totalCount = 0;
        for (String collection : List.of("military_intelligence", "cybersecurity_intelligence", "economic_intelligence")) {
            Aggregation agg = Aggregation.newAggregation(
                    Aggregation.group().avg("riskScore").as("avgRisk").count().as("count")
            );
            AggregationResults<Document> result = mongoTemplate.aggregate(agg, collection, Document.class);
            Document doc = result.getUniqueMappedResult();
            if (doc != null && doc.get("avgRisk") != null && doc.get("count") != null) {
                double avg = ((Number) doc.get("avgRisk")).doubleValue();
                long count = ((Number) doc.get("count")).longValue();
                totalWeighted += avg * count;
                totalCount += count;
            }
        }
        if (totalCount == 0) {
            return latestRecords().stream()
                    .mapToDouble(IntelligenceRecord::getRiskScore)
                    .average()
                    .orElse(42.0);
        }
        return totalWeighted / totalCount;
    }

    private int countInRange(String collection, Instant start, Instant end) {
        Aggregation agg = Aggregation.newAggregation(
                Aggregation.match(Criteria.where("createdAt").gte(Date.from(start)).lt(Date.from(end))),
                Aggregation.count().as("total")
        );
        Document doc = mongoTemplate.aggregate(agg, collection, Document.class).getUniqueMappedResult();
        return doc != null && doc.get("total") != null ? ((Number) doc.get("total")).intValue() : 0;
    }

    private List<IntelligenceRecord> latestRecords() {
        List<IntelligenceRecord> records = new ArrayList<>();
        records.addAll(intelligenceService.latestMilitary());
        records.addAll(intelligenceService.latestCyber());
        records.addAll(intelligenceService.latestEconomic());
        return records;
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

