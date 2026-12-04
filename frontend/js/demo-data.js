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
    ["Western Europe", "United Kingdom", 51.51, -0.13],
    ["Western Europe", "France", 48.86, 2.35],
    ["Central Europe", "Germany", 52.52, 13.41],
    ["Eastern Europe", "Poland", 52.23, 21.01],
    ["Eastern Europe", "Ukraine", 50.45, 30.52],
    ["Baltic Corridor", "Lithuania", 54.69, 25.28],
    ["Arctic Route", "Norway", 59.91, 10.75],
    ["Mediterranean", "Italy", 41.90, 12.50],
    ["Black Sea", "Turkey", 39.93, 32.86],
    ["North Africa", "Egypt", 30.04, 31.24],
    ["West Africa", "Nigeria", 9.08, 7.40],
    ["Horn of Africa", "Djibouti", 11.57, 43.15],
    ["East Africa", "Kenya", -1.29, 36.82],
    ["Southern Africa", "South Africa", -25.75, 28.23],
    ["Persian Gulf", "Iran", 35.69, 51.39],
    ["Persian Gulf", "Saudi Arabia", 24.71, 46.68],
    ["Middle East", "United Arab Emirates", 24.45, 54.37],
    ["Levant", "Israel", 31.77, 35.21],
    ["South Asia", "Pakistan", 33.68, 73.05],
    ["South Asia", "India", 28.61, 77.21],
    ["Central Asia", "Kazakhstan", 51.16, 71.47],
    ["East Asia", "China", 39.90, 116.41],
    ["South China Sea", "Taiwan", 25.03, 121.56],
    ["East Asia", "Japan", 35.68, 139.76],
    ["East Asia", "South Korea", 37.57, 126.98],
    ["South China Sea", "Philippines", 14.60, 120.98],
    ["Southeast Asia", "Singapore", 1.35, 103.82],
    ["Oceania", "Australia", -35.28, 149.13]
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
    { label: "T-5", military: 12, cyber: 9, economic: 7 },
    { label: "T-4", military: 18, cyber: 13, economic: 10 },
    { label: "T-3", military: 24, cyber: 19, economic: 15 },
    { label: "T-2", military: 32, cyber: 25, economic: 21 },
    { label: "T-1", military: 38, cyber: 31, economic: 27 },
    { label: "T-0", military: 46, cyber: 35, economic: 30 }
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
      createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24).toISOString(),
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

  function fallbackThreat(index, domain, location) {
    const [region, country, latitude, longitude] = location;
    const severity = randomItem(["CRITICAL", "HIGH", "HIGH", "MEDIUM", "MEDIUM", "LOW"]);
    const riskScore = riskForSeverity(severity);
    const prefix = { MILITARY: "MIL", CYBER: "CYB", ECONOMIC: "ECO" }[domain];
    const code = `${prefix}-DEMO-${String(index).padStart(4, "0")}`;

    if (domain === "MILITARY") {
      const unitType = randomItem(["armored brigade", "air defense battery", "naval patrol group", "drone squadron", "logistics convoy"]);
      const movementType = randomItem(["forward deployment", "border reinforcement", "rapid mobilization", "exercise surge"]);
      return threat(code, domain, severity, riskScore, region, country, latitude, longitude,
        `${unitType} reports ${movementType} near a strategic corridor in ${country}.`, {
          unitType,
          movementType,
          forceSize: Math.floor(600 + Math.random() * 7400),
          posture: randomItem(["monitoring", "escalating", "defensive", "probing"]),
          equipmentSignature: randomItem(["tracked armor and mobile radar", "SAM launchers", "amphibious assets", "drone overwatch"])
        });
    }
    if (domain === "CYBER") {
      const attackVector = randomItem(["phishing", "credential stuffing", "ransomware staging", "supply-chain intrusion", "DDoS swarm"]);
      const targetSector = randomItem(["energy", "finance", "telecom", "defense logistics", "transport"]);
      return threat(code, domain, severity, riskScore, region, country, latitude, longitude,
        `Cyber campaign using ${attackVector} pressure against ${targetSector} in ${country}.`, {
          attackVector,
          actor: randomItem(["state-aligned intrusion set", "criminal affiliate", "hacktivist cell", "regional cyber proxy"]),
          targetSector,
          indicators: [`198.51.100.${10 + (index % 200)}`, `demo-${index}.warwind.local`],
          blocked: index % 3 === 0,
          dataSensitivity: Math.round((35 + Math.random() * 65) * 10) / 10
        });
    }
    const indicator = randomItem(["currency pressure", "energy shock", "shipping disruption", "insurance spike", "export restriction"]);
    const market = randomItem(["energy", "grain", "semiconductors", "shipping", "finance"]);
    return threat(code, domain, severity, riskScore, region, country, latitude, longitude,
      `${indicator} creates elevated strategic exposure in ${market} for ${country}.`, {
        indicator,
        market,
        inflationDelta: Math.round((-1.5 + Math.random() * 8) * 10) / 10,
        currencyPressure: Math.round((20 + Math.random() * 75) * 10) / 10,
        supplyChainStress: Math.round((25 + Math.random() * 70) * 10) / 10
      });
  }

  function refreshDemoFallback(militaryCount = 24, cyberCount = 16, economicCount = 12, logs = 8) {
    const nextMil = shuffledLocations(Math.min(30, militaryCount)).map((loc, i) => fallbackThreat(i + 1, "MILITARY", loc));
    const nextCyb = shuffledLocations(Math.min(25, cyberCount)).map((loc, i) => fallbackThreat(i + 1, "CYBER", loc));
    const nextEco = shuffledLocations(Math.min(20, economicCount)).map((loc, i) => fallbackThreat(i + 1, "ECONOMIC", loc));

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
