const WarWindCharts = (() => {
  let timelineChart;
  let domainChart;
  let severityChart;

  const domainColors = {
    military: "#f43f5e",
    cyber: "#38bdf8",
    economic: "#a855f7"
  };

  function hasChart() {
    return typeof Chart !== "undefined";
  }

  function cssColor(variable, fallback) {
    const value = getComputedStyle(document.body).getPropertyValue(variable).trim();
    return value || fallback;
  }

  function chartTextColor() {
    return cssColor("--text", "#f1f5f9");
  }

  function chartMutedColor() {
    return cssColor("--muted", "#94a3b8");
  }

  function chartGridColor() {
    return cssColor("--line", "rgba(148, 163, 184, 0.14)");
  }

  function safeNumber(value) {
    return Number.isFinite(Number(value)) ? Number(value) : 0;
  }

  function formatNumber(value) {
    return safeNumber(value).toLocaleString();
  }

  function rgba(hex, alpha) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function areaGradient(ctx, color) {
    const height = ctx.canvas.parentElement?.clientHeight || 300;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, rgba(color, 0.28));
    gradient.addColorStop(0.75, rgba(color, 0.05));
    gradient.addColorStop(1, rgba(color, 0.0));
    return gradient;
  }

  const emptyStatePlugin = {
    id: "warwindEmptyState",
    afterDraw(chart, _args, options) {
      const datasets = chart.data.datasets || [];
      const hasData = datasets.some((ds) => (ds.data || []).some((v) => Number(v) > 0));
      if (hasData || !chart.chartArea) return;
      const { ctx, chartArea } = chart;
      ctx.save();
      ctx.fillStyle = chartMutedColor();
      ctx.font = "600 13px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        options.message || "No telemetry available",
        (chartArea.left + chartArea.right) / 2,
        (chartArea.top + chartArea.bottom) / 2
      );
      ctx.restore();
    }
  };

  const doughnutCenterPlugin = {
    id: "warwindDoughnutCenter",
    afterDraw(chart) {
      if (chart.config.type !== "doughnut" || !chart.chartArea) return;
      const total = (chart.data.datasets[0]?.data || []).reduce((sum, v) => sum + safeNumber(v), 0);
      if (!total) return;
      const { ctx, chartArea } = chart;
      const cx = (chartArea.left + chartArea.right) / 2;
      const cy = (chartArea.top + chartArea.bottom) / 2;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = chartTextColor();
      ctx.font = "800 22px Inter, system-ui, sans-serif";
      ctx.fillText(formatNumber(total), cx, cy - 8);
      ctx.fillStyle = chartMutedColor();
      ctx.font = "700 10px Inter, system-ui, sans-serif";
      ctx.fillText("SIGNALS", cx, cy + 12);
      ctx.restore();
    }
  };

  function tooltipConfig() {
    return {
      backgroundColor: "rgba(9, 14, 23, 0.96)",
      borderColor: "rgba(56, 189, 248, 0.35)",
      borderWidth: 1,
      titleColor: "#f8fafc",
      bodyColor: "#cbd5e1",
      cornerRadius: 8,
      padding: 10,
      boxPadding: 5,
      usePointStyle: true,
      callbacks: {
        label(context) {
          const val = typeof context.parsed === "number" ? context.parsed : context.parsed?.y;
          const label = context.dataset.label || context.label || "Value";
          return ` ${label}: ${formatNumber(val)}`;
        }
      }
    };
  }

  function legendConfig(position = "top") {
    return {
      position,
      align: "end",
      labels: {
        color: chartMutedColor(),
        usePointStyle: true,
        pointStyle: "circle",
        boxWidth: 7,
        boxHeight: 7,
        padding: 16,
        font: { size: 11, weight: "600", family: "Inter, system-ui, sans-serif" }
      }
    };
  }

  function renderTimeline(points = []) {
    const canvas = document.getElementById("timelineChart");
    if (!canvas || !hasChart()) return;
    const ctx = canvas.getContext("2d");
    if (timelineChart) timelineChart.destroy();

    const makeSeries = (label, key, color) => ({
      label,
      data: points.map((p) => safeNumber(p[key])),
      borderColor: color,
      backgroundColor: areaGradient(ctx, color),
      pointBackgroundColor: color,
      pointBorderColor: cssColor("--bg-deep", "#070b12"),
      pointBorderWidth: 2,
      pointRadius: 3.5,
      pointHoverRadius: 6,
      borderWidth: 2.25,
      tension: 0.38,
      fill: true
    });

    timelineChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: points.map((p) => p.label),
        datasets: [
          makeSeries("Military", "military", domainColors.military),
          makeSeries("Cyber", "cyber", domainColors.cyber),
          makeSeries("Economic", "economic", domainColors.economic)
        ]
      },
      plugins: [emptyStatePlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: legendConfig("top"),
          tooltip: tooltipConfig(),
          warwindEmptyState: { message: "No timeline signals yet" }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: chartGridColor() },
            ticks: { color: chartMutedColor(), font: { size: 11, weight: "600" } }
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: chartGridColor(), tickLength: 0 },
            ticks: {
              color: chartMutedColor(),
              precision: 0,
              font: { size: 11, weight: "600" },
              callback: (v) => (Number.isInteger(Number(v)) ? formatNumber(v) : "")
            }
          }
        }
      }
    });
  }

  function renderDomain(counts = {}) {
    const canvas = document.getElementById("domainChart");
    if (!canvas || !hasChart()) return;
    if (domainChart) domainChart.destroy();

    domainChart = new Chart(canvas.getContext("2d"), {
      type: "doughnut",
      data: {
        labels: ["Military", "Cyber", "Economic"],
        datasets: [{
          data: [safeNumber(counts.military), safeNumber(counts.cyber), safeNumber(counts.economic)],
          backgroundColor: [domainColors.military, domainColors.cyber, domainColors.economic],
          borderColor: cssColor("--bg", "#0b111c"),
          borderWidth: 3,
          borderRadius: 5,
          hoverOffset: 6
        }]
      },
      plugins: [emptyStatePlugin, doughnutCenterPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        cutout: "74%",
        layout: { padding: 8 },
        plugins: {
          legend: { ...legendConfig("bottom"), align: "center" },
          tooltip: tooltipConfig(),
          warwindEmptyState: { message: "No domain signals yet" }
        }
      }
    });
  }

  function renderSeverity(threats = []) {
    const canvas = document.getElementById("severityChart");
    if (!canvas || !hasChart()) return;
    if (severityChart) severityChart.destroy();

    const levels = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
    const counts = levels.map((lvl) => threats.filter((t) => t.severity === lvl).length);
    const palette = ["#f43f5e", "#f59e0b", "#38bdf8", "#10b981"];

    severityChart = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: ["Critical", "High", "Medium", "Low"],
        datasets: [{
          label: "Active threats",
          data: counts,
          backgroundColor: palette.map((c) => rgba(c, 0.78)),
          hoverBackgroundColor: palette,
          borderColor: palette,
          borderWidth: 1.5,
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 46
        }]
      },
      plugins: [emptyStatePlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: { display: false },
          tooltip: tooltipConfig(),
          warwindEmptyState: { message: "No severity distribution yet" }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: chartGridColor() },
            ticks: { color: chartMutedColor(), font: { size: 11, weight: "600" } }
          },
          y: {
            beginAtZero: true,
            suggestedMax: Math.max(4, ...counts) + 1,
            border: { display: false },
            grid: { color: chartGridColor(), tickLength: 0 },
            ticks: {
              color: chartMutedColor(),
              precision: 0,
              font: { size: 11, weight: "600" },
              callback: (v) => (Number.isInteger(Number(v)) ? formatNumber(v) : "")
            }
          }
        }
      }
    });
  }

  return { renderTimeline, renderDomain, renderSeverity };
})();
