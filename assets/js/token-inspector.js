// Live theme token inspector drawer: computes active color tokens, WCAG 2.1
// contrast ratios, and copyable adoption markup for any theme/variant/tint.
(() => {
  const COLOR_TOKENS = [
    "--bg",
    "--surface",
    "--surface-2",
    "--text",
    "--muted",
    "--accent",
    "--on-accent",
    "--accent-2",
    "--border",
    "--success",
    "--warning",
    "--danger",
  ];

  const CONTRAST_PAIRS = [
    { label: "text / bg", fg: "--text", bg: "--bg" },
    { label: "text / surface", fg: "--text", bg: "--surface" },
    { label: "on-accent / accent", fg: "--on-accent", bg: "--accent" },
    { label: "muted / surface-2", fg: "--muted", bg: "--surface-2" },
  ];

  function clamp01(x) {
    return Math.min(1, Math.max(0, x));
  }

  function parseChannel(token) {
    const t = String(token || "").trim();
    if (!t) return NaN;
    if (t.endsWith("%")) return Math.round((parseFloat(t) / 100) * 255);
    return Math.round(parseFloat(t));
  }

  function parseAlpha(token) {
    if (token == null || token === "") return 1;
    const t = String(token).trim();
    const val = t.endsWith("%") ? parseFloat(t) / 100 : parseFloat(t);
    return Number.isFinite(val) ? clamp01(val) : 1;
  }

  function parseAngleDeg(token) {
    const t = String(token || "").trim().toLowerCase();
    const num = parseFloat(t);
    if (!Number.isFinite(num)) return NaN;
    if (t.endsWith("grad")) return num * 0.9;
    if (t.endsWith("rad")) return (num * 180) / Math.PI;
    if (t.endsWith("turn")) return num * 360;
    return num;
  }

  function hslToRgb(hDeg, sPct, lPct, a = 1) {
    const h = (((hDeg % 360) + 360) % 360) / 360;
    const s = clamp01(sPct);
    const l = clamp01(lPct);
    if (s === 0) {
      const v = Math.round(l * 255);
      return { r: v, g: v, b: v, a };
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (t) => {
      let x = t;
      if (x < 0) x += 1;
      if (x > 1) x -= 1;
      if (x < 1 / 6) return p + (q - p) * 6 * x;
      if (x < 1 / 2) return q;
      if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
      return p;
    };
    return {
      r: Math.round(hue2rgb(h + 1 / 3) * 255),
      g: Math.round(hue2rgb(h) * 255),
      b: Math.round(hue2rgb(h - 1 / 3) * 255),
      a,
    };
  }

  function linearToSrgbByte(c) {
    const v = clamp01(c);
    const srgb = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
    return Math.round(clamp01(srgb) * 255);
  }

  function oklabToRgb(L, a, b, alpha = 1) {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;
    const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
    return {
      r: linearToSrgbByte(rLin),
      g: linearToSrgbByte(gLin),
      b: linearToSrgbByte(bLin),
      a: alpha,
    };
  }

  function splitFnArgs(inner) {
    const slash = inner.split("/");
    const left = slash[0].trim();
    const parts = left.includes(",") ? left.split(",").map((p) => p.trim()) : left.split(/\s+/);
    let alpha = 1;
    if (slash[1] != null) alpha = parseAlpha(slash[1]);
    else if (left.includes(",") && parts.length >= 4) alpha = parseAlpha(parts[3]);
    return { parts, alpha };
  }

  function parseColor(str) {
    const s = String(str || "").trim();
    if (!s || s === "transparent" || s === "none" || s === "inherit") return null;

    if (s.startsWith("#")) {
      const hex = s.slice(1);
      if (hex.length === 3 || hex.length === 4) {
        const r = parseInt(hex[0] + hex[0], 16);
        const g = parseInt(hex[1] + hex[1], 16);
        const b = parseInt(hex[2] + hex[2], 16);
        const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
        return [r, g, b].every(Number.isFinite) ? { r, g, b, a } : null;
      }
      if (hex.length === 6 || hex.length === 8) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
        return [r, g, b].every(Number.isFinite) ? { r, g, b, a } : null;
      }
      return null;
    }

    const rgbMatch = s.match(/^rgba?\((.+)\)$/i);
    if (rgbMatch) {
      const { parts, alpha } = splitFnArgs(rgbMatch[1]);
      if (parts.length < 3) return null;
      const r = Math.min(255, Math.max(0, parseChannel(parts[0])));
      const g = Math.min(255, Math.max(0, parseChannel(parts[1])));
      const b = Math.min(255, Math.max(0, parseChannel(parts[2])));
      return [r, g, b].every(Number.isFinite) ? { r, g, b, a: alpha } : null;
    }

    const hslMatch = s.match(/^hsla?\((.+)\)$/i);
    if (hslMatch) {
      const { parts, alpha } = splitFnArgs(hslMatch[1]);
      if (parts.length < 3) return null;
      const h = parseAngleDeg(parts[0]);
      const sat = parseFloat(parts[1]) / 100;
      const lit = parseFloat(parts[2]) / 100;
      return [h, sat, lit].every(Number.isFinite) ? hslToRgb(h, sat, lit, alpha) : null;
    }

    const oklabMatch = s.match(/^oklab\((.+)\)$/i);
    if (oklabMatch) {
      const { parts, alpha } = splitFnArgs(oklabMatch[1]);
      if (parts.length < 3) return null;
      const L = parts[0].endsWith("%") ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
      const a = parts[1].endsWith("%") ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1]);
      const b = parts[2].endsWith("%") ? (parseFloat(parts[2]) / 100) * 0.4 : parseFloat(parts[2]);
      return [L, a, b].every(Number.isFinite) ? oklabToRgb(L, a, b, alpha) : null;
    }

    const oklchMatch = s.match(/^oklch\((.+)\)$/i);
    if (oklchMatch) {
      const { parts, alpha } = splitFnArgs(oklchMatch[1]);
      if (parts.length < 3) return null;
      const L = parts[0].endsWith("%") ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
      const C = parts[1].endsWith("%") ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1]);
      const hDeg = parseAngleDeg(parts[2]);
      if (![L, C, hDeg].every(Number.isFinite)) return null;
      const rad = (hDeg * Math.PI) / 180;
      return oklabToRgb(L, C * Math.cos(rad), C * Math.sin(rad), alpha);
    }

    const srgbMatch = s.match(/^color\(\s*srgb(?:-linear)?\s+(.+)\)$/i);
    if (srgbMatch) {
      const isLin = /^color\(\s*srgb-linear/i.test(s);
      const { parts, alpha } = splitFnArgs(srgbMatch[1]);
      if (parts.length < 3) return null;
      const comps = parts.slice(0, 3).map((p) => (p.endsWith("%") ? parseFloat(p) / 100 : parseFloat(p)));
      if (!comps.every(Number.isFinite)) return null;
      const toByte = isLin ? linearToSrgbByte : (c) => Math.round(clamp01(c) * 255);
      return { r: toByte(comps[0]), g: toByte(comps[1]), b: toByte(comps[2]), a: alpha };
    }

    return null;
  }

  function toHex(c) {
    if (!c) return "";
    const hex2 = (n) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, "0");
    if (c.a != null && c.a < 0.999) {
      return `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${Number(c.a.toFixed(2))})`;
    }
    return `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
  }

  function compositeOver(fg, bg) {
    if (!fg) return bg;
    if (!bg || fg.a >= 0.999) return fg;
    const a = fg.a;
    return {
      r: fg.r * a + bg.r * (1 - a),
      g: fg.g * a + bg.g * (1 - a),
      b: fg.b * a + bg.b * (1 - a),
      a: 1,
    };
  }

  function relativeLuminance(c) {
    const lin = (v) => {
      const s = clamp01(v / 255);
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  }

  function contrastRatio(fg, bg) {
    if (!fg || !bg) return null;
    const effFg = compositeOver(fg, bg);
    const l1 = relativeLuminance(effFg);
    const l2 = relativeLuminance(bg);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function contrastGrade(ratio) {
    if (ratio == null) return { label: "—", cls: "" };
    if (ratio >= 7) return { label: "AAA", cls: "badge-success" };
    if (ratio >= 4.5) return { label: "AA", cls: "badge-success" };
    if (ratio >= 3) return { label: "AA Large", cls: "badge-warning" };
    return { label: "Low", cls: "badge-danger" };
  }

  function resolveToken(name, probeEl) {
    if (typeof document === "undefined" || typeof getComputedStyle !== "function") {
      return { raw: "", parsed: null, hex: "" };
    }
    const html = document.documentElement;
    const raw = getComputedStyle(html).getPropertyValue(name).trim() || (probeEl ? getComputedStyle(probeEl).getPropertyValue(name).trim() : "");
    let parsed = parseColor(raw);

    if (raw && !parsed && probeEl) {
      if (typeof CSS === "undefined" || typeof CSS.supports !== "function" || CSS.supports("color", raw)) {
        probeEl.style.color = "";
        probeEl.style.color = `var(${name})`;
        const computed = getComputedStyle(probeEl).color;
        parsed = parseColor(computed);
      }
    }

    return {
      raw: raw || (parsed ? toHex(parsed) : "—"),
      parsed,
      hex: parsed ? toHex(parsed) : (raw || "—"),
    };
  }

  function copyValue(text, btn, defaultLabel, announceEl) {
    if (!text) return;
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      if (announceEl) announceEl.textContent = "Clipboard unavailable";
      return;
    }
    Promise.resolve(navigator.clipboard.writeText(text)).then(() => {
      if (announceEl) announceEl.textContent = `Copied ${text}`;
      if (!btn) return;
      if (!btn.dataset.copyOrig) btn.dataset.copyOrig = defaultLabel || btn.textContent;
      btn.classList.add("is-copied");
      const lbl = btn.querySelector?.("[data-ti-val]") || btn;
      lbl.textContent = "Copied";
      clearTimeout(btn._tiTimer);
      btn._tiTimer = setTimeout(() => {
        btn.classList.remove("is-copied");
        lbl.textContent = btn.dataset.copyOrig;
      }, 1200);
    }).catch(() => {});
  }

  function ensureShell(drawer) {
    if (!drawer) return;
    if (!drawer.querySelector("[data-ti-swatches]") && typeof document.createElement === "function") {
      drawer.textContent = "";
      const root = document.createElement("div");
      root.className = "stack stack-s";
      root.setAttribute("data-ti-root", "");

      const hdr = document.createElement("div");
      hdr.className = "modal-header";
      const h2 = document.createElement("h2");
      h2.textContent = "Token Inspector";
      const closeBtn = document.createElement("button");
      closeBtn.className = "btn-close";
      closeBtn.type = "button";
      if (drawer.id) closeBtn.setAttribute("popovertarget", drawer.id);
      closeBtn.setAttribute("popovertargetaction", "hide");
      closeBtn.setAttribute("aria-label", "Close token inspector");
      hdr.append(h2, closeBtn);

      const meta = document.createElement("p");
      meta.className = "text-muted";
      meta.setAttribute("data-ti-meta", "");
      meta.style.cssText = "margin:0;font-size:0.84rem;";

      const contrastWrap = document.createElement("div");
      contrastWrap.className = "stack stack-xs";
      const cLbl = document.createElement("span");
      cLbl.className = "label";
      cLbl.textContent = "WCAG 2.1 Contrast";
      const cBox = document.createElement("div");
      cBox.className = "stack stack-2xs";
      cBox.setAttribute("data-ti-contrast", "");
      contrastWrap.append(cLbl, cBox);

      const swatchWrap = document.createElement("div");
      swatchWrap.className = "stack stack-xs";
      const sLbl = document.createElement("span");
      sLbl.className = "label";
      sLbl.textContent = "Computed Swatches (click to copy)";
      const sBox = document.createElement("div");
      sBox.className = "prop-panel";
      sBox.setAttribute("data-ti-swatches", "");
      swatchWrap.append(sLbl, sBox);

      const adoptWrap = document.createElement("div");
      adoptWrap.className = "stack stack-xs";
      const aLbl = document.createElement("label");
      aLbl.className = "label";
      aLbl.setAttribute("for", "ti-snippet-input");
      aLbl.textContent = "Adopt Theme";
      const copyGrp = document.createElement("div");
      copyGrp.className = "input-group copy-field";
      const inp = document.createElement("input");
      inp.className = "input input-sm mono";
      inp.id = "ti-snippet-input";
      inp.readOnly = true;
      inp.setAttribute("data-ti-snippet", "");
      const copyBtn = document.createElement("button");
      copyBtn.className = "btn btn-sm";
      copyBtn.type = "button";
      copyBtn.setAttribute("data-ti-copy", "");
      copyBtn.textContent = "Copy";
      copyGrp.append(inp, copyBtn);
      adoptWrap.append(aLbl, copyGrp);

      const live = document.createElement("span");
      live.className = "visually-hidden";
      live.setAttribute("data-ti-announce", "");
      live.setAttribute("aria-live", "polite");

      root.append(hdr, meta, contrastWrap, swatchWrap, adoptWrap, live);
      drawer.appendChild(root);
    }
    if (drawer.dataset.tiBound) return;
    drawer.dataset.tiBound = "1";

    drawer.addEventListener("click", (e) => {
      const announceEl = drawer.querySelector("[data-ti-announce]");
      const copyBtn = e.target?.closest?.("[data-ti-copy]");
      if (copyBtn) {
        const inp = drawer.querySelector("[data-ti-snippet]");
        if (inp) copyValue(inp.value, copyBtn, "Copy", announceEl);
        return;
      }
      const swatchBtn = e.target?.closest?.("button[data-ti-token-value]");
      if (swatchBtn) {
        copyValue(swatchBtn.dataset.tiTokenValue, swatchBtn, swatchBtn.dataset.tiTokenDisplay, announceEl);
      }
    });
  }

  function refresh(targetDrawer) {
    if (typeof document === "undefined") return null;
    const drawer = targetDrawer || document.getElementById("token-inspector");
    if (!drawer) return null;
    ensureShell(drawer);

    const ds = document.documentElement?.dataset || {};
    const slug = ds.theme || "default";
    const variant = ds.variant ? ` (${ds.variant})` : "";
    const metaEl = drawer.querySelector("[data-ti-meta]");
    if (metaEl) {
      const scheme = ds.scheme ? ` · ${ds.scheme}` : "";
      metaEl.textContent = `Theme: ${slug}${variant}${scheme}`;
    }

    let probeEl = null;
    if (typeof document.createElement === "function") {
      const host = document.body || document.documentElement;
      if (host && host.appendChild) {
        probeEl = document.createElement("span");
        probeEl.setAttribute("data-ti-probe", "");
        probeEl.setAttribute("aria-hidden", "true");
        probeEl.style.cssText = "position:absolute;inline-size:0;block-size:0;overflow:hidden;pointer-events:none;visibility:hidden";
        host.appendChild(probeEl);
      }
    }

    const resolved = {};
    try {
      COLOR_TOKENS.forEach((name) => {
        resolved[name] = resolveToken(name, probeEl);
      });
    } finally {
      probeEl?.remove?.();
    }

    const activeSwatchToken =
      document.activeElement &&
      drawer.contains?.(document.activeElement) &&
      document.activeElement.dataset?.tiTokenName
        ? document.activeElement.dataset.tiTokenName
        : null;
    const rootBg = resolved["--bg"]?.parsed || null;

    const contrastBox = drawer.querySelector("[data-ti-contrast]");
    if (contrastBox) {
      contrastBox.textContent = "";
      CONTRAST_PAIRS.forEach((pair) => {
        const fg = resolved[pair.fg]?.parsed;
        let bg = resolved[pair.bg]?.parsed;
        if (bg && rootBg && bg.a != null && bg.a < 0.999) {
          bg = compositeOver(bg, rootBg);
        }
        const ratio = contrastRatio(fg, bg);
        const grade = contrastGrade(ratio);
        const row = document.createElement("div");
        row.className = "toolbar is-plain";
        const nameSpan = document.createElement("span");
        nameSpan.className = "mono";
        nameSpan.style.fontSize = "0.82rem";
        nameSpan.textContent = pair.label;
        const badge = document.createElement("span");
        badge.className = `badge push ${grade.cls}`.trim();
        badge.textContent = ratio != null ? `${ratio.toFixed(2)}:1 ${grade.label}` : "n/a";
        row.append(nameSpan, badge);
        contrastBox.appendChild(row);
      });
    }

    const swatchBox = drawer.querySelector("[data-ti-swatches]");
    if (swatchBox) {
      swatchBox.textContent = "";
      COLOR_TOKENS.forEach((name) => {
        const info = resolved[name];
        const row = document.createElement("div");
        row.className = "prop-row";

        const lbl = document.createElement("span");
        lbl.className = "prop-label mono";
        lbl.textContent = name;

        const val = document.createElement("div");
        val.className = "prop-value";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-sm btn-ghost";
        btn.dataset.tiTokenName = name;
        btn.dataset.tiTokenValue = info.hex || info.raw;
        btn.dataset.tiTokenDisplay = info.hex || info.raw;
        btn.setAttribute("aria-label", `Copy ${name} (${info.hex || info.raw})`);

        const dot = document.createElement("span");
        dot.className = "color-dot";
        dot.setAttribute("aria-hidden", "true");
        dot.style.cssText = `--swatch: var(${name})`;

        const txt = document.createElement("span");
        txt.className = "mono";
        txt.setAttribute("data-ti-val", "");
        txt.textContent = info.hex || info.raw || "—";

        btn.append(dot, txt);
        val.appendChild(btn);
        row.append(lbl, val);
        swatchBox.appendChild(row);
      });
      if (activeSwatchToken) {
        const focusedBtn = Array.from(swatchBox.querySelectorAll?.("button[data-ti-token-name]") || [])
          .find((b) => b.dataset?.tiTokenName === activeSwatchToken);
        focusedBtn?.focus?.();
      }
    }

    const snippetInput = drawer.querySelector("[data-ti-snippet]");
    if (snippetInput) {
      const vAttr = ds.variant ? ` data-variant="${ds.variant}"` : "";
      snippetInput.value = `<link rel="stylesheet" href="dist/${slug}.css"> <!-- <html data-theme="${slug}"${vAttr}> -->`;
    }

    return resolved;
  }

  function init() {
    if (typeof document === "undefined") return;
    if (document.body?.classList?.contains?.("qa-embed")) return;
    const drawer = document.getElementById("token-inspector");
    if (!drawer) return;

    let rafPending = false;
    const scheduleRefresh = () => {
      if (typeof drawer.matches === "function" && !drawer.matches(":popover-open") && !drawer.hasAttribute?.("open")) return;
      if (rafPending) return;
      rafPending = true;
      const run = () => {
        rafPending = false;
        refresh(drawer);
      };
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(run);
      else if (typeof setTimeout === "function") setTimeout(run, 0);
      else run();
    };

    let returnFocusEl = null;
    refresh(drawer);
    drawer.addEventListener("beforetoggle", (e) => {
      if (e.newState === "open") {
        let ae = document.activeElement;
        if (ae && ae.closest?.("#tray-quick")) {
          ae = document.querySelector?.('[popovertarget="tray-quick"]') || ae;
        }
        returnFocusEl = ae || null;
      }
    });
    drawer.addEventListener("toggle", (e) => {
      if (e.newState === "open") {
        refresh(drawer);
        const target = drawer.querySelector(".btn-close") || drawer;
        target.focus?.();
      } else if (e.newState === "closed") {
        const ret = returnFocusEl;
        returnFocusEl = null;
        ret?.focus?.();
      }
    });
    const themeLink = document.getElementById("theme-link");
    themeLink?.addEventListener?.("load", scheduleRefresh);
    themeLink?.addEventListener?.("error", scheduleRefresh);
    document.addEventListener("themechange", scheduleRefresh);
    document.addEventListener("ftl:tint-change", scheduleRefresh);
    document.addEventListener("ftl:prefs-change", scheduleRefresh);

    if (typeof MutationObserver === "function" && document.documentElement) {
      const mo = new MutationObserver(() => scheduleRefresh());
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme", "data-variant", "data-scheme"],
      });
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }

  const api = {
    COLOR_TOKENS,
    parseColor,
    toHex,
    compositeOver,
    relativeLuminance,
    contrastRatio,
    contrastGrade,
    resolveToken,
    refresh,
  };
  if (typeof window !== "undefined") window.ftlTokenInspector = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
