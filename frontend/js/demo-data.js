const WarWindDemoData = (() => {
  const demoLocations = [
    ["North America", "United States", 38.90, -77.04],
    ["North America", "Canada", 45.42, -75.69],
    ["North America", "Mexico", 19.43, -99.13],
    ["Caribbean", "Cuba", 23.11, -82.37],
    ["Central America", "Panama", 8.98, -79.52],
    ["South America", "Brazil", -15.79, -47.88],
    ["South America", "Argentina", -34.60, -58.38],
    ["South America", "Chile", -33.45, -70.66],
    ["South America", "Colombia", 4.71, -74.07],
    ["South America", "Peru", -12.05, -77.04],
    ["Western Europe", "United Kingdom", 51.51, -0.13],
    ["Western Europe", "France", 48.86, 2.35],
    ["Central Europe", "Germany", 52.52, 13.41],
    ["Southern Europe", "Spain", 40.42, -3.70],
    ["Mediterranean", "Italy", 41.90, 12.50],
    ["Northern Europe", "Sweden", 59.33, 18.07],
    ["Arctic Route", "Norway", 59.91, 10.75],
    ["Eastern Europe", "Poland", 52.23, 21.01],
    ["Eastern Europe", "Ukraine", 50.45, 30.52],
    ["Baltic Corridor", "Lithuania", 54.69, 25.28],
    ["Black Sea", "Turkey", 39.93, 32.86],
    ["North Africa", "Morocco", 34.02, -6.83],
    ["North Africa", "Egypt", 30.04, 31.24],
    ["West Africa", "Nigeria", 9.08, 7.40],
    ["West Africa", "Ghana", 5.56, -0.20],
    ["Central Africa", "Angola", -8.84, 13.23],
    ["Horn of Africa", "Ethiopia", 8.98, 38.76],
    ["Horn of Africa", "Djibouti", 11.57, 43.15],
    ["East Africa", "Kenya", -1.29, 36.82],
    ["Southern Africa", "South Africa", -25.75, 28.23],
    ["Persian Gulf", "Iran", 35.69, 51.39],
    ["Persian Gulf", "Saudi Arabia", 24.71, 46.68],
    ["Middle East", "United Arab Emirates", 24.45, 54.37],
    ["Levant", "Israel", 31.77, 35.21],
    ["South Asia", "Pakistan", 33.68, 73.05],
    ["South Asia", "India", 28.61, 77.21],
    ["South Asia", "Bangladesh", 23.81, 90.41],
    ["Indian Ocean", "Sri Lanka", 6.93, 79.86],
    ["Central Asia", "Kazakhstan", 51.16, 71.47],
    ["Central Asia", "Uzbekistan", 41.31, 69.24],
    ["East Asia", "China", 39.90, 116.41],
    ["South China Sea", "Taiwan", 25.03, 121.56],
    ["East Asia", "Japan", 35.68, 139.76],
    ["East Asia", "South Korea", 37.57, 126.98],
    ["South China Sea", "Philippines", 14.60, 120.98],
    ["Southeast Asia", "Vietnam", 21.03, 105.85],
    ["Southeast Asia", "Thailand", 13.76, 100.50],
    ["Southeast Asia", "Singapore", 1.35, 103.82],
    ["Southeast Asia", "Indonesia", -6.21, 106.85],
    ["Oceania", "Australia", -35.28, 149.13],
    ["Oceania", "New Zealand", -41.29, 174.78],
    ["Pacific Islands", "Papua New Guinea", -9.44, 147.18]
  ];

  const demoMilitary = [];
  const demoCyber = [];
  const demoEconomic = [];
  const allDemoThreats = [];
  const demoHotspots = [];
  const demoRecent = { military: demoMilitary, cyber: demoCyber, economic: demoEconomic };
  const demoOverview = {
    militaryRecords: 0,
    cybersecurityRecords: 0,
    economicRecords: 0,
    simulationLogs: 0,
    globalThreatIndex: 0,
    readinessLevel: "STABLE",
    activeAlerts: [],
    domainCounts: { military: 0, cyber: 0, economic: 0 }
  };
  const demoTimeline = [
    { label: "-60h", military: 14, cyber: 11, economic: 9 },
    { label: "-48h", military: 19, cyber: 15, economic: 12 },
    { label: "-36h", military: 23, cyber: 18, economic: 15 },
    { label: "-24h", military: 28, cyber: 22, economic: 19 },
    { label: "-12h", military: 34, cyber: 27, economic: 22 },
    { label: "Now", military: 41, cyber: 31, economic: 25 }
  ];
  const demoBriefing = { title: "WarWind Briefing", briefing: "", alerts: [], generatedAt: new Date().toISOString() };

  function randomItem(values) {
    return values[Math.floor(Math.random() * values.length)];
  }

  function threat(eventCode, domain, severity, riskScore, region, country, latitude, longitude, summary, details) {
    return {
      eventCode,
      domain,
      severity,
      riskScore,
      region,
      country,
      latitude,
      longitude,
      confidence: riskScore > 80 ? 0.91 : riskScore > 60 ? 0.79 : 0.64,
      summary,
      tags: [domain.toLowerCase(), severity.toLowerCase(), "demo-fallback"],
      createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 72).toISOString(),
      ...details
    };
  }

  function riskForSeverity(severity) {
    const bands = { CRITICAL: [84, 98], HIGH: [66, 83], MEDIUM: [38, 65], LOW: [16, 37] };
    const [min, max] = bands[severity] || bands.MEDIUM;
    return Math.round((min + Math.random() * (max - min)) * 10) / 10;
  }

  function shuffledLocations(count) {
    const rows = [];
    const locations = [...demoLocations];
    while (rows.length < count) {
      for (let i = locations.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [locations[i], locations[j]] = [locations[j], locations[i]];
      }
      rows.push(...locations);
    }
    return rows.slice(0, count);
  }

  function jitter(value) {
    return Number((value + (Math.random() - 0.5) * 2.2).toFixed(4));
  }

  function fallbackThreat(index, domain, location, runTag) {
    const [region, country, latitude, longitude] = location;
    const severity = randomItem(["CRITICAL", "HIGH", "HIGH", "MEDIUM", "MEDIUM", "LOW"]);
    const riskScore = riskForSeverity(severity);
    const prefix = { MILITARY: "MIL", CYBER: "CYB", ECONOMIC: "ECO" }[domain];
    const code = `${prefix}-${runTag}-${String(index).padStart(4, "0")}`;

    if (domain === "MILITARY") {
      const unitType = randomItem(["3rd Mechanized Brigade", "Maritime Task Group", "SAM Air-Defense Battery", "ISR Drone Squadron", "Electronic Warfare Detachment"]);
      const movementType = randomItem(["forward railhead deployment", "border sector reinforcement", "maritime corridor patrol", "airspace ADIZ probing", "GPS/RF jamming sweep"]);
      const equipmentSignature = randomItem(["tracked armor & counter-battery radar", "guided-missile frigates", "long-range SAM launchers", "tactical UAVs & SATCOM relays"]);
      return threat(code, domain, severity, riskScore, region, country, jitter(latitude), jitter(longitude),
        `Satellite imagery confirms ${unitType} executing ${movementType} in ${region} (${country}); signature: ${equipmentSignature}.`, {
          unitType,
          movementType,
          forceSize: Math.floor(600 + Math.random() * 8400),
          posture: randomItem(["monitoring", "escalating", "defensive", "probing", "mobilizing"]),
          equipmentSignature
        });
    }
    if (domain === "CYBER") {
      const attackVector = randomItem(["zero-day VPN exploitation", "ICS/SCADA Modbus probing", "BGP route hijacking", "spear-phishing campaign", "supply-chain poisoning", "ransomware pre-staging"]);
      const targetSector = randomItem(["power grid & energy", "central banking", "5G telecom backbone", "defense logistics", "maritime port authority"]);
      const actor = randomItem(["APT-41 / Brass Typhoon", "Sandworm-linked cluster", "UNC-3944 intrusion group", "Volt-aligned proxy cell"]);
      const blocked = index % 3 === 0;
      return threat(code, domain, severity, riskScore, region, country, jitter(latitude), jitter(longitude),
        `SOC telemetry flagged ${attackVector} by ${actor} against ${targetSector} in ${country} (${blocked ? "partially contained" : "uncontained"}).`, {
          attackVector,
          actor,
          targetSector,
          indicators: [`198.51.100.${10 + (index % 230)}`, `c2-${runTag.toLowerCase()}-${index}.telemetry-sync.net`],
          blocked,
          dataSensitivity: Math.round((38 + Math.random() * 62) * 10) / 10
        });
    }
    const indicator = randomItem(["sovereign FX reserve stress", "maritime war-risk insurance spike", "LNG tanker rerouting", "semiconductor export curb", "grain corridor tariff shock"]);
    const market = randomItem(["energy & LNG", "grain & agri-futures", "semiconductors", "maritime shipping", "sovereign FX"]);
    return threat(code, domain, severity, riskScore, region, country, jitter(latitude), jitter(longitude),
      `Macro risk alert: ${indicator} impacting ${market} supply chains in ${country} (${region}).`, {
        indicator,
        market,
        inflationDelta: Math.round((-1.2 + Math.random() * 8.5) * 10) / 10,
        currencyPressure: Math.round((22 + Math.random() * 75) * 10) / 10,
        supplyChainStress: Math.round((28 + Math.random() * 70) * 10) / 10
      });
  }

  function refreshDemoFallback(militaryCount = 48, cyberCount = 36, economicCount = 28, logs = 8) {
    const runTag = Date.now().toString(36).slice(-4).toUpperCase();
    const nextMil = shuffledLocations(Math.min(52, militaryCount)).map((loc, i) => fallbackThreat(i + 1, "MILITARY", loc, runTag));
    const nextCyb = shuffledLocations(Math.min(44, cyberCount)).map((loc, i) => fallbackThreat(i + 1, "CYBER", loc, runTag));
    const nextEco = shuffledLocations(Math.min(36, economicCount)).map((loc, i) => fallbackThreat(i + 1, "ECONOMIC", loc, runTag));

    demoMilitary.splice(0, demoMilitary.length, ...nextMil);
    demoCyber.splice(0, demoCyber.length, ...nextCyb);
    demoEconomic.splice(0, demoEconomic.length, ...nextEco);
    allDemoThreats.splice(0, allDemoThreats.length, ...demoMilitary, ...demoCyber, ...demoEconomic);

    const avgRisk = allDemoThreats.reduce((sum, item) => sum + item.riskScore, 0) / Math.max(1, allDemoThreats.length);
    demoOverview.militaryRecords = militaryCount;
    demoOverview.cybersecurityRecords = cyberCount;
    demoOverview.economicRecords = economicCount;
    demoOverview.simulationLogs = logs;
    demoOverview.globalThreatIndex = Math.round(avgRisk * 10) / 10;
    demoOverview.readinessLevel = avgRisk >= 82 ? "RED WATCH" : avgRisk >= 64 ? "ORANGE WATCH" : avgRisk >= 42 ? "ELEVATED" : "STABLE";
    demoOverview.domainCounts = { military: militaryCount, cyber: cyberCount, economic: economicCount };
    demoOverview.activeAlerts = allDemoThreats
      .filter((item) => item.severity === "CRITICAL" || item.severity === "HIGH")
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 5)
      .map((item) => `${item.severity} - ${item.summary}`);

    demoHotspots.splice(0, demoHotspots.length, ...allDemoThreats.map((item) => ({
      code: item.eventCode,
      eventCode: item.eventCode,
      domain: item.domain,
      label: `${item.country} ${item.domain}`,
      region: item.region,
      country: item.country,
      latitude: item.latitude,
      longitude: item.longitude,
      riskScore: item.riskScore,
      severity: item.severity,
      summary: item.summary
    })));

    const highest = [...allDemoThreats].sort((a, b) => b.riskScore - a.riskScore)[0];
    const lowest = [...allDemoThreats].sort((a, b) => a.riskScore - b.riskScore)[0];
    demoBriefing.briefing = `WarWind offline demo briefing. Tracked signals: ${militaryCount} military, ${cyberCount} cyber, ${economicCount} economic. Highest threat: ${highest.country}, ${highest.region}, risk ${highest.riskScore}. Lowest tracked threat: ${lowest.country}, ${lowest.region}, risk ${lowest.riskScore}.`;
    demoBriefing.alerts = demoOverview.activeAlerts;
    demoBriefing.generatedAt = new Date().toISOString();
  }

  function demoCollectionCounts() {
    return [
      { collectionName: "military_intelligence", documentCount: demoOverview.militaryRecords },
      { collectionName: "cybersecurity_intelligence", documentCount: demoOverview.cybersecurityRecords },
      { collectionName: "economic_intelligence", documentCount: demoOverview.economicRecords },
      { collectionName: "simulation_logs", documentCount: demoOverview.simulationLogs }
    ];
  }

  refreshDemoFallback();

  return {
    demoOverview,
    demoHotspots,
    demoTimeline,
    demoRecent,
    demoBriefing,
    allDemoThreats,
    refreshDemoFallback,
    demoCollectionCounts
  };
})();
