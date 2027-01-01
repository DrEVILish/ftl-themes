# ftl-themes!! 🎨🚀✨

LOOK WHAT I BUILT!! I made **98 whole themes** (plus **123 bonus colour variants**!!) so you can write your HTML **one time**, swap **ONE stylesheet**, and your whole app turns into Star Trek LCARS, Windows 95, Windows XP, Windows Media Center, macOS Aqua, Liquid Glass, Matrix, Skyrim, Game Boy, Winamp, *arr (Radarr/Sonarr/Lidarr), Stereo Deck, Departures, iPod Classic, Oscilloscope, Baize, Haight, The Incredibles, Ray Gunn, Batman, Spider-Man, or X-Men!!

And guess what?! Almost EVERYTHING is just **HTML and CSS**!! No giant JavaScript framework! Even the tabs, menus, popovers, accordions, window buttons, snapped windows, gallery filters, and form checks work with normal HTML and CSS!

👉 **PLAY WITH IT LIVE RIGHT HERE:** https://drevilish.github.io/ftl-themes/

*(Start with [`gallery.html`](gallery.html) — it boots up like a real computer desktop with icons, a Start menu, and a Theme Browser! Or open [`desktop.html`](desktop.html) and install it as an app, or play music in [`winamp.html`](winamp.html)!!)*

---

## How to put it in your app! (Super easy, 4 steps!)

1. **Grab the folder** (use `--depth 1` so git stays super fast and small!) and serve `dist/` and `assets/` **next to each other** so all the cool fonts load:
   ```sh
   git submodule add --depth 1 https://github.com/DrEVILish/ftl-themes third_party/ftl-themes
   git config -f .gitmodules submodule.third_party/ftl-themes.shallow true
   ```
2. **Pick ONE theme stylesheet** (`dist/<slug>.css`) and put `data-theme="<slug>"` on `<html>`. *(Only load one theme file at a time!)*
3. **Use the `.app` shell** (`.app-bar`, `.app-rail`, `.app-main`, `.app-status`). That way switching themes actually **moves the furniture around** (like opening the LCARS side rail or going edge-to-edge on a HUD) without writing a single `if theme == ...`!
4. **Use normal component classes** (`.panel`, `.btn`, `.card`, `.table`, `<details>`, `popover`). Every single theme styles all of them!

```html
<!doctype html>
<html lang="en" data-theme="lcars">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <link rel="stylesheet" href="/static/themes/lcars.css?v={{ .ThemesVersion }}">
  <link rel="icon" type="image/svg+xml" href="/static/themes/favicons/lcars.svg">
  <link rel="apple-touch-icon" href="/static/themes/favicons/lcars-180.png">
</head>
<body class="app">
  <header class="app-bar is-sticky">
    <span class="nav-brand">Ops</span>
    <nav class="nav">
      <a class="nav-item is-active" href="/">Home</a>
      <a class="nav-item" href="/logs">Logs</a>
    </nav>
    <div class="cluster push"><button class="btn btn-primary">New</button></div>
  </header>
  <aside class="app-rail" aria-hidden="true"></aside>
  <main class="app-main">
    <section class="panel">
      <header class="panel-header"><h2>Status</h2></header>
      <button class="btn btn-secondary" hx-post="/sync">
        <svg class="icon"><use href="/static/themes/icons/lcars.svg#icon-refresh"/></svg>
        Sync <span class="indicator"></span>
      </button>
    </section>
  </main>
  <footer class="app-status">All systems nominal</footer>
</body>
</html>
```

> Want the full rulebook? Read [`CONTRACT.md`](CONTRACT.md)! Coming from v3? Run `scripts/migrate-v4.py` and check [`docs/MIGRATING-v4.md`](docs/MIGRATING-v4.md).

---

## Wait until you see ALL the cool stuff inside!! 🌟

- **98 themes + 123 variants in `dist/themes.json`:** Don't hardcode theme names! Read `dist/themes.json` to get every theme's `dataTheme`, `label`, `scheme` (`light`/`dark`), `variants`, `tint` colour picker (like Windows 7 Aero glass colour!), and content-hash `version` for `?v=` cache-busting.
- **Category kits & accent swatches:** Every theme category shares smart defaults (`core/kits/`), and themes come with 6 contrast-checked `data-accent` colour picks plus `.prefs` display settings (text size, density, contrast, motion, transparency, underline links).
- **Shrink your CSS to tiny size with `scripts/slim.py`!** Full bundles have EVERY component, so if your app only uses a few, cut the rest right out:
  ```sh
  python3 scripts/slim.py --theme fluent --out static/fluent.css templates static/js
  ```
  It shrinks the demo dashboard from **137 KB down to 44 KB** compressed and looks 100% identical! (Pass `--keep 'chart-*'` for classes your code builds dynamically.)
- **Phone & foldable superpowers:** Built-in mobile/tablet/desktop/XL tiers, 44px touch targets, 16px phone inputs (so iPhone never zooms in!), Dynamic Island / notch safe areas (`viewport-fit=cover`), iPhone Duo & dual/tri-fold hinge layouts, and PWA Window Controls Overlay (`--wco-*`). See [`docs/iphone-duo-and-ios-guide.md`](docs/iphone-duo-and-ios-guide.md).
- **Matching icons, favicons, emails & share cards:**
  - `dist/icons/<slug>.svg` — merged icon sprite for every theme (45 themes have all 178 core icons redrawn in their own style!).
  - `dist/favicons/` — per-theme SVG, maskable, and 180/192/512 PNG icons.
  - `dist/email/<slug>/` — 6 inline-styled themed HTML + plain-text emails!
  - [`share-card.html`](share-card.html) — Open Graph image card in any theme.
- **Zero-JS HTML patterns & htmx ready:** Radio tabs, `popover` menus/drawers, `<details>` accordions, native `<dialog>` modals, and built-in `.htmx-request` / `.indicator` spinner styling.
- **Already have your own CSS?** Just link `dist/tokens.css` for all 98 palettes, or `dist/core.css` for un-themed components. Everything lives inside `@layer ui`, so your own CSS rules always win!
- **Accessibility baked in:** 4.5:1 contrast floor, visible focus rings, proper touch target sizes, and OS reduced-motion / high-contrast / forced-colours support in every theme.

---

## Cool demos & ready-to-copy templates! 🎮

Serve the repo root over HTTP and add `?theme=<slug>` to any page:

- **Start here:** [`gallery.html`](gallery.html) (full themed desktop + Theme Browser), [`desktop.html`](desktop.html) (installable PWA OS shell with VFS Explorer, Notepad, Terminal, Browser & Task Manager), [`winamp.html`](winamp.html) (real Web Audio synth + local file player with a 10-band EQ!).
- **Component QA:** [`components.html`](components.html) + the v5 component pages (`components-tables.html`, `components-forms.html`, `components-instruments.html`, `components-navigation.html`, `components-surfaces.html`, `components-experience.html`, `components-social.html`, `components-prose.html`, `components-sections.html`, `components-shop.html`, `nesting.html`). Machine-readable class/token index: [`docs/components/index.json`](docs/components/index.json).
- **50+ interactive apps:** `dashboard.html`, `proseries.html` (live audio console), `soundmixer.html`, `audio-components.html`, `powerstation.html`, `mission-control.html`, `trading.html`, `smart-home.html`, `hud.html`, `planner.html`, `player.html`, plus **6 vehicle cockpits** (`cockpit-car.html`, `cockpit-plane.html`, `cockpit-jet.html`, `cockpit-boat.html`, `cockpit-submarine.html`, `cockpit-spaceship.html`)!
- **Copy-and-paste JS-free templates** ([`docs/templates.md`](docs/templates.md)): [`auth.html`](auth.html), [`settings.html`](settings.html), [`master-detail.html`](master-detail.html), [`inbox.html`](inbox.html), [`onboarding.html`](onboarding.html), [`pricing.html`](pricing.html), and [`404.html`](404.html).

---

## Optional helper scripts (only if you want them!)

None of these are required — you can render the same `data-*` attributes on your server instead!

- `assets/js/theme-loader.js` — demo `?theme=` picker, icon/favicon swap, and cross-frame sync
- `assets/js/prefs.js` & `assets/js/tint.js` — `.prefs` display panel and per-theme tint colour picker
- `assets/js/schedule.js` — switch theme/variant/season by time of day or calendar date
- `assets/js/window.js` & `assets/js/context-menu.js` — draggable/resizable windows, split handles, and long-press menus
- `assets/js/controls.js` & `assets/js/console.js` — knobs, faders, waveforms, and live PEQ/dynamics curves (auto-hooks htmx swaps)
- `assets/js/foldable.js`, `assets/js/pwa.js`, `assets/js/boot.js`, `assets/js/carousel.js`, `assets/js/eggs.js` — foldable posture bridge, PWA install/offline cache, boot splash hold, carousel dots, and opt-in Easter eggs (`<html data-easter-eggs>`)

---

## Make your own theme & run the tests! 🛠️

Want to add theme #97?! Read [`docs/authoring-a-theme.md`](docs/authoring-a-theme.md) and [`docs/contributing-a-theme.md`](docs/contributing-a-theme.md):

```sh
scripts/new-theme.sh my-cool-theme     # makes a brand new theme folder!
scripts/build.sh                       # rebuilds dist/ (CSS, icons, favicons, emails, themes.json)
scripts/check.sh                       # runs contract lint, parser tests & JS bridge checks
scripts/theme-ready.sh my-cool-theme   # runs EVERY quality gate in Firefox/WebKit!
node test/phone_browser.mjs            # tests real phone touches, notches & keyboards!
```

See [`test/README.md`](test/README.md) for Playwright (Firefox/WebKit) setup, `a11y_audit.mjs --fast`, `v5_audit.mjs`, and `slim_browser.mjs`.
