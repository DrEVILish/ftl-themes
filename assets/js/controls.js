/* ftl-themes: keeps each .knob's, .fader's and .slider.is-bipolar's --value (0-1) in step with
 * its range input, which is the one thing CSS cannot read for itself: a
 * knob turns by it, and a theme can draw a fader track that fills to it.
 * Optional: an app that renders --value server-side (or has its own
 * control code) can leave this out. See CONTRACT.md "Mixing-console
 * primitives".
 *
 * Exposes window.ftlControls.init(root) for dynamically inserted fragments
 * and hooks htmx:after:swap (HTMX 4) / htmx:afterSwap (HTMX 2) automatically. */
(function () {
  var inits = [];
  function all(root, sel) {
    root = root && root.querySelectorAll ? root : document;
    var list = Array.prototype.slice.call(root.querySelectorAll(sel));
    if (root.matches && root.matches(sel)) list.unshift(root);
    return list;
  }
  function init(root) {
    for (var i = 0; i < inits.length; i++) inits[i](root);
  }
  function bindDrag(host, pointerId, onMove, onEnd) {
    try { host.setPointerCapture?.(pointerId); } catch (_) {}
    var finished = false, lastEv = null;
    function move(ev) {
      if (finished || ev === lastEv) return;
      if (ev && ev.pointerId != null && pointerId != null && ev.pointerId !== pointerId) return;
      lastEv = ev;
      onMove(ev);
    }
    function end(ev) {
      if (finished) return;
      // A touch starts captured by a child; the host taking it over is not the end of the drag.
      if (ev && ev.type === "lostpointercapture" && ev.target && ev.target !== host) return;
      if (ev && ev.type !== "lostpointercapture" && ev.pointerId != null && pointerId != null && ev.pointerId !== pointerId) return;
      finished = true;
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", end);
      host.removeEventListener("pointercancel", end);
      host.removeEventListener("lostpointercapture", end);
      if (typeof window !== "undefined" && window.removeEventListener) {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
      }
      onEnd(ev);
    }
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", end);
    host.addEventListener("pointercancel", end);
    host.addEventListener("lostpointercapture", end);
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    }
  }
  window.ftlControls = { init: init, _reg: function (fn) { inits.push(fn); fn(document); }, _all: all, _bindDrag: bindDrag };
  document.addEventListener("htmx:after:swap", function (e) { init(e.target); });
  document.addEventListener("htmx:afterSwap", function (e) { init(e.target); });
})();

(function () {
  var SEL = ".knob input, input.fader, input.is-bipolar";
  function sync(input) {
    var host = input.closest(".knob") || input;
    var min = +input.min || 0, max = input.max === "" ? 100 : +input.max;
    host.style.setProperty("--value", max > min ? ((input.value - min) / (max - min)).toFixed(4) : "0");
  }
  function syncCompare(input) {
    var host = input.closest(".compare");
    if (!host) return;
    var min = +input.min || 0, max = input.max === "" ? 100 : +input.max;
    var pct = max > min ? ((input.value - min) / (max - min)) * 100 : 50;
    host.style.setProperty("--pos", pct.toFixed(2) + "%");
  }
  document.addEventListener("input", function (e) {
    if (e.target.matches(SEL)) sync(e.target);
    else if (e.target.matches(".compare > input.compare-range")) syncCompare(e.target);
  });
  window.ftlControls._reg(function (root) {
    window.ftlControls._all(root, SEL).forEach(sync);
    window.ftlControls._all(root, ".compare > input.compare-range").forEach(syncCompare);
  });
})();

/* iPhone Safari moves a range input only when the touch starts on its thumb,
 * so a tap on the track or a grab beside a thin thumb does nothing. There,
 * the value follows the finger from wherever it lands. A swipe across the
 * control scrolls the page (touch-action) and cancels, changing nothing.
 * On every phone, a drag that lands on a waveform marker moves the playhead
 * the same way: the two are often too close for a finger to tell apart. */
(function () {
  var iphone = typeof CSS !== "undefined" && CSS.supports && CSS.supports("-webkit-touch-callout", "none");
  document.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "touch" || !e.target.closest) return;
    var marker = e.target.closest(".waveform > .waveform-marker"), input = marker ? marker.parentElement.querySelector(":scope > input[type=range]") : iphone && e.target;
    if (!input || !input.matches("input[type=range]") || input.disabled || input.closest(".knob")) return;
    var cs = getComputedStyle(input), vertical = cs.writingMode.indexOf("vertical") === 0, rtl = cs.direction === "rtl", moved = false, changed = false;
    function follow(ev) {
      // Until the finger has clearly gone along the control it may be scrolling past.
      moved = moved || (ev.type === "pointerup" && !marker) || Math.abs(vertical ? ev.clientY - e.clientY : ev.clientX - e.clientX) > 8;
      if (!moved) return;
      var r = input.getBoundingClientRect(), min = +input.min || 0, max = input.max === "" ? 100 : +input.max;
      var f = vertical ? (ev.clientY - r.top) / Math.max(1, r.height) : (ev.clientX - r.left) / Math.max(1, r.width);
      f = Math.min(1, Math.max(0, rtl ? 1 - f : f));
      var was = input.value;
      input.value = min + f * (max - min);
      if (input.value === was) return;
      changed = true;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    window.ftlControls._bindDrag(marker || input, e.pointerId, follow, function (ev) {
      if (ev && ev.type === "pointerup") follow(ev);
      if (changed) input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });
})();

/* Knobs turn by dragging up and down, the way hardware-style rotaries are
 * used on touch screens and mixing desks (a native range input drags
 * sideways). Up raises the value; a full sweep is 200px, Shift for fine.
 * Anything with data-for="<range input id>" (a readout showing the value)
 * drags the same way, as does a mixer strip's [data-fader-readout] for its
 * fader. The input still gets keyboard arrows and fires "input" as usual. */
(function () {
  var SWEEP = 200;
  function targetOf(el) {
    var knob = el.closest(".knob");
    if (knob) return knob.querySelector("input[type=range]");
    var src = el.closest("[data-for], [data-fader-readout]");
    if (!src) return null;
    if (src.dataset.for) {
      var byId = document.getElementById(src.dataset.for);
      return byId && byId.matches && byId.matches("input[type=range]") ? byId : null;
    }
    var strip = src.closest(".strip");
    return strip && strip.querySelector("input.fader");
  }
  document.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    var input = targetOf(e.target);
    if (!input || input.disabled) return;
    var min = +input.min || 0, max = input.max === "" ? 100 : +input.max;
    if (!(max > min)) return;
    e.preventDefault();
    input.focus({ preventScroll: true });
    var step = input.step === "any" ? 0 : (+input.step || 1);
    var y0 = e.clientY, v0 = +input.value, host = e.target, changed = false;
    document.documentElement.classList.add("is-dragging-value");
    window.ftlControls._bindDrag(host, e.pointerId, function (ev) {
      var span = (max - min) * (ev.shiftKey ? 0.1 : 1);
      var v = v0 + (y0 - ev.clientY) / SWEEP * span;
      if (step) v = Math.round((v - min) / step) * step + min;
      v = Math.min(max, Math.max(min, v));
      var was = input.value;
      input.value = v;
      if (input.value !== was) {
        changed = true;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, function () {
      document.documentElement.classList.remove("is-dragging-value");
      if (changed) input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });
})();

/* Waveform regions (docs/components/media.md): each region's two range
 * inputs are its edges, in seconds over the whole clip. This keeps
 * --start/--end (0–1) in step, keeps the edges in order with at least
 * data-min-length seconds between them (default: one step), labels each
 * edge with its time, and moves the whole region when its body is dragged
 * (not on .is-static). Both inputs fire "input" and "change" as usual.
 * A button.waveform-marker with data-time seeks the waveform's input there.
 * Over any .waveform it also sets the hover preview: --hover (0–1) and
 * data-hover-time ("m:ss", from the seek input's min and max). */
(function () {
  var SEL = ".waveform-region > input[type=range]";
  function time(s) {
    s = Math.max(0, Math.round(+s));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function edges(region) { return region.querySelectorAll(":scope > input[type=range]"); }
  function sync(region, moved) {
    var e = edges(region), a = e[0], b = e[1];
    // A one-input fade region: the input is the fade-in's end or the fade-out's start.
    if (a && !b && region.matches(".is-fade-in, .is-fade-out")) {
      var lo = +a.min || 0, hi = a.max === "" ? 100 : +a.max;
      region.style.setProperty(region.matches(".is-fade-in") ? "--end" : "--start", ((a.value - lo) / (hi - lo || 1)).toFixed(4));
      a.setAttribute("aria-valuetext", time(a.value));
      return;
    }
    if (!a || !b) return;
    var min = +a.min || 0, max = a.max === "" ? 100 : +a.max, span = max - min || 1;
    var gap = +region.dataset.minLength || +(a.step || 1) || 0;
    if (moved === a && +a.value > +b.value - gap) a.value = Math.max(min, +b.value - gap);
    if (moved === b && +b.value < +a.value + gap) b.value = Math.min(max, +a.value + gap);
    region.style.setProperty("--start", ((a.value - min) / span).toFixed(4));
    region.style.setProperty("--end", ((b.value - min) / span).toFixed(4));
    a.setAttribute("aria-valuetext", time(a.value));
    b.setAttribute("aria-valuetext", time(b.value));
  }
  document.addEventListener("input", function (e) {
    if (!e.target.matches(SEL)) return;
    var region = e.target.parentElement, wf = region.closest(".waveform");
    sync(region, e.target);
    if (region.matches(".waveform-window")) { var t = target(wf); if (t) view(t, +region.style.getPropertyValue("--start"), +region.style.getPropertyValue("--end"), true); }
    else if (wf) outOfView(wf);
  });
  window.ftlControls._reg(function (root) {
    window.ftlControls._all(root, ".waveform-region").forEach(function (r) { sync(r); });
  });
  // A marker button with data-time (seconds) seeks there.
  document.addEventListener("click", function (e) {
    var m = e.target.closest && e.target.closest("button.waveform-marker[data-time]");
    var seek = m && m.parentElement.querySelector(":scope > input[type=range]");
    if (!seek) return;
    seek.value = m.dataset.time;
    seek.dispatchEvent(new Event("input", { bubbles: true }));
    seek.dispatchEvent(new Event("change", { bubbles: true }));
  });
  // Hover preview: --hover (0–1) and data-hover-time from the seek input.
  var hoveredWf = null;
  document.addEventListener("pointermove", function (e) {
    var wf = e.target.closest && e.target.closest(".waveform:not(.is-static)");
    if (hoveredWf && hoveredWf !== wf) {
      hoveredWf.style.removeProperty("--hover");
      hoveredWf.removeAttribute("data-hover-time");
    }
    hoveredWf = wf || null;
    var seek = wf && wf.querySelector(":scope > input[type=range]");
    if (!seek) return;
    var r = wf.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    var min = +seek.min || 0, max = seek.max === "" ? 100 : +seek.max, v = win(wf);
    wf.style.setProperty("--hover", f.toFixed(3));
    wf.setAttribute("data-hover-time", time(min + (v[0] + f * (v[1] - v[0])) * (max - min)));
  });
  document.addEventListener("pointerdown", function (e) {
    var region = e.target;
    if (e.button !== 0 || !region.matches(".waveform-region:not(.is-static)")) return;
    var e2 = edges(region), a = e2[0], b = e2[1];
    if (!a || !b || a.disabled) return;
    e.preventDefault();
    var min = +a.min || 0, max = a.max === "" ? 100 : +a.max;
    var perPx = (max - min) / Math.max(1, region.getBoundingClientRect().width);
    var x0 = e.clientX, a0 = +a.value, len = b.value - a.value;
    region.classList.add("is-dragging");
    window.ftlControls._bindDrag(region, e.pointerId, function (ev) {
      var start = Math.min(max - len, Math.max(min, a0 + (ev.clientX - x0) * perPx));
      a.value = start;
      b.value = +a.value + len;
      sync(region);
      a.dispatchEvent(new Event("input", { bubbles: true }));
      b.dispatchEvent(new Event("input", { bubbles: true }));
    }, function () {
      region.classList.remove("is-dragging");
      a.dispatchEvent(new Event("change", { bubbles: true }));
      b.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  /* Zoom (docs/components/media.md "Zoom"): --zoom-from/--zoom-to on the
   * .waveform are the visible window as 0–1 of the clip. CSS stretches the
   * seek input, regions and bars to the whole clip at that scale, so no
   * input's min, max or value ever changes (nothing is clamped). This sets
   * the window, fires "waveform-view" ({from, to} in seconds and as
   * fractions) on the .waveform, marks out-of-view region edges (not
   * focusable, described) and markers (hidden), fills a .waveform-ruler and
   * moves a .waveform-overview's window. */
  // The window's target values (inline first: computed ones lag a transition).
  function win(wf) {
    function n(p, d) { var v = wf.style.getPropertyValue(p) || getComputedStyle(wf).getPropertyValue(p); return v.trim() === "" ? d : +v; }
    return [n("--zoom-from", 0), n("--zoom-to", 1)];
  }
  function seekOf(wf) { return wf.querySelector(":scope > input[type=range]"); }
  function target(wf) { return wf && document.getElementById(wf.dataset.overviewFor); }
  function view(wf, a, b, fromOverview) {
    var minSpan = +wf.dataset.minZoom || 0.005;
    var len = Math.min(1, Math.max(minSpan, b - a));
    a = Math.min(1 - len, Math.max(0, a)); b = a + len;
    wf.style.setProperty("--zoom-from", a.toFixed(5));
    wf.style.setProperty("--zoom-to", b.toFixed(5));
    wf.classList.toggle("is-zoomed", len < 1);
    var s = seekOf(wf), min = s ? +s.min || 0 : 0, max = s ? (s.max === "" ? 100 : +s.max) : 1;
    outOfView(wf);
    ruler(wf, a, b, min, max);
    if (!fromOverview && wf.id) document.querySelectorAll(".waveform-overview[data-overview-for='" + escId(wf.id) + "'] .waveform-window").forEach(function (r) {
      var e = edges(r);
      if (e[0] && e[1]) { e[0].value = min + a * (max - min); e[1].value = min + b * (max - min); sync(r); }
    });
    wf.dispatchEvent(new CustomEvent("waveform-view", { bubbles: true, detail: { from: min + a * (max - min), to: min + b * (max - min), fromFraction: a, toFraction: b } }));
  }
  function outOfView(wf) {
    var v = win(wf);
    wf.querySelectorAll(":scope > .waveform-region:not(.waveform-window)").forEach(function (r) {
      var st = +r.style.getPropertyValue("--start") || 0, en = r.style.getPropertyValue("--end") === "" ? 1 : +r.style.getPropertyValue("--end");
      r.classList.toggle("is-before", st < v[0] - 1e-6);
      r.classList.toggle("is-after", en > v[1] + 1e-6);
      edges(r).forEach(function (input) {
        var lo = +input.min || 0, hi = input.max === "" ? 100 : +input.max, f = (input.value - lo) / (hi - lo || 1);
        var where = f < v[0] - 1e-6 ? "before" : f > v[1] + 1e-6 ? "after" : "";
        if (where) { input.tabIndex = -1; input.setAttribute("aria-description", where + " the visible part"); }
        else { input.removeAttribute("tabindex"); input.removeAttribute("aria-description"); }
      });
    });
    wf.querySelectorAll(":scope > .waveform-marker").forEach(function (m) {
      var at = +m.style.getPropertyValue("--at") || 0;
      m.hidden = at < v[0] - 1e-6 || at > v[1] + 1e-6;
    });
  }
  var STEPS = [0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600];
  function escId(id) {
    return typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape(String(id))
      : String(id).replace(/['"\\\]\[]/g, "\\$&");
  }
  function ruler(wf, a, b, min, max) {
    if (!wf.id) return;
    document.querySelectorAll(".waveform-ruler[data-for='" + escId(wf.id) + "']").forEach(function (el) {
      var t0 = min + a * (max - min), t1 = min + b * (max - min);
      if (!(t1 > t0)) { el.innerHTML = ""; return; }
      var want = (t1 - t0) / Math.max(2, el.clientWidth / 80);
      var step = STEPS.find(function (x) { return x >= want; }) || 3600, out = [];
      for (var t = Math.ceil(t0 / step) * step; t <= t1 + 1e-9; t += step) {
        var cs = Math.round(t * 100);
        var label = step < 1 ? time(Math.floor(cs / 100)) + "." + String(cs % 100).padStart(2, "0") : time(t);
        out.push('<span style="--at:' + ((t - t0) / (t1 - t0)).toFixed(4) + '">' + label + "</span>");
      }
      el.innerHTML = out.join("");
    });
  }
  window.ftlControls._reg(function (root) {
    window.ftlControls._all(root, ".waveform[id]").forEach(function (wf) { var v = win(wf); ruler(wf, v[0], v[1], +(seekOf(wf) || {}).min || 0, seekOf(wf) ? (seekOf(wf).max === "" ? 100 : +seekOf(wf).max) : 1); });
  });
  // Zoom buttons: <div class="waveform-zoom" data-for="id"><button data-zoom="in|out|reset|fit|select">.
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".waveform-zoom [data-zoom]");
    var wf = btn && document.getElementById(btn.closest(".waveform-zoom").dataset.for);
    if (!wf) return;
    var v = win(wf), mid = (v[0] + v[1]) / 2, len = v[1] - v[0], z = btn.dataset.zoom;
    if (z === "in") view(wf, mid - len / 4, mid + len / 4);
    else if (z === "out") view(wf, mid - len, mid + len);
    else if (z === "reset") view(wf, 0, 1);
    else if (z === "fit") {
      var r = wf.querySelector(".waveform-region.is-selected") || wf.querySelector(".waveform-region:focus-within") || wf.querySelector(".waveform-region");
      if (r) {
        var rawSt = r.style.getPropertyValue("--start").trim(), rawEn = r.style.getPropertyValue("--end").trim();
        var st = rawSt === "" ? 0 : +rawSt, en = rawEn === "" ? 1 : +rawEn, pad = (en - st) * 0.1;
        view(wf, st - pad, en + pad);
      }
    } else if (z === "select") {
      var on = wf.classList.toggle("is-zoom-select");
      btn.setAttribute("aria-pressed", String(on));
    }
  });
  // Wheel pans a zoomed waveform.
  document.addEventListener("wheel", function (e) {
    var wf = e.target.closest && e.target.closest(".waveform.is-zoomed");
    if (!wf) return;
    e.preventDefault();
    var v = win(wf), d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / Math.max(1, wf.getBoundingClientRect().width) * (v[1] - v[0]);
    view(wf, v[0] + d, v[1] + d);
  }, { passive: false });
  // Box zoom: in .is-zoom-select a drag draws a span (--select-a/-b) and zooms into it.
  document.addEventListener("pointerdown", function (e) {
    var wf = e.button === 0 && e.target.closest && e.target.closest(".waveform.is-zoom-select");
    if (!wf) return;
    e.preventDefault();
    var r = wf.getBoundingClientRect(), x = function (ev) { return Math.min(1, Math.max(0, (ev.clientX - r.left) / Math.max(1, r.width))); }, a = x(e), b = a;
    wf.style.setProperty("--select-a", a); wf.style.setProperty("--select-b", a);
    window.ftlControls._bindDrag(wf, e.pointerId, function (ev) {
      b = x(ev);
      wf.style.setProperty("--select-a", Math.min(a, b));
      wf.style.setProperty("--select-b", Math.max(a, b));
    }, function () {
      wf.classList.remove("is-zoom-select");
      wf.style.removeProperty("--select-a"); wf.style.removeProperty("--select-b");
      if (wf.id) document.querySelectorAll(".waveform-zoom[data-for='" + escId(wf.id) + "'] [data-zoom=select]").forEach(function (btn) { btn.setAttribute("aria-pressed", "false"); });
      var v = win(wf), lo = Math.min(a, b), hi = Math.max(a, b);
      if (hi - lo > 0.01) view(wf, v[0] + lo * (v[1] - v[0]), v[0] + hi * (v[1] - v[0]));
    });
  });
  window.ftlWaveformView = view;
})();

/* Parameter controls (docs/components/audio.md): a .param's slider and
 * number input mirror each other; its .param-reset button, or a
 * double-click on a knob, fader or parameter slider, returns the control
 * to its default (the value attribute). A .slider.is-bipolar snaps to its
 * centre within 2% of it, the detent a pan control has. */
(function () {
  function set(input, v) {
    if (String(input.value) === String(v)) return;
    input.value = v;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  var keyBipolar = null;
  function clearKeyBipolar() { keyBipolar = null; }
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && t.matches && t.matches("input.is-bipolar, .knob.is-bipolar input[type=range]") && /^(Arrow|Home|End|PageUp|PageDown)/.test(e.key)) {
      keyBipolar = t;
    }
  });
  document.addEventListener("keyup", clearKeyBipolar);
  document.addEventListener("pointerdown", clearKeyBipolar);
  document.addEventListener("blur", clearKeyBipolar, true);
  var snappingDetent = false;
  document.addEventListener("input", function (e) {
    if (snappingDetent) return;
    var t = e.target, param = t.closest && t.closest(".param");
    if (t.matches("input.is-bipolar, .knob.is-bipolar input[type=range]") && t !== keyBipolar) {
      var min = +t.min || 0, max = t.max === "" ? 100 : +t.max, span = max - min, mid = (min + max) / 2;
      var st = +t.step || 0, tol = st > 0 && st / span >= 0.01 ? st * 0.45 : span * 0.02;
      if (+t.value !== mid && Math.abs(t.value - mid) < tol) {
        t.value = String(mid);
        var host = t.closest && t.closest(".knob") || t;
        if (host.style && host.style.setProperty) {
          host.style.setProperty("--value", span > 0 ? ((mid - min) / span).toFixed(4) : "0");
        }
        snappingDetent = true;
        try { t.dispatchEvent(new Event("input", { bubbles: true })); } finally { snappingDetent = false; }
      }
    }
    if (!param) return;
    var slider = param.querySelector("input[type=range]"), num = param.querySelector("input[type=number]");
    if (slider && num) {
      if (t === slider) {
        num.value = t.value;
      } else if (t === num && t.value !== "" && Number.isFinite(Number(t.value))) {
        slider.value = t.value;
        var sMin = +slider.min || 0, sMax = slider.max === "" ? 100 : +slider.max;
        var sHost = (slider.closest && slider.closest(".knob")) || slider;
        if (sMax > sMin && sHost.style && sHost.style.setProperty) {
          sHost.style.setProperty("--value", ((+slider.value - sMin) / (sMax - sMin)).toFixed(4));
        }
      }
    }
  });
  // Preserve partial number edits; reconcile native range bounds/step on commit.
  document.addEventListener("change", function (e) {
    var t = e.target, param = t.closest && t.closest(".param");
    if (!param || !t.matches("input[type=number]")) return;
    var slider = param.querySelector("input[type=range]");
    if (!slider) return;
    slider.value = t.value;
    t.value = slider.value;
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  });
  function reset(root) {
    root.querySelectorAll("input[type=range], input[type=number]").forEach(function (i) { set(i, i.defaultValue); });
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".param-reset");
    var param = btn && btn.closest(".param");
    if (param) reset(param);
  });
  document.addEventListener("dblclick", function (e) {
    if (e.target.closest && e.target.closest("input[type=number], button")) return;
    var host = e.target.closest && e.target.closest(".knob, .param, input.fader");
    if (host && host.matches("input")) set(host, host.defaultValue);
    else if (host) reset(host);
  });
})();
