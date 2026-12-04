package com.warwind.service.impl;

import com.warwind.domain.CybersecurityRecord;
import com.warwind.domain.EconomicRecord;
import com.warwind.domain.IntelligenceRecord;
import com.warwind.domain.MilitaryIntelligenceRecord;
import com.warwind.domain.SeverityLevel;
import com.warwind.dto.dashboard.RecentIntelligenceResponse;
import com.warwind.dto.intelligence.CreateThreatRequest;
import com.warwind.repository.CybersecurityRepository;
import com.warwind.repository.EconomicRepository;
import com.warwind.repository.MilitaryIntelligenceRepository;
import com.warwind.service.IntelligenceService;
import com.warwind.service.risk.RiskScoringEngine;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;
import java.util.regex.Pattern;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

@Service
public class IntelligenceServiceImpl implements IntelligenceService {
    private static final int MAX_GENERATED_RECORDS = 50_000;
    private static final int LARGE_DATASET_THRESHOLD = 1_000;
    private static final Location[] LOCATIONS = {
            new Location("North America", "United States", 38.90, -77.04),
            new Location("North America", "Canada", 45.42, -75.69),
            new Location("North America", "Mexico", 19.43, -99.13),
            new Location("Caribbean", "Cuba", 23.11, -82.37),
            new Location("Caribbean", "Dominican Republic", 18.49, -69.93),
            new Location("Central America", "Panama", 8.98, -79.52),
            new Location("Central America", "Costa Rica", 9.93, -84.08),
            new Location("South America", "Brazil", -15.79, -47.88),
            new Location("South America", "Argentina", -34.60, -58.38),
            new Location("South America", "Chile", -33.45, -70.66),
            new Location("South America", "Colombia", 4.71, -74.07),
            new Location("South America", "Peru", -12.05, -77.04),
            new Location("South America", "Venezuela", 10.48, -66.90),
            new Location("Western Europe", "United Kingdom", 51.51, -0.13),
            new Location("Western Europe", "France", 48.86, 2.35),
            new Location("Central Europe", "Germany", 52.52, 13.41),
            new Location("Southern Europe", "Spain", 40.42, -3.70),
            new Location("Mediterranean", "Italy", 41.90, 12.50),
            new Location("Northern Europe", "Sweden", 59.33, 18.07),
            new Location("Arctic Route", "Norway", 59.91, 10.75),
            new Location("Eastern Europe", "Poland", 52.23, 21.01),
            new Location("Eastern Europe", "Ukraine", 50.45, 30.52),
            new Location("Baltic Corridor", "Lithuania", 54.69, 25.28),
            new Location("Black Sea", "Turkey", 39.93, 32.86),
            new Location("Eastern Mediterranean", "Greece", 37.98, 23.73),
            new Location("North Africa", "Morocco", 34.02, -6.83),
            new Location("North Africa", "Algeria", 36.75, 3.04),
            new Location("North Africa", "Egypt", 30.04, 31.24),
            new Location("West Africa", "Ghana", 5.56, -0.20),
            new Location("West Africa", "Nigeria", 9.08, 7.40),
            new Location("Central Africa", "Angola", -8.84, 13.23),
            new Location("Horn of Africa", "Ethiopia", 8.98, 38.76),
            new Location("Horn of Africa", "Djibouti", 11.57, 43.15),
            new Location("East Africa", "Kenya", -1.29, 36.82),
            new Location("East Africa", "Tanzania", -6.82, 39.28),
            new Location("Southern Africa", "South Africa", -25.75, 28.23),
            new Location("Persian Gulf", "Iran", 35.69, 51.39),
            new Location("Persian Gulf", "Iraq", 33.31, 44.36),
            new Location("Persian Gulf", "Saudi Arabia", 24.71, 46.68),
            new Location("Middle East", "United Arab Emirates", 24.45, 54.37),
            new Location("Middle East", "Qatar", 25.29, 51.53),
            new Location("Levant", "Israel", 31.77, 35.21),
            new Location("Levant", "Jordan", 31.95, 35.93),
            new Location("South Asia", "Pakistan", 33.68, 73.05),
            new Location("South Asia", "India", 28.61, 77.21),
            new Location("South Asia", "Bangladesh", 23.81, 90.41),
            new Location("Indian Ocean", "Sri Lanka", 6.93, 79.86),
            new Location("Central Asia", "Kazakhstan", 51.16, 71.47),
            new Location("Central Asia", "Uzbekistan", 41.31, 69.24),
            new Location("Central Asia", "Afghanistan", 34.56, 69.21),
            new Location("East Asia", "China", 39.90, 116.41),
            new Location("South China Sea", "Taiwan", 25.03, 121.56),
            new Location("East Asia", "Japan", 35.68, 139.76),
            new Location("East Asia", "South Korea", 37.57, 126.98),
            new Location("South China Sea", "Philippines", 14.60, 120.98),
            new Location("Southeast Asia", "Vietnam", 21.03, 105.85),
            new Location("Southeast Asia", "Thailand", 13.76, 100.50),
            new Location("Southeast Asia", "Malaysia", 3.14, 101.69),
            new Location("Southeast Asia", "Singapore", 1.35, 103.82),
            new Location("Southeast Asia", "Indonesia", -6.21, 106.85),
            new Location("Oceania", "Australia", -35.28, 149.13),
            new Location("Oceania", "New Zealand", -41.29, 174.78),
            new Location("Pacific Islands", "Papua New Guinea", -9.44, 147.18)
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
    private final MongoTemplate mongoTemplate;
    private final Random random = new Random();

    public IntelligenceServiceImpl(
            MilitaryIntelligenceRepository militaryRepository,
            CybersecurityRepository cybersecurityRepository,
            EconomicRepository economicRepository,
            RiskScoringEngine riskScoringEngine,
            MongoTemplate mongoTemplate
    ) {
        this.militaryRepository = militaryRepository;
        this.cybersecurityRepository = cybersecurityRepository;
        this.economicRepository = economicRepository;
        this.riskScoringEngine = riskScoringEngine;
        this.mongoTemplate = mongoTemplate;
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
    public Map<String, Object> search(String domain, String severity, String queryText, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(100, size));
        String normalizedDomain = domain == null ? "ALL" : domain.trim().toUpperCase(Locale.ROOT);
        String normalizedSeverity = severity == null ? "ALL" : severity.trim().toUpperCase(Locale.ROOT);
        String trimmedQuery = queryText == null ? "" : queryText.trim();

        List<Class<? extends IntelligenceRecord>> targets = switch (normalizedDomain) {
            case "MILITARY" -> List.of(MilitaryIntelligenceRecord.class);
            case "CYBER" -> List.of(CybersecurityRecord.class);
            case "ECONOMIC" -> List.of(EconomicRecord.class);
            default -> List.of(MilitaryIntelligenceRecord.class, CybersecurityRecord.class, EconomicRecord.class);
        };

        long total = 0;
        List<IntelligenceRecord> collected = new ArrayList<>();
        int fetchCap = (safePage + 1) * safeSize;

        for (Class<? extends IntelligenceRecord> target : targets) {
            Query query = buildFilterQuery(normalizedSeverity, trimmedQuery);
            total += mongoTemplate.count(query, target);
            query.with(Sort.by(Sort.Direction.DESC, "riskScore", "createdAt")).limit(fetchCap);
            collected.addAll(mongoTemplate.find(query, target));
        }

        collected.sort(Comparator.comparingDouble(IntelligenceRecord::getRiskScore).reversed());
        int fromIndex = Math.min(safePage * safeSize, collected.size());
        int toIndex = Math.min(fromIndex + safeSize, collected.size());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("items", collected.subList(fromIndex, toIndex));
        result.put("total", total);
        result.put("page", safePage);
        result.put("size", safeSize);
        return result;
    }

    @Override
    public IntelligenceRecord createThreat(CreateThreatRequest request) {
        String runCode = Long.toString(System.currentTimeMillis(), 36).toUpperCase(Locale.ROOT);
        Instant now = Instant.now();
        return switch (request.domain()) {
            case MILITARY, MULTI_DOMAIN -> {
                MilitaryIntelligenceRecord record = new MilitaryIntelligenceRecord();
                applyCreateFields(record, "MIL-MAN-" + runCode, request, now);
                record.setUnitType("analyst-reported unit");
                record.setMovementType("manual intelligence entry");
                record.setForceSize(1200);
                record.setPosture("escalating");
                record.setEquipmentSignature("field observation");
                record.setTags(List.of("military", "manual"));
                record.setRiskScore(riskScoringEngine.score(record));
                yield militaryRepository.save(record);
            }
            case CYBER -> {
                CybersecurityRecord record = new CybersecurityRecord();
                applyCreateFields(record, "CYB-MAN-" + runCode, request, now);
                record.setAttackVector("analyst-reported vector");
                record.setActor("reported threat actor");
                record.setTargetSector("critical infrastructure");
                record.setBlocked(false);
                record.setDataSensitivity(75);
                record.setTags(List.of("cyber", "manual"));
                record.setRiskScore(riskScoringEngine.score(record));
                yield cybersecurityRepository.save(record);
            }
            case ECONOMIC -> {
                EconomicRecord record = new EconomicRecord();
                applyCreateFields(record, "ECO-MAN-" + runCode, request, now);
                record.setIndicator("analyst-reported indicator");
                record.setMarket("strategic supply");
                record.setInflationDelta(4.2);
                record.setCurrencyPressure(65);
                record.setSupplyChainStress(70);
                record.setTags(List.of("economic", "manual"));
                record.setRiskScore(riskScoringEngine.score(record));
                yield economicRepository.save(record);
            }
        };
    }

    @Override
    public boolean deleteThreat(String domain, String eventCode) {
        String normalizedDomain = domain == null ? "" : domain.trim().toUpperCase(Locale.ROOT);
        Query query = Query.query(Criteria.where("eventCode").is(eventCode));
        long deleted = switch (normalizedDomain) {
            case "MILITARY" -> mongoTemplate.remove(query, MilitaryIntelligenceRecord.class).getDeletedCount();
            case "CYBER" -> mongoTemplate.remove(query, CybersecurityRecord.class).getDeletedCount();
            case "ECONOMIC" -> mongoTemplate.remove(query, EconomicRecord.class).getDeletedCount();
            default -> 0;
        };
        return deleted > 0;
    }

    private Query buildFilterQuery(String severity, String queryText) {
        List<Criteria> criteria = new ArrayList<>();
        if (!"ALL".equals(severity)) {
            criteria.add(Criteria.where("severity").is(severity));
        }
        if (!queryText.isEmpty()) {
            String escaped = Pattern.quote(queryText);
            criteria.add(new Criteria().orOperator(
                    Criteria.where("eventCode").regex(escaped, "i"),
                    Criteria.where("country").regex(escaped, "i"),
                    Criteria.where("region").regex(escaped, "i"),
                    Criteria.where("summary").regex(escaped, "i")
            ));
        }
        Query query = new Query();
        if (!criteria.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(criteria.toArray(Criteria[]::new)));
        }
        return query;
    }

    private void applyCreateFields(IntelligenceRecord record, String code, CreateThreatRequest request, Instant now) {
        record.setEventCode(code);
        record.setSeverity(request.severity());
        record.setRegion(request.region().trim());
        record.setCountry(request.country().trim());
        record.setLatitude(request.latitude());
        record.setLongitude(request.longitude());
        record.setConfidence(request.confidence());
        record.setSummary(request.summary().trim());
        record.setCreatedAt(now);
        record.setUpdatedAt(now);
    }

    @Override
    public int seedDemoData(int countPerDomain) {
        Map<String, Integer> generated = seedVariedDemoData(countPerDomain);
        return generated.get("generated");
    }

    @Override
    public Map<String, Integer> seedVariedDemoData(int baseCount) {
        int requested = Math.max(3, Math.min(MAX_GENERATED_RECORDS, baseCount));
        if (requested >= LARGE_DATASET_THRESHOLD) {
            int military = (requested * 10) / 19;
            int cyber = (requested * 5) / 19;
            int economic = requested - military - cyber;
            return generateSyntheticData(military, cyber, economic);
        }

        int base = Math.min(250, requested);
        int military = Math.min(250, base + Math.max(2, base / 3));
        int cyber = Math.max(2, base - Math.max(1, base / 5));
        int economic = Math.max(2, base - Math.max(2, base / 3));
        return generateSyntheticData(military, cyber, economic);
    }

    private Map<String, Integer> generateSyntheticData(int military, int cyber, int economic) {
        String runCode = Long.toString(System.currentTimeMillis(), 36).toUpperCase(Locale.ROOT);
        List<Location> militaryLocations = shuffledLocations();
        List<Location> cyberLocations = shuffledLocations();
        List<Location> economicLocations = shuffledLocations();
        List<MilitaryIntelligenceRecord> militaryRecords = new ArrayList<>(military);
        List<CybersecurityRecord> cyberRecords = new ArrayList<>(cyber);
        List<EconomicRecord> economicRecords = new ArrayList<>(economic);

        for (int i = 0; i < military; i++) {
            militaryRecords.add(military(i, runCode, locationFor(militaryLocations, i)));
        }
        for (int i = 0; i < cyber; i++) {
            cyberRecords.add(cyber(i, runCode, locationFor(cyberLocations, i)));
        }
        for (int i = 0; i < economic; i++) {
            economicRecords.add(economic(i, runCode, locationFor(economicLocations, i)));
        }

        militaryRepository.saveAll(militaryRecords);
        cybersecurityRepository.saveAll(cyberRecords);
        economicRepository.saveAll(economicRecords);
        return seedResult(military, cyber, economic);
    }

    @Override
    public Map<String, Integer> resetAndSeedDemoData(int baseCount) {
        clearIntelligenceData();
        return seedVariedDemoData(baseCount);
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

    private MilitaryIntelligenceRecord military(int index, String runCode, Location location) {
        MilitaryIntelligenceRecord record = new MilitaryIntelligenceRecord();
        base(record, "MIL-" + runCode + "-" + String.format("%05d", index + 1), location);
        record.setUnitType(pick(
                "3rd Mechanized Brigade", "Maritime Task Group", "SAM Air-Defense Battery",
                "Heavy Logistics Column", "ISR Drone Squadron", "Electronic Warfare Detachment",
                "Amphibious Readiness Unit", "Mobile Artillery Battalion"));
        record.setMovementType(pick(
                "forward railhead deployment", "border sector reinforcement", "rapid readiness mobilization",
                "live-fire exercise surge", "maritime corridor patrol", "airspace ADIZ probing",
                "GPS/RF jamming sweep", "nighttime armor dispersal"));
        record.setForceSize(600 + random.nextInt(8400));
        record.setPosture(pick("monitoring", "escalating", "defensive", "probing", "mobilizing"));
        record.setEquipmentSignature(pick(
                "tracked armor, counter-battery radar", "guided-missile frigates & patrol craft",
                "long-range SAM launchers & EW vans", "fuel/ammunition supply columns",
                "tactical UAVs & SATCOM relays", "self-propelled 155mm howitzers"));
        String template = pick(
                "%s detected conducting %s in %s (%s) with %s.",
                "Satellite imagery confirms %s executing %s near %s in %s; signature: %s.",
                "SIGINT/HUMINT reports %s posture shift (%s) across %s, %s involving %s.");
        record.setSummary(String.format(template,
                record.getUnitType(), record.getMovementType(), record.getRegion(),
                record.getCountry(), record.getEquipmentSignature()));
        record.setTags(List.of("military", record.getPosture(), "global-intel"));
        record.setRiskScore(riskScoringEngine.score(record));
        return record;
    }

    private CybersecurityRecord cyber(int index, String runCode, Location location) {
        CybersecurityRecord record = new CybersecurityRecord();
        base(record, "CYB-" + runCode + "-" + String.format("%05d", index + 1), location);
        record.setAttackVector(pick(
                "zero-day VPN exploitation", "ICS/SCADA Modbus probing", "BGP route hijacking",
                "spear-phishing with LNK payload", "supply-chain dependency poisoning",
                "ransomware pre-staging", "DNS tunneling exfiltration", "DDoS botnet amplification"));
        record.setActor(pick(
                "APT-41 / Brass Typhoon", "Sandworm-linked cluster", "UNC-3944 intrusion group",
                "Volt-aligned proxy cell", "Lazarus financial unit", "BlackCat-affiliated operators"));
        record.setTargetSector(pick(
                "power grid & energy", "central banking & SWIFT", "5G telecom backbone",
                "defense logistics", "maritime port authority", "aviation & ATC", "national healthcare"));
        record.setIndicators(List.of(
                "198.51.100." + (10 + random.nextInt(230)),
                "c2-" + runCode.toLowerCase(Locale.ROOT) + "-" + (100 + index) + ".telemetry-sync.net"));
        record.setBlocked(random.nextDouble() < 0.36);
        record.setDataSensitivity(38 + random.nextDouble() * 62);
        String template = pick(
                "%s attributed to %s targeting %s infrastructure in %s (%s).",
                "SOC telemetry flagged %s by %s against %s operators in %s, %s.",
                "Active %s campaign linked to %s detected in %s sector across %s (%s).");
        record.setSummary(String.format(template,
                record.getAttackVector(), record.getActor(), record.getTargetSector(),
                record.getCountry(), record.isBlocked() ? "partially contained" : "uncontained"));
        record.setTags(List.of("cyber", "ioc", record.isBlocked() ? "mitigated" : "active"));
        record.setRiskScore(riskScoringEngine.score(record));
        return record;
    }

    private EconomicRecord economic(int index, String runCode, Location location) {
        EconomicRecord record = new EconomicRecord();
        base(record, "ECO-" + runCode + "-" + String.format("%05d", index + 1), location);
        record.setIndicator(pick(
                "sovereign FX reserve stress", "maritime war-risk insurance spike", "LNG & crude tanker rerouting",
                "semiconductor export curb", "port container bottleneck", "grain corridor tariff shock",
                "critical mineral supply squeeze"));
        record.setMarket(pick(
                "energy & LNG", "grain & agri-futures", "semiconductors",
                "maritime shipping", "sovereign FX", "rare earths", "defense aerospace"));
        record.setInflationDelta(-1.2 + random.nextDouble() * 8.5);
        record.setCurrencyPressure(22 + random.nextDouble() * 75);
        record.setSupplyChainStress(28 + random.nextDouble() * 70);
        String template = pick(
                "%s is driving acute volatility in %s markets across %s (%s).",
                "Macro risk alert: %s impacting %s supply chains in %s, %s.",
                "Trade desk reports %s disrupting %s flows with elevated exposure for %s (%s).");
        record.setSummary(String.format(template,
                record.getIndicator(), record.getMarket(), record.getCountry(), record.getRegion()));
        record.setTags(List.of("economic", "macro-risk", "supply-chain"));
        record.setRiskScore(riskScoringEngine.score(record));
        return record;
    }

    private void base(com.warwind.domain.IntelligenceRecord record, String code, Location location) {
        Instant observedAt = Instant.now().minus(random.nextInt(72 * 60), ChronoUnit.MINUTES);
        record.setEventCode(code);
        record.setRegion(location.region());
        record.setCountry(location.country());
        record.setLatitude(location.latitude() + (random.nextDouble() - 0.5) * 2.4);
        record.setLongitude(location.longitude() + (random.nextDouble() - 0.5) * 2.4);
        record.setSeverity(SEVERITY_SPREAD[random.nextInt(SEVERITY_SPREAD.length)]);
        record.setConfidence(0.55 + random.nextDouble() * 0.44);
        record.setCreatedAt(observedAt);
        record.setUpdatedAt(observedAt);
    }

    private List<Location> shuffledLocations() {
        List<Location> locations = new ArrayList<>(List.of(LOCATIONS));
        Collections.shuffle(locations, random);
        return locations;
    }

    private Location locationFor(List<Location> locations, int index) {
        if (index > 0 && index % locations.size() == 0) {
            Collections.shuffle(locations, random);
        }
        return locations.get(index % locations.size());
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
