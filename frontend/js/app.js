const WarWindApp = (() => {
  const {
    qs,
    qsa,
    escapeHtml,
    humanize,
    formatThreatValue,
    setButtonText,
    withBusyButton,
    toast,
    audioPulse
  } = WarWindUtils;

  let map;
  let hotspotLayer;
  let activeTileLayers = [];
  let simPollTimer = null;

  const state = {
    overview: null,
    timeline: [],
    hotspots: [],
    threats: [],
    totalThreats: 0,
    page: 0,
    pageSize: 24,
    searchQuery: "",
    currentDomain: "ALL",
    currentSeverity: "ALL",
    currentPage: "dashboard",
    authMode: "login",
    soundEnabled: true,
    theme: localStorage.getItem("warwindTheme") || "blue",
    language: localStorage.getItem("warwindLanguage") || "en",
    profileImage: localStorage.getItem("warwindProfileImage") || ""
  };

  const domainPalette = {
    MILITARY: "#f43f5e",
    CYBER: "#38bdf8",
    ECONOMIC: "#a855f7",
    MULTI_DOMAIN: "#2dd4bf"
  };

  const tileLayers = {
    intelligence: {
      layers: [
        { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles &copy; Esri", maxZoom: 16 },
        { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", attribution: "Labels &copy; Esri", maxZoom: 16 }
      ]
    },
    satellite: {
      layers: [{ url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles &copy; Esri", maxZoom: 18 }]
    },
    hybrid: {
      layers: [
        { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles &copy; Esri", maxZoom: 18 },
        { url: "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", attribution: "Labels &copy; Esri", maxZoom: 16 }
      ]
    },
    terrain: {
      layers: [{ url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles &copy; Esri", maxZoom: 16 }]
    },
    navigation: {
      layers: [{ url: "https://server.arcgisonline.com/ArcGIS/rest/services/Specialty/World_Navigation_Charts/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles &copy; Esri", maxZoom: 12 }]
    },
    ocean: {
      layers: [
        { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles &copy; Esri", maxZoom: 13 },
        { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}", attribution: "Labels &copy; Esri", maxZoom: 13 }
      ]
    },
    light: {
      layers: [
        { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles &copy; Esri", maxZoom: 16 },
        { url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}", attribution: "Labels &copy; Esri", maxZoom: 16 }
      ]
    }
  };

  const threatDetailFields = [
    "eventCode", "domain", "region", "country", "severity", "riskScore", "confidence",
    "unitType", "movementType", "posture", "forceSize", "equipmentSignature",
    "attackVector", "actor", "targetSector", "blocked",
    "indicator", "market", "inflationDelta", "currencyPressure", "supplyChainStress", "dataSensitivity"
  ];

  function text(key) {
    return WarWindI18n.text(state.language, key);
  }

  function initIcons() {
    if (!window.lucide) {
      return;
    }
    qsa(".nav-link[data-icon]").forEach((link) => {
      if (!link.querySelector("svg") && !link.querySelector("i")) {
        const icon = document.createElement("i");
        icon.setAttribute("data-lucide", link.dataset.icon);
        link.prepend(icon);
      }
    });
    window.lucide.createIcons();
  }

  function updateConnectionBadge(mode) {
    const badge = qs("connectionBadge");
    const label = qs("connectionLabel");
    if (!badge || !label) {
      return;
    }
    const isLive = mode === "live";
    badge.classList.toggle("is-live", isLive);
    badge.classList.toggle("is-demo", !isLive);
    label.textContent = isLive ? "LIVE: MongoDB" : "DEMO: Offline";
  }

  function applyTheme(theme) {
    state.theme = ["blue", "black", "bright"].includes(theme) ? theme : "blue";
    localStorage.setItem("warwindTheme", state.theme);
    document.body.dataset.theme = state.theme;
    qs("themeSelect").value = state.theme;
    if (state.overview) {
      WarWindCharts.renderDomain(state.overview.domainCounts || {});
    }
    if (state.timeline.length) {
      WarWindCharts.renderTimeline(state.timeline);
    }
    if (state.threats.length) {
      WarWindCharts.renderSeverity(state.threats);
    }
  }

  function applyProfileImage() {
    const preview = qs("profileImagePreview");
    const topAvatar = qs("topProfileAvatar");
    if (state.profileImage) {
      preview.innerHTML = `<img src="${escapeHtml(state.profileImage)}" alt="Profile picture">`;
      topAvatar.innerHTML = `<img src="${escapeHtml(state.profileImage)}" alt="">`;
    } else {
      const initials = (storedUser()?.displayName || "W").slice(0, 1).toUpperCase();
      preview.textContent = initials;
      topAvatar.textContent = initials;
    }
    preview.classList.toggle("empty", !state.profileImage);
    topAvatar.classList.toggle("empty", !state.profileImage);
    const removeBtn = qs("removeProfileImageBtn");
    if (removeBtn) {
      removeBtn.disabled = !state.profileImage;
    }
  }

  function storedUser() {
    try {
      return JSON.parse(localStorage.getItem("warwindUser") || "null");
    } catch {
      return null;
    }
  }

  function rememberUser(response) {
    localStorage.setItem("warwindUser", JSON.stringify({
      displayName: response.displayName,
      email: response.email
    }));
  }

  function clearUser() {
    localStorage.removeItem("warwindUser");
  }

  function updateAccountPanel(user = storedUser()) {
    qs("settingsUserName").textContent = user?.displayName || "Analyst";
    qs("settingsUserEmail").textContent = user?.email || text("notConnected");
    applyProfileImage();
  }

  function applyLanguage(language) {
    state.language = language === "ur" ? "ur" : "en";
    localStorage.setItem("warwindLanguage", state.language);
    document.documentElement.lang = state.language;
    document.body.classList.toggle("urdu-mode", state.language === "ur");
    qs("languageSelect").value = state.language;

    qs("authTitle").textContent = text("authTitle");
    qs("openingPage").querySelector(".welcome-tagline").textContent = text("tagline");
    setButtonText(qs("visitBtn"), text("visit"));
    setButtonText(qs("backHomeBtn"), text("back"));
    qs("loginTab").textContent = text("login");
    qs("signupTab").textContent = text("signUp");
    qs("displayName").placeholder = text("yourName");
    qs("email").placeholder = text("email");
    qs("password").placeholder = text("password");
    qs("loginForm").nextElementSibling.textContent = text("defaultAccount");

    setButtonText(qs("briefingBtn"), text("startSound"));
    setButtonText(qs("stopSoundBtn"), text("stopSound"));
    setButtonText(qs("refreshBtn"), text("refreshIntel"));
    qs("settingsTitle").textContent = text("settings");
    qs("themeTitle").textContent = text("theme");
    qs("languageTitle").textContent = text("language");
    qs("accountTitle").textContent = text("account");
    setButtonText(qs("profileImageBtn"), text("addPicture"));
    setButtonText(qs("removeProfileImageBtn"), text("removePicture"));

    const navLabels = {
      dashboard: text("main"),
      guidance: text("guidance"),
      threads: text("threads"),
      hotspots: text("hotspots"),
      ai: text("aiModels"),
      simulations: text("simulations"),
      mongo: text("mongo")
    };
    qsa(".nav-link[data-page]").forEach((button) => setButtonText(button, navLabels[button.dataset.page]));
    setAuthMode(state.authMode);
    showPage(state.currentPage);
    updateAccountPanel();
    initIcons();
  }

  function updateSoundButtons(isSpeaking = false) {
    qs("briefingBtn").disabled = isSpeaking && state.soundEnabled;
    qs("stopSoundBtn").disabled = !state.soundEnabled && !isSpeaking;
  }

  function showPublicPage(page) {
    qsa(".public-page").forEach((section) => section.classList.remove("active"));
    qs(page === "auth" ? "authPage" : "openingPage").classList.add("active");
    qs("publicShell").classList.remove("hidden");
    qs("appShell").classList.add("hidden");
    qs("appShell").setAttribute("aria-hidden", "true");
  }

  function showApplication(user) {
    qs("publicShell").classList.add("hidden");
    qs("appShell").classList.remove("hidden");
    qs("appShell").setAttribute("aria-hidden", "false");
    document.querySelector(".status-dot").classList.add("online");
    qs("operatorName").textContent = user?.displayName || "Analyst";
    qs("operatorStatus").textContent = "Secure session active";
    updateAccountPanel(user);
    if (!map) {
      initMap();
    }
    showPage(state.currentPage || "dashboard");
  }

  function setAuthMode(mode) {
    state.authMode = mode;
    const isRegister = mode === "register";
    qs("displayName").classList.toggle("auth-hidden", !isRegister);
    qs("password").setAttribute("autocomplete", isRegister ? "new-password" : "current-password");
    if (isRegister && qs("email").value === "strategist@warwind.local") {
      qs("displayName").value = "";
      qs("email").value = "";
      qs("password").value = "";
    } else if (!isRegister && !qs("email").value) {
      qs("email").value = "strategist@warwind.local";
      qs("password").value = "WarWind@2026";
    }
    qs("authSubmit").innerHTML = `<i data-lucide="${isRegister ? "user-plus" : "log-in"}"></i>${escapeHtml(isRegister ? text("signUp") : text("login"))}`;
    qsa(".auth-tab").forEach((button) => {
      const isActive = button.dataset.authMode === mode;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    });
    initIcons();
  }

  function initMap() {
    if (!window.L) {
      qs("warMap").innerHTML = "<div class='prediction-output'>Leaflet is unavailable. Hotspots are still available in Threat Threads.</div>";
      return;
    }
    map = L.map("warMap", {
      zoomControl: true,
      attributionControl: true,
      worldCopyJump: true,
      minZoom: 2
    }).setView([20, 12], 2);
    setMapStyle("intelligence");
    hotspotLayer = L.layerGroup().addTo(map);
  }

  function setMapStyle(style) {
    if (!map || !window.L) {
      return;
    }
    activeTileLayers.forEach((layer) => map.removeLayer(layer));
    activeTileLayers = [];
    const config = tileLayers[style] || tileLayers.intelligence;
    activeTileLayers = config.layers.map((layerConfig) =>
      L.tileLayer(layerConfig.url, {
        maxZoom: layerConfig.maxZoom || 16,
        attribution: layerConfig.attribution
      }).addTo(map)
    );
    qs("mapStyle").value = tileLayers[style] ? style : "intelligence";
    qsa("[data-map-style]").forEach((button) => {
      button.classList.toggle("active", button.dataset.mapStyle === qs("mapStyle").value);
    });
  }

  function severityFromRisk(risk) {
    if (risk >= 84) return "CRITICAL";
    if (risk >= 66) return "HIGH";
    if (risk >= 38) return "MEDIUM";
    return "LOW";
  }

  function normalizeThreat(record, fallbackDomain) {
    const domain = record.domain || fallbackDomain || "MULTI_DOMAIN";
    const code = record.eventCode || record.code || `${domain}-${Math.random().toString(16).slice(2, 8)}`;
    return {
      ...record,
      eventCode: code,
      domain,
      severity: record.severity || severityFromRisk(record.riskScore || 0),
      riskScore: Number(record.riskScore || 0),
      confidence: Number(record.confidence || 0.72),
      summary: record.summary || "Threat summary unavailable.",
      region: record.region || "Unknown region",
      country: record.country || "Unknown country",
      latitude: Number(record.latitude || 0),
      longitude: Number(record.longitude || 0),
      createdAt: record.createdAt || new Date().toISOString()
    };
  }

  function renderOverview(overview) {
    qs("globalThreat").textContent = overview.globalThreatIndex;
    qs("readiness").textContent = overview.readinessLevel;
    qs("militaryCount").textContent = Number(overview.militaryRecords).toLocaleString();
    qs("cyberCount").textContent = Number(overview.cybersecurityRecords).toLocaleString();
    qs("economicCount").textContent = Number(overview.economicRecords).toLocaleString();
    WarWindCharts.renderDomain(overview.domainCounts || {});

    const feed = qs("alertFeed");
    feed.innerHTML = "";
    (overview.activeAlerts || []).forEach((alert, index) => {
      const item = document.createElement("div");
      item.className = "alert-item";
      item.style.animationDelay = `${index * 70}ms`;
      const level = escapeHtml(alert.split(" - ")[0] || "ALERT");
      item.innerHTML = `<strong>${level}</strong><small>${escapeHtml(alert)}</small>`;
      feed.appendChild(item);
    });
  }

  function renderHotspots() {
    if (!map || !window.L || !hotspotLayer) {
      return;
    }
    const domain = qs("mapDomain").value;
    const region = qs("mapRegion").value;
    const points = state.hotspots.filter((point) =>
      (domain === "ALL" || point.domain === domain) &&
      (region === "ALL" || point.region === region)
    );
    hotspotLayer.clearLayers();
    const bounds = [];
    const regionSet = new Set();
    let criticalCount = 0;

    points.forEach((point) => {
      const color = domainPalette[point.domain] || domainPalette.MULTI_DOMAIN;
      const isCritical = point.severity === "CRITICAL";
      if (isCritical) criticalCount += 1;
      if (point.region) regionSet.add(point.region);
      const size = Math.max(12, Math.min(24, 10 + Number(point.riskScore || 0) / 7));
      const coords = [Number(point.latitude), Number(point.longitude)];
      const marker = L.marker(coords, {
        icon: L.divIcon({
          className: "warwind-div-icon",
          html: `<span class="hotspot-marker ${isCritical ? "is-critical" : ""} domain-${escapeHtml(String(point.domain || "multi").toLowerCase())}" style="--marker-color:${color};--marker-size:${size}px"></span>`,
          iconSize: [size + 18, size + 18],
          iconAnchor: [(size + 18) / 2, (size + 18) / 2]
        })
      }).addTo(hotspotLayer);

      const popupNode = document.createElement("div");
      popupNode.className = "warwind-popup-card";
      popupNode.innerHTML = `
        <div class="popup-head">
          <strong>${escapeHtml(point.country || point.label || point.eventCode)}</strong>
          <span class="severity-pill severity-${escapeHtml(String(point.severity || "low").toLowerCase())}">${escapeHtml(point.severity)}</span>
        </div>
        <div class="popup-meta">${escapeHtml(point.domain)} · ${escapeHtml(point.region)} · Risk ${escapeHtml(point.riskScore)}</div>
        <small>${escapeHtml(point.summary)}</small>
      `;
      const detailBtn = document.createElement("button");
      detailBtn.type = "button";
      detailBtn.className = "ghost-button compact";
      detailBtn.style.marginTop = "8px";
      detailBtn.textContent = "Inspect Threat";
      detailBtn.addEventListener("click", () => showThreatDetails(point.eventCode));
      popupNode.appendChild(detailBtn);
      marker.bindPopup(popupNode, { className: "warwind-popup", maxWidth: 290 });
      bounds.push(coords);
    });

    if (qs("mapVisibleCount")) {
      qs("mapVisibleCount").textContent = points.length.toLocaleString();
      qs("mapCriticalCount").textContent = criticalCount.toLocaleString();
      qs("mapRegionCount").textContent = regionSet.size.toLocaleString();
    }

    if (bounds.length && qs("page-hotspots").classList.contains("active")) {
      if (region === "ALL" && domain === "ALL") {
        map.setView([20, 12], 2);
      } else {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 5 });
      }
    }
  }

  function updateRegionOptions() {
    const select = qs("mapRegion");
    const current = select.value;
    const regions = [...new Set(state.hotspots.map((point) => point.region).filter(Boolean))].sort();
    select.innerHTML = `<option value="ALL">All regions</option>`;
    regions.forEach((region) => {
      const option = document.createElement("option");
      option.value = region;
      option.textContent = region;
      select.appendChild(option);
    });
    if (regions.includes(current)) {
      select.value = current;
    }
  }

  function renderSeverityStrip(threats) {
    const strip = qs("severityStrip");
    strip.innerHTML = "";
    ["CRITICAL", "HIGH", "MEDIUM", "LOW"].forEach((level) => {
      const count = threats.filter((threat) => threat.severity === level).length;
      const card = document.createElement("button");
      card.className = `severity-card severity-${level.toLowerCase()}`;
      card.type = "button";
      card.innerHTML = `<strong>${count}</strong><span>${level}</span>`;
      card.addEventListener("click", () => {
        qs("severityFilter").value = level;
        state.currentSeverity = level;
        state.page = 0;
        loadThreads();
      });
      strip.appendChild(card);
    });
  }

  async function loadThreads() {
    const data = await WarWindApi.search({
      domain: state.currentDomain,
      severity: state.currentSeverity,
      q: state.searchQuery,
      page: state.page,
      size: state.pageSize
    });
    state.threats = (data.items || []).map((item) => normalizeThreat(item, item.domain));
    state.totalThreats = Number(data.total || state.threats.length);
    renderThreats();
  }

  function renderThreats() {
    const threats = state.threats;
    const title = state.currentDomain === "ALL" ? "All Threats" : `${state.currentDomain} Threats`;
    qs("threatPanelTitle").textContent = `${title} (${state.totalThreats.toLocaleString()})`;
    renderSeverityStrip(threats);
    WarWindCharts.renderSeverity(threats);

    const totalPages = Math.max(1, Math.ceil(state.totalThreats / state.pageSize));
    qs("pageIndicator").textContent = `Page ${state.page + 1} of ${totalPages}`;
    qs("prevPageBtn").disabled = state.page <= 0;
    qs("nextPageBtn").disabled = state.page + 1 >= totalPages;

    const list = qs("threatList");
    list.innerHTML = "";
    if (!threats.length) {
      list.innerHTML = "<div class='prediction-output'>No threats match the selected filter.</div>";
      return;
    }
    threats.forEach((threat) => {
      const card = document.createElement("article");
      card.className = "threat-card";
      card.innerHTML = `
        <header>
          <div>
            <h3>${escapeHtml(threat.eventCode)}</h3>
            <small>${escapeHtml(threat.domain)} / ${escapeHtml(threat.region)} / ${escapeHtml(threat.country)}</small>
          </div>
          <span class="severity-pill severity-${escapeHtml(threat.severity.toLowerCase())}">${escapeHtml(threat.severity)}</span>
        </header>
        <p>${escapeHtml(threat.summary)}</p>
        <div class="detail-grid">
          <div class="detail-item"><span>Risk Score</span><strong>${escapeHtml(threat.riskScore)}</strong></div>
          <div class="detail-item"><span>Confidence</span><strong>${Math.round(threat.confidence * 100)}%</strong></div>
        </div>
        <footer>
          <small>${escapeHtml(new Date(threat.createdAt).toLocaleString())}</small>
          <button class="ghost-button compact" type="button" data-detail="${escapeHtml(threat.eventCode)}">Details</button>
        </footer>
      `;
      list.appendChild(card);
    });
  }

  function showThreatDetails(code) {
    const threat = state.threats.find((item) => item.eventCode === code)
      || state.hotspots.find((item) => item.eventCode === code);
    if (!threat) {
      toast("Threat record not in current view");
      return;
    }
    qs("dialogDomain").textContent = `${threat.domain} / ${threat.severity}`;
    qs("dialogTitle").textContent = threat.eventCode;
    const details = threatDetailFields
      .filter((key) => threat[key] !== undefined && threat[key] !== null && threat[key] !== "")
      .map((key) => `<div class="detail-item"><span>${escapeHtml(humanize(key))}</span><strong>${escapeHtml(formatThreatValue(key, threat[key]))}</strong></div>`)
      .join("");
    qs("dialogBody").innerHTML = `
      <div class="detail-grid">${details}</div>
      <p class="threat-narrative">${escapeHtml(threat.summary)}</p>
      <div class="button-row">
        <button class="danger-button compact" id="resolveThreatBtn" type="button">Resolve / Delete</button>
      </div>
    `;
    qs("resolveThreatBtn").addEventListener("click", async () => {
      if (!window.confirm(`Delete threat ${threat.eventCode}?`)) {
        return;
      }
      try {
        await WarWindApi.deleteThreat(threat.domain, threat.eventCode);
        qs("threatDialog").close();
        toast(`Threat ${threat.eventCode} deleted`);
        await refreshAll();
      } catch (error) {
        toast(error.message.includes("Failed to fetch") ? "Backend offline: cannot delete" : "Could not delete threat");
      }
    });
    const dialog = qs("threatDialog");
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "open");
    }
  }

  function renderCollections(collections) {
    const grid = qs("mongoGrid");
    grid.innerHTML = "";
    collections.forEach((collection) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "mongo-chip";
      chip.innerHTML = `<strong>${Number(collection.documentCount).toLocaleString()}</strong><span>${escapeHtml(collection.collectionName)}</span><small>Click to inspect sample</small>`;
      chip.addEventListener("click", async () => {
        const docs = await WarWindApi.mongoSample(collection.collectionName, 5);
        qs("mongoSampleTitle").textContent = `${collection.collectionName} (sample)`;
        qs("mongoSamplePre").textContent = docs.length ? JSON.stringify(docs, null, 2) : "No sample documents available (or offline demo mode).";
        qs("mongoSamplePanel").classList.remove("hidden");
      });
      grid.appendChild(chip);
    });
  }

  function renderSimulationLogs(logs) {
    const container = qs("simulationLog");
    if (!logs || !logs.length) {
      return;
    }
    container.innerHTML = "";
    logs.forEach((entry) => {
      const p = document.createElement("p");
      const time = entry.createdAt ? new Date(entry.createdAt).toLocaleTimeString() : "--";
      p.textContent = `[${time}] ${entry.simulationId} (${entry.status}) - ${entry.message}`;
      container.appendChild(p);
    });
  }

  async function pollSimulationLogs() {
    if (simPollTimer) {
      window.clearInterval(simPollTimer);
    }
    simPollTimer = window.setInterval(async () => {
      const logs = await WarWindApi.simulationLogs();
      renderSimulationLogs(logs);
      const stillRunning = logs.some((entry) => entry.status === "RUNNING");
      if (!stillRunning) {
        window.clearInterval(simPollTimer);
        simPollTimer = null;
        await refreshAll();
        toast("Background synthetic generation finished");
      }
    }, 2500);
  }

  async function refreshAll() {
    const [overview, timeline, hotspots, collections, simLogs] = await Promise.all([
      WarWindApi.overview(),
      WarWindApi.timeline(),
      WarWindApi.hotspots(),
      WarWindApi.collections(),
      WarWindApi.simulationLogs()
    ]);
    state.overview = overview;
    state.timeline = timeline || [];
    state.hotspots = (hotspots || []).map((item) => normalizeThreat(item, item.domain));
    renderOverview(overview);
    WarWindCharts.renderTimeline(state.timeline);
    updateRegionOptions();
    renderHotspots();
    renderCollections(collections);
    renderSimulationLogs(simLogs);
    await loadThreads();
  }

  async function runAiInference(endpoint) {
    const payload = {
      domain: qs("aiDomain").value,
      features: {
        severity: Number(qs("severityInput").value),
        confidence: Number(qs("confidenceInput").value),
        targetValue: Number(qs("targetValueInput").value),
        velocity: Number(qs("velocityInput").value),
        anomalyScore: Number(qs("anomalyScoreInput").value)
      }
    };
    const result = endpoint === "classify"
      ? await WarWindApi.classify(payload)
      : await WarWindApi.predict(payload);
    qs("predictionOutput").innerHTML = `
      <strong>${escapeHtml(result.prediction)} (${escapeHtml(result.model)})</strong>
      <p>Risk score: ${escapeHtml(result.riskScore)} | Severity: ${escapeHtml(result.severity)} | Confidence: ${escapeHtml(result.confidence)}</p>
      <small>Drivers: ${escapeHtml((result.drivers || []).join(", "))}</small>
    `;
    audioPulse(state.soundEnabled, result.riskScore >= 80 ? "danger" : "info");
  }

  async function getVoices() {
    if (!("speechSynthesis" in window)) return [];
    const current = window.speechSynthesis.getVoices();
    if (current.length) return current;
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => resolve(window.speechSynthesis.getVoices()), 350);
      window.speechSynthesis.onvoiceschanged = () => {
        window.clearTimeout(timer);
        resolve(window.speechSynthesis.getVoices());
      };
    });
  }

  async function speakBriefing() {
    state.soundEnabled = true;
    updateSoundButtons(true);
    const briefing = await WarWindApi.briefing();
    toast(text("voiceReady"));
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(briefing.briefing || ""));
      const voices = await getVoices();
      const englishVoice = voices.find((v) => v.lang.toLowerCase().startsWith("en"));
      if (englishVoice) utterance.voice = englishVoice;
      utterance.rate = 0.88;
      utterance.onend = () => updateSoundButtons(false);
      utterance.onerror = () => updateSoundButtons(false);
      window.speechSynthesis.speak(utterance);
    } else {
      updateSoundButtons(false);
    }
  }

  function stopSound() {
    state.soundEnabled = false;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    updateSoundButtons(false);
    toast(text("soundStopped"));
  }

  function showPage(page) {
    const meta = WarWindI18n.getPageMeta(state.language, page);
    state.currentPage = page;
    qsa(".app-page").forEach((section) => section.classList.toggle("active", section.dataset.page === page));
    qsa(".nav-link[data-page]").forEach((button) => button.classList.toggle("active", button.dataset.page === page));
    qs("pageTitle").textContent = meta.title;
    qs("pageSubtitle").textContent = meta.subtitle;
    if (page === "hotspots" && map) {
      window.setTimeout(() => {
        map.invalidateSize();
        renderHotspots();
      }, 60);
    }
  }

  function setThreatDomain(domain) {
    state.currentDomain = domain;
    state.currentSeverity = "ALL";
    state.page = 0;
    qs("domainFilter").value = domain;
    qs("severityFilter").value = "ALL";
    showPage("threads");
    loadThreads();
  }

  function handleProfileImageFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      toast("Please choose a valid image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/jpeg", 0.82);
        try {
          localStorage.setItem("warwindProfileImage", compressed);
          state.profileImage = compressed;
          applyProfileImage();
          toast("Profile picture updated");
        } catch {
          toast("Image too large for browser storage");
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function bindRangeReadouts() {
    [
      ["severityInput", "severityVal"],
      ["confidenceInput", "confidenceVal"],
      ["velocityInput", "velocityVal"],
      ["targetValueInput", "targetValueVal"],
      ["anomalyScoreInput", "anomalyScoreVal"]
    ].forEach(([inputId, labelId]) => {
      const input = qs(inputId);
      const label = qs(labelId);
      if (input && label) {
        label.textContent = input.value;
        input.addEventListener("input", () => {
          label.textContent = input.value;
        });
      }
    });
  }

  function wireEvents() {
    qs("visitBtn").addEventListener("click", () => showPublicPage("auth"));
    qs("backHomeBtn").addEventListener("click", () => showPublicPage("opening"));
    qsa(".auth-tab").forEach((button) => {
      button.addEventListener("click", () => setAuthMode(button.dataset.authMode));
    });

    qs("loginForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      await withBusyButton(qs("authSubmit"), "Authenticating...", async () => {
        try {
          const isRegister = state.authMode === "register";
          const response = isRegister
            ? await WarWindApi.register(qs("displayName").value, qs("email").value, qs("password").value)
            : await WarWindApi.login(qs("email").value, qs("password").value);
          rememberUser(response);
          showApplication(response);
          toast(isRegister ? "Account created. WarWind is ready." : "Logged in. WarWind is ready.");
          audioPulse(state.soundEnabled);
          await refreshAll();
        } catch (error) {
          toast(error.message.includes("Failed to fetch") ? "Backend offline. Start Spring Boot to login." : "Login or sign up failed. Check credentials.");
        }
      });
    });

    qs("logoutBtn").addEventListener("click", () => {
      WarWindApi.logout();
      clearUser();
      document.querySelector(".status-dot").classList.remove("online");
      updateAccountPanel(null);
      showPublicPage("opening");
      toast("Logged out");
    });

    qs("connectionBadge").addEventListener("click", () => refreshAll());
    qsa(".nav-link[data-page]").forEach((button) => {
      button.addEventListener("click", () => showPage(button.dataset.page));
    });

    qs("refreshBtn").addEventListener("click", () =>
      withBusyButton(qs("refreshBtn"), "Refreshing...", async () => {
        if (!window.confirm("Clear existing intelligence records and generate a fresh dataset?")) {
          return;
        }
        const result = await WarWindApi.refreshData();
        toast(result.message || text("dataRefreshed"));
        await refreshAll();
      })
    );

    qs("settingsBtn").addEventListener("click", () => {
      updateAccountPanel();
      const dialog = qs("settingsDialog");
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "open");
    });
    qs("closeSettingsBtn").addEventListener("click", () => qs("settingsDialog").close());
    qs("themeSelect").addEventListener("change", () => applyTheme(qs("themeSelect").value));
    qs("languageSelect").addEventListener("change", () => applyLanguage(qs("languageSelect").value));
    qs("profileImageBtn").addEventListener("click", () => qs("profileImageInput").click());
    qs("profileImageInput").addEventListener("change", (event) => handleProfileImageFile(event.target.files?.[0]));
    qs("removeProfileImageBtn").addEventListener("click", () => {
      localStorage.removeItem("warwindProfileImage");
      state.profileImage = "";
      applyProfileImage();
      toast("Profile picture removed");
    });

    qsa(".metric-card[data-filter]").forEach((card) => {
      card.addEventListener("click", () => setThreatDomain(card.dataset.filter));
    });

    let searchDebounce = null;
    qs("threatSearchInput").addEventListener("input", () => {
      window.clearTimeout(searchDebounce);
      searchDebounce = window.setTimeout(() => {
        state.searchQuery = qs("threatSearchInput").value;
        state.page = 0;
        loadThreads();
      }, 240);
    });
    qs("domainFilter").addEventListener("change", () => {
      state.currentDomain = qs("domainFilter").value;
      state.page = 0;
      loadThreads();
    });
    qs("severityFilter").addEventListener("change", () => {
      state.currentSeverity = qs("severityFilter").value;
      state.page = 0;
      loadThreads();
    });
    qs("showAllThreatsBtn").addEventListener("click", () => {
      qs("threatSearchInput").value = "";
      state.searchQuery = "";
      setThreatDomain("ALL");
    });
    qs("prevPageBtn").addEventListener("click", () => {
      if (state.page > 0) {
        state.page -= 1;
        loadThreads();
      }
    });
    qs("nextPageBtn").addEventListener("click", () => {
      state.page += 1;
      loadThreads();
    });

    qs("newThreatBtn").addEventListener("click", () => qs("createThreatDialog").showModal());
    qs("closeCreateThreatBtn").addEventListener("click", () => qs("createThreatDialog").close());
    qs("createThreatForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await WarWindApi.createThreat({
          domain: qs("newThreatDomain").value,
          severity: qs("newThreatSeverity").value,
          region: qs("newThreatRegion").value,
          country: qs("newThreatCountry").value,
          latitude: Number(qs("newThreatLat").value),
          longitude: Number(qs("newThreatLon").value),
          confidence: Number(qs("newThreatConfidence").value),
          summary: qs("newThreatSummary").value
        });
        qs("createThreatDialog").close();
        qs("newThreatSummary").value = "";
        toast("Threat report created");
        await refreshAll();
      } catch {
        toast("Could not save threat (check backend connection)");
      }
    });

    qs("threatList").addEventListener("click", (event) => {
      const button = event.target.closest("[data-detail]");
      if (button) showThreatDetails(button.dataset.detail);
    });
    qs("closeDialogBtn").addEventListener("click", () => qs("threatDialog").close());

    qs("mapStyle").addEventListener("change", () => setMapStyle(qs("mapStyle").value));
    qsa("[data-map-style]").forEach((button) => {
      button.addEventListener("click", () => setMapStyle(button.dataset.mapStyle));
    });
    qs("mapDomain").addEventListener("change", renderHotspots);
    qs("mapRegion").addEventListener("change", renderHotspots);
    if (qs("fitWorldBtn")) {
      qs("fitWorldBtn").addEventListener("click", () => {
        qs("mapDomain").value = "ALL";
        qs("mapRegion").value = "ALL";
        renderHotspots();
        if (map) map.setView([20, 12], 2);
      });
    }

    qs("briefingBtn").addEventListener("click", speakBriefing);
    qs("stopSoundBtn").addEventListener("click", stopSound);
    qs("downloadGuidanceBtn").addEventListener("click", () => WarWindPdf.downloadGuidancePdf(WarWindI18n.guidancePdfSections));

    bindRangeReadouts();
    qs("predictBtn").addEventListener("click", () => withBusyButton(qs("predictBtn"), "Scoring...", () => runAiInference("predict")));
    qs("classifyBtn").addEventListener("click", () => withBusyButton(qs("classifyBtn"), "Classifying...", () => runAiInference("classify")));

    qs("seedBtn").addEventListener("click", () =>
      withBusyButton(qs("seedBtn"), "Seeding...", async () => {
        const result = await WarWindApi.seedDemo();
        toast(result.message || text("demoSeeded"));
        await refreshAll();
      })
    );
    qs("simBtn").addEventListener("click", () =>
      withBusyButton(qs("simBtn"), "Running...", async () => {
        const result = await WarWindApi.simulate();
        toast(result.message || "Simulation completed");
        audioPulse(state.soundEnabled);
        await refreshAll();
      })
    );
    qs("bulkGenerateBtn").addEventListener("click", () =>
      withBusyButton(qs("bulkGenerateBtn"), "Launching...", async () => {
        if (!window.confirm("Clear existing intelligence and launch Python 19K dataset generation?")) {
          return;
        }
        const result = await WarWindApi.bulkGenerate();
        toast(`Synthetic engine ${result.status}`);
        audioPulse(state.soundEnabled, "danger");
        renderSimulationLogs(await WarWindApi.simulationLogs());
        if (result.status === "RUNNING") {
          pollSimulationLogs();
        }
      })
    );
    qs("mongoBtn").addEventListener("click", async () => {
      renderCollections(await WarWindApi.collections());
      toast("MongoDB telemetry refreshed");
    });
    qs("closeMongoSampleBtn").addEventListener("click", () => qs("mongoSamplePanel").classList.add("hidden"));
  }

  async function init() {
    WarWindApi.onStatusChange(updateConnectionBadge);
    WarWindApi.onUnauthorized(() => {
      clearUser();
      showPublicPage("auth");
      toast("Session expired. Please log in again.");
    });

    initIcons();
    applyTheme(state.theme);
    applyLanguage(state.language);
    updateSoundButtons(false);
    wireEvents();

    if (WarWindApi.hasToken) {
      try {
        await WarWindApi.me();
        showApplication(storedUser());
        await refreshAll();
      } catch {
        clearUser();
        showPublicPage("opening");
      }
    } else {
      showPublicPage("opening");
    }
    window.setTimeout(() => qs("loadingScreen").classList.add("hidden"), 350);
  }

  return { init };
})();

window.addEventListener("DOMContentLoaded", WarWindApp.init);
