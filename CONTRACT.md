# ftl-themes contract

`ftl-themes` is an app-agnostic design system and theme library for Go +
HTMX (or any server-rendered, htmx-swapped) applications. It defines a
small vocabulary of CSS component classes and design tokens; a consuming
app writes ordinary server-rendered HTML using those classes, links one
compiled theme file, and gets a fully switchable look with no JavaScript
framework and no per-app CSS of its own required.

This file contains no references to any specific application. If you're
integrating `ftl-themes` into an app and need integration notes, write
them in that app's own repo — they don't belong here.

## CSS-first implementation

Prefer CSS over JavaScript for presentation and interaction. If a style,
state, action, transition or animation can be handled with CSS using
features available at the Baseline 2024 support level, implement it in CSS.
Use HTML semantics and native browser behavior where they fit; keep
JavaScript for application logic, data updates, persistence, and behavior
CSS cannot provide. New JavaScript should not duplicate a CSS capability.
When using newer CSS features, provide a tested fallback or treat them as
progressive enhancement under the browser support policy in `PLAN.md`.

## Foldable & multi-screen enhancement

The shell detects segmented viewport geometry in CSS across both installed PWAs
and regular browser windows:

- Dual-segment side-by-side (`horizontal-viewport-segments: 2`): `--folding-mode: book`.
  Keeps `.app-bar` across the top, splits `.app-rail` + `.app-main` when the rail is
  visible and non-empty, aligns `.master-detail` and `.columns` to the two segments
  with the hinge as `column-gap`, and confines modals/sheets/command palettes/drawers
  to a single segment.
- Dual-segment stacked (`vertical-viewport-segments: 2`): `--folding-mode: tabletop`.
  Keeps `.app-bar` at `auto` height by default (opt in to split-screen vertical segments
  with `.app.is-tabletop-split`), and confines overlays to the lower segment `(0, 1)`.
- Tri-fold (`horizontal-viewport-segments: 3` / `vertical-viewport-segments: 3`):
  `--folding-mode: trifold` / `trifold-vertical`. Reserves both hinge gaps via a 5-track
  grid, maps 3-pane `.master-detail:has(> .nav-rail)` across all 3 segments, and
  confines overlays to the center/bottom segment.

Apps may also load `assets/js/foldable.js` to reflect the CSS mode in `data-fold-mode`
and expose the optional OS posture as `data-fold-posture` on `<html>`. CSS remains the
source of truth for segment detection and layout; JS only bridges metadata to apps.
This is progressive enhancement: browsers without viewport-segment support keep the
normal Mobile/Tablet/Desktop tiers. Apps should not infer posture from the device model.

For the full iPhone Duo & multi-iPhone viewport matrix, PWA vs. standard website header
patterns (`.app-bar.is-sticky`, short-landscape compaction, cover-screen `<= 390px`,
and `max-width: 1024px` touch-tier nav scrolling), and subapp integration checklist,
see [`docs/iphone-duo-and-ios-guide.md`](docs/iphone-duo-and-ios-guide.md).

## iOS Standalone / Add-to-Home-Screen PWA Header Guardrail

When a consuming PWA is added to an iPhone Home Screen with `viewport-fit=cover`
and `apple-mobile-web-app-status-bar-style="black-translucent"`, the translucent
status bar / Dynamic Island (~59px tall) overlaps the top of the viewport.

- **Never clobber safe-area insets on `.app-bar` or `.app-status`:** Do not use
  `padding-block`, `padding-top`, or `padding-bottom` shorthands on `.app-bar`
  or `.app-status` without preserving `+ env(safe-area-inset-top, 0px)` (on
  `.app-bar`'s `padding-block-start`) and `+ env(safe-area-inset-bottom, 0px)`
  (on `.app-status`'s `padding-block-end`). Otherwise a compact ~48px `.app-bar`
  is swallowed behind the iPhone status bar / Dynamic Island.
- **Standalone viewport height (`.app` and `.app.is-locked`):** Use `100vh` inside
  `@media (display-mode: standalone)` rather than `100dvh` to avoid iOS
  standalone WebKit clipping / chin gaps under `black-translucent` (standard
  browser tabs use `100svh` with `100dvh` upgrade).
- **Sticky & short-landscape headers:** Use `.app-bar.is-sticky` to pin the header on
  scrolling pages. Under `@media (orientation: landscape) and (max-height: 500px)`,
  core automatically compacts `.app-bar` and `.app-status` while preserving
  `env(safe-area-inset-top/bottom/left/right)` for both standard websites and PWAs.
- **Recommended iOS PWA meta & manifest checklist:**
  - Web app manifest: `"display": "standalone"` (avoid `"fullscreen"`).
  - `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
  - `<meta name="apple-mobile-web-app-capable" content="yes">` and `<meta name="mobile-web-app-capable" content="yes">`
  - `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`
  - Sync `<meta name="theme-color">` to `.app-bar`'s computed background color on load and theme switch.
  - Full subapp guide & device matrix: [`docs/iphone-duo-and-ios-guide.md`](docs/iphone-duo-and-ios-guide.md).

## Cursor packs

Core cursor roles use `--cursor-*` properties in `core/cursors.css`, each
falling back to a native cursor keyword. Optional static artwork goes under
`assets/cursors/<theme>/<role>.png`; keep PNGs transparent and at most 32×32
pixels, and include a hotspot and mandatory native fallback in each CSS value.
See [`assets/cursors/README.md`](assets/cursors/README.md). High contrast and
forced-colors modes use native cursors.

## Theme families

Add `* Extends: <slug>` to a theme's header to inherit a parent at build time.
The child bundle contains the parent rules rewritten to the child theme scope,
followed by the child's rules. Chains must be acyclic and every parent must
exist. A child that sets every token and draws all of its own chrome adds
`* Inherit: none` beside `Extends`: it stays in the family (`family` and
`extends` in `dist/themes.json`) but its bundle carries none of the
ancestors' rules, which would otherwise sit under its own and leak through
(`ios-flat` and `liquid-glass` do this). The family is flattened into CSS at build time; there is no runtime
inheritance. Current family metadata is available in `dist/themes.json`.

## Category kits

Every theme has one category in `themes/categories.json` (`superhero`,
`sci-fi`, `os-shell` and so on). `core/kits/<category>.css` holds defaults
for that whole category: six named accent swatches, and the category's take
on newer components such as HUD bars, gauges, splash screens, callouts and
the command palette. The build writes the kit ahead of the theme's own rules,
so anything a theme sets still wins. A kit sets tokens on `html` only; its
selector is `html[data-theme="KIT"]`, which the build rewrites per theme.

A theme that declares `--accent-swatch-1` keeps its own set and gets none of
the kit's swatches. A theme whose colours are its identity adds
`* Accents: none` to its header and offers no accent choice (`teletext`,
`gameboy`, `nokia-3310`, `msdos`).

## Theme feedback

Use [`theme-feedback.html`](theme-feedback.html) to preview a theme, draw a
box around an issue and save a structured report. Reports are local to the
browser until downloaded as JSON. Review and triage them using
[`docs/theme-feedback.md`](docs/theme-feedback.md); visual judgments remain
human reviewed.

## App readiness and boot screens

Apps that need a boot/loading cover can render a `.splash[data-boot-screen]`
before the app content and load `assets/js/boot.js`. The screen is visible
immediately; CSS supplies its themed loading animation. The app calls
`window.ftlAppReady()` after the app or login screen is usable. This removes
`aria-busy` from the main region and hides the cover with the CSS exit
transition. Reduced-motion preferences keep the boot and loading screen
static. Readiness and loading progress belong to the app, not the theme.

## Agent discovery and local packs

[`docs/components/index.json`](docs/components/index.json) maps component
groups to their class names, tokens, source CSS, prose docs, and live examples.
Run `python3 scripts/build_component_index.py` after changing component
sources. For theme authoring evidence, run
`python3 scripts/theme_report.py --theme <slug>` (or omit `--theme` for the
catalogue); machine findings are separate from human visual review.
Local theme packs use the format and validator in [`docs/theme-packs.md`](docs/theme-packs.md).

## Loading a theme

Each theme ships as a single compiled file at `dist/<theme-name>.css`
(built by `scripts/build.sh` from `core/` + `themes/<name>/`; it bundles the
reset, the components, the app shell and the theme). Link it and set
`data-theme` on `<html>` before first paint:

```html
<html data-theme="blue-future">
  <head>
    <link rel="stylesheet" href="/static/themes/blue-future.css">
  </head>
```

To switch themes at runtime, swap the `<link href>` and the `data-theme`
attribute together. Themes are mutually exclusive: load exactly one
`dist/*.css` at a time.

### Enumerating themes

`dist/themes.json` is the machine-readable index, regenerated by the build:

```json
[{
  "slug": "lcars", "dataTheme": "lcars", "label": "LCARS",
  "description": "…", "hasChrome": true, "shellAware": true,
  "family": "lcars", "extends": null,
  "version": "1f7c1589aa66",
  "scheme": "dark", "luminance": 0.049,
  "variants": [{"id": "voyager", "label": "Voyager / DS9"}, …],
  "tint": {"token": "--aero-tint", "default": "#74b8fc", "label": "Window Color"}
}]
```

`variants` and `tint` are present only on themes that have them. The build
also includes `tokens` (root token names), `fonts`, `iconCoverage`,
`references`, `componentCoverage`, and `navigationPatterns` for authoring and
agent discovery, plus `family` (the root theme slug) and `extends` (the
immediate parent slug or null). `references` is only `{"research": true}` or
false: the reference images are not in this repository, so there is no file
count.

Read it to populate a theme picker (embed it, or serve it) instead of
hardcoding a list or scraping CSS comments.

- **`dataTheme` is always identical to `slug`.** The field is guaranteed,
  not incidental — `themes/<slug>/` is exactly the `html[data-theme=…]`
  value that theme sets — but it's spelled out explicitly per entry so an
  integrator never has to infer or verify the guarantee themselves. When
  building a picker id, use `dataTheme`, not `slug`, so the code still
  reads correctly if you ever qualify ids (see "Avoiding name collisions"
  below) without re-deriving the mapping.
- **`version` identifies the build**, not the theme — a content hash of
  every `dist/*.css` bundle's exact bytes. It changes iff any served CSS changes,
  so a submodule-style integrator reading it gets a meaningful signal from
  a pointer bump. It is identical across every entry in one manifest. Log
  `version` when reporting a rendering bug — dist bundles inline the core
  component structure, so *every* core change touches *every* theme's
  file, and "which build is this deployment actually serving" is otherwise
  unanswerable from the CSS alone.
- **`scheme` is `light` or `dark`**, derived at build time the same way
  every integrator used to derive it by hand: `--surface` (composited
  over `--app-bg`/`--app-main-bg`/`--bg` when translucent),
  plain-weighted luminance, 0.55 threshold. `luminance` carries the raw
  value (null when unparseable) for integrators that want their own
  threshold. Flip your app's chrome (e.g. Bootstrap's `data-bs-theme`)
  from this field instead of re-deriving it from the bundle's CSS.
- **`shellAware` says whether this theme's full intent needs L1** (see
  "Adoption levels" below) — `true` when the theme sets any `--app-*`
  property, `false` when it's a pure palette. Show it in your picker (e.g.
  "full layout requires the app shell") instead of a user discovering the
  gap by linking the theme and wondering why LCARS looks like a recolored
  default page.
- **`variants` lists the theme's sub-themes** (`id`, `label`, plus `tint` as a
  6-digit `#rrggbb` hex when the theme declares `tint`) — see "Palette variants".
  Offer each in the picker beneath its theme.
- **`tint` describes the theme's user-chosen colour**, if it has one —
  see "Theme tint". When present, your appearance settings **must**
  offer it.
- **`navigationPatterns` lists the theme's optional shell idioms.** Empty
  means use standard navigation; routes and active destination state stay
  app-owned.
- **`family` and `extends` describe build-time theme inheritance** (see
  "Theme families"). `family` equals the root slug; `extends` is null for a
  root. The compiled theme bundle and token-only bundle both include inherited
  base rules. Parent variant/accent/tint selectors do not leak into children.
- **`componentCoverage` and `iconCoverage` are authoring signals**, not
  conformance scores. Core defaults are valid coverage; use references and
  rendered checks for visual review.

### Serving the assets

Serve `dist/` and `assets/` as siblings — e.g. `/static/themes/` mounted on
`dist/` and `/static/assets/` mounted on `assets/`. **This is load-bearing,
not incidental**: every bundled theme file references fonts as `../assets/…`
(the build rewrites the theme sources' `assets/…` paths for exactly this
reason), so any other static-mount arrangement 404s the LCARS display font
— silently, since a missing `@font-face` just falls back to the next font
in the stack rather than erroring. If your app's static-file setup can't
mount two directories as literal siblings, mount `dist/` and `assets/`
under the same prefix instead (e.g. both under `/static/ftl-themes/`) and
adjust the served paths so the relative `../assets/…` still resolves —
the requirement is the *relative* relationship, not the specific
`/static/themes` + `/static/assets` names used above.

### Color-only adoption (no component markup, no app shell)

An app that has no component markup and only wants the `--*`
token *values* — to drive its own existing CSS via a bridge (see
"Adopting ftl-themes in an existing app" below) — can load
`dist/core.css` instead of a full theme bundle. It is the reset +
component structure only: no theme, no app shell, and (crucially) **no
`--*` values** — components read nothing until a theme, or the app's
own bridge, actually defines them. This avoids paying for the app-shell
CSS and component rules when you'll never emit the markup that uses them,
while every theme's actual palette still comes from its own
`dist/<slug>.css` (or from reading the theme's `theme.css` source directly
for just its `:root` token block, if you don't want the component CSS at
all).

### Token-only bundle (`dist/tokens.css`)

For an app that keeps its own markup and only wants a theme's palette,
`dist/tokens.css` holds every theme's tokens in one file: each theme's own
`html[data-theme="slug"]` token blocks (palette variants included), its
`@font-face` rules and its element-level rules (heading treatments and the
like), scoped so 98 themes' worth of rules never collide. It contains **no
component or app-shell rules**, so the whole file is still smaller
than a handful of full bundles.

Link it once — no per-theme swap, and no asset-path rewriting to worry
about, since it's already at `dist/`'s own level — then map the `--*`
tokens onto your own CSS with a bridge (see "Adopting ftl-themes in an
existing app"). Switching palette is just changing `data-theme`. What you
get is the theme's colours and type on your own components; the theme's
component chrome (bevels, glows, pill shapes) and its layout need component
markup and a full `dist/<slug>.css` bundle — see "Adoption levels" for
which themes depend on them.

### Cascade layers

**v4: every bundle is already wrapped in a single cascade layer, `ui`.**
There is nothing to opt into and no `@import … layer()` line to add. With the
`ftl-` prefix gone (v4 has no prefix on classes or custom properties), the layer
is what keeps *your* CSS in charge of a name collision:

- Any of your CSS that is unlayered, or in a layer declared after `ui`,
  beats every library rule whatever its specificity. An app override is one
  plain rule, not a matching-specificity selector:

```css
/* your stylesheet, loaded after the theme */
.btn-primary { --btn-bg: rebeccapurple; }
```

- To keep your own styles in layers too, declare the order once, before
  anything else: `@layer reset, ui, app;`, then put your rules in `@layer app`.
- **A framework loaded unlayered beats the library.** If you still load
  Bootstrap (or any stylesheet that defines `.btn`, `.card`, `.table`, …),
  put it in a lower layer than `ui`:
  `@layer bootstrap, ui, app; @import url("bootstrap.css") layer(bootstrap);`.
  `docs/MIGRATING-v4.md` lists the names that collide.

Two things layers do differently:

- `!important` reverses between layers: the library's own `!important` rules
  (the `data-motion="reduced"` switch and the `@media print` baseline) beat
  yours. That is intended — a user's reduce-motion choice, and paper output,
  can't be overridden by app CSS.
- Custom properties (`--text`, `--accent`, …) declared on `:root` by the theme
  live in `ui`, so an unlayered `:root { --accent: … }` of yours wins.

Need to split the layer (say, to override only the theme slice)? Build your own
bundle from `core/reset.css`, `core/core.css`, `core/layout.css` and a theme's
`theme.css`, each imported into its own `@layer`.

### Cache-busting

Theme CSS is app-critical, not decorative — a stale cached copy after an
upgrade can leave a picker offering a theme whose bundle 404s, or serving
last month's palette. Append the manifest's own `version` as a query
string, the same way you'd cache-bust any other versioned asset:

```html
<link rel="stylesheet" href="/static/themes/lcars.css?v={{ manifestVersion }}">
```

`version` already changes whenever bundle content changes (it's a content
hash of the built bundles), so this requires no extra bookkeeping
beyond reading it out of `dist/themes.json` once at app startup — don't
invent a separate scheme (a build mtime, a manual counter) per app.

### Avoiding name collisions with an app's own themes

An app that ships its own theme files *in addition to* `ftl-themes`'
bundles will have two themes named the same thing — every app-specific
theme this library's own predecessor shipped is also a slug here (`lcars`,
`blue-future`, …), by design, since they were extracted from exactly such
an app. Both sides setting `html[data-theme="lcars"]` is fine *as CSS* —
whichever one stylesheet you actually link is the one that applies — but
your **picker** needs a way to name "the app's own lcars" separately from
"the library's lcars" when both are offered in one list.

Namespace your picker's ids, not the `data-theme` value: e.g. `app:lcars`
for the app's own file and `lib:lcars` for this library's bundle, both
still setting the same `data-theme="lcars"` when linked. Resolve an id to
`{name: dataTheme, href}` before linking, and keep exactly one stylesheet
linked at a time regardless of which side it came from — this is
unrelated to, and composes fine with, the general "exactly one `dist/*.css`
at a time" rule above. An app with no theme files of its own doesn't need
any of this: use `slug`/`dataTheme` directly as the picker id.

## Design tokens (`--*`)

Every theme must define all of these under `html[data-theme="<name>"]`;
`scripts/check.sh` fails on any omission. `core/core.css` carries
deliberately achromatic gray fallbacks so a missing token looks obviously
wrong rather than plausibly invisible.

| Token | Meaning |
|---|---|
| `--bg` | Page background, the deepest layer. May be purely decorative (a desktop backdrop) — body text is not assumed to sit directly on it. |
| `--surface` | Cards, panels, modals — the substrate body text actually sits on. |
| `--surface-2` | Nested/recessed surfaces: inputs, dropdown menus, table stripes. |
| `--border` | Default visible border color. |
| `--hairline` | A quieter divider than `--border` — table row rules, subtle separators. |
| `--text` | Primary text color. |
| `--muted` | Secondary text: labels, captions, hints, table headers. It carries essential text, so it must reach 4.5:1 on both surfaces. |
| `--accent` | Primary interactive color: links, primary fills, focus, active state. |
| `--accent-2` | Secondary accent: hover, a second series, complementary highlight. |
| `--danger` / `--success` / `--warning` | Semantic state colors. |
| `--on-accent` / `--on-danger` / `--on-success` | **Foreground colors for those fills.** Never paint text on an accent fill with `--bg`: it only reads on dark themes and fails silently on light ones. |
| `--on-surface` | Foreground for panel/modal surfaces. Defaults to `--text`. |
| `--radius` | Base corner radius. Sharp-cornered themes set `0`. |
| `--font` / `--font-mono` | UI and monospace font stacks. |
| `--flare` | The theme's single "extra" decorative color, used sparingly. |

Optional, with sensible defaults: `--focus` (focus ring color),
`--focus-ring` (an *additional* glow box-shadow), `--link`,
`--overlay-bg`, `--overlay-blur`, `--pending-opacity`.

Optional, state colors as text (v3.8.0): `--success-text`,
`--warning-text`, `--danger-text`, `--accent-text`. Each falls
back to its fill token. `.status`, `.stat-trend`, colored badges
and danger menu items read these, because a color that works as a fill
(a mint button, a yellow lamp) is often unreadable as small text on the
theme's own surface. `scripts/check.py` fails a theme whose success,
warning or danger text is under 4.5:1 on `--surface`; set the `-text`
variant to the same hue at a readable lightness rather than dulling the
fill. Several themes set these; any of them is a worked example.

Optional, browser-chrome (see "Browser chrome" below for the full list):
`--selection-bg`/`-fg`, `--scrollbar-thumb`/`-thumb-hover`/`-track`,
`--input-placeholder`, `--input-caret`, `--kbd-*`, `--code-*`.

A theme may define extra tokens for its own flourishes — namespace them
`--<theme>-*` (LCARS's `--lcars-*` candy palette is the example).

## How a theme overrides a component

**This is the one rule that matters.** Core styles each component from
local custom properties with inline fallbacks:

```css
.btn { background: var(--btn-bg, var(--surface-2)); }
.btn-danger { --btn-bg: var(--danger); }   /* on the element */
```

A theme sets component defaults **at root scope**, never on the base
component selector:

```css
/* correct — inherited, so variants still win */
html[data-theme="tron"] { --btn-bg: transparent; }

/* WRONG — outranks .btn-danger (0,2,1 vs 0,1,0), so every
   danger/success button silently loses its fill and a delete button
   becomes indistinguishable from a normal one */
html[data-theme="tron"] .btn { background: transparent; }
```

Why root scope works: a declaration on the element itself always beats an
inherited one, whatever the specificity. So variants keep winning over the
theme's inherited default. Use an element selector **only** when you mean
to target one specific variant:

```css
html[data-theme="tron"] .btn-danger { --btn-border: var(--accent-2); }
```

`scripts/check.sh` fails the build if a theme sets `background`,
`background-color`, or `color` on a base component selector. Properties
that aren't part of a variant's identity — `border-radius`, `clip-path`,
`letter-spacing`, bevel `border-color` — are fine on the base selector.

Per-component properties follow the pattern `--<component>-<role>`:
e.g. `--btn-bg`, `--btn-fg`, `--btn-border`,
`--btn-bg-hover`, `--btn-shadow`, `--btn-radius`,
`--panel-bg`, `--input-bg`, `--table-head-bg`,
`--row-selected-bg`, `--nav-item-fg-active`. Read
`core/core.css` for the full set — every `var(--…, fallback)` in
it is a documented override point.

## The app shell — themes control layout, not just colour

A theme is a *layout* as much as a palette: LCARS is a candy rail and a
sweep bar, a telemetry HUD is a flat edge-to-edge panel. Switching theme
should move the furniture.

That works because there is one shell contract an app adopts **once**:

```html
<body class="app">
  <header class="app-bar">brand, nav, actions</header>
  <aside   class="app-rail" aria-hidden="true"></aside>
  <main    class="app-main">…the app…</main>
  <footer  class="app-status">status readouts</footer>
</body>
```

Each theme re-arranges that same markup through `--app-*` properties —
column widths, bar height and elbow radius, whether the rail exists, how
the content is inset. The app never learns a theme's name and no theme
needs app-specific markup.

The **rail is decorative and empty**: themes that use it paint it in CSS
(LCARS draws its candy-bar stack as a hard-stopped gradient), and themes
that don't collapse it to nothing. Keep it `aria-hidden`.

Adopting the shell is optional — an app that keeps its own layout still
gets every component and token, it just won't re-lay-out per theme.

### Do layouts change per theme? (Yes — that's the point, and it's cheap)

Switching from `windows95` to `lcars` moves the furniture, not just the
paint: rail on/off, bar height and elbow radius, content insets, footer
treatment. It stays cheap for the front-end developer because the app
writes the five-class shell markup **once** and never touches it again —
every arrangement is a `--app-*` token value the theme sets, and
`shellAware` in `dist/themes.json` tells the picker which themes
re-arrange vs recolor. There is no per-theme template fork, no
`if theme == x` in app code, and L0 (no shell markup) still renders
correctly by the degrade rule above. The practical limit: a theme can
only arrange what tokens expose — a genuinely new arrangement (a new
region, a new breakpoint behavior) needs a new core-owned token, not
app-side branching. Propose it here; don't fork it there.

**Nav text in the bar.** `.nav-brand` and `.nav-item` read
`--nav-brand-fg` / `--nav-item-fg`, which a theme tunes for its
content area. `--app-bar-fg` does **not** reach them. A theme that
paints its bar in a strong color (an accent-orange sweep, a blue title
bar) must re-point those tokens in a scoped block, or its brand can
render at 1:1:

```css
html[data-theme="winxp-luna"] .app-bar {
  --nav-brand-fg: #ffffff;
  --nav-item-fg: #ffffff;
}
```

Other text sitting straight on the bar — plain text such as a clock,
`.btn-secondary`, `.btn-ghost`, `.text-muted`, and a `.btn-go` the theme
hasn't styled (no `--go-fg`/`--go-border`) — takes `--app-bar-fg`, or
`--nav-item-fg` when a theme sets no `--app-bar-fg`. Filled buttons keep
their own fill.

`scripts/check.py` measures brand and item text, `--app-bar-fg` and an
unfilled `.btn-go`'s label against every color stop of `--app-bar-bg`, and
`--app-status-fg` against the status strip, and fails anything under 4.5:1.

A `.nav` inside the bar does not paint `--nav-bg`: it sits on the bar. A
theme that wants a distinct strip inside its bar sets `--app-bar-nav-bg`
(and `--app-bar-nav-rule-width`, `--app-bar-nav-radius`).

Override points: `--app-areas`, `-columns`, `-rows`, `-gap`,
`-padding`, `-bg`; `--app-bar-bg|-fg|-rule|-rule-width|-radius|-height|-padding|-font`;
`--app-bar-nav-bg|-nav-rule-width|-nav-radius`;
`--app-rail-display|-bg|-radius|-padding|-gap`;
`--app-main-bg|-padding|-radius`; `--app-status-bg|-fg|-rule|-radius|-padding`;
and the per-tier variants below.

### Screen tiers (v5)

Core has four tiers, set once in `core/layout.css` (custom properties can't
be used in `@media`, so themes never write breakpoints; they set per-tier
tokens):

| Tier | Width | `--tier` | Shell default |
|---|---|---|---|
| Mobile | ≤ 480px | `mobile` | One column: bar, main, status. Rail hidden. |
| Tablet | 481–900px (or ≤ 1024px coarse-pointer) | `tablet` | One column, roomier padding. Rail hidden. |
| Desktop | 901–1800px | `desktop` | The full shell. |
| XL | ≥ 1801px | `xl` | The desktop shell capped at `--app-max` (1800px) and centred. |

- **Per-tier shell tokens:** `--app-areas-mobile|-tablet`,
  `--app-rows-mobile|-tablet`, `--app-rail-display-mobile|-tablet`,
  `--app-main-padding-mobile|-tablet`. The v4 `-sm` tokens still work as the
  fallback for both.
- **Reading the tier:** `--tier` is set on `:root`, so a component can
  respond with a container style query: `@container style(--tier: mobile)`.
- **XL gutters:** `--app-max` (default 1800px) caps the shell.
  `--app-gutter-art` is a theme's side-gutter art: one or more background
  layers, painted on a fixed layer masked to the gutters only (never behind
  content), fading in over `--app-gutter-fade` (8rem). Keep it within about
  1.5:1 of `--bg` and still by default; any motion goes inside
  `prefers-reduced-motion: no-preference`.
- **The bar on touch tiers:** markup it as brand, `<nav class="nav">`,
  then the app's actions. Up to 900px (and coarse-pointer tablets up to
  1024px) the brand and actions share the first
  line (the brand truncates), and the nav takes its own line and scrolls
  sideways. A bar that doesn't fit at any width wraps instead of
  overflowing.
  ```html
  <header class="app-bar">
    <span class="nav-brand">App</span>
    <nav class="nav">…links…</nav>
    <div class="cluster push">…actions…</div>
  </header>
  ```
- **Spacing:** the `--space-*` scale steps per tier (tighter on mobile,
  roomier on XL; desktop values are unchanged from v4). Containers read it
  through `--panel-pad`, `--card-pad`, `--modal-pad`, `--panel-header-pad`,
  `--modal-header-pad`, `--toast-pad`, `--popover-pad`, `--toolbar-pad` and
  `--nav-pad`. A panel, card or modal publishes its padding as
  `--surface-pad`, which its header's negative margin reads, so the two
  always match (in v4 a density-scaled panel pad was paired with a fixed
  −1rem header pull).
- **Layers:** every z-index in core reads `--z-raised`, `--z-sticky`,
  `--z-modal`, `--z-drawer`, `--z-dropdown`, `--z-toast`, `--z-tooltip` or
  `--z-window` (in that order).

### Touch and pointer (v5)

- `--tap-min` is the smallest hit area of any control: **44px** up to 900px
  wide, on any device with a coarse pointer, or with
  `<html data-pointer="touch">`; **24px** otherwise (WCAG 2.5.8 AA). Buttons,
  nav items, tabs, segmented items, pagination, menu items, accordion
  triggers, inputs, selects and the labels of `.check`/`.radio`/`.switch`
  grow to it; their look is unchanged.
- A bare checkbox can't have a hit area bigger than the box it draws, so
  for the full touch size wrap it in a label with a hidden name:
  `<label class="check"><input type="checkbox" class="checkbox"><span class="visually-hidden">Select row</span></label>`.
  A bare one in a table cell is drawn at 24px on touch devices.
- Controls keep the **arrow cursor**, not the hand; text fields keep the
  I-beam.
- On touch devices, inputs are at least 16px so iOS doesn't zoom on focus.

### v5 component groups

v5 adds component groups, each in its own `core/components/<group>.css`
(built into every bundle after core), with a live page and full docs
(markup, states, tokens, touch behaviour, accessibility):

| Group | Docs | Page | Highlights |
|---|---|---|---|
| Tables | [`docs/components/tables.md`](docs/components/tables.md) | `components-tables.html` | Editable cells (`td.is-editable`/`.is-editing`, dirty/saving/saved/error/read-only), row edit mode, `.table.is-stacked` cards on phones, frozen columns, row groups, tree rows, `.bulk-bar`, loading/empty/more rows, tables in modals |
| Instruments | [`docs/components/instruments.md`](docs/components/instruments.md) | `components-instruments.html` | `.gauge-dial` needle gauge, `.gauge-arc`, `.gauge-linear`, `.compass`, `.compass-strip`, `.map` + pins + legend, `.progress-ring`, `.sparkline`, `.donut`, `.heatmap`, `.timeline` (`.is-alternate`), `dl.props` (`.is-bordered`), `.battery`, `.signal`, `.clock`, `.countdown`, and the library-neutral `.chart` contract (adapter recipes for TanStack, Chart.js, ECharts, D3) |
| Buttons & forms | [`docs/components/forms.md`](docs/components/forms.md) | `components-forms.html` | `.btn-clear`, icon buttons, `.btn-split`, `.fab`, `.fab-dial`, `.toggle-group`, `.has-badge`, `.input-icon`/`.input-clear`, search, date/time pickers + `.calendar`, `.combobox`/`.listbox`, `.tag-input`, `.chip`/`.chip-group`, `.composer`, `.swap`, `.stepper`, `.slider.is-range`, `.strength-meter`, `.transfer`, `.rating` (`.is-half`), `.swatches`, `.color-picker`, `.file-list` |
| Navigation | [`docs/components/navigation.md`](docs/components/navigation.md) | `components-navigation.html` | Closable tabs, `ul.menubar`, `ul.tree`, `.cascader`, `.tabbar`, `.sheet`, `.nav-rail`, `ol.steps`, `.command` palette, `.split` panes, `.shortcuts` overlay and roving-focus styles |
| Surfaces | [`docs/components/surfaces.md`](docs/components/surfaces.md) | `components-surfaces.html` | `.card.has-media` image cards, draggable/8-way resizable windows (`assets/js/window.js`), `.popconfirm`, `.toggletip`, `.ribbon`/`.ribbon-wrap`, `.mockup-browser`/`.mockup-phone`, `.hover-card`, `.compare`, `dialog.lightbox`, `.masonry`, `.watermark`, `.spoiler`, `.marquee`, `.scroll-progress`, `.back-to-top`, `.tour-popover`, `.btn-brand` sign-in buttons (company rules, not themed) |
| Display settings | [`docs/components/experience.md`](docs/components/experience.md) | `components-experience.html` | `data-text-size`/`-density`/`-contrast`/`-motion`/`-transparency`/`-underline-links`, forced colours, the `.prefs` panel + `assets/js/prefs.js`, motion tokens and theme-switch view transitions (`--motion-leave` themed exits), accent swatches, `.splash`, themed empty/error/offline/404 states, `404.html` |
| Collaboration | [`docs/components/social.md`](docs/components/social.md) | `components-social.html` | Collaboration and notifications: presence, live cursors, comment threads, mentions, typing indicator, notification centre, activity feed |
| Game HUD | [`docs/components/hud.md`](docs/components/hud.md) | `hud.html` | `.hud` overlay regions, `.hud-bar` (health/mana/stamina, `--value` + damage `--trail`, low/regen/segmented/centred), `.hud-minimap`, `.hud-quests`, `.hud-slot` hotbar/inventory (`--cooldown`, `data-rarity`), `.hud-float` numbers, `.hud-achievement` toast, `.hud-prompt` + `kbd.hud-pad`, `.stick-zone`/`.stick`/`.stick-knob`, `.action-btn`/`.action-cluster` |
| Productivity | [`docs/components/planner.md`](docs/components/planner.md) | `planner.html` | `.kanban` board (WIP limits, drag states), `.calendar.is-planner` month/week/day views, `.gantt` timeline (bars, milestones, today, dependency links), `.schedule-list` |
| Media | [`docs/components/media.md`](docs/components/media.md), [`docs/components/media-devices.md`](docs/components/media-devices.md) | `player.html`, `media-decks.html`, `audio-components.html` | `ol.tracklist` rows, `.equaliser`, `.scrubber`, `.volume`, `.waveform` (+ `.waveform-region`, `.waveform-marker`, hover time, `.is-bottom`/`.is-envelope`/`.is-loading`), `.now-playing`, `.album-grid`, lyrics/queue; `.media-deck` SVG transports with play/record/pause state, reel-to-reel, vinyl, portable cassette and MiniDisc |
| Vehicles | [`docs/components/vehicles.md`](docs/components/vehicles.md) | `cockpit-car.html`, `cockpit-plane.html`, `cockpit-jet.html`, `cockpit-boat.html`, `cockpit-submarine.html`, `cockpit-spaceship.html` | `.attitude` horizon (`--pitch`/`--roll`), `.tape` speed/altitude tapes, `.radar` (sweep, sector, RWR, friend/foe/unknown blips; also sonar), `.annunciator` caption lights + master caution/warning, `.telltale`, `.tyres`, `.mfd` soft-key displays, `.guard` covered switch, `.checklist`, `.throttle`, `.pfd`, `.flight-hud`, `.radar-line`/`.radar-vrm`, `.ownship`, `.dial-bug`, `.annunciator-switch`, `.waterfall` (sonar), `.orbit` |
| Desktop shell | [`docs/components/desktop.md`](docs/components/desktop.md) | `desktop.html` | One markup becomes each OS's shell (PLAN §23 signature navigation): `--desktop-shell: taskbar` (Windows 95/XP/7 taskbar, Start menu popover from nested `ul`s, `--start-menu-layout: classic|columns`), `dock` (Mac OS X menu bar + magnifying Dock) or `home` (iOS home grid + dock; every theme on phones). `.desktop-window`s open, minimise, maximise, close and come to the front with radios and `:has()` |
| Live data and dashboards | [`docs/components/live.md`](docs/components/live.md) | `mission-control.html`, `trading.html`, `dashboard.html` | PLAN §18: `.is-updated` flash (static marker under reduced motion), `.is-up`/`.is-down`/`.is-flat` with arrows, `.is-stale` + `data-age`, `.connection[data-state=live\|reconnecting\|offline]`, `time.updated`, `.feed` (+ paused marker), `.depth-bar`, `.match-score`, `.reconcile-row`, `.job-list`/`.job`, `.worker-strip`; `<html data-alert="yellow|red">` page alert level; `.dashboard` of `.widget`s (`--cols`/`--rows`, 12/2/1 columns per tier, container-query widgets) with a styled edit mode (`.is-editing` or a CSS-only `input.dashboard-edit`) |
| Audio controls | [`docs/components/audio.md`](docs/components/audio.md) | `audio-components.html`, `audio-blocks.html` | AudioCN parity: `.meter-rms`, `.meter.is-gradient`, `.meter-pair`, `.clip`, `.visualizer` (`.is-mirror`/`-idle`/`-loading`/`-electric`), `.trace` (live, smooth, `.is-electric`), `.param`, `.slider.is-bipolar`, `.device-select[data-state]`, `.channel` rows + `.channel-list`, `.pad` + `.soundboard`, `.scrubber.has-buffer`, `.rta.is-area`; `controls.js` param sync, reset and centre detent. Waveform regions and markers are in Media |
| Event displays and signage | [`docs/components/signage.md`](docs/components/signage.md) | `signage.html` | `.countdown[data-state]` timer states, `.timeline-bar` day bar, `.stage-edge`, `.is-attention`/`.is-urgent`, `.lower-third`, `.qr-card`, `.word-cloud`, `.ranked-list`, `.count` count-up, `[data-enter]`/`[data-exit]`, `html[data-surface="signage"]` + `.safe-area`, and `html[data-motion="always"]` for unattended screens |
| Console | [`docs/components/console.md`](docs/components/console.md) | `proseries.html` | `.scribble[data-color]` name tags, `.sends` aux blocks, `.dyn-graph` transfer curves, `.rack`/`.rack-unit` (finishes, 1–6U, selectable), `.faceplate` + `.faceplate-group`, `.assignable` soft-key panel, `.geq` graphic EQ, `.patchbay`/`.patch-device`/`.patch-point`; `assets/js/console.js` draws PEQ responses and dynamics curves, readouts and linked controls |
| Page sections | [`docs/components/sections.md`](docs/components/sections.md) | `components-sections.html` | `.page-heading`, `.section-heading`, `.action-panel`, `.media-object`, `.features`, `.banner` (CSS-only dismiss), `.bento`, `.faq`, `.logo-cloud`, `.testimonial`, `.newsletter`, `.people`/`.person`, `.post-meta`, `.contact-list`, `.site-footer`, `.menu-feature` + `.mega-menu` |
| Shop | [`docs/components/shop.md`](docs/components/shop.md) | `components-shop.html` | `.product-grid`/`.product`, `.price.is-sm` + `.price-was`/`.price-sale`, `.stars`, `.review-summary`, `.review`, `.product-detail` + `.product-gallery`/`.product-thumbs`, `.choice-card`s, `.filters`, `.cart`/`.cart-line`, `.order-summary`, `.order` history, `.shop-layout` |
| Operations | [`docs/components/ops.md`](docs/components/ops.md) | `smart-home.html`, `inventory.html`, `fleet.html` | `[data-status=ok\|warn\|error\|idle\|info]` status colours, shaped `.map-pin[data-shape]` with matching legend, inline-SVG map hooks (`.map-land`, `.map-water`, `.map-road`…), `.map-route` (`.is-planned`/`.is-done`), `.camera-feed` frame with live badge, CSS `.barcode` |
| Metering and EQ | [`docs/components/metering.md`](docs/components/metering.md) | `metering.html`, `soundmixer.html` | `.vu` analogue VU/PPM needle meter (backlit or theme face, peak LED, `@property` ballistics), `.ledbar`/`.ledbar-pair`/`.ledbar-scale` segmented bargraphs (ghosted unlit segments, reference band, peak hold, overs), `.ledarc` arc loudness meter, `.meter-panel` (Peak/Overs/Mode via radios), VFD look (`.is-vfd`, `.vfd`, theme token `--meter-style: vfd`), `.eq-graph` parametric EQ with `.spectrogram` and `.rta` overlays and `.eq-node` band handles; values `--value`/`--peak` 0–1, zones `--zone-*` |
| Tape deck and telemetry | [`docs/components/media-devices.md`](docs/components/media-devices.md), [`docs/components/graphs.md`](docs/components/graphs.md) | `media-decks.html` | `.media-deck` reels and states (from classes or checked transport radios), `.seg7` seven-segment digits, `.transport-keys` (`.key-rec/-stop/-play/-pause`, paused Play flashes, steady dashed under reduced motion), `[data-lamp]` lamps + `.deck-hud`, `[data-when]` state text; `.graph-grid`/`.graph-card` telemetry graphs with a uPlot bridge and a `.system-pane` |
| Prose and templates | [`docs/components/prose.md`](docs/components/prose.md), [`docs/templates.md`](docs/templates.md) | `components-prose.html`; `auth.html`, `settings.html`, `master-detail.html`, `inbox.html`, `onboarding.html`, `pricing.html`, `404.html` | `.prose` for class-less Markdown/CMS HTML (measure, footnotes, task lists, figures), library-neutral `--code-*` syntax palette for Prism/highlight.js/Shiki, line numbers and diff lines, `.code-block` + `.code-copy`, `.code-tabs`, `ol.guide`, `.diff`, `.inspector`, GitHub/Obsidian callouts; template pieces `.master-detail`, `.otp`, `.wizard`, `.pricing` (`data-billing` CSS-only swap), `.card.is-featured`, `.panel.is-danger` |

**Shared vocabulary:** `data-series="1".."6"` picks a chart series colour;
`data-rarity="common|uncommon|rare|epic|legendary"` sets `--rarity` and
`--rarity-rank` (themes override `--rarity-*`), used by HUD slots and
available to any component.

**Close button tokens (v5):** `--btn-close-width`, `--btn-close-height`,
`--btn-close-pad`, `--btn-close-font-size`, `--btn-close-glyph-size`, and
placement `--btn-close-order: -1` with `--btn-close-push: 0` to put it at the
start of the title bar. Minimise, maximise and close travel together at the
end. Every theme's close is now period-correct (Aqua's red light, Mac OS 9's
close box, Win7's red caption, DOS `[■]`, iOS "Done", XMB "○ Back"…).

### Favicons and share cards (v5)

`scripts/build_favicons.py` (run by `build.sh`) writes per-theme icons to
`dist/favicons/` from one SVG template filled with the theme's resolved
tokens (title-bar colour tile, accent window mark, `--radius` corners):
`<slug>.svg` (favicon), `<slug>-maskable.svg`, `<slug>-180.png`
(apple-touch-icon), `<slug>-192.png`, `<slug>-512.png` and
`<slug>-maskable-512.png` (PWA manifest). PNGs need `rsvg-convert`.

```html
<link rel="icon" type="image/svg+xml" href="dist/favicons/lcars.svg">
<link rel="apple-touch-icon" href="dist/favicons/lcars-180.png">
```

The demo `theme-loader.js` swaps both with the theme. `share-card.html` is
a 1200×630 Open Graph image template in the current theme:
`share-card.html?theme=<slug>&title=…&subtitle=…&site=…&tag=…`; render it
headless and screenshot `.share-card`.

### Theme scheduling (v5)

`assets/js/schedule.js` (a reference snippet) switches theme, palette
variant or seasonal palette by time of day or date, from rules declared on
`<html>`:

```html
<html data-theme="blue-future" data-schedule='[
  {"from": "19:00", "to": "07:00", "variant": "night"},
  {"from": "10-24", "to": "11-01", "season": "halloween"}
]'>
```

`HH:MM` ranges are half-open times of day (`from <= now < to`), and
`MM-DD` ranges are inclusive calendar dates (`from <= today <= to`); both
may wrap midnight or the new year. The first matching rule of each kind wins,
and it is re-checked every minute. A choice the user made always wins: mark
it with `data-user-theme` / `data-user-variant` on `<html>`. Switching
`theme` updates `data-theme` on `<html>` and rewrites `<link id="theme-link">`
when present (apps using `dist/tokens.css` only can omit `#theme-link`).

### Themed HTML emails (v5)

`scripts/build.sh` writes transactional emails for every theme to
`dist/email/<slug>/`: `welcome`, `verify-email`, `reset-password`,
`receipt`, `alert` and `weekly-digest`, each as `.html` and `.txt`. Email
clients don't support custom properties, layers or web fonts, so
`scripts/build_emails.py` resolves the theme's tokens to literal colours
(gradients collapse to their first colour, translucent colours are blended
onto the page colour, text is forced to 4.5:1) and writes table-based,
inline-styled, 600px HTML with a web-safe font stack. Copy the file into
your mail templates and replace the sample copy, app name and links.

### CSS-only selection, tabs and panes (v5)

Example pages and plain-HTML apps switch tabs, select list items and open
panes with **no JavaScript**:

- **Selecting items:** put a hidden radio (or checkbox) inside the item. It
  works for `.list-item`, `.nav-item`, `.tab`, `.pagination-item`,
  `.segmented-item`, `.dropdown-item` and `.badge-button`:
  ```html
  <ul class="list">
    <li><label class="list-item"><input type="radio" name="view" checked> Weekly revenue</label></li>
    <li><label class="list-item"><input type="radio" name="view"> EMEA churn</label></li>
  </ul>
  ```
  The build (`scripts/radio_state.py`) makes every `.is-active` and
  `[aria-selected="true"]` style, in core and in every theme, also match an
  item whose own input is checked, so each theme's selected look applies
  unchanged (specificity is not affected). The radios stay in the tab order,
  and arrow keys move through a group. Apps that keep state server-side can
  go on using `.is-active`.
- **Tabs with panels:** wrap the tabs and their panels in `.tabset`; the
  checked tab shows the panel in the same position (up to 12):
  ```html
  <div class="tabset">
    <div class="tabs">
      <label class="tab"><input type="radio" name="ticket" checked>Conversation</label>
      <label class="tab"><input type="radio" name="ticket">Details</label>
    </div>
    <div class="tab-panel">…</div>
    <div class="tab-panel">…</div>
  </div>
  ```
- **Drawers** open and close with the popover attribute:
  `<button popovertarget="filters">` and
  `<aside class="drawer" id="filters" popover>`; Esc or a click outside
  closes it, and a close button inside uses `popovertargetaction="hide"`.
  The v4 `.is-open` class still works.
- **Accordions** are `<details>`, as before (`name` makes a group where only
  one is open).
- **Placeholder links:** `href="#"` scrolls to the top of the page. Use a
  real target, a `<button>` for actions, or a radio for selection.
- **Toggle buttons keep their width:** a `.toggle-btn`'s two labels share
  one grid cell, so "Rec" → "Recording" doesn't move anything beside it, and
  its padding and border follow the theme's `.btn`.

### Floating surfaces, menus and nesting (v5)

- **Top layer.** Give a `.popover`, `.context-menu` or `.dropdown` the
  `popover` attribute and open it with a `popovertarget` button: it lives in
  the browser's top layer, so no `overflow` can clip it and no stacking
  context can trap it. Where anchor positioning is supported it opens beside
  its button and flips at the screen edges; elsewhere it opens centred. A
  context menu at the pointer: add `.is-at-pointer` and set `--x`/`--y`.
  The v4 in-flow `.anchor` pattern still works, but an `overflow` ancestor
  can clip it; prefer `popover` inside scrollers, carousels and tables.
- **Toasts over a modal:** `<div class="toast-region" popover="manual">`
  sits in the top layer above an open modal (the v4 fixed region sits
  under the modal's backdrop). On XL screens toasts line up with the
  content edge. Inside the `.app` shell the region starts below the app
  bar (anchored to it, else `--app-bar-height`), so toasts never cover its
  buttons; `--toast-offset-top` (1rem) adds room for more sticky chrome.
- **One popover, many triggers:** when the triggers are made per render
  (thirty colour dots in a table), skip `popovertarget` and open it with
  `popover.showPopover({ source: trigger })` (Chromium 133+): the trigger
  becomes the implicit anchor and the popover opens beside it like any
  other. Browsers without the argument ignore it and open it centred.
- **Small forms in a dropdown:** a `.dropdown[popover]` may hold a `.field`
  (a label and a `<select>`, a search box) as well as `.dropdown-item`s; it
  keeps its padding, surface and anchoring. For anything longer use a
  `.popover`.
- **Nested menus** are nested lists:
  ```html
  <ul class="context-menu" role="menu" popover id="row-menu">
    <li role="none"><button role="menuitem">Rename</button></li>
    <li role="none" class="has-submenu">
      <button role="menuitem" aria-haspopup="menu">Move to</button>
      <ul role="menu"><li role="none"><button role="menuitem">Inbox</button></li></ul>
    </li>
    <li role="separator"></li>
    <li role="none"><button role="menuitem" class="is-danger">Delete</button></li>
  </ul>
  ```
  On desktop, submenus fly out on hover or keyboard focus, and flip at the
  screen edge where anchor positioning is supported (`.is-flip` opens them
  to the other side by hand). On touch tiers they expand inline under their
  item when tapped. The submenu marker is `--submenu-glyph`. The v4
  button-based `.context-menu` still works.
- **Tables in boxes:** wrap a wide table in `<div class="table-wrap">` so it
  scrolls sideways inside its panel, card or modal instead of being cut off.
  A sticky header inside a modal sticks to the modal's edge (covering its
  padding band); `--sticky-top` adjusts it.
  If nothing in the table takes focus, add `tabindex="0" role="region"` and an
  `aria-label` to the wrap, or keyboard users cannot scroll it in Safari.
- **Capped scroll regions:** `<div class="scroll" style="--scroll-max: 12rem">`.
- **Drawers** pad their content (`--drawer-pad`), so a `.panel-header`
  inside one lines up like it does in a panel.
- **Long unbroken text** (URLs, hashes) wraps inside panels, cards, headers,
  toasts, alerts and buttons instead of spilling over; badges truncate.
- **Tooltips** wrap within the screen width and take no space while hidden.
- **Containers.** Components respond to the box they sit in with
  `@container` rules. `.modal` and `.drawer` are containers; add `.cq` to any
  other box whose width comes from outside (not one that shrinks to its
  content). A container is also the containing block for `position: fixed`
  descendants and a stacking context, so don't put `.cq` on a box holding a
  fixed overlay or a dropdown that must spill out of it. `.columns` becomes
  one column up to 900px wide (and coarse-pointer tablets up to 1024px;
  `--columns-narrow` overrides) and inside any
  container narrower than 480px; `.value-row` puts its label on its own line
  in narrow boxes.
- **Hover** styles only apply on devices that can hover
  (`@media (hover: hover)`), so a tapped control on a phone doesn't keep its
  hover look.

**Graceful degrade without the shell.** An app that links a theme but
never adds this markup still gets a correct, uncluttered result: no rail
element in the DOM means `.app-rail:empty` (or, absent that element
entirely, `.app:not(:has(> .app-rail))`) collapses the rail's
column instead of rendering an empty painted gutter. A theme that opens a
rail is required to keep working — not to look identical, just not
broken — when the app hasn't added the `<aside>` element at all.

### Adoption levels

Three levels, each optional and each strictly additive over the last — an
app can stop at any level and nothing above it is required to make what
it has correct:

- **L0 — tokens only.** Link a theme's CSS (or bridge your own `--*`
  declarations onto `dist/core.css`). You get the palette and every
  component look. A theme whose identity is primarily a *layout*
  (LCARS, tron, wmp11, aqua, windows95, winamp-classic — anything with a
  `shellAware: true` manifest entry, see "Theme index") will render
  correctly recolored but **not** in its distinguishing arrangement: this
  is expected, not a bug, and is what the previous section's degrade
  guarantees stays uncluttered rather than broken.
- **L1 — the app shell.** Add the `.app`/`-bar`/`-rail`/`-main`/
  `-status` markup above. Layout-tier themes now re-arrange for real (the
  LCARS rail opens, the bar elbows into it). This is the level a theme's
  README means when it says what's lost without the shell — see each
  theme's `README.md`.
- **L2 — theme-specific chrome / full component adoption.** Optional
  richer primitives a theme ships beyond the shell, e.g. `themes/lcars/
  chrome.css`'s frame elements (see `docs/lcars-chrome.md`), or replacing
  more of an app's own markup with components than the minimum
  the shell requires.

A theme must not look *broken* one level down from what it was authored
for — L1→L0 is guaranteed mechanically by the rail degrade above; there is
no L1-specific markup a theme is allowed to assume exists unconditionally.

## Instrument primitives

These exist because the themes this library was built for are control
surfaces, and a palette alone cannot express that:

```html
<!-- level meter: horizontal, or add .meter-v for a channel strip -->
<div class="meter" style="--meter-level:72%; --meter-peak:84%">
  <div class="meter-fill"></div><div class="meter-peak"></div>
</div>

<span class="readout">01:24:07<span class="readout-unit">tc</span></span>
<span class="readout readout-lg">48<span class="readout-unit">kHz</span></span>

<div class="transport">
  <button class="btn btn-go">Go</button>
  <span class="lamp is-on"></span>
  <span class="lamp is-error"></span>
</div>
```

- `.meter` — level/VU. Drive `--meter-level` and `--meter-peak`
  as percentages from your app; band thresholds (`--meter-warn-at`,
  `--meter-peak-at`) and colours (`--meter-low|mid|high`) are
  tokens, so an app can move them live without the theme fighting it.
- `.readout` — a large tabular machine value (`-lg`/`-sm` sizes, plus
  `.readout-unit` for a trailing unit).
- `.transport` + `.btn-go` — the bar carrying a surface's primary
  action. `.btn-go` is a `.btn` variant, so it inherits every
  button mechanic.
- `.lamp` (+ `.is-on`/`.is-warn`/`.is-error`) — a hardware indicator
  light. Unlike `.status` it reads as *off* rather than absent.

## Mixing-console primitives

The shapes every mixing surface shares — Yamaha CL/QL StageMix, Midas
Heritage 3000 and HD96, SSL 4000 — so an audio app gets a real console
instead of hand-rolling one. Signal flow reads top to bottom in each strip:

```html
<div class="mixer">
  <section class="strip is-selected" style="--strip-color:#8e4ec6">
    <div class="strip-section"><span class="strip-label">EQ</span>
      <div class="eq-curve"><svg viewBox="0 0 100 50" preserveAspectRatio="none"><path d="…"/></svg></div>
      <label class="knob knob-sm knob-hf is-bipolar" style="--value:.6">
        <input type="range" min="-15" max="15" value="3" aria-label="HF gain">
        <span class="knob-dial"></span><span class="knob-label">HF</span>
      </label>
    </div>
    <div class="strip-section">
      <label class="key key-mute"><input type="checkbox">Mute</label>
      <label class="key key-solo"><input type="checkbox">Solo</label>
      <button class="key key-sel" aria-pressed="true">Sel</button>
    </div>
    <div class="strip-fader">
      <div class="scale"><span style="--at:.8" class="is-unity">0</span>…</div>
      <input class="fader" type="range" min="0" max="1000" value="800" aria-label="Fader">
      <div class="meter meter-v is-segmented" style="--meter-level:62%;--meter-peak:71%">
        <div class="meter-fill"></div><div class="meter-peak"></div></div>
    </div>
    <div class="scribble"><span class="scribble-num">CH 7</span><span class="scribble-name">Lead vox</span></div>
  </section>
</div>
```

- `.mixer` — the bay: strips side by side, scrolling sideways like a
  fader bank. `.strip` (+ `.is-master`, `.is-selected`) is one channel;
  `.strip-section` groups a stage (with an optional `.strip-label`);
  `.strip-fader` holds scale, fader and meters at one height
  (`--fader-length`). `--strip-color` is the channel colour.
- `.knob` — a rotary control over a real, invisible range input (drag,
  arrow keys and screen readers work). `--value` (0–1) turns the pointer
  through 270° and fills the value arc; `.is-bipolar` fills from 12
  o'clock for centre-detent controls (pan, EQ gain). Sizes `.knob-sm`,
  `.knob-lg`. Band caps follow the SSL convention — `.knob-hf` red,
  `.knob-hmf` green, `.knob-lmf` blue, `.knob-lf` brown — as tokens
  (`--knob-hf|hmf|lmf|lf`). `assets/js/controls.js` keeps `--value` in
  step with the input; an app rendering `--value` itself can skip it.
  With `controls.js`, knobs turn by **dragging up and down** (a full sweep
  is 200px; hold Shift for fine steps), the way hardware-style rotaries are
  used on touch screens and desks, and the knob's label drags too. Any
  element with `data-for="<range input id>"` (a readout showing the value),
  and a mixer strip's `[data-fader-readout]`, drag-adjust their control the
  same way. Each change fires the input's normal `input` event, so anything
  drawn from the value (an EQ curve, a readout) updates live.
- `.fader` — a long-throw console fader (a vertical native range input
  drawn as a groove and a ridged cap). The app owns the fader law;
  `.scale` prints the legend: each mark at a 0–1 `--at`, `.is-unity` for
  0 dB, `.scale.is-meter` for a meter's dBFS legend.
- `.meter.is-segmented` — the LED ladder: the `.meter` contract cut into
  segments, unlit segments faintly visible (`--meter-unlit`).
  `.meter.is-gr` — gain reduction, filling from the top (or right) in
  `--meter-gr`.
- `.key` — a backlit console key: a checkbox label, or a button with
  `aria-pressed`. Lit colours by function: `.key-on` green (Yamaha ON),
  `.key-mute` red, `.key-solo` yellow (solo/cue), `.key-sel` accent.
- `.scribble` — the scribble strip: `.scribble-num` and `.scribble-name`
  under a bar of `--strip-color`.
- `.eq-curve` — an EQ thumbnail: frequency grid and 0 dB line; the app
  supplies the SVG path. `.is-off` greys it (EQ bypassed).

Tokens: `--mixer-bg|border|gap|padding|radius`,
`--strip-bg|border|width|width-master|radius|selected|rule|label-fg`,
`--knob-size|color|arc|arc-width|track|pointer|band-pointer|border|shadow|label-fg`,
`--fader-length|track|cap|cap-bg|cap-line|cap-width|cap-height|cap-radius|cap-border|cap-shadow|slot|slot-width`,
`--scale-width|fg|unity-fg`, `--meter-seg|seg-gap|gap|unlit|gr`,
`--key-bg|fg|border|radius|shadow|glow|width` and `--key-on|mute|solo|sel`
(+ `-fg`), `--scribble-bg|fg|num-fg|radius|bar-width`,
`--eq-bg|grid|zero|line|fill|line-width|border|radius|aspect`.

## Density

`--density` (default `1`) scales the paddings that decide how much data
fits on screen — button, table cell and panel padding — **and** the
interactive-target geometry of `.checkbox`, `.switch`, and
`.slider`'s thumb. A dense console theme sets `0.85`; a chunky
touch-first theme sets `1.15` and gets bigger grab targets to match its
roomier padding, not just more empty space around the same 16px thumb. A
theme that sets an explicit per-part token (`--btn-padding`,
`--switch-*`, `--slider-thumb-size`) opts that one control out of
density scaling; every other control still scales.

## Color scheme

Every theme's root block declares `color-scheme: light;` or `dark;`
matching its palette (`scripts/check.py` fails a theme missing this, or
carrying more than one). This is **not** the theme responding to the OS —
see "Accessibility" → "Fixed luminance, by design" below; themes stay
fixed regardless of `prefers-color-scheme` — it only tells the browser
what the theme already is, so UA-owned chrome the theme's own CSS can't
reach (scrollbars, native date/time pickers, autofill backgrounds) matches
instead of defaulting to light under a dark theme.

## User display options

Three switches an app can offer in its own settings UI, independent of
theme choice — no theme file needs to know any of these exist:

- **Density override** — set it directly: `<html style="--density: 0.85">`.
  An inline style wins over any stylesheet rule regardless of specificity,
  so this overrides even a theme that sets its own `--density`.
- **Motion** — `<html data-motion="reduced">` forces every animation and
  transition off, for a user who wants that without relying on (or unable
  to set) the OS-level `prefers-reduced-motion` setting.
- **Contrast** — `<html data-contrast="high">` pulls `--hairline` and
  `--muted` up to `--border`/`--text` and thickens the focus
  outline, for a user who finds a theme's quieter elements too quiet,
  without leaving the theme. The OS setting `prefers-contrast: more` applies the
  same boost automatically; `data-contrast="standard"` opts back out and
  `"high"` forces it on regardless.

## Accent swatches (optional per-theme accent override)

A theme may offer a curated set of alternate accents as numbered token
pairs, each one picked and contrast-checked by the theme's own author:

```css
html[data-theme="lcars"] {
  --accent-swatch-1: var(--lcars-sky);   --on-accent-swatch-1: #000;
  --accent-swatch-2: var(--lcars-rose);  --on-accent-swatch-2: #000;
}
```

An app offers whichever swatches (1–6) a theme actually defines, and sets
`data-accent="<n>"` on `<html>` to select one. This is the supported
replacement for a "paste your own theme JSON" feature: every swatch is a
color the theme's author vouched for, never an arbitrary value that could
fail the contrast floor unnoticed.

A picked accent also becomes `--accent-text`, mixed towards the theme's
`--text` so small text stays readable. `--accent-text-share` (default `25%`)
is how much of the accent is left in that mix; `0%` uses plain text colour.
Write derived colours from `var(--accent)`, not as hex, or they stay behind
when the reader picks another accent.

## Palette variants (optional per-theme, e.g. `data-variant="grape"`)

A theme can ship more than one palette under one identity — the way several
references actually did (Windows XP's Blue/Olive/Silver, the iMac G3's
fruit colors). No core mechanism is needed for this: a variant is just the
theme's selector with an extra attribute,

```css
html[data-theme="imac-g3"] { /* Bondi Blue: the base palette */ }
html[data-theme="imac-g3"][data-variant="grape"] { --accent: #6b3fa0; … }
```

`html[data-theme="x"][data-variant="y"]` sits at specificity `(0,2,1)`,
which outranks the theme's own root block at `(0,1,1)`, so the variant
wins. List a theme's variants in its `README.md`; `themes/imac-g3` is a
worked example (Bondi/Blueberry/Grape/Tangerine).

## Theme tint (required appearance setting when a theme declares one)

Some originals let the user pick a colour that repaints the chrome —
Windows 7's *Personalize → Window Color* tinted all the glass. A theme
reproduces that with **one token** and declares it in its header:

```css
/* Tint: --aero-tint #74b8fc Window Color */
html[data-theme="win7-aero"] { --aero-tint: #74b8fc; }
```

The build publishes it as `tint: {token, default, label}` in
`dist/themes.json`, and the lint fails if the token isn't defined at root
with that default. The theme mixes the token into its surfaces so text
contrast holds at any colour; the app never has to vet the choice.

**Implementers must expose it.** If the selected theme's manifest entry
has `tint`, the app's appearance/theme settings offer a colour control
next to the theme and sub-theme choice, labelled with `tint.label`. It
needs **no JavaScript** — the token is just an inline custom property:

```html
<!-- render the saved choice on the root element, server-side -->
<html data-theme="win7-aero" data-variant="ruby" style="--aero-tint: #6e3ba1">

<!-- the setting is an ordinary form field, saved with the rest -->
<label>Window Color <input type="color" name="tint" value="#6e3ba1"></label>
```

1. **Apply** — render `style="<tint.token>: #rrggbb"` on `<html>`.
   Inline beats the theme's root block and its variants. Omit it to get
   the theme's `tint.default` (or the chosen preset).
2. **Persist per theme** — store the colour against the theme slug; drop
   it when rendering a theme without `tint`.
3. **Presets are sub-themes** — a theme may ship named tint presets as
   ordinary palette variants (`data-variant`; Win7's fifteen other
   colours). Choosing a preset clears the stored custom colour so the
   preset shows.
4. **Hide the control** for themes without `tint`.

Live preview while dragging the colour is the only optional script —
one line:
`oninput="document.documentElement.style.setProperty('--aero-tint', this.value)"`.
The demo pages build their pickers from `themes.json` in JS anyway, so
`assets/js/tint.js` does the same four steps client-side with
`localStorage`; `?tint=%23rrggbb` sets it for screenshots.

## Component vocabulary

### Buttons
```html
<button class="btn btn-primary">Primary</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-tertiary">Tertiary</button>
<button class="btn btn-danger">Delete</button>
<button class="btn btn-success">Confirm</button>
<button class="btn btn-ghost">Ghost</button>
<button class="btn btn-sm btn-primary">Small</button>
```
`:disabled`, `:hover`, `:active`, `:focus-visible` are handled — no extra
classes needed.

Three levels of emphasis: `.btn-primary` (the one main action), `.btn-secondary`
(supporting actions) and `.btn-tertiary` (the quietest accent action: text with
no fill or border until hover). A theme restyles each through the `--btn-*`
tokens on that class; `--btn-font-size` (default `0.9em`) sizes the label, and
`.btn-sm` always wins over it.

```html
<button class="btn btn-primary btn-lg btn-block">Continue</button>   <!-- big, full width -->
<button class="btn btn-danger is-armed" aria-describedby="del-help">
  <span class="btn-idle-label">Delete</span><span class="btn-armed-label">Tap again to delete</span></button>
<button class="btn btn-danger" aria-pressed="true" aria-busy="true">Blank screens</button>
```
`.btn-lg` (`--btn-min-height-lg`, `--btn-padding-lg`, `--btn-font-size-lg`)
and `.btn-block`. **Two-tap delete:** the app adds `.is-armed` on the first
tap and removes it after ~2.5s; it shows a double ring, a danger tint
(`--btn-armed-ring`, `--btn-armed-bg`), swaps the label and runs a bar out
over `--armed-ms`; point `aria-describedby` at live "Tap again" text.
**Server-confirmed toggles:** any `.btn` with `aria-pressed` shows a lamp
dot (lit when pressed) and, pressed, a sunken look and a ring
(`--btn-pressed-shadow`, `--btn-pressed-ring`); `aria-busy="true"` turns
the dot into a spinner while the app waits for the server.

### Form controls
```html
<div class="field">
  <label class="label">Name</label>
  <input class="input" type="text">
  <span class="field-hint">Optional hint.</span>
</div>
<select class="select">…</select>
<textarea class="textarea"></textarea>
<input class="checkbox" type="checkbox">
<label class="switch">
  <input type="checkbox">
  <span class="switch-track"><span class="switch-thumb"></span></span>
</label>
<input class="slider" type="range">
```
The `<input>` must precede `.switch-track` — the checked state is a
sibling selector.

A labelled control in a bordered row (the settings-sheet pattern), for a
switch, checkbox or short value:

```html
<div class="field-row">
  <label class="label" for="autosplit">Auto-split at 2 GB</label>
  <span class="field-hint">Avoids FAT32 limits</span>
  <label class="switch"><input id="autosplit" type="checkbox"><span class="switch-track"><span class="switch-thumb"></span></span></label>
</div>
```
Rows are spaced by `--field-row-gap` (default `0.5rem`); the label
truncates with an ellipsis rather than wrapping. When the label is the
setting's only name, use `.field-row.is-wrap`: the label wraps, a
sentence-length `.field-hint` sits under it inside the row, and the
control stays at the end.

#### Form validation, sizes and composition
```html
<div class="field">
  <label class="label" for="port">Port</label>
  <input class="input is-invalid" id="port" aria-describedby="port-hint port-err">
  <span class="field-hint" id="port-hint">1-65535</span>
  <span class="field-error" id="port-err" role="alert">Must be a number.</span>
</div>
<div class="input-group"><input class="input"><span class="input-addon">MHz</span></div>
```
- Error state: `.is-invalid` **or** `aria-invalid="true"` on `.input`, `.select`
  or `.textarea` (prefer the attribute when script sets it; it is what
  assistive tech reads). Border is `--danger`, background is
  `--input-error-bg` (default: danger mixed into the control background,
  inside `@supports`), focus ring is recoloured (`--input-error-ring` for a
  glow). `.field-error` is the message, coloured `--danger-text` falling
  back to `--danger`; link it with `aria-describedby`, and use `role="alert"`
  or `aria-live="polite"` when it is injected after load. An empty
  `.field-error` is hidden.
- Sizes: `.input-sm` / `.input-lg` on any of the three controls
  (`--input-padding-sm/-lg`, `--input-font-size-sm/-lg`).
- Readonly: `[readonly]` on `.input`/`.textarea` (`--input-readonly-bg/-fg`).
- `.input-group` + `.input-addon` join a control to a unit, prefix or button
  with one shared border (logical radii, so RTL mirrors).
- Layout uses logical properties throughout, so the form section is RTL-safe.

#### Mirror input (`.input.is-mirror`)
A display-only echo of another control: `--surface-2` background, `--muted`
text, no focus look (`--input-mirror-bg/-fg`). Mark it `readonly tabindex="-1"`.
CSS cannot read another element's value, so sync it with `data-*` and a few
lines of script:
```html
<input class="slider" type="range" data-mirror="#gain-echo">
<input class="input is-mirror" id="gain-echo" readonly tabindex="-1">
```
```js
document.addEventListener("input", e => {
  const t = e.target.dataset && e.target.dataset.mirror;
  if (t) document.querySelector(t).value = e.target.value;
});
```

#### Pill switch (`button.switch`)
`.switch` also works on a button driven by `aria-checked`, with an optional
visible `.switch-label` beside the track:
```html
<button class="switch" role="switch" aria-checked="false">
  <span class="switch-track"><span class="switch-thumb"></span></span>
  <span class="switch-label">Monitor</span>
</button>
```
Toggle it by flipping the attribute
(`b.setAttribute("aria-checked", b.getAttribute("aria-checked") !== "true")`).
A form checkbox gets the same layout from `label.switch` with a
`.switch-label` inside it:
`<label class="switch"><input type="checkbox" name="stop_others"><span class="switch-track"><span class="switch-thumb"></span></span><span class="switch-label">Stop others</span></label>`.
Same `--switch-*` tokens as the checkbox form (plus `--switch-label-fg`,
`--switch-label-gap`); on/off stay distinguishable by border and thumb
colour even when `--muted` is close to `--accent`. Transitions are off under
`prefers-reduced-motion`.

#### Vertical slider (`.slider.is-vertical`)
```html
<input class="slider is-vertical" type="range" min="-60" max="12" step="1" value="-6" id="gain">
<output class="readout readout-sm" for="gain">-6<span class="readout-unit">dB</span></output>
```
Up is larger. Length is `--slider-length` (default `4.5rem`); thickness and
thumb use the existing `--slider-*` tokens. `min`/`max`/`step` are HTML
attributes, not CSS tokens (an `<input>` cannot read them from CSS). Syncing
slider and readout is app-side script:
```js
slider.addEventListener("input", () => {
  readout.firstChild.nodeValue = slider.value;   // keep the .readout-unit child
});
```

#### Toggle button (`.toggle-btn`)
```html
<label class="toggle-btn is-danger">
  <input type="checkbox">
  <span class="toggle-btn-off">Mute</span><span class="toggle-btn-on">Unmute</span>
</label>
```
A label around a visually hidden checkbox; the pressed state is
`:has(input:checked)`, the focus ring is `:has(input:focus-visible)`.
`.is-danger` uses `--danger` fill and `--on-danger` text when checked (contrast
is linted, never hardcode white). Tokens: `--toggle-btn-bg/-fg/-border`,
their `-on` variants, `-border-hover`, `-padding`, `-radius`. The
`.toggle-btn-off`/`-on` spans swap the text; use a single plain label if you
do not want a swap.

#### Schedule badge (`.schedule`)
```html
<time class="schedule" datetime="00:00"><svg class="icon"><use href="#icon-clock"/></svg><span>00:00</span></time>
```
Inline-flex, colour `--schedule-color` (default `--accent-2`, falling back to
`--accent`), `--schedule-gap`, `--schedule-font-size`. App-side: midnight
(`00:00`) is a valid time and must render; test the time with `!== null`, not
truthiness.

#### Button composition (`.btn-group`, `.btn-toolbar`)
`.btn-group` is an inline, non-wrapping row of buttons; `.btn-toolbar` is the
same but wraps (`--btn-group-gap`). `.modal-footer` end-aligns its buttons
(logical, so it flips in RTL) and wraps on narrow widths. These are not
Bootstrap's `.btn-group`/`.btn-toolbar` (different components).

### Using v4 next to Bootstrap
Every bundle is wrapped in `@layer ui`. Layering makes the library **lose**
to unlayered CSS, never win: an unlayered Bootstrap beats ui. Put Bootstrap
in a lower layer instead:
```css
@layer bootstrap, ui, app;
@import url("bootstrap.css") layer(bootstrap);
```
With that order ui beats Bootstrap and `app` beats both. Dual classes such as
`.btn.btn-primary` need no bridge: Bootstrap's `.btn` and ours are now the same
class name, and the layers decide who wins per property. Bootstrap's
`.btn-group`/`.btn-toolbar` are different components from ours.

### Recipes
Not components: no CSS is shipped for these.

**Canvas overlays read theme colours** from the live custom properties, and
re-read them on theme change:
```js
const css = getComputedStyle(document.documentElement);
const accent = css.getPropertyValue("--accent").trim();
const series = [1, 2, 3, 4].map(i => css.getPropertyValue("--chart-series-" + i).trim());
```

**Fade envelope** (e.g. a timeline clip fade drawn on a canvas). `t` runs
0..1 along the fade; the result is gain 0..1:
```js
function fadeShape(curve, t) {
  t = Math.min(1, Math.max(0, t));
  switch (curve) {
    case "smooth": return t * t * (3 - 2 * t);            // smoothstep
    case "log":    return Math.log1p(9 * t) / Math.log(10);
    case "exp":    return (Math.pow(10, t) - 1) / 9;
    default:       return t;                               // "linear"
  }
}
```

#### Blank table rows (`.table-blank-rows`)
```html
<div class="pane" style="display:flex;flex-direction:column;height:12rem">
  <table class="table is-striped">…</table>
  <div class="table-blank-rows"></div>
</div>
```
Continues the stripe below the last row (`flex: 1 1 auto`). Reuses
`--row-alt-bg` and `--hairline`; `--stripe-height` (default `22px`, match your
row height) and optional `--stripe-a`/`--stripe-b` override. Where
`color-mix()` is supported the default second tone is slightly fainter than a
data row; otherwise it is `--row-alt-bg` exactly.

### Surfaces
```html
<div class="panel">
  <div class="panel-header">Title</div>
  …
</div>

<div class="modal-overlay">
  <div class="modal">
    <div class="modal-header">Title</div>
    <p>Body.</p>
    <div class="modal-footer">
      <button class="btn btn-secondary">Cancel</button>
      <button class="btn btn-primary">Save</button>
    </div>
  </div>
</div>

<div class="dropdown"><a class="dropdown-item" href="/item">Item</a><button class="dropdown-item is-danger">Panic</button></div>
<div class="toolbar">…</div>
```

### Tables
```html
<table class="table">
  <thead><tr><th>Name</th><th>Status</th></tr></thead>
  <tbody>
    <tr class="is-selected">…</tr>
    <tr class="is-active">…</tr>
  </tbody>
</table>
```
`.is-selected` and `.is-active` each carry *both* a background and a left
marker, so a theme that flattens one language still communicates the state
through the other. The marker is drawn once per row, on its first cell.

A theme with a solid selection color should set `--row-selected-fg`.
Inside a selected row, `.status` and `.stat-trend` then switch to
that foreground too, so a green "Connected" never lands on a blue
highlight. Themes with a translucent highlight leave it unset and keep
their state colors.

Sticky header and sort indicators (v3.7.0), both opt-in — a plain table
needs neither:

```html
<table class="table is-sticky">
  <thead><tr>
    <th aria-sort="descending">Name</th>
    <th>Status</th>
  </tr></thead>
  …
</table>
```
`.is-sticky` pins `<thead>` to the top of the table's scroll container
(the table needs `overflow: auto` from its own layout, not core). A
header's `aria-sort` — `"ascending"`/`"descending"`, the same attribute a
screen reader already wants on a sortable column — gets a clickable
cursor, a hover tint, and a themed arrow; toggle the attribute value on
click, don't add a separate `.is-sorted` class. A header cell holding an
open `<details>` or `:popover-open` surface (a column filter) is raised
above its neighbours while it's open.

Zebra striping (v3.13.0), opt-in — a plain table needs neither:
```html
<table class="table is-striped">…</table>
```
Even rows get `--row-alt-bg` (falls back to `--surface-2`). It's
a dedicated token rather than reusing `--surface-2` directly, because
a theme with a translucent surface-2 (glass/gloss themes) can band wrong
stacked over a table row — set `--row-alt-bg` explicitly if your
theme's surface-2 isn't opaque.

### Dismissing a modal
```html
<div class="modal-header">
  Title
  <button class="btn-close" aria-label="Close"></button>
</div>
```
`.btn-close` (v3.13.0) draws the "×" itself via `::before` — no icon
markup needed, though it'll get out of the way (`content: none` on the
pseudo-element) if you put an `.icon` inside instead. Always add
`aria-label` yourself; the glyph alone isn't accessible.
`.modal-header` is a flex row: the close button sits at the end, in the
title bar's colour (`--modal-header-fg`, or `--modal-header-close-fg` to
set it apart). The title can be bare text or a heading
(`<h2>Title</h2>`); a heading takes the header's own type and colour.
Sizes are widths, not just caps, so a form modal doesn't shrink to its
content:
```html
<div class="modal modal-sm">…</div>   <!-- min(22rem, …) -->
<div class="modal">…</div>                <!-- min(32rem, …), default -->
<div class="modal modal-lg">…</div>   <!-- min(48rem, …) -->
<div class="modal modal-xl">…</div>   <!-- min(64rem, …) -->
```
**Opening a modal without JavaScript** — make it a popover and point a
button at it; the browser handles the top layer, Esc, click-outside and
focus, and `::backdrop` takes `--overlay-bg`/`--overlay-blur`:
```html
<button class="btn" popovertarget="confirm">Delete…</button>
<div class="modal" popover id="confirm">
  <div class="modal-header">Delete scene?</div>
  <div class="modal-footer">
    <button class="btn btn-secondary" popovertarget="confirm" popovertargetaction="hide">Cancel</button>
    <button class="btn btn-danger">Delete</button>
  </div>
</div>
```
A `<dialog class="modal">` bridge's native `::backdrop` already reads
`--overlay-bg`/`--overlay-blur` — the same tokens the
`.modal-overlay` div pattern uses — so switching between the two
markup patterns re-themes for free.

### Window pattern (v3.14.0): min/max, maximize, minimize, focus, resize

Everything below is CSS the library owns, except pointer dragging, 8-way
resizing, and stacking coordination (`assets/js/window.js` reference script,
non-contract like `theme-loader.js`). The trio mirrors
`.btn-close` exactly (same box, hover/focus, glyph-token-or-icon
pairing: `--btn-min-glyph` / `--btn-max-glyph`), so a themed
close skins all three coherently; each doubles as a `<button>` or as a
`<label>` driving its checkbox-hack input.

```html
<!-- Full window: minimize + maximize without JS, close natively -->
<input type="checkbox" class="window-min" id="w1min" aria-label="Minimize Uploads">
<input type="checkbox" class="window-max" id="w1max" aria-label="Maximize Uploads">
<div class="modal" role="dialog" aria-labelledby="w1title" tabindex="-1">
  <div class="modal-header">
    <span id="w1title">Uploads</span>
    <label for="w1min" class="btn-min"><span class="visually-hidden">Minimize</span></label>
    <label for="w1max" class="btn-max"><span class="visually-hidden">Maximize</span></label>
    <button class="btn-close" aria-label="Close"></button>
  </div>
  …
</div>
<!-- tray restore, elsewhere in your DOM: visible only while minimized -->
```

- **Maximize/restore** — the labels flip `.window-max`, and
  `.window-max:checked + .modal` shares its declaration with
  `.modal.is-maximized`, so the checkbox path and a class toggle
  stay in lockstep. The input must immediately precede the modal.
  (Class path for app-driven state; checkbox path for no-JS.)
- **Minimize/restore** — same pairing (`.window-min` /
  `.is-minimized` hides the window); the tray restores it with a label
  for the same input, flipped visible via a sibling rule in your CSS:
  `.window-min:checked ~ .my-tray-restore { display: inline-flex }`
  (tray chrome itself stays app-owned).
- **Keyboard** — don't put `hidden` on the two inputs. Core hides them
  visually and leaves them in the tab order, so Space works the window
  without script.
- **Reopen** — put the windows in a `<form>` and a `type="reset"` button
  brings back everything that was closed or minimized. `components.html`
  and `components-surfaces.html` show it.
- **Focus stacking** — `.modal:focus-within` raises to
  `--window-focus-z` (default 1500) for sibling windows sharing one
  overlay container; modals carry buttons by definition, otherwise add
  `tabindex="-1"` as above.
- **Resize** — `.modal.is-resizable` opts into `resize: both`.
- **Close** — with `<dialog>`, `<form method="dialog"><button>…` closes
  natively with zero script; with the div pattern the close button is
  app-dismissed as before.
- **Drag** — add `data-drag` to the modal and load
  `assets/js/window.js`; the header becomes the handle, header controls
  stay clickable. Positions are inline styles (correctly unthemeable).

Caveat: the checkbox-hack states compose with the div-overlay pattern,
not with native `<dialog>` (top-layer) — dialogs keep native close +
`::backdrop`; divs get the full window treatment.

### Layout utilities (v3.13.0)
A small, deliberately tiny flex-layout layer — the one thing this library
otherwise pushes an app toward a separate utility framework for. Token-driven
spacing (`--space-3xs` … `--space-2xl`) so a theme can widen or
tighten the whole app's rhythm from one place.
```html
<div class="row is-items-center is-gap-s">…</div>   <!-- flex row -->
<div class="stack is-gap-l">…</div>                 <!-- flex column -->
<div class="flex is-wrap is-justify-between">…</div>
<p class="text-muted mt-m">Muted, spaced.</p>
<span class="visually-hidden">Screen-reader-only text</span>
<div class="scroll">…</div>                         <!-- themed scrollbar -->
```

The `hidden` attribute always hides, including on components that set
their own `display` (`.alert`, `.badge`, `.btn`, `.stack`, `.field`…):
the reset carries `[hidden] { display: none !important }`.
`hidden="until-found"` is left to the browser.

`.row`/`.stack`/`.flex` all read `--gap` (default
`--space-m`); `.is-gap-none`/`-2xs`/`-xs`/`-s`/`-l`/`-xl` override it.
`.is-items-*` and `.is-justify-*` cover the alignment cases that come up
constantly; anything more bespoke is still just flexbox, so reach for
inline styles or your own class. `.mt-*`/`.mb-*` are the margin
steps that show up most often in practice — not a full spacing utility
grid. This layer is additive only; it doesn't replace or restyle any
existing component.

### Navigation and tabs
```html
<nav class="nav">
  <span class="nav-brand">App</span>
  <a class="nav-item is-active" href="/home" aria-current="page">Home</a>
</nav>
<div class="tabs">
  <button class="tab is-active">One</button>
  <button class="tab">Two</button>
</div>
```

On mobile and coarse-pointer tablet tiers (`<= 900px` or `<= 1024px` with `pointer: coarse`), horizontal `.tabs` scroll sideways in one row instead of wrapping. Vertical variant (the left-hand settings rail): `aria-orientation="vertical"`
stacks the tabs column, moves the selection marker from the block edge
(bottom underline) to the inline edge of the rail, lead-aligns the labels,
and draws an inline-end hairline instead of the bottom rule. Same token set
as the horizontal strip (`--tab-*`), so a theme that already colours its
tabs needs no changes.
```html
<div class="tabs" aria-orientation="vertical">
  <button class="tab is-active">Look</button>
  <button class="tab">Sound</button>
</div>
```

### Segmented control (v3.7.0)
```html
<div class="segmented">
  <button class="segmented-item is-active">List</button>
  <button class="segmented-item">Grid</button>
</div>
```
Mutually-exclusive view switches (list/grid, day/week/month). Distinct
from `.tabs` (navigates, usually changes the URL) and
`.badge-button` (independent, multi-select filter chips).

### Badges, progress, status
```html
<span class="badge badge-accent">New</span>
<div class="progress"><div class="progress-bar" style="width:60%"></div></div>
<span class="status status-ok">Connected</span>
<span class="mono">00:12:04</span>
<!-- v5.4: segments in one bar, coloured by chart series or data-color -->
<div class="progress progress-stack" role="group" aria-label="Storage">
  <div class="progress-bar" role="progressbar" aria-label="Photos" aria-valuenow="40" style="--value:40%"></div>
  <div class="progress-bar" role="progressbar" aria-label="Apps" aria-valuenow="22" style="--value:22%"></div>
</div>
<span class="spinner is-grow" role="status" aria-label="Loading"></span>  <!-- a swelling dot -->
<span class="badge badge-solid badge-danger">Overtime</span>   <!-- filled; .badge-outline: a ring -->
<div class="meter is-solid">…</div>                            <!-- one colour, no level bands -->
<span class="status status-rec">On air</span>                 <!-- recording: bold, a pulsing dot -->
<span class="status status-ready">Ready</span>                <!-- armed and waiting; .status-idle is neutral -->
<p class="text-danger">2 screens offline</p>                 <!-- also .text-warning/-success/-info -->
<span class="color-dot" style="--swatch:#e8a33d"></span>       <!-- small; as a button, a 44px hit area -->
```
`.badge-solid` fills with the accent or, with `.badge-danger/-warning/-success`,
the status colour (`--on-*` text). `.meter.is-solid` paints `--meter-fill`
(default the accent). Text tones read the `--*-text` tokens.

### Helpers (v5.4)
```html
<header class="sticky-top">…</header>   <!-- also .sticky-bottom, .fixed-top, .fixed-bottom (z: --z-sticky) -->
<figure class="figure"><img src="…" alt="…"><figcaption>Caption</figcaption></figure>
<img class="img-thumbnail" src="…" alt="…">
<span class="vr"></span>                <!-- a vertical rule in a .cluster or toolbar -->
<input class="input is-valid">          <!-- + .field-valid; .is-validated forms use :user-valid/:user-invalid -->
<div class="field is-floating"><input class="input" id="e" placeholder=" "><label class="label" for="e">Email</label></div>
```
```html
<div class="container container-narrow is-page">…</div>   <!-- 32rem; .container-wide 72rem; block padding -->
<div class="ratio ratio-16x9 is-canvas"><span class="ratio-item" style="--x:0;--y:0;--w:50;--h:30">Clock</span></div>
<img class="thumb" src="map.png" alt="Venue map">           <!-- contained, framed; .is-cover, -sm, -lg -->
<ul class="glyph-legend"><li><kbd aria-hidden="true">⠿</kbd>drag to move</li></ul>
<nav class="tabs is-sticky">…</nav>                          <!-- --sticky-top, --tabs-sticky-bg -->
<article class="card"><button class="btn-close is-danger card-dismiss" aria-label="Forget Main hall"></button>…</article>
```
`.container` takes `--container-pad` (1rem) and `--container-narrow-max` /
`--container-wide-max`. `.ratio.is-canvas` is a scaled layout preview:
children are not stretched; `.ratio-item`s sit at `--x`/`--y` and are
`--w`/`--h` big, in percent (`--ratio-item-bg/-border/-fg`); `.ratio-9x16`
with `--ratio-max-block` for portrait. `.thumb` (`--thumb-size`,
`--thumb-border`, `--thumb-radius`, `--thumb-bg`). `.card-dismiss` puts a
close button in the top-end corner (RTL-safe) and pads the header for it.
Tokens: `--figure-radius`, `--figure-caption-fg`, `--thumbnail-padding/-bg/-border/-border-width/-radius`, `--vr-width`, `--vr-color`, `--input-valid-bg`. See [`docs/components/forms.md`](docs/components/forms.md) for validation and floating labels.

### htmx state

Core styles htmx's own classes, so an app gets themed request feedback
without writing any:

```html
<button class="btn btn-primary" hx-post="/save">
  Save <span class="indicator"></span>
</button>
```
- `.indicator` — a spinner, hidden until an enclosing element (or it
  itself) carries `.htmx-request`. Themeable via `--indicator-fg` /
  `-track` / `-size`.
- `.htmx-request` on a control or container dims it to
  `--pending-opacity` and blocks further clicks.
- `.htmx-swapping` / `.htmx-added` / `.htmx-settling` fade content across
  a swap. All of it is disabled under `prefers-reduced-motion`.

### v3.4.0 additions

Sourced from real duplication observed in three consuming apps (a context
menu and dropzone reinvented in CuTePi, an icon button and settings-row
layout reinvented in PI9696, a toast system, card, filter-chip badge, and
empty state reinvented in Playlist-Lab) plus a small set of generic
primitives that were conspicuously missing. All additive — no existing
class or token renamed.

```html
<!-- Toast (transient) -->
<div class="toast-region">
  <div class="toast toast-success">Saved.</div>
</div>

<!-- Spinner (non-htmx loading) -->
<span class="spinner"></span>

<!-- Context menu (position it at the cursor/anchor with your own JS) -->
<div class="context-menu">
  <button class="context-menu-item">Rename</button>
  <div class="context-menu-divider"></div>
  <button class="context-menu-item is-danger"><svg class="icon" aria-hidden="true"><use href="assets/icons/icons.svg#icon-trash"/></svg> Delete</button>
</div>
<!-- A leading .icon sits beside the label; a trailing <kbd> shortcut, or
     the last child of an item with aria-haspopup (a › arrow), goes to the end. -->

<!-- Dropzone -->
<div class="dropzone">Drop a file, or click to browse.</div>

<!-- Field group (a titled section of .field rows) -->
<div class="field-group">
  <div class="field-group-title">Notifications</div>
  <div class="field">…</div>
</div>

<!-- Icon button -->
<button class="btn btn-ghost btn-icon" aria-label="Close">×</button>

<!-- Card (lighter-weight .panel sibling) -->
<div class="card">…</div>

<!-- Badge as a clickable filter chip -->
<button class="badge badge-accent badge-button is-active">Active</button>

<!-- Empty state -->
<div class="empty-state">
  <span class="empty-state-icon">∅</span>
  <span class="empty-state-title">No results</span>
  <span class="empty-state-hint">Try a different filter.</span>
</div>

<!-- Tooltip (CSS-only, no JS) -->
<button class="btn" data-tooltip="Refresh the list">↻</button>

<!-- Popover (surface only — your app toggles visibility) -->
<div class="popover">…</div>

<!-- Accordion (native <details>, no JS) -->
<details class="accordion-item">
  <summary class="accordion-trigger">Advanced options</summary>
  <div class="accordion-panel">…</div>
</details>

<!-- Breadcrumbs -->
<nav class="breadcrumbs" aria-label="Breadcrumb">
  <a class="breadcrumb-item" href="/home">Home</a>
  <span class="breadcrumb-item is-current">Settings</span>
</nav>

<!-- Pagination -->
<nav class="pagination" aria-label="Pagination">
  <span class="pagination-item is-disabled" aria-disabled="true">‹</span>
  <a class="pagination-item is-active" href="/page/1" aria-current="page">1</a>
  <a class="pagination-item" href="/page/2">2</a>
  <a class="pagination-item" href="/page/2" aria-label="Next page">›</a>
</nav>

<!-- Alert (persistent, inline — unlike .toast) -->
<div class="alert alert-warning">Disk space is low.</div>

<!-- Skeleton loader -->
<div class="skeleton skeleton-text"></div>
<div class="skeleton skeleton-block"></div>

<!-- Avatar -->
<span class="avatar">AB</span>
<img class="avatar avatar-lg" src="…" alt="">

<!-- Stat / KPI tile -->
<div class="stat">
  <span class="stat-value">1,204</span>
  <span class="stat-label">Plays today</span>
</div>

<!-- Divider -->
<hr class="divider">
```

If your app already reinvented one of these locally (a `.card`, a `.toast`,
a hand-rolled context menu, a settings-row layout), prefer migrating onto
the shared class over keeping the local one — that migration is app-repo
work, tracked in that app's own repo, not here.

### Browser chrome (v3.6.0)

Surfaces the *platform* paints, not any component markup — the last thing
that reads as "unthemed" on an otherwise fully-dressed page. No markup
changes; these apply globally the moment `core/core.css` loads, and
every token has a base-token fallback so no theme file needs to change.

| Element | Tokens | Default |
|---|---|---|
| Text selection | `--selection-bg` / `-fg` | `--accent` / `--on-accent` |
| Scrollbar thumb / hover / track | `--scrollbar-thumb` / `-thumb-hover` / `-track` | `--border` / `--accent` / transparent |
| Scrollbar size / radius / width | `--scrollbar-size` / `-radius` / `-width` | `0.85rem` / `999px` / `thin` |
| `.input`/`.textarea` placeholder | `--input-placeholder` | `--muted` |
| `.input`/`.textarea` caret | `--input-caret` | `--focus` |
| `<kbd>` | `--kbd-bg` / `-fg` / `-border` / `-radius` / `-shadow` | `--surface-2` / `--text` / `--border` / … |
| `<code>` (inline) | `--code-bg` / `-fg` | `--surface-2` / `--text` |
| `<pre>` (block) | `--code-block-bg` / `-border` | `--surface` / `--border` |
| `.select` closed-box arrow (v3.7.0) | `--select-arrow-fg` | `--muted` |
| `.input` autofill fill/text (v3.7.0) | reads `--input-bg`/`-fg` directly | — |
| `dialog.modal::backdrop` (v3.7.0) | reads `--overlay-bg`/`-blur` directly | — |

A theme with a strong signature color (a green terminal, a cyan grid) will
usually want to set at least `--selection-bg`/`-fg` explicitly rather
than rely on the accent fallback, if its accent and "what should highlight
selected text" ought to differ.

Inner scroll containers opt in with `.scroll`: the page-level
`::-webkit-scrollbar` rules above cannot reach `overflow: auto` boxes
(WebKit scrollbar pseudo-elements never inherit), so a scrollable panel,
modal body or table wrapper gets the same themed scrollbar by adding
`class="scroll"`. It reads the same `--scrollbar-*` tokens, so
one tuning point drives both the page edge and every opted-in box.

`.select`'s closed box gets a colorable CSS-triangle arrow; its open
dropdown *list* stays OS-native chrome no CSS can reach (a theme that
needs a pixel-perfect custom list has to build its own listbox widget —
out of scope for a CSS-only library). A theme can opt back into the
platform's own arrow with `appearance: auto` on `.select`.

### Layout, levels, anchoring and radios (v3.11.0)

Components carry no outer margin. Lay a page out with these instead of
app CSS; every gap scales with `--density`.

```html
<main class="app-main">
  <div class="stack">                       <!-- vertical flow -->
    <div class="cluster">…buttons…</div>    <!-- wrapping row -->
    <div class="grid">…cards…</div>         <!-- responsive columns -->
  </div>
</main>
```
`-sm`/`-lg` tighten or loosen the gap of a stack or cluster
(`.stack-sm`, `.cluster-lg`). On a grid, `.grid-xs` / `.grid-sm` / `.grid-lg`
change the minimum column width (9.5rem / 11rem / 22rem; `--grid-min`,
default 16rem), `.grid.is-items-stretch` stretches grid items to equal
height, and `.grid-gap-sm` / `.grid-gap-lg` change the gap (`--grid-gap`).
A grid stretches its columns to fill the row (auto-fit: right for
dashboards); `.grid.is-fill` (`--grid-repeat: auto-fill`) keeps empty
tracks, so a lone card stays one column wide (galleries). For cards inside
a stretched grid, `.card.is-compact` reduces padding via `--card-pad-compact`
and `.card-footer` pins trailing actions to the bottom with `margin-block-start: auto`.
Inline-sized components (buttons, badges, segmented controls) keep their
own width inside a stack.

**Levels without inline styles.** Use the native elements; the value is in
attributes:

```html
<progress class="progress" max="100" value="58">58%</progress>
<meter class="meter" min="0" max="100" low="70" high="90" optimum="0" value="64">64%</meter>
```
A meter's band follows the browser's `low`/`high`/`optimum` logic and is
colored with `--meter-low`/`-mid`/`-high`. The div-based `.meter`
(driven by `--meter-level`) still works for live-updating meters.

**Anchoring.** Wrap a trigger and its surface in `.anchor`; the
surface positions against it. Your app toggles visibility.

```html
<span class="anchor">
  <button class="btn">File</button>
  <div class="context-menu is-below">…</div>
</span>
```
Placement: `.is-below`, `.is-above`, `.is-end` (align to the trigger's end
edge). Works for `.popover`, `.context-menu` and `.dropdown`.

**Radios and inline checks.**

```html
<fieldset class="radio-group is-inline">
  <legend>Font size</legend>
  <label class="check"><input class="radio" type="radio" name="fs" checked> Small</label>
  <label class="check"><input class="radio" type="radio" name="fs"> Large</label>
</fieldset>
<label class="check"><input class="checkbox" type="checkbox"> Remember me</label>
```

### v3.9.0 additions

```html
<!-- Lamp for "running right now" (pulses unless reduced motion is set) -->
<span class="lamp is-active"></span>

<!-- Log console: the app appends lines and owns autoscroll -->
<div class="log" role="log" aria-live="polite">
  <div class="log-line" data-level="error"><span class="log-time">12:01:44</span>fifo underrun</div>
</div>
```

- **Tables** highlight the hovered row and the row containing keyboard
  focus (`--row-hover-bg`). Sticky headers are `.table.is-sticky`; add
  `.table.is-fixed` (`table-layout: fixed; inline-size: 100%`) when
  sizing columns with `<colgroup>` or explicit header widths (pair long
  cells with `.text-truncate`).
- **Icon buttons** are `.btn .btn-icon` (any `.btn` variant
  applies). Set `--btn-icon-radius` for a square button and
  `--btn-icon-size` for its size.
- **`.log`**: levels are `debug|info|warn|error` via `data-level`.
  Lines wrap by default; add `.log-nowrap` to truncate instead.
  `overflow-anchor` keeps a user who scrolled up in place as lines are
  appended. Logs are unbounded, so keep only the last few hundred to
  thousand lines in the DOM and drop older ones.
- **Chart palette** for canvas/SVG drawn in JS: `--chart-text`,
  `--chart-grid`, `--chart-series-1`…`-6`, all defaulting to base
  tokens. Read them and re-read after a theme switch:

  ```js
  const css = getComputedStyle(document.documentElement);
  const series = [1, 2, 3, 4, 5, 6].map(n => css.getPropertyValue(`--chart-series-${n}`).trim());
  ```

### v3.14.0 additions

```html
<!-- Drawer (slide-in side panel — settings, filters, channel list) -->
<button id="settings-open">Settings</button>
<aside class="drawer" id="settings-drawer" aria-label="Settings">
  <div class="panel-header">Settings</div>
  …
</aside>
<script>document.getElementById('settings-open').onclick = () => document.getElementById('settings-drawer').classList.toggle('is-open')</script>

<!-- Input group (joined addons: unit, prefix, attached button) -->
<div class="input-group">
  <span class="input-addon">48</span>
  <input class="input" type="text" aria-label="Sample rate">
  <span class="input-addon">kHz</span>
</div>

<!-- List (bordered row stack — queues, menus, activity) -->
<ul class="list">
  <li><a class="list-item is-active" href="/takes/4">Take 04 — selected</a></li>
  <li><button class="list-item">Take 05</button></li>
</ul>

<!-- Ratio box, truncation, stretched card link, divided stack, container -->
<div class="ratio ratio-16x9"><video src="…"></video></div>
<p class="text-truncate">A single-line title that never wraps.</p>
<p class="clamp-2">A summary that never runs past two lines.</p>
<div class="card" style="position:relative">
  <a class="stretched-link" href="/sessions/1">Open session</a>
</div>
<div class="divide-y"><span>Row one</span><span>Row two</span></div>
<div class="container">Centered, max-width content.</div>
```

- **`.drawer`** — fixed side panel, inline-end edge by default,
  `.is-start` for the inline-start edge. Your app toggles `.is-open`
  (htmx swap, `:target`, or a line of JS); a `hidden` attribute removes
  it from the tree entirely. Themed via `--drawer-bg/-border/
  -width/-shadow`; hidden from print. Respects reduced motion.
- **`.input-group`** — flex-joined `.input`/`.select`/
  `.btn` with `.input-addon` labels; inner edges lose their
  radius and share one border, the focused child rises above it.
- **`.list` / `.list-item`** — items may be plain rows or
  links/buttons; `.is-active` carries a background *and* a leading
  marker (same two-language state as table rows), hover reuses
  `--row-hover-bg`.
  `.list.list-cards` drops the outer box and makes each item a card
  (the card tokens) `--list-gap` apart; `.list-item.is-featured` takes a
  thick accent border, `.is-success/-warning/-danger/-info` a status border
  and tint. A row whose title and meta should stack beside trailing buttons
  wraps them in `.list-item-body`.
- **Utilities** — `.ratio` (`--ratio`, default 16/9, plus
  `-1x1`/`-4x3`/`-16x9`/`-21x9` modifiers; children fill and cover),
  `.text-truncate`, `.clamp-2`/`-3`, `.stretched-link`
  (the card needs `position: relative`), `.divide-y`,
  `.container` (`--container-max`, default 64rem).

All three of the usual JS-driven patterns below are implemented with
native primitives only — no script, no checkbox hacks:

```html
<!-- Carousel: a scroll-snap track; dots/arrows are plain anchors -->
<div class="carousel">
  <section class="carousel-slide" id="hero-1">…</section>
  <section class="carousel-slide" id="hero-2">…</section>
  <section class="carousel-slide" id="hero-3">…</section>
</div>
<nav class="carousel-nav" aria-label="Slides">
  <a class="carousel-prev" href="#hero-3" aria-label="Previous">‹</a>
  <a href="#hero-1" aria-label="Slide 1">1</a>
  <a href="#hero-2" aria-label="Slide 2">2</a>
  <a href="#hero-3" aria-label="Slide 3">3</a>
  <a class="carousel-next" href="#hero-2" aria-label="Next">›</a>
</nav>
```

- **`.carousel`** — `overflow-x: auto` + `scroll-snap-type:
  x mandatory`, so swipe, keyboard, dots and prev/next all work with
  zero script (smooth scroll gated on reduced-motion, both OS and
  `data-motion`). Scrollbars hidden, as with any carousel; the dots
  and arrows are the controls. Tokens: `--carousel-radius`,
  `--carousel-dot/-dot-active`, `--carousel-arrow-bg/-fg`.

```html
<!-- Scrollspy: sticky nav + smooth scroll are core; the active-link
     mapping is one :target rule per section in YOUR css (or .is-active
     from a scroll observer) -->
<div class="scrollspy">
  <nav class="scrollspy-nav" aria-label="Sections">
    <a class="scrollspy-link" href="#sp-install">Install</a>
    <a class="scrollspy-link" href="#sp-config">Config</a>
  </nav>
  <div class="scrollspy-body">
    <section id="sp-install" tabindex="-1">…</section>
    <section id="sp-config" tabindex="-1">…</section>
  </div>
</div>
```

```css
/* your stylesheet: the no-JS active-link mapping */
.docs:has(#sp-install:target) a[href="#sp-install"],
.docs:has(#sp-config:target) a[href="#sp-config"] {
  color: var(--scrollspy-link-active-fg, var(--accent));
  box-shadow: var(--scrollspy-link-active-marker, inset 0 -2px 0 var(--accent));
}
```

- **`.scrollspy`** — why the mapping lives app-side: CSS cannot
  correlate an href with an id without enumerating them, and the ids
  are app knowledge. Core ships everything around it (sticky nav,
  `.is-active` styling identical to the recipe above,
  `scroll-margin-top` via `--scrollspy-offset`, smooth scroll
  gated on reduced-motion). Position-driven auto-highlight while
  free-scrolling is the one thing that inherently needs a scroll
  observer — the `:target` recipe covers click/keyboard navigation
  with no JS at all.

```html
<!-- Responsive nav toggler: native <details>, no JS, browser-handled a11y -->
<details class="nav-collapse">
  <summary class="nav-toggle" aria-label="Menu"></summary>
  <nav class="nav" aria-label="Primary navigation">
    <span class="nav-brand">App</span>
    <a class="nav-item" href="/home">Home</a>
  </nav>
</details>
```

- **`.nav-collapse`** — below 900px (and coarse-pointer tablets up to 1024px —
  the same breakpoints the app shell collapses at) the summary renders as a
  ☰/× toggle and the nav stacks only while open; above it the toggle hides and
  the nav always lays out (in a row, even if the `<details>` is open — including
  on Chromium 131+, whose `::details-content` hides a closed `<details>`).
  No checkbox hack: `<details>` disclosure is keyboard-operable and
  announced correctly with zero ARIA upkeep.

```html
<!-- Taskbar (OS task strip — Start, window tasks, tray well) -->
<footer class="app-status taskbar">
  <button class="taskbar-start">Start</button>
  <button class="taskbar-task is-active"><span>Untitled — Notepad</span></button>
  <button class="taskbar-task"><span>Inbox</span></button>
  <span class="taskbar-tray">1:27 AM</span>
</footer>
```

- **`.taskbar` / `-start` / `-task` / `-tray`** — windows95 paints
  raised bevels, a pressed + dotted active task and a sunken tray;
  winxp-luna paints the green Start pill and lighter-blue tasks;
  win7-aero paints the glowing orb and glassy tasks with an accent
  light-bar on the running one. Every other theme leaves the plain
  fallback (the same strip, unpainted). Tokens: `--taskbar-bg`,
  `-border-width`, `-start-bg/-fg/-border/-radius/-shadow/
  -text-shadow/-style/-size/-padding`, `-task-bg/-fg/-border/
  -radius/-shadow/-max` plus `-bg-active/-border-active/
  -shadow-active/-outline-active`, `-tray-bg/-fg/-border/-radius`.
  A 4-sided bevel fits in one token (`border-color` takes 1–4
  values). Drop your own mark inside `-start` (logo svg, orb glyph) —
  core draws no brand artwork.

### v4.1 additions: conversation, rows, charts, page structure

Shapes the example pages used to hand-roll (two of them twice), now core
components themed through tokens like the rest. A theme never sets
`background`/`color` on these base selectors (lint-enforced); it sets the
tokens.

```html
<!-- Conversation: chat, ticket replies, comments -->
<div class="thread">
  <div class="thread-divider">Today</div>
  <div class="message">
    <span class="avatar">AT</span>
    <div class="message-bubble">
      <div class="message-meta"><strong>Ava</strong> <time>09:41</time></div>
      <p>Is the export fix live yet?</p>
      <div class="message-reactions"><button class="badge badge-button">👍 3</button></div>
    </div>
  </div>
  <div class="message is-own">…</div>          <!-- mirrored: avatar on the end side -->
  <div class="typing">Leo is typing…</div>      <!-- CSS-drawn dots, motion-gated -->
</div>

<!-- File chip (in a message or anywhere); the progress row is optional -->
<div class="attachment"><svg class="icon">…</svg>
  <span class="attachment-name">notes.pdf</span><span class="attachment-size">88 KB</span>
  <div class="progress"><div class="progress-bar" style="width:64%"></div></div></div>

<!-- Two-line list row: any .list-item holding .list-item-title stacks -->
<li><a class="list-item is-active" href="…">
  <span class="list-item-title">Can't export invoices</span>
  <span class="list-item-meta"><span>#4821 · Ava</span><span class="status status-warn">Pending</span></span>
</a></li>

<!-- Column chart: each child's height is --value (0–1) -->
<div class="bar-chart" role="img" aria-label="Revenue, 12 weeks, rising">
  <span style="--value:0.38"></span>… <span class="is-highlight" style="--value:0.88"></span>
</div>

<!-- label | control | value -->
<div class="value-row"><label class="label" for="g">Gain</label>
  <input class="slider" id="g" type="range"><span class="readout readout-sm">62%</span></div>

<!-- Vertical meters over labels -->
<div class="meter-bank"><div><div class="meter meter-v" style="--meter-level:78%">…</div><span>Coolant</span></div>…</div>

<!-- Checkbox grid; plain toolbar -->
<table class="table is-matrix">…</table>
<div class="toolbar is-plain">…</div>

<!-- Marketing structure -->
<section class="hero"><h1>…</h1><p>Lede</p>…</section>
<section class="band is-tinted"><div class="band-head"><h2>Pricing</h2><p>Lede</p></div>…</section>
<div class="price">$49<span class="price-period">/mo</span></div>
<ul class="feature-list"><li>Offline sync</li><li class="is-excluded">SSO</li></ul>
```

| Component | Tokens |
|---|---|
| `.message-bubble` | `--message-bg`, `--message-fg`, `--message-border`, `--message-border-width`, `--message-radius`, `--message-tail-radius` (corner nearest the avatar), `--message-padding`, `--message-max-width`, `--message-shadow`, `--message-meta-fg`; own messages `--message-own-bg` (default: 12% accent over the bubble), `--message-own-fg`, `--message-own-border`, `--message-own-shadow`, `--message-own-meta-fg` |
| `.thread`, `.thread-divider`, `.typing` | `--thread-gap`, `--thread-divider-fg`, `--thread-divider-rule`, `--typing-dot` |
| `.attachment` | `--attachment-bg`, `--attachment-fg`, `--attachment-border`, `--attachment-radius`, `--attachment-padding` |
| `.list-item-title` / `-meta` | `--list-item-title-weight`, `--list-item-meta-fg`, `--list-item-meta-fg-active` |
| `.list.list-cards` | `--list-gap`, `--list-card-bg`, `--list-card-border`, `--list-card-border-width`, `--list-card-radius`, `--list-card-shadow` (each defaults to the `--card-*` token), `--list-featured-border`, `--list-featured-border-width` (4px), `--list-tone-tint` (16%) |
| `.bar-chart` | `--bar-chart-bar`, `--bar-chart-bar-alt` (`.is-highlight`), `--bar-chart-radius`, `--bar-chart-gap`, `--bar-chart-height`, `--bar-chart-axis`, `--bar-chart-axis-width`, `--bar-chart-shadow`; defaults read the Chart palette |
| `.value-row` | `--value-row-label`, `--value-row-value` (column widths) |
| `.meter-bank` | `--meter-bank-height` |
| `.hero`, `.band` | `--hero-bg`, `--hero-fg`, `--hero-lede-fg`, `--band-tint-bg`, `--band-tint-fg` |
| `.price`, `.feature-list` | `--price-size`, `--price-fg`, `--feature-mark`, `--feature-mark-off`, `--feature-mark-fg` |

The contrast lint measures message, own-message and attachment text
against their fills, falling back along the same chains core uses.

**Layout helpers.** `.push` (`margin-inline-start: auto`) end-aligns an
item in a flex row: a nav's trailing controls, a list row's count.
`.flex-1` (`flex: 1 1 0; min-inline-size: 0`) fills remaining space in a
non-wrapping flex row, while `.flex-grow` (`flex: 1 1 var(--grow-min, 12rem); min-inline-size: 0`)
grows to fill available width before wrapping (both set `width: auto` on
`.input`, `.select`, and `.input-group`). Inside `.app-bar`,
`.app-bar-search` provides the flexible inline search slot (allowing a
leading `.nav-brand` to keep shrinking without crushing the search bar)
and `.app-bar > .nav.is-subrow` opts into a full-width second-row
scrolling nav across all viewport widths.
`.columns` lays out fixed-ratio columns from `--columns` (any
`grid-template-columns` value, e.g. `style="--columns: 2fr 1fr"`) and
switches to `--columns-narrow` (default one column) below 900px (and
coarse-pointer tablets up to 1024px).
`.select.is-auto` / `.input.is-auto` size to content instead of filling
the row.

## Icon system

Icons are one shared SVG sprite, `assets/icons/icons.svg`, used everywhere
as:

```html
<svg class="icon"><use href="assets/icons/icons.svg#icon-name"/></svg>
```

**Core set (v5):** `assets/icons/core-set.txt` lists the 178 icons the
components and pages use. Every theme redraws all of them in its own style
(`themes/<slug>/icons.svg`, rules in the theme README's "Icons" section);
`scripts/build_icons.py` reports each theme's coverage and a new theme is
not finished until it reads `core set 178/178 (icon complete)`. Theme
icons use `currentColor` only; a highlight shape must set `stroke="none"`.

`.icon` (in `core/core.css`) sets `stroke: currentColor`, so every
icon inherits whatever text/foreground color surrounds it. The generic
sprite ships 1,000+ ids (all 24×24, stroke-based, no fill by default):
the original hand-drawn set (nav, state, transport, CRUD) plus a
bulk-vendored Tabler batch — see `assets/icons/NOTICE.md` for sourcing
and `docs/icon-library-roadmap.md` for the full category list. Don't
pick ids from a hardcoded list here; grep the sprite itself:

```sh
grep -o 'id="icon-[a-z-]*"' assets/icons/icons.svg | sort -u
```

Ids are `icon-<tabler-name>` for the vendored batch (e.g.
`icon-player-record`, `icon-player-stop`, `icon-player-play`,
`icon-player-pause`, `icon-broadcast`, `icon-qr-code`,
`icon-hourglass`, `icon-timer`, `icon-chevron-left`,
`icon-chevron-right`) plus the original hand-drawn names (`icon-home`,
`icon-settings`, `icon-search`, `icon-trash`, …). `components.html`'s
"Icon pack" section renders the whole sprite live, which is the fastest
way to browse what's available.

### Per-theme icon overrides and the generic fallback

A theme MAY ship `themes/<slug>/icons.svg`, containing only the
`<symbol id="icon-name">` entries it wants to draw in its own visual
language (a subset of the ids above) — e.g. chunky pixel-art for
`windows95`, coarse block-grid glyphs for `teletext`, thin monospace line
marks for `matrix`, glossy two-tone icons for `winxp-luna`, LCARS' own
pill/elbow geometry for `lcars`, coarse LCD segment shapes for
`nokia-3310`. A theme with no `icons.svg` file — the large majority — uses
100% generic icons; this is the default and needs zero per-theme changes.

At build time, `scripts/build_icons.py` (called from `scripts/build.sh`)
writes `dist/icons/<slug>.svg` for every theme: a full copy of the generic
sprite's symbols, with any id the theme's own `icons.svg` also defines
*replaced* by the theme's version (same id, so no markup ever needs to
change). Any icon id a theme doesn't override keeps the generic shape —
that's the fallback, not a special case. `dist/icons/generic.svg` is the
plain generic sprite, for an app that wants the fallback set with no
theme applied yet; `dist/icons/core.svg` is the same file under the theme-less
bundle's name, so an app that maps `dist/<name>.css` to
`dist/icons/<name>.svg` also works with `dist/core.css`. A theme's `icons.svg` may only override an id that
exists in `assets/icons/icons.svg`; overriding an unknown id fails
`scripts/check.py`'s `icons` rule, since it would silently never apply.

`assets/js/theme-loader.js` (the example pages' theme switcher) keeps
every `.icon`'s `<use>` pointed at the right sprite: on both initial
load and the picker's `change` handler, it rewrites each `<use>`'s
`href`/`xlink:href` to `dist/icons/<slug>.svg` while keeping the
`#icon-name` fragment intact, via the exported `window.applyIconTheme(slug)`
helper. A real app wires this however it wants — a server-rendered
`data-theme` attribute plus the same href-rewrite, or by resolving the
sprite path server-side — the mechanism only requires that `<use>`
elements end up pointing at that request's chosen theme's
`dist/icons/<slug>.svg`. Markup that hardcodes
`assets/icons/icons.svg#icon-name` still renders correctly with no JS at
all — it's the generic sprite, i.e. exactly the fallback every theme
without overrides already uses — so this is progressive enhancement, not
a hard requirement.

## Adopting ftl-themes in an existing app

If your app already has its own CSS with its own token names, add one
bridge stylesheet — kept in your own repo — that aliases the `--*`
tokens onto yours, loaded before the theme file:

```css
:root {
  --bg: var(--your-background-token);
  --surface: var(--your-surface-token);
  --accent: var(--your-primary-token);
  /* …map each --* token you already have an equivalent for */
}
```

Then move templates onto the classes incrementally — each one you
switch immediately themes correctly under every theme.

If you're recolouring your *own* existing classes rather than adopting
component markup at all (the direction CuTePi's bridge went — its own
`--ctp-*` tokens read `var(--*, <original value>)`), you don't need
this library's component CSS or app shell at all: skip loading anything
from `dist/` and just read each theme's `:root` token block for the
values your bridge maps onto. `dist/core.css` (see "Color-only
adoption" above) is for the middle case — you want the reset and the
component structure, just not the app shell or a specific
theme's colours pre-baked in.

## Accessibility

- **Contrast floor**: filled controls, body text, muted text (on both
  `--surface` and `--surface-2`) and state-colored text meet 4.5:1
  (WCAG AA), verified per theme by `scripts/check.sh` against the theme's own
  token values. Text against a decorative page backdrop (`--bg`), the
  7:1 AAA target, and accent-on-surface legibility are soft warnings, and
  are skipped for a theme whose README carries a `contrast-exempt:` line
  with the rationale — Windows 95's teal desktop is the example: it never
  carried text in the reference either, so brightening it would be the
  inauthentic fix. The 4.5:1 floors on filled controls and panel text are
  hard and never exempted.
- **State tokens are component-scoped**: there is no global
  `--accent-hover` vocabulary, by design — core defines each
  component's hover/active/disabled variants with token fallbacks
  (`--btn-bg-hover: var(--surface-2)`), and themes recolor by
  setting those same component-scoped tokens. Apps styling their own
  widgets get the guaranteed vocabulary from the required base tokens plus
  `--focus`/`--focus-ring`, and copy core's variant-token pattern
  per component they mirror.
- **Focus is guaranteed**: core always draws an outline, and themes recolor
  it via `--focus` or add a glow via `--focus-ring`. A theme that
  sets `outline: none` on a focus state fails the lint — a keyboard user
  must never be left without an indicator.
- **State is never color-alone** where a shape can carry it too (row states
  use a background *and* a marker; status uses a dot *and* a label).
- **Motion** is opt-in and always disabled under
  `prefers-reduced-motion: reduce`.
- **Fixed luminance, by design**: each theme is a specific look with its
  own intended light or dark palette, so themes deliberately do not respond
  to `prefers-color-scheme` — the user's theme choice is the preference.
- **Logical properties over physical ones** in core, where the two aren't
  behaviorally identical for the current LTR-only default: `margin-left`/
  `-right`, `padding-left`/`-right`, `text-align: left`/`right` and similar
  are written as `margin-inline-start`/`-end` etc. wherever a consuming app
  setting `dir="rtl"` should see the layout mirror correctly. This is a
  behavior-preserving convention (a logical property computes to the exact
  same physical value under the current `dir="ltr"` default), not a new
  feature — decorative positioning that's tied to a specific visual corner
  regardless of text direction (a signal-bar icon, a fixed emblem) stays
  physical on purpose. Per-theme `theme.css` files aren't held to this yet;
  it's a core-only convention for now.

## Print

Core supplies a universal `@media print` floor (see `core/core.css`,
"Print baseline") that every theme gets for free: animations/shadows off,
backgrounds stripped and text forced to black on white (themes are
designed for screens — a dark palette printed as-is either wastes ink or,
worse, renders illegible when the browser drops the background but keeps
light-on-dark text), and the decorative `.app-rail` plus any
interactive-only control in the app-bar/app-status hidden (nothing on
paper is clickable). Component surfaces and body chrome the reader
actually needs to read (the app-bar's title, the status footer's
readouts, table/card content) stay visible, just recolored to plain
black-on-white.

A theme with its own print-hostile decoration beyond the ordinary
surface/background case — an animated background, a glowing emblem, a
glass gradient — adds a small theme-scoped `@media print` block of its own
in its `theme.css` that neutralizes just that effect, without touching its
screen-only rendering. See `themes/matrix/theme.css` for a worked example
(the digital-rain background layers) alongside `alienware`, `death-star`,
`vaporwave`, `win7-aero`, and `xmb`, each disabling their own heaviest
print-hostile chrome the same way.

## Adding a new theme

See `docs/authoring-a-theme.md`: `scripts/new-theme.sh <slug>`, fill in the
scaffold, `scripts/build.sh`, `scripts/check.sh`.

## Theme index

98 themes currently ship (have a `themes/<slug>/` folder built by
`scripts/build.sh`). `aperture`, `cue-lab`, `material`, `nerv`, `pipboy`,
`steampunk` and `tron` were restored from the old pending-reference archive
in v4; they have no `references/<slug>/` screenshots yet, so their fidelity
is unverified against source imagery.

The **Signature detail** column names the one shape/effect/rule that, if
lost, is the fastest way to tell a recreation isn't this theme — the same
"tell-tale" concept each theme's own README expands on at length. **Src**
marks a token verified this pass against a documented external reference
(not merely "looks about right"); themes without a mark either have no
single canonical source to check against (an original, a broad genre) or
weren't re-verified this pass — see each theme's own header comment/README
for what, if anything, it cites.

| Slug | Name | Signature detail | Src |
|---|---|---|:-:|
| `adwaita` | Adwaita | Boxed-list card radii (`12px`) and subtle neutral header bar framing. | |
| `alienware` | Alienware | Angular `clip-path`-cut corners, one AlienFX cyan light strip down the rail. | |
| `ant-man` | Ant-Man | Carbon Pym-suit plates with scarlet header rule and Quantum cyan status telemetry. | |
| `aperture` | Aperture (Portal) | Sterile off-white test-chamber panels with portal blue and orange as the only saturated colours. | |
| `aqua` | Aqua | A 3px repeating pinstripe texture on every panel, under the candy-gloss buttons. | |
| `aquaman` | Aquaman | Abyssal ocean-teal chrome with royal trident gold accents and bioluminescent sea-emerald links. | |
| `arr-dark` | *arr Dark | Charcoal `#202020` / `#333333` Servarr console with `3px` active sidebar stripes, `60px` header/toolbar rhythm, and 14 colour-wheel variants (Radarr amber, Sonarr cyan, Lidarr green). | |
| `arr-light` | *arr Light | Cool `#f5f7fa` canvas and white cards framed by per-variant dark/tinted Servarr header, sidebar, and toolbar chrome with Bootstrap-3 light alerts across all 14 colour-wheel variants. | |
| `barbie` | Barbie | 999px-radius glossy pills everywhere; mint success state uses dark, not white, text. | |
| `batman` | Batman | Signal-yellow ruled `.app-bar` and `.app-status` telemetry strip. | |
| `black-panther` | Black Panther | Vibranium kinetic-purple `.app-bar` rule, obsidian carbon panels, and silver-violet telemetry. | |
| `black-widow` | Black Widow | Razor-sharp `2px` corners and 2px crimson rule under the obsidian `.app-bar`. | |
| `bloomberg` | Bloomberg Terminal | The *whole UI*, not just numerals, set in monospace, at `--density: 0.7`. | |
| `blue-future` | Blue Future | Cyan neon on deep-space navy under a faint 2rem grid, with 14px L-brackets on panels and modals — the HUD look CuTePi shipped as its default. | |
| `captain-america` | Captain America | 3px crimson rule under the navy `.app-bar` (`--app-bar-rule-width: 3px`) and crimson active row marker. | |
| `captain-marvel` | Captain Marvel | Cosmic navy & crimson `.app-bar` split by a photonic star-gold rule. | |
| `cassette-futurism` | Cassette Futurism | Beige moulded-plastic housing with dark recessed seven-segment/VFD windows, sculpted colour-coded keycaps, and a chrome bat-handle toggle for `.switch`. | |
| `catppuccin` | Catppuccin | Soft `8px` corners and pastel Mauve focus rings across Mocha, Latte, Frappé, and Macchiato. | |
| `cue-lab` | Cue Lab | A flat, glow-free show-control console: hairline grids and a single amber accent. | |
| `cyber-goth` | Cyber-Goth | Toxic neon green and hot purple sharing the accent role on black vinyl gloss. | |
| `cyberpunk-2077` | Cyberpunk 2077 | Coral-red caps on near-black maroon with cyan for whatever is live or selected; cut-corner frames, an [ESC] key-cap close, and netrunner breach-grid tables (yellow-green head bar, teal matrix, cyan corner brackets). | |
| `cyborg` | Cyborg | Titanium cybernetic chrome with optic-red header bar rule and plasma-cyan status telemetry. | |
| `death-star` | Death Star Terminal | True `#000000`, solid glowing indicator blocks, zero borders or shadows anywhere. | |
| `doctor-strange` | Doctor Strange | Cloak-crimson to astral-indigo `.app-bar`, mandala gold trim, and Eye of Agamotto emerald markers. | |
| `editorial` | Editorial | Classic editorial serif body and heading typography paired with hairline dividers. | |
| `falcon` | Falcon | Aero-slate flight deck chrome with wing-crimson highlights and silver telemetry. | |
| `flash` | The Flash | Scarlet `.app-bar` with a 2px lightning-gold bottom rule and gold status bar. | |
| `fluent` | Fluent | 3px inset pill accent marker on active list/navigation rows (`--row-active-marker`). | |
| `gameboy` | Game Boy | 4-shade olive-green LCD surface and inverted `#0f380f` / `#cadc9f` `.app-bar` and buttons. | |
| `green-arrow` | Green Arrow | Forest-hood tactical panels with emerald `.app-bar` rule and bronze-gold active markers. | |
| `green-lantern` | Green Lantern | Emerald-ruled `.app-bar` (`#2de370`) and glowing emerald active row markers. | |
| `hawkeye` | Hawkeye | Violet-ruled `.app-bar` and active-row reticle markers (`#b88cff`). | |
| `hawkgirl` | Hawkgirl | Burnished bronze-obsidian chrome with Nth Metal gold controls and emerald active markers. | |
| `hot-wheels` | Hot Wheels | A single diagonal flame-gradient band cut across the app bar. | |
| `hulk` | Hulk / Banner | Deep violet `.app-bar` with a 2px gamma-green rule in default Hulk mode. | |
| `imac-g3` | iMac G3 | Translucent *ribbed* plastic — four swappable fruit-colour variants via `data-variant`. | |
| `international-rescue` | International Rescue (Thunderbirds) | A cream 1960s control-room console: keycap buttons with hard navy drops and a heavy-italic gold `.btn-go` launch key. | |
| `ios-flat` | iOS (Flat) | Apple iOS 7–18 flat era: system colours on grouped grey, inset grouped lists with chevrons, frosted large-title nav bar and tab bar, green toggle, centred alerts; `dark` variant. | |
| `ios-skeuomorphic` | iOS (Skeuomorphic) | iPhone OS 1 to iOS 6: a glossy blue nav bar with an embossed title, pinstriped grouped tables, ON/OFF switches, the black tab bar, the navy alert view, and CSS linen, paper, felt and leather. | |
| `iron-man` | Iron Man | Gold-ruled crimson `.app-bar` paired with arc-reactor cyan `.app-status` readouts. | |
| `lcars` | LCARS | The elbow: a horizontal bar curving into a vertical rail. Ships an optional chrome primitive — see `docs/lcars-chrome.md`. | ✓ |
| `lego-classic` | LEGO Classic | A circular "stud" on every panel corner — a physical brick, not a palette. | |
| `liquid-glass` | Liquid Glass | Translucent capsule controls with a bright specular rim floating inset over a vivid wallpaper — never docked to an edge, content scrolls under the glass. | |
| `martian-manhunter` | Martian Manhunter | Cobalt-to-emerald `.app-bar` with crimson harness rule and telepathic green focus rings. | |
| `material` | Material | Layered elevation shadows instead of gloss, and underlined (not boxed) text fields. | |
| `matrix` | The Matrix | `#00FF41` phosphor green — the actual hex the reference on-screen code uses. | ✓ |
| `minimal` | Minimal | Razor-sharp 1px zinc hairlines and high-contrast monochrome primary buttons. | |
| `motorsport-telemetry` | Motorsport Telemetry | Timing-tower rail, 15-LED rev-light strip under the bar, purple/green/yellow sector colours, tyre-compound badge rings, tabular Titillium figures on carbon | |
| `msdos` | MS-DOS (Norton Commander) | Double-line (`═`/`║`) box borders; only cyan/yellow count as "bright". | |
| `neobrutalism` | Neobrutalism | Signature `#facc15` yellow `.app-bar` with 2px black rule and hard `4px 4px 0` card/panel shadows. | |
| `nerv` | NERV (Evangelion) | Hazard-stripe orange on bunker black; crimson reserved for real alerts. | |
| `nick-fury` | Nick Fury / S.H.I.E.L.D. | Helicarrier bridge holographic cyan rule and classified tactical slate panels. | |
| `nokia-3310` | Nokia 3310 | Selection is a hard colour invert, not a highlight — the phone had no second hue to spend. | |
| `pipboy` | Pip-Boy (Fallout) | Monochrome phosphor green under a scanline overlay — every state is the same green. | |
| `prometheus` | Prometheus | Cyan holo-glass panels opened by a rounded left bracket, each named on a filled pill tab. | |
| `proseries` | ProSeries | A Pro Series live-console touch screen: navy-violet desk, bright blue channel strips, bevelled grey keys and a black title bar with the scene name in yellow. | |
| `scarlet-witch` | Scarlet Witch | Chaos-magic crimson-magenta `.app-bar` rule and glowing hex-rose active markers. | |
| `shang-chi` | Shang-Chi | Crimson-silk `.app-bar` with Ten Rings mystic gold controls and Ta Lo jade active markers. | |
| `shazam` | Shazam | Heroic crimson `.app-bar` split by a blazing thunderbolt-gold rule and ivory ink. | |
| `she-hulk` | She-Hulk | Royal violet courtroom `.app-bar` with a gamma-green rule and bright light-mode panels. | |
| `silo` | Silo | Teal phosphor inside a steel CRT bezel, PACT-style numbered nav between pale-yellow double rules, pale-teal title plates, and a yellow-green fill reserved for "granted/selected". | |
| `skyrim` | Skyrim | Smoke-black menus in thin silver rules with knotwork corners; SkyUI tables whose selected row is a fading white band ending in an arrow tip. | |
| `spider-man` | Spider-Man | Scarlet-to-cobalt `.app-bar` with web-red accents and a high-contrast `data-variant="symbiote"` black suit mode. | |
| `steampunk` | Steampunk | Brass and stitched leather with riveted copper panels and needle-gauge readouts. | |
| `supergirl` | Supergirl | Bright sky-blue `.app-bar` with solar-gold trim, soft `8px` corners, and crimson active markers. | |
| `superman` | Superman | Cobalt `.app-bar` with a 3px solar-gold bottom rule and golden brand title. | |
| `teenage-engineering` | Teenage Engineering | Off-white aluminium keys around one dark display window; four encoder colours (blue, green, white, orange) drive the knobs, which are flat slotted cylinder caps, plus tab dots, slider thumbs and chart series. | |
| `teletext` | Teletext | The exact 8-colour broadcast palette, flat, on solid black — zero gradients or rounding. | ✓ |
| `thor` | Thor | Gold-ruled storm-steel `.app-bar` with lightning-blue `.app-status` telemetry. | |
| `tokie` | Tokie | Black pebble-grain leather with a saddle stitch inside every panel edge; brushed gold for rails, polished mirror gold only for what you press or focus. | |
| `tron` | Tron | Electric cyan line-grid on black with `clip-path`-cut angular corners. | |
| `vaporwave` | Vaporwave | Heading text is a magenta-to-cyan gradient clipped to the glyphs, not a solid fill. | |
| `vision` | Vision | Synthezoid teal panels paired with Mind Stone gold controls and crimson-to-teal `.app-bar`. | |
| `war-machine` | War Machine | Ballistic gunmetal armor plates with amber HUD controls and red active row markers. | |
| `wasp` | Wasp | Obsidian carbon chrome striped with bio-electric wasp-gold `.app-bar` rule and focus rings. | |
| `westworld` | Westworld | A tri-fold slate tablet shell (rounded panes split by dark folds) with a right-hand rail of segmented attribute sliders, and every value in condensed caps inside [brackets]. | |
| `weyland-yutani` | Weyland-Yutani | Bone-beige equipment-plate bars on warm black, amber phosphor readouts, and yellow/black hazard striping on danger states only. | |
| `win7-aero` | Windows 7 Aero | Real `backdrop-filter` blur — translucent glass, not Luna's opaque gloss. | |
| `winamp-classic` | WinAmp Classic | Tiny uppercase labels and llama-green LCD-style numeric readouts. | |
| `windows-live` | Windows Live | White Scenic-Ribbon apps on a pale-blue aurora, with Messenger's glossy green presence frames. | |
| `windows95` | Windows 95 | Bevels invert light-to-dark on `:active` — the "is this actually pressable" cue. | |
| `winter-soldier` | Winter Soldier | Brushed titanium primary buttons paired with a crimson red-star `.app-bar` rule. | |
| `winxp-luna` | Windows XP (Luna) | Glossy round-cornered blue chrome; green is reserved for primary/"go" actions only. | |
| `wmp11` | Windows Media Player 11 | Black glass with a cool blue glow — the last WMP skin before the Zune-era flattening. | |
| `wonder-woman` | Wonder Woman | Crimson-to-indigo `.app-bar` with gold title and Lasso-of-Truth gold focus rings. | |
| `x-men` | X-Men | Classic 90s blue-and-gold Xavier/Cerebro chrome plus 5 squad variants (`wolverine`, `cyclops`, `storm`, `phoenix`, `magneto`). | |
| `xbmc` | XBMC | A glowing blue underline marks selection — never a filled highlight block. | |
| `xbox` | Xbox | Lime-accented `.app-bar` rule (`#70bc1f`) and dark-glass `.modal-header` with `#b5e24d` titles. | |
| `xmb` | XMB (PS3/PSP) | Nothing is an opaque fill; every surface is a translucent tint over the wave gradient. | |
| `baize` | Baize | British billiard-table green woven felt with brushed brass accents, ivory ink, and `crimson` velvet variant. | |
| `departures` | Departures | Solari di Udine airport/rail split-flap board with hinged flap seams and `flipdot` transit variant. | |
| `haight` | Haight | 1967 Fillmore/Haight-Ashbury concert poster plum, sunset orange, `Shrikhand` headings, and `electric` variant. | |
| `incredibles` | Incredibles | 1960s mid-century modern spy-fi with `Jost` geometric type, hard graphic shadows, and `nomanisan`/`edna`/`frozone` variants. | |
| `ipod-classic` | iPod Classic | Glossy polycarbonate handheld with recessed monochrome LCD readouts, click-wheel pills, and `black`/`u2` variants. | |
| `oscilloscope` | Oscilloscope | Lab-bench CRT graticule with luminous P31 green trace and `amber` variant. | |
| `ray-gunn` | Ray Gunn | 1939 Streamline Moderne Technicolor Noir with deco speedlines, venetian-blind wash, and `worldsfair`/`venus` variants. | |
| `stereo-deck` | Stereo Deck | Brushed charcoal cassette deck with amber VU meters, DSEG7 readouts, and `silverline`/`mixtape`/`cd-player`/`vinyl` variants. | |
| `windows-media-center` | Windows Media Center | 10-foot sapphire silk living-room media center with specular glass tiles, emerald Green Button, and `xp-mce`/`vista` variants. | |

Verified this pass (`lcars`, `matrix`): checked against `trekcolors`
(Okuda LCARS reference palette) and the commonly-cited Matrix digital-rain
hex respectively. `lcars`'s `--accent` (`#ff9900`) and
`--lcars-lavender` (`#cc99cc`) matched the reference exactly;
`--lcars-sky` did not (an unsourced pastel periwinkle) and was
corrected — see `themes/lcars/theme.css` and its README for the full note,
including why the *exact* reference blue ("mariner", `#3366cc`) isn't used
outright (it fails the 4.5:1 button-text contrast floor).

## Palette variants and accent swatches — worked example

`imac-g3` demonstrates both optional mechanisms at once: its default is
Bondi Blue, `data-variant="blueberry"/"grape"/"tangerine"` swap the whole
shell to a different colorway, and `data-accent="1".."4"` on any theme
that defines swatches recolours just the accent. See its `README.md`.

`dist/themes.json` also carries `category` and `era` per theme (a small
fixed taxonomy — `os-shell`, `design-system`, `superhero`, `sci-fi`, `game-ui`,
`media-player`, `handheld-device`, `broadcast`, `finance-terminal`,
`toy-brand`, `app-shell` — plus the approximate real-world decade the
theme's source material is from, e.g. `"1990s"`, omitted when a theme has
no single clean era). This is curated in `themes/categories.json`, not derived from the CSS; `gallery.html`'s
category dropdown reads it to filter the grid.


## Downstream & Embedded App Guardrails

Rules distilled from full-screen/embedded ports (media players, mobile, TV, and kiosks) so themes hold up outside desktop browser pages:

1. **Full-bleed embedded app mode:** OS-shell themes must document how their chrome fills 100% of the viewport edge-to-edge without decorative desktop wallpaper margins or redundant outer window borders, keeping identity through control bevels, bars, typography, and surface tokens.
2. **Split-pane & TV overscan chrome continuity:** Full-width horizontal chrome bands (title bars, taskbars, racing stripes) must share one unified full-bleed coordinate system across split panes, applying safe-area/overscan padding only to interior contents — never stepping or breaking at pane seams. Decorative `x=0` edge-pinned rulers must inset inside safe-area margins or hide on TV/overscan tiers.
3. **Static non-variable fonts & wide-font budgets:** Document static (non-`fvar`) open-licensed substitutes alongside variable WOFF2 faces (`Selawik`, `W95FA`, `Antonio`, `Sofia Sans Condensed`, `M PLUS 1p`, `Noto Sans`). Flag wide display faces (`Michroma`, `Audiowide`, `Lexend Exa`) with mobile tracking/scale budgets and avoid placing them in dense queue rows or cramped `375px` toolbars.
4. **Variant, disabled & backdrop contrast:** Every non-default `data-variant` must pass WCAG AA (`>= 4.5:1`) for primary, muted, and selected-row secondary text (`scripts/check.py` enforces this automatically), and `>= 3.0:1` for disabled control labels. Themes with bright, high-contrast, or animated backdrops must declare a darkened translucent `--list-scrim` / `--meta-scrim` behind text-bearing lists.
5. **Compact-phone (`375×667`) toolbars, title-first lists & motion:** Single-row toolbars must never orphan a control onto row 2 at `375px`, and toggle labels must keep fixed width across states. List/queue rows use title-first hierarchy so multi-artist credits never hide the primary title; square media frames put `aspect-ratio: 1` on the outer bordered frame; list-end fades stay `<= 20px`; and animated/visualizer themes must stop all redraws when paused or under `prefers-reduced-motion: reduce`.
