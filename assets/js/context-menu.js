// Accessible right-click and Shift+F10 / ContextMenu key capture across
// desktop OS, gallery, and example pages while preserving native menus on text
// inputs, editable regions, text selections, and Shift+Right-Click.
(() => {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.osContextMenu) return;

  let activeMenu = null;
  let returnFocusEl = null;

  function shouldAllowNative(e) {
    if (e?.shiftKey && e?.type === "contextmenu") return true;
    const sel = window.getSelection?.()?.toString?.()?.trim?.();
    if (sel) return true;
    const t = e?.target;
    if (!t?.closest) return false;
    const nativeInput = t.closest(
      'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="color"]), textarea, select, [contenteditable=""], [contenteditable="true"]'
    );
    return Boolean(nativeInput);
  }

  const boundToggle = new WeakSet();

  function resetPointerStyles(menu) {
    if (!menu) return;
    menu.classList?.remove?.("is-at-pointer");
    if (menu.style) {
      menu.style.removeProperty?.("--x");
      menu.style.removeProperty?.("--y");
      menu.style.left = "";
      menu.style.top = "";
      menu.style.inset = "";
      menu.style.position = "";
    }
  }

  let closingRestoresFocus = false;

  function bindToggleReset(menu) {
    if (!menu || boundToggle.has(menu) || typeof menu.addEventListener !== "function") return;
    boundToggle.add(menu);
    menu.addEventListener("toggle", (ev) => {
      if (ev.newState === "closed") {
        resetPointerStyles(menu);
        if (activeMenu === menu) activeMenu = null;
        if (closingRestoresFocus && returnFocusEl?.focus) {
          try { returnFocusEl.focus({ preventScroll: true }); } catch (_) {}
        }
        closingRestoresFocus = false;
        returnFocusEl = null;
      }
    });
  }

  function clampAndShow(menu, clientX, clientY) {
    if (!menu) return;
    if (activeMenu && activeMenu !== menu) {
      closeMenu(false);
    }
    bindToggleReset(menu);
    menu.classList?.add?.("is-at-pointer");
    if (menu.style) {
      menu.style.inset = "auto";
      menu.style.position = "fixed";
      menu.style.setProperty?.("--x", "0px");
      menu.style.setProperty?.("--y", "0px");
      menu.style.left = "0px";
      menu.style.top = "0px";
    }
    try { menu.showPopover?.(); } catch (_) {}
    const rect = menu.getBoundingClientRect?.() || { width: 200, height: 180 };
    const vw = window.innerWidth || document.documentElement?.clientWidth || 1024;
    const vh = window.innerHeight || document.documentElement?.clientHeight || 768;
    const w = Math.max(160, rect.width || 200);
    const h = Math.max(80, rect.height || 180);
    const x = Math.max(8, Math.min(clientX, vw - w - 8));
    const y = Math.max(8, Math.min(clientY, vh - h - 8));
    const rx = `${Math.round(x)}px`;
    const ry = `${Math.round(y)}px`;
    if (menu.style) {
      menu.style.setProperty?.("--x", rx);
      menu.style.setProperty?.("--y", ry);
      menu.style.left = rx;
      menu.style.top = ry;
    }
    activeMenu = menu;
    const first = menu.querySelector?.('[role^="menuitem"]:not([disabled]):not([aria-disabled="true"])');
    first?.focus?.({ preventScroll: true });
  }

  function closeMenu(restoreFocus = false) {
    if (!activeMenu) return;
    const m = activeMenu;
    const ret = returnFocusEl;
    activeMenu = null;
    closingRestoresFocus = false;
    returnFocusEl = null;
    try { m.hidePopover?.(); } catch (_) {}
    resetPointerStyles(m);
    if (restoreFocus && ret?.focus) {
      try { ret.focus({ preventScroll: true }); } catch (_) {}
    }
  }

  function ensureMenuEl() {
    let el = document.getElementById("os-ctx-menu");
    if (el) return el;
    el = document.createElement("ul");
    el.id = "os-ctx-menu";
    el.className = "context-menu";
    el.setAttribute("popover", "");
    el.setAttribute("role", "menu");
    el.setAttribute("aria-label", "Context actions");
    document.body?.appendChild?.(el);
    bindToggleReset(el);
    return el;
  }

  function renderDynamicMenu(items, x, y, triggerEl) {
    if (!items || !items.length) return false;
    const menu = ensureMenuEl();
    menu.textContent = "";
    items.forEach((item) => {
      if (item.divider) {
        const sep = document.createElement("li");
        sep.setAttribute("role", "separator");
        const hr = document.createElement("div");
        hr.className = "context-menu-divider";
        sep.appendChild(hr);
        menu.appendChild(sep);
        return;
      }
      const li = document.createElement("li");
      li.setAttribute("role", "none");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "menuitem");
      if (item.danger) btn.className = "is-danger";
      if (item.disabled) btn.disabled = true;
      btn.textContent = item.label;
      btn.addEventListener("click", () => {
        closeMenu(true);
        item.action?.();
      });
      li.appendChild(btn);
      menu.appendChild(li);
    });
    returnFocusEl = triggerEl || document.activeElement;
    clampAndShow(menu, x, y);
    return true;
  }

  async function copyText(txt) {
    const clean = String(txt || "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    try { await navigator.clipboard?.writeText(clean); } catch (_) {}
  }

  function resolvePagePopover(target) {
    const pairs = [
      ["#track-menu", ".track"],
      ["#msg-menu", ".message"],
      ["#col-menu", ".kanban-column, .kanban-card"],
      ["#pad-menu", ".pad"],
      ["#mp-track-menu", ".track"],
    ];
    for (const [id, sel] of pairs) {
      const m = document.querySelector?.(id);
      if (m && target.closest?.(sel)) return { menu: m, host: target.closest(sel) };
    }
    return null;
  }

  function buildDesktopItems(target) {
    const winHeader = target.closest?.(".desktop-window > .modal > .modal-header");
    if (winHeader) {
      const win = winHeader.closest(".desktop-window");
      const isMax = Boolean(win?.classList?.contains("is-maximized") || win?.querySelector(":scope > input.window-max:checked"));
      return [
        { label: isMax ? "Restore Window" : "Maximize Window", action: () => {
          if (typeof window.ftlWindows?.maximize === "function") {
            window.ftlWindows.maximize(win);
            return;
          }
          const maxBox = win?.querySelector(":scope > input.window-max");
          if (maxBox) { maxBox.checked = !maxBox.checked; maxBox.dispatchEvent(new Event("change", { bubbles: true })); }
          win?.classList?.toggle?.("is-maximized", Boolean(maxBox?.checked));
        }},
        { label: "Minimize", action: () => {
          const r = win?.querySelector(":scope > input.window-minimize");
          if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
        }},
        { label: "Snap Left", action: () => window.ftlWindows?.snap?.(win, "left") },
        { label: "Snap Right", action: () => window.ftlWindows?.snap?.(win, "right") },
        { divider: true },
        { label: "Close Window", danger: true, action: () => {
          const r = win?.querySelector(":scope > input.window-close");
          if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
        }},
      ];
    }

    const tb = target.closest?.(".taskbar-task");
    if (tb) {
      const appId = tb.getAttribute("for");
      const appRadio = appId ? document.getElementById(appId) : null;
      const win = appRadio?.closest(".desktop-window");
      if (win) {
        return [
          { label: "Focus / Restore", action: () => {
            const openR = win.querySelector(":scope > input.window-open");
            if (openR) { openR.checked = true; openR.dispatchEvent(new Event("change", { bubbles: true })); }
            win.removeAttribute("data-minimized");
            window.ftlWindows?.focus?.(win);
          }},
          { label: "Minimize", action: () => {
            const r = win.querySelector(":scope > input.window-minimize");
            if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
          }},
          { divider: true },
          { label: "Close", danger: true, action: () => {
            const r = win.querySelector(":scope > input.window-close");
            if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
          }},
        ];
      }
    }

    const icon = target.closest?.(".desktop-icon");
    if (icon) {
      const lbl = icon.querySelector("span")?.textContent?.trim() || "Shortcut";
      const launchHref = icon.dataset?.appLaunch;
      const dir = icon.dataset?.dir || icon.dataset?.deskDir;
      const openFor = icon.querySelector(".desktop-icon-open")?.getAttribute("for");
      const items = [
        { label: `Open "${lbl}"`, action: () => {
          if (launchHref && window.osDesktopApps?.open) { window.osDesktopApps.open(launchHref); return; }
          if (dir && window.osExplorerOpen) window.osExplorerOpen(dir);
          if (openFor) {
            const r = document.getElementById(openFor);
            if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
          }
        }},
      ];
      if (launchHref) {
        const theme = document.documentElement?.dataset?.theme || "windows95";
        const variant = document.documentElement?.dataset?.variant || "";
        items.push({ label: "Open in New Tab", action: () => {
          const hashIdx = launchHref.indexOf("#");
          const beforeHash = hashIdx >= 0 ? launchHref.slice(0, hashIdx) : launchHref;
          const hash = hashIdx >= 0 ? launchHref.slice(hashIdx) : "";
          const qIdx = beforeHash.indexOf("?");
          const path = qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash;
          const qs = typeof URLSearchParams === "function"
            ? new URLSearchParams(qIdx >= 0 ? beforeHash.slice(qIdx + 1) : "")
            : null;
          let urlStr;
          if (qs) {
            qs.set("theme", theme);
            if (variant) qs.set("variant", variant);
            else qs.delete("variant");
            urlStr = `${path}?${qs.toString()}${hash}`;
          } else {
            urlStr = `${path}?theme=${encodeURIComponent(theme)}${variant ? `&variant=${encodeURIComponent(variant)}` : ""}${hash}`;
          }
          window.open(urlStr, "_blank", "noopener");
        }});
      }
      items.push({ divider: true });
      items.push({ label: "Copy Label", action: () => copyText(lbl) });
      items.push({ label: "Display Properties", action: () => {
        const d = document.getElementById("open-display");
        if (d) { d.checked = true; d.dispatchEvent(new Event("change", { bubbles: true })); }
      }});
      return items;
    }
    return null;
  }

  function buildContextItems(target) {
    const deskItems = buildDesktopItems(target);
    if (deskItems) return deskItems;

    const themeCard = target.closest?.(".theme-card");
    if (themeCard) {
      const title = themeCard.querySelector("h3")?.textContent?.trim() || "Theme";
      const applyBtn = themeCard.querySelector("button");
      const dashA = themeCard.querySelector("[data-dash]");
      const qaA = themeCard.querySelector("[data-qa]");
      const slug = (dashA?.getAttribute("href") || "").split("theme=")[1] || title;
      const items = [];
      if (applyBtn) items.push({ label: `Apply ${title}`, action: () => applyBtn.click() });
      if (dashA) items.push({ label: "Open Dashboard in Theme", action: () => { window.location.href = dashA.href; } });
      if (qaA) items.push({ label: "Open Component QA in Theme", action: () => { window.location.href = qaA.href; } });
      items.push({ divider: true });
      items.push({ label: `Copy Slug (${slug})`, action: () => copyText(slug) });
      return items;
    }

    const strip = target.closest?.(".strip, .ps-strip");
    if (strip) {
      const bankInput = document.querySelector?.('input[name="ps-bank"]:checked, input[name="mixer-bank"]:checked');
      const rawBank = bankInput?.value || "";
      const bankIdx = /^b\d+$/.test(rawBank) ? rawBank.slice(1) : rawBank;
      const bankSpan = (bankIdx && strip.querySelector(`.scribble-name [data-bank="${bankIdx}"]`))
        || strip.querySelector('.scribble-name [data-bank="0"], .scribble-name [data-bank="bank1"]');
      const labelEl = bankSpan || strip.querySelector(".scribble-name, .ps-tag, h3, .strip-label");
      const chName = (labelEl?.innerText || labelEl?.textContent || "Channel").trim() || "Channel";
      return [
        { label: `Channel: ${chName}`, disabled: true },
        { divider: true },
        { label: "Toggle Mute", action: () => {
          const allKeyMutes = Array.from(strip.querySelectorAll('.key-mute input[type="checkbox"]') || []);
          const mute = strip.querySelector('.ps-mute input[type="checkbox"]')
            || allKeyMutes.find((cb) => /\bmute\b/i.test(cb.getAttribute?.("aria-label") || cb.closest(".key-mute")?.textContent || ""))
            || allKeyMutes.find((cb) => !/48v|phantom|\beq\b|stereo|\bst\b/i.test(cb.getAttribute?.("aria-label") || cb.closest(".key-mute")?.textContent || ""))
            || allKeyMutes[0]
            || strip.querySelector('input[type="checkbox"]');
          if (mute) { mute.checked = !mute.checked; mute.dispatchEvent(new Event("change", { bubbles: true })); }
        }},
        { label: "Reset Fader (70%)", action: () => {
          const f = strip.querySelector('input.fader, input[type="range"]');
          if (f) {
            const min = f.min !== "" && !Number.isNaN(Number(f.min)) ? Number(f.min) : 0;
            const max = f.max !== "" && !Number.isNaN(Number(f.max)) ? Number(f.max) : 100;
            const raw = min + 0.7 * (max - min);
            const step = Number(f.step);
            const snapped = step > 0 ? Math.round((raw - min) / step) * step + min : Math.round(raw);
            f.value = String(Math.max(min, Math.min(max, snapped)));
            f.dispatchEvent(new Event("input", { bubbles: true }));
            f.dispatchEvent(new Event("change", { bubbles: true }));
          }
        }},
        { label: "Center Balance / Pan", action: () => {
          const bipolars = Array.from(strip.querySelectorAll('.knob.is-bipolar input[type="range"], input.is-bipolar[type="range"]') || []);
          const k = bipolars.find((el) => /\b(pan|bal|balance)\b/i.test(el.getAttribute?.("aria-label") || el.closest(".knob, label")?.textContent || ""))
            || strip.querySelector('.knob.is-pan input[type="range"]')
            || bipolars[bipolars.length - 1];
          if (k) {
            const min = k.min !== "" && !Number.isNaN(Number(k.min)) ? Number(k.min) : -1;
            const max = k.max !== "" && !Number.isNaN(Number(k.max)) ? Number(k.max) : 1;
            k.value = String((min + max) / 2);
            k.dispatchEvent(new Event("input", { bubbles: true }));
            k.dispatchEvent(new Event("change", { bubbles: true }));
          }
        }},
        { divider: true },
        { label: "Copy Channel Name", action: () => copyText(chName) },
      ];
    }

    const tr = target.closest?.(".table tr");
    if (tr) {
      const cell = target.closest("td, th");
      const rowTxt = Array.from(tr.cells || []).map((c) => c.textContent.trim()).filter(Boolean).join(" | ");
      return [
        { label: "Copy Cell Value", disabled: !cell?.textContent?.trim(), action: () => copyText(cell?.textContent) },
        { label: "Copy Entire Row", disabled: !rowTxt, action: () => copyText(rowTxt) },
        { divider: true },
        { label: tr.classList.contains("is-active") ? "Clear Row Highlight" : "Highlight Row", action: () => tr.classList.toggle("is-active") },
      ];
    }

    const tab = target.closest?.(".tab, [role='tab']");
    if (tab) {
      const lbl = tab.textContent?.trim() || "Tab";
      return [
        { label: `Select "${lbl}"`, action: () => tab.click() },
        { label: "Copy Tab Title", action: () => copyText(lbl) },
      ];
    }

    const itemCard = target.closest?.(".list-item, .message, .card, .metric-tile, .product, .kanban-card");
    const items = [];
    if (itemCard) {
      const txt = itemCard.textContent?.replace(/\s+/g, " ").trim() || "";
      items.push({ label: "Copy Item Text", disabled: !txt, action: () => copyText(txt.slice(0, 240)) });
      items.push({ label: itemCard.classList.contains("is-active") ? "Unmark Item" : "Highlight Item", action: () => itemCard.classList.toggle("is-active") });
      items.push({ divider: true });
    }

    const aaBtn = document.querySelector?.(".demo-appearance-btn");
    const pk = document.getElementById("theme-picker");
    if (aaBtn) items.push({ label: "Appearance & Quick Prefs (Aa)", action: () => aaBtn.click() });
    if (pk && pk.options?.length > 1) {
      items.push({ label: "Next Theme", action: () => {
        const next = (pk.selectedIndex + 1) % pk.options.length;
        pk.selectedIndex = next;
        pk.dispatchEvent(new Event("change"));
      }});
    }
    if (!document.querySelector(".desktop")) {
      const theme = document.documentElement?.dataset?.theme;
      items.push({ label: "Open Desktop OS", action: () => {
        window.location.href = theme ? `desktop.html?theme=${encodeURIComponent(theme)}` : "desktop.html";
      }});
    }
    items.push({ label: "Copy Page URL", action: () => copyText(window.location?.href) });
    return items;
  }

  function handleOpenAt(e, x, y) {
    if (shouldAllowNative(e)) return;
    const t = e.target;

    // On desktop.html bare wallpaper (where #desk-context-menu exists), preserve #desk-context-menu
    const inDesk = Boolean(t.closest?.(".desktop-screen"));
    const dm = document.getElementById("desk-context-menu");
    const desktopSpecific = buildDesktopItems(t);
    if (inDesk && dm && !desktopSpecific && !t.closest?.(".desktop-window, .desktop-icon")) {
      if (dm?.showPopover) {
        e.preventDefault();
        returnFocusEl = e.type === "keydown" ? document.activeElement : null;
        closingRestoresFocus = e.type === "keydown";
        clampAndShow(dm, x, y);
      }
      return;
    }

    const pagePop = resolvePagePopover(t);
    if (pagePop) {
      e.preventDefault();
      e.stopPropagation();
      returnFocusEl = e.target || document.activeElement;
      closingRestoresFocus = true;
      clampAndShow(pagePop.menu, x, y);
      return;
    }

    const items = buildContextItems(t);
    if (items && items.length) {
      e.preventDefault();
      if (desktopSpecific) e.stopPropagation();
      renderDynamicMenu(items, x, y, t);
    }
  }

  const LONG_PRESS_MS = 460;
  const MOVE_CANCEL_PX = 10;
  const EXCLUDE_HOLD_SEL =
    '.window-resize, .split-handle, .knob, input[type="range"], .slider, .fader, [data-for], [data-fader-readout], .waveform-region:not(.is-static), .waveform.is-zoom-select, .drag-handle, .context-menu, .start-menu, [popover]:popover-open';
  const HOLD_TARGET_SEL =
    '.desktop-icon, .desktop-window > .modal > .modal-header, .taskbar-task, .theme-card, .strip, .ps-strip, .pad, .track, .kanban-card, .kanban-column, .list-item, .message, .card, .metric-tile, .product, .table tr, .tab, [role="tab"]';

  const activeTouchPointers = new Set();
  let holdState = null;
  let longPressTimer = null;
  let longPressReady = false;
  let pendingNativeCtx = null;
  let suppressClickUntil = 0;
  let lastLongPress = { time: 0, x: 0, y: 0 };
  let lastNativeCtx = { time: 0, x: 0, y: 0 };

  function clearPendingHold(keepReady = false) {
    if (longPressTimer && typeof clearTimeout === "function") {
      clearTimeout(longPressTimer);
    }
    longPressTimer = null;
    if (!keepReady && holdState?.visual?.dataset) {
      delete holdState.visual.dataset.ctxHold;
    }
    if (!keepReady) {
      holdState = null;
      longPressReady = false;
    }
  }

  function triggerHeldContextMenu(target, x, y) {
    const ev = {
      type: "contextmenu",
      target,
      clientX: x,
      clientY: y,
      shiftKey: false,
      preventDefault() {},
      stopPropagation() {},
    };
    handleOpenAt(ev, x, y);
  }

  document.addEventListener("contextmenu", (e) => {
    const x = e.clientX ?? 120;
    const y = e.clientY ?? 120;
    if (longPressTimer) clearPendingHold(false);
    if (Date.now() - lastLongPress.time < 650 && Math.hypot(x - lastLongPress.x, y - lastLongPress.y) <= 28) {
      e.preventDefault?.();
      e.stopPropagation?.();
      return;
    }
    lastNativeCtx = { time: Date.now(), x, y };
    if (activeTouchPointers.size > 0 && !e.shiftKey) {
      e.preventDefault?.();
      e.stopPropagation?.();
      suppressClickUntil = Date.now() + 650;
      clearPendingHold(false);
      pendingNativeCtx = { target: e.target, x, y };
      return;
    }
    handleOpenAt(e, x, y);
  }, true);

  document.addEventListener("pointerdown", (e) => {
    suppressClickUntil = 0;
    pendingNativeCtx = null;
    const pt = e.pointerType;
    if (pt !== "touch" && pt !== "pen") return;
    if (e.pointerId != null) activeTouchPointers.add(e.pointerId);
    if (!e.isPrimary || activeTouchPointers.size > 1) {
      clearPendingHold(false);
      return;
    }
    if (shouldAllowNative(e)) return;
    const t = e.target;
    if (t?.closest?.(EXCLUDE_HOLD_SEL)) return;
    const visual = t?.closest?.(HOLD_TARGET_SEL) || (!t?.closest?.(".desktop-window") && document.getElementById("desk-context-menu") ? t?.closest?.(".desktop-screen") : null);
    if (!visual) return;
    clearPendingHold(false);
    const sx = e.clientX ?? 0;
    const sy = e.clientY ?? 0;
    holdState = { id: e.pointerId, target: t, visual, sx, sy, x: sx, y: sy, ready: false };
    if (typeof setTimeout === "function") {
      longPressTimer = setTimeout(() => {
        longPressTimer = null;
        if (!holdState) return;
        const sel = window.getSelection?.()?.toString?.()?.trim?.();
        if (sel || activeTouchPointers.size > 1) {
          clearPendingHold(false);
          return;
        }
        holdState.ready = true;
        longPressReady = true;
        lastLongPress = { time: Date.now(), x: holdState.x, y: holdState.y };
        if (holdState.visual?.dataset) holdState.visual.dataset.ctxHold = "ready";
        try { window.navigator?.vibrate?.(12); } catch (_) {}
      }, LONG_PRESS_MS);
    }
  }, true);

  document.addEventListener("pointermove", (e) => {
    if (!holdState || (e.pointerId != null && holdState.id != null && e.pointerId !== holdState.id)) return;
    const x = e.clientX ?? holdState.x;
    const y = e.clientY ?? holdState.y;
    holdState.x = x;
    holdState.y = y;
    if (!holdState.ready && Math.hypot(x - holdState.sx, y - holdState.sy) > MOVE_CANCEL_PX) {
      clearPendingHold(false);
    }
  }, true);

  function finishHoldPointer(e, isCancel) {
    if (e.pointerId != null) activeTouchPointers.delete(e.pointerId);
    if (!isCancel && pendingNativeCtx && activeTouchPointers.size === 0) {
      const p = pendingNativeCtx;
      pendingNativeCtx = null;
      suppressClickUntil = Date.now() + 450;
      clearPendingHold(false);
      if (typeof setTimeout === "function") {
        setTimeout(() => triggerHeldContextMenu(p.target, p.x, p.y), 0);
      } else {
        triggerHeldContextMenu(p.target, p.x, p.y);
      }
      return;
    }
    if (isCancel) pendingNativeCtx = null;
    if (!holdState || (e.pointerId != null && holdState.id != null && e.pointerId !== holdState.id)) return;
    const state = holdState;
    clearPendingHold(false);
    if (isCancel || !state.ready) return;
    // Suppress trailing synthetic click after long-press and open popover on next tick
    // so pointerup cannot trigger HTML [popover="auto"] light-dismiss on release.
    suppressClickUntil = Date.now() + 450;
    lastLongPress = { time: Date.now(), x: state.x, y: state.y };
    if (Date.now() - lastNativeCtx.time < 650 && Math.hypot(state.x - lastNativeCtx.x, state.y - lastNativeCtx.y) <= 28) {
      return;
    }
    if (typeof setTimeout === "function") {
      setTimeout(() => triggerHeldContextMenu(state.target, state.x, state.y), 0);
    } else {
      triggerHeldContextMenu(state.target, state.x, state.y);
    }
  }

  document.addEventListener("pointerup", (e) => finishHoldPointer(e, false), true);
  document.addEventListener("pointercancel", (e) => finishHoldPointer(e, true), true);
  document.addEventListener("scroll", () => { if (holdState && !holdState.ready) clearPendingHold(false); }, true);
  if (typeof window.addEventListener === "function") {
    window.addEventListener("blur", () => {
      activeTouchPointers.clear();
      pendingNativeCtx = null;
      clearPendingHold(false);
    });
  }

  document.addEventListener("click", (e) => {
    if (Date.now() < suppressClickUntil) {
      if (!e.target?.closest?.("#os-ctx-menu, #desk-context-menu, #track-menu, #msg-menu, #col-menu, #pad-menu, #mp-track-menu, .context-menu:popover-open")) {
        suppressClickUntil = 0;
        e.preventDefault?.();
        e.stopPropagation?.();
        e.stopImmediatePropagation?.();
        return;
      }
      suppressClickUntil = 0;
    }
  }, true);

  document.addEventListener("click", (e) => {
    const popMenu = e.target?.closest?.("#track-menu, #msg-menu, #col-menu, #pad-menu, #mp-track-menu");
    if (!popMenu) return;
    const item = e.target?.closest?.('[role^="menuitem"]');
    if (!item || item.parentElement?.classList?.contains?.("has-submenu") && item.parentElement?.querySelector?.(":scope > ul")) return;
    if (item.getAttribute("role") === "menuitemradio") {
      popMenu.querySelectorAll('[role="menuitemradio"]').forEach((r) => r.setAttribute("aria-checked", r === item ? "true" : "false"));
    }
    const ret = returnFocusEl;
    closingRestoresFocus = false;
    returnFocusEl = null;
    try { popMenu.hidePopover?.(); } catch (_) {}
    resetPointerStyles(popMenu);
    if (activeMenu === popMenu) activeMenu = null;
    if (ret?.focus) {
      try { ret.focus({ preventScroll: true }); } catch (_) {}
    }
  });

  document.addEventListener("keydown", (e) => {
    if (activeMenu) {
      const items = Array.from(activeMenu.querySelectorAll?.('[role^="menuitem"]:not([disabled]):not([aria-disabled="true"])') || []);
      const idx = items.indexOf(document.activeElement);
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key === "ArrowDown" && items.length) {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus?.();
        return;
      }
      if (e.key === "ArrowUp" && items.length) {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus?.();
        return;
      }
      if (e.key === "Home" && items.length) {
        e.preventDefault();
        items[0]?.focus?.();
        return;
      }
      if (e.key === "End" && items.length) {
        e.preventDefault();
        items[items.length - 1]?.focus?.();
        return;
      }
    }

    const isCtxKey = e.key === "ContextMenu" || (e.shiftKey && e.key === "F10");
    if (isCtxKey) {
      const el = document.activeElement || document.body;
      const r = el?.getBoundingClientRect?.() || { left: 100, top: 100, width: 40, height: 20 };
      const fakeEvent = {
        type: "keydown",
        target: el,
        shiftKey: false,
        preventDefault: () => e.preventDefault(),
        stopPropagation: () => e.stopPropagation(),
      };
      handleOpenAt(fakeEvent, (r.left || 80) + Math.min(24, (r.width || 40) / 2), (r.top || 80) + (r.height || 20));
    }
  });

  window.osContextMenu = {
    close: closeMenu,
    cancelTouchHold: () => clearPendingHold(false),
    isLongPressActive: () => Boolean(longPressReady || Date.now() < suppressClickUntil),
  };
})();
