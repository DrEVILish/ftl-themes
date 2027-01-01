# *arr Dark (`arr-dark`)

**Requires: L1** (built around the 60px header bar, 210px sidebar rail, and status/toolbar rhythm of the Servarr web applications; works cleanly at L0 when an app renders only panels, tables, modals, and forms).

**Sibling theme:** [`arr-light`](../arr-light/README.md) (`* Extends: arr-dark`, `scheme: "light"`). Apps implementing *arr's `Auto / Light / Dark` setting swap `dist/arr-dark.css` ↔ `dist/arr-light.css` and `data-theme="arr-dark"` ↔ `data-theme="arr-light"` while keeping the exact same `data-variant` colour-wheel value.

## What this theme is trying to achieve

Reproduce the dark interface of the Servarr media-management family — **Radarr**, **Sonarr**, and **Lidarr** — from their upstream `Styles/Themes/dark.js` and `Styles/Variables/dimensions.js` sources, while extending the single-accent design to a full 14-stop primary / secondary / tertiary colour wheel plus pink.

## Core values

1. **Neutral charcoal hierarchy, never pure black.** Canvas `#202020`, header/sidebar/modal `#2a2a2a`, toolbar `#262626`, elevated cards `#333333` with soft `0 0 10px 1px #111` ambient drop shadow.
2. **Colour carries status first, brand second.** Shared semantic hues remain stable across every colour-wheel variant — primary CTA `#5d9cec` (`#0b8750` on Lidarr `green`), success `#00853d`, danger `#f05050`, warning `#ffa500`, queue `#7a43b6`, torrent `#00853d`, usenet `#17b1d9` — while the active variant tints the 3px sidebar indicator, hover/selected toolbar controls, tabs, focus cues, and primary accents.
3. **Exact Servarr geometry.** `60px` header, `210px` sidebar rail, `60px` toolbar, `20px` desktop / `10px` mobile page padding, `30px` modal body padding, `35px` input height, `20px` checkboxes, and `2px / 3px / 4px / 5px / 6px` radii.
4. **Roboto & monospace clarity.** Vendored SIL OFL `Roboto` (400/500) and `Roboto Mono` (400), with `"Ubuntu Mono"` first in `--font-mono` so apps that vendor `Roboto-Light` (300) or `Ubuntu Mono` alongside `ftl-themes` pick them up automatically.
5. **Accessible colour-blind patterns.** `.color-impaired` triggers *arr's 90° vertical danger stripes and 45° diagonal warning stripes on progress bars and badges.

## Signature details

- `3px` left-edge variant accent stripe on active sidebar items (`.app-rail .nav-item.is-active` / `.nav-rail .nav-item.is-active`) over `#333333` active row fill.
- Flat borderless `#333333` cards lifted solely by `0 0 10px 1px #111111` shadows and `3px` corners.
- Crisp `#dde6e9` 1px input borders that glow `#66afe9` (`rgba(102, 175, 233, 0.6)`) on keyboard focus without dropping the focus outline.
- Bootstrap-3 translucent dark alert tints (`rgba(255,0,0,0.1)` etc.) framed by `#a94442`, `#31708f`, `#3c763d`, and `#8a6d3b` borders.
- 5px / 15px / 20px progress bars (`.progress.is-sm`, `.progress`, `.progress.is-lg`) with `.color-impaired` stripe support.

## Palette variants (`data-variant`)

| `data-variant` | Wheel class | `--accent` | `--accent-2` | Notes |
|---|---|---|---|---|
| `amber` *(default)* | Tertiary (Yellow-Orange) | `#ffc230` | `#2193b5` | Exact canonical **Radarr** (`radarrYellow`) |
| `cyan` | Tertiary (Blue-Green) | `#35c5f4` | `#2193b5` | Exact canonical **Sonarr** (`sonarrBlue`) |
| `green` | Secondary | `#00a65b` | `#0b8750` | Exact canonical **Lidarr** (`lidarrGreen`; sets CTA/slider to `#0b8750`) |
| `red` | Primary | `#ef5350` | `#c62828` | Standard Red |
| `vermilion` | Tertiary (Red-Orange) | `#ff5722` | `#d84315` | Red-Orange |
| `orange` | Secondary | `#ff902b` | `#e65100` | Standard Orange |
| `yellow` | Primary | `#f5d300` | `#c7a500` | Standard Yellow |
| `chartreuse` | Tertiary (Yellow-Green) | `#9ccc65` | `#689f38` | Yellow-Green |
| `teal` | Tertiary (Blue-Green) | `#00bfa5` | `#00897b` | Blue-Green / Teal |
| `blue` | Primary | `#5d9cec` | `#2b73c9` | Classic Primary Blue |
| `indigo` | Tertiary (Blue-Violet) | `#7986cb` | `#3949ab` | Blue-Violet / Indigo |
| `purple` | Secondary | `#a678f2` | `#7a43b6` | Purple / Violet |
| `magenta` | Tertiary (Red-Violet) | `#e056fd` | `#ad1457` | Red-Violet / Magenta |
| `pink` | Standard Accent | `#ff69b4` | `#c2185b` | Pink |

## Semantic `--arr-*` token layer

Downstream *arr apps can bind directly to `--arr-header-bg`, `--arr-sidebar-bg`, `--arr-sidebar-active-bg`, `--arr-sidebar-active-border`, `--arr-rail-accent-fg`, `--arr-toolbar-bg`, `--arr-toolbar-menu-bg`, `--arr-toolbar-menu-hover-bg`, `--arr-toolbar-hover-fg`, `--arr-primary`, `--arr-slider-accent`, `--arr-queue`, `--arr-torrent`, `--arr-usenet`, `--arr-selected`, `--arr-donate`, `--arr-advanced-fg`, `--arr-calendar-bg`, `--arr-calendar-today-bg`, `--arr-poster-pill-bg`, and `--arr-impaired-{danger,warning,neutral}`.

## Contrast honesty

- **Muted text:** Upstream `helpTextColor` (`#909293`) measures `4.04:1` on `#333333` cards. `--muted` is lifted to `#a0a3a5` (`4.98:1` on `#333333`, `5.66:1` on `#2a2a2a`) so every form label and caption meets WCAG AA `4.5:1`. The verbatim upstream value remains available in `--arr-help-text`.
- **Filled button ink & status text:** All 14 `--accent` fills and `--danger` (`#f05050`) pair with `#111111` ink (`>= 5.37:1`; `--danger` hover `#ee3d3d` is `4.83:1`), while `--success` (`#00853d`) pairs with `#ffffff` (`4.75:1`). Each variant defines a brighter `--accent-text` alongside `--danger-text` (`#ffa3a3`), `--success-text` (`#56e07a`), and `--warning-text` (`#ffc247`) so tinted `.badge-*`, selected rows, and `.app-status` all clear `>= 4.5:1`.
