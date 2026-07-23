const WarWindApi = (() => {
  const baseUrl = "http://localhost:8080";
  let token = localStorage.getItem("warwindToken") || "";

  const demoMilitary = [
    threat("MIL-DEMO-001", "MILITARY", "CRITICAL", 92, "Eastern Europe", "Poland", 52.23, 21.01, "Armored brigade forward deployment detected near a strategic rail corridor.", {
      unitType: "armored brigade",
      movementType: "forward deployment",
      forceSize: 6200,
      posture: "escalating",
      equipmentSignature: "tracked armor, mobile radar, logistics convoy"
    }),
    threat("MIL-IRN-001", "MILITARY", "CRITICAL", 94, "Persian Gulf", "Iran", 35.69, 51.39, "Missile and air defense dispersal detected around command corridors near Tehran.", {
      unitType: "missile brigade",
      movementType: "rapid dispersal",
      forceSize: 5400,
      posture: "escalating",
      equipmentSignature: "mobile launchers, radar emitters, hardened logistics"
    }),
    threat("MIL-IRN-002", "MILITARY", "HIGH", 83, "Persian Gulf", "Iran", 29.59, 52.58, "Naval fast-attack craft activity increased near energy shipping approaches.", {
      unitType: "naval patrol group",
      movementType: "maritime pressure",
      forceSize: 1600,
      posture: "probing",
      equipmentSignature: "fast-attack craft, coastal radar, drone overwatch"
    }),
    threat("MIL-IRN-003", "MILITARY", "HIGH", 79, "Persian Gulf", "Iran", 31.32, 48.67, "Logistics convoy surge suggests reinforcement of western defense positions.", {
      unitType: "logistics convoy",
      movementType: "reinforcement surge",
      forceSize: 2900,
      posture: "defensive",
      equipmentSignature: "fuel carriers, bridge units, mobile air defense"
    }),
    threat("MIL-DEMO-002", "MILITARY", "HIGH", 76, "Baltic Corridor", "Lithuania", 54.69, 25.28, "Air defense battery repositioning around border-adjacent infrastructure.", {
      unitType: "air defense battery",
      movementType: "border reinforcement",
      forceSize: 1200,
      posture: "defensive",
      equipmentSignature: "SAM launchers and radar"
    }),
    threat("MIL-DEMO-003", "MILITARY", "MEDIUM", 52, "Central Asia", "Kazakhstan", 51.16, 71.47, "Logistics convoy activity increased near a regional supply hub.", {
      unitType: "logistics convoy",
      movementType: "supply surge",
      forceSize: 780,
      posture: "monitoring",
      equipmentSignature: "fuel carriers and bridge assets"
    }),
    threat("MIL-DEMO-004", "MILITARY", "LOW", 24, "Arctic Route", "Norway", 69.65, 18.96, "Routine patrol pattern observed with no direct escalation indicators.", {
      unitType: "naval patrol group",
      movementType: "routine patrol",
      forceSize: 260,
      posture: "stable",
      equipmentSignature: "coastal patrol craft"
    })
  ];

  const demoCyber = [
    threat("CYB-DEMO-001", "CYBER", "CRITICAL", 95, "Middle East", "United Arab Emirates", 24.45, 54.37, "Credential harvesting campaign targeting energy operators.", {
      attackVector: "phishing",
      actor: "state-aligned intrusion set",
      targetSector: "energy",
      indicators: ["198.51.100.42", "demo-energy-gateway.warwind.local"],
      blocked: false,
      dataSensitivity: 91
    }),
    threat("CYB-IRN-001", "CYBER", "CRITICAL", 91, "Persian Gulf", "Iran", 35.69, 51.39, "Coordinated wiper staging observed against transport and municipal networks.", {
      attackVector: "wiper staging",
      actor: "regional cyber proxy",
      targetSector: "transport",
      indicators: ["203.0.113.91", "update-gateway.irn-demo.local"],
      blocked: false,
      dataSensitivity: 88
    }),
    threat("CYB-IRN-002", "CYBER", "HIGH", 82, "Persian Gulf", "Iran", 32.65, 51.67, "Credential replay attempts are targeting refinery operators and logistics vendors.", {
      attackVector: "credential replay",
      actor: "state-aligned intrusion set",
      targetSector: "energy",
      indicators: ["198.51.100.131", "auth-sync.irn-demo.local"],
      blocked: true,
      dataSensitivity: 80
    }),
    threat("CYB-DEMO-002", "CYBER", "HIGH", 72, "South China Sea", "Taiwan", 25.03, 121.56, "Supply-chain intrusion attempts detected against telecom providers.", {
      attackVector: "supply-chain intrusion",
      actor: "unknown advanced actor",
      targetSector: "telecom",
      indicators: ["203.0.113.77", "cdn-update-check.example"],
      blocked: true,
      dataSensitivity: 78
    }),
    threat("CYB-DEMO-003", "CYBER", "MEDIUM", 49, "Eastern Europe", "Poland", 52.23, 21.01, "Distributed probing against public services remains below emergency threshold.", {
      attackVector: "DDoS probing",
      actor: "hacktivist cell",
      targetSector: "public sector",
      indicators: ["192.0.2.19"],
      blocked: true,
      dataSensitivity: 45
    }),
    threat("CYB-DEMO-004", "CYBER", "LOW", 22, "Central Asia", "Kazakhstan", 51.16, 71.47, "Low-confidence scanning activity observed from disposable infrastructure.", {
      attackVector: "scanning",
      actor: "unknown",
      targetSector: "transport",
      indicators: ["198.51.100.88"],
      blocked: true,
      dataSensitivity: 21
    })
  ];

  const demoEconomic = [
    threat("ECO-DEMO-001", "ECONOMIC", "CRITICAL", 87, "South China Sea", "Taiwan", 25.03, 121.56, "Semiconductor logistics shock creates multi-domain exposure.", {
      indicator: "shipping disruption",
      market: "semiconductors",
      inflationDelta: 7.4,
      currencyPressure: 84,
      supplyChainStress: 93
    }),
    threat("ECO-IRN-001", "ECONOMIC", "CRITICAL", 89, "Persian Gulf", "Iran", 35.69, 51.39, "Energy export uncertainty increases currency pressure and regional price volatility.", {
      indicator: "energy export shock",
      market: "energy",
      inflationDelta: 6.8,
      currencyPressure: 88,
      supplyChainStress: 84
    }),
    threat("ECO-IRN-002", "ECONOMIC", "HIGH", 81, "Persian Gulf", "Iran", 29.59, 52.58, "Insurance premiums and port delays are stressing commercial shipping routes.", {
      indicator: "shipping insurance spike",
      market: "shipping",
      inflationDelta: 4.9,
      currencyPressure: 72,
      supplyChainStress: 86
    }),
    threat("ECO-DEMO-002", "ECONOMIC", "HIGH", 69, "Middle East", "United Arab Emirates", 24.45, 54.37, "Energy market volatility increases strategic operating cost.", {
      indicator: "energy shock",
      market: "energy",
      inflationDelta: 4.8,
      currencyPressure: 62,
      supplyChainStress: 71
    }),
    threat("ECO-DEMO-003", "ECONOMIC", "MEDIUM", 46, "Horn of Africa", "Djibouti", 11.57, 43.15, "Port congestion may delay logistics schedules.", {
      indicator: "shipping congestion",
      market: "shipping",
      inflationDelta: 2.1,
      currencyPressure: 41,
      supplyChainStress: 58
    }),
    threat("ECO-DEMO-004", "ECONOMIC", "LOW", 19, "Baltic Corridor", "Lithuania", 54.69, 25.28, "Currency movement remains stable after routine market correction.", {
      indicator: "currency pressure",
      market: "finance",
      inflationDelta: 0.7,
      currencyPressure: 18,
      supplyChainStress: 20
    })
  ];

  const demoRecent = {
    military: demoMilitary,
    cyber: demoCyber,
    economic: demoEconomic
  };

  const allDemoThreats = [...demoMilitary, ...demoCyber, ...demoEconomic];

  const demoOverview = {
    militaryRecords: 10000,
    cybersecurityRecords: 5000,
    economicRecords: 4000,
    simulationLogs: 1200,
    globalThreatIndex: 78.4,
    readinessLevel: "ORANGE WATCH",
    activeAlerts: allDemoThreats
      .filter((item) => item.severity === "CRITICAL" || item.severity === "HIGH")
      .slice(0, 5)
      .map((item) => `${item.severity} - ${item.summary}`),
    domainCounts: { military: 10000, cyber: 5000, economic: 4000 }
  };

  const demoHotspots = allDemoThreats.map((item) => ({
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
  }));

  const demoTimeline = [
    { label: "T-5", military: 12, cyber: 9, economic: 7 },
    { label: "T-4", military: 18, cyber: 13, economic: 10 },
    { label: "T-3", military: 24, cyber: 19, economic: 15 },
    { label: "T-2", military: 32, cyber: 25, economic: 21 },
    { label: "T-1", military: 38, cyber: 31, economic: 27 },
    { label: "T-0", military: 46, cyber: 35, economic: 30 }
  ];

  const highestDemoThreat = [...allDemoThreats].sort((a, b) => b.riskScore - a.riskScore)[0];
  const lowestDemoThreat = [...allDemoThreats].sort((a, b) => a.riskScore - b.riskScore)[0];
  const demoBriefing = {
    title: "WarWind Briefing",
    briefing: `WarWind briefing. Detected threats: ${demoMilitary.length} military, ${demoCyber.length} cyber, and ${demoEconomic.length} economic. Highest threat is ${highestDemoThreat.country}, ${highestDemoThreat.region}, risk ${highestDemoThreat.riskScore}. Lowest tracked threat is ${lowestDemoThreat.country}, ${lowestDemoThreat.region}, risk ${lowestDemoThreat.riskScore}.`,
    alerts: demoOverview.activeAlerts,
    generatedAt: new Date().toISOString()
  };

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
      tags: [domain.toLowerCase(), severity.toLowerCase(), "live-threat"],
      createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24).toISOString(),
      ...details
    };
  }

  function setToken(nextToken) {
    token = nextToken || "";
    if (token) {
      localStorage.setItem("warwindToken", token);
    } else {
      localStorage.removeItem("warwindToken");
    }
  }

  async function request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {})
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Request failed: ${response.status}`);
    }
    return response.json();
  }

  async function safe(path, fallback, options = {}) {
    try {
      return await request(path, options);
    } catch (error) {
      console.warn("WarWind API fallback:", path, error.message);
      return fallback;
    }
  }

  return {
    setToken,
    logout: () => setToken(""),
    get hasToken() {
      return Boolean(token);
    },
    login: async (email, password) => {
      const data = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      setToken(data.token);
      return data;
    },
    register: async (displayName, email, password) => {
      const data = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ displayName, email, password })
      });
      setToken(data.token);
      return data;
    },
    overview: () => safe("/api/dashboard/overview", demoOverview),
    hotspots: () => safe("/api/dashboard/hotspots", demoHotspots),
    timeline: () => safe("/api/dashboard/timeline", demoTimeline),
    recent: () => safe("/api/intelligence/recent?limit=20", demoRecent),
    seedDemo: () => safe("/api/intelligence/seed-demo?countPerDomain=16", {
      generated: 42,
      domainCounts: { military: 21, cyber: 13, economic: 8, generated: 42 },
      message: "Varied demo fallback seeded."
    }, { method: "POST" }),
    refreshData: () => safe("/api/intelligence/refresh-data?baseCount=19000", {
      generated: 19000,
      domainCounts: { military: 10000, cyber: 5000, economic: 4000, generated: 19000 },
      message: "Fallback intelligence cleared and 19,000 fresh global threats detected."
    }, { method: "POST" }),
    simulate: () => safe("/api/simulations/start", { simulationId: "SIM-DEMO", status: "COMPLETED", recordsGenerated: 19000, message: "Demo simulation completed with 19,000 fresh global records." }, {
      method: "POST",
      body: JSON.stringify({ mode: "rapid-escalation", batchSize: 19000, storeInMongo: true })
    }),
    bulkGenerate: () => safe("/api/simulations/synthetic/generate", { simulationId: "SIM-PY-DEMO", status: "COMPLETED", recordsGenerated: 19000, message: "Synthetic fallback generated 19,000 records." }, {
      method: "POST",
      body: JSON.stringify({ military: 10000, cyber: 5000, economic: 4000, logs: 0, storeInMongo: true })
    }),
    predict: (payload) => safe("/api/ai/strategic-risk", {
      domain: payload.domain,
      model: "demo-strategic-risk",
      prediction: "multi-domain-escalation",
      severity: "HIGH",
      riskScore: 79.6,
      confidence: payload.features.confidence,
      drivers: ["severity", "velocity", "targetValue"]
    }, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
    briefing: () => safe("/api/voice/briefing", demoBriefing),
    collections: () => safe("/api/mongo/collections", [
      { collectionName: "military_intelligence", documentCount: 10000 },
      { collectionName: "cybersecurity_intelligence", documentCount: 5000 },
      { collectionName: "economic_intelligence", documentCount: 4000 },
      { collectionName: "simulation_logs", documentCount: 1200 },
      { collectionName: "threat_reports", documentCount: 253 }
    ])
  };
})();
