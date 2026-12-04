const WarWindApi = (() => {
  const baseUrl = "http://localhost:8081";
  let token = localStorage.getItem("warwindToken") || "";
  let mode = "live";
  let statusListener = null;
  let unauthorizedListener = null;

  function setMode(nextMode) {
    if (mode !== nextMode) {
      mode = nextMode;
      if (typeof statusListener === "function") {
        statusListener(mode);
      }
    }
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
    if (response.status === 401) {
      setToken("");
      if (typeof unauthorizedListener === "function") {
        unauthorizedListener();
      }
      throw new Error("Unauthorized");
    }
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `Request failed: ${response.status}`);
    }
    setMode("live");
    if (response.status === 204) {
      return null;
    }
    return response.json();
  }

  async function safe(path, fallback, options = {}) {
    try {
      return await request(path, options);
    } catch (error) {
      if (error.message === "Unauthorized") {
        throw error;
      }
      console.warn("WarWind API fallback:", path, error.message);
      setMode("demo");
      return typeof fallback === "function" ? fallback() : fallback;
    }
  }

  return {
    setToken,
    logout: () => setToken(""),
    onStatusChange: (listener) => {
      statusListener = listener;
      if (typeof listener === "function") {
        listener(mode);
      }
    },
    onUnauthorized: (listener) => {
      unauthorizedListener = listener;
    },
    get mode() {
      return mode;
    },
    get hasToken() {
      return Boolean(token);
    },
    me: () => request("/api/auth/me"),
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
    overview: () => safe("/api/dashboard/overview", () => WarWindDemoData.demoOverview),
    hotspots: () => safe("/api/dashboard/hotspots", () => WarWindDemoData.demoHotspots),
    timeline: () => safe("/api/dashboard/timeline", () => WarWindDemoData.demoTimeline),
    recent: () => safe("/api/intelligence/recent?limit=20", () => WarWindDemoData.demoRecent),
    search: ({ domain = "ALL", severity = "ALL", q = "", page = 0, size = 24 } = {}) => {
      const params = new URLSearchParams({ domain, severity, q, page: String(page), size: String(size) });
      return safe(`/api/intelligence/search?${params.toString()}`, () => {
        const filtered = WarWindDemoData.allDemoThreats.filter((item) => {
          const domainMatch = domain === "ALL" || item.domain === domain;
          const sevMatch = severity === "ALL" || item.severity === severity;
          const qLower = q.trim().toLowerCase();
          const qMatch = !qLower || [item.eventCode, item.country, item.region, item.summary]
            .some((v) => String(v || "").toLowerCase().includes(qLower));
          return domainMatch && sevMatch && qMatch;
        });
        const start = page * size;
        return { items: filtered.slice(start, start + size), total: filtered.length, page, size };
      });
    },
    createThreat: (payload) => request("/api/intelligence/threats", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
    deleteThreat: (domain, eventCode) => request(
      `/api/intelligence/threats/${encodeURIComponent(domain)}/${encodeURIComponent(eventCode)}`,
      { method: "DELETE" }
    ),
    seedDemo: () => safe("/api/intelligence/seed-demo?countPerDomain=16", () => {
      WarWindDemoData.refreshDemoFallback(21, 13, 8, WarWindDemoData.demoOverview.simulationLogs);
      return {
        generated: 42,
        domainCounts: { military: 21, cyber: 13, economic: 8, generated: 42 },
        message: "Varied demo fallback seeded."
      };
    }, { method: "POST" }),
    refreshData: () => safe("/api/intelligence/refresh-data?baseCount=18", () => {
      WarWindDemoData.refreshDemoFallback(24, 15, 8, WarWindDemoData.demoOverview.simulationLogs);
      return {
        generated: 47,
        domainCounts: { military: 24, cyber: 15, economic: 8, generated: 47 },
        message: "Fallback intelligence cleared and fresh threats detected."
      };
    }, { method: "POST" }),
    simulate: () => safe("/api/simulations/start", () => {
      WarWindDemoData.refreshDemoFallback(63, 34, 23, WarWindDemoData.demoOverview.simulationLogs + 1);
      return { simulationId: "SIM-DEMO", status: "COMPLETED", recordsGenerated: 120, message: "Demo simulation completed." };
    }, {
      method: "POST",
      body: JSON.stringify({ mode: "rapid-escalation", batchSize: 120, storeInMongo: true })
    }),
    bulkGenerate: () => safe("/api/simulations/synthetic/generate", () => {
      WarWindDemoData.refreshDemoFallback(10000, 5000, 4000, 1200);
      return { simulationId: "SIM-PY-DEMO", status: "RUNNING", recordsGenerated: 20200, message: "Python generator fallback." };
    }, {
      method: "POST",
      body: JSON.stringify({ military: 10000, cyber: 5000, economic: 4000, logs: 1200, storeInMongo: true })
    }),
    simulationLogs: () => safe("/api/simulations/logs", []),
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
    classify: (payload) => safe("/api/ai/threat-classification", {
      domain: payload.domain,
      model: "demo-threat-classifier",
      prediction: "coordinated-campaign",
      severity: "HIGH",
      riskScore: 76.2,
      confidence: payload.features.confidence,
      drivers: ["severity", "anomalyScore", "velocity"]
    }, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
    briefing: () => safe("/api/voice/briefing", () => WarWindDemoData.demoBriefing),
    collections: () => safe("/api/mongo/collections", WarWindDemoData.demoCollectionCounts),
    mongoSample: (collectionName, limit = 5) => safe(
      `/api/mongo/sample/${encodeURIComponent(collectionName)}?limit=${limit}`,
      []
    )
  };
})();
