package com.warwind.service.impl;

import com.warwind.domain.CybersecurityRecord;
import com.warwind.domain.EconomicRecord;
import com.warwind.domain.MilitaryIntelligenceRecord;
import com.warwind.domain.SeverityLevel;
import com.warwind.dto.dashboard.RecentIntelligenceResponse;
import com.warwind.repository.CybersecurityRepository;
import com.warwind.repository.EconomicRepository;
import com.warwind.repository.MilitaryIntelligenceRepository;
import com.warwind.service.IntelligenceService;
import com.warwind.service.risk.RiskScoringEngine;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import org.springframework.stereotype.Service;

@Service
public class IntelligenceServiceImpl implements IntelligenceService {
    private static final int MAX_SYNTHETIC_RECORDS = 50_000;
    private static final int LARGE_DATASET_THRESHOLD = 1_000;
    private static final Location[] LOCATIONS = {
            new Location("North America", "United States", 38.90, -77.04),
            new Location("North America", "Canada", 45.42, -75.69),
            new Location("North America", "Mexico", 19.43, -99.13),
            new Location("Caribbean", "Cuba", 23.11, -82.37),
            new Location("Central America", "Panama", 8.98, -79.52),
            new Location("South America", "Brazil", -15.79, -47.88),
            new Location("South America", "Argentina", -34.60, -58.38),
            new Location("South America", "Chile", -33.45, -70.66),
            new Location("South America", "Colombia", 4.71, -74.07),
            new Location("Western Europe", "United Kingdom", 51.51, -0.13),
            new Location("Western Europe", "France", 48.86, 2.35),
            new Location("Central Europe", "Germany", 52.52, 13.41),
            new Location("Eastern Europe", "Poland", 52.23, 21.01),
            new Location("Eastern Europe", "Ukraine", 50.45, 30.52),
            new Location("Baltic Corridor", "Lithuania", 54.69, 25.28),
            new Location("Arctic Route", "Norway", 59.91, 10.75),
            new Location("Mediterranean", "Italy", 41.90, 12.50),
            new Location("Black Sea", "Turkey", 39.93, 32.86),
            new Location("North Africa", "Morocco", 34.02, -6.83),
            new Location("North Africa", "Egypt", 30.04, 31.24),
            new Location("West Africa", "Nigeria", 9.08, 7.40),
            new Location("Horn of Africa", "Ethiopia", 8.98, 38.76),
            new Location("Horn of Africa", "Djibouti", 11.57, 43.15),
            new Location("East Africa", "Kenya", -1.29, 36.82),
            new Location("Southern Africa", "South Africa", -25.75, 28.23),
            new Location("Persian Gulf", "Iran", 35.69, 51.39),
            new Location("Persian Gulf", "Iraq", 33.31, 44.36),
            new Location("Persian Gulf", "Saudi Arabia", 24.71, 46.68),
            new Location("Middle East", "United Arab Emirates", 24.45, 54.37),
            new Location("Levant", "Israel", 31.77, 35.21),
            new Location("South Asia", "Pakistan", 33.68, 73.05),
            new Location("South Asia", "India", 28.61, 77.21),
            new Location("Central Asia", "Kazakhstan", 51.16, 71.47),
            new Location("Central Asia", "Afghanistan", 34.56, 69.21),
            new Location("East Asia", "China", 39.90, 116.41),
            new Location("South China Sea", "Taiwan", 25.03, 121.56),
            new Location("East Asia", "Japan", 35.68, 139.76),
            new Location("East Asia", "South Korea", 37.57, 126.98),
            new Location("South China Sea", "Philippines", 14.60, 120.98),
            new Location("Southeast Asia", "Vietnam", 21.03, 105.85),
            new Location("Southeast Asia", "Singapore", 1.35, 103.82),
            new Location("Southeast Asia", "Indonesia", -6.21, 106.85),
            new Location("Oceania", "Australia", -35.28, 149.13),
            new Location("Oceania", "New Zealand", -41.29, 174.78)
    };
    private static final SeverityLevel[] SEVERITY_SPREAD = {
            SeverityLevel.CRITICAL,
            SeverityLevel.HIGH,
            SeverityLevel.HIGH,
            SeverityLevel.MEDIUM,
            SeverityLevel.MEDIUM,
            SeverityLevel.LOW
    };

    private final MilitaryIntelligenceRepository militaryRepository;
    private final CybersecurityRepository cybersecurityRepository;
    private final EconomicRepository economicRepository;
    private final RiskScoringEngine riskScoringEngine;
    private final Random random = new Random(42);

    public IntelligenceServiceImpl(
            MilitaryIntelligenceRepository militaryRepository,
            CybersecurityRepository cybersecurityRepository,
            EconomicRepository economicRepository,
            RiskScoringEngine riskScoringEngine
    ) {
        this.militaryRepository = militaryRepository;
        this.cybersecurityRepository = cybersecurityRepository;
        this.economicRepository = economicRepository;
        this.riskScoringEngine = riskScoringEngine;
    }

    @Override
    public RecentIntelligenceResponse recent(int limit) {
        int safeLimit = Math.max(1, Math.min(20, limit));
        return new RecentIntelligenceResponse(
                latestMilitary().stream().limit(safeLimit).toList(),
                latestCyber().stream().limit(safeLimit).toList(),
                latestEconomic().stream().limit(safeLimit).toList()
        );
    }

    @Override
    public int seedDemoData(int countPerDomain) {
        Map<String, Integer> generated = seedVariedDemoData(countPerDomain);
        return generated.get("generated");
    }

    @Override
    public Map<String, Integer> seedVariedDemoData(int baseCount) {
        int requested = Math.max(9, Math.min(MAX_SYNTHETIC_RECORDS, baseCount));
        if (requested >= LARGE_DATASET_THRESHOLD) {
            int military = (requested * 10) / 19;
            int cyber = (requested * 5) / 19;
            int economic = requested - military - cyber;
            return generateSyntheticData(military, cyber, economic);
        }

        int base = Math.max(3, Math.min(250, requested));
        int military = Math.min(250, base + Math.max(2, base / 3));
        int cyber = Math.max(2, base - Math.max(1, base / 5));
        int economic = Math.max(2, base - Math.max(2, base / 3));
        return generateSyntheticData(military, cyber, economic);
    }

    @Override
    public Map<String, Integer> resetAndSeedDemoData(int baseCount) {
        clearIntelligenceData();
        return seedVariedDemoData(baseCount);
    }

    @Override
    public Map<String, Integer> resetAndGenerateSyntheticData(int military, int cyber, int economic) {
        clearIntelligenceData();
        return generateSyntheticData(
                Math.max(0, Math.min(MAX_SYNTHETIC_RECORDS, military)),
                Math.max(0, Math.min(MAX_SYNTHETIC_RECORDS, cyber)),
                Math.max(0, Math.min(MAX_SYNTHETIC_RECORDS, economic))
        );
    }

    @Override
    public void clearIntelligenceData() {
        militaryRepository.deleteAll();
        cybersecurityRepository.deleteAll();
        economicRepository.deleteAll();
    }

    @Override
    public List<MilitaryIntelligenceRecord> latestMilitary() {
        return militaryRepository.findTop20ByOrderByCreatedAtDesc();
    }

    @Override
    public List<CybersecurityRecord> latestCyber() {
        return cybersecurityRepository.findTop20ByOrderByCreatedAtDesc();
    }

    @Override
    public List<EconomicRecord> latestEconomic() {
        return economicRepository.findTop20ByOrderByCreatedAtDesc();
    }

    private Map<String, Integer> generateSyntheticData(int military, int cyber, int economic) {
        String runCode = Long.toString(System.currentTimeMillis(), 36).toUpperCase();
        List<MilitaryIntelligenceRecord> militaryRecords = new ArrayList<>(military);
        List<CybersecurityRecord> cyberRecords = new ArrayList<>(cyber);
        List<EconomicRecord> economicRecords = new ArrayList<>(economic);

        for (int i = 0; i < military; i++) {
            militaryRecords.add(military(i, runCode));
        }
        for (int i = 0; i < cyber; i++) {
            cyberRecords.add(cyber(i, runCode));
        }
        for (int i = 0; i < economic; i++) {
            economicRecords.add(economic(i, runCode));
        }

        militaryRepository.saveAll(militaryRecords);
        cybersecurityRepository.saveAll(cyberRecords);
        economicRepository.saveAll(economicRecords);
        return seedResult(military, cyber, economic);
    }

    private MilitaryIntelligenceRecord military(int index, String runCode) {
        int point = globalPoint(index);
        MilitaryIntelligenceRecord record = new MilitaryIntelligenceRecord();
        base(record, "MIL-GLOBAL-" + runCode + "-" + String.format("%05d", index), point);
        record.setUnitType(pick("armored brigade", "naval patrol group", "air defense battery", "logistics convoy"));
        record.setMovementType(pick("forward deployment", "border reinforcement", "rapid mobilization", "exercise surge", "maritime pressure", "airspace probing"));
        record.setForceSize(600 + random.nextInt(7400));
        record.setPosture(pick("monitoring", "escalating", "defensive", "probing"));
        record.setEquipmentSignature(pick("tracked armor and mobile radar", "amphibious assets", "SAM launchers", "supply columns", "drone overwatch", "mobile artillery"));
        record.setSummary(record.getUnitType() + " reports " + record.getMovementType() + " near a strategic corridor in " + record.getCountry() + ".");
        record.setTags(List.of("military", "movement", "hotspot"));
        record.setRiskScore(riskScoringEngine.score(record));
        return record;
    }

    private CybersecurityRecord cyber(int index, String runCode) {
        int point = globalPoint(index + 7);
        CybersecurityRecord record = new CybersecurityRecord();
        base(record, "CYB-GLOBAL-" + runCode + "-" + String.format("%05d", index), point);
        record.setAttackVector(pick("phishing", "credential stuffing", "supply-chain intrusion", "ransomware staging", "wiper staging", "credential replay"));
        record.setActor(pick("state-aligned intrusion set", "criminal affiliate", "hacktivist cell", "unknown advanced actor", "regional cyber proxy"));
        record.setTargetSector(pick("energy", "finance", "telecom", "defense logistics", "transport", "public sector"));
        record.setIndicators(List.of("198.51.100." + (10 + index % 200), "demo-signal-" + index + ".warwind.local"));
        record.setBlocked(index % 3 == 0);
        record.setDataSensitivity(35 + random.nextDouble() * 65);
        record.setSummary("Cyber campaign using " + record.getAttackVector() + " pressure against " + record.getTargetSector() + " in " + record.getCountry() + ".");
        record.setTags(List.of("cyber", "ioc", "defense"));
        record.setRiskScore(riskScoringEngine.score(record));
        return record;
    }

    private EconomicRecord economic(int index, String runCode) {
        int point = globalPoint(index + 13);
        EconomicRecord record = new EconomicRecord();
        base(record, "ECO-GLOBAL-" + runCode + "-" + String.format("%05d", index), point);
        record.setIndicator(pick("currency pressure", "energy shock", "food price volatility", "shipping disruption", "insurance spike", "export restriction"));
        record.setMarket(pick("energy", "grain", "semiconductors", "shipping", "finance", "rare earths"));
        record.setInflationDelta(-1.5 + random.nextDouble() * 8);
        record.setCurrencyPressure(20 + random.nextDouble() * 75);
        record.setSupplyChainStress(25 + random.nextDouble() * 70);
        record.setSummary(record.getIndicator() + " creates elevated strategic exposure in " + record.getMarket() + " for " + record.getCountry() + ".");
        record.setTags(List.of("economic", "risk", "market"));
        record.setRiskScore(riskScoringEngine.score(record));
        return record;
    }

    private void base(com.warwind.domain.IntelligenceRecord record, String code, int point) {
        Location location = LOCATIONS[point];
        Instant observedAt = Instant.now().minus(random.nextInt(72 * 60), ChronoUnit.MINUTES);
        record.setEventCode(code);
        record.setRegion(location.region());
        record.setCountry(location.country());
        record.setLatitude(location.latitude() + (random.nextDouble() - 0.5) * 1.4);
        record.setLongitude(location.longitude() + (random.nextDouble() - 0.5) * 1.4);
        record.setSeverity(SEVERITY_SPREAD[random.nextInt(SEVERITY_SPREAD.length)]);
        record.setConfidence(0.55 + random.nextDouble() * 0.44);
        record.setCreatedAt(observedAt);
        record.setUpdatedAt(observedAt);
    }

    private int globalPoint(int index) {
        return Math.floorMod(index + random.nextInt(LOCATIONS.length), LOCATIONS.length);
    }

    private String pick(String... values) {
        return values[random.nextInt(values.length)];
    }

    private Map<String, Integer> seedResult(int military, int cyber, int economic) {
        Map<String, Integer> result = new LinkedHashMap<>();
        result.put("military", military);
        result.put("cyber", cyber);
        result.put("economic", economic);
        result.put("generated", military + cyber + economic);
        return result;
    }

    private record Location(String region, String country, double latitude, double longitude) {
    }
}
