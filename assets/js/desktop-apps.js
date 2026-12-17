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
    ["start-menu", "desk-context-menu", "tray-notifs", "tray-quick", "desk-switcher"].forEach((id) => {
      try { document.getElementById(id)?.hidePopover?.(); } catch (_) {}
    });
  }

  function openBuiltIn(visId, afterOpen) {
    const openRadio = document.getElementById(visId);
    if (!openRadio) return false;
    openRadio.checked = true;
    openRadio.dispatchEvent(new Event("change", { bubbles: true }));
    const win = openRadio.closest(".desktop-window");
    win?.removeAttribute("data-minimized");
    if (win) {
      window.ftlWindows?.focus?.(win);
      window.ftlWindows?.clamp?.(win);
    }
    hideStartMenu();
    if (visId === "open-terminal") document.getElementById("term-in")?.focus?.();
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

  // Receive focus pings from inside child iframes
  window.addEventListener("message", (e) => {
    const curOrigin = window.location?.origin || "";
    if (curOrigin && curOrigin !== "null") {
      if (!e || e.origin !== curOrigin) return;
    } else if (e && e.origin && e.origin !== "null") {
      return;
    }
    const d = e?.data;
    if (!d || d.type !== "os:focus" || !d.win) return;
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
      if (t.id === "open-terminal") document.getElementById("term-in")?.focus?.();
      syncTaskManager();
    } else if (t.matches?.(".window-close")) {
      syncTaskManager();
    }
  });

  // Intercept plain-click HTML demo links inside the desktop shell and spawn in-window
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target?.closest?.(".desktop a[href]");
    if (!a || a.hasAttribute("data-external") || a.getAttribute("target") === "_blank") return;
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
          { title: "My Computer", open: "open-computer", icon: "device-desktop", sub: "Explorer" },
          { title: "Control Panel / Display", open: "open-display", icon: "settings", sub: "Personalization" },
          { title: "Notepad", open: "open-notepad", icon: "file-text", sub: "Text editor" },
          { title: "Terminal / Command Prompt", open: "open-terminal", icon: "terminal", sub: "Shell" },
          { title: "Task Manager", open: "open-taskman", icon: "activity", sub: "Processes" },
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

  // --- Live Task Manager Sync ---------------------------------------------
  function syncTaskManager() {
    const tbody = document.querySelector("#taskman-table tbody");
    const statusCount = document.getElementById("tm-procs");
    if (!tbody || typeof document.createElement !== "function") return;
    tbody.textContent = "";
    const rows = [];
    stage.querySelectorAll(".desktop-window").forEach((win) => {
      const isClosed = win.querySelector(":scope > input.window-close:checked");
      if (isClosed) return;
      const isMin = Boolean(win.querySelector(":scope > input.window-minimize:checked"));
      const title = win.querySelector(".window-title")?.textContent || win.getAttribute("aria-label") || "Window";
      rows.push({ win, title, isMin });
    });
    const sysRows = [
      { proc: "explorer.exe", cpu: "4%", mem: "42 MB", fixed: true },
      { proc: "theme-compositor", cpu: "12%", mem: "68 MB", fixed: true },
      { proc: "pwa-worker", cpu: "1%", mem: "14 MB", fixed: true },
    ];
    rows.forEach((r, idx) => {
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
        const nextRowIdx = Math.max(0, Math.min(idx, rows.length - 2));
        const closeRadio = r.win.querySelector(":scope > input.window-close");
        if (closeRadio) {
          closeRadio.checked = true;
          closeRadio.dispatchEvent(new Event("change", { bubbles: true }));
        }
        const remainingBtns = tbody.querySelectorAll("button");
        const nextTarget = remainingBtns[nextRowIdx * 2] || document.getElementById("taskman-table");
        if (nextTarget === document.getElementById("taskman-table") && nextTarget && !nextTarget.hasAttribute?.("tabindex")) {
          nextTarget.setAttribute?.("tabindex", "-1");
        }
        nextTarget?.focus?.();
      });
      tdAct.append(focusBtn, endBtn);
      tr.append(tdName, tdCpu, tdMem, tdAct);
      tbody.appendChild(tr);
    });
    sysRows.forEach((s) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td></td><td><div class="meter" style="--meter-level:${parseInt(s.cpu, 10) * 2}%"><div class="meter-fill"></div></div></td><td class="mono">${s.mem}</td><td><span class="badge">System</span></td>`;
      tr.firstChild.textContent = s.proc;
      tbody.appendChild(tr);
    });
    if (statusCount) statusCount.textContent = `Windows: ${rows.length} · Processes: ${rows.length + sysRows.length}`;
    if (typeof syncWindowSwitcher === "function") syncWindowSwitcher();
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
    { type: "builtin", title: "My Computer", hint: "Explorer", open: "open-computer", icon: "device-desktop" },
    { type: "builtin", title: "Display Properties", hint: "Appearance & Themes", open: "open-display", icon: "settings" },
    { type: "builtin", title: "readme.txt - Notepad", hint: "Text editor", open: "open-notepad", icon: "file-text" },
    { type: "builtin", title: "Terminal", hint: "Shell", open: "open-terminal", icon: "terminal" },
    { type: "builtin", title: "Task Manager", hint: "Processes", open: "open-taskman", icon: "activity" },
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
      ["start-menu", "desk-context-menu", "tray-notifs", "tray-quick"].forEach((id) => {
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
  };
})();
