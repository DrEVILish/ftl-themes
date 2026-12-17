// Desktop OS application launcher, multi-window iframe manager, Start menu
// search, Explorer App Center, Display Properties, Calculator, Notepad, and
// live Task Manager synchronization for desktop.html.
(() => {
  const APPS = [
    // Apps
    { id: "desktop", href: "desktop.html", title: "Workspace Desktop", category: "Apps", icon: "device-desktop", w: 920, h: 600, desc: "Interactive multi-OS workspace shell" },
    { id: "gallery", href: "gallery.html", title: "Theme Gallery", category: "Apps", icon: "layout", w: 920, h: 600, desc: "Browse all 87 themes and variants" },
    { id: "dashboard", href: "dashboard.html", title: "Analytics Dashboard", category: "Apps", icon: "activity", w: 900, h: 580, desc: "Live metrics, charts, and scenarios" },
    { id: "ticketsystem", href: "ticketsystem.html", title: "Support Desk", category: "Apps", icon: "mailbox", w: 900, h: 580, desc: "Helpdesk queue and ticket inspector" },
    { id: "livechat", href: "livechat.html", title: "Team Chat", category: "Apps", icon: "message", w: 860, h: 560, desc: "Channels, threads, and reactions" },
    { id: "powerstation", href: "powerstation.html", title: "Power Station", category: "Apps", icon: "battery-charging", w: 900, h: 580, desc: "Grid telemetry and load control" },
    { id: "mission-control", href: "mission-control.html", title: "Mission Control", category: "Apps", icon: "compass", w: 920, h: 580, desc: "Orbital flight director console" },
    { id: "smart-home", href: "smart-home.html", title: "Smart Home", category: "Apps", icon: "home", w: 860, h: 560, desc: "Room climate, lighting, and security" },
    { id: "trading", href: "trading.html", title: "Trading Terminal", category: "Apps", icon: "trending-up", w: 920, h: 580, desc: "Order book, blotter, and charts" },
    { id: "inventory", href: "inventory.html", title: "Inventory & Assets", category: "Apps", icon: "archive", w: 900, h: 560, desc: "Stock ledger and warehouse tracking" },
    { id: "fleet", href: "fleet.html", title: "Fleet Dispatch", category: "Apps", icon: "map", w: 900, h: 580, desc: "Route board and vehicle status" },
    { id: "planner", href: "planner.html", title: "Planner", category: "Apps", icon: "calendar", w: 920, h: 580, desc: "Kanban board and schedule" },
    { id: "hud", href: "hud.html", title: "Game HUD", category: "Apps", icon: "device-gamepad", w: 900, h: 560, desc: "Mini-map, inventory, and gauges" },
    { id: "signage", href: "signage.html", title: "Event Displays", category: "Apps", icon: "device-desktop", w: 900, h: 560, desc: "Schedule boards and countdown walls" },
    { id: "marketing", href: "marketing.html", title: "Internet Browser", category: "Apps", icon: "globe", w: 900, h: 580, desc: "Product storefront and hero showcase" },
    { id: "inbox", href: "inbox.html", title: "Inbox Mail", category: "Apps", icon: "mail", w: 880, h: 560, desc: "Messages, triage, and quick reply" },
    { id: "settings", href: "settings.html", title: "System Settings", category: "Apps", icon: "settings", w: 860, h: 560, desc: "Profile, security, display, and PWA" },
    { id: "theme-feedback", href: "theme-feedback.html", title: "Theme Feedback", category: "Apps", icon: "star", w: 780, h: 540, desc: "Compare themes and collect notes" },

    // Audio & Media
    { id: "soundmixer", href: "soundmixer.html", title: "Sound Mixer", category: "Audio & Media", icon: "volume", w: 940, h: 600, desc: "Channel strips, EQ, and meters" },
    { id: "proseries", href: "proseries.html", title: "ProSeries Console", category: "Audio & Media", icon: "activity", w: 960, h: 620, desc: "21-unit live rack and PEQ console" },
    { id: "player", href: "player.html", title: "Media Player", category: "Audio & Media", icon: "music", w: 880, h: 560, desc: "Track queue, artwork, and scrubber" },
    { id: "winamp", href: "winamp.html", title: "Winamp Classic", category: "Audio & Media", icon: "music", w: 460, h: 660, desc: "2.x audio deck, 10-band EQ, and playlist" },
    { id: "audio-components", href: "audio-components.html", title: "Audio Components", category: "Audio & Media", icon: "headphones", w: 900, h: 580, desc: "Knobs, faders, and waveforms" },
    { id: "audio-blocks", href: "audio-blocks.html", title: "Audio Blocks", category: "Audio & Media", icon: "grid", w: 900, h: 580, desc: "Drum pads, transport, and arrangement" },
    { id: "metering", href: "metering.html", title: "Metering & EQ", category: "Audio & Media", icon: "bar-chart", w: 880, h: 560, desc: "LUFS, phase correlation, and spectrum" },
    { id: "media-decks", href: "media-decks.html", title: "Media Decks", category: "Audio & Media", icon: "disc", w: 880, h: 560, desc: "Dual transport decks and cue pads" },

    // Vehicles
    { id: "cockpit-car", href: "cockpit-car.html", title: "Car Cockpit", category: "Vehicles", icon: "car", w: 920, h: 580, desc: "Speedometer, climate, and nav" },
    { id: "cockpit-plane", href: "cockpit-plane.html", title: "Airliner Flight Deck", category: "Vehicles", icon: "plane", w: 940, h: 590, desc: "PFD, autopilot, and ECAM" },
    { id: "cockpit-jet", href: "cockpit-jet.html", title: "Fighter Jet HUD", category: "Vehicles", icon: "compass", w: 920, h: 580, desc: "Attitude ladder and avionics" },
    { id: "cockpit-boat", href: "cockpit-boat.html", title: "Marine Helm", category: "Vehicles", icon: "compass", w: 900, h: 570, desc: "Sonar depth, wind, and rudder" },
    { id: "cockpit-submarine", href: "cockpit-submarine.html", title: "Submarine Control", category: "Vehicles", icon: "compass", w: 920, h: 580, desc: "Ballast trim, sonar, and dive depth" },
    { id: "cockpit-spaceship", href: "cockpit-spaceship.html", title: "Starship Bridge", category: "Vehicles", icon: "rocket", w: 940, h: 590, desc: "Orbital telemetry and reactor bus" },

    // Templates
    { id: "auth", href: "auth.html", title: "Sign In", category: "Templates", icon: "lock", w: 720, h: 520, desc: "Authentication, SSO, and OTP" },
    { id: "master-detail", href: "master-detail.html", title: "Master–Detail", category: "Templates", icon: "columns", w: 880, h: 560, desc: "Split list and detail inspector" },
    { id: "onboarding", href: "onboarding.html", title: "Onboarding", category: "Templates", icon: "check", w: 800, h: 540, desc: "Multi-step setup wizard" },
    { id: "pricing", href: "pricing.html", title: "Pricing Plans", category: "Templates", icon: "credit-card", w: 860, h: 560, desc: "Tier comparison and billing toggle" },
    { id: "404", href: "404.html", title: "Not Found (404)", category: "Templates", icon: "warning", w: 720, h: 480, desc: "Recovery states and search" },

    // Components
    { id: "components", href: "components.html", title: "Core Components", category: "Components", icon: "grid", w: 940, h: 600, desc: "Full themed component catalog" },
    { id: "components-tables", href: "components-tables.html", title: "Tables & Data", category: "Components", icon: "table", w: 900, h: 580, desc: "Sortable, striped, and stacked tables" },
    { id: "components-instruments", href: "components-instruments.html", title: "Instruments", category: "Components", icon: "activity", w: 900, h: 580, desc: "Dials, gauges, and telemetry" },
    { id: "components-forms", href: "components-forms.html", title: "Buttons & Forms", category: "Components", icon: "edit", w: 880, h: 560, desc: "Inputs, switches, and validation" },
    { id: "components-navigation", href: "components-navigation.html", title: "Navigation", category: "Components", icon: "menu", w: 880, h: 560, desc: "Tabs, menus, and breadcrumbs" },
    { id: "navigation-patterns", href: "navigation-patterns.html", title: "Navigation Patterns", category: "Components", icon: "layers", w: 900, h: 580, desc: "Responsive rails and shells" },
    { id: "components-surfaces", href: "components-surfaces.html", title: "Surfaces & Modals", category: "Components", icon: "frame", w: 880, h: 560, desc: "Cards, dialogs, and popovers" },
    { id: "components-experience", href: "components-experience.html", title: "Display Settings", category: "Components", icon: "palette", w: 880, h: 560, desc: "Accessibility prefs and splashes" },
    { id: "components-social", href: "components-social.html", title: "Collaboration", category: "Components", icon: "user", w: 880, h: 560, desc: "Avatars, timelines, and threads" },
    { id: "components-prose", href: "components-prose.html", title: "Prose & Code", category: "Components", icon: "file-code", w: 880, h: 560, desc: "Typography, code blocks, and quotes" },
    { id: "components-sections", href: "components-sections.html", title: "Page Sections", category: "Components", icon: "layout", w: 900, h: 580, desc: "Heroes, features, and stats" },
    { id: "components-shop", href: "components-shop.html", title: "Commerce & Shop", category: "Components", icon: "shopping-cart", w: 900, h: 580, desc: "Product grids, cart, and badges" },
    { id: "nesting", href: "nesting.html", title: "Container Nesting", category: "Components", icon: "layers", w: 900, h: 580, desc: "Surface elevation hierarchy" },
  ];

  const byKey = new Map();
  APPS.forEach((a) => {
    byKey.set(a.id, a);
    byKey.set(a.href, a);
  });

  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const stage = document.querySelector?.(".desktop-screen");
  const taskbarList = document.querySelector?.(".taskbar-tasks");
  if (!stage || !taskbarList) {
    window.osDesktopApps = { APPS, open: () => null };
    return;
  }

  let seq = 0;
  let cascade = 0;

  function canonicalHref(raw) {
    if (!raw) return "";
    const clean = String(raw).split("#")[0];
    const parts = clean.split("?");
    const file = parts[0].split("/").pop();
    return file || "";
  }

  function findApp(hrefOrId) {
    const raw = String(hrefOrId || "");
    if (byKey.has(raw)) return byKey.get(raw);
    const base = canonicalHref(raw);
    if (byKey.has(base)) return byKey.get(base);
    if (base && /\.html$/i.test(base)) {
      return {
        id: base.replace(/\.html$/i, ""),
        href: base,
        title: base.replace(/\.html$/i, "").replace(/-/g, " "),
        category: "Apps",
        icon: "file",
        w: 880,
        h: 560,
        desc: base,
      };
    }
    return null;
  }

  function currentThemeQuery() {
    const ds = document.documentElement?.dataset || {};
    const t = ds.theme || "windows95";
    const v = ds.variant || "";
    return `theme=${encodeURIComponent(t)}` + (v ? `&variant=${encodeURIComponent(v)}` : "");
  }

  function cssEsc(val) {
    if (typeof CSS !== "undefined" && typeof CSS.escape === "function") return CSS.escape(String(val));
    return String(val).replace(/["\\\]\[]/g, "\\$&");
  }

  function buildAppIframeSrc(hrefOrId, appHref, winId) {
    const raw = String(hrefOrId || "");
    const hashIdx = raw.indexOf("#");
    const beforeHash = hashIdx >= 0 ? raw.slice(0, hashIdx) : raw;
    const hash = hashIdx >= 0 ? raw.slice(hashIdx) : "";
    const qIdx = beforeHash.indexOf("?");
    const existing = qIdx >= 0 ? beforeHash.slice(qIdx + 1) : "";
    const ds = document.documentElement?.dataset || {};
    const theme = ds.theme || "windows95";
    const variant = ds.variant || "";
    if (typeof URLSearchParams === "function") {
      const qs = new URLSearchParams(existing);
      qs.set("embed", "1");
      qs.set("theme", theme);
      if (variant) qs.set("variant", variant);
      else qs.delete("variant");
      qs.set("win", winId);
      return `${appHref}?${qs.toString()}${hash}`;
    }
    const filtered = existing
      ? existing.split("&").filter((p) => p && !/^(theme|variant|embed|win)=/i.test(p)).join("&")
      : "";
    return `${appHref}?${filtered ? filtered + "&" : ""}embed=1&${currentThemeQuery()}&win=${encodeURIComponent(winId)}${hash}`;
  }

  function makeSvgIcon(iconName) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `assets/icons/icons.svg#icon-${iconName || "file"}`);
    svg.appendChild(use);
    return svg;
  }

  function hideStartMenu() {
    ["start-menu", "desk-context-menu", "os-ctx-menu", "tray-notifs", "tray-quick", "desk-switcher"].forEach((id) => {
      try { document.getElementById(id)?.hidePopover?.(); } catch (_) {}
    });
    window.osContextMenu?.close?.(false);
  }

  function showItemProperties(info = {}) {
    if (typeof document.createElement !== "function" || !document.body) return null;
    let dlg = document.getElementById("os-props-dialog");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "os-props-dialog";
      dlg.className = "modal";
      dlg.style.maxInlineSize = "24rem";
      dlg.style.inlineSize = "min(24rem, calc(100vw - 2rem))";
      dlg.style.padding = "0";
      dlg.setAttribute("aria-labelledby", "os-props-title");
      const hdr = document.createElement("div");
      hdr.className = "modal-header";
      const svg = makeSvgIcon("file");
      svg.id = "os-props-icon";
      const title = document.createElement("span");
      title.className = "window-title";
      title.id = "os-props-title";
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "btn-close";
      closeBtn.setAttribute("aria-label", "Close");
      closeBtn.addEventListener("click", () => dlg.close?.());
      hdr.append(svg, title, closeBtn);

      const body = document.createElement("div");
      body.className = "window-body stack";
      const dl = document.createElement("dl");
      dl.className = "tm-kv";
      dl.id = "os-props-dl";
      body.appendChild(dl);

      const footer = document.createElement("div");
      footer.className = "modal-footer";
      footer.style.display = "flex";
      footer.style.justifyContent = "flex-end";
      footer.style.padding = "0 0.75rem 0.75rem";
      const okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = "btn btn-sm btn-primary";
      okBtn.textContent = "OK";
      okBtn.addEventListener("click", () => dlg.close?.());
      footer.appendChild(okBtn);

      dlg.append(hdr, body, footer);
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close?.();
      });
      document.body.appendChild(dlg);
    }
    const useEl = dlg.querySelector("#os-props-icon use");
    if (useEl) useEl.setAttribute("href", info.iconHref || "assets/icons/icons.svg#icon-file");
    const titleEl = dlg.querySelector("#os-props-title");
    if (titleEl) titleEl.textContent = `${info.label || "Shortcut"} Properties`;
    const dl = dlg.querySelector("#os-props-dl");
    if (dl) {
      dl.textContent = "";
      const ds = document.documentElement?.dataset || {};
      const rows = [
        ["Name", info.label || "Shortcut"],
        ["Type", info.type || "Program Shortcut"],
        ["Target", info.target || "Desktop Shell"],
        ["Theme", `${ds.theme || "default"}${ds.variant ? ` (${ds.variant})` : ""}`],
      ];
      rows.forEach(([k, v]) => {
        const dt = document.createElement("dt");
        dt.textContent = k;
        const dd = document.createElement("dd");
        dd.textContent = v;
        dl.append(dt, dd);
      });
    }
    window.applyIconTheme?.(document.documentElement?.dataset?.theme || "windows95");
    try {
      if (typeof dlg.showModal === "function" && !dlg.open) dlg.showModal();
      else dlg.setAttribute("open", "");
    } catch (_) {
      dlg.setAttribute("open", "");
    }
    return dlg;
  }

  function resolveBuiltInAlias(visId) {
    if (document.getElementById(visId)) return visId;
    const aliases = {
      "open-terminal": "open-cmd",
      "open-cmd": "open-terminal",
      "open-taskman": "open-taskmgr",
      "open-taskmgr": "open-taskman",
      "open-browser": "open-ie",
      "open-ie": "open-browser",
    };
    const alt = aliases[visId];
    return alt && document.getElementById(alt) ? alt : visId;
  }

  function fitBuiltInWindow(win) {
    if (!win || !window.ftlWindows?.fitToContent || typeof getComputedStyle !== "function") return;
    if (win.querySelector("iframe.app-window-frame")) return;
    if (win.dataset?.winMoved === "1") return;
    if (win.querySelector(".explorer, .notepad, .theme-browser, .terminal, .thread, [data-os-browser]")) return;
    const body = win.querySelector(":scope > .modal > .window-body");
    if (!body) return;
    const bounds = window.ftlWindows.stageBounds?.(win);
    if (!bounds || !bounds.height) return;
    const maxW = Math.max(300, Math.floor(bounds.width - 16));
    const maxH = Math.max(220, Math.floor(bounds.height - 16));
    let extraH = Math.max(0, Math.ceil((body.scrollHeight || 0) - (body.clientHeight || 0)));
    let extraW = Math.max(0, Math.ceil((body.scrollWidth || 0) - (body.clientWidth || 0)));
    body.querySelectorAll?.(".tab-panel").forEach((panel) => {
      if (getComputedStyle(panel).display === "none") return;
      extraH = Math.max(extraH, Math.ceil((panel.scrollHeight || 0) - (panel.clientHeight || 0)));
      extraW = Math.max(extraW, Math.ceil((panel.scrollWidth || 0) - (panel.clientWidth || 0)));
    });
    if (extraH <= 2 && extraW <= 2) return;
    const rect = win.getBoundingClientRect?.() || { width: 0, height: 0 };
    const curW = Math.ceil(rect.width || win.offsetWidth || 420);
    const curH = Math.ceil(rect.height || win.offsetHeight || 280);
    const nextW = extraW > 2 ? Math.min(maxW, curW + extraW + 2) : curW;
    const nextH = extraH > 2 && (curH + extraH + 2) <= maxH ? curH + extraH + 2 : curH;
    if (nextW > curW || nextH > curH) {
      window.ftlWindows.fitToContent(win, nextW, nextH);
    }
  }

  function scheduleBuiltInFit(win) {
    if (!win) return;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => fitBuiltInWindow(win));
    else fitBuiltInWindow(win);
  }

  function openBuiltIn(visId, afterOpen) {
    const resolvedId = resolveBuiltInAlias(visId);
    const openRadio = document.getElementById(resolvedId);
    if (!openRadio) return false;
    openRadio.checked = true;
    openRadio.dispatchEvent(new Event("change", { bubbles: true }));
    const win = openRadio.closest(".desktop-window");
    win?.removeAttribute("data-minimized");
    if (win) {
      window.ftlWindows?.focus?.(win);
      window.ftlWindows?.clamp?.(win);
      scheduleBuiltInFit(win);
    }
    hideStartMenu();
    if (resolvedId === "open-terminal" || resolvedId === "open-cmd") {
      document.getElementById("term-in")?.focus?.();
    }
    if (typeof afterOpen === "function") afterOpen(win);
    return true;
  }

  function focusWindow(win) {
    if (!win) return;
    win.removeAttribute("data-minimized");
    const openRadio = win.querySelector(":scope > input.window-open");
    if (openRadio && !openRadio.checked) {
      openRadio.checked = true;
      openRadio.dispatchEvent(new Event("change", { bubbles: true }));
    }
    window.ftlWindows?.focus?.(win);
    window.ftlWindows?.clamp?.(win);
    const focusTarget =
      win.querySelector(".terminal-input") ||
      win.querySelector(".modal[tabindex], .modal") ||
      win.querySelector("input:not([type='hidden']):not(.window-app):not(.window-open):not(.window-minimize):not(.window-close):not(.window-max), button");
    if (focusTarget) {
      if (focusTarget.classList?.contains?.("modal") && !focusTarget.hasAttribute?.("tabindex")) {
        focusTarget.setAttribute?.("tabindex", "-1");
      }
      focusTarget.focus?.();
    }
    syncTaskManager();
  }

  function open(hrefOrId, opts = {}) {
    const app = findApp(hrefOrId);
    if (!app) return null;

    const existing = stage.querySelector(`.desktop-window[data-app-href="${cssEsc(app.href)}"]`);
    if (existing) {
      focusWindow(existing);
      hideStartMenu();
      return existing;
    }

    seq += 1;
    const winId = `dyn-${app.id}-${seq}`;
    const appRadioId = `app-${winId}`;
    const openId = `open-${winId}`;
    const minId = `min-${winId}`;
    const closedId = `closed-${winId}`;
    const maxId = `max-${winId}`;
    const titleId = `title-${winId}`;

    const stageRect = stage.getBoundingClientRect?.() || { width: 1024, height: 640 };
    const maxW = Math.max(300, (stageRect.width || 1024) - 40);
    const maxH = Math.max(240, (stageRect.height || 640) - 36);
    const w = Math.min(opts.w || app.w || 880, maxW);
    const h = Math.min(opts.h || app.h || 560, maxH);
    const step = (cascade % 5) * 26;
    cascade += 1;
    const x = Math.max(8, Math.min(48 + step, Math.max(8, (stageRect.width || 1024) - w - 16)));
    const y = Math.max(8, Math.min(20 + step, Math.max(8, (stageRect.height || 640) - h - 16)));

    const win = document.createElement("section");
    win.className = "desktop-window";
    win.setAttribute("aria-label", app.title);
    win.dataset.appId = app.id;
    win.dataset.appHref = app.href;
    win.dataset.winKey = winId;
    win.style.cssText = `--x:${Math.round(x)}px;--y:${Math.round(y)}px;--w:${Math.round(w)}px;--h:${Math.round(h)}px;`;

    const rApp = document.createElement("input");
    rApp.type = "radio"; rApp.className = "window-app"; rApp.name = "desk-app"; rApp.id = appRadioId;
    rApp.setAttribute("aria-label", `Switch to ${app.title}`);

    const rOpen = document.createElement("input");
    rOpen.type = "radio"; rOpen.className = "window-open"; rOpen.name = `vis-${winId}`; rOpen.id = openId;
    rOpen.checked = true;
    rOpen.setAttribute("aria-label", `${app.title}: open`);

    const rMin = document.createElement("input");
    rMin.type = "radio"; rMin.className = "window-minimize"; rMin.name = `vis-${winId}`; rMin.id = minId;
    rMin.setAttribute("aria-label", `${app.title}: minimized`);

    const rClose = document.createElement("input");
    rClose.type = "radio"; rClose.className = "window-close"; rClose.name = `vis-${winId}`; rClose.id = closedId;
    rClose.setAttribute("aria-label", `${app.title}: closed`);

    const cbMax = document.createElement("input");
    cbMax.type = "checkbox"; cbMax.className = "window-max"; cbMax.id = maxId;
    cbMax.setAttribute("aria-label", `Maximize ${app.title}`);

    const modal = document.createElement("div");
    modal.className = "modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-labelledby", titleId);
    modal.tabIndex = -1;

    const header = document.createElement("div");
    header.className = "modal-header";
    header.appendChild(makeSvgIcon(app.icon));

    const titleEl = document.createElement("span");
    titleEl.className = "window-title";
    titleEl.id = titleId;
    titleEl.textContent = app.title;
    header.appendChild(titleEl);

    const ext = document.createElement("a");
    ext.className = "btn btn-ghost btn-icon btn-sm";
    ext.href = `${app.href}?${currentThemeQuery()}`;
    ext.target = "_blank";
    ext.rel = "noopener";
    ext.setAttribute("data-external", "");
    ext.setAttribute("aria-label", `Open ${app.title} in new tab`);
    ext.title = "Open in new tab";
    ext.appendChild(makeSvgIcon("external-link"));
    header.appendChild(ext);

    const lblMin = document.createElement("label");
    lblMin.className = "btn-min"; lblMin.htmlFor = minId;
    lblMin.innerHTML = '<span class="visually-hidden">Minimize</span>';

    const lblMax = document.createElement("label");
    lblMax.className = "btn-max"; lblMax.htmlFor = maxId;
    lblMax.innerHTML = '<span class="visually-hidden">Maximize</span>';

    const lblClose = document.createElement("label");
    lblClose.className = "btn-close"; lblClose.htmlFor = closedId;
    lblClose.innerHTML = '<span class="visually-hidden">Close</span>';

    header.append(lblMin, lblMax, lblClose);

    const body = document.createElement("div");
    body.className = "window-body is-app-frame";
    const iframe = document.createElement("iframe");
    iframe.className = "app-window-frame";
    iframe.title = app.title;
    iframe.loading = "eager";
    iframe.src = buildAppIframeSrc(hrefOrId, app.href, winId);
    iframe.addEventListener("load", () => {
      window.__osThemeSync?.();
      try {
        iframe.contentWindow?.postMessage?.({ type: "os:measure" }, sameOriginTarget());
      } catch (_) {}
      syncTaskManager();
    });
    body.appendChild(iframe);

    const home = document.createElement("label");
    home.className = "window-home";
    home.htmlFor = "app-home";
    home.innerHTML = '<span class="visually-hidden">Home</span>';

    modal.append(header, body, home);
    win.append(rApp, rOpen, rMin, rClose, cbMax, modal);
    stage.appendChild(win);

    // Taskbar button
    const li = document.createElement("li");
    li.dataset.dynTask = winId;
    const tb = document.createElement("label");
    tb.className = "taskbar-task";
    tb.htmlFor = appRadioId;
    tb.appendChild(makeSvgIcon(app.icon));
    const tbTxt = document.createElement("span");
    tbTxt.textContent = app.title;
    tb.appendChild(tbTxt);
    const tr = document.createElement("label");
    tr.className = "taskbar-restore";
    tr.htmlFor = openId;
    const trSpan = document.createElement("span");
    trSpan.className = "visually-hidden";
    trSpan.textContent = `Restore ${app.title}`;
    tr.appendChild(trSpan);
    li.append(tb, tr);
    taskbarList.appendChild(li);

    // Sync minimize / close lifecycle beyond CSS :nth-child(12)
    rMin.addEventListener("change", () => {
      if (!rMin.checked) return;
      win.setAttribute("data-minimized", "");
      tr.style.display = "block";
      syncTaskManager();
    });
    rOpen.addEventListener("change", () => {
      if (!rOpen.checked) return;
      win.removeAttribute("data-minimized");
      tr.style.display = "";
      syncTaskManager();
    });
    rClose.addEventListener("change", () => {
      if (!rClose.checked) return;
      li.remove();
      win.remove();
      syncTaskManager();
    });
    tb.addEventListener("click", () => {
      if (rMin.checked) {
        rOpen.checked = true;
        rOpen.dispatchEvent(new Event("change", { bubbles: true }));
      }
      focusWindow(win);
    });

    window.ftlWindows?.init?.(win);
    focusWindow(win);
    window.applyIconTheme?.(document.documentElement?.dataset?.theme || "windows95");
    hideStartMenu();
    syncTaskManager();
    return win;
  }

  // Receive focus & content-size pings from inside child iframes
  function sameOriginTarget() {
    const o = window.location?.origin || "";
    return o && o !== "null" ? o : "*";
  }

  function handleEmbedSizeMessage(d) {
    if (!d?.win || !window.ftlWindows?.fitToContent) return;
    const win = stage.querySelector(`.desktop-window[data-win-key="${cssEsc(d.win)}"]`);
    if (!win || win.dataset?.winMoved === "1") return;
    const iframe = win.querySelector("iframe.app-window-frame");
    if (!iframe) return;
    const bounds = window.ftlWindows.stageBounds?.(win);
    if (!bounds || !bounds.height) return;
    const rect = win.getBoundingClientRect?.() || { width: 0, height: 0 };
    const curW = Math.ceil(rect.width || win.offsetWidth || 420);
    const curH = Math.ceil(rect.height || win.offsetHeight || 280);
    const chromeW = Math.max(0, (win.offsetWidth || curW) - (iframe.clientWidth || curW));
    const chromeH = Math.max(28, (win.offsetHeight || curH) - (iframe.clientHeight || Math.max(0, curH - 36)));
    const maxW = Math.max(300, Math.floor(bounds.width - 16));
    const maxH = Math.max(220, Math.floor(bounds.height - 16));
    const neededW = Math.ceil(Number(d.width || 0) + chromeW);
    const neededH = Math.ceil(Number(d.height || 0) + chromeH);
    if (!neededH || !Number.isFinite(neededH)) return;
    const fitsWithoutScroll = (!d.hasScrollArea && neededH <= maxH) || (Boolean(d.overflowHidden) && neededH <= maxH);
    if (!fitsWithoutScroll) return;

    const passes = Number(win.dataset.fitPass || 0);
    const isShrink = neededH < curH - 4;
    if (isShrink && passes >= 2 && d.source === "resize") return;

    const nextH = Math.min(maxH, Math.max(220, neededH));
    const nextW = neededW > curW + 4 ? Math.min(maxW, neededW) : curW;
    if (Math.abs(nextH - curH) <= 4 && Math.abs(nextW - curW) <= 4) return;
    win.dataset.fitPass = String(passes + 1);
    window.ftlWindows.fitToContent(win, nextW, nextH);
  }

  window.addEventListener("message", (e) => {
    const curOrigin = window.location?.origin || "";
    if (curOrigin && curOrigin !== "null") {
      if (!e || e.origin !== curOrigin) return;
    } else if (e && e.origin && e.origin !== "null") {
      return;
    }
    const d = e?.data;
    if (!d) return;
    if (d.type === "os:size") {
      handleEmbedSizeMessage(d);
      return;
    }
    if (d.type !== "os:focus" || !d.win) return;
    const win = stage.querySelector(`.desktop-window[data-win-key="${cssEsc(d.win)}"]`);
    if (win) window.ftlWindows?.focus?.(win);
  });

  // Update external Pop-Out link href when parent theme switches
  document.addEventListener("themechange", () => {
    stage.querySelectorAll('.desktop-window[data-app-href] a[data-external]').forEach((a) => {
      const base = a.getAttribute("href").split("?")[0];
      a.href = `${base}?${currentThemeQuery()}`;
    });
  });

  // Keep static windows synchronized on minimize/open beyond CSS or mobile transitions
  document.addEventListener("change", (e) => {
    const t = e?.target;
    if (!t?.checked) return;
    const win = t.closest?.(".desktop-window");
    if (!win) return;
    if (t.matches?.(".window-minimize")) {
      win.setAttribute("data-minimized", "");
      syncTaskManager();
    } else if (t.matches?.(".window-open")) {
      win.removeAttribute("data-minimized");
      if (t.id === "open-terminal" || t.id === "open-cmd") document.getElementById("term-in")?.focus?.();
      scheduleBuiltInFit(win);
      syncTaskManager();
    } else if (t.matches?.(".window-close")) {
      syncTaskManager();
    }
  });

  // Intercept plain-click HTML demo links inside the desktop shell and spawn in-window
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target?.closest?.(".desktop a[href]");
    if (!a || a.closest?.("[data-os-browser]") || a.hasAttribute?.("data-external") || a.getAttribute?.("target") === "_blank") return;
    const rawHref = a.getAttribute("href") || "";
    if (/^(https?:|mailto:|tel:|javascript:|#)/i.test(rawHref)) return;
    const base = canonicalHref(rawHref);
    const curPage = canonicalHref(window.location?.pathname || "");
    if (!base || !/\.html$/i.test(base) || /^(index|share-card)\.html$/i.test(base)) return;
    if (curPage && base.toLowerCase() === curPage.toLowerCase()) return;
    if (findApp(rawHref)) {
      e.preventDefault();
      open(rawHref);
    }
  });

  // --- Start Menu Search & Dead Button Wiring -----------------------------
  function initStartMenu() {
    const searchIn = document.getElementById("start-menu-search");
    const progList = document.querySelector(".start-menu-programs");
    if (searchIn && progList) {
      const renderSearch = () => {
        const q = searchIn.value.trim().toLowerCase();
        progList.querySelectorAll("li[data-sm-hit]").forEach((n) => n.remove());
        const baseItems = progList.querySelectorAll(":scope > li:not([data-sm-hit])");
        if (!q) {
          baseItems.forEach((li) => { li.hidden = false; });
          return;
        }
        baseItems.forEach((li) => { li.hidden = true; });
        const builtins = [
          { title: "Web Browser", open: resolveBuiltInAlias("open-browser"), icon: "globe", sub: "Internet" },
          { title: "My Computer", open: "open-computer", icon: "device-desktop", sub: "Explorer" },
          { title: "Control Panel / Display", open: "open-display", icon: "settings", sub: "Personalization" },
          { title: "Notepad", open: "open-notepad", icon: "file-text", sub: "Text editor" },
          { title: "Terminal / Command Prompt", open: resolveBuiltInAlias("open-terminal"), icon: "terminal", sub: "Shell" },
          { title: "Task Manager", open: resolveBuiltInAlias("open-taskman"), icon: "activity", sub: "Processes" },
          { title: "Calculator", open: "open-calc", icon: "table", sub: "Utility" },
          { title: "CD Player", open: "open-player", icon: "disc", sub: "Audio" },
        ];
        const hits = [];
        builtins.forEach((b) => {
          if ((b.title + " " + b.sub).toLowerCase().includes(q)) hits.push(b);
        });
        APPS.forEach((a) => {
          if ((a.title + " " + a.category + " " + a.desc + " " + a.href).toLowerCase().includes(q)) {
            hits.push({ title: a.title, href: a.href, icon: a.icon, sub: a.category });
          }
        });
        if (!hits.length) {
          const empty = document.createElement("li");
          empty.setAttribute("role", "none");
          empty.dataset.smHit = "1";
          empty.innerHTML = '<button role="menuitem" type="button" disabled><span>No matching apps</span></button>';
          progList.appendChild(empty);
          return;
        }
        hits.slice(0, 8).forEach((h) => {
          const li = document.createElement("li");
          li.setAttribute("role", "none");
          li.dataset.smHit = "1";
          const btn = document.createElement("button");
          btn.setAttribute("role", "menuitem");
          btn.type = "button";
          if (h.href) btn.dataset.appLaunch = h.href;
          if (h.open) btn.dataset.openTarget = h.open;
          btn.appendChild(makeSvgIcon(h.icon));
          const span = document.createElement("span");
          const bEl = document.createElement("b");
          bEl.textContent = h.title;
          const sm = document.createElement("small");
          sm.textContent = " " + h.sub;
          span.append(bEl, sm);
          btn.appendChild(span);
          li.appendChild(btn);
          progList.appendChild(li);
        });
        window.applyIconTheme?.(document.documentElement?.dataset?.theme || "windows95");
      };
      searchIn.addEventListener("input", renderSearch);
      searchIn.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const first = progList.querySelector('li[data-sm-hit] button:not([disabled])');
          if (first) { e.preventDefault(); first.click(); }
        }
      });
    }

    const handleMenuClick = (e) => {
      const btn = e.target?.closest?.("button, label");
      if (!btn) return;
      if (btn.dataset?.appLaunch) {
        open(btn.dataset.appLaunch);
        return;
      }
      const target = btn.dataset?.openTarget || (btn.tagName === "LABEL" && btn.getAttribute?.("for")?.startsWith("open-") ? btn.getAttribute("for") : "");
      if (target) {
        const dir = btn.dataset?.deskDir;
        openBuiltIn(target, dir ? () => window.osExplorerOpen?.(dir) : undefined);
      }
    };
    document.getElementById("start-menu")?.addEventListener("click", handleMenuClick);
    document.getElementById("desk-context-menu")?.addEventListener("click", handleMenuClick);
  }

  // --- Live Task Manager & XP Telemetry Controller ------------------------
  const tmState = {
    sortKey: "cpu",
    sortDir: -1,
    allUsers: true,
    selAppTitle: "",
    selPid: 0,
    selUser: "",
    speedMs: 1000,
    kernelTimes: false,
    killedPids: new Set(),
    disconnectedUsers: new Set(),
    cpuHist: Array.from({ length: 48 }, (_, i) => Math.max(4, Math.min(44, Math.round(12 + Math.sin(i * 0.45) * 6 + ((i % 7) * 1.5))))),
    kernHist: Array.from({ length: 48 }, (_, i) => Math.max(1, Math.min(18, Math.round(3 + Math.sin(i * 0.45) * 2)))),
    pfHist: Array.from({ length: 48 }, (_, i) => Math.max(20, Math.min(60, Math.round(28 + (i / 48) * 4 + Math.cos(i * 0.2) * 1.5)))),
    rxHist: Array.from({ length: 48 }, (_, i) => Math.max(1, Math.min(35, Math.round(3 + (i % 9 === 0 ? 11 : (i % 5) * 1.2))))),
    txHist: Array.from({ length: 48 }, (_, i) => Math.max(1, Math.min(20, Math.round(1 + (i % 11 === 0 ? 5 : (i % 4) * 0.5))))),
    tickCount: 0,
  };

  function currentUserName() {
    const hdr = document.querySelector?.("#start-menu .start-menu-header > span:last-child");
    const txt = hdr?.textContent?.trim();
    return txt || "Visitor";
  }

  function inferExeName(win, title) {
    const href = win?.dataset?.appHref || "";
    if (href) return href.replace(/\.html$/i, "") + ".exe";
    if (win?.querySelector?.("[data-os-browser], [data-os-role='browser']")) return "iexplore.exe";
    if (win?.querySelector?.("[data-os-taskmgr], [data-os-role='taskmgr']")) return "taskmgr.exe";
    if (win?.querySelector?.("[data-os-terminal], [data-os-role='terminal']")) return "cmd.exe";
    const t = String(title || "").toLowerCase();
    if (t.includes("explorer") && !t.includes("internet")) return "explorer.exe";
    if (t.includes("internet") || t.includes("browser") || t.includes("safari") || t.includes("web")) return "iexplore.exe";
    if (t.includes("task") || t.includes("activity") || t.includes("monitor")) return "taskmgr.exe";
    if (t.includes("command") || t.includes("terminal") || t.includes("console")) return "cmd.exe";
    if (t.includes("notepad") || t.includes("readme") || t.includes("textedit")) return "notepad.exe";
    if (t.includes("media player") || t.includes("cd player") || t.includes("music")) return "wmplayer.exe";
    if (t.includes("volume") || t.includes("sound")) return "sndvol32.exe";
    if (t.includes("messenger") || t.includes("chat")) return "msnmsgr.exe";
    if (t.includes("calc")) return "calc.exe";
    if (t.includes("display") || t.includes("settings")) return "rundll32.exe";
    return (t.replace(/[^a-z0-9]+/g, "").slice(0, 12) || "app") + ".exe";
  }

  function collectTaskModel() {
    const user = currentUserName();
    const appRows = [];
    const seenWinExes = new Set();
    stage.querySelectorAll?.(".desktop-window")?.forEach((win) => {
      const isClosed = win.querySelector?.(":scope > input.window-close:checked");
      if (isClosed) return;
      const isMin = Boolean(win.querySelector?.(":scope > input.window-minimize:checked"));
      const title = win.querySelector?.(".window-title")?.textContent?.trim() || win.getAttribute?.("aria-label") || "Window";
      const useHref = win.querySelector?.(".modal-header svg use")?.getAttribute?.("href") || "assets/icons/icons.svg#icon-file";
      appRows.push({ win, title, isMin, useHref });
    });

    const procRows = [];
    appRows.forEach((r, idx) => {
      const exe = inferExeName(r.win, r.title);
      seenWinExes.add(exe.toLowerCase());
      const pid = 1400 + idx * 124;
      const cpu = r.isMin ? 0 : Math.max(1, Math.min(18, 2 + ((idx * 3 + (tmState.tickCount % 5)) % 9)));
      const memK = r.win.dataset?.appHref ? 28400 + idx * 4120 : 14200 + idx * 3240;
      procRows.push({ pid, name: exe, user, cpu, memK, win: r.win, critical: false });
    });

    const baseProcs = [
      { pid: 0, name: "System Idle Process", user: "SYSTEM", cpu: 82, memK: 16, critical: true },
      { pid: 4, name: "System", user: "SYSTEM", cpu: 1, memK: 236, critical: true },
      { pid: 520, name: "smss.exe", user: "SYSTEM", cpu: 0, memK: 392, critical: true },
      { pid: 584, name: "csrss.exe", user: "SYSTEM", cpu: 1, memK: 4216, critical: true },
      { pid: 608, name: "winlogon.exe", user: "SYSTEM", cpu: 0, memK: 4680, critical: true },
      { pid: 652, name: "services.exe", user: "SYSTEM", cpu: 0, memK: 3748, critical: true },
      { pid: 664, name: "lsass.exe", user: "SYSTEM", cpu: 0, memK: 5912, critical: true },
      { pid: 836, name: "svchost.exe", user: "SYSTEM", cpu: 0, memK: 4980, critical: false },
      { pid: 904, name: "svchost.exe", user: "NETWORK SERVICE", cpu: 1, memK: 3912, critical: false },
      { pid: 1012, name: "svchost.exe", user: "LOCAL SERVICE", cpu: 0, memK: 18420, critical: false },
      { pid: 1188, name: "spoolsv.exe", user: "SYSTEM", cpu: 0, memK: 4860, critical: false },
      { pid: 1244, name: "explorer.exe", user, cpu: 2, memK: 22480, critical: false },
      { pid: 1320, name: "ctfmon.exe", user, cpu: 0, memK: 3420, critical: false },
      { pid: 1368, name: "alg.exe", user: "LOCAL SERVICE", cpu: 0, memK: 3684, critical: false },
    ];
    baseProcs.forEach((p) => {
      if (tmState.killedPids.has(p.pid)) return;
      if (seenWinExes.has(p.name.toLowerCase())) return;
      procRows.push({ ...p, win: null });
    });

    const activeSum = procRows.filter((p) => p.pid !== 0).reduce((acc, p) => acc + p.cpu, 0);
    const idleProc = procRows.find((p) => p.pid === 0);
    if (idleProc) idleProc.cpu = Math.max(4, Math.min(98, 100 - activeSum));
    const cpuTotal = Math.max(2, Math.min(96, activeSum));
    const commitK = procRows.reduce((acc, p) => acc + p.memK, 0) + 210000;
    return { user, appRows, procRows, cpuTotal, commitK };
  }

  function formatPoly(arr, w, h, maxVal = 100) {
    const n = arr.length;
    if (n <= 1) return `0,${h} ${w},${h}`;
    return arr.map((v, i) => {
      const x = ((i / (n - 1)) * w).toFixed(1);
      const y = (h - Math.max(0, Math.min(1, v / maxVal)) * (h - 3) - 1).toFixed(1);
      return `${x},${y}`;
    }).join(" ");
  }

  function updateTaskTelemetry(host, model) {
    if (!host) return;
    const cpuPct = model.cpuTotal;
    const kernPct = Math.max(1, Math.round(cpuPct * 0.28));
    const pfMb = Math.round(model.commitK / 1024);
    const pfPct = Math.max(10, Math.min(95, Math.round((pfMb / 2461) * 100)));
    const commitLimitK = 2520064;
    const memTotalK = 1048048;

    const cpuGauge = host.querySelector?.("[data-tm-cpu-gauge]");
    if (cpuGauge) {
      cpuGauge.style?.setProperty?.("--level", `${cpuPct}%`);
      cpuGauge.style?.setProperty?.("--kernel", `${kernPct}%`);
      cpuGauge.setAttribute?.("aria-valuenow", String(cpuPct));
    }
    const cpuVal = host.querySelector?.("[data-tm-cpu-val]");
    if (cpuVal) cpuVal.textContent = `${cpuPct} %`;

    const pfGauge = host.querySelector?.("[data-tm-pf-gauge]");
    if (pfGauge) {
      pfGauge.style?.setProperty?.("--level", `${pfPct}%`);
      pfGauge.setAttribute?.("aria-valuenow", String(pfPct));
    }
    const pfVal = host.querySelector?.("[data-tm-pf-val]");
    if (pfVal) pfVal.textContent = `${pfMb} MB`;

    const cpuLine = host.querySelector?.("[data-tm-cpu-line]");
    if (cpuLine) cpuLine.setAttribute?.("points", formatPoly(tmState.cpuHist, 240, 60, 100));
    const kernLine = host.querySelector?.("[data-tm-kernel-line]");
    if (kernLine) kernLine.setAttribute?.("points", formatPoly(tmState.kernHist, 240, 60, 100));
    const pfLine = host.querySelector?.("[data-tm-pf-line]");
    if (pfLine) pfLine.setAttribute?.("points", formatPoly(tmState.pfHist, 240, 60, 100));

    const rxLine = host.querySelector?.("[data-tm-net-rx]");
    if (rxLine) rxLine.setAttribute?.("points", formatPoly(tmState.rxHist, 280, 90, 100));
    const txLine = host.querySelector?.("[data-tm-net-tx]");
    if (txLine) txLine.setAttribute?.("points", formatPoly(tmState.txHist, 280, 90, 100));
    const netUtil = host.querySelector?.("[data-tm-net-util]");
    if (netUtil) {
      const latestNet = tmState.rxHist[tmState.rxHist.length - 1] || 1;
      netUtil.textContent = `${(latestNet * 0.04).toFixed(2)} %`;
    }

    const setStat = (sel, val) => {
      const el = host.querySelector?.(sel);
      if (el) el.textContent = String(val);
    };
    setStat("[data-tm-handles]", 7100 + model.procRows.length * 24 + (tmState.tickCount % 9));
    setStat("[data-tm-threads]", 350 + model.procRows.length * 4 + model.appRows.length * 2);
    setStat("[data-tm-total-procs]", model.procRows.length);
    setStat("[data-tm-mem-total]", memTotalK);
    setStat("[data-tm-mem-avail]", Math.max(128000, memTotalK - model.commitK + 180000));
    setStat("[data-tm-mem-cache]", 312880 + (tmState.tickCount % 7) * 64);
    setStat("[data-tm-commit-total]", model.commitK);
    setStat("[data-tm-commit-limit]", commitLimitK);
    setStat("[data-tm-commit-peak]", Math.max(model.commitK + 42000, 441840));
    setStat("[data-tm-kern-total]", 64288);
    setStat("[data-tm-kern-paged]", 46120);
    setStat("[data-tm-kern-nonpaged]", 18168);

    setStat('[data-tm-stat="procs"]', `Processes: ${model.procRows.length}`);
    setStat('[data-tm-stat="cpu"]', `CPU Usage: ${cpuPct}%`);
    setStat('[data-tm-stat="commit"]', `Commit Charge: ${pfMb}M / 2461M`);
  }

  function renderTaskManagerHost(host, model) {
    if (!host || typeof document.createElement !== "function") return;
    const appsBody = host.querySelector?.("[data-tm-apps] tbody");
    if (appsBody) {
      if (!model.appRows.some((r) => r.title === tmState.selAppTitle)) {
        tmState.selAppTitle = model.appRows[0]?.title || "";
      }
      const appsSig = model.appRows.map((r) => `${r.title}:${r.isMin ? 1 : 0}:${r.useHref}:${r.title === tmState.selAppTitle ? 1 : 0}`).join("|") || "__empty__";
      if (appsBody._tmSig !== appsSig) {
        appsBody._tmSig = appsSig;
        appsBody.textContent = "";
        if (!model.appRows.length) {
          const tr = document.createElement("tr");
          const td = document.createElement("td");
          td.colSpan = 2;
          td.textContent = "No running tasks.";
          tr.appendChild(td);
          appsBody.appendChild(tr);
        } else {
          model.appRows.forEach((r) => {
            const tr = document.createElement("tr");
            const isSel = r.title === tmState.selAppTitle;
            tr.setAttribute("aria-selected", isSel ? "true" : "false");
            tr.dataset.tmAppRow = r.title;
            const tdTask = document.createElement("td");
            const span = document.createElement("span");
            span.className = "tm-table-task";
            const svg = document.createElementNS?.("http://www.w3.org/2000/svg", "svg") || document.createElement("svg");
            svg.setAttribute("class", "icon");
            svg.setAttribute("aria-hidden", "true");
            const use = document.createElementNS?.("http://www.w3.org/2000/svg", "use") || document.createElement("use");
            use.setAttribute("href", r.useHref);
            svg.appendChild(use);
            const lbl = document.createElement("span");
            lbl.textContent = r.title;
            span.append(svg, lbl);
            tdTask.appendChild(span);
            const tdStat = document.createElement("td");
            tdStat.textContent = r.isMin ? "Minimized" : "Running";
            tr.append(tdTask, tdStat);
            tr.addEventListener("click", () => {
              tmState.selAppTitle = r.title;
              renderTaskManagerHost(host, collectTaskModel());
            });
            tr.addEventListener("dblclick", () => focusWindow(r.win));
            appsBody.appendChild(tr);
          });
        }
      }
      const endBtn = host.querySelector?.("[data-tm-end-task]");
      const swBtn = host.querySelector?.("[data-tm-switch-to]");
      const hasSel = Boolean(tmState.selAppTitle && model.appRows.length);
      if (endBtn) endBtn.disabled = !hasSel;
      if (swBtn) swBtn.disabled = !hasSel;
    }

    const procsBody = host.querySelector?.("[data-tm-procs] tbody");
    if (procsBody) {
      const visible = model.procRows.filter((p) => tmState.allUsers || p.user === model.user);
      visible.sort((a, b) => {
        let cmp = 0;
        if (tmState.sortKey === "name") cmp = a.name.localeCompare(b.name);
        else if (tmState.sortKey === "user") cmp = a.user.localeCompare(b.user);
        else if (tmState.sortKey === "mem") cmp = a.memK - b.memK;
        else cmp = a.cpu - b.cpu || a.memK - b.memK;
        return cmp * tmState.sortDir;
      });
      if (!visible.some((p) => p.pid === tmState.selPid)) {
        tmState.selPid = visible[0]?.pid ?? -1;
      }
      procsBody.textContent = "";
      visible.forEach((p) => {
        const tr = document.createElement("tr");
        const selected = p.pid === tmState.selPid;
        tr.setAttribute("aria-selected", selected ? "true" : "false");
        tr.dataset.tmPid = String(p.pid);
        const tdN = document.createElement("td");
        tdN.textContent = p.name;
        const tdU = document.createElement("td");
        tdU.textContent = p.user;
        const tdC = document.createElement("td");
        tdC.className = "num";
        tdC.textContent = String(p.cpu).padStart(2, "0");
        const tdM = document.createElement("td");
        tdM.className = "num";
        tdM.textContent = `${p.memK.toLocaleString("en-US")} K`;
        tr.append(tdN, tdU, tdC, tdM);
        tr.addEventListener("click", () => {
          tmState.selPid = p.pid;
          renderTaskManagerHost(host, collectTaskModel());
        });
        procsBody.appendChild(tr);
      });
      const selProc = visible.find((p) => p.pid === tmState.selPid);
      const endProcBtn = host.querySelector?.("[data-tm-end-proc]");
      if (endProcBtn) endProcBtn.disabled = !selProc || selProc.critical;
    }

    const usersBody = host.querySelector?.("[data-tm-users] tbody");
    if (usersBody) {
      if (!tmState.selUser) tmState.selUser = model.user;
      const isDisc = tmState.disconnectedUsers.has(model.user);
      const userSig = `${model.user}:${isDisc ? 1 : 0}`;
      if (usersBody._tmSig !== userSig) {
        usersBody._tmSig = userSig;
        usersBody.textContent = "";
        const tr = document.createElement("tr");
        tr.setAttribute("aria-selected", "true");
        tr.dataset.tmUser = model.user;
        [model.user, "0", isDisc ? "Disconnected" : "Active", "localhost", "Console"].forEach((val, idx) => {
          const td = document.createElement("td");
          if (idx === 1) td.className = "num";
          td.textContent = val;
          tr.appendChild(td);
        });
        usersBody.appendChild(tr);
      }
    }

    updateTaskTelemetry(host, model);
  }

  function syncTaskManager() {
    const hosts = document.querySelectorAll?.("[data-os-taskmgr]");
    const statusCount = document.getElementById("tm-procs");
    const legacyBody = document.querySelector("#taskman-table tbody");
    if ((!hosts || !hosts.length) && (!legacyBody || typeof document.createElement !== "function")) {
      if (typeof syncWindowSwitcher === "function") syncWindowSwitcher();
      return;
    }
    const model = collectTaskModel();
    if (hosts && hosts.length) {
      hosts.forEach((h) => renderTaskManagerHost(h, model));
    } else if (legacyBody && typeof document.createElement === "function") {
      legacyBody.textContent = "";
      model.appRows.forEach((r, idx) => {
        const tr = document.createElement("tr");
        const tdName = document.createElement("td");
        tdName.textContent = r.title + (r.isMin ? " (Min)" : "");
        const tdCpu = document.createElement("td");
        const pct = Math.max(2, Math.min(28, 6 + ((idx * 5) % 19)));
        tdCpu.innerHTML = `<div class="meter" style="--meter-level:${pct}%"><div class="meter-fill"></div></div>`;
        const tdMem = document.createElement("td");
        tdMem.className = "mono";
        tdMem.textContent = (r.win.dataset.appHref ? 38 + idx * 4 : 18 + idx * 3) + " MB";
        const tdAct = document.createElement("td");
        tdAct.className = "cluster";
        const focusBtn = document.createElement("button");
        focusBtn.className = "btn btn-sm btn-ghost";
        focusBtn.type = "button";
        focusBtn.textContent = "Focus";
        focusBtn.addEventListener("click", () => focusWindow(r.win));
        const endBtn = document.createElement("button");
        endBtn.className = "btn btn-sm btn-ghost";
        endBtn.type = "button";
        endBtn.textContent = "End";
        endBtn.addEventListener("click", () => {
          const closeRadio = r.win.querySelector(":scope > input.window-close");
          if (closeRadio) {
            closeRadio.checked = true;
            closeRadio.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
        tdAct.append(focusBtn, endBtn);
        tr.append(tdName, tdCpu, tdMem, tdAct);
        legacyBody.appendChild(tr);
      });
      if (statusCount) statusCount.textContent = `Windows: ${model.appRows.length} · Processes: ${model.procRows.length}`;
    }
    if (typeof syncWindowSwitcher === "function") syncWindowSwitcher();
  }

  function initTaskManager() {
    const hosts = document.querySelectorAll?.("[data-os-taskmgr]");
    if (!hosts || !hosts.length) return;
    let tmTimer = null;

    const closeTaskWin = (win) => {
      if (!win) return;
      const closeRadio = win.querySelector?.(":scope > input.window-close");
      if (closeRadio) {
        closeRadio.checked = true;
        closeRadio.dispatchEvent(new Event("change", { bubbles: true }));
      }
      syncTaskManager();
    };

    const stepTelemetry = (force = false) => {
      const anyOpen = Array.from(hosts).some((h) => Boolean(h.querySelector?.(":scope > input.window-open:checked") && !h.hasAttribute?.("data-minimized")));
      if (!force && !anyOpen) return;
      tmState.tickCount += 1;
      const model = collectTaskModel();
      const wave = Math.sin(tmState.tickCount * 0.65) * 4 + (tmState.tickCount % 3 === 0 ? 3 : -1);
      const nextCpu = Math.max(2, Math.min(95, Math.round(model.cpuTotal + wave)));
      const nextKern = Math.max(1, Math.min(nextCpu, Math.round(nextCpu * 0.28)));
      const nextPf = Math.max(18, Math.min(88, Math.round((model.commitK / 1024 / 2461) * 100)));
      const nextRx = Math.max(1, Math.min(48, Math.round(2 + (tmState.tickCount % 5 === 0 ? 12 : (tmState.tickCount % 3) * 2))));
      const nextTx = Math.max(1, Math.min(24, Math.round(1 + (tmState.tickCount % 4 === 0 ? 4 : 1))));
      tmState.cpuHist.push(nextCpu); if (tmState.cpuHist.length > 48) tmState.cpuHist.shift();
      tmState.kernHist.push(nextKern); if (tmState.kernHist.length > 48) tmState.kernHist.shift();
      tmState.pfHist.push(nextPf); if (tmState.pfHist.length > 48) tmState.pfHist.shift();
      tmState.rxHist.push(nextRx); if (tmState.rxHist.length > 48) tmState.rxHist.shift();
      tmState.txHist.push(nextTx); if (tmState.txHist.length > 48) tmState.txHist.shift();
      hosts.forEach((h) => renderTaskManagerHost(h, { ...model, cpuTotal: nextCpu }));
    };

    const restartTicker = () => {
      if (tmTimer && typeof clearInterval === "function") clearInterval(tmTimer);
      tmTimer = null;
      if (tmState.speedMs > 0 && typeof setInterval === "function") {
        tmTimer = setInterval(() => stepTelemetry(false), tmState.speedMs);
      }
    };

    hosts.forEach((host) => {
      const openPromptTask = (val) => {
        const clean = String(val || "").trim();
        if (!clean) return;
        const low = clean.toLowerCase();
        if (low === "cmd" || low === "cmd.exe" || low === "terminal") openBuiltIn("open-terminal");
        else if (low === "notepad" || low === "notepad.exe") openBuiltIn("open-notepad");
        else if (low === "calc" || low === "calc.exe") openBuiltIn("open-calc");
        else if (low === "display" || low === "control") openBuiltIn("open-display");
        else if (low === "explorer" || low === "explorer.exe") openBuiltIn("open-computer");
        else if (low === "iexplore" || low === "iexplore.exe" || low === "browser") openBuiltIn("open-browser");
        else if (/\.html([?#].*)?$/i.test(clean) && findApp(clean)) open(clean);
        else if (window.osBrowser?.openUrl) window.osBrowser.openUrl(clean);
      };

      host.querySelectorAll?.("[data-tm-sort]")?.forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.tmSort;
          if (tmState.sortKey === key) tmState.sortDir *= -1;
          else { tmState.sortKey = key; tmState.sortDir = key === "name" || key === "user" ? 1 : -1; }
          syncTaskManager();
        });
      });

      const allUsersCb = host.querySelector?.("[data-tm-all-users]");
      allUsersCb?.addEventListener("change", () => {
        tmState.allUsers = Boolean(allUsersCb.checked);
        syncTaskManager();
      });

      const runBar = host.querySelector?.("[data-tm-run-bar]");
      const runIn = host.querySelector?.("[data-tm-run-input]");
      const showNewTask = () => {
        if (!runBar) return;
        runBar.hidden = false;
        runIn?.focus?.();
      };
      host.querySelector?.("[data-tm-new-task]")?.addEventListener("click", showNewTask);
      host.querySelector?.("[data-tm-run-cancel]")?.addEventListener("click", () => { if (runBar) runBar.hidden = true; });
      runBar?.addEventListener("submit", (e) => {
        e.preventDefault();
        openPromptTask(runIn?.value || "");
        if (runIn) runIn.value = "";
        runBar.hidden = true;
      });

      host.querySelector?.("[data-tm-switch-to]")?.addEventListener("click", () => {
        const model = collectTaskModel();
        const row = model.appRows.find((r) => r.title === tmState.selAppTitle);
        if (row) focusWindow(row.win);
      });

      host.querySelector?.("[data-tm-end-task]")?.addEventListener("click", () => {
        const model = collectTaskModel();
        const row = model.appRows.find((r) => r.title === tmState.selAppTitle);
        if (row) closeTaskWin(row.win);
      });

      host.querySelector?.("[data-tm-end-proc]")?.addEventListener("click", () => {
        const model = collectTaskModel();
        const proc = model.procRows.find((p) => p.pid === tmState.selPid);
        if (!proc || proc.critical) return;
        if (proc.win) closeTaskWin(proc.win);
        else {
          tmState.killedPids.add(proc.pid);
          syncTaskManager();
        }
      });

      host.querySelector?.("[data-tm-disconnect]")?.addEventListener("click", () => {
        const u = tmState.selUser || currentUserName();
        if (tmState.disconnectedUsers.has(u)) tmState.disconnectedUsers.delete(u);
        else tmState.disconnectedUsers.add(u);
        syncTaskManager();
      });
      host.querySelector?.("[data-tm-logoff]")?.addEventListener("click", () => {
        const logged = document.getElementById("logged-on");
        if (logged) { logged.checked = false; }
        else { open("auth.html"); }
      });
      host.querySelector?.("[data-tm-send-msg]")?.addEventListener("click", () => {
        showItemProperties({ label: "Console Session", type: "Message Sent", target: `Hello ${currentUserName()} (Session 0)`, iconHref: "assets/icons/icons.svg#icon-message" });
      });

      host.querySelector(".menubar")?.addEventListener("click", (e) => {
        const actBtn = e.target?.closest?.("[data-tm-act], [data-tm-speed]");
        if (!actBtn) return;
        const speed = actBtn.dataset?.tmSpeed;
        if (speed) {
          tmState.speedMs = speed === "high" ? 500 : (speed === "normal" ? 1000 : (speed === "low" ? 2500 : 0));
          host.querySelectorAll("[data-tm-speed]").forEach((b) => b.setAttribute("aria-checked", b === actBtn ? "true" : "false"));
          restartTicker();
          return;
        }
        const act = actBtn.dataset.tmAct;
        if (act === "new-task") showNewTask();
        else if (act === "refresh") stepTelemetry(true);
        else if (act === "kernel-times") {
          tmState.kernelTimes = !tmState.kernelTimes;
          host.toggleAttribute?.("data-kernel-times", tmState.kernelTimes);
          if (tmState.kernelTimes) host.setAttribute("data-kernel-times", "1");
          else host.removeAttribute("data-kernel-times");
          actBtn.setAttribute("aria-checked", tmState.kernelTimes ? "true" : "false");
        } else if (act === "always-top") {
          const on = actBtn.getAttribute("aria-checked") !== "true";
          actBtn.setAttribute("aria-checked", on ? "true" : "false");
          host.style.zIndex = on ? "2600" : "";
        } else if (act === "min-on-use" || act === "hide-min") {
          const on = actBtn.getAttribute("aria-checked") !== "true";
          actBtn.setAttribute("aria-checked", on ? "true" : "false");
        } else if (act === "about") {
          showItemProperties({ label: "Windows Task Manager", type: "System Utility", target: "v5.1.2600 · Live Telemetry", iconHref: "assets/icons/icons.svg#icon-activity" });
        }
      });
    });

    restartTicker();
    window.osTaskManager = { sync: syncTaskManager, stepTelemetry };
  }

  // --- Interactive Desktop Web Browser ------------------------------------
  function initBrowser() {
    const shells = document.querySelectorAll?.("[data-os-browser]");
    if (!shells || !shells.length || typeof document.createElement !== "function") return;

    function resolveBrowserUrl(rawInput) {
      const raw = String(rawInput || "").trim();
      const lower = raw.toLowerCase();
      if (!raw || lower === "about:home" || lower === "ftl://home") {
        return { kind: "builtin", page: "home", display: "ftl://home", zone: "My Computer", title: "ftl Portal" };
      }
      if (lower === "ftl://store" || lower.startsWith("https://store.example")) {
        return { kind: "builtin", page: "store", display: raw.startsWith("https://") ? raw : "ftl://store", zone: "Internet", title: "ftl Store" };
      }
      if (lower === "ftl://about" || lower === "about:about") {
        return { kind: "builtin", page: "about", display: "ftl://about", zone: "My Computer", title: "About Browser" };
      }
      if (lower.startsWith("ftl://search")) {
        const rawQ = raw.includes("?q=") ? (raw.split("?q=")[1] || "") : "";
        let qPart = rawQ;
        try { qPart = decodeURIComponent(rawQ); } catch (_) {}
        return { kind: "builtin", page: "search", query: qPart, display: `ftl://search?q=${encodeURIComponent(qPart)}`, zone: "Local Intranet", title: `Search: ${qPart || "All"}` };
      }
      if (/^(javascript|data|vbscript|file):/i.test(raw)) {
        return { kind: "builtin", page: "blocked", display: raw, zone: "Restricted Sites", title: "Blocked Address" };
      }
      if (/^[a-z0-9._/-]+\.html([?#].*)?$/i.test(raw)) {
        const cleanBase = canonicalHref(raw);
        if (!cleanBase || /^(index|share-card)\.html$/i.test(cleanBase)) {
          return { kind: "builtin", page: "home", display: "ftl://home", zone: "My Computer", title: "ftl Portal" };
        }
        return { kind: "local", href: raw, base: cleanBase, display: raw, zone: "Local Intranet", title: findApp(raw)?.title || cleanBase };
      }
      if (/^https?:\/\//i.test(raw)) {
        return { kind: "external", href: raw, display: raw, zone: "Internet", title: raw };
      }
      if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/:?#].*)?$/i.test(raw)) {
        const prefixed = `https://${raw}`;
        return { kind: "external", href: prefixed, display: prefixed, zone: "Internet", title: prefixed };
      }
      return { kind: "builtin", page: "search", query: raw, display: `ftl://search?q=${encodeURIComponent(raw)}`, zone: "Local Intranet", title: `Search: ${raw}` };
    }

    const instances = [];

    shells.forEach((shell) => {
      const win = shell.closest(".desktop-window");
      const titleEl = win?.querySelector(".window-title .os-lbl") || win?.querySelector(".window-title");
      const backBtn = shell.querySelector("[data-browser-back]");
      const fwdBtn = shell.querySelector("[data-browser-fwd]");
      const stopBtn = shell.querySelector("[data-browser-stop]");
      const refreshBtn = shell.querySelector("[data-browser-refresh]");
      const homeBtns = shell.querySelectorAll("[data-browser-home]");
      const searchBtn = shell.querySelector("[data-browser-search-btn]");
      const form = shell.querySelector("[data-browser-form]");
      const addrIn = shell.querySelector("[data-browser-address]");
      const extLink = shell.querySelector("[data-browser-ext]");
      const infoBar = shell.querySelector("[data-browser-infobar]");
      const extInfoBtn = shell.querySelector("[data-browser-ext-btn]");
      const pageHost = shell.querySelector("[data-browser-builtin]");
      const frame = shell.querySelector("[data-browser-frame]");
      const statusEl = win?.querySelector("[data-browser-status]");
      const zoneEl = win?.querySelector("[data-browser-zone]");

      const state = {
        history: [],
        index: -1,
        cart: 0,
        storeCat: "all",
      };

      const PRODUCTS = [
        { name: "Basic Tee", cat: "tees", price: "$35", meta: "Black combed cotton" },
        { name: "Organic Tee", cat: "tees", price: "$32", meta: "Sage heavyweight knit", badge: "New" },
        { name: "Pocket Tee", cat: "tees", price: "$24", meta: "Clay washed finish", badge: "Sale" },
        { name: "DSP Synth Rack", cat: "audio", price: "$149", meta: "24-band studio rack" },
        { name: "Master Bus Meter Pack", cat: "audio", price: "$48", meta: "LUFS + phase templates", badge: "New" },
        { name: "UI Theme Kit v5", cat: "bundles", price: "$0", meta: "87 plain HTML themes", badge: "Free" },
      ];

      function updateNavButtons() {
        if (backBtn) backBtn.disabled = state.index <= 0;
        if (fwdBtn) fwdBtn.disabled = state.index < 0 || state.index >= state.history.length - 1;
      }

      function renderBuiltinPage(spec) {
        if (!pageHost) return;
        pageHost.textContent = "";

        if (spec.page === "home") {
          const hero = document.createElement("div");
          hero.className = "banner is-accent";
          const hp = document.createElement("p");
          hp.textContent = "ftl-themes Desktop Browser — browse any example page, search the 50-app catalog, or open an external site.";
          hero.appendChild(hp);

          const sf = document.createElement("form");
          sf.className = "input-group";
          const sin = document.createElement("input");
          sin.className = "input input-sm";
          sin.placeholder = "Search apps or pages (e.g. mixer, cockpit, winamp, shop)...";
          sin.setAttribute("aria-label", "Search catalog");
          const sbtn = document.createElement("button");
          sbtn.className = "btn btn-sm btn-primary";
          sbtn.type = "submit";
          sbtn.textContent = "Search";
          sf.append(sin, sbtn);
          sf.addEventListener("submit", (ev) => {
            ev.preventDefault();
            navigate(sin.value.trim() ? `ftl://search?q=${encodeURIComponent(sin.value.trim())}` : "ftl://search");
          });

          const head = document.createElement("div");
          head.className = "section-heading";
          const htxt = document.createElement("div");
          const h2 = document.createElement("h2");
          h2.textContent = "Start Portal";
          const p = document.createElement("p");
          p.textContent = "Every page loads live with your current OS theme.";
          htxt.append(h2, p);
          const storeBtn = document.createElement("button");
          storeBtn.type = "button";
          storeBtn.className = "btn btn-sm";
          storeBtn.textContent = "Open ftl Store";
          storeBtn.addEventListener("click", () => navigate("ftl://store"));
          head.append(htxt, storeBtn);

          const grid = document.createElement("div");
          grid.className = "browser-portal-grid";
          ["marketing.html", "dashboard.html", "components-shop.html", "soundmixer.html", "winamp.html", "cockpit-spaceship.html", "components.html", "pricing.html"].forEach((href) => {
            const app = findApp(href);
            if (!app) return;
            const card = document.createElement("button");
            card.type = "button";
            card.className = "card";
            card.style.textAlign = "start";
            card.style.padding = "0.65rem";
            const ch = document.createElement("strong");
            ch.textContent = app.title;
            const cd = document.createElement("p");
            cd.className = "field-hint";
            cd.textContent = app.desc || app.category;
            card.append(ch, cd);
            card.addEventListener("click", () => navigate(app.href));
            grid.appendChild(card);
          });
          pageHost.append(hero, sf, head, grid);
          return;
        }

        if (spec.page === "store") {
          const banner = document.createElement("div");
          banner.className = "banner is-accent";
          const bp = document.createElement("p");
          bp.textContent = "Autumn showcase: 20% off apparel & studio presets · Interactive Cart active.";
          const cartBadge = document.createElement("span");
          cartBadge.className = "badge";
          cartBadge.dataset.storeCart = "1";
          cartBadge.textContent = `Bag (${state.cart})`;
          banner.append(bp, cartBadge);

          const head = document.createElement("div");
          head.className = "section-heading";
          const hd = document.createElement("div");
          const h2 = document.createElement("h2");
          h2.textContent = "ftl Store — Featured Catalog";
          const hp = document.createElement("p");
          hp.textContent = "Filter items, add to bag, or open full store templates.";
          hd.append(h2, hp);
          const allBtn = document.createElement("button");
          allBtn.type = "button";
          allBtn.className = "btn btn-sm";
          allBtn.textContent = "All Shop Components";
          allBtn.addEventListener("click", () => navigate("components-shop.html"));
          head.append(hd, allBtn);

          const cats = document.createElement("div");
          cats.className = "cluster";
          [["all", "All"], ["tees", "Apparel"], ["audio", "Audio Tools"], ["bundles", "Theme Kits"]].forEach(([key, lbl]) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = `btn btn-sm${state.storeCat === key ? " btn-primary" : ""}`;
            b.textContent = lbl;
            b.addEventListener("click", () => {
              state.storeCat = key;
              renderBuiltinPage(spec);
            });
            cats.appendChild(b);
          });

          const ul = document.createElement("ul");
          ul.className = "product-grid";
          ul.style.setProperty("--product-min", "10rem");
          PRODUCTS.filter((p) => state.storeCat === "all" || p.cat === state.storeCat).forEach((prod) => {
            const li = document.createElement("li");
            li.className = "product";
            li.style.padding = "0.65rem";
            if (prod.badge) {
              const bd = document.createElement("span");
              bd.className = "badge badge-accent";
              bd.textContent = prod.badge;
              li.appendChild(bd);
            }
            const h3 = document.createElement("h3");
            h3.textContent = prod.name;
            const meta = document.createElement("p");
            meta.className = "product-meta";
            meta.textContent = prod.meta;
            const price = document.createElement("p");
            price.className = "price is-sm";
            price.textContent = prod.price;
            const addBtn = document.createElement("button");
            addBtn.type = "button";
            addBtn.className = "btn btn-sm";
            addBtn.textContent = "Add to Bag";
            addBtn.addEventListener("click", () => {
              state.cart += 1;
              cartBadge.textContent = `Bag (${state.cart})`;
              if (statusEl) statusEl.textContent = `Added ${prod.name} (${state.cart} in bag)`;
            });
            li.append(h3, meta, price, addBtn);
            ul.appendChild(li);
          });
          pageHost.append(banner, head, cats, ul);
          return;
        }

        if (spec.page === "search") {
          const q = (spec.query || "").trim().toLowerCase();
          const h2 = document.createElement("h2");
          h2.textContent = q ? `Search results for "${spec.query}"` : "App & Page Directory";
          const matches = APPS.filter((a) => !q || `${a.title} ${a.category} ${a.desc} ${a.href}`.toLowerCase().includes(q));
          const list = document.createElement("div");
          list.className = "browser-portal-grid";
          if (!matches.length) {
            const p = document.createElement("p");
            p.className = "field-hint";
            p.textContent = `No local pages matched "${spec.query}".`;
            pageHost.append(h2, p);
            return;
          }
          matches.slice(0, 24).forEach((app) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "card";
            card.style.textAlign = "start";
            card.style.padding = "0.6rem";
            const t = document.createElement("strong");
            t.textContent = app.title;
            const u = document.createElement("p");
            u.className = "field-hint";
            u.textContent = `${app.href} — ${app.category}`;
            card.append(t, u);
            card.addEventListener("click", () => navigate(app.href));
            list.appendChild(card);
          });
          pageHost.append(h2, list);
          return;
        }

        if (spec.page === "about") {
          const h2 = document.createElement("h2");
          h2.textContent = "ftl Web Browser";
          const p = document.createElement("p");
          p.textContent = `Active theme: ${document.documentElement?.dataset?.theme || "default"} · Built-in local & external frame navigator.`;
          const backHome = document.createElement("button");
          backHome.type = "button";
          backHome.className = "btn btn-sm btn-primary";
          backHome.textContent = "Go to Start Portal";
          backHome.addEventListener("click", () => navigate("ftl://home"));
          pageHost.append(h2, p, backHome);
          return;
        }

        const warn = document.createElement("div");
        warn.className = "banner";
        const wp = document.createElement("p");
        wp.textContent = `Blocked unsafe address scheme: ${spec.display}`;
        warn.appendChild(wp);
        pageHost.appendChild(warn);
      }

      function applySpec(spec) {
        if (addrIn) addrIn.value = spec.display;
        if (zoneEl) zoneEl.textContent = spec.zone || "Internet";
        if (titleEl && win) {
          const role = titleEl.closest?.("[data-os-role]");
          const winTitle = spec.title && spec.title !== "Internet Explorer" ? `${spec.title} - Internet Explorer` : "Internet Explorer";
          if (titleEl.classList?.contains?.("os-lbl")) titleEl.textContent = winTitle;
          if (!role) titleEl.textContent = winTitle;
        }
        const extTarget = spec.kind === "external" ? spec.href : (spec.kind === "local" ? `${spec.href.split("?")[0]}?${currentThemeQuery()}` : `marketing.html?${currentThemeQuery()}`);
        if (extLink) extLink.href = extTarget;
        if (extInfoBtn) extInfoBtn.href = extTarget;

        if (spec.kind === "builtin") {
          if (infoBar) infoBar.hidden = true;
          if (frame) {
            frame.hidden = true;
            frame.removeAttribute("src");
          }
          if (pageHost) pageHost.hidden = false;
          renderBuiltinPage(spec);
          if (statusEl) statusEl.textContent = "Done";
          updateNavButtons();
          return;
        }

        if (pageHost) pageHost.hidden = true;
        if (infoBar) infoBar.hidden = spec.kind !== "external";
        if (frame) {
          if (spec.kind === "external") {
            frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups");
            frame.src = spec.href;
          } else {
            frame.removeAttribute("sandbox");
            frame.src = buildAppIframeSrc(spec.href, spec.base, win?.dataset?.winKey || "browser");
          }
          frame.hidden = false;
        }
        if (statusEl) statusEl.textContent = `Opening ${spec.display}…`;
        updateNavButtons();
      }

      function navigate(input, opts = {}) {
        const spec = resolveBrowserUrl(input);
        if (opts.push !== false) {
          state.history = state.history.slice(0, state.index + 1);
          state.history.push(spec);
          state.index = state.history.length - 1;
        }
        applySpec(spec);
        return spec;
      }

      frame?.addEventListener("load", () => {
        if (statusEl) statusEl.textContent = "Done";
        window.__osThemeSync?.();
      });

      form?.addEventListener("submit", (e) => {
        e.preventDefault();
        navigate(addrIn?.value || "ftl://home");
      });
      backBtn?.addEventListener("click", () => {
        if (state.index > 0) {
          state.index -= 1;
          applySpec(state.history[state.index]);
        }
      });
      fwdBtn?.addEventListener("click", () => {
        if (state.index < state.history.length - 1) {
          state.index += 1;
          applySpec(state.history[state.index]);
        }
      });
      refreshBtn?.addEventListener("click", () => {
        if (state.index >= 0) applySpec(state.history[state.index]);
      });
      stopBtn?.addEventListener("click", () => {
        if (frame && !frame.hidden) {
          try { frame.contentWindow?.stop?.(); } catch (_) {}
        }
        if (statusEl) statusEl.textContent = "Stopped";
      });
      homeBtns.forEach((b) => b.addEventListener("click", () => navigate("ftl://home")));
      searchBtn?.addEventListener("click", () => navigate("ftl://search"));

      shell.addEventListener("click", (e) => {
        const navBtn = e.target?.closest?.("[data-browser-go-url]");
        if (navBtn) {
          navigate(navBtn.dataset.browserGoUrl);
          return;
        }
        const a = e.target?.closest?.("a[href]:not([data-browser-ext]):not([data-browser-ext-btn])");
        if (a) {
          const href = a.getAttribute("href");
          if (href) {
            e.preventDefault();
            navigate(href);
          }
        }
      });

      win?.querySelector(".menubar")?.addEventListener("click", (e) => {
        const urlBtn = e.target?.closest?.("[data-browser-go-url]");
        if (urlBtn) {
          navigate(urlBtn.dataset.browserGoUrl);
          return;
        }
        const openBtn = e.target?.closest?.("[data-open-target]");
        if (openBtn) {
          openBuiltIn(openBtn.dataset.openTarget);
          return;
        }
        const act = e.target?.closest?.("[data-browser-act]")?.dataset?.browserAct;
        if (!act) return;
        if (act === "home") navigate("ftl://home");
        else if (act === "open-store") navigate("ftl://store");
        else if (act === "back") backBtn?.click?.();
        else if (act === "forward") fwdBtn?.click?.();
        else if (act === "refresh") refreshBtn?.click?.();
        else if (act === "stop") stopBtn?.click?.();
        else if (act === "focus-addr") { addrIn?.focus?.(); addrIn?.select?.(); }
        else if (act === "copy") { try { navigator.clipboard?.writeText(addrIn?.value || ""); } catch (_) {} }
        else if (act === "ext" && extLink?.href) window.open?.(extLink.href, "_blank", "noopener");
        else if (act === "clear-history") {
          const cur = state.history[state.index] || resolveBrowserUrl("ftl://home");
          state.history = [cur];
          state.index = 0;
          updateNavButtons();
          if (statusEl) statusEl.textContent = "History cleared";
        }
      });

      const initialPage = shell.dataset.osBrowser === "store" ? "ftl://store" : "ftl://home";
      navigate(initialPage);
      instances.push({ win, shell, state, navigate });
    });

    window.osBrowser = {
      resolveUrl: resolveBrowserUrl,
      openUrl(url) {
        const target = instances[0];
        if (!target) return false;
        const winId = target.win?.querySelector?.(":scope > input.window-open")?.id || resolveBuiltInAlias("open-browser");
        openBuiltIn(winId, () => { target.navigate(url); });
        return true;
      },
      navigate(url) {
        return instances[0]?.navigate(url) || null;
      },
      getState() {
        const cur = instances[0];
        return cur ? { url: cur.state.history[cur.state.index]?.display || "", count: cur.state.history.length, index: cur.state.index } : null;
      },
    };
  }

  // --- Unified Command Prompt / Terminal Shell ----------------------------
  function initTerminal() {
    document.addEventListener("click", (e) => {
      if (e.target?.closest?.('[data-logon-cmd="1"]')) {
        const openCmd = () => openBuiltIn("open-cmd");
        if (typeof setTimeout === "function") setTimeout(openCmd, 0);
        else openCmd();
      }
    });

    const termRoot = document.querySelector("[data-os-terminal]") || document.getElementById("desk-terminal");
    const termOut = document.getElementById("term-out");
    const termIn = document.getElementById("term-in");
    if (!termIn || !termOut) return;

    const termWin = termIn.closest?.(".desktop-window");
    const prefixEl = termRoot?.querySelector?.("[data-term-prompt]");
    const DOS_COLORS = {
      "0": "#000000", "1": "#000080", "2": "#008000", "3": "#008080",
      "4": "#800000", "5": "#800080", "6": "#808000", "7": "#c0c0c0",
      "8": "#808080", "9": "#5555ff", "a": "#55ff55", "b": "#55ffff",
      "c": "#ff5555", "d": "#ff55ff", "e": "#ffff55", "f": "#ffffff",
    };
    const VFS_DIRS = {
      "": ["Documents", "Pictures", "System", "Apps", "quickstart.html", "readme.txt"],
      Documents: ["readme.txt", "theme-audit.md", "quickstart.html"],
      Pictures: ["bliss-sky.png", "tahoe-wave.png", "cyber-grid.png"],
      System: ["core.css", "desktop.css", "taskmgr.exe", "cmd.exe"],
      Apps: APPS.map((a) => a.href),
    };

    let cwd = "";
    const history = [];
    let histIdx = 0;
    let draft = "";

    function getPromptPrefix() {
      const fam = typeof getComputedStyle === "function" && document.body
        ? getComputedStyle(document.body).getPropertyValue("--os-family").trim()
        : "";
      if (fam === "mac") return `visitor@mac ${cwd ? `~/${cwd}` : "~"} %`;
      if (fam === "linux") return `visitor@ftl:${cwd ? `~/${cwd}` : "~"}$`;
      if (fam === "ios") return `mobile:${cwd || "~"} $`;
      if (fam === "scifi") return `SYS:${cwd ? `//${cwd}` : "//"}>`;
      return `C:\\${cwd ? `${cwd}\\` : ""}>`;
    }

    function syncPrompt() {
      if (prefixEl) prefixEl.textContent = getPromptPrefix();
    }
    syncPrompt();
    document.addEventListener("themechange", syncPrompt);

    function appendLine(text, cls = "") {
      if (typeof document.createElement !== "function") return;
      const d = document.createElement("div");
      d.className = "terminal-line" + (cls ? " " + cls : "");
      d.textContent = text;
      termOut.appendChild(d);
    }

    function runCommand(rawInput) {
      const raw = String(rawInput || "").trim();
      if (!raw) return [];
      history.push(raw);
      histIdx = history.length;
      draft = "";
      appendLine(`${getPromptPrefix()} ${raw}`, "is-cmd");

      const parts = raw.split(/\s+/);
      const op = parts[0].toLowerCase();
      const argStr = parts.slice(1).join(" ");
      const out = [];
      const emit = (t, cls = "") => { out.push(t); appendLine(t, cls); };

      if (op === "cls" || op === "clear") {
        termOut.textContent = "";
        return out;
      }
      if (op === "help" || op === "/?") {
        emit("Commands: dir/ls, cd <dir>, pwd, type/cat <file>, ver/uname,");
        emit("theme [slug], themes [filter], color [0a|1f|07], tasklist/ps,");
        emit("taskkill <win>, start/open <app|url>, tree, history, date, clear/cls, exit");
      } else if (op === "ver" || op === "uname") {
        const ds = document.documentElement?.dataset || {};
        emit(`Microsoft Windows XP [Version 5.1.2600] · ftl-themes (${ds.theme || "default"}${ds.variant ? `:${ds.variant}` : ""})`);
      } else if (op === "pwd") {
        emit(cwd ? `C:\\${cwd}` : "C:\\");
      } else if (op === "dir" || op === "ls") {
        const list = VFS_DIRS[cwd] || VFS_DIRS[""];
        if (!cwd) emit(" Directory of C:\\");
        else emit(` Directory of C:\\${cwd}`);
        emit(list.slice(0, 28).join("   "));
        if (list.length > 28) emit(`... (${list.length - 28} more entries)`, "is-muted");
      } else if (op === "cd") {
        const target = parts[1] || "";
        if (!target || target === "\\" || target === "/" || target === "~") {
          cwd = "";
        } else if (target === "..") {
          cwd = "";
        } else {
          const match = Object.keys(VFS_DIRS).find((k) => k.toLowerCase() === target.toLowerCase());
          if (match !== undefined) cwd = match;
          else emit(`The system cannot find the path specified: ${target}`, "is-err");
        }
        syncPrompt();
      } else if (op === "type" || op === "cat") {
        const f = (parts[1] || "").toLowerCase();
        if (!f) emit("Usage: type <filename>", "is-muted");
        else if (f === "readme.txt") {
          const np = document.getElementById("notepad-text")?.value;
          (np ? np.split("\n") : ["One markup, every desktop."]).forEach((l) => emit(l));
        } else if (f === "quickstart.html") {
          emit(`<html data-theme="${document.documentElement?.dataset?.theme || "winxp-luna"}">`);
          emit('<link rel="stylesheet" href="dist/core.css">');
          emit('<body class="app"> …plain HTML, any theme… </body>');
        } else if (f === "theme-audit.md") {
          emit("87 themes verified · CSS-before-JS · Zero Chromium");
        } else {
          emit(`File not found: ${parts[1]}`, "is-err");
        }
      } else if (op === "tree") {
        emit("C:\\.");
        Object.keys(VFS_DIRS).filter(Boolean).forEach((k) => {
          emit(`├───${k}`);
          VFS_DIRS[k].slice(0, 3).forEach((item) => emit(`│       ${item}`, "is-muted"));
        });
      } else if (op === "date" || op === "time") {
        emit(new Date().toLocaleString());
      } else if (op === "whoami") {
        emit(currentUserName());
      } else if (op === "hostname") {
        emit("FTL-WORKSTATION");
      } else if (op === "echo") {
        emit(argStr);
      } else if (op === "title" && termWin) {
        const t = termWin.querySelector(".window-title .os-lbl") || termWin.querySelector(".window-title");
        if (t && argStr) t.textContent = argStr;
      } else if (op === "history") {
        history.forEach((h, i) => emit(`${String(i + 1).padStart(3, " ")}  ${h}`));
      } else if (op === "themes") {
        const pk = document.getElementById("theme-picker");
        const q = (parts[1] || "").toLowerCase();
        if (pk?.options) {
          const vals = Array.from(pk.options).map((o) => o.value).filter((v) => v && (!q || v.toLowerCase().includes(q)));
          emit(vals.slice(0, 32).join("  ") || "No matching themes.");
        }
      } else if (op === "theme") {
        if (parts[1]) {
          const wanted = parts[1];
          const pk = document.getElementById("theme-picker");
          const ok = pk && Array.from(pk.options).some((o) => o.value === wanted);
          if (ok) {
            pk.value = wanted;
            pk.dispatchEvent(new Event("change"));
            emit(`Switched theme to ${wanted}`, "is-ok");
          } else {
            emit(`Unknown theme: '${wanted}' (try 'themes')`, "is-err");
          }
        } else {
          const ds = document.documentElement?.dataset || {};
          emit(`Active theme: ${ds.theme || "default"}${ds.variant ? `:${ds.variant}` : ""}`);
        }
      } else if (op === "color" && termRoot) {
        const code = (parts[1] || "").toLowerCase();
        if (!code || code === "07" || code === "reset") {
          termRoot.style.removeProperty("--terminal-bg");
          termRoot.style.removeProperty("--terminal-fg");
          termRoot.style.removeProperty("--terminal-cmd");
          termRoot.style.removeProperty("--terminal-prompt-fg");
          emit("Terminal colors reset to theme defaults.", "is-ok");
        } else if (/^[0-9a-f]{2}$/.test(code) && code[0] !== code[1]) {
          termRoot.style.setProperty("--terminal-bg", DOS_COLORS[code[0]]);
          termRoot.style.setProperty("--terminal-fg", DOS_COLORS[code[1]]);
          termRoot.style.setProperty("--terminal-cmd", DOS_COLORS[code[1]]);
          termRoot.style.setProperty("--terminal-prompt-fg", DOS_COLORS[code[1]]);
          emit(`Color set to ${code.toUpperCase()}`, "is-ok");
        } else {
          emit("Usage: color <2 hex digits, e.g. 0a, 1f, 07>", "is-muted");
        }
      } else if (op === "tasklist" || op === "ps") {
        const model = collectTaskModel();
        model.procRows.slice(0, 14).forEach((p) => {
          emit(`${p.name.padEnd(22, " ")} ${String(p.pid).padStart(5, " ")}  CPU:${String(p.cpu).padStart(2, "0")}%  ${p.memK} K`);
        });
      } else if (op === "taskkill" || op === "kill") {
        const q = argStr.toLowerCase();
        const model = collectTaskModel();
        const hit = model.appRows.find((r) => r.title.toLowerCase().includes(q));
        if (hit) {
          const cl = hit.win.querySelector(":scope > input.window-close");
          if (cl) { cl.checked = true; cl.dispatchEvent(new Event("change", { bubbles: true })); }
          emit(`SUCCESS: Sent termination signal to "${hit.title}".`, "is-ok");
        } else {
          emit(`ERROR: Process "${argStr}" not found.`, "is-err");
        }
      } else if (op === "start" || op === "open") {
        const target = parts[1] || "";
        const map = { calc: "open-calc", notepad: "open-notepad", taskmgr: "open-taskmgr", display: "open-display", explorer: "open-computer", browser: "open-browser", ie: "open-browser", iexplore: "open-browser" };
        if (map[target.toLowerCase()]) {
          openBuiltIn(map[target.toLowerCase()]);
          emit(`Started ${target}.`, "is-ok");
        } else if (/^https?:\/\//i.test(target) || /\.html$/i.test(target)) {
          if (window.osBrowser?.openUrl) window.osBrowser.openUrl(target);
          else open(target);
          emit(`Opened ${target} in browser.`, "is-ok");
        } else {
          emit(`Cannot start '${target}'. Try: notepad, taskmgr, display, explorer, browser, pricing.html`, "is-muted");
        }
      } else if (op === "ipconfig") {
        emit("Ethernet adapter Local Area Connection:");
        emit("   IP Address. . . . . . . . . . . . : 192.168.1.42");
        emit("   Subnet Mask . . . . . . . . . . . : 255.255.255.0");
      } else if (op === "ping") {
        const host = parts[1] || "localhost";
        emit(`Pinging ${host} with 32 bytes of data:`);
        emit(`Reply from 127.0.0.1: bytes=32 time<1ms TTL=128`, "is-ok");
      } else if (op === "exit" && termWin) {
        const cl = termWin.querySelector(":scope > input.window-close");
        if (cl) { cl.checked = true; cl.dispatchEvent(new Event("change", { bubbles: true })); }
      } else {
        emit(`'${op}' is not recognized as an internal or external command.`, "is-err");
      }
      termOut.scrollTop = termOut.scrollHeight;
      return out;
    }

    termRoot?.addEventListener("click", (e) => {
      if (e.target === termIn) return;
      const sel = window.getSelection?.()?.toString?.()?.trim?.();
      if (!sel) termIn.focus?.();
    });

    termIn.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const cmd = termIn.value;
        termIn.value = "";
        runCommand(cmd);
      } else if (e.key === "ArrowUp") {
        if (!history.length) return;
        e.preventDefault();
        if (histIdx === history.length) draft = termIn.value;
        histIdx = Math.max(0, histIdx - 1);
        termIn.value = history[histIdx] || "";
      } else if (e.key === "ArrowDown") {
        if (!history.length) return;
        e.preventDefault();
        histIdx = Math.min(history.length, histIdx + 1);
        termIn.value = histIdx === history.length ? draft : (history[histIdx] || "");
      } else if (e.key === "Tab") {
        e.preventDefault();
        const cur = termIn.value.trim().toLowerCase();
        if (!cur) return;
        const cmds = ["help", "dir", "cd", "pwd", "type", "ver", "theme", "themes", "color", "tasklist", "taskkill", "start", "tree", "history", "cls", "clear", "exit"];
        const hit = cmds.find((c) => c.startsWith(cur));
        if (hit) termIn.value = hit + " ";
      } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        termOut.textContent = "";
      } else if (e.ctrlKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        appendLine(`${getPromptPrefix()} ${termIn.value}^C`, "is-muted");
        termIn.value = "";
      }
    });

    window.osTerminal = { runCommand, getPromptPrefix, getHistory: () => history.slice() };
  }

  // --- Display Properties (Wallpaper, Theme Select, Screen Saver, PWA) ----
  const WP_KEY = "desktop-wallpaper";

  function initDisplayProps() {
    const isDesktopPropsPage = Boolean(
      document.getElementById("display-ok") ||
      document.getElementById("display-mode") ||
      (document.getElementById("display-cancel") && !document.getElementById("gallery-display-cancel"))
    );
    let saved = { wp: "", fit: "stretch" };
    try { saved = JSON.parse(localStorage.getItem(WP_KEY)) || saved; } catch (_) {}
    const fitSel = document.getElementById("display-mode");
    const wpRadios = () => document.querySelectorAll('input[name="wallpaper"]');

    const syncControls = (val, fit) => {
      wpRadios().forEach((r) => { r.checked = (r.value || "") === (val || ""); });
      if (fitSel && fit) {
        fitSel.value = fit;
        Array.from(fitSel.options || []).forEach((opt) => { opt.selected = opt.value === fit; });
      }
    };
    if (isDesktopPropsPage) syncControls(saved.wp, saved.fit);

    let snap = { ...saved, theme: document.documentElement?.dataset?.theme || "" };
    const takeSnap = () => {
      let cur = { wp: "", fit: "stretch" };
      try { cur = JSON.parse(localStorage.getItem(WP_KEY)) || cur; } catch (_) {}
      const ds = document.documentElement?.dataset || {};
      snap = {
        wp: cur.wp || "",
        fit: cur.fit || "stretch",
        theme: ds.theme + (ds.variant ? ":" + ds.variant : ""),
      };
    };

    const okBtn = document.getElementById("display-ok");
    const applyBtn = document.getElementById("display-apply");
    const cancelBtn = document.getElementById("display-cancel");
    const commitDisplay = () => {
      const checked = document.querySelector('input[name="wallpaper"]:checked');
      const val = checked?.value || "";
      const fit = fitSel?.value || "stretch";
      try { localStorage.setItem(WP_KEY, JSON.stringify({ wp: val, fit })); } catch (_) {}
      takeSnap();
    };
    if (isDesktopPropsPage) {
      applyBtn?.addEventListener("click", commitDisplay);
      okBtn?.addEventListener("click", commitDisplay);
      cancelBtn?.addEventListener("click", () => {
        syncControls(snap.wp, snap.fit);
        try { localStorage.setItem(WP_KEY, JSON.stringify({ wp: snap.wp, fit: snap.fit || "stretch" })); } catch (_) {}
        const pk = document.getElementById("theme-picker");
        if (pk && snap.theme && pk.value !== snap.theme) {
          pk.value = snap.theme;
          pk.dispatchEvent(new Event("change"));
        }
      });
      document.getElementById("open-display")?.addEventListener("change", (e) => {
        if (e.target.checked) takeSnap();
      });
    }

    // Mirror #display-theme-picker with #theme-picker once options load
    const pk = document.getElementById("theme-picker");
    const dp = document.getElementById("display-theme-picker");
    let snappedInitialTheme = false;
    const syncDisplayTheme = () => {
      if (dp && pk) dp.value = pk.value;
    };
    document.addEventListener("themechange", () => {
      if (!snappedInitialTheme && document.documentElement?.dataset?.theme) {
        snappedInitialTheme = true;
        takeSnap();
      }
      syncDisplayTheme();
    });
    if (pk && dp) {
      const mirror = () => {
        if (!pk.options?.length) return;
        dp.innerHTML = pk.innerHTML;
        dp.value = pk.value;
      };
      document.addEventListener("ftl:themes-loaded", mirror);
      mirror();
      pk.addEventListener("change", syncDisplayTheme);
      dp.addEventListener("change", () => {
        pk.value = dp.value;
        pk.dispatchEvent(new Event("change"));
      });
    }

    // Screen saver live preview overlay
    document.getElementById("saver-preview-btn")?.addEventListener("click", () => {
      const mode = document.getElementById("saver")?.value || "Starfield";
      if (mode === "(None)") return;
      const saverReturnFocus = document.activeElement || document.getElementById("saver-preview-btn") || null;
      const overlay = document.createElement("div");
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-label", `${mode} screen saver preview`);
      overlay.tabIndex = 0;
      overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:#020611;display:grid;place-items:center;";
      const canvas = document.createElement("canvas");
      canvas.width = window.innerWidth || 800;
      canvas.height = window.innerHeight || 600;
      canvas.style.cssText = "width:100%;height:100%;display:block;";
      const hint = document.createElement("span");
      hint.textContent = `${mode} — click or press any key to return`;
      hint.style.cssText = "position:fixed;bottom:1.25rem;left:50%;transform:translateX(-50%);padding:0.35rem 0.75rem;border-radius:999px;background:rgba(0,0,0,0.65);color:#e2e8f0;font:12px/1.3 sans-serif;";
      overlay.append(canvas, hint);
      document.body.appendChild(overlay);
      overlay.focus();

      const motion = document.documentElement?.dataset?.motion;
      const reduced = motion === "none" || motion === "reduced" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      const ctx = canvas.getContext?.("2d");
      let raf = 0;
      const stars = Array.from({ length: 140 }, () => ({
        x: (Math.random() - 0.5) * canvas.width,
        y: (Math.random() - 0.5) * canvas.height,
        z: Math.random() * 600 + 20,
      }));
      const cols = Math.floor(canvas.width / 18);
      const drops = Array.from({ length: cols }, () => Math.random() * 40);

      const draw = () => {
        if (!ctx) return;
        const w = canvas.width, h = canvas.height;
        if (mode === "Matrix") {
          ctx.fillStyle = "rgba(2, 12, 8, 0.14)";
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "#22c55e";
          ctx.font = "14px monospace";
          for (let i = 0; i < drops.length; i++) {
            const ch = String.fromCharCode(0x30A0 + ((i * 7 + Math.floor(drops[i])) % 96));
            ctx.fillText(ch, i * 18, drops[i] * 18);
            if (!reduced) {
              if (drops[i] * 18 > h && Math.random() > 0.975) drops[i] = 0;
              drops[i] += 0.65;
            }
          }
        } else {
          ctx.fillStyle = "#030712";
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = mode === "Mystify" ? "#60a5fa" : "#f8fafc";
          for (const st of stars) {
            if (!reduced) {
              st.z -= 5;
              if (st.z <= 2) st.z = 620;
            }
            const k = 220 / st.z;
            const px = w / 2 + st.x * k;
            const py = h / 2 + st.y * k;
            if (px >= 0 && px <= w && py >= 0 && py <= h) {
              const sz = Math.max(1.2, (1 - st.z / 620) * 3.5);
              ctx.fillRect(px, py, sz, sz);
            }
          }
        }
        if (!reduced) raf = requestAnimationFrame(draw);
      };
      draw();
      const closeOverlay = (ev) => {
        if (ev?.type === "keydown") {
          ev.preventDefault?.();
          ev.stopPropagation?.();
        }
        cancelAnimationFrame(raf);
        window.removeEventListener("keydown", closeOverlay, true);
        overlay.remove();
        saverReturnFocus?.focus?.();
      };
      overlay.addEventListener("pointerdown", closeOverlay);
      window.addEventListener("keydown", closeOverlay, true);
    });

    document.getElementById("saver-splash-btn")?.addEventListener("click", () => {
      const sp = document.getElementById("desk-boot-preview");
      if (sp && typeof window.playSplash === "function") window.playSplash(sp);
    });

    const updateSysInfo = () => {
      const ds = document.documentElement?.dataset || {};
      const st = document.getElementById("sys-theme-val");
      const sv = document.getElementById("sys-view-val");
      const sf = document.getElementById("sys-fold-val");
      if (st) st.textContent = ds.theme + (ds.variant ? ` (${ds.variant})` : "");
      if (sv) sv.textContent = `${window.innerWidth}×${window.innerHeight}`;
      if (sf) sf.textContent = ds.foldMode ? `${ds.foldMode} (${ds.foldPosture || "continuous"})` : "Single screen";
    };
    updateSysInfo();
    document.addEventListener("themechange", updateSysInfo);
    window.addEventListener("resize", updateSysInfo);
    document.getElementById("pwa-clear-cache")?.addEventListener("click", async () => {
      const n = await window.osPwa?.clearCaches?.();
      const el = document.querySelector("[data-pwa-status]");
      if (el) el.textContent = `Cleared ${n || 0} offline cache bucket(s)`;
    });
  }

  // --- Calculator Mini-App ------------------------------------------------
  function initCalculator() {
    const pad = document.getElementById("calc-pad");
    const disp = document.getElementById("calc-display");
    if (!pad || !disp) return;
    let cur = "0", prev = null, op = null, fresh = true;
    const render = () => { disp.value = cur; };
    const compute = (a, b, sym) => {
      if (sym === "+") return a + b;
      if (sym === "-") return a - b;
      if (sym === "*") return a * b;
      if (sym === "/") return b === 0 ? NaN : a / b;
      return b;
    };
    const press = (k) => {
      if (/^[0-9]$/.test(k)) {
        cur = fresh || cur === "0" ? k : (cur.length < 16 ? cur + k : cur);
        fresh = false;
      } else if (k === ".") {
        if (fresh) { cur = "0."; fresh = false; }
        else if (!cur.includes(".")) cur += ".";
      } else if (k === "C") {
        cur = "0"; prev = null; op = null; fresh = true;
      } else if (k === "neg") {
        if (cur === "Error") { cur = "0"; fresh = true; }
        else if (cur !== "0") cur = cur.startsWith("-") ? cur.slice(1) : "-" + cur;
      } else if (k === "%") {
        if (cur === "Error") { cur = "0"; fresh = true; }
        else { cur = String(parseFloat(cur || "0") / 100); fresh = true; }
      } else if (["+", "-", "*", "/"].includes(k)) {
        if (cur === "Error") return;
        const parsed = parseFloat(cur || "0");
        const val = Number.isFinite(parsed) ? parsed : 0;
        if (prev !== null && op && !fresh) {
          const res = compute(prev, val, op);
          if (!Number.isFinite(res)) {
            cur = "Error"; prev = null; op = null; fresh = true;
            render();
            return;
          }
          cur = String(Number(res.toPrecision(12)));
          prev = res;
        } else {
          prev = val;
        }
        op = k;
        fresh = true;
      } else if (k === "=") {
        if (cur === "Error") return;
        if (prev !== null && op) {
          const res = compute(prev, parseFloat(cur || "0"), op);
          cur = Number.isFinite(res) ? String(Number(res.toPrecision(12))) : "Error";
          prev = null; op = null; fresh = true;
        }
      }
      render();
    };
    pad.addEventListener("click", (e) => {
      const btn = e.target?.closest?.("button[data-k]");
      if (btn) press(btn.dataset.k);
    });
  }

  // --- Notepad Menubar Wiring ---------------------------------------------
  function initNotepadMenu() {
    const win = document.getElementById("open-notepad")?.closest(".desktop-window");
    const ta = document.getElementById("notepad-text");
    const titleEl = document.getElementById("title-notepad");
    if (!win || !ta) return;
    let wrap = true;
    win.querySelector(".menubar")?.addEventListener("click", async (e) => {
      const item = e.target?.closest?.("button[role]");
      if (!item || item.closest(".has-submenu") && item.parentElement.querySelector(":scope > ul")) return;
      const lbl = (item.textContent || "").toLowerCase();
      if (lbl.startsWith("new")) {
        ta.value = "";
        if (titleEl) titleEl.textContent = "Untitled - Notepad";
        ta.dispatchEvent(new Event("input"));
      } else if (lbl.startsWith("save")) {
        const blob = new Blob([ta.value], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "readme.txt"; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else if (lbl.startsWith("print")) {
        window.print?.();
      } else if (lbl.startsWith("copy")) {
        try { await navigator.clipboard?.writeText(ta.value.slice(ta.selectionStart, ta.selectionEnd) || ta.value); } catch (_) {}
      } else if (lbl.includes("word wrap")) {
        wrap = !wrap;
        item.setAttribute("aria-checked", wrap ? "true" : "false");
        ta.style.whiteSpace = wrap ? "pre-wrap" : "pre";
      } else if (lbl.startsWith("find")) {
        const idx = ta.value.toLowerCase().indexOf("theme");
        if (idx >= 0) { ta.focus(); ta.setSelectionRange(idx, idx + 5); }
      } else if (lbl.includes("about")) {
        ta.setRangeText(`\n[ftl-themes Notepad — ${document.documentElement.dataset.theme || "default"}]`, ta.value.length, ta.value.length, "end");
        ta.dispatchEvent(new Event("input"));
      }
    });
  }

  // --- Extensions A & B: Window Switcher, Quick Launcher, Shortcuts & Tray ---
  const BUILTINS = [
    { type: "builtin", title: "Web Browser", hint: "Internet", open: resolveBuiltInAlias("open-browser"), icon: "globe" },
    { type: "builtin", title: "My Computer", hint: "Explorer", open: "open-computer", icon: "device-desktop" },
    { type: "builtin", title: "Display Properties", hint: "Appearance & Themes", open: "open-display", icon: "settings" },
    { type: "builtin", title: "readme.txt - Notepad", hint: "Text editor", open: "open-notepad", icon: "file-text" },
    { type: "builtin", title: "Terminal", hint: "Shell", open: resolveBuiltInAlias("open-terminal"), icon: "terminal" },
    { type: "builtin", title: "Task Manager", hint: "Processes", open: resolveBuiltInAlias("open-taskman"), icon: "activity" },
    { type: "builtin", title: "CD Player", hint: "Audio", open: "open-player", icon: "disc" },
    { type: "builtin", title: "Calculator", hint: "Utility", open: "open-calc", icon: "table" },
  ];

  function getOpenWindows() {
    const wins = [];
    stage.querySelectorAll(".desktop-window").forEach((win) => {
      const closed = win.querySelector(":scope > input.window-close:checked");
      if (closed) return;
      const isMin = Boolean(win.querySelector(":scope > input.window-minimize:checked"));
      const isActive = Boolean(win.querySelector(":scope > input.window-app:checked")) || win.classList?.contains?.("is-active");
      const title = win.querySelector(".window-title")?.textContent || win.getAttribute("aria-label") || "Window";
      const iconUse = win.querySelector(".modal-header use");
      const iconHref = iconUse?.getAttribute?.("href") || "";
      const icon = iconHref.includes("#icon-") ? iconHref.split("#icon-")[1] : "file";
      wins.push({ win, title, isMin, isActive, icon });
    });
    return wins;
  }

  function syncWindowSwitcher() {
    const listEl = document.getElementById("desk-switcher-list");
    if (!listEl || typeof document.createElement !== "function") return;
    const emptyEl = document.querySelector("#desk-switcher [data-switcher-empty]");
    const wins = getOpenWindows();
    listEl.textContent = "";
    wins.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "window-switcher-item" + (item.isActive ? " is-active" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", item.isActive ? "true" : "false");
      btn.dataset.winIdx = String(idx);
      const icon = makeSvgIcon(item.icon);
      const label = document.createElement("span");
      label.textContent = item.title + (item.isMin ? " (Min)" : "");
      btn.append(icon, label);
      btn.addEventListener("click", () => {
        switcherActivated = true;
        try { document.getElementById("desk-switcher")?.hidePopover?.(); } catch (_) {}
        focusWindow(item.win);
      });
      listEl.appendChild(btn);
    });
    if (emptyEl) emptyEl.hidden = wins.length > 0;
  }

  function cycleSwitcher(step = 1) {
    const listEl = document.getElementById("desk-switcher-list");
    if (!listEl) return;
    const items = Array.from(listEl.querySelectorAll(".window-switcher-item"));
    if (!items.length) return;
    let cur = items.findIndex((el) => el.classList?.contains?.("is-active"));
    if (cur < 0) cur = 0;
    const nextIdx = (cur + step + items.length) % items.length;
    items.forEach((el, i) => {
      const active = i === nextIdx;
      el.classList?.toggle?.("is-active", active);
      el.setAttribute?.("aria-selected", active ? "true" : "false");
    });
    items[nextIdx]?.focus?.();
  }

  let switcherReturnFocus = null;
  let switcherActivated = false;
  let switcherJustSynced = false;

  function openSwitcher() {
    const pop = document.getElementById("desk-switcher");
    if (!pop) return false;
    const alreadyOpen = Boolean(pop.matches?.(":popover-open"));
    if (!alreadyOpen) {
      switcherReturnFocus = document.activeElement || null;
      switcherActivated = false;
      switcherJustSynced = true;
      ["start-menu", "desk-context-menu", "os-ctx-menu", "tray-notifs", "tray-quick"].forEach((id) => {
        try { document.getElementById(id)?.hidePopover?.(); } catch (_) {}
      });
      syncWindowSwitcher();
      pop.showPopover?.();
      const firstActive = pop.querySelector(".window-switcher-item.is-active") || pop.querySelector(".window-switcher-item");
      if (firstActive) firstActive.focus?.();
      else {
        if (!pop.hasAttribute?.("tabindex")) pop.setAttribute?.("tabindex", "-1");
        pop.focus?.();
      }
    } else {
      cycleSwitcher(1);
    }
    return true;
  }

  function getLauncherCatalog() {
    const entries = BUILTINS.slice();
    APPS.forEach((a) => {
      entries.push({ type: "app", title: a.title, hint: a.category, href: a.href, icon: a.icon || "file" });
    });
    const picker = document.getElementById("theme-picker");
    if (picker && picker.options) {
      Array.from(picker.options).forEach((opt) => {
        if (!opt.value) return;
        entries.push({ type: "theme", title: `Theme: ${opt.textContent}`, hint: opt.value, value: opt.value, icon: "palette" });
      });
    }
    return entries;
  }

  let refreshCommandList = null;
  let cmdReturnFocus = null;
  let cmdActivated = false;

  function openCommandPalette(returnTarget) {
    const dlg = document.getElementById("desk-command");
    const cmdIn = document.getElementById("desk-cmd-input");
    const cmdList = document.getElementById("desk-cmd-list");
    if (!dlg || !cmdIn || !cmdList) return false;
    const sc = document.getElementById("desk-shortcuts");
    if (sc?.open) sc.close?.();
    if (!dlg.open) {
      cmdReturnFocus = returnTarget || document.activeElement || null;
      cmdActivated = false;
      cmdIn.setAttribute?.("aria-expanded", "true");
      dlg.showModal?.();
    }
    cmdIn.value = "";
    if (typeof refreshCommandList === "function") refreshCommandList();
    else cmdIn.dispatchEvent?.(new Event("input", { bubbles: true }));
    cmdIn.focus?.();
    return true;
  }

  function initQuickOverlays() {
    const cmdBtn = document.getElementById("desk-cmd-btn");
    const trayCmdBtn = document.getElementById("tray-cmd-open");
    const dlg = document.getElementById("desk-command");
    const cmdIn = document.getElementById("desk-cmd-input");
    const cmdList = document.getElementById("desk-cmd-list");
    const switcher = document.getElementById("desk-switcher");
    const notifsBox = document.getElementById("tray-notifs");
    const notifBadge = document.getElementById("tray-notif-count");
    const quickBox = document.getElementById("tray-quick");

    cmdBtn?.addEventListener("click", () => { hideStartMenu(); openCommandPalette(cmdBtn); });
    trayCmdBtn?.addEventListener("click", () => {
      const invoker = document.querySelector('[popovertarget="tray-quick"]') || document.activeElement;
      try { quickBox?.hidePopover?.(); } catch (_) {}
      openCommandPalette(invoker);
    });
    quickBox?.addEventListener("click", (e) => {
      const btn = e.target?.closest?.("[data-open-target]");
      if (btn?.dataset?.openTarget) {
        try { quickBox?.hidePopover?.(); } catch (_) {}
        openBuiltIn(btn.dataset.openTarget);
      }
    });

    if (notifsBox) {
      const syncNotifs = () => {
        const rows = notifsBox.querySelectorAll(".notification");
        const unread = notifsBox.querySelectorAll(".notification.is-unread").length;
        if (notifBadge) {
          notifBadge.textContent = String(unread);
          notifBadge.hidden = unread === 0;
        }
        const emptyEl = notifsBox.querySelector("[data-notif-empty]");
        if (emptyEl) emptyEl.hidden = rows.length > 0;
      };
      const activateNotif = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        const clearBtn = e.target?.closest?.("[data-clear-notifs]");
        if (clearBtn) {
          notifsBox.querySelectorAll(".notification").forEach((n) => n.remove());
          syncNotifs();
          return;
        }
        const row = e.target?.closest?.(".notification");
        if (row) {
          if (e.type === "keydown") e.preventDefault();
          row.classList?.remove?.("is-unread");
          row.querySelector?.(".visually-hidden")?.remove?.();
          syncNotifs();
        }
      };
      notifsBox.addEventListener("click", activateNotif);
      notifsBox.addEventListener("keydown", activateNotif);
      syncNotifs();
    }

    if (switcher) {
      switcher.addEventListener("beforetoggle", (e) => {
        if (e.newState === "open" && !switcherReturnFocus) {
          switcherReturnFocus = document.activeElement || null;
          switcherActivated = false;
        }
      });
      switcher.addEventListener("toggle", (e) => {
        if (e.newState === "open") {
          switcherActivated = false;
          if (switcherJustSynced) {
            switcherJustSynced = false;
            return;
          }
          syncWindowSwitcher();
          const firstActive = switcher.querySelector(".window-switcher-item.is-active") || switcher.querySelector(".window-switcher-item");
          if (firstActive) firstActive.focus?.();
          else {
            if (!switcher.hasAttribute?.("tabindex")) switcher.setAttribute?.("tabindex", "-1");
            switcher.focus?.();
          }
        } else if (e.newState === "closed") {
          const ret = switcherReturnFocus;
          const wasAct = switcherActivated;
          switcherReturnFocus = null;
          switcherActivated = false;
          switcherJustSynced = false;
          if (!wasAct) ret?.focus?.();
        }
      });
      switcher.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); cycleSwitcher(1); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); cycleSwitcher(-1); }
        else if (e.key === "Enter") {
          const focused = document.activeElement?.closest?.(".window-switcher-item");
          const active = focused || switcher.querySelector(".window-switcher-item.is-active");
          if (active) { e.preventDefault(); active.click(); }
        } else if (e.key === "Escape") {
          try { switcher.hidePopover?.(); } catch (_) {}
        }
      });
    }

    if (dlg && cmdIn && cmdList) {
      let currentMatches = [];
      let selectedIdx = 0;

      const closeCmd = (restoringFocus) => {
        cmdIn.setAttribute?.("aria-expanded", "false");
        if (dlg.open) dlg.close?.();
        if (restoringFocus && !cmdActivated && cmdReturnFocus) {
          cmdReturnFocus.focus?.();
        }
        cmdReturnFocus = null;
      };

      const setSelected = (idx) => {
        const opts = Array.from(cmdList.querySelectorAll('[role="option"]'));
        if (!opts.length) {
          selectedIdx = -1;
          cmdIn.removeAttribute?.("aria-activedescendant");
          return;
        }
        selectedIdx = ((idx % opts.length) + opts.length) % opts.length;
        opts.forEach((o, i) => o.setAttribute("aria-selected", i === selectedIdx ? "true" : "false"));
        const active = opts[selectedIdx];
        if (active?.id) cmdIn.setAttribute("aria-activedescendant", active.id);
        active?.scrollIntoView?.({ block: "nearest" });
      };

      const activateItem = (entry) => {
        if (!entry) return;
        cmdActivated = true;
        closeCmd(false);
        if (entry.type === "builtin") {
          openBuiltIn(entry.open);
        } else if (entry.type === "app") {
          open(entry.href);
        } else if (entry.type === "theme") {
          const pk = document.getElementById("theme-picker");
          if (pk) {
            pk.value = entry.value;
            pk.dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
      };

      dlg.addEventListener("close", () => {
        cmdIn.setAttribute?.("aria-expanded", "false");
        if (!cmdActivated && cmdReturnFocus) cmdReturnFocus.focus?.();
        cmdReturnFocus = null;
      });

      const renderCmdList = () => {
        const q = (cmdIn.value || "").trim().toLowerCase();
        const catalog = getLauncherCatalog();
        currentMatches = catalog
          .filter((item) => !q || item.title.toLowerCase().includes(q) || (item.hint || "").toLowerCase().includes(q))
          .slice(0, 36);
        cmdList.textContent = "";
        if (!currentMatches.length) {
          const empty = document.createElement("div");
          empty.className = "command-empty";
          empty.textContent = `No matches for "${cmdIn.value}"`;
          cmdList.appendChild(empty);
          setSelected(-1);
          return;
        }
        const ul = document.createElement("ul");
        ul.setAttribute("role", "group");
        ul.setAttribute("aria-label", "Results");
        currentMatches.forEach((entry, idx) => {
          const li = document.createElement("li");
          li.setAttribute("role", "option");
          li.id = `desk-cmd-opt-${idx}`;
          li.dataset.cmdIdx = String(idx);
          li.setAttribute("aria-selected", idx === 0 ? "true" : "false");
          li.appendChild(makeSvgIcon(entry.icon));
          const titleSpan = document.createElement("span");
          titleSpan.textContent = entry.title;
          const hintSpan = document.createElement("span");
          hintSpan.className = "command-hint";
          hintSpan.textContent = entry.hint || "";
          li.append(titleSpan, hintSpan);
          ul.appendChild(li);
        });
        cmdList.appendChild(ul);
        setSelected(0);
      };

      refreshCommandList = renderCmdList;
      cmdIn.addEventListener("input", renderCmdList);
      cmdIn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); setSelected(selectedIdx + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setSelected(selectedIdx - 1); }
        else if (e.key === "Enter" && selectedIdx >= 0 && currentMatches[selectedIdx]) {
          e.preventDefault();
          activateItem(currentMatches[selectedIdx]);
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeCmd(true);
        }
      });
      cmdList.addEventListener("click", (e) => {
        const opt = e.target?.closest?.('[role="option"]');
        if (!opt) return;
        const entry = currentMatches[Number(opt.dataset.cmdIdx)];
        activateItem(entry);
      });
      renderCmdList();
    }

    document.addEventListener("keydown", (e) => {
      const ae = document.activeElement;
      const tag = (ae?.tagName || "").toUpperCase();
      const typing = /INPUT|TEXTAREA|SELECT/.test(tag) || Boolean(ae?.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        hideStartMenu();
        openCommandPalette();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "q" || e.key === "Q")) {
        e.preventDefault();
        openSwitcher();
        return;
      }
      if (e.key === "?" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (dlg?.open) return;
        const sc = document.getElementById("desk-shortcuts");
        if (sc && !sc.open) {
          e.preventDefault();
          hideStartMenu();
          sc.showModal?.();
        }
      }
    });
  }

  // --- In-OS Sub-Themes & OS Environment Links ----------------------------
  const OS_SHOWCASE = [
    { slug: "winxp-luna", short: "Windows XP" },
    { slug: "win7-aero", short: "Windows 7" },
    { slug: "windows95", short: "Windows 95" },
    { slug: "fluent", short: "Fluent (Win 11)" },
    { slug: "aqua", short: "macOS Aqua" },
    { slug: "liquid-glass", short: "Liquid Glass" },
    { slug: "imac-g3", short: "iMac G3 (OS 9)" },
    { slug: "ios-flat", short: "iOS" },
    { slug: "ios-skeuomorphic", short: "iOS 6 Classic" },
    { slug: "adwaita", short: "GNOME Adwaita" },
    { slug: "msdos", short: "MS-DOS" },
    { slug: "alienware", short: "AlienGUIse" },
    { slug: "blue-future", short: "Blue Future OS" },
  ];

  function applyThemeSelection(slug, variant) {
    if (!slug) return false;
    const val = variant ? `${slug}:${variant}` : slug;
    const pk = document.getElementById("theme-picker");
    if (pk && Array.from(pk.options || []).some((o) => o.value === val)) {
      pk.value = val;
      pk.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    if (typeof window.__osSwitchTheme === "function") {
      window.__osSwitchTheme(val);
      return true;
    }
    return false;
  }

  let cachedThemeList = null;
  function loadThemesMeta() {
    if (Array.isArray(window.__ftlThemes) && window.__ftlThemes.length) {
      cachedThemeList = window.__ftlThemes;
      return Promise.resolve(cachedThemeList);
    }
    if (cachedThemeList) return Promise.resolve(cachedThemeList);
    if (typeof fetch !== "function") return Promise.resolve([]);
    return fetch("dist/themes.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (Array.isArray(list) && list.length) cachedThemeList = list;
        return cachedThemeList || [];
      })
      .catch(() => []);
  }

  function makeMenuRadio(label, slug, variant, activeSlug, activeVariant, extraAttr) {
    const li = document.createElement("li");
    li.setAttribute("role", "none");
    if (extraAttr) li.dataset[extraAttr] = "1";
    const btn = document.createElement("button");
    btn.setAttribute("role", "menuitemradio");
    btn.type = "button";
    const isChecked = slug === activeSlug && (variant || "") === (activeVariant || "");
    btn.setAttribute("aria-checked", isChecked ? "true" : "false");
    btn.dataset.osTheme = slug;
    btn.dataset.osVariant = variant || "";
    btn.appendChild(makeSvgIcon(isChecked ? "check" : "palette"));
    const span = document.createElement("span");
    span.textContent = label;
    btn.appendChild(span);
    li.appendChild(btn);
    return li;
  }

  function makeOsChip(label, slug, variantId, active) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-sm";
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.dataset.themeChip = variantId ? `${slug}:${variantId}` : slug;
    btn.dataset.osTheme = slug;
    btn.dataset.osVariant = variantId || "";
    btn.textContent = label;
    return btn;
  }

  function initOsThemeLinks() {
    const varBox = document.getElementById("display-variants");
    const varWrap = document.getElementById("display-variants-wrap");
    const osBox = document.getElementById("display-os-links");
    const bindChipClick = (container) => {
      if (!container || container.dataset.osBound) return;
      container.dataset.osBound = "1";
      container.addEventListener("click", (e) => {
        const btn = e.target?.closest?.("button[data-os-theme]");
        if (btn) applyThemeSelection(btn.dataset.osTheme, btn.dataset.osVariant || "");
      });
    };
    bindChipClick(varBox);
    bindChipClick(osBox);

    const renderAll = (list) => {
      if (!Array.isArray(list) || !list.length || typeof document.createElement !== "function") return;
      const bySlug = new Map(list.map((t) => [t.slug, t]));
      const ds = document.documentElement?.dataset || {};
      const activeSlug = ds.theme || "winxp-luna";
      const activeVariant = ds.variant || "";
      const activeEntry = bySlug.get(activeSlug);

      // 1. Display Properties -> Sub-theme variants for active theme
      if (varBox) {
        varBox.textContent = "";
        const variants = activeEntry?.variants || [];
        if (varWrap) varWrap.hidden = variants.length === 0;
        if (variants.length) {
          [{ id: "", label: "Default" }, ...variants].forEach((v) => {
            varBox.appendChild(makeOsChip(v.label, activeSlug, v.id, (v.id || "") === activeVariant));
          });
        }
      }

      // 2. Display Properties -> OS Environments (build once, then flip aria-pressed)
      if (osBox) {
        if (!osBox.dataset.osBuilt) {
          osBox.dataset.osBuilt = "1";
          OS_SHOWCASE.forEach((os) => {
            if (bySlug.has(os.slug)) osBox.appendChild(makeOsChip(os.short, os.slug, "", activeSlug === os.slug));
          });
        } else {
          osBox.querySelectorAll?.("button[data-os-theme]").forEach((btn) => {
            btn.setAttribute("aria-pressed", btn.dataset.osTheme === activeSlug ? "true" : "false");
          });
        }
      }

      // 3. Start Menu / Apple Menu -> "OS & Sub-themes" submenu
      const places = document.querySelector("#start-menu .start-menu-places");
      if (places) {
        let holder = places.querySelector("li[data-os-switcher]");
        if (!holder) {
          holder = document.createElement("li");
          holder.setAttribute("role", "none");
          holder.className = "has-submenu";
          holder.dataset.osSwitcher = "1";
          const trig = document.createElement("button");
          trig.setAttribute("role", "menuitem");
          trig.setAttribute("aria-haspopup", "menu");
          trig.type = "button";
          trig.appendChild(makeSvgIcon("palette"));
          const labelSpan = document.createElement("span");
          labelSpan.textContent = "OS & Sub-themes";
          trig.appendChild(labelSpan);
          const sub = document.createElement("ul");
          sub.setAttribute("role", "menu");
          sub.setAttribute("aria-label", "Switch OS and sub-themes");
          OS_SHOWCASE.forEach((os) => {
            const entry = bySlug.get(os.slug);
            if (!entry) return;
            if (!entry.variants || !entry.variants.length) {
              sub.appendChild(makeMenuRadio(os.short, os.slug, "", activeSlug, activeVariant));
              return;
            }
            const osLi = document.createElement("li");
            osLi.setAttribute("role", "none");
            osLi.className = "has-submenu";
            const osBtn = document.createElement("button");
            osBtn.setAttribute("role", "menuitem");
            osBtn.setAttribute("aria-haspopup", "menu");
            osBtn.type = "button";
            osBtn.appendChild(makeSvgIcon("palette"));
            const osTxt = document.createElement("span");
            osTxt.textContent = `${os.short} (${entry.variants.length + 1})`;
            osBtn.appendChild(osTxt);
            const varMenu = document.createElement("ul");
            varMenu.setAttribute("role", "menu");
            varMenu.setAttribute("aria-label", `${os.short} sub-themes`);
            varMenu.appendChild(makeMenuRadio(`${os.short} (Default)`, os.slug, "", activeSlug, activeVariant));
            entry.variants.forEach((v) => {
              varMenu.appendChild(makeMenuRadio(v.label, os.slug, v.id, activeSlug, activeVariant));
            });
            osLi.append(osBtn, varMenu);
            sub.appendChild(osLi);
          });
          holder.append(trig, sub);
          holder.addEventListener("click", (e) => {
            const btn = e.target?.closest?.("button[data-os-theme]");
            if (btn) {
              applyThemeSelection(btn.dataset.osTheme, btn.dataset.osVariant || "");
              hideStartMenu();
            }
          });
          const cpItem = places.querySelector(':scope > li:has([data-open-target="open-display"], label[for="open-display"])') ||
            places.querySelector('[data-open-target="open-display"], label[for="open-display"]')?.closest("li");
          if (cpItem && cpItem.parentElement === places) places.insertBefore(holder, cpItem);
          else places.prepend(holder);
        }

        const subMenu = holder.querySelector(":scope > ul");
        if (subMenu) {
          subMenu.querySelectorAll?.("button[data-os-theme]").forEach((btn) => {
            const on = btn.dataset.osTheme === activeSlug && (btn.dataset.osVariant || "") === activeVariant;
            btn.setAttribute("aria-checked", on ? "true" : "false");
          });
        }
      }
      window.applyIconTheme?.(activeSlug);
    };

    loadThemesMeta().then(renderAll);
    document.addEventListener("ftl:themes-loaded", () => loadThemesMeta().then(renderAll));
    document.addEventListener("themechange", () => loadThemesMeta().then(renderAll));
  }

  initStartMenu();
  initDisplayProps();
  initCalculator();
  initNotepadMenu();
  initQuickOverlays();
  initOsThemeLinks();
  initBrowser();
  initTerminal();
  initTaskManager();
  syncTaskManager();

  window.osDesktopApps = {
    APPS,
    OS_SHOWCASE,
    open,
    openBuiltIn,
    focusWindow,
    applyTheme: applyThemeSelection,
    syncTaskManager,
    syncWindowSwitcher,
    openSwitcher,
    openCommandPalette,
    showItemProperties,
  };
})();
