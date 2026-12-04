const WarWindI18n = (() => {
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
      subtitle: "Search, filter, create, and triage military, cyber, and economic threats."
    },
    hotspots: {
      title: "Strategic Hotspots",
      subtitle: "Map-focused intelligence with domain, style, and region controls."
    },
    ai: {
      title: "AI Models",
      subtitle: "Strategic risk scoring and threat classification from operational signals."
    },
    simulations: {
      title: "Simulations",
      subtitle: "Local simulation controls, Python dataset generation, and execution logs."
    },
    mongo: {
      title: "MongoDB",
      subtitle: "Collection telemetry and document inspector for the local WarWind store."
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
      subtitle: "ڈومین اور شدت کے فلٹرز کے ساتھ خطرات کی تلاش اور جائزہ۔"
    },
    hotspots: {
      title: "اہم مقامات",
      subtitle: "ڈومین، اسٹائل، اور خطے کے کنٹرولز کے ساتھ نقشہ پر مبنی انٹیلی جنس۔"
    },
    ai: {
      title: "اے آئی ماڈلز",
      subtitle: "منتخب آپریشنل اشاروں سے فوری رسک اسکورنگ اور درجہ بندی۔"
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
      removePicture: "Remove Picture",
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
      removePicture: "تصویر ہٹائیں",
      main: "مرکزی",
      guidance: "رہنمائی",
      threads: "خطرات",
      hotspots: "اہم مقامات",
      aiModels: "اے آئی ماڈلز",
      simulations: "سمولیشنز",
      mongo: "مونگو ڈی بی",
      soundStopped: "آواز بند کر دی گئی",
      voiceReady: "آواز بریفنگ تیار ہے",
      dataRefreshed: "پرانا ڈیٹا صاف ہو گیا۔ نئے خطرات شامل ہو گئے۔",
      demoSeeded: "مختلف ڈیمو ڈیٹا شامل ہو گیا",
      notConnected: "کنکشن موجود نہیں",
      yourName: "آپ کا نام",
      email: "ای میل",
      password: "پاس ورڈ"
    }
  };

  const guidancePdfSections = [
    ["Start the system", "Use F:\\WarWind\\scripts\\start-warwind.ps1, or start the Spring Boot backend on port 8081 and open frontend/index.html."],
    ["Login or sign up", "Use strategist@warwind.local with password WarWind@2026, or create a new analyst account from the Sign Up tab."],
    ["Read and triage threats", "Open Threat Threads to search, filter by domain/severity, create new threat entries, inspect details, or resolve records."],
    ["Use hotspots and graphs", "Open Hotspots for the seven-mode map with region and domain filters. Click any marker popup to inspect full threat details."],
    ["Run AI and simulations", "Use AI Models for risk scoring and threat classification. Use Simulations to run local batches or monitor the Python 19K generator."],
    ["Inspect MongoDB", "Open MongoDB telemetry for live collection counts and click any collection card to inspect sample documents."]
  ];

  function text(lang, key) {
    return (uiText[lang] && uiText[lang][key]) || uiText.en[key] || key;
  }

  function getPageMeta(lang, page) {
    const source = lang === "ur" ? urduPageMeta : pageMeta;
    return source[page] || source.dashboard;
  }

  return { text, getPageMeta, guidancePdfSections };
})();
