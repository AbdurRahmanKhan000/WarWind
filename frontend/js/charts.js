const WarWindCharts = (() => {
  let timelineChart;
  let domainChart;
  let severityChart;
  let multiFrontChart;
  let heavyThreatChart;

  const domainColors = {
    military: "#ff3158",
    cyber: "#2676ff",
    economic: "#a855f7"
  };

  const emptyStatePlugin = {
    id: "warwindEmptyState",
    afterDraw(chart, _args, options) {
      const datasets = chart.data.datasets || [];
      const hasVisibleData = datasets.some((dataset) =>
        (dataset.data || []).some((value) => Number(value) > 0)
      );
      if (hasVisibleData || !chart.chartArea) {
        return;
      }

      const { ctx, chartArea } = chart;
      ctx.save();
      ctx.fillStyle = chartTextColor();
      ctx.globalAlpha = 0.72;
      ctx.font = "700 14px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        options.message || "No chart data yet",
        (chartArea.left + chartArea.right) / 2,
        (chartArea.top + chartArea.bottom) / 2
      );
      ctx.restore();
    }
  };

  function hasChart() {
    return typeof Chart !== "undefined";
  }

  function cssColor(variable, fallback) {
    const value = getComputedStyle(document.body).getPropertyValue(variable).trim();
    return value || fallback;
  }

  function chartTextColor() {
    return cssColor("--text", "#f4fbff");
  }

  function chartMutedColor() {
    return cssColor("--muted", "#bdd4e6");
  }

  function chartGridColor() {
    return cssColor("--line", "rgba(154, 221, 255, 0.26)");
  }

  function rgba(hex, alpha) {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function lineGradient(ctx, color) {
    const parentHeight = ctx.canvas.parentElement?.clientHeight || 320;
    const gradient = ctx.createLinearGradient(0, 0, 0, parentHeight);
    gradient.addColorStop(0, rgba(color, 0.24));
    gradient.addColorStop(1, rgba(color, 0.03));
    return gradient;
  }

  function chartDataPlugin() {
    return [emptyStatePlugin];
  }

  function prepareCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    return { ctx, width, height };
  }

  function drawEmpty(ctx, width, height, message) {
    ctx.save();
    ctx.fillStyle = chartTextColor();
    ctx.globalAlpha = 0.72;
    ctx.font = "700 14px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(message, width / 2, height / 2);
    ctx.restore();
  }

  function drawLegend(ctx, items, x, y) {
    ctx.save();
    ctx.font = "700 12px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    let cursor = x;
    items.forEach((item) => {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(cursor + 5, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = chartMutedColor();
      ctx.fillText(item.label, cursor + 15, y);
      cursor += ctx.measureText(item.label).width + 40;
    });
    ctx.restore();
  }

  function drawGrid(ctx, area, maxValue, horizontal = true) {
    const steps = 4;
    ctx.save();
    ctx.strokeStyle = chartGridColor();
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = 1;
    ctx.fillStyle = chartMutedColor();
    ctx.font = "600 11px Inter, sans-serif";
    ctx.textBaseline = "middle";
    for (let index = 0; index <= steps; index += 1) {
      const value = Math.round((maxValue / steps) * index);
      if (horizontal) {
        const y = area.bottom - (area.height * index) / steps;
        ctx.beginPath();
        ctx.moveTo(area.left, y);
        ctx.lineTo(area.right, y);
        ctx.stroke();
        ctx.textAlign = "right";
        ctx.fillText(formatNumber(value), area.left - 10, y);
      } else {
        const x = area.left + (area.width * index) / steps;
        ctx.beginPath();
        ctx.moveTo(x, area.top);
        ctx.lineTo(x, area.bottom);
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillText(formatNumber(value), x, area.bottom + 18);
      }
    }
    ctx.restore();
  }

  function drawLine(ctx, area, labels, data, color, maxValue) {
    if (!data.length) {
      return;
    }
    const xFor = (index) => area.left + (area.width * index) / Math.max(1, data.length - 1);
    const yFor = (value) => area.bottom - (area.height * safeNumber(value)) / maxValue;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    data.forEach((value, index) => {
      const x = xFor(index);
      const y = yFor(value);
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    ctx.fillStyle = color;
    data.forEach((value, index) => {
      ctx.beginPath();
      ctx.arc(xFor(index), yFor(value), 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.fillStyle = chartMutedColor();
    ctx.font = "700 11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    labels.forEach((label, index) => {
      ctx.fillText(label, xFor(index), area.bottom + 12);
    });
    ctx.restore();
  }

  function renderFallbackTimeline(canvas, points = []) {
    const { ctx, width, height } = prepareCanvas(canvas);
    const datasets = [
      { label: "Military", data: points.map((point) => point.military), color: domainColors.military },
      { label: "Cyber", data: points.map((point) => point.cyber), color: domainColors.cyber },
      { label: "Economic", data: points.map((point) => point.economic), color: domainColors.economic }
    ];
    const maxValue = Math.max(1, ...datasets.flatMap((dataset) => dataset.data.map(safeNumber))) + 2;
    if (!points.length || maxValue <= 2) {
      drawEmpty(ctx, width, height, "No timeline data yet");
      return;
    }
    const area = { left: 52, right: width - 18, top: 46, bottom: height - 42 };
    area.width = area.right - area.left;
    area.height = area.bottom - area.top;
    drawLegend(ctx, datasets, area.left, 18);
    drawGrid(ctx, area, maxValue, true);
    datasets.forEach((dataset) => drawLine(ctx, area, points.map((point) => point.label), dataset.data, dataset.color, maxValue));
  }

  function renderFallbackDomain(canvas, counts = {}) {
    const { ctx, width, height } = prepareCanvas(canvas);
    const values = [
      { label: "Military", value: safeNumber(counts.military), color: domainColors.military },
      { label: "Cyber", value: safeNumber(counts.cyber), color: domainColors.cyber },
      { label: "Economic", value: safeNumber(counts.economic), color: domainColors.economic }
    ];
    const total = values.reduce((sum, item) => sum + item.value, 0);
    if (!total) {
      drawEmpty(ctx, width, height, "No domain data yet");
      return;
    }
    const radius = Math.min(width, height) * 0.28;
    const centerX = width / 2;
    const centerY = height / 2 - 8;
    let start = -Math.PI / 2;
    ctx.save();
    values.forEach((item) => {
      const slice = (item.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.strokeStyle = item.color;
      ctx.lineWidth = Math.max(28, radius * 0.34);
      ctx.arc(centerX, centerY, radius, start, start + slice);
      ctx.stroke();
      start += slice;
    });
    ctx.fillStyle = chartTextColor();
    ctx.font = "800 24px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(formatNumber(total), centerX, centerY - 4);
    ctx.fillStyle = chartMutedColor();
    ctx.font = "700 11px Inter, sans-serif";
    ctx.fillText("total signals", centerX, centerY + 20);
    ctx.restore();
    drawLegend(ctx, values, 24, height - 24);
  }

  function renderFallbackSeverity(canvas, threats = []) {
    const { ctx, width, height } = prepareCanvas(canvas);
    const values = [
      { label: "Critical", value: threats.filter((threat) => threat.severity === "CRITICAL").length, color: "#ff3158" },
      { label: "High", value: threats.filter((threat) => threat.severity === "HIGH").length, color: "#ffc45c" },
      { label: "Medium", value: threats.filter((threat) => threat.severity === "MEDIUM").length, color: "#2676ff" },
      { label: "Low", value: threats.filter((threat) => threat.severity === "LOW").length, color: "#58eaa4" }
    ];
    const maxValue = Math.max(1, ...values.map((item) => item.value)) + 1;
    if (!values.some((item) => item.value > 0)) {
      drawEmpty(ctx, width, height, "No severity data yet");
      return;
    }
    const area = { left: 52, right: width - 18, top: 34, bottom: height - 48 };
    area.width = area.right - area.left;
    area.height = area.bottom - area.top;
    drawGrid(ctx, area, maxValue, true);
    const slot = area.width / values.length;
    ctx.save();
    values.forEach((item, index) => {
      const barWidth = Math.min(58, slot * 0.58);
      const x = area.left + slot * index + (slot - barWidth) / 2;
      const barHeight = (area.height * item.value) / maxValue;
      const y = area.bottom - barHeight;
      ctx.fillStyle = item.color;
      ctx.fillRect(x, y, barWidth, Math.max(2, barHeight));
      ctx.fillStyle = chartTextColor();
      ctx.font = "800 12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(formatNumber(item.value), x + barWidth / 2, y - 10);
      ctx.fillStyle = chartMutedColor();
      ctx.font = "700 11px Inter, sans-serif";
      ctx.fillText(item.label, x + barWidth / 2, area.bottom + 22);
    });
    ctx.restore();
  }

  function drawWrappedText(ctx, lines, x, y, maxLines = 3) {
    lines.slice(0, maxLines).forEach((line, index) => {
      ctx.fillText(line, x, y + index * 13);
    });
  }

  function drawHorizontalGrouped(canvas, rows, settings) {
    const { ctx, width, height } = prepareCanvas(canvas);
    const datasets = [
      { label: "Military", key: "MILITARY", color: domainColors.military },
      { label: "Cyber", key: "CYBER", color: domainColors.cyber },
      { label: "Economic", key: "ECONOMIC", color: domainColors.economic }
    ];
    if (!rows.some((row) => datasets.some((dataset) => safeNumber(row[dataset.key]) > 0))) {
      drawEmpty(ctx, width, height, settings.emptyMessage);
      return;
    }
    const labelWidth = Math.min(170, Math.max(132, width * 0.34));
    const area = { left: labelWidth, right: width - 34, top: 52, bottom: height - 42 };
    area.width = area.right - area.left;
    area.height = area.bottom - area.top;
    const maxValue = settings.maxValue;
    drawLegend(ctx, datasets, area.left, 20);
    drawGrid(ctx, area, maxValue, false);
    const rowSlot = area.height / rows.length;
    const barHeight = Math.max(5, Math.min(13, rowSlot / 5));
    ctx.save();
    rows.forEach((row, rowIndex) => {
      const yCenter = area.top + rowSlot * rowIndex + rowSlot / 2;
      ctx.fillStyle = chartMutedColor();
      ctx.font = "700 11px Inter, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      drawWrappedText(ctx, wrapLabel(settings.label(row), 20), area.left - 12, yCenter - 12);
      datasets.forEach((dataset, datasetIndex) => {
        const value = safeNumber(row[dataset.key]);
        const barWidth = (area.width * value) / maxValue;
        const y = yCenter + (datasetIndex - 1) * (barHeight + 4) - barHeight / 2;
        ctx.fillStyle = dataset.color;
        ctx.fillRect(area.left, y, Math.max(value > 0 ? 2 : 0, barWidth), barHeight);
        if (value > 0) {
          ctx.fillStyle = chartTextColor();
          ctx.font = "800 10px Inter, sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(formatNumber(value), area.left + barWidth + 6, y + barHeight / 2);
        }
      });
    });
    ctx.restore();
  }

  function drawHorizontalStacked(canvas, rows, settings) {
    const { ctx, width, height } = prepareCanvas(canvas);
    const datasets = [
      { label: "Military", key: "MILITARY", color: domainColors.military },
      { label: "Cyber", key: "CYBER", color: domainColors.cyber },
      { label: "Economic", key: "ECONOMIC", color: domainColors.economic }
    ];
    if (!rows.some((row) => safeNumber(row.total) > 0)) {
      drawEmpty(ctx, width, height, settings.emptyMessage);
      return;
    }
    const labelWidth = Math.min(170, Math.max(132, width * 0.34));
    const area = { left: labelWidth, right: width - 34, top: 52, bottom: height - 42 };
    area.width = area.right - area.left;
    area.height = area.bottom - area.top;
    const maxValue = settings.maxValue;
    drawLegend(ctx, datasets, area.left, 20);
    drawGrid(ctx, area, maxValue, false);
    const rowSlot = area.height / rows.length;
    const barHeight = Math.max(12, Math.min(28, rowSlot * 0.52));
    ctx.save();
    rows.forEach((row, rowIndex) => {
      const y = area.top + rowSlot * rowIndex + (rowSlot - barHeight) / 2;
      let x = area.left;
      ctx.fillStyle = chartMutedColor();
      ctx.font = "700 11px Inter, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      drawWrappedText(ctx, wrapLabel(settings.label(row), 20), area.left - 12, y + barHeight / 2 - 12);
      datasets.forEach((dataset) => {
        const value = safeNumber(row[dataset.key]);
        const widthForValue = (area.width * value) / maxValue;
        if (value > 0) {
          ctx.fillStyle = dataset.color;
          ctx.fillRect(x, y, Math.max(2, widthForValue), barHeight);
        }
        x += widthForValue;
      });
      ctx.fillStyle = chartTextColor();
      ctx.font = "800 11px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(formatNumber(row.total), x + 7, y + barHeight / 2);
    });
    ctx.restore();
  }

  function safeNumber(value) {
    return Number.isFinite(Number(value)) ? Number(value) : 0;
  }

  function formatNumber(value) {
    return safeNumber(value).toLocaleString();
  }

  function maxDomainValue(rows) {
    return Math.max(
      1,
      ...rows.map((row) => Math.max(safeNumber(row.MILITARY), safeNumber(row.CYBER), safeNumber(row.ECONOMIC)))
    );
  }

  function maxTotalValue(rows) {
    return Math.max(1, ...rows.map((row) => safeNumber(row.total)));
  }

  function wrapLabel(text, maxLength = 18) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    words.forEach((word) => {
      const nextLine = `${line} ${word}`.trim();
      if (nextLine.length > maxLength && line) {
        lines.push(line);
        line = word;
      } else {
        line = nextLine;
      }
    });
    if (line) {
      lines.push(line);
    }
    return lines.slice(0, 3);
  }

  function renderTimeline(points = []) {
    const canvas = document.getElementById("timelineChart");
    if (!canvas) {
      return;
    }
    if (!hasChart()) {
      renderFallbackTimeline(canvas, points);
      return;
    }
    const ctx = canvas.getContext("2d");
    if (timelineChart) {
      timelineChart.destroy();
    }
    timelineChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: points.map((point) => point.label),
        datasets: [
          lineDataset("Military", points.map((point) => point.military), domainColors.military, ctx),
          lineDataset("Cyber", points.map((point) => point.cyber), domainColors.cyber, ctx),
          lineDataset("Economic", points.map((point) => point.economic), domainColors.economic, ctx)
        ]
      },
      plugins: chartDataPlugin(),
      options: chartOptions({
        emptyMessage: "No timeline data yet",
        yTitle: "Threat records",
        xTitle: "Timeline bucket",
        interactionMode: "nearest",
        interactionAxis: "xy",
        interactionIntersect: false
      })
    });
  }

  function renderDomain(counts = {}) {
    const canvas = document.getElementById("domainChart");
    if (!canvas) {
      return;
    }
    if (!hasChart()) {
      renderFallbackDomain(canvas, counts);
      return;
    }
    if (domainChart) {
      domainChart.destroy();
    }
    domainChart = new Chart(canvas.getContext("2d"), {
      type: "doughnut",
      data: {
        labels: ["Military", "Cyber", "Economic"],
        datasets: [{
          data: [counts.military || 0, counts.cyber || 0, counts.economic || 0],
          backgroundColor: [domainColors.military, domainColors.cyber, domainColors.economic],
          borderColor: "rgba(255,255,255,0.16)",
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      plugins: chartDataPlugin(),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        cutout: "62%",
        layout: { padding: 10 },
        plugins: {
          legend: legendOptions("bottom"),
          tooltip: tooltipOptions(),
          warwindEmptyState: { message: "No domain data yet" }
        }
      }
    });
  }

  function renderSeverity(threats = []) {
    const canvas = document.getElementById("severityChart");
    if (!canvas) {
      return;
    }
    if (!hasChart()) {
      renderFallbackSeverity(canvas, threats);
      return;
    }
    const counts = ["CRITICAL", "HIGH", "MEDIUM", "LOW"].map((level) =>
      threats.filter((threat) => threat.severity === level).length
    );
    if (severityChart) {
      severityChart.destroy();
    }
    severityChart = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: ["Critical", "High", "Medium", "Low"],
        datasets: [{
          label: "Live threats",
          data: counts,
          backgroundColor: ["#ff3158", "#ffc45c", "#2676ff", "#58eaa4"],
          borderColor: "rgba(255,255,255,0.16)",
          borderWidth: 1,
          borderRadius: 7,
          maxBarThickness: 54
        }]
      },
      plugins: chartDataPlugin(),
      options: chartOptions({
        emptyMessage: "No severity data yet",
        yTitle: "Threat count",
        xTitle: "Severity",
        suggestedMax: Math.max(4, ...counts) + 1
      })
    });
  }

  function renderMultiFront(rows = []) {
    const canvas = document.getElementById("multiFrontChart");
    if (!canvas) {
      return;
    }
    const visibleRows = rows.length
      ? rows
        .slice()
        .sort((a, b) => safeNumber(b.fronts) - safeNumber(a.fronts) || safeNumber(b.total) - safeNumber(a.total))
        .slice(0, 10)
      : [{
        country: "No multi-front country",
        fronts: 0,
        MILITARY: 0,
        CYBER: 0,
        ECONOMIC: 0
      }];
    if (!hasChart()) {
      drawHorizontalGrouped(canvas, visibleRows, {
        emptyMessage: "No multi-front pressure yet",
        label: (row) => `${row.country} (${row.fronts || 0} fronts)`,
        maxValue: maxDomainValue(visibleRows) + 1
      });
      return;
    }
    if (multiFrontChart) {
      multiFrontChart.destroy();
    }
    multiFrontChart = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: visibleRows.map((row) => wrapLabel(`${row.country} (${row.fronts || 0} fronts)`, 24)),
        datasets: [
          barDataset("Military", visibleRows.map((row) => row.MILITARY), domainColors.military),
          barDataset("Cyber", visibleRows.map((row) => row.CYBER), domainColors.cyber),
          barDataset("Economic", visibleRows.map((row) => row.ECONOMIC), domainColors.economic)
        ]
      },
      plugins: chartDataPlugin(),
      options: chartOptions({
        indexAxis: "y",
        countryAxis: true,
        emptyMessage: "No multi-front pressure yet",
        xTitle: "Threats by domain",
        yTitle: "Countries",
        suggestedMax: maxDomainValue(visibleRows) + 1
      })
    });
  }

  function renderHeavyThreatCountries(rows = []) {
    const canvas = document.getElementById("heavyThreatChart");
    if (!canvas) {
      return;
    }
    const visibleRows = rows.length
      ? rows
        .slice()
        .sort((a, b) => safeNumber(b.total) - safeNumber(a.total) || safeNumber(b.averageRisk) - safeNumber(a.averageRisk))
        .slice(0, 10)
      : [{
        country: "No country above 5",
        MILITARY: 0,
        CYBER: 0,
        ECONOMIC: 0,
        total: 0
      }];
    if (!hasChart()) {
      drawHorizontalStacked(canvas, visibleRows, {
        emptyMessage: "No country has more than 5 threats",
        label: (row) => `${row.country} (${row.total || 0} total)`,
        maxValue: maxTotalValue(visibleRows) + 1
      });
      return;
    }
    if (heavyThreatChart) {
      heavyThreatChart.destroy();
    }
    heavyThreatChart = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: visibleRows.map((row) => wrapLabel(`${row.country} (${row.total || 0} total)`, 24)),
        datasets: [
          stackDataset("Military", visibleRows.map((row) => row.MILITARY), domainColors.military),
          stackDataset("Cyber", visibleRows.map((row) => row.CYBER), domainColors.cyber),
          stackDataset("Economic", visibleRows.map((row) => row.ECONOMIC), domainColors.economic)
        ]
      },
      plugins: chartDataPlugin(),
      options: chartOptions({
        indexAxis: "y",
        stacked: true,
        countryAxis: true,
        emptyMessage: "No country has more than 5 threats",
        xTitle: "Total threats",
        yTitle: "Countries",
        suggestedMax: maxTotalValue(visibleRows) + 1
      })
    });
  }

  function lineDataset(label, data, color, ctx) {
    return {
      label,
      data: data.map(safeNumber),
      borderColor: color,
      backgroundColor: lineGradient(ctx, color),
      pointBackgroundColor: color,
      pointBorderColor: "#ffffff",
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 7,
      pointHitRadius: 12,
      borderWidth: 3,
      tension: 0.24,
      cubicInterpolationMode: "monotone",
      fill: false
    };
  }

  function barDataset(label, data, color) {
    return {
      label,
      data: data.map(safeNumber),
      backgroundColor: color,
      borderColor: "rgba(255,255,255,0.16)",
      borderWidth: 1,
      borderRadius: 6,
      barPercentage: 0.72,
      categoryPercentage: 0.68,
      maxBarThickness: 26,
      minBarLength: 2
    };
  }

  function stackDataset(label, data, color) {
    return {
      ...barDataset(label, data, color),
      categoryPercentage: 0.74,
      maxBarThickness: 30
    };
  }

  function legendOptions(position = "top") {
    return {
      position,
      labels: {
        color: chartMutedColor(),
        usePointStyle: true,
        boxWidth: 9,
        boxHeight: 9,
        padding: 16,
        font: {
          size: 12,
          weight: "700"
        }
      }
    };
  }

  function tooltipOptions() {
    return {
      backgroundColor: "rgba(4, 18, 31, 0.96)",
      borderColor: "rgba(83, 226, 255, 0.42)",
      borderWidth: 1,
      titleColor: "#ffffff",
      bodyColor: "#d9eefc",
      displayColors: true,
      padding: 11,
      callbacks: {
        label(context) {
          const parsed = context.parsed;
          const value = typeof parsed === "number"
            ? parsed
            : Number.isFinite(parsed?.y)
              ? parsed.y
              : parsed?.x;
          const label = context.dataset.label || context.label || "Value";
          return `${label}: ${formatNumber(value)}`;
        }
      }
    };
  }

  function integerTick(value) {
    const numericValue = safeNumber(value);
    return Number.isInteger(numericValue) ? numericValue.toLocaleString() : "";
  }

  function scaleTitle(text) {
    return {
      display: Boolean(text),
      text,
      color: chartMutedColor(),
      font: {
        size: 12,
        weight: "700"
      }
    };
  }

  function chartOptions(settings = {}) {
    const isHorizontal = settings.indexAxis === "y";
    const valueAxis = isHorizontal ? "x" : "y";
    const categoryAxis = isHorizontal ? "y" : "x";
    const gridColor = chartGridColor();
    const mutedColor = chartMutedColor();
    const commonTicks = {
      color: mutedColor,
      font: {
        size: settings.countryAxis ? 11 : 12,
        weight: "600"
      }
    };
    const xTicks = {
      ...commonTicks,
      autoSkip: categoryAxis === "x" ? false : true,
      maxRotation: 0,
      minRotation: 0
    };
    const yTicks = {
      ...commonTicks,
      autoSkip: settings.countryAxis ? false : true
    };

    if (valueAxis === "x") {
      xTicks.precision = 0;
      xTicks.callback = integerTick;
    }
    if (valueAxis === "y") {
      yTicks.precision = 0;
      yTicks.callback = integerTick;
    }

    return {
      responsive: true,
      maintainAspectRatio: false,
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      resizeDelay: 80,
      indexAxis: settings.indexAxis || "x",
      interaction: {
        intersect: settings.interactionIntersect ?? false,
        mode: settings.interactionMode || (isHorizontal ? "nearest" : "index"),
        axis: settings.interactionAxis
      },
      layout: {
        padding: {
          top: 4,
          right: 12,
          bottom: 4,
          left: 4
        }
      },
      plugins: {
        legend: legendOptions(),
        tooltip: tooltipOptions(),
        warwindEmptyState: { message: settings.emptyMessage || "No chart data yet" }
      },
      scales: {
        x: {
          grid: {
            color: valueAxis === "x" ? gridColor : "rgba(255,255,255,0.04)",
            drawBorder: false
          },
          border: { color: "rgba(255,255,255,0.12)" },
          stacked: Boolean(settings.stacked),
          beginAtZero: valueAxis === "x",
          suggestedMax: valueAxis === "x" ? settings.suggestedMax : undefined,
          title: scaleTitle(settings.xTitle),
          ticks: xTicks
        },
        y: {
          grid: {
            color: valueAxis === "y" ? gridColor : "rgba(255,255,255,0.04)",
            drawBorder: false
          },
          border: { color: "rgba(255,255,255,0.12)" },
          beginAtZero: valueAxis === "y",
          stacked: Boolean(settings.stacked),
          suggestedMax: valueAxis === "y" ? settings.suggestedMax : undefined,
          title: scaleTitle(settings.yTitle),
          ticks: yTicks
        }
      }
    };
  }

  return { renderTimeline, renderDomain, renderSeverity, renderMultiFront, renderHeavyThreatCountries };
})();
