/* ftl-themes: shared theme-loader for the demo pages.
 *
 * Not part of the library contract — a real app wires this however it
 * wants (server-rendered data-theme attribute, a cookie, whatever). This
 * is just enough to let one generic page render under any shipping theme
 * via ?theme=<slug>, for visual QA and screenshot automation.
 */
(function () {

  // Keeps every .icon's <use> pointed at the current theme's merged
  // icon sprite (dist/icons/<slug>.svg — generic icons plus that theme's
  // own overrides, see CONTRACT.md "Icon system"). The markup's own
  // assets/icons/icons.svg href is only the pre-JS fallback; this is what
  // actually swaps in a theme's custom icon shapes. Exposed on window so
  // a page that builds .icon markup after the fact (e.g. a demo that
  // populates an icon-pack grid from a fetch) can re-run it once its own
  // markup exists.
  var iconCache = {};
  var activeIconSlug = "";

  function rewriteIconRefs(targetPrefix) {
    var uses = document.querySelectorAll(".icon use");
    for (var i = 0; i < uses.length; i++) {
      var use = uses[i];
      var href = use.getAttribute("href") || use.getAttribute("xlink:href") || "";
      var hash = href.indexOf("#");
      if (hash < 0) continue;
      var target = targetPrefix + href.slice(hash);
      use.setAttribute("href", target);
      if (use.hasAttribute("xlink:href")) use.setAttribute("xlink:href", target);
    }
  }

  function removeInlineSprite() {
    var old = document.getElementById("theme-icon-sprite");
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function mountGradientSprite(slug, text) {
    var current = document.documentElement && document.documentElement.dataset && document.documentElement.dataset.theme;
    if ((current && current !== slug) || activeIconSlug !== slug) return;
    if (!text || (text.indexOf("<linearGradient") < 0 && text.indexOf("<radialGradient") < 0)) {
      removeInlineSprite();
      rewriteIconRefs("dist/icons/" + slug + ".svg");
      return;
    }
    var parsed = new DOMParser().parseFromString(text, "image/svg+xml");
    if (!parsed || !parsed.documentElement || parsed.querySelector("parsererror") ||
        parsed.documentElement.tagName.toLowerCase() !== "svg") return;
    removeInlineSprite();
    var node = document.importNode ? document.importNode(parsed.documentElement, true) : parsed.documentElement.cloneNode(true);
    node.id = "theme-icon-sprite";
    node.setAttribute("aria-hidden", "true");
    node.style.cssText = "position:fixed;width:0;height:0;overflow:hidden;pointer-events:none";
    document.body.appendChild(node);
    rewriteIconRefs("");
  }

  function applyIcons(slug) {
    if (!slug) return;
    activeIconSlug = slug;
    rewriteIconRefs("dist/icons/" + slug + ".svg");
    if (typeof fetch !== "function" || typeof DOMParser !== "function" || !document.body) return;
    if (typeof iconCache[slug] === "string") {
      mountGradientSprite(slug, iconCache[slug]);
      return;
    }
    if (!iconCache[slug]) {
      iconCache[slug] = fetch("dist/icons/" + slug + ".svg")
        .then(function (r) { return r && r.ok ? r.text() : ""; })
        .then(function (txt) {
          if (txt) iconCache[slug] = txt;
          else delete iconCache[slug];
          return txt;
        })
        .catch(function () { delete iconCache[slug]; return ""; });
    }
    iconCache[slug].then(function (txt) {
      if (txt) mountGradientSprite(slug, txt);
    });
  }
  window.applyIconTheme = applyIcons;

  var CATEGORY_ORDER = [
    ["os-shell", "OS Shells"],
    ["design-system", "Design Systems"],
    ["superhero", "Superheroes (Marvel & DC)"],
    ["sci-fi", "Sci-Fi"],
    ["game-ui", "Game UI"],
    ["media-player", "Media Players"],
    ["handheld-device", "Handheld Devices"],
    ["broadcast", "Broadcast"],
    ["finance-terminal", "Finance Terminals"],
    ["toy-brand", "Toy Brands"],
    ["app-shell", "App Shells"],
    ["other", "Other Themes"]
  ];

  function populateThemeSelect(sel, list) {
    if (!sel || !list) return;
    sel.textContent = "";
    var groups = {};
    list.forEach(function (t) {
      var cat = t.category || "other";
      (groups[cat] = groups[cat] || []).push(t);
    });
    function appendGroup(label, items) {
      var og = document.createElement("optgroup");
      og.label = label;
      items.forEach(function (t) {
        var o = document.createElement("option");
        o.value = t.slug;
        o.textContent = t.label;
        og.appendChild(o);
        (t.variants || []).forEach(function (v) {
          var vo = document.createElement("option");
          vo.value = t.slug + ":" + v.id;
          vo.textContent = t.label + " — " + v.label;
          og.appendChild(vo);
        });
      });
      sel.appendChild(og);
    }
    CATEGORY_ORDER.forEach(function (pair) {
      var items = groups[pair[0]];
      if (!items || !items.length) return;
      delete groups[pair[0]];
      appendGroup(pair[1], items);
    });
    Object.keys(groups).forEach(function (cat) {
      appendGroup(cat, groups[cat]);
    });
  }

  function firstGradientColor(bgImage) {
    if (!bgImage || bgImage === "none") return "";
    var matches = bgImage.match(/rgba?\([^)]+\)|#[0-9a-fA-F]{3,8}\b/g);
    if (!matches) return "";
    for (var i = 0; i < matches.length; i++) {
      var c = matches[i];
      if (!/^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/i.test(c)) return c;
    }
    return "";
  }

  // Keep iOS Safari / Liquid Glass status bar & floating chrome tinted to
  // the active theme's .app-bar (or page background) on load and switch.
  function syncThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta && document.head) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    if (!meta || typeof getComputedStyle !== "function") return;
    var candidates = [
      document.querySelector(".app-bar > .nav-brand"),
      document.querySelector(".app-bar"),
      document.body,
      document.documentElement
    ];
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el) continue;
      var cs = getComputedStyle(el);
      var bg = cs.backgroundColor;
      if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
        meta.content = bg;
        return;
      }
      var stop = firstGradientColor(cs.backgroundImage);
      if (stop) {
        meta.content = stop;
        return;
      }
    }
    var rootBg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    if (rootBg) meta.content = rootBg;
  }

  if (typeof window !== "undefined") {
    window.__ftlThemeHelpers = {
      CATEGORY_ORDER: CATEGORY_ORDER,
      applyIcons: applyIcons,
      populateSelect: populateThemeSelect,
      syncThemeColor: syncThemeColor
    };
  }
  var curScript = typeof document !== "undefined" ? document.currentScript : null;
  if (curScript && curScript.hasAttribute && curScript.hasAttribute("data-helpers-only")) return;

  var params = new URLSearchParams(location.search);
  var isEmbed = params.get("embed") === "1";
  if (isEmbed && document.documentElement && document.documentElement.dataset) {
    document.documentElement.dataset.embed = "1";
  }
  var link = document.getElementById("theme-link");
  var picker = document.getElementById("theme-picker");
  var known = null; // slugs from dist/themes.json; null until it loads
  var entries = {}; // slug -> themes.json entry
  var syncedTintToken = null;

  function originTarget() {
    var curOrigin = (typeof location !== "undefined" && location.origin) || "";
    return curOrigin && curOrigin !== "null" ? curOrigin : "*";
  }

  // Restore display prefs stored by prefs.js or the demo quick popover so
  // text size, contrast, and motion choices carry across every demo page.
  var PREF_KEYS = ["text-size", "density", "contrast", "motion", "transparency", "pointer", "underline-links", "accent"];
  var PREF_NAMES = /^(text-size|density|contrast|motion|transparency|pointer|underline-links|accent)$/;
  var storedPrefs = {};
  function normalizePref(name, val) {
    return name === "contrast" && val === "standard" ? "" : (val || "");
  }
  function loadStoredPrefs(clearMissing) {
    try { storedPrefs = JSON.parse(localStorage.getItem("display-prefs")) || {}; } catch (e) { storedPrefs = {}; }
    var html = document.documentElement;
    if (!html) return;
    if (clearMissing) {
      PREF_KEYS.forEach(function (k) {
        if (!normalizePref(k, storedPrefs[k])) html.removeAttribute("data-" + k);
      });
    }
    for (var k in storedPrefs) {
      var v = normalizePref(k, storedPrefs[k]);
      if (!PREF_NAMES.test(k) || !v) continue;
      if (k === "accent" && typeof getComputedStyle === "function") {
        var sw = getComputedStyle(html).getPropertyValue("--accent-swatch-" + v).trim();
        if (!sw) { html.removeAttribute("data-accent"); continue; }
      }
      html.setAttribute("data-" + k, v);
    }
  }
  loadStoredPrefs(false);

  var receivedParentSync = false;
  var lastSyncedTint = null;
  var vtSeq = 0;

  function applyTintPayload(tint) {
    var html = document.documentElement;
    if (!html || !html.style) return;
    if (tint) {
      var tok = typeof tint.token === "string" && /^--[a-z0-9-]+$/i.test(tint.token) ? tint.token : "";
      var val = typeof tint.value === "string" && /^#[0-9a-f]{6}$/i.test(tint.value) ? tint.value : "";
      if (syncedTintToken && syncedTintToken !== tok) html.style.removeProperty(syncedTintToken);
      if (tok && val) {
        syncedTintToken = tok;
        html.style.setProperty(tok, val);
      } else if (tok && (tint.value == null || tint.value === "")) {
        html.style.removeProperty(tok);
        syncedTintToken = null;
      } else {
        syncedTintToken = null;
      }
    } else if (syncedTintToken) {
      html.style.removeProperty(syncedTintToken);
      syncedTintToken = null;
    }
  }

  function notifyParentSync(themeVal, prefsObj) {
    if (!isEmbed || typeof window === "undefined" || !window.parent || window.parent === window) return;
    try {
      window.parent.postMessage({ type: "os:child-sync", theme: themeVal || null, prefs: prefsObj || null }, originTarget());
    } catch (_) {}
  }

  function broadcastSync(overrideTint, excludeSource) {
    if (isEmbed || !document.querySelectorAll) return;
    var frames = document.querySelectorAll("iframe.app-window-frame");
    if (!frames || !frames.length) return;
    var html = document.documentElement;
    var slug = html && html.dataset && html.dataset.theme;
    if (!slug) return;
    var variant = html.dataset.variant || "";
    var themeVal = variant ? slug + ":" + variant : slug;
    var prefsCopy = {};
    PREF_KEYS.forEach(function (k) {
      var v = html.getAttribute ? html.getAttribute("data-" + k) : html.dataset && html.dataset[k];
      if (v) prefsCopy[k] = v;
    });
    var tintPayload = overrideTint || (typeof window !== "undefined" && window.__themeTintApplied) || null;
    var msg = { type: "os:sync", theme: themeVal, prefs: prefsCopy, tint: tintPayload };
    var target = originTarget();
    frames.forEach(function (fr) {
      try {
        if (fr && fr.contentWindow && fr.contentWindow !== excludeSource && typeof fr.contentWindow.postMessage === "function") {
          fr.contentWindow.postMessage(msg, target);
        }
      } catch (_) {}
    });
  }

  function setStoredPref(name, val) {
    if (!receivedParentSync) loadStoredPrefs(false);
    var html = document.documentElement;
    val = normalizePref(name, val);
    if (val) {
      storedPrefs[name] = val;
      html.setAttribute("data-" + name, val);
    } else {
      delete storedPrefs[name];
      html.removeAttribute("data-" + name);
    }
    if (!isEmbed) {
      try { localStorage.setItem("display-prefs", JSON.stringify(storedPrefs)); } catch (e) {}
    }
    syncAppearanceUI();
    if (typeof CustomEvent === "function" && document.dispatchEvent) {
      document.dispatchEvent(new CustomEvent("ftl:prefs-change", { detail: { source: "theme-loader", prefs: Object.assign({}, storedPrefs) } }));
    }
    broadcastSync();
    notifyParentSync(null, storedPrefs);
  }
  document.addEventListener("ftl:prefs-change", function (e) {
    var src = e && e.detail && e.detail.source;
    if (src === "theme-loader" || src === "os-sync") return;
    if (receivedParentSync && e && e.detail && e.detail.prefs) {
      storedPrefs = Object.assign({}, e.detail.prefs);
      var html = document.documentElement;
      if (html) {
        PREF_KEYS.forEach(function (k) {
          var v = normalizePref(k, storedPrefs[k]);
          if (v) html.setAttribute("data-" + k, v);
          else html.removeAttribute && html.removeAttribute("data-" + k);
        });
      }
    } else {
      loadStoredPrefs(true);
    }
    syncAppearanceUI();
    broadcastSync();
    notifyParentSync(null, storedPrefs);
  });
  document.addEventListener("ftl:tint-change", function (e) {
    broadcastSync(e && e.detail ? { token: e.detail.token, value: e.detail.value } : null);
  });
  document.addEventListener("themechange", function (e) {
    var src = e && e.detail && e.detail.source;
    if (!receivedParentSync) loadStoredPrefs(false);
    if (src === "os-sync" || src === "init" || src === "child-sync") return;
    broadcastSync();
    notifyParentSync(null, storedPrefs);
  });

  document.addEventListener("DOMContentLoaded", syncThemeColor);
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("load", syncThemeColor);
  }

  // The tab icon and home-screen icon follow the theme
  // (dist/favicons/<slug>.svg and -180.png, built by build_favicons.py).
  function setIcon(rel, href, type) {
    var l = document.querySelector('link[rel="' + rel + '"]');
    if (!l) { l = document.createElement("link"); l.rel = rel; document.head.appendChild(l); }
    if (type) l.type = type;
    l.href = href;
  }

  // A slug is only ever spliced into a path, so accept nothing but a
  // known theme name: ?theme=../x or a stale localStorage value must not
  // become a stylesheet URL.
  function valid(slug) {
    if (typeof slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return false;
    return known === null || known.indexOf(slug) !== -1;
  }

  // `persist` is true only for a choice the user made in the picker. A
  // theme that came from ?theme= (the gallery's iframes, screenshot
  // automation) must not overwrite the stored preference.
  // A picker value is "slug" or "slug:variant" (CONTRACT.md "Palette
  // variants"); the variant only ever lands in a data attribute, but is
  // held to the same charset as a slug anyway. "slug~variant" (the audit
  // scripts' spelling) is read the same way.
  function apply(value, persist, syncSource) {
    var parts = String(value == null ? "" : value).split(/[:~]/);
    var slug = parts[0], variant = parts[1];
    if (!valid(slug)) return Promise.resolve();
    var before = document.documentElement.dataset.theme + ":" + (document.documentElement.dataset.variant || "");
    document.documentElement.dataset.theme = slug;
    if (variant && /^[a-z0-9-]+$/.test(variant)) document.documentElement.dataset.variant = variant;
    else delete document.documentElement.dataset.variant;
    // Resolves once the new stylesheet has loaded (so a view transition
    // captures the finished theme), then announces it for prefs.js.
    var href = "dist/" + slug + ".css";
    var ready = new Promise(function (done) {
      if (!link || link.getAttribute("href") === href) return done();
      link.addEventListener("load", done, { once: true });
      link.addEventListener("error", done, { once: true });
      setTimeout(done, 3000);
      link.href = href;
    }).then(function () {
      syncThemeColor();
      document.dispatchEvent(new CustomEvent("themechange", syncSource ? { detail: { source: syncSource } } : undefined));
    });
    applyIcons(slug);
    setIcon("icon", "dist/favicons/" + slug + ".svg", "image/svg+xml");
    setIcon("apple-touch-icon", "dist/favicons/" + slug + "-180.png");
    // Links between the demo pages carry the theme along, so a theme that
    // arrived via ?theme= (not persisted) survives the click.
    var query = "?theme=" + slug + (document.documentElement.dataset.variant ? "&variant=" + variant : "");
    var demoLinks = document.querySelectorAll("a[data-demo-link]");
    for (var i = 0; i < demoLinks.length; i++) {
      demoLinks[i].href = demoLinks[i].getAttribute("href").split("?")[0] + query;
    }
    if (persist) {
      try { localStorage.setItem("example-theme", value); } catch (e) {}
    }
    // A variant with no option of its own (unknown id) shows its base theme
    // rather than a blank picker.
    if (picker) {
      picker.value = slug + (document.documentElement.dataset.variant ? ":" + variant : "");
      if (picker.selectedIndex < 0) picker.value = slug;
    }
    // Theme tint (CONTRACT.md "Theme tint"): a user-picked sub-theme
    // replaces any custom colour; a load from storage/URL keeps it.
    if (window.themeTint && syncSource !== "os-sync") window.themeTint(picker, entries[slug], persist && before !== slug + ":" + (variant || ""));
    if (syncSource === "os-sync" && lastSyncedTint) applyTintPayload(lastSyncedTint);
    syncAppearanceUI();
    if (syncSource !== "os-sync" && syncSource !== "child-sync") broadcastSync();
    if (persist && syncSource !== "os-sync" && syncSource !== "child-sync") notifyParentSync(value, null);
    return ready;
  }

  var popEl = null;
  function syncAppearanceUI() {
    if (!popEl) return;
    var slug = document.documentElement.dataset.theme || "";
    var entry = entries[slug];
    var titleEl = popEl.querySelector("[data-demo-theme-name]");
    if (titleEl) {
      var v = document.documentElement.dataset.variant;
      var vObj = v && entry && entry.variants && entry.variants.filter(function (x) { return x.id === v; })[0];
      titleEl.textContent = (entry ? entry.label : slug) + (vObj ? " — " + vObj.label : "");
    }
    var html = document.documentElement;
    popEl.querySelectorAll("[data-pref-name]").forEach(function (btn) {
      var cur = normalizePref(btn.dataset.prefName, html.getAttribute ? (html.getAttribute("data-" + btn.dataset.prefName) || "") : "");
      var target = normalizePref(btn.dataset.prefName, btn.dataset.prefVal || "");
      btn.setAttribute("aria-pressed", cur === target ? "true" : "false");
    });
    popEl.querySelectorAll("[data-pref-toggle]").forEach(function (btn) {
      var name = btn.dataset.prefToggle;
      var cur = html.getAttribute ? (html.getAttribute("data-" + name) || "") : "";
      var onVal = btn.dataset.prefOn || "on";
      btn.setAttribute("aria-pressed", cur === onVal ? "true" : "false");
    });
  }

  function stepTheme(delta) {
    if (!known || !known.length) return;
    var cur = document.documentElement.dataset.theme;
    var idx = known.indexOf(cur);
    if (idx < 0) idx = 0;
    var next = known[(idx + delta + known.length) % known.length];
    switchTheme(next);
  }

  function initQuickAppearance() {
    if (!picker || !picker.closest || !picker.closest(".demo-topbar")) return;
    if (document.getElementById("theme-grid") || document.getElementById("mode-tabs")) return;
    if (document.getElementById("demo-appearance-pop")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-sm btn-ghost btn-icon demo-appearance-btn";
    btn.setAttribute("popovertarget", "demo-appearance-pop");
    btn.setAttribute("aria-label", "Appearance & quick switch");
    btn.title = "Appearance & quick theme switch (Alt+[ / Alt+])";
    btn.textContent = "Aa";
    picker.insertAdjacentElement("afterend", btn);

    popEl = document.createElement("div");
    popEl.className = "popover demo-appearance-pop stack stack-sm";
    popEl.setAttribute("popover", "");
    popEl.id = "demo-appearance-pop";
    popEl.setAttribute("aria-label", "Quick appearance and theme controls");
    popEl.innerHTML =
      '<div class="demo-pref-row"><span>Theme: <strong data-demo-theme-name></strong></span>' +
      '<div class="btn-group">' +
      '<button type="button" class="btn btn-sm btn-secondary" data-demo-step="-1" aria-label="Previous theme">&larr; Prev</button>' +
      '<button type="button" class="btn btn-sm btn-secondary" data-demo-random aria-label="Random theme">Random</button>' +
      '<button type="button" class="btn btn-sm btn-secondary" data-demo-step="1" aria-label="Next theme">Next &rarr;</button>' +
      '</div></div>' +
      '<div class="demo-pref-row"><span>Text size</span><div class="btn-group">' +
      '<button type="button" class="btn btn-sm" data-pref-name="text-size" data-pref-val="s">S</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="text-size" data-pref-val="">M</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="text-size" data-pref-val="l">L</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="text-size" data-pref-val="xl">XL</button>' +
      '</div></div>' +
      '<div class="demo-pref-row"><span>Density</span><div class="btn-group">' +
      '<button type="button" class="btn btn-sm" data-pref-name="density" data-pref-val="compact">Compact</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="density" data-pref-val="">Default</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="density" data-pref-val="comfortable">Roomy</button>' +
      '</div></div>' +
      '<div class="demo-pref-row"><span>Contrast</span><div class="btn-group">' +
      '<button type="button" class="btn btn-sm" data-pref-name="contrast" data-pref-val="">Standard</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="contrast" data-pref-val="high">High</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="contrast" data-pref-val="more">More</button>' +
      '</div></div>' +
      '<div class="demo-pref-row"><span>Motion</span><div class="btn-group">' +
      '<button type="button" class="btn btn-sm" data-pref-name="motion" data-pref-val="full">Full</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="motion" data-pref-val="reduced">Reduced</button>' +
      '<button type="button" class="btn btn-sm" data-pref-name="motion" data-pref-val="none">Off</button>' +
      '</div></div>' +
      '<div class="demo-pref-row"><span>Options</span><div class="cluster">' +
      '<button type="button" class="btn btn-sm" data-pref-toggle="transparency" data-pref-on="reduced" data-pref-off="default">Opaque</button>' +
      '<button type="button" class="btn btn-sm" data-pref-toggle="pointer" data-pref-on="touch" data-pref-off="">Large tap</button>' +
      '<button type="button" class="btn btn-sm" data-pref-toggle="underline-links" data-pref-on="on" data-pref-off="">Underline</button>' +
      '</div></div>' +
      '<div class="cluster">' +
      '<a class="btn btn-sm btn-ghost" href="desktop.html" data-demo-link>Desktop OS</a>' +
      '<a class="btn btn-sm btn-ghost" href="gallery.html" data-demo-link>Gallery</a>' +
      '<a class="btn btn-sm btn-ghost" href="components.html" data-demo-link>QA</a>' +
      '<a class="btn btn-sm btn-ghost" href="settings.html" data-demo-link>Settings</a>' +
      '</div>';
    document.body.appendChild(popEl);

    popEl.addEventListener("click", function (e) {
      var stepBtn = e.target.closest("[data-demo-step]");
      if (stepBtn) { stepTheme(Number(stepBtn.dataset.demoStep)); return; }
      if (e.target.closest("[data-demo-random]") && known && known.length > 1) {
        var cur = document.documentElement.dataset.theme;
        var pool = known.filter(function (s) { return s !== cur; });
        switchTheme(pool[Math.floor(Math.random() * pool.length)]);
        return;
      }
      var prefBtn = e.target.closest("[data-pref-name]");
      if (prefBtn) { setStoredPref(prefBtn.dataset.prefName, prefBtn.dataset.prefVal); return; }
      var toggleBtn = e.target.closest("[data-pref-toggle]");
      if (toggleBtn) {
        var key = toggleBtn.dataset.prefToggle;
        var onVal = toggleBtn.dataset.prefOn || "on";
        var offVal = toggleBtn.dataset.prefOff || "";
        var curVal = document.documentElement.getAttribute ? (document.documentElement.getAttribute("data-" + key) || "") : "";
        setStoredPref(key, curVal === onVal ? offVal : onVal);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "")) return;
      if (e.key === "[") { e.preventDefault(); stepTheme(-1); }
      else if (e.key === "]") { e.preventDefault(); stepTheme(1); }
    });
    syncAppearanceUI();
  }

  // A user's switch cross-fades through a view transition (PLAN.md §11);
  // a theme styles its entrance with ::view-transition-new(root). Instant
  // without the API, or under reduced motion (OS or data-motion), unless
  // the user chose data-motion="full".
  function switchTheme(value) {
    var motion = document.documentElement.dataset.motion;
    var still = !document.startViewTransition || motion === "reduced" || motion === "none" ||
      (motion !== "full" && typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (still) return apply(value, true);
    // The outgoing theme's exit (--motion-leave) must be read now: its
    // stylesheet is gone by the time the transition plays.
    var root = document.documentElement;
    var leave = typeof getComputedStyle === "function" ? getComputedStyle(root).getPropertyValue("--motion-leave").trim() : "";
    if (/^[a-z-]+$/.test(leave)) root.dataset.leaving = leave;
    var myVt = ++vtSeq;
    document.startViewTransition(function () { return apply(value, true); })
      .finished.finally(function () { if (myVt === vtSeq) delete root.dataset.leaving; });
  }

  fetch("dist/themes.json").then(function (r) {
    if (!r.ok) throw new Error("themes.json " + r.status);
    return r.json();
  }).then(function (list) {
    if (!list.length) throw new Error("themes.json is empty");
    if (typeof window !== "undefined") window.__ftlThemes = list;
    known = list.map(function (t) { entries[t.slug] = t; return t.slug; });
    // <html data-theme-default>: start in the page's own theme (the gallery
    // desktop boots as XP), not the visitor's last pick; ?theme= still wins.
    var stored;
    try { if (!document.documentElement.hasAttribute("data-theme-default")) stored = localStorage.getItem("example-theme"); } catch (e) {}
    var wanted = params.get("theme") && params.get("variant") ? params.get("theme") + ":" + params.get("variant") : params.get("theme");
    // Page default (its own data-theme) before the first theme alphabetically.
    var initial = [wanted, stored, document.documentElement.dataset.theme, known[0]].filter(function (v) { return v && valid(String(v).split(/[:~]/)[0]); })[0];
    if (picker) {
      populateThemeSelect(picker, list);
      picker.addEventListener("change", function () { switchTheme(picker.value); });
      initQuickAppearance();
      if (typeof CustomEvent === "function" && document.dispatchEvent) {
        document.dispatchEvent(new CustomEvent("ftl:themes-loaded"));
      }
    }
    var applyVal = receivedParentSync && document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme + (document.documentElement.dataset.variant ? ":" + document.documentElement.dataset.variant : "")
      : initial;
    apply(applyVal, false, receivedParentSync ? "os-sync" : "init");
    if (receivedParentSync && lastSyncedTint) applyTintPayload(lastSyncedTint);
  }).catch(function () {
    var wanted = params.get("theme");
    apply(valid(wanted) ? wanted : "aqua", false);
  });

  // Guarded touch menubar + submenu toggle & viewport-edge flip for pages without window.js
  if (!window.__ftlMenubarInit) {
    window.__ftlMenubarInit = true;
    var closeMenus = function (except) {
      if (!document.querySelectorAll) return;
      document.querySelectorAll(":is(.menubar, .context-menu) .has-submenu.is-open, :is(.menubar, .context-menu) .has-submenu > [aria-expanded=\"true\"]").forEach(function (el) {
        var li = el.matches && el.matches(".has-submenu") ? el : el.parentElement;
        if (except && li && (except === li || (except.closest && except.closest(".has-submenu") === li) || (li.contains && li.contains(except)))) return;
        if (li && li.classList) li.classList.remove("is-open", "is-flip", "is-flip-start");
        var trg = li && li.querySelector && li.querySelector(":scope > :is(button, a)");
        if (trg && trg.setAttribute) trg.setAttribute("aria-expanded", "false");
      });
    };
    document.addEventListener("click", function (e) {
      var trigger = e.target && e.target.closest && e.target.closest(":is(.menubar, .context-menu) .has-submenu > :is(button, a)");
      if (!trigger) {
        if (!e.target || !e.target.closest || !e.target.closest(".menubar, .context-menu") || e.target.closest(':is(.menubar, .context-menu) :is(a, button, label, [role^="menuitem"])')) closeMenus(null);
        return;
      }
      var li = trigger.parentElement;
      var ul = li && li.querySelector && li.querySelector(":scope > ul");
      if (!ul) return;
      if (trigger.tagName === "BUTTON" || trigger.getAttribute("href") === "#") {
        if (e.preventDefault) e.preventDefault();
      }
      var willOpen = !(li.classList.contains("is-open") || trigger.getAttribute("aria-expanded") === "true");
      closeMenus(li);
      li.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      if (!willOpen) li.classList.remove("is-flip", "is-flip-start");
      if (willOpen && ul.getBoundingClientRect) {
        li.classList.remove("is-flip", "is-flip-start");
        var ur = ul.getBoundingClientRect();
        var vw = (document.documentElement && document.documentElement.clientWidth) || 1024;
        var rtl = (document.documentElement && document.documentElement.dir === "rtl") || (typeof getComputedStyle === "function" && getComputedStyle(document.documentElement) && getComputedStyle(document.documentElement).direction === "rtl");
        if (rtl ? ur.left < 6 : ur.right > vw - 6) {
          li.classList.add("is-flip");
          ur = ul.getBoundingClientRect();
        }
        if (rtl ? ur.right > vw - 6 : ur.left < 6) {
          li.classList.remove("is-flip");
          li.classList.add("is-flip-start");
        }
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenus(null);
    });
  }

  // Embedded iframe <-> parent OS sync + focus forwarding
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("message", function (e) {
      var curOrigin = (typeof location !== "undefined" && location.origin) || "";
      if (curOrigin && curOrigin !== "null") {
        if (!e || e.origin !== curOrigin) return;
      } else if (e && e.origin && e.origin !== "null") {
        return;
      }
      var d = e && e.data;
      if (!d || typeof d !== "object") return;
      if (d.type === "os:sync") {
        var inSubframe = typeof window !== "undefined" && window.parent && window.parent !== window;
        if (inSubframe) {
          if (!isEmbed || (e.source && e.source !== window.parent)) return;
        } else if (e.source && typeof window !== "undefined" && e.source !== window) {
          return;
        }
        receivedParentSync = true;
        var html = document.documentElement;
        if (d.prefs && html && html.setAttribute) {
          PREF_KEYS.forEach(function (k) {
            var v = normalizePref(k, d.prefs[k]);
            if (v) { storedPrefs[k] = v; html.setAttribute("data-" + k, v); }
            else { delete storedPrefs[k]; html.removeAttribute && html.removeAttribute("data-" + k); }
          });
          syncAppearanceUI();
          if (typeof CustomEvent === "function" && document.dispatchEvent) {
            document.dispatchEvent(new CustomEvent("ftl:prefs-change", { detail: { source: "os-sync", prefs: Object.assign({}, storedPrefs) } }));
          }
        }
        lastSyncedTint = d.tint || null;
        if (d.theme) apply(d.theme, false, "os-sync");
        applyTintPayload(lastSyncedTint);
      } else if (!isEmbed && d.type === "os:child-sync") {
        var pHtml = document.documentElement;
        var prefsChanged = false;
        if (d.prefs && pHtml && pHtml.setAttribute) {
          PREF_KEYS.forEach(function (k) {
            var v = normalizePref(k, d.prefs[k]);
            var curV = pHtml.getAttribute ? (pHtml.getAttribute("data-" + k) || "") : "";
            if ((storedPrefs[k] || curV || "") !== v) prefsChanged = true;
            if (v) { storedPrefs[k] = v; pHtml.setAttribute("data-" + k, v); }
            else { delete storedPrefs[k]; pHtml.removeAttribute && pHtml.removeAttribute("data-" + k); }
          });
          if (prefsChanged) {
            try { localStorage.setItem("display-prefs", JSON.stringify(storedPrefs)); } catch (_) {}
            syncAppearanceUI();
            if (typeof CustomEvent === "function" && document.dispatchEvent) {
              document.dispatchEvent(new CustomEvent("ftl:prefs-change", { detail: { source: "theme-loader", prefs: Object.assign({}, storedPrefs) } }));
            }
          }
        }
        if (d.theme) {
          var curTheme = pHtml && pHtml.dataset ? (pHtml.dataset.theme + (pHtml.dataset.variant ? ":" + pHtml.dataset.variant : "")) : "";
          var reqSlug = String(d.theme).split(/[:~]/)[0];
          if (valid(reqSlug) && String(d.theme).replace("~", ":") !== curTheme) {
            apply(d.theme, true, "child-sync");
            broadcastSync(null, e.source);
          } else if (prefsChanged) {
            broadcastSync(null, e.source);
          }
        } else if (prefsChanged) {
          broadcastSync(null, e.source);
        }
      } else if (isEmbed && d.type === "os:measure" && typeof window.__osReportEmbedSize === "function") {
        if (!e.source || e.source === window.parent) window.__osReportEmbedSize("measure");
      }
    });
  }

  if (isEmbed && typeof window !== "undefined" && window.parent && window.parent !== window) {
    var winKey = params.get("win") || "";
    document.addEventListener("pointerdown", function () {
      try {
        window.parent.postMessage({ type: "os:focus", win: winKey }, originTarget());
      } catch (_) {}
    }, true);

    var lastSizeSent = null;
    function detectInnerScroll() {
      if (!document.body || typeof document.querySelectorAll !== "function") return false;
      var els = document.querySelectorAll("main, .app-main, section, div, ul, ol, aside");
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (!el || typeof getComputedStyle !== "function") continue;
        var st = getComputedStyle(el);
        if (st.display === "none" || st.visibility === "hidden") continue;
        if ((st.overflowY === "auto" || st.overflowY === "scroll") && el.clientHeight > 60 && el.scrollHeight > el.clientHeight + 24) {
          return true;
        }
      }
      return false;
    }

    function measureAndReportEmbedSize(source) {
      if (!winKey || !document.body || !document.documentElement) return;
      if (document.body.classList && document.body.classList.contains("desktop")) return;
      var ds = document.documentElement.dataset;
      var rootStyle = typeof getComputedStyle === "function" ? getComputedStyle(document.documentElement) : null;
      var bodyStyle = typeof getComputedStyle === "function" ? getComputedStyle(document.body) : null;
      var rootOverflowHidden = Boolean(
        (rootStyle && rootStyle.overflowY === "hidden") ||
        (bodyStyle && bodyStyle.overflowY === "hidden")
      );
      if (ds) ds.embedMeasure = "1";
      var bodyRect = document.body.getBoundingClientRect ? document.body.getBoundingClientRect() : { height: 0, width: 0 };
      var naturalH = Math.ceil(Math.max(
        document.body.scrollHeight || 0,
        bodyRect.height || 0
      )) || Math.ceil(document.documentElement.scrollHeight || 0);
      var naturalW = Math.ceil(Math.max(
        document.body.scrollWidth || 0,
        document.documentElement.scrollWidth || 0
      ));
      if (typeof document.querySelectorAll === "function") {
        document.querySelectorAll("main, .app-main, .wa-stack, .app-status").forEach(function (el) {
          if (!el || !el.getBoundingClientRect) return;
          var s = typeof getComputedStyle === "function" ? getComputedStyle(el) : null;
          if (s && (s.display === "none" || s.position === "fixed")) return;
          var r = el.getBoundingClientRect();
          if (r.height > 0) naturalH = Math.max(naturalH, Math.ceil(r.bottom));
          if (el.scrollWidth > naturalW && (!s || s.overflowX === "visible")) {
            naturalW = Math.max(naturalW, Math.ceil(el.scrollWidth));
          }
        });
      }
      if (ds) delete ds.embedMeasure;
      if (!naturalH || !naturalW || naturalH <= 0 || naturalW <= 0) return;
      var hasScrollArea = detectInnerScroll();
      if (lastSizeSent && source !== "measure" && source !== "interaction" &&
          Math.abs(naturalW - lastSizeSent.width) <= 2 && Math.abs(naturalH - lastSizeSent.height) <= 2) {
        return;
      }
      lastSizeSent = { width: naturalW, height: naturalH };
      try {
        window.parent.postMessage({
          type: "os:size",
          win: winKey,
          width: naturalW,
          height: naturalH,
          overflowHidden: rootOverflowHidden,
          hasScrollArea: hasScrollArea,
          source: source || "auto",
        }, originTarget());
      } catch (_) {}
    }

    if (typeof window.addEventListener === "function") {
      window.addEventListener("load", function () { measureAndReportEmbedSize("init"); });
    }
    if (document.readyState === "loading" && document.addEventListener) {
      document.addEventListener("DOMContentLoaded", function () { measureAndReportEmbedSize("init"); }, { once: true });
    } else {
      measureAndReportEmbedSize("init");
    }
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
      document.fonts.ready.then(function () { measureAndReportEmbedSize("fonts"); });
    }
    var resizeRaf = 0;
    function scheduleSizeReport(kind) {
      if (typeof requestAnimationFrame !== "function") {
        measureAndReportEmbedSize(kind);
        return;
      }
      if (resizeRaf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = 0;
        measureAndReportEmbedSize(kind);
      });
    }
    if (typeof ResizeObserver === "function" && document.body) {
      try {
        new ResizeObserver(function () { scheduleSizeReport("resize"); }).observe(document.body);
      } catch (_) {}
    }
    document.addEventListener("change", function () { scheduleSizeReport("interaction"); });
    window.__osReportEmbedSize = measureAndReportEmbedSize;
  }

  // Expose lightweight helpers and load universal PWA / context-menu extensions once
  if (typeof window !== "undefined") {
    window.__osThemeSync = broadcastSync;
    window.__osSwitchTheme = switchTheme;
  }

  function loadSharedExtension(src, guardKey) {
    if (typeof window !== "undefined" && window[guardKey]) return;
    if (!document.head || typeof document.createElement !== "function") return;
    if (document.querySelector && document.querySelector('script[src="' + src + '"], script[src$="/' + src + '"]')) return;
    var s = document.createElement("script");
    if (!s || typeof s.setAttribute !== "function") return;
    s.src = src;
    s.defer = true;
    document.head.appendChild(s);
  }
  function loadExtensions() {
    loadSharedExtension("assets/js/pwa.js", "osPwa");
    loadSharedExtension("assets/js/context-menu.js", "osContextMenu");
  }
  if (document.readyState === "loading" && document.addEventListener) {
    document.addEventListener("DOMContentLoaded", loadExtensions, { once: true });
  } else {
    loadExtensions();
  }
})();
