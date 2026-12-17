/* App-owned readiness hook for the CSS-themed boot/loading screen. */
(function () {
  var screen = document.querySelector(".splash[data-boot-screen]");
  if (!screen) return;
  var app = document.querySelector(".app-main, main");
  var startedAt = typeof Date !== "undefined" && typeof Date.now === "function" ? Date.now() : 0;
  if (app) app.setAttribute("aria-busy", "true");
  document.addEventListener("ftl:app-ready", function () {
    var root = document.documentElement;
    var ds = root && root.dataset ? root.dataset : null;
    var reduced = Boolean(
      (ds && (ds.motion === "reduced" || ds.motion === "none")) ||
      (typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    );
    var attr = typeof screen.getAttribute === "function" ? screen.getAttribute("data-boot-min") : null;
    var parsedAttr = attr ? parseInt(attr, 10) : 0;
    var minHold = 0;
    if (!reduced && typeof setTimeout === "function") {
      if (parsedAttr > 0) minHold = parsedAttr;
      else if (ds && ds.theme === "winxp-luna") minHold = 1500;
    }
    var wait = minHold > 0 ? Math.max(0, minHold - (Date.now() - startedAt)) : 0;
    function dismiss() {
      if (app) app.removeAttribute("aria-busy");
      screen.hidden = true;
      if (ds) ds.appReady = "";
      try {
        if (typeof Event === "function") document.dispatchEvent(new Event("ftl:boot-dismissed"));
      } catch (_) {}
    }
    if (wait > 0) setTimeout(dismiss, wait);
    else dismiss();
  }, { once: true });
  window.ftlAppReady = function () {
    document.dispatchEvent(new Event("ftl:app-ready"));
  };
})();
