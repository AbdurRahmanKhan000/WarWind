const WarWindApp = (() => {
  let map;
  let hotspotLayer;
  let activeTileLayers = [];

  const state = {
    overview: null,
    hotspots: [],
    threats: [],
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
    MILITARY: "#ff3158",
    CYBER: "#2676ff",
    ECONOMIC: "#a855f7",
    MULTI_DOMAIN: "#53e2ff"
  };

  const tileLayers = {
    intelligence: {
      label: "Intelligence Dark",
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
          attribution: "Tiles &copy; Esri",
          maxZoom: 16
        },
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
          attribution: "Labels &copy; Esri",
          maxZoom: 16
        }
      ]
    },
    satellite: {
      label: "Satellite",
      layers: [{
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        attribution: "Tiles &copy; Esri",
        maxZoom: 18
      }]
    },
    hybrid: {
      label: "Hybrid",
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          attribution: "Tiles &copy; Esri",
          maxZoom: 18
        },
        {
          url: "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          attribution: "Labels &copy; Esri",
          maxZoom: 16
        }
      ]
    },
    terrain: {
      label: "Terrain",
      layers: [{
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
        attribution: "Tiles &copy; Esri",
        maxZoom: 16
      }]
    },
    navigation: {
      label: "Navigation",
      layers: [{
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/Specialty/World_Navigation_Charts/MapServer/tile/{z}/{y}/{x}",
        attribution: "Tiles &copy; Esri",
        maxZoom: 12
      }]
    },
    ocean: {
      label: "Ocean",
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}",
          attribution: "Tiles &copy; Esri",
          maxZoom: 13
        },
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}",
          attribution: "Labels &copy; Esri",
          maxZoom: 13
        }
      ]
    },
    light: {
      label: "Light Gray",
      layers: [
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
          attribution: "Tiles &copy; Esri",
          maxZoom: 16
        },
        {
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
          attribution: "Labels &copy; Esri",
          maxZoom: 16
        }
      ]
    }
  };

  const threatDetailFields = [
    "eventCode",
    "domain",
    "region",
    "country",
    "severity",
    "riskScore",
    "confidence",
    "unitType",
    "movementType",
    "posture",
    "forceSize",
    "equipmentSignature",
    "attackVector",
    "actor",
    "targetSector",
    "blocked",
    "indicator",
    "market",
    "inflationDelta",
    "currencyPressure",
    "supplyChainStress",
    "dataSensitivity"
  ];

  const pageMeta = {
    dashboard: {
      title: "Command Overview",
      subtitle: "Live strategic intelligence across military, cyber, and economic domains."
    },
    guidance: {
      title: "Guidance",
      subtitle: "WarWind usage steps with a downloadable PDF for offline reference."
    },
    threads: {
      title: "Threat Threads",
      subtitle: "Independent threat review with domain and severity filtering."
    },
    hotspots: {
      title: "Strategic Hotspots",
      subtitle: "Map-focused intelligence with domain, style, and region controls."
    },
    ai: {
      title: "AI Models",
      subtitle: "Fast strategic risk scoring from selected operational signals."
    },
    simulations: {
      title: "Simulations",
      subtitle: "Local simulation controls for demo data and synthetic generation."
    },
    mongo: {
      title: "MongoDB",
      subtitle: "Collection telemetry for the local WarWind intelligence store."
    }
  };

  const urduPageMeta = {
    dashboard: {
      title: "کمانڈ جائزہ",
      subtitle: "فوجی، سائبر، اور معاشی شعبوں میں براہ راست اسٹریٹجک انٹیلی جنس۔"
    },
    guidance: {
      title: "رہنمائی",
      subtitle: "آف لائن حوالہ کے لیے پی ڈی ایف کے ساتھ وار ونڈ استعمال کے مراحل۔"
    },
    threads: {
      title: "خطرات",
      subtitle: "ڈومین اور شدت کے فلٹرز کے ساتھ آزاد خطرہ جائزہ۔"
    },
    hotspots: {
      title: "اہم مقامات",
      subtitle: "ڈومین، اسٹائل، اور خطے کے کنٹرولز کے ساتھ نقشہ پر مبنی انٹیلی جنس۔"
    },
    ai: {
      title: "اے آئی ماڈلز",
      subtitle: "منتخب آپریشنل اشاروں سے فوری رسک اسکورنگ۔"
    },
    simulations: {
      title: "سمولیشنز",
      subtitle: "ڈیمو ڈیٹا اور مصنوعی ڈیٹا جنریشن کے لیے مقامی سمولیشن کنٹرولز۔"
    },
    mongo: {
      title: "مونگو ڈی بی",
      subtitle: "مقامی وار ونڈ انٹیلی جنس اسٹور کے کلیکشن اعداد و شمار۔"
    }
  };

  const uiText = {
    en: {
      tagline: "let us secure the world",
      visit: "Visit",
      authTitle: "AI Powered Strategic Intelligence and Cyber Defense Platform",
      login: "Login",
      signUp: "Sign Up",
      defaultAccount: "Default local account: strategist@warwind.local / WarWind@2026",
      back: "Back",
      startSound: "Start Sound",
      stopSound: "Stop Sound",
      refreshIntel: "Refresh Intel",
      settings: "Settings",
      theme: "Theme",
      language: "Language",
      account: "Account",
      addPicture: "Add Picture",
      modifyData: "Modify Data",
      main: "Main",
      guidance: "Guidance",
      threads: "Threat Threads",
      hotspots: "Hotspots",
      aiModels: "AI Models",
      simulations: "Simulations",
      mongo: "MongoDB",
      soundStopped: "Sound stopped",
      voiceReady: "Voice briefing prepared",
      dataRefreshed: "Previous intelligence cleared. Fresh threats detected.",
      demoSeeded: "Varied demo data seeded",
      notConnected: "Not connected",
      yourName: "Your name",
      email: "Email",
      password: "Password"
    },
    ur: {
      tagline: "آئیں دنیا کو محفوظ بنائیں",
      visit: "وزٹ",
      authTitle: "اے آئی پاورڈ اسٹریٹجک انٹیلی جنس اینڈ سائبر ڈیفنس پلیٹ فارم",
      login: "لاگ اِن",
      signUp: "سائن اَپ",
      defaultAccount: "ڈیفالٹ مقامی اکاؤنٹ: strategist@warwind.local / WarWind@2026",
      back: "واپس",
      startSound: "آواز شروع کریں",
      stopSound: "آواز بند کریں",
      refreshIntel: "ڈیٹا ریفریش",
      settings: "سیٹنگز",
      theme: "تھیم",
      language: "زبان",
      account: "اکاؤنٹ",
      addPicture: "تصویر شامل کریں",
      modifyData: "ڈیٹا تبدیل کریں",
      main: "مرکزی",
      guidance: "رہنمائی",
      threads: "خطرات",
      hotspots: "اہم مقامات",
      aiModels: "اے آئی ماڈلز",
      simulations: "سمولیشنز",
      mongo: "مونگو ڈی بی",
      soundStopped: "آواز بند کر دی گئی",
      voiceReady: "آواز بریفنگ تیار ہے",
      dataRefreshed: "پرانا ڈیٹا صاف ہو گیا۔ نئے خطرات detected ہو گئے۔",
      demoSeeded: "مختلف ڈیمو ڈیٹا شامل ہو گیا",
      notConnected: "کنکشن موجود نہیں",
      yourName: "آپ کا نام",
      email: "ای میل",
      password: "پاس ورڈ"
    }
  };

  const guidancePdfSections = [
    ["Start the system", "Use F:\\WarWind\\scripts\\start-warwind.ps1, or start the Spring Boot backend and then open the frontend in a browser."],
    ["Login or sign up", "Use strategist@warwind.local with password WarWind@2026, or create a new analyst account from the login page."],
    ["Read threat threads", "Open Threat Threads to filter military, cyber, and economic records by domain and severity, then use Details for the long country briefing."],
    ["Use hotspots and graphs", "Open Hotspots for the seven-mode map. Use Main for multi-front country pressure and countries with more than five active threats."],
    ["Review Java OOP code", "Study F:\\WarWind\\backend\\src\\main\\java\\com\\warwind\\domain for inheritance and interfaces, service for abstraction, and service\\risk for polymorphism."],
    ["Inspect MongoDB", "Open MongoDB telemetry in WarWind, then use MongoDB Compass at mongodb://localhost:27017 for database inspection."]
  ];

  function qs(id) {
    return document.getElementById(id);
  }

  function qsa(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function text(key) {
    return (uiText[state.language] && uiText[state.language][key]) || uiText.en[key] || key;
  }

  function currentPageMeta(page) {
    if (state.language === "ur") {
      return urduPageMeta[page] || urduPageMeta.dashboard;
    }
    return pageMeta[page] || pageMeta.dashboard;
  }

  function setButtonText(button, label) {
    const icon = button.querySelector("svg, i");
    button.textContent = "";
    if (icon) {
      button.appendChild(icon);
    }
    button.append(document.createTextNode(label));
  }

  function toast(message) {
    const node = qs("toast");
    node.textContent = message;
    node.classList.add("show");
    window.setTimeout(() => node.classList.remove("show"), 2800);
  }

  function audioPulse(type = "info") {
    if (!state.soundEnabled) {
      return;
    }
    try {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(type === "danger" ? 220 : 392, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(type === "danger" ? 164 : 523, context.currentTime + 0.2);
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, context.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.28);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.3);
    } catch (error) {
      console.warn("Audio unavailable", error);
    }
  }

  function initIcons() {
    if (window.lucide) {
      qsa(".nav-link[data-icon]").forEach((link) => {
        if (!link.querySelector("svg") && !link.querySelector("i")) {
          const icon = document.createElement("i");
          icon.setAttribute("data-lucide", link.dataset.icon);
          link.prepend(icon);
        }
      });
      window.lucide.createIcons();
    }
  }

  function applyTheme(theme) {
    state.theme = ["blue", "black", "bright"].includes(theme) ? theme : "blue";
    localStorage.setItem("warwindTheme", state.theme);
    document.body.dataset.theme = state.theme;
    qs("themeSelect").value = state.theme;
  }

  function applyProfileImage() {
    const preview = qs("profileImagePreview");
    const topAvatar = qs("topProfileAvatar");
    if (state.profileImage) {
      preview.innerHTML = `<img src="${state.profileImage}" alt="Profile picture">`;
      topAvatar.innerHTML = `<img src="${state.profileImage}" alt="">`;
    } else {
      preview.textContent = "";
      topAvatar.textContent = "";
    }
    preview.classList.toggle("empty", !state.profileImage);
    topAvatar.classList.toggle("empty", !state.profileImage);
  }

  function updateAccountPanel(user = storedUser()) {
    qs("settingsUserName").textContent = user?.displayName || "Analyst";
    qs("settingsUserEmail").textContent = user?.email || text("notConnected");
    applyProfileImage();
  }

  function applyLanguage(language) {
    state.language = language === "ur" ? "ur" : "en";
    localStorage.setItem("warwindLanguage", state.language);
    document.documentElement.lang = state.language === "ur" ? "ur" : "en";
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
    qs("themeSelect").options[0].textContent = state.language === "ur" ? "نیلا" : "Blue";
    qs("themeSelect").options[1].textContent = state.language === "ur" ? "سیاہ" : "Black";
    qs("themeSelect").options[2].textContent = state.language === "ur" ? "روشن" : "Bright";
    qs("languageSelect").options[0].textContent = state.language === "ur" ? "انگریزی" : "English";
    qs("languageSelect").options[1].textContent = state.language === "ur" ? "اردو" : "Urdu";
    setButtonText(qs("profileImageBtn"), text("addPicture"));
    setButtonText(qs("modifyDataBtn"), text("modifyData"));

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
    qs("authSubmit").innerHTML = `<i data-lucide="${isRegister ? "user-plus" : "log-in"}"></i>${isRegister ? text("signUp") : text("login")}`;
    qsa(".auth-tab").forEach((button) => {
      const isActive = button.dataset.authMode === mode;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    });
    initIcons();
  }

  function storedUser() {
    try {
      return JSON.parse(localStorage.getItem("warwindUser") || "null");
    } catch (error) {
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

  function initMap() {
    if (!window.L) {
      qs("warMap").innerHTML = "<div class='prediction-output'>Leaflet is unavailable. Hotspots are still available in Threat Threads.</div>";
      return;
    }
    map = L.map("warMap", {
      zoomControl: false,
      attributionControl: true,
      preferCanvas: true,
      worldCopyJump: true
    }).setView([31.5, 50], 4);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    map.createPane("warwindHotspots");
    map.getPane("warwindHotspots").style.zIndex = 650;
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
        attribution: layerConfig.attribution,
        detectRetina: true,
        updateWhenIdle: true,
        keepBuffer: 3
      }).addTo(map)
    );
    qs("mapStyle").value = tileLayers[style] ? style : "intelligence";
    qsa("[data-map-style]").forEach((button) => {
      button.classList.toggle("active", button.dataset.mapStyle === qs("mapStyle").value);
    });
  }

  function markerColor(domain) {
    return domainPalette[domain] || domainPalette.MULTI_DOMAIN;
  }

  function markerCoordinates(point, index) {
    const domainOffsets = {
      MILITARY: [-0.12, -0.12],
      CYBER: [0.12, 0],
      ECONOMIC: [0, 0.12],
      MULTI_DOMAIN: [0, 0]
    };
    const domainOffset = domainOffsets[point.domain] || domainOffsets.MULTI_DOMAIN;
    const ring = (index % 5) * 0.035;
    return [
      Number(point.latitude) + domainOffset[0] + ring,
      Number(point.longitude) + domainOffset[1] - ring
    ];
  }

  function markerSize(point) {
    const risk = Number(point.riskScore || 0);
    return Math.max(18, Math.min(34, 18 + risk / 6));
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
      createdAt: record.createdAt || new Date().toISOString(),
      tags: record.tags || [domain.toLowerCase()]
    };
  }

  function severityFromRisk(risk) {
    if (risk >= 84) {
      return "CRITICAL";
    }
    if (risk >= 66) {
      return "HIGH";
    }
    if (risk >= 38) {
      return "MEDIUM";
    }
    return "LOW";
  }

  function combineThreats(recent, hotspots) {
    const fromRecent = [
      ...(recent.military || []).map((item) => normalizeThreat(item, "MILITARY")),
      ...(recent.cyber || []).map((item) => normalizeThreat(item, "CYBER")),
      ...(recent.economic || []).map((item) => normalizeThreat(item, "ECONOMIC"))
    ];
    const known = new Set(fromRecent.map((item) => item.eventCode));
    const fromHotspots = hotspots
      .map((item) => normalizeThreat(item, item.domain))
      .filter((item) => !known.has(item.eventCode));
    return [...fromRecent, ...fromHotspots].sort((a, b) => b.riskScore - a.riskScore);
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
      item.innerHTML = `<strong>${alert.split(" - ")[0] || "ALERT"}</strong><small>${alert}</small>`;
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
    points.forEach((point, index) => {
      const color = markerColor(point.domain);
      const size = markerSize(point);
      const coordinates = markerCoordinates(point, index);
      const marker = L.marker(coordinates, {
        pane: "warwindHotspots",
        icon: L.divIcon({
          className: "warwind-div-icon",
          html: `<span class="hotspot-marker domain-${String(point.domain || "multi").toLowerCase()}" style="--marker-color:${color};--marker-size:${size}px"></span>`,
          iconSize: [size + 22, size + 22],
          iconAnchor: [(size + 22) / 2, (size + 22) / 2]
        })
      }).addTo(hotspotLayer);
      marker.bindPopup(`
        <strong>${point.label || point.eventCode}</strong>
        <span>${point.domain} / ${point.severity} / risk ${point.riskScore}</span>
        <small>${point.summary}</small>
      `, { className: "warwind-popup" });
      marker.bindTooltip(`${point.country} - ${point.domain} ${point.riskScore}`, {
        direction: "top",
        offset: [0, -18],
        opacity: 0.95,
        className: "warwind-tooltip"
      });
      bounds.push(coordinates);
    });
    if (bounds.length && qs("page-hotspots").classList.contains("active")) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 5 });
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
        renderThreats();
      });
      strip.appendChild(card);
    });
  }

  function filteredThreats() {
    return state.threats.filter((threat) =>
      (state.currentDomain === "ALL" || threat.domain === state.currentDomain) &&
      (state.currentSeverity === "ALL" || threat.severity === state.currentSeverity)
    );
  }

  function countryEngagementRows(threats) {
    const rows = new Map();
    threats.forEach((threat) => {
      const country = threat.country || "Unknown country";
      const row = rows.get(country) || {
        country,
        MILITARY: 0,
        CYBER: 0,
        ECONOMIC: 0,
        total: 0,
        riskTotal: 0
      };
      if (row[threat.domain] !== undefined) {
        row[threat.domain] += 1;
      }
      row.total += 1;
      row.riskTotal += Number(threat.riskScore || 0);
      rows.set(country, row);
    });
    return [...rows.values()]
      .map((row) => ({
        ...row,
        fronts: ["MILITARY", "CYBER", "ECONOMIC"].filter((domain) => row[domain] > 0).length,
        averageRisk: row.total ? Math.round((row.riskTotal / row.total) * 10) / 10 : 0
      }))
      .sort((a, b) => b.total - a.total || b.averageRisk - a.averageRisk);
  }

  function renderCountryAnalytics() {
    const rows = countryEngagementRows(state.threats);
    WarWindCharts.renderMultiFront(rows.filter((row) => row.fronts > 1));
    WarWindCharts.renderHeavyThreatCountries(rows.filter((row) => row.total > 5));
  }

  function renderThreats() {
    const threats = filteredThreats();
    const title = state.currentDomain === "ALL" ? "All Threats" : `${state.currentDomain} Threats`;
    qs("threatPanelTitle").textContent = `${title} (${threats.length})`;
    renderSeverityStrip(state.threats.filter((threat) => state.currentDomain === "ALL" || threat.domain === state.currentDomain));
    WarWindCharts.renderSeverity(state.threats);
    renderCountryAnalytics();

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
            <h3>${threat.eventCode}</h3>
            <small>${threat.domain} / ${threat.region} / ${threat.country}</small>
          </div>
          <span class="severity-pill severity-${threat.severity.toLowerCase()}">${threat.severity}</span>
        </header>
        <p>${threat.summary}</p>
        <div class="detail-grid">
          <div class="detail-item"><span>Risk Score</span><strong>${threat.riskScore}</strong></div>
          <div class="detail-item"><span>Confidence</span><strong>${Math.round(threat.confidence * 100)}%</strong></div>
        </div>
        <footer>
          <small>${new Date(threat.createdAt).toLocaleString()}</small>
          <button class="ghost-button compact" type="button" data-detail="${threat.eventCode}">Details</button>
        </footer>
      `;
      list.appendChild(card);
    });
  }

  function showThreatDetails(code) {
    const threat = state.threats.find((item) => item.eventCode === code);
    if (!threat) {
      return;
    }
    qs("dialogDomain").textContent = `${threat.domain} / ${threat.severity}`;
    qs("dialogTitle").textContent = threat.eventCode;
    const details = threatDetailFields
      .filter((key) => threat[key] !== undefined && threat[key] !== null && threat[key] !== "")
      .map((key) => {
        return `<div class="detail-item"><span>${humanize(key)}</span><strong>${formatThreatValue(key, threat[key])}</strong></div>`;
      })
      .join("");
    qs("dialogBody").innerHTML = `
      <div class="detail-grid">${details}</div>
      <p class="threat-narrative">${threatNarrative(threat)}</p>
    `;
    const dialog = qs("threatDialog");
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "open");
    }
    initIcons();
  }

  function humanize(key) {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (letter) => letter.toUpperCase());
  }

  function formatThreatValue(key, value) {
    if (key === "confidence") {
      return `${Math.round(Number(value) * 100)}%`;
    }
    if (key === "riskScore" || key === "inflationDelta" || key === "currencyPressure" || key === "supplyChainStress" || key === "dataSensitivity") {
      return Number(value).toFixed(1).replace(/\.0$/, "");
    }
    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    return value;
  }

  function limitWords(text, count) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    if (words.length <= count) {
      return words.join(" ");
    }
    return `${words.slice(0, count).join(" ")}.`;
  }

  function threatActor(threat) {
    if (threat.actor) {
      return threat.actor;
    }
    if (threat.domain === "MILITARY") {
      return `the observed ${threat.unitType || "military formation"} conducting ${threat.movementType || "operational movement"}`;
    }
    if (threat.domain === "ECONOMIC") {
      return `the ${threat.market || "strategic"} market pressure network linked to ${threat.indicator || "economic disruption"}`;
    }
    return "an unidentified multi-domain actor";
  }

  function militaryAngle(threat) {
    if (threat.domain === "MILITARY") {
      return `${threat.unitType || "reported forces"} show ${threat.posture || "tracked"} posture with ${threat.equipmentSignature || "observable equipment signatures"}`;
    }
    return `no direct force movement is confirmed in this record, but ${threat.country || "the country"} still needs border, airspace, and logistics monitoring`;
  }

  function cyberAngle(threat) {
    if (threat.domain === "CYBER") {
      return `${threatActor(threat)} is using ${threat.attackVector || "digital intrusion methods"} against ${threat.targetSector || "critical services"}`;
    }
    return `opportunistic intrusion groups may exploit the distraction with phishing, service disruption, or data theft`;
  }

  function economicAngle(threat) {
    if (threat.domain === "ECONOMIC") {
      return `${threat.indicator || "market instability"} in ${threat.market || "strategic markets"} is pressuring currency confidence, prices, and supply chains`;
    }
    return `follow-on market pressure could raise insurance, shipping, energy, and import costs if the crisis widens`;
  }

  function threatNarrative(threat) {
    const domain = String(threat.domain || "multi-domain").toLowerCase();
    const severity = String(threat.severity || "tracked").toLowerCase();
    const country = threat.country || "an unknown country";
    const region = threat.region || "an unknown region";
    const risk = formatThreatValue("riskScore", threat.riskScore || 0);
    const confidence = formatThreatValue("confidence", threat.confidence || 0);
    const actor = threatActor(threat);
    const summary = punctuate(limitWords(threat.summary, 22));
    return `WarWind assesses ${country} in ${region} as being under ${severity} ${domain} pressure, with risk ${risk} and ${confidence} confidence. The immediate hostile pressure appears to come from ${actor}, while the country remains exposed across military, cyber, and economic channels. On the military front, ${militaryAngle(threat)}; this can strain border security, airspace monitoring, and logistics readiness. On the cyber front, ${cyberAngle(threat)}; defenders should assume credential theft, service disruption, or data exposure could be used to confuse commanders and delay response. On the economic front, ${economicAngle(threat)}; market stress can weaken public confidence and make supply chains harder to protect. The current report says: ${summary} WarWind therefore treats the country as a multi-front case rather than a single incident. Analysts should compare nearby hotspots, identify whether the same actor is benefiting in more than one domain, and refresh intelligence before making escalation decisions.`;
  }

  function punctuate(text) {
    const trimmed = String(text || "the signal requires monitoring").trim();
    return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
  }

  async function refreshAll() {
    const [overview, timeline, hotspots, collections, recent] = await Promise.all([
      WarWindApi.overview(),
      WarWindApi.timeline(),
      WarWindApi.hotspots(),
      WarWindApi.collections(),
      WarWindApi.recent()
    ]);
    state.overview = overview;
    state.hotspots = hotspots.map((item) => normalizeThreat(item, item.domain));
    state.threats = combineThreats(recent, state.hotspots);
    renderOverview(overview);
    WarWindCharts.renderTimeline(timeline);
    updateRegionOptions();
    renderHotspots();
    renderThreats();
    renderCollections(collections);
  }

  function renderCollections(collections) {
    const grid = qs("mongoGrid");
    grid.innerHTML = "";
    collections.forEach((collection) => {
      const chip = document.createElement("div");
      chip.className = "mongo-chip";
      chip.innerHTML = `<strong>${Number(collection.documentCount).toLocaleString()}</strong><span>${collection.collectionName}</span>`;
      grid.appendChild(chip);
    });
  }

  function appendLog(message) {
    const log = qs("simulationLog");
    const line = document.createElement("p");
    line.textContent = `${new Date().toLocaleTimeString()} ${message}`;
    log.prepend(line);
  }

  async function runPrediction() {
    const payload = {
      domain: qs("aiDomain").value,
      features: {
        severity: Number(qs("severityInput").value),
        confidence: Number(qs("confidenceInput").value),
        targetValue: 70,
        velocity: Number(qs("velocityInput").value),
        anomalyScore: 62
      }
    };
    const result = await WarWindApi.predict(payload);
    qs("predictionOutput").innerHTML = `
      <strong>${result.prediction}</strong>
      <p>Risk score: ${result.riskScore} | Severity: ${result.severity} | Confidence: ${result.confidence}</p>
      <small>Drivers: ${(result.drivers || []).join(", ")}</small>
    `;
    audioPulse(result.riskScore >= 80 ? "danger" : "info");
  }

  async function getVoices() {
    if (!("speechSynthesis" in window)) {
      return [];
    }
    const current = window.speechSynthesis.getVoices();
    if (current.length) {
      return current;
    }
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => resolve(window.speechSynthesis.getVoices()), 350);
      window.speechSynthesis.onvoiceschanged = () => {
        window.clearTimeout(timer);
        resolve(window.speechSynthesis.getVoices());
      };
    });
  }

  function chooseHumanVoice(voices) {
    const preferred = ["natural", "online", "neural", "jenny", "aria", "guy", "samantha", "alex", "google us english", "google uk english", "microsoft"];
    return voices
      .filter((voice) => voice.lang.toLowerCase().startsWith("en"))
      .sort((a, b) => voiceScore(b, preferred) - voiceScore(a, preferred))[0];
  }

  function voiceScore(voice, preferred) {
    const name = voice.name.toLowerCase();
    return preferred.reduce((score, item, index) => {
      return name.includes(item) ? score + preferred.length - index : score;
    }, voice.localService ? 1 : 3);
  }

  function humanizeBriefingText(briefing) {
    return String(briefing)
      .replace(/WarWind briefing\./, "WarWind briefing.")
      .replace(/\. Highest threat:/, ".  Highest threat:")
      .replace(/\. Lowest tracked threat:/, ".  Lowest tracked threat:")
      .replace(/, /g, ", ");
  }

  async function speakBriefing() {
    state.soundEnabled = true;
    updateSoundButtons(true);
    const briefing = await WarWindApi.briefing();
    toast(text("voiceReady"));
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(humanizeBriefingText(briefing.briefing));
      const voice = chooseHumanVoice(await getVoices());
      if (voice) {
        utterance.voice = voice;
      }
      utterance.rate = 0.82;
      utterance.pitch = 1.06;
      utterance.volume = 0.9;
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
    const meta = currentPageMeta(page);
    state.currentPage = page;
    qsa(".app-page").forEach((section) => {
      section.classList.toggle("active", section.dataset.page === page);
    });
    qsa(".nav-link[data-page]").forEach((button) => {
      button.classList.toggle("active", button.dataset.page === page);
    });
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
    qs("severityFilter").value = "ALL";
    showPage("threads");
    renderThreats();
  }

  function wrapText(text, maxLength) {
    const lines = [];
    let line = "";
    text.split(/\s+/).forEach((word) => {
      if ((line + " " + word).trim().length > maxLength) {
        if (line) {
          lines.push(line);
        }
        line = word;
      } else {
        line = `${line} ${word}`.trim();
      }
    });
    if (line) {
      lines.push(line);
    }
    return lines;
  }

  function escapePdfText(text) {
    return text
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function pdfColor(hex) {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16) / 255;
    const g = parseInt(value.slice(2, 4), 16) / 255;
    const b = parseInt(value.slice(4, 6), 16) / 255;
    return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
  }

  function pdfRect(x, y, width, height, color) {
    return `${pdfColor(color)} rg ${x} ${y} ${width} ${height} re f`;
  }

  function pdfText(text, x, y, size, font = "F1", color = "#f4fbff") {
    return `${pdfColor(color)} rg BT /${font} ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`;
  }

  function guidancePdfPage(pageSections, pageIndex, pageCount) {
    const commands = [
      pdfRect(0, 0, 612, 792, "#061626"),
      pdfRect(0, 724, 612, 68, "#0b7fd3"),
      pdfRect(0, 714, 612, 10, "#53e2ff"),
      pdfText("WarWind Guidance", 42, 754, 24, "F2", "#ffffff"),
      pdfText("Strategic intelligence usage, map modes, threat review, and Java OOP study path", 42, 735, 9, "F1", "#e6f7ff")
    ];
    let y = 678;
    pageSections.forEach((section, localIndex) => {
      const globalIndex = pageIndex * 4 + localIndex + 1;
      commands.push(pdfRect(42, y - 82, 528, 88, "#0d2a43"));
      commands.push(pdfRect(42, y - 82, 5, 88, localIndex % 2 === 0 ? "#53e2ff" : "#a855f7"));
      commands.push(pdfText(`${globalIndex}. ${section[0]}`, 60, y - 22, 13, "F2", "#ffffff"));
      wrapText(section[1], 86).slice(0, 4).forEach((line, lineIndex) => {
        commands.push(pdfText(line, 60, y - 42 - lineIndex * 13, 9, "F1", "#cfe5f4"));
      });
      y -= 112;
    });
    commands.push(pdfRect(42, 58, 528, 1, "#234d68"));
    commands.push(pdfText("WarWind local project - University Java course review copy", 42, 38, 8, "F1", "#8fa7bd"));
    commands.push(pdfText(`Page ${pageIndex + 1} of ${pageCount}`, 516, 38, 8, "F1", "#8fa7bd"));
    return commands.join("\n");
  }

  function buildGuidancePdf() {
    const pageSections = [];
    for (let index = 0; index < guidancePdfSections.length; index += 4) {
      pageSections.push(guidancePdfSections.slice(index, index + 4));
    }

    const objects = [];
    const fontObjectId = 3 + pageSections.length * 2;
    const boldFontObjectId = fontObjectId + 1;
    const pageObjectIds = pageSections.map((_, index) => 3 + index * 2);
    objects[1] = `<< /Type /Catalog /Pages 2 0 R >>`;
    objects[2] = `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageSections.length} >>`;

    pageSections.forEach((sections, index) => {
      const pageObjectId = 3 + index * 2;
      const contentObjectId = pageObjectId + 1;
      const body = guidancePdfPage(sections, index, pageSections.length);
      objects[pageObjectId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontObjectId} 0 R /F2 ${boldFontObjectId} 0 R >> >> /Contents ${contentObjectId} 0 R >>`;
      objects[contentObjectId] = `<< /Length ${body.length} >>\nstream\n${body}\nendstream`;
    });
    objects[fontObjectId] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`;
    objects[boldFontObjectId] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>`;

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (let index = 1; index < objects.length; index += 1) {
      if (!objects[index]) {
        continue;
      }
      offsets[index] = pdf.length;
      pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
    }
    const startXref = pdf.length;
    pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let index = 1; index < objects.length; index += 1) {
      pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF`;
    return pdf;
  }

  function downloadGuidancePdf() {
    const blob = new Blob([buildGuidancePdf()], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "WarWind-Guidance.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Guidance PDF downloaded");
  }

  async function refreshData() {
    const result = await WarWindApi.refreshData();
    toast(result.message || text("dataRefreshed"));
    await refreshAll();
  }

  function openSettings() {
    updateAccountPanel();
    const dialog = qs("settingsDialog");
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "open");
    }
  }

  function wireEvents() {
    qs("visitBtn").addEventListener("click", () => showPublicPage("auth"));
    qs("backHomeBtn").addEventListener("click", () => showPublicPage("opening"));
    qsa(".auth-tab").forEach((button) => {
      button.addEventListener("click", () => setAuthMode(button.dataset.authMode));
    });

    qs("loginForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const isRegister = state.authMode === "register";
        const response = isRegister
          ? await WarWindApi.register(qs("displayName").value, qs("email").value, qs("password").value)
          : await WarWindApi.login(qs("email").value, qs("password").value);
        rememberUser(response);
        showApplication(response);
        toast(isRegister ? "Account created. WarWind is ready." : "Logged in. WarWind is ready.");
        audioPulse();
        await refreshAll();
      } catch (error) {
        toast(error.message.includes("Failed to fetch") ? "Backend offline. Start Spring Boot to login." : "Login or sign up failed. Check the details.");
      }
    });

    qs("logoutBtn").addEventListener("click", () => {
      WarWindApi.logout();
      clearUser();
      document.querySelector(".status-dot").classList.remove("online");
      updateAccountPanel(null);
      showPublicPage("opening");
      toast("Logged out");
    });

    qsa(".nav-link[data-page]").forEach((button) => {
      button.addEventListener("click", () => showPage(button.dataset.page));
    });

    qs("refreshBtn").addEventListener("click", refreshData);
    qs("settingsBtn").addEventListener("click", openSettings);
    qs("closeSettingsBtn").addEventListener("click", () => qs("settingsDialog").close());
    qs("themeSelect").addEventListener("change", () => applyTheme(qs("themeSelect").value));
    qs("languageSelect").addEventListener("change", () => applyLanguage(qs("languageSelect").value));
    qs("modifyDataBtn").addEventListener("click", refreshData);
    qs("profileImageBtn").addEventListener("click", () => qs("profileImageInput").click());
    qs("profileImageInput").addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        state.profileImage = reader.result;
        localStorage.setItem("warwindProfileImage", state.profileImage);
        applyProfileImage();
        toast("Profile picture updated");
      };
      reader.readAsDataURL(file);
    });

    qsa(".metric-card[data-filter]").forEach((card) => {
      card.addEventListener("click", () => setThreatDomain(card.dataset.filter));
    });

    qs("severityFilter").addEventListener("change", () => {
      state.currentSeverity = qs("severityFilter").value;
      renderThreats();
    });

    qs("showAllThreatsBtn").addEventListener("click", () => setThreatDomain("ALL"));
    qs("threatList").addEventListener("click", (event) => {
      const button = event.target.closest("[data-detail]");
      if (button) {
        showThreatDetails(button.dataset.detail);
      }
    });

    qs("closeDialogBtn").addEventListener("click", () => qs("threatDialog").close());
    qs("mapStyle").addEventListener("change", () => setMapStyle(qs("mapStyle").value));
    qsa("[data-map-style]").forEach((button) => {
      button.addEventListener("click", () => setMapStyle(button.dataset.mapStyle));
    });
    qs("mapDomain").addEventListener("change", renderHotspots);
    qs("mapRegion").addEventListener("change", renderHotspots);
    qs("briefingBtn").addEventListener("click", speakBriefing);
    qs("stopSoundBtn").addEventListener("click", stopSound);
    qs("downloadGuidanceBtn").addEventListener("click", downloadGuidancePdf);
    qs("predictBtn").addEventListener("click", runPrediction);
    qs("seedBtn").addEventListener("click", async () => {
      const result = await WarWindApi.seedDemo();
      toast(result.message || text("demoSeeded"));
      await refreshAll();
    });
    qs("simBtn").addEventListener("click", async () => {
      const result = await WarWindApi.simulate();
      appendLog(`SIM ${result.simulationId}: ${result.message}`);
      toast("Simulation completed");
      audioPulse();
      await refreshAll();
    });
    qs("bulkGenerateBtn").addEventListener("click", async () => {
      const result = await WarWindApi.bulkGenerate();
      appendLog(`GLOBAL-GEN ${result.simulationId}: ${result.recordsGenerated} records`);
      toast("Synthetic global data regenerated");
      audioPulse("danger");
      await refreshAll();
    });
    qs("mongoBtn").addEventListener("click", async () => {
      renderCollections(await WarWindApi.collections());
      toast("MongoDB telemetry refreshed");
    });
  }

  async function init() {
    initIcons();
    applyTheme(state.theme);
    applyLanguage(state.language);
    updateSoundButtons(false);
    wireEvents();
    if (WarWindApi.hasToken) {
      showApplication(storedUser());
      await refreshAll();
    } else {
      showPublicPage("opening");
    }
    window.setTimeout(() => qs("loadingScreen").classList.add("hidden"), 550);
  }

  return { init };
})();

window.addEventListener("DOMContentLoaded", WarWindApp.init);
