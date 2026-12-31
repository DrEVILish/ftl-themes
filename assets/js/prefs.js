/* ftl-themes: reference script for the .prefs panel and .splash intro
 * (PLAN.md §10, §12, §13). Not part of the contract: an app can render
 * the same data-* attributes on <html> server-side instead.
 *
 * Load it in <head>, after the theme stylesheet, so stored choices apply
 * before first paint. It writes each .prefs control to data-<name> on
 * <html> as it changes, stores the overrides in localStorage, and leaves
 * a setting unset (following the OS) until the user picks something.
 * A control with data-media="(media query)" starts checked when the OS
 * already asks for it; a switch with data-off="value" writes that value
 * when unchecked against the OS (e.g. transparency "default"). */
(function () {
  var html = document.documentElement, KEY = "display-prefs", prefs = {};
  var NAMES = /^(text-size|density|contrast|motion|transparency|pointer|underline-links|accent)$/;
  function load() {
    try {
      var parsed = JSON.parse(localStorage.getItem(KEY));
      prefs = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (e) { prefs = {}; }
  }
  load();
  try { if (sessionStorage.getItem("splash-seen")) html.setAttribute("data-splash-seen", ""); } catch (e) {}
  function os(el) { return Boolean(el?.dataset?.media && typeof matchMedia === "function" && matchMedia(el.dataset.media).matches); }
  function swatch(n, part) { return typeof getComputedStyle === "function" ? getComputedStyle(html).getPropertyValue("--accent-swatch-" + n + (part || "")).trim() : ""; }
  function attr(name, v) { v ? html.setAttribute("data-" + name, v) : html.removeAttribute("data-" + name); }
  function norm(name, v) { return name === "contrast" && v === "standard" ? "" : (v || ""); }
  // A swatch the current theme doesn't declare is never applied.
  function apply() { for (var k in prefs) if (NAMES.test(k)) { var v = norm(k, prefs[k]); attr(k, k === "accent" && !swatch(v) ? "" : v); } }
  function each(fn) { document.querySelectorAll(".prefs [name]").forEach(function (el) { if (NAMES.test(el.name)) fn(el); }); }
  function sync() {
    each(function (el) {
      var cur = prefs[el.name] == null ? null : norm(el.name, prefs[el.name]);
      var val = norm(el.name, el.value);
      el.checked = cur == null ? el.defaultChecked : val === cur;
    });
    each(function (el) { if (prefs[el.name] == null && os(el)) el.checked = true; });
  }
  function accents() {
    document.querySelectorAll("[data-prefs-accents]").forEach(function (box) {
      box.querySelectorAll("[data-swatch]").forEach(function (l) { l.remove(); });
      for (var n = 1; n <= 6; n++) if (swatch(n)) {
        var l = document.createElement("label");
        l.className = "prefs-swatch";
        l.dataset.swatch = n;
        l.style.cssText = "--swatch: var(--accent-swatch-" + n + "); --on-swatch: var(--on-accent-swatch-" + n + ")";
        l.innerHTML = '<input type="radio" name="accent" value="' + n + '"><span class="visually-hidden"></span>';
        l.lastChild.textContent = swatch(n, "-name").replace(/^["']|["']$/g, "") || "Accent " + n;
        box.appendChild(l);
      }
      var item = box.closest && box.closest(".prefs-item");
      if (item) item.hidden = !box.querySelector("[data-swatch]");
    });
    apply(); sync();
  }
  var saving = false, osSynced = false;
  function save() {
    if (!osSynced) {
      try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
    }
    if (!saving && typeof CustomEvent === "function" && document.dispatchEvent) {
      saving = true;
      try { document.dispatchEvent(new CustomEvent("ftl:prefs-change", { detail: { source: "prefs", prefs: Object.assign({}, prefs) } })); }
      finally { saving = false; }
    }
  }
  apply();
  document.addEventListener("ftl:prefs-change", function (e) {
    if (e && e.detail && e.detail.source === "prefs") return;
    var prev = prefs;
    if (e && e.detail && (e.detail.source === "os-sync" || osSynced) && e.detail.prefs) {
      osSynced = true;
      prefs = Object.assign({}, e.detail.prefs);
    } else {
      load();
    }
    for (var k in prev) if (NAMES.test(k) && !(k in prefs)) attr(k, "");
    apply(); sync();
  });
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (!el.closest || !el.closest(".prefs") || !NAMES.test(el.name)) return;
    if (!osSynced) load();
    var v = norm(el.name, el.checked ? el.value : (el.dataset.off && os(el) ? el.dataset.off : ""));
    if (v) prefs[el.name] = v; else delete prefs[el.name];
    attr(el.name, v); save(); sync();
  });
  document.addEventListener("reset", function (e) {
    if (!e?.target?.matches?.(".prefs")) return;
    for (var k in prefs) if (NAMES.test(k)) attr(k, "");
    prefs = {}; save(); setTimeout(sync);
  });
  document.addEventListener("themechange", accents); // fired by theme-loader.js
  function initDom() {
    accents();
    var s = document.querySelector(".splash[data-intro]:not([hidden])");
    if (s && html.hasAttribute("data-splash-seen")) s.hidden = true;
    else if (s) intro(s);
  }
  if (document.readyState && document.readyState !== "loading") initDom();
  else document.addEventListener("DOMContentLoaded", initDom);
  // Timed intro: hide after data-intro ("2s", "800ms"), or on any key,
  // click or tap; remembered for the session.
  var introTimer = 0, introEnd = null;
  function intro(s) {
    if (introTimer) { clearTimeout(introTimer); introTimer = 0; }
    if (introEnd) { removeEventListener("keydown", introEnd); removeEventListener("pointerdown", introEnd); introEnd = null; }
    var t = parseFloat(s.dataset.intro) * (/ms$/.test(s.dataset.intro) ? 1 : 1000) || 0;
    function end() {
      if (introTimer) { clearTimeout(introTimer); introTimer = 0; }
      s.hidden = true;
      try { sessionStorage.setItem("splash-seen", "1"); } catch (e) {}
      removeEventListener("keydown", end); removeEventListener("pointerdown", end);
      if (introEnd === end) introEnd = null;
    }
    introEnd = end;
    html.removeAttribute("data-splash-seen");
    s.hidden = false;
    introTimer = setTimeout(end, t); addEventListener("keydown", end); addEventListener("pointerdown", end);
  }
  window.playSplash = intro;
})();
