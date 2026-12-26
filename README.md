# ftl-themes

An app-agnostic design system and theme library for Go + HTMX (or any
server-rendered, htmx-swapped) application. It provides a small component
class vocabulary and `--*` design-token contract across a catalogue of
**87 fully switchable themes**, from LCARS and Windows 95 to Matrix,
Skyrim, Liquid Glass, Fluent, Adwaita, and Game Boy. Write one set of
markup, link one stylesheet, and switch the entire look (layout included)
with a single attribute — no JavaScript framework required.

**Live examples:** https://drevilish.github.io/ftl-themes/ (gallery,
component QA pages, demo apps, and templates, published from `main`).

> **Versions.** `main` tracks the latest v5 work (see [`CHANGELOG.md`](CHANGELOG.md)).
> Upgrading from v3? v4 removed the `ftl-` prefix and moved all bundles into
> `@layer ui` — see [`docs/MIGRATING-v4.md`](docs/MIGRATING-v4.md).

## Quick start

1. **Vendor the repo** (apps usually pin it as a git submodule) and serve
   `dist/` and `assets/` **as siblings**. Bundles load fonts from
   `../assets/…`, so any other arrangement silently drops the theme fonts.
   The full history is about 1 GB, so keep the submodule shallow:
   ```sh
   git submodule add --depth 1 https://github.com/DrEVILish/ftl-themes third_party/ftl-themes
   git config -f .gitmodules submodule.third_party/ftl-themes.shallow true
   ```
2. **Link one bundle and set `data-theme` before first paint.** Only one
   `dist/*.css` may be loaded at a time.
3. **Adopt the app shell once.** Without it, layout themes only recolour.
4. **Write ordinary HTML with the component classes.** Every theme styles
   them.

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
  <header class="app-bar">
    <span class="nav-brand">Ops</span>
    <nav class="nav"><a class="nav-item is-active" href="/">Home</a><a class="nav-item" href="/logs">Logs</a></nav>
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

Switching theme means changing the `href` of the stylesheet, favicon and
icon sprite, plus `data-theme`, all together. Server-side rendering is the
simplest way to do that.

[`CONTRACT.md`](CONTRACT.md) is the full reference. The headings named
below (in quotes) are its sections.

## Getting the most out of it

Work through these in order. Each one is optional, but each adds
something a user will notice.

### Theme selection

- **Build the theme picker from `dist/themes.json`**
  ("Enumerating themes"). Never hard-code the list. Each entry gives you:
  - `dataTheme`: the value to put in `data-theme`.
  - `label` and `description`: for the picker.
  - `scheme` (`light`/`dark`): use it to flip your own chrome (for example
    Bootstrap's `data-bs-theme`).
  - `shellAware`: whether the theme needs the app shell.
  - `variants`: palette sub-themes, applied with `data-variant`.
  - `tint`: a user-chosen colour. When a theme declares one, your
    appearance settings **must** offer it ("Theme tint"). It needs no JS:
    put the token inline on `<html>`.
- **Cache-bust with `version`** from `themes.json` (`?v=…`). It is a
  content hash of every bundle ("Cache-busting").

### Layout

- **Adopt the app shell**: `.app` with `.app-bar`, `.app-rail`, `.app-main`
  and `.app-status` ("The app shell", "Adoption levels"). Themes
  re-arrange it through tokens. LCARS opens its rail; HUD themes run edge
  to edge. You never write `if theme == …`.
  - L0 (no shell) still renders correctly, just recoloured.
  - L2 adds theme chrome such as `themes/lcars/chrome.css`.
- **Let the library handle screens, iPhone Duo foldables, and touch** ("Screen tiers",
  "Touch and pointer", [`docs/iphone-duo-and-ios-guide.md`](docs/iphone-duo-and-ios-guide.md)).
  Four tiers (mobile, tablet, desktop, XL), foldable dual/tri-segment layouts,
  short-landscape & cover-screen header compaction, and 44px touch targets are
  built in, so don't write breakpoints for library components. What your markup should do:
  - Include `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
    so `.app-bar` and `.app-status` clear the Dynamic Island, notch, and home indicator in
    both standard Safari and standalone Add-to-Home-Screen PWA mode.
  - Add `.is-sticky` to `.app-bar` when you want a scrolling page's header pinned to the top.
  - Put the brand first in the bar, then `<nav class="nav">`, then the
    actions.
  - Wrap wide tables in `.table-wrap`, or use `.table.is-stacked` for
    cards on phones.
  - Wrap bare checkboxes in `label.check` with hidden text.

### Behaviour and state

- **Prefer HTML over scripts for state** ("CSS-only selection, tabs and
  panes", "Floating surfaces, menus and nesting"):
  - Tabs and selection: radios inside `.tab` and `.list-item`, with
    `.tabset` panels.
  - Drawers, menus and popovers: the `popover` attribute. Nested menus are
    nested `<ul>` elements.
  - Accordions: `<details>`.
  - Server-kept state can keep using `.is-active`.
- **htmx states come styled** ("htmx state"). A `.indicator` inside a
  request shows a spinner. `.htmx-request` dims and blocks a control, and
  swaps fade (except under reduced motion).

### Customising

- **Override with one plain rule** ("Cascade layers"). Everything lives
  in `@layer ui`, so your unlayered CSS always wins. Set component tokens
  (`.btn-primary { --btn-bg: … }`), not properties. If you also load
  Bootstrap or Tailwind, put it in a layer below `ui`.
- **Offer display settings** ("User display options",
  [`docs/components/experience.md`](docs/components/experience.md)). Render
  any of these on `<html>`:
  - `data-text-size`, `--density`, `data-contrast`, `data-motion`,
    `data-transparency`, `data-underline-links`.
  - `data-accent` for the theme's own accent swatches.
  - `.prefs` is a ready-made settings panel.

  The OS settings (reduced motion, more contrast, reduced transparency,
  forced colours) are honoured automatically.

### Icons, favicons and pages

- **Use the theme's icons** ("Icon system"). Point
  `<svg class="icon"><use href="…#icon-name">` at
  `dist/icons/<slug>.svg`. Forty-six themes redraw the 178-icon core set
  in their own style, while all 87 ship a merged sprite backed by the
  1,000+ generic icon set. Markup that points at `assets/icons/icons.svg`
  still works and shows the generic shapes.
- **Use per-theme favicons and app icons** from `dist/favicons/`
  ("Favicons and share cards"): an SVG favicon, a maskable icon, and
  180/192/512 PNGs for the Apple touch icon and the PWA manifest.
- **Start from a template** ([`docs/templates.md`](docs/templates.md)).
  `auth`, `settings`, `master-detail`, `inbox`, `onboarding`, `pricing` and
  `404` are complete, JS-free pages: copy one, drop the demo picker, and
  replace the content.

### Beyond the web page

- **Themed emails**: `dist/email/<slug>/` holds welcome, verify-email,
  reset-password, receipt, alert and weekly-digest, as inline-styled HTML
  plus text ("Themed HTML emails").
- **Share images**: render `share-card.html?theme=<slug>&title=…`
  headless and screenshot it to get an Open Graph image.
- **Scheduling**: `assets/js/schedule.js` switches theme, variant or
  season by time or date ("Theme scheduling").

### Keep doing your part of accessibility

The library guarantees:
- 4.5:1 contrast in every theme.
- A visible focus ring.
- Target sizes.
- Reduced motion.

The app still owns:
- `lang` on `<html>`.
- Labels on icon-only buttons.
- Menu roles (`role="menu"`, `li role="none"`).
- `role="status"` on spinners.
- Real link targets instead of `href="#"`.

### Already have your own CSS?

You can adopt the palette without the components ("Adopting ftl-themes
in an existing app"):
- `dist/tokens.css` holds every theme's tokens in one file. Map them onto
  your own tokens with a bridge stylesheet.
- `dist/core.css` is the components with no theme baked in.

Move templates onto the classes one at a time.

### Smaller stylesheet

A bundle holds every component. If your app uses a few, cut the rules it can't
use:

```sh
python3 scripts/slim.py --theme fluent --out static/fluent.css templates static/js
```

It reads your templates and scripts, and drops a rule only when it needs a
class that appears in none of them. Give it every file that can put a class on
the page, and `--keep 'chart-*'` for names your code builds from pieces. The
demo dashboard goes from 137 KB to 44 KB compressed and looks the same. Run it
in your build so new classes are picked up. The full bundles don't change.

### Optional scripts

None of these are part of the contract. They are small reference
snippets, and you can render the same attributes server-side instead.

| Script | Does |
|---|---|
| `assets/js/theme-loader.js` | The demo picker: `?theme=`, swaps the bundle, icon sprite and favicon |
| `assets/js/tint.js` | Theme tint colour control, saved per theme |
| `assets/js/prefs.js` | `.prefs` display-settings panel, applied before first paint |
| `assets/js/schedule.js` | Time and date theme scheduling (updates attributes and `#theme-link`; `MM-DD` date ranges are inclusive) |
| `assets/js/window.js` | Window drag, 8-way resize, focus stacking, touch 1-tap desktop icons, `.split-handle` resizing, and touch menubar toggles |
| `assets/js/controls.js` | Keeps `.knob`, `.fader`, `.slider.is-bipolar`, `.param`, and waveform controls synced; exposes `window.ftlControls.init(root)` and auto-hooks `htmx:after:swap` / `htmx:afterSwap` |
| `assets/js/console.js` | Live-console PEQ/dynamics curve drawing, tap tempo, and patchbay undo/redo |
| `assets/js/foldable.js` | Reflects CSS `--folding-mode` (`book`, `tabletop`, `trifold`, `trifold-vertical`) and `navigator.devicePosture` onto `<html>` |
| `assets/js/boot.js` | Holds `[data-boot-screen]` until `window.ftlAppReady()` |
| `assets/js/carousel.js` | Carousel arrows and dots without the page jump |
| `assets/js/eggs.js` | Opt-in visual Easter eggs via `<html data-easter-eggs>` (Konami alert, letter textarea, idle matrix) |

## Components and examples

Serve the repo root over HTTP and open any page; `?theme=<slug>` picks the
theme.

- **QA pages.** Every component in every state, with a theme picker,
  stepper, a "Compare two" mode, and the theme's README shown alongside as
  a checklist:
  - [`components.html`](components.html), the core components.
  - The v5 group pages, each documented in
    [`docs/components/`](docs/components/):
    - [`components-tables.html`](components-tables.html)
    - [`components-instruments.html`](components-instruments.html)
    - [`components-forms.html`](components-forms.html)
    - [`components-navigation.html`](components-navigation.html)
    - [`components-surfaces.html`](components-surfaces.html)
    - [`components-experience.html`](components-experience.html)
    - [`components-social.html`](components-social.html)
    - [`components-prose.html`](components-prose.html)
    - [`components-sections.html`](components-sections.html)
    - [`components-shop.html`](components-shop.html)
  - [`hud.html`](hud.html), [`planner.html`](planner.html) and
    [`player.html`](player.html) (game HUD, productivity and media).
  - [`nesting.html`](nesting.html), for menus, tables and surfaces inside
    each other.
- **Demo apps:**
  - [`desktop.html`](desktop.html), a windowed OS shell with draggable/resizable windows, VFS Explorer, Notepad, Terminal, and CD player
  - [`winamp.html`](winamp.html), an interactive Winamp 2.x Classic emulator (procedural Web Audio synth + local file playback, 10-band peaking EQ with spline presets, Windowshade/2x CSS modes, and playlist editor)
  - [`dashboard.html`](dashboard.html), [`marketing.html`](marketing.html), [`ticketsystem.html`](ticketsystem.html), [`livechat.html`](livechat.html)
  - [`powerstation.html`](powerstation.html), [`soundmixer.html`](soundmixer.html), [`proseries.html`](proseries.html) (live console), [`metering.html`](metering.html), [`media-decks.html`](media-decks.html)
  - [`audio-blocks.html`](audio-blocks.html), [`audio-components.html`](audio-components.html) ([AudioCN map and usage guide](docs/components/audio.md))
  - [`mission-control.html`](mission-control.html), [`smart-home.html`](smart-home.html), [`trading.html`](trading.html), [`inventory.html`](inventory.html), [`fleet.html`](fleet.html), [`signage.html`](signage.html)
  - **Vehicle cockpits:** [`cockpit-car.html`](cockpit-car.html), [`cockpit-plane.html`](cockpit-plane.html), [`cockpit-jet.html`](cockpit-jet.html), [`cockpit-boat.html`](cockpit-boat.html), [`cockpit-submarine.html`](cockpit-submarine.html), [`cockpit-spaceship.html`](cockpit-spaceship.html)
- **Templates to copy:**
  - [`auth.html`](auth.html)
  - [`settings.html`](settings.html)
  - [`master-detail.html`](master-detail.html)
  - [`inbox.html`](inbox.html)
  - [`onboarding.html`](onboarding.html)
  - [`pricing.html`](pricing.html)
  - [`404.html`](404.html)
- **[`gallery.html`](gallery.html)**: start here. A full desktop in
  Windows XP Luna (or any theme via `?theme=`), built only from ftl-themes
  markup: boot/logon screens, desktop icons, a Start menu, and eleven
  windows (including a Theme Browser that applies any of the 87 themes to
  the whole desktop). Aqua turns it into a Dock; iOS turns it into a home
  screen.
- **[`theme-feedback.html`](theme-feedback.html)**: box-selection issue reporter exporting structured JSON.
- **[`share-card.html`](share-card.html)**: the Open Graph card template.

## Components

Every component is styled by every theme. Core components are documented in
[`CONTRACT.md`](CONTRACT.md), and [`docs/components/index.json`](docs/components/index.json)
provides a machine-readable index of every class, token, and source file.

- **Core** ([`CONTRACT.md`](CONTRACT.md)): buttons, forms, surfaces (`.panel`, `.card`, `.modal`, `.drawer`, `.popover`, `.dropdown`, `.context-menu`, `.toast`, `.alert`), app shell & navigation, tables & lists, status/feedback & htmx states, content, instruments, mixing-console primitives, and layout utilities.
- **Component groups** ([`docs/components/`](docs/components/)):
  [Forms](docs/components/forms.md) ·
  [Tables](docs/components/tables.md) ·
  [Navigation](docs/components/navigation.md) ·
  [Surfaces](docs/components/surfaces.md) ·
  [Instruments](docs/components/instruments.md) ·
  [Metering](docs/components/metering.md) ·
  [Media](docs/components/media.md) ·
  [Audio](docs/components/audio.md) ·
  [Media devices](docs/components/media-devices.md) ·
  [Graphs](docs/components/graphs.md) ·
  [Live data](docs/components/live.md) ·
  [Experience](docs/components/experience.md) ·
  [Social](docs/components/social.md) ·
  [Prose](docs/components/prose.md) ·
  [Planner](docs/components/planner.md) ·
  [Game HUD](docs/components/hud.md) ·
  [Vehicles](docs/components/vehicles.md) ·
  [Operations](docs/components/ops.md) ·
  [Signage](docs/components/signage.md) ·
  [Console](docs/components/console.md) ·
  [Sections](docs/components/sections.md) ·
  [Shop](docs/components/shop.md) ·
  [Desktop](docs/components/desktop.md)

## Building a theme

Read [`docs/authoring-a-theme.md`](docs/authoring-a-theme.md), then follow
[`docs/contributing-a-theme.md`](docs/contributing-a-theme.md).

- **Start:** `scripts/new-theme.sh <slug>`.
- **Before review:** `scripts/theme-ready.sh <slug>` runs the build, lint,
  rendered regressions, the v5 audit, axe, and render-cost checks (run
  `python3 scripts/check.py --budgets` separately for size diagnostics).
- **Write a README:** every theme has a `README.md` beside its CSS saying
  what it is trying to achieve and how to extend it without drifting. Its
  "Icons" section holds the theme's icon style rules.
- **References:** what each theme copies lives in
  [`references/`](references/README.md). There is one folder per theme
  (`references/<theme>/`) and one subfolder per palette variant, each
  with a `RESEARCH.md`. The images belong to other people, so git ignores
  them: notes and source links are public, the pictures stay on your own
  machine. Image names are camelCase component names joined
  by `-` (`elbowFrame-pillButton.webp`).
- **Branding:** the style and branding guide and per-theme fidelity
  scores are in [`docs/branding-guide.md`](docs/branding-guide.md).

## Layout

```
CONTRACT.md                 token + component contract: the full reference
CHANGELOG.md                what changed, breaking changes called out
PLAN.md                     v5 plan and progress
core/                       reset.css, core.css, layout.css (shell + tiers)
core/components/<group>.css v5 component groups
themes/<slug>/theme.css     tokens + look-only overrides, one per theme
themes/<slug>/icons.svg     the theme's redrawn icon set
themes/<slug>/README.md     the theme's intent, tell-tales and icon rules
dist/<slug>.css             built bundle (reset + core + theme): the file apps link
dist/core.css               reset + core, no theme (colour-only adoption)
dist/tokens.css             every theme's tokens, for apps with their own markup
dist/themes.json            theme index for pickers, incl. build version
dist/icons/<slug>.svg       the theme's full icon sprite (generic.svg, core.svg: no theme)
dist/favicons/              per-theme favicons and app icons
dist/email/<slug>/          themed transactional emails (.html + .txt)
assets/fonts/, assets/icons/  vendored fonts (NOTICE.md), generic sprite, core-set.txt
assets/js/                  optional reference scripts (see above)
docs/                       authoring, contributing, component docs, templates, branding
references/<slug>/          RESEARCH.md per theme (third-party images are local only)
test/visual-baseline/       per-theme screenshots shown by gallery.html
scripts/build.sh            regenerates dist/ (bundles, icons, favicons, emails)
scripts/check.sh            contract lint, build-script self-tests, and JS bridge checks
scripts/theme-ready.sh      all quality gates for one theme
scripts/core_regressions.mjs, v5_audit.mjs, a11y_audit.mjs   rendered checks (Playwright)
scripts/screenshot_themes.py  regenerates gallery screenshots
scripts/new-theme.sh        scaffolds a new theme
scripts/slim.py             cuts a bundle down to the classes one app uses
scripts/migrate-v4.py       renames v3 classes and tokens in your app
```

No app-specific integration notes live in this repo. Those belong in each
consuming app's own repository.
