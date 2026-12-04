const WarWindUtils = (() => {
  function qs(id) {
    return document.getElementById(id);
  }

  function qsa(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function humanize(key) {
    return String(key || "")
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (letter) => letter.toUpperCase());
  }

  function formatThreatValue(key, value) {
    if (key === "confidence") {
      return `${Math.round(Number(value) * 100)}%`;
    }
    if (["riskScore", "inflationDelta", "currencyPressure", "supplyChainStress", "dataSensitivity"].includes(key)) {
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

  function setButtonText(button, label) {
    if (!button) {
      return;
    }
    const icon = button.querySelector("svg, i");
    button.textContent = "";
    if (icon) {
      button.appendChild(icon);
    }
    button.append(document.createTextNode(label));
  }

  async function withBusyButton(button, busyLabel, task) {
    if (!button) {
      return task();
    }
    const previousText = button.textContent.trim();
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    if (busyLabel) {
      setButtonText(button, busyLabel);
    }
    try {
      return await task();
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
      if (busyLabel && previousText) {
        setButtonText(button, previousText);
      }
    }
  }

  let toastTimer = null;
  function toast(message) {
    const node = qs("toast");
    if (!node) {
      return;
    }
    node.textContent = message;
    node.classList.add("show");
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => node.classList.remove("show"), 3000);
  }

  function audioPulse(soundEnabled, type = "info") {
    if (!soundEnabled) {
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        return;
      }
      const context = new AudioCtx();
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

  return {
    qs,
    qsa,
    escapeHtml,
    humanize,
    formatThreatValue,
    setButtonText,
    withBusyButton,
    toast,
    audioPulse
  };
})();
