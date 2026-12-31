// Accessible right-click and Shift+F10 / ContextMenu key capture across
// desktop OS, gallery, and example pages while preserving native menus on text
// inputs, editable regions, text selections, and Shift+Right-Click.
(() => {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.osContextMenu) return;

  let activeMenu = null;
  let activeManualPopover = false;
  let cleanupManualHandlers = null;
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
    }
  }

  let closingRestoresFocus = false;

  function bindToggleReset(menu) {
    if (!menu || boundToggle.has(menu) || typeof menu.addEventListener !== "function") return;
    boundToggle.add(menu);
    menu.addEventListener("toggle", (ev) => {
      if (ev.newState === "closed") {
        cleanupManualHandlers?.();
        cleanupManualHandlers = null;
        resetPointerStyles(menu);
        if (activeMenu === menu) activeMenu = null;
        if (activeManualPopover && menu.id === "os-ctx-menu") {
          menu.setAttribute?.("popover", "auto");
          activeManualPopover = false;
        }
        if (closingRestoresFocus && returnFocusEl?.focus) {
          try { returnFocusEl.focus({ preventScroll: true }); } catch (_) {}
        }
        closingRestoresFocus = false;
        returnFocusEl = null;
      }
    });
  }

  function clampAndShow(menu, clientX, clientY, opts = {}) {
    if (!menu) return;
    if (activeMenu && activeMenu !== menu) {
      closeMenu(false);
    } else if (cleanupManualHandlers) {
      cleanupManualHandlers();
      cleanupManualHandlers = null;
    }
    bindToggleReset(menu);
    const keepParent = Boolean(opts?.keepParentPopover && menu.id === "os-ctx-menu");
    if (menu.id === "os-ctx-menu") {
      menu.setAttribute?.("popover", keepParent ? "manual" : "auto");
      activeManualPopover = keepParent;
    } else {
      activeManualPopover = false;
    }
    menu.classList?.add?.("is-at-pointer");
    if (menu.style) {
      menu.style.setProperty?.("--x", "0px");
      menu.style.setProperty?.("--y", "0px");
    }
    try { menu.showPopover?.(); } catch (_) {}
    const rect = menu.getBoundingClientRect?.() || { width: 200, height: 180 };
    const vw = window.innerWidth || document.documentElement?.clientWidth || 1024;
    const vh = window.innerHeight || document.documentElement?.clientHeight || 768;
    const w = Math.max(160, rect.width || 200);
    const h = Math.max(80, rect.height || 180);
    const x = Math.max(8, Math.min(clientX, vw - w - 8));
    const y = Math.max(8, Math.min(clientY, vh - h - 8));
    if (menu.style) {
      menu.style.setProperty?.("--x", `${Math.round(x)}px`);
      menu.style.setProperty?.("--y", `${Math.round(y)}px`);
    }
    activeMenu = menu;
    if (keepParent && typeof document.addEventListener === "function") {
      const parentPop = opts.parentPopover || document.querySelector?.(".start-menu:popover-open, #start-menu");
      const onStartToggle = (ev) => {
        if (ev?.newState === "closed") closeMenu(false);
      };
      const onOutsideDown = (ev) => {
        if (activeMenu !== menu) return;
        if (ev?.target && (ev.target === menu || menu.contains?.(ev.target))) return;
        closeMenu(false);
      };
      const onManualEscape = (ev) => {
        if (activeMenu !== menu || !activeManualPopover) return;
        if (ev.key === "Escape") {
          ev.preventDefault?.();
          ev.stopPropagation?.();
          ev.stopImmediatePropagation?.();
          closeMenu(true);
        }
      };
      parentPop?.addEventListener?.("toggle", onStartToggle);
      document.addEventListener("pointerdown", onOutsideDown, true);
      document.addEventListener("keydown", onManualEscape, true);
      cleanupManualHandlers = () => {
        parentPop?.removeEventListener?.("toggle", onStartToggle);
        document.removeEventListener("pointerdown", onOutsideDown, true);
        document.removeEventListener("keydown", onManualEscape, true);
      };
    }
    const first = menu.querySelector?.('[role^="menuitem"]:not([disabled]):not([aria-disabled="true"])');
    first?.focus?.({ preventScroll: true });
  }

  function closeMenu(restoreFocus = false) {
    cleanupManualHandlers?.();
    cleanupManualHandlers = null;
    if (!activeMenu) {
      activeManualPopover = false;
      return;
    }
    const m = activeMenu;
    const wasManual = activeManualPopover;
    const ret = returnFocusEl;
    activeMenu = null;
    activeManualPopover = false;
    closingRestoresFocus = false;
    returnFocusEl = null;
    try { m.hidePopover?.(); } catch (_) {}
    resetPointerStyles(m);
    if (wasManual && m.id === "os-ctx-menu") {
      m.setAttribute?.("popover", "auto");
    }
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

  function renderDynamicMenu(items, x, y, triggerEl, opts = {}) {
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
    clampAndShow(menu, x, y, opts);
    return true;
  }

  function openHrefInNewTab(rawHref) {
    if (!rawHref) return;
    if (/^https?:\/\//i.test(rawHref)) {
      window.open?.(rawHref, "_blank", "noopener");
      return;
    }
    const theme = document.documentElement?.dataset?.theme || "windows95";
    const variant = document.documentElement?.dataset?.variant || "";
    const hashIdx = rawHref.indexOf("#");
    const beforeHash = hashIdx >= 0 ? rawHref.slice(0, hashIdx) : rawHref;
    const hash = hashIdx >= 0 ? rawHref.slice(hashIdx) : "";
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
    window.open?.(urlStr, "_blank", "noopener");
  }

  function closeStartMenus() {
    try { document.getElementById("start-menu")?.hidePopover?.(); } catch (_) {}
    document.querySelectorAll?.(".start-menu:popover-open").forEach((m) => {
      try { m.hidePopover?.(); } catch (_) {}
    });
  }

  function getStartItemLabel(el) {
    const bold = el.querySelector?.("b")?.textContent?.trim();
    if (bold) return bold;
    const spanTxt = el.querySelector?.(":scope > span")?.textContent;
    const raw = (spanTxt != null ? spanTxt : el.textContent) || "Shortcut";
    return String(raw).replace(/\s+/g, " ").trim() || "Shortcut";
  }

  function cssEsc(val) {
    const s = String(val || "");
    return typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(s) : s.replace(/["\\]/g, "\\$&");
  }

  function cleanLocalHref(rawHref) {
    const s = String(rawHref || "");
    return /^(?!\/)(?!.*\.\.)[a-z0-9._/-]+\.html([?#].*)?$/i.test(s) ? s.split(/[?#]/)[0] : s;
  }

  function hasDesktopShortcut(opts) {
    const icons = document.querySelector?.(".desktop-screen > .desktop-icons");
    if (!icons) return false;
    return Array.from(icons.querySelectorAll?.(".desktop-icon") || []).some((ic) => {
      if (opts.effectiveHref && (cleanLocalHref(ic.dataset?.appLaunch) === opts.effectiveHref || ic.dataset?.externalHref === opts.effectiveHref)) return true;
      const aHref = ic.querySelector?.("a[href]")?.getAttribute?.("href");
      if (opts.effectiveHref && aHref && cleanLocalHref(aHref) === opts.effectiveHref) return true;
      if (opts.openTarget) {
        const lblOpen = ic.querySelector?.(".desktop-icon-open");
        if (lblOpen?.getAttribute?.("for") === opts.openTarget) {
          if (!opts.deskDir) return true;
          if ((ic.dataset?.deskDir || ic.dataset?.dir) === opts.deskDir) return true;
        }
      }
      return false;
    });
  }

  function createDesktopShortcut(opts) {
    const icons = document.querySelector?.(".desktop-screen > .desktop-icons");
    if (!icons || typeof document.createElement !== "function") return;
    const div = document.createElement("div");
    div.className = "desktop-icon";
    div.dataset.shortcutCreated = "1";
    if (opts.effectiveHref) {
      if (/^https?:\/\//i.test(opts.effectiveHref)) div.dataset.externalHref = opts.effectiveHref;
      else div.dataset.appLaunch = opts.effectiveHref;
    }
    if (opts.openTarget) div.dataset.openTarget = opts.openTarget;
    if (opts.deskDir) div.dataset.deskDir = opts.deskDir;

    const mainLabel = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "desk-icon";
    const svg = document.createElementNS?.("http://www.w3.org/2000/svg", "svg") || document.createElement("svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS?.("http://www.w3.org/2000/svg", "use") || document.createElement("use");
    use.setAttribute("href", opts.iconHref || "assets/icons/icons.svg#icon-file");
    svg.appendChild(use);
    const span = document.createElement("span");
    span.textContent = opts.label;
    mainLabel.append(radio, svg, span);
    div.appendChild(mainLabel);

    const makeTrigger = (cls, prefix) => {
      let trig;
      if (opts.openTarget) {
        trig = document.createElement("label");
        trig.setAttribute("for", opts.openTarget);
      } else {
        trig = document.createElement("a");
        trig.setAttribute("href", opts.effectiveHref || "#");
        if (/^https?:\/\//i.test(opts.effectiveHref || "")) {
          trig.setAttribute("target", "_blank");
          trig.setAttribute("rel", "noopener");
        }
      }
      trig.className = cls;
      const vh = document.createElement("span");
      vh.className = "visually-hidden";
      vh.textContent = `${prefix} ${opts.label}`;
      trig.appendChild(vh);
      return trig;
    };
    div.append(makeTrigger("desktop-icon-open", "Open"), makeTrigger("desktop-icon-launch", "Launch"));
    icons.appendChild(div);
    window.applyIconTheme?.(document.documentElement?.dataset?.theme || "windows95");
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
    const smItem = target.closest?.('.start-menu [role="menuitem"], .start-menu [role="menuitemradio"]');
    if (smItem) {
      if (smItem.getAttribute?.("aria-disabled") === "true" || smItem.disabled) {
        return [{ label: "(Empty)", disabled: true }];
      }
      const lbl = getStartItemLabel(smItem);
      const openDisplayProps = () => {
        closeStartMenus();
        if (window.osDesktopApps?.openBuiltIn) {
          window.osDesktopApps.openBuiltIn("open-display");
          return;
        }
        const d = document.getElementById("open-display");
        if (d) { d.checked = true; d.dispatchEvent(new Event("change", { bubbles: true })); }
      };

      if (smItem.dataset?.osTheme) {
        const slug = smItem.dataset.osTheme;
        const variant = smItem.dataset.osVariant || "";
        const fullSlug = variant ? `${slug}~${variant}` : slug;
        return [
          { label: `Apply "${lbl}"`, action: () => { smItem.click?.(); } },
          { label: "Copy Theme Slug", action: () => copyText(fullSlug) },
          { divider: true },
          { label: "Display Properties", action: openDisplayProps },
        ];
      }

      const parentLi = smItem.parentElement;
      const isSubmenuParent = Boolean(
        parentLi?.classList?.contains?.("has-submenu") && parentLi?.querySelector?.(":scope > ul")
      );
      if (isSubmenuParent) {
        const isOpen = parentLi.classList.contains("is-open");
        return [
          {
            label: isOpen ? "Collapse Folder" : "Open Folder",
            action: () => {
              const next = !parentLi.classList.contains("is-open");
              parentLi.classList.toggle("is-open", next);
              if (next) parentLi.querySelector?.(':scope > ul [role^="menuitem"]')?.focus?.();
              else smItem.focus?.();
            },
          },
          { label: "Copy Folder Name", action: () => copyText(lbl) },
          { divider: true },
          { label: "Display Properties", action: openDisplayProps },
        ];
      }

      const href = smItem.tagName === "A" ? (smItem.getAttribute("href") || "") : "";
      const launchHref = smItem.dataset?.appLaunch || "";
      const effectiveHref = cleanLocalHref(launchHref || href);
      const forId = smItem.getAttribute?.("for") || "";
      const openTarget = smItem.dataset?.openTarget || (forId.startsWith("open-") ? forId : "");
      const deskDir = smItem.dataset?.deskDir || "";
      const popoverTarget = smItem.getAttribute?.("popovertarget") || "";
      const iconHref = smItem.querySelector?.("svg use")?.getAttribute?.("href") || "assets/icons/icons.svg#icon-file";
      const isLocalPage = Boolean(effectiveHref && /^(?!\/)(?!.*\.\.)[a-z0-9._/-]+\.html([?#].*)?$/i.test(effectiveHref));
      const isExternal = Boolean(effectiveHref && /^https?:\/\//i.test(effectiveHref));
      const isSessionOnly = popoverTarget === "shutdown" || forId === "logged-on";

      const items = [
        {
          label: `Open "${lbl}"`,
          action: () => {
            if (deskDir && window.osExplorerOpen) window.osExplorerOpen(deskDir);
            if (openTarget && window.osDesktopApps?.openBuiltIn) {
              window.osDesktopApps.openBuiltIn(openTarget);
              return;
            }
            if (openTarget) {
              const r = document.getElementById(openTarget);
              if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
              closeStartMenus();
              return;
            }
            if (isLocalPage && window.osDesktopApps?.open) {
              window.osDesktopApps.open(effectiveHref);
              closeStartMenus();
              return;
            }
            closeStartMenus();
            if (isExternal) {
              window.open?.(effectiveHref, "_blank", "noopener");
              return;
            }
            smItem.click?.();
          },
        },
      ];

      if (isLocalPage || isExternal) {
        items.push({
          label: "Open in Web Browser",
          action: () => {
            closeStartMenus();
            if (window.osBrowser?.openUrl) window.osBrowser.openUrl(effectiveHref);
            else if (isLocalPage && window.osDesktopApps?.open) window.osDesktopApps.open(effectiveHref);
            else window.open?.(effectiveHref, "_blank", "noopener");
          },
        });
        items.push({
          label: "Open in New Tab",
          action: () => {
            closeStartMenus();
            openHrefInNewTab(effectiveHref);
          },
        });
      }

      const progList = document.querySelector?.("#start-menu .start-menu-programs");
      const canPin = Boolean(!isSessionOnly && (openTarget || effectiveHref || deskDir));
      if (progList && parentLi && canPin) {
        if (parentLi.parentElement === progList && !parentLi.classList.contains("start-menu-all")) {
          items.push({ divider: true });
          items.push({
            label: "Unpin from Start Menu",
            action: () => {
              if (parentLi.dataset?.smPinned === "1") parentLi.remove();
              else {
                parentLi.dataset.smUnpinned = "1";
                parentLi.hidden = true;
              }
            },
          });
        } else {
          const escHref = effectiveHref ? cssEsc(effectiveHref) : "";
          const escTarget = openTarget ? cssEsc(openTarget) : "";
          const escDir = deskDir ? cssEsc(deskDir) : "";
          const alreadyPinned = Array.from(progList.children || []).some((li) => {
            if (li.hidden || li.dataset?.smHit === "1") return false;
            if (effectiveHref) {
              const hasLink = Array.from(li.querySelectorAll?.("a[href]") || []).some(
                (a) => cleanLocalHref(a.getAttribute("href")) === effectiveHref
              );
              if (hasLink || (escHref && li.querySelector?.(`[data-app-launch="${escHref}"]`))) return true;
            }
            if (escTarget && li.querySelector?.(`[data-open-target="${escTarget}"], label[for="${escTarget}"]`)) {
              return !escDir || Boolean(li.querySelector?.(`[data-desk-dir="${escDir}"]`));
            }
            return false;
          });
          items.push({ divider: true });
          if (alreadyPinned) {
            items.push({ label: "Pinned to Start Menu", disabled: true });
          } else {
            items.push({
              label: "Pin to Start Menu",
              action: () => {
                const cloneLi = document.createElement("li");
                cloneLi.setAttribute("role", "none");
                cloneLi.className = "is-columns-only";
                cloneLi.dataset.smPinned = "1";
                const cloned = smItem.cloneNode(true);
                cloned.removeAttribute?.("id");
                cloned.querySelectorAll?.("[id]").forEach((n) => n.removeAttribute("id"));
                cloneLi.appendChild(cloned);
                const allProgramsLi = progList.querySelector(":scope > li.start-menu-all");
                if (allProgramsLi) progList.insertBefore(cloneLi, allProgramsLi);
                else progList.appendChild(cloneLi);
              },
            });
          }
        }
      }

      const desktopIcons = document.querySelector?.(".desktop-screen > .desktop-icons");
      if (desktopIcons && !isSessionOnly && (openTarget || effectiveHref)) {
        const existsOnDesktop = hasDesktopShortcut({ effectiveHref, openTarget, deskDir });
        if (existsOnDesktop) {
          items.push({ label: "On Desktop", disabled: true });
        } else {
          items.push({
            label: "Create Desktop Shortcut",
            action: () => createDesktopShortcut({ label: lbl, iconHref, openTarget, effectiveHref, deskDir }),
          });
        }
      }

      items.push({ divider: true });
      items.push({ label: effectiveHref ? "Copy Link" : "Copy Label", action: () => copyText(effectiveHref || lbl) });
      items.push({
        label: "Properties",
        action: () => {
          closeStartMenus();
          const typeLbl = isExternal ? "Internet Shortcut" : (isLocalPage ? "Application Link" : "Program Shortcut");
          const targetLbl = effectiveHref || (deskDir ? `${openTarget || "explorer"} (${deskDir})` : openTarget || popoverTarget || forId || "Start Menu");
          if (window.osDesktopApps?.showItemProperties) {
            window.osDesktopApps.showItemProperties({ label: lbl, type: typeLbl, target: targetLbl, iconHref });
          }
        },
      });
      return items;
    }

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
      const extHref = icon.dataset?.externalHref || (!launchHref && !openFor ? icon.querySelector?.("a.desktop-icon-open")?.getAttribute?.("href") : "");
      const isExternal = Boolean(extHref && /^https?:\/\//i.test(extHref));
      const items = [
        { label: `Open "${lbl}"`, action: () => {
          if (launchHref && window.osDesktopApps?.open) { window.osDesktopApps.open(launchHref); return; }
          if (isExternal) { openHrefInNewTab(extHref); return; }
          if (dir && window.osExplorerOpen) window.osExplorerOpen(dir);
          if (openFor) {
            const r = document.getElementById(openFor);
            if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
          }
        }},
      ];
      if (launchHref) {
        items.push({ label: "Open in New Tab", action: () => openHrefInNewTab(launchHref) });
      } else if (isExternal) {
        items.push({ label: "Open in New Tab", action: () => openHrefInNewTab(extHref) });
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
      const href = dashA?.getAttribute("href") || "";
      const slug = new URLSearchParams((href.split("?")[1] || "").split("#")[0]).get("theme") || title;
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
      const startMenu = t.closest?.(".start-menu");
      renderDynamicMenu(items, x, y, t, {
        keepParentPopover: Boolean(startMenu),
        parentPopover: startMenu,
      });
    }
  }

  const LONG_PRESS_MS = 460;
  const MOVE_CANCEL_PX = 10;
  const EXCLUDE_HOLD_SEL =
    '.window-resize, .split-handle, .knob, input[type="range"], .slider, .fader, [data-for], [data-fader-readout], .waveform-region:not(.is-static), .waveform.is-zoom-select, .drag-handle, .context-menu, .start-menu, [popover]:popover-open';
  const HOLD_TARGET_SEL =
    '.desktop-icon, .desktop-window > .modal > .modal-header, .taskbar-task, .start-menu [role="menuitem"], .start-menu [role="menuitemradio"], .theme-card, .strip, .ps-strip, .pad, .track, .kanban-card, .kanban-column, .list-item, .message, .card, .metric-tile, .product, .table tr, .tab, [role="tab"]';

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
    if (t?.closest?.("#os-ctx-menu, #desk-context-menu")) return;
    const isStartItem = Boolean(t?.closest?.('.start-menu [role="menuitem"], .start-menu [role="menuitemradio"]'));
    if (!isStartItem && t?.closest?.(EXCLUDE_HOLD_SEL)) return;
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
    // A drag took over from the hold: no menu on release, and no swallowed click.
    cancelTouchHold: () => { pendingNativeCtx = null; suppressClickUntil = 0; clearPendingHold(false); },
    isLongPressActive: () => Boolean(longPressReady || Date.now() < suppressClickUntil),
  };
})();
