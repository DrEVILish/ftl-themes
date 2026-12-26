// Progressive Web App integration: service worker lifecycle, install prompt,
// Window Controls Overlay CSS geometry sync, and offline readiness status.
(() => {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.osPwa) return;

  let deferredPrompt = null;
  let swReg = null;
  let swState = "unsupported";
  let installed = false;

  const isStandalone = () => {
    try {
      if (window.matchMedia?.("(display-mode: standalone)")?.matches) return true;
      if (window.matchMedia?.("(display-mode: window-controls-overlay)")?.matches) return true;
      return Boolean(window.navigator?.standalone);
    } catch (_) {
      return false;
    }
  };

  const parentPwa = () => {
    try {
      if (window.parent && window.parent !== window && window.parent.osPwa) {
        return window.parent.osPwa;
      }
    } catch (_) {}
    return null;
  };

  const getState = () => {
    const p = parentPwa();
    if (p && typeof p.getState === "function") return p.getState();
    return {
      canInstall: Boolean(deferredPrompt),
      installed: installed || isStandalone(),
      standalone: isStandalone(),
      online: typeof navigator !== "undefined" ? navigator.onLine !== false : true,
      sw: swState,
      wco: Boolean(navigator?.windowControlsOverlay?.visible),
    };
  };

  const syncDom = () => {
    const s = getState();
    const html = document.documentElement;
    if (html?.dataset) {
      if (s.standalone) html.dataset.pwaStandalone = "1";
      else delete html.dataset.pwaStandalone;
      html.dataset.pwaOnline = s.online ? "1" : "0";
    }
    document.querySelectorAll?.("[data-pwa-install]").forEach((btn) => {
      btn.disabled = !s.canInstall || s.installed;
      if (s.installed) {
        btn.textContent = btn.dataset.pwaInstalledLabel || "Installed as App";
      } else if (s.canInstall) {
        btn.textContent = btn.dataset.pwaReadyLabel || "Install App";
      } else {
        btn.textContent = btn.dataset.pwaWaitLabel || "Install (Use Browser Menu)";
      }
    });
    document.querySelectorAll?.("[data-pwa-status]").forEach((el) => {
      if (!s.online) {
        el.textContent = "Offline (cached shell active)";
      } else if (s.installed) {
        el.textContent = s.sw === "active" ? "Installed PWA · Offline cache ready" : "Installed PWA";
      } else if (s.canInstall) {
        el.textContent = "Ready to install as standalone app";
      } else if (s.sw === "active") {
        el.textContent = "Offline cache ready · Install via browser menu";
      } else if (s.sw === "file") {
        el.textContent = "Serve over http://localhost for PWA offline cache";
      } else {
        el.textContent = "Online · App shell active";
      }
    });
    document.dispatchEvent?.(new CustomEvent("pwa:state", { detail: s }));
  };

  const syncWco = () => {
    const wco = navigator?.windowControlsOverlay;
    const html = document.documentElement;
    if (!wco || !html?.style) return;
    try {
      if (wco.visible && wco.getTitlebarAreaRect) {
        const r = wco.getTitlebarAreaRect();
        html.style.setProperty("--wco-x", `${Math.round(r.x)}px`);
        html.style.setProperty("--wco-width", `${Math.round(r.width)}px`);
        html.style.setProperty("--wco-height", `${Math.round(r.height)}px`);
      } else {
        html.style.removeProperty("--wco-x");
        html.style.removeProperty("--wco-width");
        html.style.removeProperty("--wco-height");
      }
    } catch (_) {}
    syncDom();
  };

  const install = async () => {
    const p = parentPwa();
    if (p && typeof p.install === "function") return p.install();
    if (!deferredPrompt) return { outcome: "unavailable" };
    deferredPrompt.prompt();
    let choice = { outcome: "dismissed" };
    try {
      choice = await deferredPrompt.userChoice;
    } catch (_) {}
    if (choice?.outcome === "accepted") installed = true;
    deferredPrompt = null;
    syncDom();
    return choice;
  };

  const clearCaches = async () => {
    const p = parentPwa();
    if (p && typeof p.clearCaches === "function") return p.clearCaches();
    if (typeof caches === "undefined") return 0;
    // Same prefix as sw.js: other projects on this origin keep their caches.
    const keys = (await caches.keys()).filter((k) => k.startsWith("os-shell-cache-"));
    await Promise.all(keys.map((k) => caches.delete(k)));
    syncDom();
    return keys.length;
  };

  const registerSw = async () => {
    const proto = window.location?.protocol || "";
    if (proto !== "http:" && proto !== "https:") {
      swState = "file";
      syncDom();
      return null;
    }
    if (!("serviceWorker" in navigator)) {
      swState = "unsupported";
      syncDom();
      return null;
    }
    try {
      swState = "registering";
      swReg = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
      swState = swReg.active ? "active" : swReg.installing || swReg.waiting ? "installing" : "registered";
      swReg.addEventListener?.("updatefound", () => {
        const next = swReg.installing;
        next?.addEventListener?.("statechange", () => {
          if (next.state === "activated") {
            swState = "active";
            syncDom();
          }
        });
      });
      navigator.serviceWorker.ready?.then?.(() => {
        swState = "active";
        syncDom();
      });
      syncDom();
      return swReg;
    } catch (_) {
      swState = "error";
      syncDom();
      return null;
    }
  };

  window.addEventListener?.("beforeinstallprompt", (e) => {
    e.preventDefault?.();
    deferredPrompt = e;
    syncDom();
  });

  window.addEventListener?.("appinstalled", () => {
    installed = true;
    deferredPrompt = null;
    syncDom();
  });

  window.addEventListener?.("online", syncDom);
  window.addEventListener?.("offline", syncDom);

  if (navigator?.windowControlsOverlay?.addEventListener) {
    navigator.windowControlsOverlay.addEventListener("geometrychange", syncWco);
  }

  document.addEventListener?.("click", (e) => {
    const btn = e.target?.closest?.("[data-pwa-install]");
    if (!btn) return;
    install();
  });

  window.osPwa = {
    getState,
    install,
    clearCaches,
    ready: () => registerSw(),
  };

  const boot = () => {
    syncWco();
    const p = parentPwa();
    if (p) {
      try {
        window.parent.document?.addEventListener?.("pwa:state", syncDom);
        const cleanup = () => {
          try { window.parent?.document?.removeEventListener?.("pwa:state", syncDom); } catch (_) {}
        };
        window.addEventListener?.("pagehide", cleanup, { once: true });
        window.addEventListener?.("unload", cleanup, { once: true });
      } catch (_) {}
      syncDom();
      return;
    }
    registerSw();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
