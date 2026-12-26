/* ftl-themes: unified window drag, 8-way resize, z-index stacking, touch desktop
 * icons, split-handle resizing, and touch menubar / popup edge clamping.
 *
 * Works with zero configuration on:
 *   - .desktop-window shells (updates --x, --y, --w, --h + .is-active + radios)
 *   - <div class="modal" data-drag [data-resize]> (updates left/top/width/height)
 *   - .desktop-icon (single-tap opens on touch/pen; drag repositions anywhere)
 *   - .split > .split-handle (pointer + keyboard divider resizing)
 *   - .menubar / .context-menu touch dropdown toggle & edge flip
 *
 * Graceful under Node vm test harnesses (every DOM global is guarded). */
(() => {
  const SKIP = 'button, a, input, select, textarea, summary, label, [data-no-drag]';
  const DIRS = ['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se'];
  const STEP = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const onWin = (type, fn, opts) => {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener(type, fn, opts);
    } else if (typeof addEventListener === 'function') {
      addEventListener(type, fn, opts);
    }
  };
  const offWin = (type, fn, opts) => {
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener(type, fn, opts);
    } else if (typeof removeEventListener === 'function') {
      removeEventListener(type, fn, opts);
    }
  };
  const winBox = (el) => el?.closest?.('.desktop-window, [data-drag]') || null;
  const headerOf = (target) => {
    const h = target?.closest?.('.modal-header');
    if (!h || target?.closest?.(SKIP)) return [null, null];
    const desk = h.closest?.('.desktop-window');
    if (desk && h.parentElement?.parentElement === desk && h.parentElement.matches?.('.modal')) return [desk, h];
    const mod = h.closest?.('[data-drag]');
    if (mod && h.parentElement === mod) return [mod, h];
    return [null, null];
  };
  const maxed = (win) => {
    if (!win) return false;
    if (win.classList.contains('is-maximized')) return true;
    const maxInput = win.matches?.('.desktop-window')
      ? win.querySelector(':scope > input.window-max:checked')
      : win.previousElementSibling?.matches?.('.window-max:checked');
    return Boolean(maxInput);
  };
  const setMax = (win, force) => {
    const next = typeof force === 'boolean' ? force : !maxed(win);
    const box = win.matches?.('.desktop-window')
      ? win.querySelector(':scope > input.window-max')
      : win.previousElementSibling?.matches?.('input.window-max') ? win.previousElementSibling : null;
    if (box && box.checked !== next) {
      box.checked = next;
      box.dispatchEvent?.(new Event('change', { bubbles: true }));
    }
    win.classList.toggle('is-maximized', next);
    if (next) {
      win.classList.remove('is-snapped-left', 'is-snapped-right');
    }
  };
  const viewportSize = () => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const de = document.documentElement;
    return {
      w: Math.max(240, vv?.width || de?.clientWidth || 1024),
      h: Math.max(200, vv?.height || de?.clientHeight || 768)
    };
  };
  const stageBounds = (win) => {
    const stage = win.matches?.('.desktop-window') ? win.closest?.('.desktop-screen') : null;
    if (stage?.getBoundingClientRect) {
      const sr = stage.getBoundingClientRect();
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(win) : null;
      const topInset = parseFloat(cs?.getPropertyValue('--desktop-inset-top')) || 0;
      const botInset = parseFloat(cs?.getPropertyValue('--desktop-inset-bottom')) || 0;
      const foldMode = document.documentElement?.dataset?.foldMode || '';
      return {
        stage,
        top: sr.top + topInset,
        left: sr.left,
        width: Math.max(240, sr.width),
        height: Math.max(180, sr.height - topInset - botInset),
        book: foldMode === 'book' && sr.width >= 600
      };
    }
    const v = viewportSize();
    return { stage: null, left: 0, top: 0, width: v.w, height: v.h, book: false };
  };

  let deskZ = 20;
  let modalZ = 1500;
  let syncingFocus = false;
  const focus = (win) => {
    if (!win || syncingFocus) return;
    syncingFocus = true;
    try {
      const isDesk = Boolean(win.matches?.('.desktop-window'));
      if (isDesk) deskZ += 1;
      else modalZ += 1;
      // Task Manager's Always On Top: its own band above every other window.
      win.style.zIndex = String(win.hasAttribute?.('data-always-top') ? 2600 + deskZ : isDesk ? deskZ : modalZ);
      if (isDesk) {
        win.removeAttribute?.('data-minimized');
        const desk = win.closest?.('.desktop, .desktop-screen') || document;
        const shell = win.closest?.('.desktop') || desk;
        desk.querySelectorAll?.('.desktop-window.is-active').forEach((w) => {
          if (w !== win) w.classList.remove('is-active');
        });
        win.classList.add('is-active');
        const appRadio = win.querySelector?.(':scope > input.window-app');
        const appId = appRadio?.id;
        shell.querySelectorAll?.('.taskbar-task').forEach((t) => {
          const match = Boolean(appId && t.getAttribute?.('for') === appId);
          t.classList?.toggle?.('is-active', match);
        });
        if (appRadio && !appRadio.checked) {
          appRadio.checked = true;
          appRadio.dispatchEvent?.(new Event('change', { bubbles: true }));
        }
        const openRadio = win.querySelector?.(':scope > input.window-open');
        if (openRadio && !openRadio.checked) {
          openRadio.checked = true;
          openRadio.dispatchEvent?.(new Event('change', { bubbles: true }));
        }
      }
    } finally {
      syncingFocus = false;
    }
  };

  const placeModal = (win, x, y, w, h) => {
    const v = viewportSize();
    const ox = Number(win.dataset.dragX) || 0;
    const oy = Number(win.dataset.dragY) || 0;
    const curW = w != null ? Math.min(Math.max(220, w), v.w - 8) : (win.offsetWidth || 320);
    const curH = h != null ? Math.min(Math.max(150, h), v.h - 8) : (win.offsetHeight || 220);
    const cx = Math.max(0, Math.min(x, v.w - curW));
    const cy = Math.max(0, Math.min(y, v.h - curH));
    win.style.left = (cx - ox) + 'px';
    win.style.top = (cy - oy) + 'px';
    if (w != null) win.style.width = Math.round(curW) + 'px';
    if (h != null) win.style.height = Math.round(curH) + 'px';
  };

  const pinModal = (win) => {
    const r = win.getBoundingClientRect?.() || { left: 0, top: 0, width: win.offsetWidth || 320, height: win.offsetHeight || 220 };
    if (!win.dataset.dragX) {
      Object.assign(win.style, { position: 'fixed', inset: 'auto', margin: '0', left: '0px', top: '0px', width: r.width + 'px' });
      const o = win.getBoundingClientRect?.() || { left: 0, top: 0 };
      win.dataset.dragX = String(o.left || 0);
      win.dataset.dragY = String(o.top || 0);
      placeModal(win, r.left, r.top);
    }
    return r;
  };

  const KEEP = 96; // px of a dragged window that stay on screen
  const applyDesktopRect = (win, x, y, w, h, userMoved = false) => {
    const b = stageBounds(win);
    const cw = Math.min(Math.max(220, w), b.width);
    const ch = Math.min(Math.max(150, h), b.height);
    // A person may push a window past the side and bottom edges, as on a real desktop; its title bar stays in reach.
    const cx = userMoved ? Math.max(KEEP - cw, Math.min(x, b.width - KEEP)) : Math.max(0, Math.min(x, b.width - cw));
    const cy = Math.max(0, Math.min(y, b.height - (userMoved ? KEEP / 2 : ch)));
    win.style.setProperty('--x', Math.round(cx) + 'px');
    win.style.setProperty('--y', Math.round(cy) + 'px');
    win.style.setProperty('--w', Math.round(cw) + 'px');
    win.style.setProperty('--h', Math.round(ch) + 'px');
    if (userMoved && win.dataset) win.dataset.winMoved = '1';
  };

  // Space right of and below a window: growing past it would push the window back.
  const roomFor = (win, isDesk, l, t) => {
    const v = viewportSize();
    const b = isDesk ? stageBounds(win) : { width: v.w, height: v.h };
    const gutter = isDesk ? 4 : 0; // .desktop-window keeps 0.25rem clear of the edge
    return { w: Math.max(b.width - l - gutter, win.offsetWidth || 0), h: Math.max(b.height - t - gutter, win.offsetHeight || 0) };
  };

  const snap = (win, side) => {
    if (!win || !win.matches?.('.desktop-window')) return;
    if (win.classList?.contains?.('is-dialog')) return;
    if (isHomeMode(win)) return;
    setMax(win, false);
    win.classList.remove('is-snapped-left', 'is-snapped-right');
    const b = stageBounds(win);
    const half = b.book ? Math.floor((b.width - 20) / 2) : Math.floor(b.width / 2);
    win.style.setProperty('--snap-w', half + 'px');
    if (side === 'left') {
      win.classList.add('is-snapped-left');
      applyDesktopRect(win, 0, 0, half, b.height, true);
    } else if (side === 'right') {
      win.classList.add('is-snapped-right');
      applyDesktopRect(win, b.width - half, 0, half, b.height, true);
    }
  };

  const isHomeMode = (win) => {
    const desk = win.closest?.('.desktop');
    const shell = desk && typeof getComputedStyle === 'function'
      ? getComputedStyle(desk).getPropertyValue('--_shell').trim()
      : '';
    if (shell === 'home') return true;
    return typeof matchMedia === 'function' && Boolean(matchMedia('(max-width: 480px)')?.matches);
  };

  const fitToContent = (win, targetW, targetH) => {
    if (!win || !win.matches?.('.desktop-window')) return false;
    if (maxed(win) || win.dataset?.winMoved === '1' || isHomeMode(win)) return false;
    if (win.classList?.contains?.('is-snapped-left') || win.classList?.contains?.('is-snapped-right')) return false;
    if (win.hasAttribute?.('data-minimized') || win.querySelector?.(':scope > input.window-minimize:checked, :scope > input.window-close:checked')) return false;
    const b = stageBounds(win);
    const r = win.getBoundingClientRect?.();
    const curX = r && b.width ? Math.max(0, r.left - b.left) : (parseFloat(win.style.getPropertyValue('--x')) || 24);
    const curY = r && b.height ? Math.max(0, r.top - b.top) : (parseFloat(win.style.getPropertyValue('--y')) || 24);
    const curW = r && r.width ? r.width : (win.offsetWidth || targetW || 420);
    const curH = r && r.height ? r.height : (win.offsetHeight || targetH || 280);
    const nextW = targetW != null ? targetW : curW;
    const nextH = targetH != null ? targetH : curH;
    applyDesktopRect(win, curX, curY, nextW, nextH, false);
    return true;
  };

  const clamp = (win) => {
    if (!win || maxed(win)) return;
    if (win.hasAttribute?.('data-minimized')) return;
    if (win.querySelector?.(':scope > input.window-minimize:checked, :scope > input.window-close:checked')) return;
    if (win.matches?.('.desktop-window') && isHomeMode(win)) return;
    const r = win.getBoundingClientRect?.();
    if (!r || (r.width === 0 && r.height === 0)) return;
    if (win.matches?.('.desktop-window')) {
      const b = stageBounds(win);
      applyDesktopRect(win, r.left - b.left, r.top - b.top, r.width || win.offsetWidth || 420, r.height || win.offsetHeight || 280);
    } else if (win.dataset?.dragX) {
      placeModal(win, r.left, r.top);
    }
  };

  const bindDragSession = (host, pointerId, onMove, onEnd, deferCapture = false) => {
    if (!deferCapture) {
      try { host.setPointerCapture?.(pointerId); } catch (_) {}
    }
    let finished = false;
    let lastMoveEv = null;
    const move = (ev) => {
      if (finished || ev === lastMoveEv) return;
      if (ev?.pointerId != null && pointerId != null && ev.pointerId !== pointerId) return;
      lastMoveEv = ev;
      onMove(ev);
    };
    const end = (ev) => {
      if (finished) return;
      // A touch starts captured by the title text; the header taking it over is not the end of the drag.
      if (ev?.type === 'lostpointercapture' && ev.target && ev.target !== host) return;
      if (ev?.type !== 'lostpointercapture' && ev?.pointerId != null && pointerId != null && ev.pointerId !== pointerId) return;
      finished = true;
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', end);
      host.removeEventListener('pointercancel', end);
      host.removeEventListener('lostpointercapture', end);
      offWin('pointermove', move);
      offWin('pointerup', end);
      offWin('pointercancel', end);
      onEnd(ev);
    };
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', end);
    host.addEventListener('lostpointercapture', end);
    onWin('pointermove', move);
    onWin('pointerup', end);
    onWin('pointercancel', end);
  };

  const ensureHandles = (root = document) => {
    if (!root) return;
    const wins = [];
    if (root.matches?.('.desktop-window, .modal[data-resize], .modal.is-resizable')) wins.push(root);
    if (root.querySelectorAll) {
      root.querySelectorAll('.desktop-window, .modal[data-resize], .modal.is-resizable').forEach((w) => {
        if (!wins.includes(w)) wins.push(w);
      });
    }
    wins.forEach((win) => {
      if (win.dataset?.resizeInit) return;
      if (win.dataset) win.dataset.resizeInit = '1';
      for (const dir of DIRS) {
        const h = document.createElement('span');
        h.className = 'window-resize';
        h.setAttribute('data-resize', dir);
        h.setAttribute('aria-hidden', 'true');
        win.appendChild(h);
      }
    });
  };

  const getSnapPreview = (stage) => {
    if (!stage) return null;
    let p = stage.querySelector(':scope > .desktop-snap-preview');
    if (!p) {
      p = document.createElement('div');
      p.className = 'desktop-snap-preview';
      p.setAttribute('aria-hidden', 'true');
      stage.appendChild(p);
    }
    return p;
  };

  let lastTap = { t: 0, win: null, x: 0, y: 0 };

  document.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.button !== undefined && e.button !== 0)) return;
    const target = e.target;

    // 1. Focus/raise any tapped window first (even when clicking inside body).
    const anyWin = winBox(target);
    if (anyWin) focus(anyWin);

    // 2. 8-way resize handle drag
    const handle = target?.closest?.('.window-resize[data-resize]');
    if (handle) {
      const win = winBox(handle);
      if (!win || maxed(win)) return;
      const dir = handle.getAttribute('data-resize');
      const isDesk = Boolean(win.matches?.('.desktop-window'));
      const b = stageBounds(win);
      const r = isDesk ? (win.getBoundingClientRect?.() || { left: 0, top: 0, width: 420, height: 280 }) : pinModal(win);
      const start = {
        x: e.clientX, y: e.clientY,
        l: isDesk ? (r.left - b.left) : r.left,
        t: isDesk ? (r.top - b.top) : r.top,
        w: r.width || win.offsetWidth || 320,
        h: r.height || win.offsetHeight || 220
      };
      const room = roomFor(win, isDesk, start.l, start.t);
      e.preventDefault?.();
      win.classList.remove('is-snapped-left', 'is-snapped-right');
      win.classList.add('is-resizing');
      bindDragSession(handle, e.pointerId, (ev) => {
        const dx = ev.clientX - start.x;
        const dy = ev.clientY - start.y;
        let l = start.l, t = start.t, w = start.w, h = start.h;
        if (dir.includes('e')) w = Math.min(start.w + dx, room.w);
        if (dir.includes('s')) h = Math.min(start.h + dy, room.h);
        if (dir.includes('w')) {
          const right = start.l + start.w;
          l = Math.max(Math.min(0, start.l), Math.min(start.l + dx, right - 220));
          w = right - l;
        }
        if (dir.includes('n')) {
          const bottom = start.t + start.h;
          t = Math.max(0, Math.min(start.t + dy, bottom - 160));
          h = bottom - t;
        }
        if (isDesk) applyDesktopRect(win, l, t, w, h, true);
        else placeModal(win, l, t, w, h);
      }, () => {
        win.classList.remove('is-resizing');
      });
      return;
    }

    // 3. Split-pane drag handle
    const splitHandle = target?.closest?.('.split-handle');
    if (splitHandle) {
      const split = splitHandle.closest?.('.split');
      if (!split?.getBoundingClientRect) return;
      const vertical = split.classList.contains('is-vertical');
      e.preventDefault?.();
      splitHandle.classList.add('is-dragging');
      bindDragSession(splitHandle, e.pointerId, (ev) => {
        const sr = split.getBoundingClientRect();
        const ratio = vertical
          ? ((ev.clientY - sr.top) / Math.max(1, sr.height))
          : ((ev.clientX - sr.left) / Math.max(1, sr.width));
        const pct = Math.max(18, Math.min(82, Math.round(ratio * 100)));
        split.style.setProperty('--split-size', pct + '%');
        splitHandle.setAttribute('aria-valuenow', String(pct));
      }, () => {
        splitHandle.classList.remove('is-dragging');
      });
      return;
    }

    // 4. Desktop icon: touch/pen 1-tap open vs drag to reposition (mouse keeps click-select + dblclick)
    const iconEl = target?.closest?.('.desktop-icon');
    if (iconEl && !target?.closest?.('.desktop-window')) {
      const stage = iconEl.closest?.('.desktop-icons') || iconEl.closest?.('.desktop-screen');
      const pointerType = e.pointerType || 'mouse';
      const inHome = isHomeMode(iconEl);
      const sx = e.clientX, sy = e.clientY;
      const ir = iconEl.getBoundingClientRect?.() || { left: 0, top: 0, width: 88, height: 80 };
      const sr = stage?.getBoundingClientRect?.() || { left: 0, top: 0, width: 1024, height: 768 };
      let moved = false;
      let finished = false;
      let lastMoveEv = null;
      const startX = ir.left - sr.left;
      const startY = ir.top - sr.top;

      const cleanup = () => {
        iconEl.removeEventListener('pointermove', move);
        iconEl.removeEventListener('pointerup', up);
        iconEl.removeEventListener('pointercancel', up);
        offWin('pointermove', move);
        offWin('pointerup', up);
        offWin('pointercancel', up);
      };

      const move = (ev) => {
        if (finished || ev === lastMoveEv) return;
        if (ev.pointerId != null && e.pointerId != null && ev.pointerId !== e.pointerId) return;
        lastMoveEv = ev;
        const dist = Math.hypot(ev.clientX - sx, ev.clientY - sy);
        if (!moved && dist < 10) return;
        if (!moved && !inHome) {
          try { iconEl.setPointerCapture?.(e.pointerId); } catch (_) {}
        }
        if (!moved && typeof window !== 'undefined') window.osContextMenu?.cancelTouchHold?.();
        moved = true;
        if (inHome) return;
        iconEl.classList.add('is-dragging');
        iconEl.setAttribute('data-pos', '1');
        const nx = Math.max(0, Math.min(startX + (ev.clientX - sx), sr.width - (ir.width || 88)));
        const ny = Math.max(0, Math.min(startY + (ev.clientY - sy), sr.height - (ir.height || 80)));
        iconEl.style.setProperty('--icon-x', Math.round(nx) + 'px');
        iconEl.style.setProperty('--icon-y', Math.round(ny) + 'px');
      };
      const up = (ev) => {
        if (finished) return;
        if (ev?.pointerId != null && e.pointerId != null && ev.pointerId !== e.pointerId) return;
        finished = true;
        iconEl.classList.remove('is-dragging');
        cleanup();
        if (moved) {
          if (!inHome) {
            iconEl.dataset.justDragged = '1';
            setTimeout(() => { if (iconEl.dataset) delete iconEl.dataset.justDragged; }, 350);
          }
          return;
        }
        if (ev?.type === 'pointercancel' || (typeof window !== 'undefined' && window.osContextMenu?.isLongPressActive?.())) {
          return;
        }
        if (pointerType === 'touch' || pointerType === 'pen') {
          const radio = iconEl.querySelector('input[type="radio"]');
          if (radio && !radio.checked) {
            radio.checked = true;
            radio.dispatchEvent?.(new Event('change', { bubbles: true }));
          }
          const appHref = iconEl.dataset?.appLaunch;
          if (appHref && typeof window !== 'undefined' && typeof window.osDesktopApps?.open === 'function') {
            iconEl.dataset.justDragged = '1';
            setTimeout(() => { if (iconEl.dataset) delete iconEl.dataset.justDragged; }, 350);
            window.osDesktopApps.open(appHref);
            ev.preventDefault?.();
            return;
          }
          const openLabel = iconEl.querySelector('.desktop-icon-open, .desktop-icon-launch');
          const forId = openLabel?.getAttribute?.('for');
          const targetInput = forId ? document.getElementById(forId) : null;
          if (targetInput) {
            if (!targetInput.checked) {
              targetInput.checked = true;
              targetInput.dispatchEvent?.(new Event('change', { bubbles: true }));
            }
            const win = targetInput.closest?.('.desktop-window');
            if (win) focus(win);
            if (iconEl.dataset?.deskDir && typeof window !== 'undefined' && typeof window.osExplorerOpen === 'function') {
              window.osExplorerOpen(iconEl.dataset.deskDir);
            }
            ev.preventDefault?.();
          }
        }
      };
      iconEl.addEventListener('pointermove', move);
      iconEl.addEventListener('pointerup', up);
      iconEl.addEventListener('pointercancel', up);
      onWin('pointermove', move);
      onWin('pointerup', up);
      onWin('pointercancel', up);
      return;
    }

    // 5. Window title bar drag + double-tap maximize + edge snap
    const [win, h] = headerOf(target);
    if (!win) return;
    if (win.matches?.('.desktop-window') && isHomeMode(win)) return;
    if (e.timeStamp - lastTap.t < 380 && lastTap.win === win && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 18) {
      lastTap = { t: 0, win: null, x: 0, y: 0 };
      if (!win.classList?.contains?.('is-dialog')) setMax(win);
      return;
    }
    lastTap = { t: e.timeStamp, win, x: e.clientX, y: e.clientY };
    if (maxed(win)) return;

    const isDesk = Boolean(win.matches?.('.desktop-window'));
    const b = stageBounds(win);
    const r = win.getBoundingClientRect?.() || { left: 0, top: 0, width: win.offsetWidth || 400, height: win.offsetHeight || 280 };
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    const origW = r.width || win.offsetWidth || 400;
    const origH = r.height || win.offsetHeight || 280;
    const isTouchHeader = e.pointerType === 'touch' || e.pointerType === 'pen';
    let headerDragStarted = !isTouchHeader;
    const hStartX = e.clientX, hStartY = e.clientY;
    let snapSide = '';
    const isDialog = Boolean(win.classList?.contains?.('is-dialog'));
    const preview = (isDesk && !isDialog) ? getSnapPreview(b.stage) : null;

    bindDragSession(h, e.pointerId, (ev) => {
      if (!headerDragStarted) {
        if (Math.hypot((ev.clientX ?? hStartX) - hStartX, (ev.clientY ?? hStartY) - hStartY) < 10) return;
        headerDragStarted = true;
        if (typeof window !== 'undefined') window.osContextMenu?.cancelTouchHold?.();
        try { h.setPointerCapture?.(e.pointerId); } catch (_) {}
      }
      win.classList.add('is-dragging');
      win.classList.remove('is-snapped-left', 'is-snapped-right');
      if (isDesk) {
        const nx = (ev.clientX - dx) - b.left;
        const ny = (ev.clientY - dy) - b.top;
        applyDesktopRect(win, nx, ny, origW, origH, true);
        if (isDialog) {
          snapSide = '';
        } else {
          const relX = ev.clientX - b.left;
          const hingeMid = b.width / 2;
          if (relX < 18 || (b.book && relX > hingeMid - 28 && relX < hingeMid)) snapSide = 'left';
          else if (relX > b.width - 18 || (b.book && relX >= hingeMid && relX < hingeMid + 28)) snapSide = 'right';
          else snapSide = '';
          if (preview) {
            preview.style.setProperty('--snap-w', (b.book ? Math.floor((b.width - 20) / 2) : Math.floor(b.width / 2)) + 'px');
            preview.setAttribute('data-side', snapSide);
          }
        }
      } else {
        pinModal(win);
        placeModal(win, ev.clientX - dx, ev.clientY - dy);
      }
    }, () => {
      win.classList.remove('is-dragging');
      if (preview) preview.removeAttribute('data-side');
      if (!headerDragStarted) {
        // A held press that never moved opens the menu; it is not the first tap of a double tap.
        if (typeof window !== 'undefined' && window.osContextMenu?.isLongPressActive?.()) lastTap = { t: 0, win: null, x: 0, y: 0 };
        return;
      }
      if (isDesk && snapSide) snap(win, snapSide);
    }, isTouchHeader);
  });

  // Prevent suppressed open click right after icon drag
  document.addEventListener('click', (e) => {
    const icon = e.target?.closest?.('.desktop-icon[data-just-dragged]');
    if (icon) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Keyboard move / resize on window header + split-handle arrows
  document.addEventListener('keydown', (e) => {
    const splitHandle = e.target?.closest?.('.split-handle');
    if (splitHandle && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const split = splitHandle.closest?.('.split');
      if (!split) return;
      e.preventDefault();
      // --split-size may be px or rem; step from the share the pane really has.
      const size = split.style.getPropertyValue('--split-size');
      const sr = split.getBoundingClientRect?.(), pr = split.firstElementChild?.getBoundingClientRect?.();
      const measured = !sr || !pr ? 50 : split.classList.contains('is-vertical') ? pr.height / sr.height * 100 : pr.width / sr.width * 100;
      const cur = (size.trim().endsWith('%') ? parseFloat(size) : measured) || 50;
      const delta = (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) * (e.shiftKey ? 10 : 3);
      const pct = Math.max(18, Math.min(82, Math.round(cur + delta)));
      split.style.setProperty('--split-size', pct + '%');
      splitHandle.setAttribute('aria-valuenow', String(pct));
      return;
    }

    const [win, h] = headerOf(e.target);
    if (!win || e.target !== h || !e.altKey || !STEP[e.key] || maxed(win)) return;
    e.preventDefault();
    const isDesk = Boolean(win.matches?.('.desktop-window'));
    const b = stageBounds(win);
    const r = isDesk ? (win.getBoundingClientRect?.() || { left: 0, top: 0, width: 420, height: 280 }) : pinModal(win);
    const n = e.shiftKey ? 24 : 16;
    const dx = STEP[e.key][0] * n, dy = STEP[e.key][1] * n;
    if (e.shiftKey && e.ctrlKey) {
      const l = isDesk ? r.left - b.left : r.left, t = isDesk ? r.top - b.top : r.top;
      const room = roomFor(win, isDesk, l, t);
      const w = Math.min(r.width + dx, room.w), ht = Math.min(r.height + dy, room.h);
      if (isDesk) applyDesktopRect(win, l, t, w, ht, true);
      else placeModal(win, l, t, w, ht);
    } else {
      if (isDesk) applyDesktopRect(win, (r.left - b.left) + dx, (r.top - b.top) + dy, r.width, r.height, true);
      else placeModal(win, r.left + dx, r.top + dy);
    }
  });

  // Touch menubar toggle + viewport flip helper (guarded: init() runs again after every htmx swap)
  const initMenubar = () => {
    if (typeof window !== 'undefined' && window.__ftlMenubarInit) return;
    if (typeof window !== 'undefined') window.__ftlMenubarInit = true;
    const closeAll = (except) => {
      document.querySelectorAll?.(':is(.menubar, .context-menu) .has-submenu.is-open, :is(.menubar, .context-menu) .has-submenu > [aria-expanded="true"]').forEach((el) => {
        const li = el.matches?.('.has-submenu') ? el : el.parentElement;
        if (except && li && (except === li || except.closest?.('.has-submenu') === li || li.contains?.(except))) return;
        li?.classList?.remove('is-open', 'is-flip', 'is-flip-start');
        const trg = li?.querySelector?.(':scope > :is(button, a)');
        trg?.setAttribute?.('aria-expanded', 'false');
      });
    };
    document.addEventListener('click', (e) => {
      const trigger = e.target?.closest?.(':is(.menubar, .context-menu) .has-submenu > :is(button, a)');
      if (!trigger) {
        if (!e.target?.closest?.('.menubar, .context-menu') || e.target?.closest?.(':is(.menubar, .context-menu) :is(a, button, label, [role^="menuitem"])')) closeAll(null);
        return;
      }
      const li = trigger.parentElement;
      const ul = li?.querySelector?.(':scope > ul');
      if (!ul) return;
      if (trigger.tagName === 'BUTTON' || trigger.getAttribute('href') === '#') e.preventDefault?.();
      const willOpen = !(li.classList.contains('is-open') || trigger.getAttribute('aria-expanded') === 'true');
      closeAll(li);
      li.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (!willOpen) li.classList.remove('is-flip', 'is-flip-start');
      if (willOpen && ul.getBoundingClientRect) {
        li.classList.remove('is-flip', 'is-flip-start');
        let ur = ul.getBoundingClientRect();
        const vw = viewportSize().w;
        const rtl = document.documentElement?.dir === 'rtl' || (typeof getComputedStyle === 'function' && getComputedStyle(document.documentElement)?.direction === 'rtl');
        const overStart = rtl ? ur.left < 6 : ur.right > vw - 6;
        if (overStart) {
          li.classList.add('is-flip');
          ur = ul.getBoundingClientRect();
        }
        const overFlip = rtl ? ur.right > vw - 6 : ur.left < 6;
        if (overFlip) {
          li.classList.remove('is-flip');
          li.classList.add('is-flip-start');
        }
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll(null);
    });
  };

  onWin('resize', () => {
    document.querySelectorAll?.('.desktop-window, [data-drag][data-drag-x]').forEach((win) => {
      if (win.matches?.('.desktop-window')) {
        if (!maxed(win) && !win.hasAttribute?.('data-minimized') && !win.querySelector?.(':scope > input.window-minimize:checked, :scope > input.window-close:checked') && !isHomeMode(win)) {
          if (win.classList?.contains?.('is-snapped-left')) { snap(win, 'left'); return; }
          if (win.classList?.contains?.('is-snapped-right')) { snap(win, 'right'); return; }
        }
        if (win.dataset?.winMoved === '1') clamp(win);
        return;
      }
      clamp(win);
    });
  });

  document.addEventListener('change', (e) => {
    const t = e?.target;
    if (!t) return;
    const isMax = Boolean(t.matches?.('.desktop-window > input.window-max') || t.classList?.contains?.('window-max'));
    if (isMax) {
      const wMax = t.closest?.('.desktop-window') || t.parentElement;
      if (wMax && wMax.matches?.('.desktop-window')) {
        wMax.classList?.remove?.('is-snapped-left', 'is-snapped-right');
        wMax.classList?.toggle?.('is-maximized', Boolean(t.checked));
        if (!t.checked && wMax.dataset?.winMoved === '1') clamp(wMax);
      }
      return;
    }
    if (!t.checked) return;
    const isHide = Boolean(t.matches?.('.desktop-window > input.window-minimize, .desktop-window > input.window-close') || t.classList?.contains?.('window-minimize') || t.classList?.contains?.('window-close'));
    const isOpen = Boolean(t.matches?.('.desktop-window > input.window-open') || t.classList?.contains?.('window-open'));
    const isApp = Boolean(t.matches?.('.desktop-window > input.window-app') || t.classList?.contains?.('window-app'));
    const win = t.closest?.('.desktop-window') || t.parentElement;
    if (!win || !win.matches?.('.desktop-window')) return;
    if (isHide) {
      win.classList?.remove?.('is-active');
      const appId = win.querySelector?.(':scope > input.window-app')?.id;
      const shell = win.closest?.('.desktop') || document;
      if (appId) {
        shell.querySelectorAll?.('.taskbar-task').forEach((tb) => {
          if (tb.getAttribute?.('for') === appId) tb.classList?.remove?.('is-active');
        });
      }
      if (!syncingFocus) {
        const desk = win.closest?.('.desktop, .desktop-screen') || document;
        let topWin = null;
        let topZ = -1;
        desk.querySelectorAll?.('.desktop-window').forEach((cand) => {
          if (cand === win) return;
          if (!cand.querySelector?.(':scope > input.window-open:checked')) return;
          const z = Number(cand.style?.zIndex) || 0;
          if (z >= topZ) { topZ = z; topWin = cand; }
        });
        if (topWin) focus(topWin);
      }
      return;
    }
    if (!isOpen && !isApp) return;
    focus(win);
    if (isOpen) {
      clamp(win);
      document.querySelectorAll?.('.start-menu[popover], .start-menu:popover-open, #desk-context-menu[popover], #desk-context-menu:popover-open, #os-ctx-menu:popover-open').forEach((menu) => {
        try { menu.hidePopover?.(); } catch (_) {}
      });
    }
  });

  // Focus/restore built-in windows even when their <input class="window-open|window-app"> is already checked
  document.addEventListener('click', (e) => {
    const lbl = e.target?.closest?.('label[for]');
    const forId = lbl?.getAttribute?.('for');
    if (!forId) return;
    const targetInput = document.getElementById(forId);
    if (!targetInput) return;
    const isOpen = Boolean(targetInput.matches?.('.desktop-window > input.window-open'));
    const isApp = Boolean(targetInput.matches?.('.desktop-window > input.window-app'));
    if (!isOpen && !isApp) return;
    const win = targetInput.closest?.('.desktop-window');
    if (!win) return;
    if (targetInput.checked) {
      focus(win);
      if (isOpen) {
        clamp(win);
        document.querySelectorAll?.('.start-menu[popover], .start-menu:popover-open, #desk-context-menu[popover], #desk-context-menu:popover-open, #os-ctx-menu:popover-open').forEach((menu) => {
          try { menu.hidePopover?.(); } catch (_) {}
        });
      }
    }
  });

  const init = (root = document) => {
    ensureHandles(root);
    initMenubar();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
  } else {
    init(document);
  }
  document.addEventListener('htmx:afterSwap', (e) => init(e?.detail?.target || e?.target || document));
  document.addEventListener('htmx:after:swap', (e) => init(e?.detail?.target || e?.target || document));

  if (typeof window !== 'undefined') {
    window.ftlWindows = { init, ensureHandles, focus, clamp, maximize: setMax, snap, fitToContent, stageBounds, isHomeMode };
  }
})();
