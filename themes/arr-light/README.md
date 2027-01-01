# *arr Light (`arr-light`)

**Requires: L1** (extends [`arr-dark`](../arr-dark/README.md) via `* Extends: arr-dark`, sharing identical 60px header, 210px sidebar rail, 60px toolbar, form, modal, table, and `.color-impaired` rules while switching to the Servarr light workspace and tinted chrome).

## What this theme is trying to achieve

Reproduce the light interface of **Radarr**, **Sonarr**, and **Lidarr** (`Styles/Themes/light.js`): cool `#f5f7fa` page canvas, pure `#ffffff` cards and modals with subtle `#e1e1e1` ambient shadows, dark `#515253` ink, classic Bootstrap-3 light alerts, and dark/tinted header + sidebar + toolbar chrome across all 14 colour-wheel variants.

## Core values

1. **Bright workspace framed by grounded chrome.** Like the original Servarr Light themes, the content canvas is cool off-white (`#f5f7fa`) with white (`#ffffff`) cards and inputs, framed by a solid header, dark-slate sidebar rail, and matching toolbar so library posters and status badges remain the focus.
2. **Symmetric `data-variant` switching with `arr-dark`.** Uses the exact same 14 colour-wheel `data-variant` IDs (`amber`, `cyan`, `green`, `red`, `vermilion`, `orange`, `yellow`, `chartreuse`, `teal`, `blue`, `indigo`, `purple`, `magenta`, `pink`) so an app's `Auto / Light / Dark` switcher swaps only `arr-dark` ↔ `arr-light` without resetting the user's colour choice.
3. **Classic Bootstrap-3 alert tints.** Exact `#f2dede` / `#d9edf7` / `#dff0d8` / `#fcf8e3` alert panels with `#a94442` / `#31708f` / `#3c763d` / `#8a6d3b` borders and ink.
4. **Canonical Radarr, Sonarr, and Lidarr light chrome.** `amber` preserves Radarr's dark charcoal `#464b51` header / `#595959` sidebar / `#707070` toolbar verbatim (`yellow` reuses the same charcoal chrome so bright `#f5d300` reads cleanly); `cyan` matches Sonarr's blue-slate `#3a3f51` sidebar / `#4f566f` toolbar; `green` matches Lidarr's `#353535` sidebar / `#1d563d` toolbar and `#0b8750` CTA/slider.

## Signature details

- Cool `#f5f7fa` canvas with flat white `#ffffff` cards lifted by `0 0 10px 1px #e1e1e1` ambient shadows and `3px` corners.
- Per-variant tinted header, dark-slate sidebar rail (`3px` active left stripe in `--arr-accent`), and matching secondary toolbar (`--arr-toolbar-bg`).
- `#e4eaec` calendar grid with `#c5c5c5` today highlight and `#cecece` dividers (`--arr-calendar-*`).
- Blue-grey `#9ea4b9` scrollbars darkening to `#656d8c` on hover.

## Palette variants (`data-variant`)

| `data-variant` | Header (`--arr-header-bg`) | Sidebar / Active | Toolbar (`--arr-toolbar-bg`) | `--arr-accent` (rail/toolbar) | `--accent` (light-surface AA) |
|---|---|---|---|---|---|
| `amber` *(default, Radarr)* | `#464b51` | `#595959` / `#333333` | `#707070` | `#ffc230` | `#9e6b00` |
| `cyan` *(Sonarr)* | `#1c7d9b` | `#3a3f51` / `#252833` | `#4f566f` | `#35c5f4` | `#007c9e` |
| `green` *(Lidarr)* | `#008247` | `#353535` / `#252525` | `#1d563d` | `#00a65b` | `#008247` |
| `red` | `#b52626` | `#423436` / `#2c2224` | `#5c3f43` | `#ef5350` | `#c62828` |
| `vermilion` | `#b8360e` | `#453632` / `#2e2320` | `#61453e` | `#ff5722` | `#bf360c` |
| `orange` | `#a64d00` | `#473b30` / `#2f271f` | `#634e3b` | `#ff902b` | `#b05200` |
| `yellow` | `#464b51` | `#595959` / `#333333` | `#707070` | `#f5d300` | `#8a7200` |
| `chartreuse` | `#48751e` | `#384232` / `#242b20` | `#4d5c44` | `#9ccc65` | `#4b7a1f` |
| `teal` | `#007a6a` | `#2e4240` / `#1e2c2b` | `#3d5956` | `#00bfa5` | `#007d6c` |
| `blue` | `#266ec7` | `#343e52` / `#222938` | `#475570` | `#5d9cec` | `#266ec7` |
| `indigo` | `#42509c` | `#373a52` / `#242638` | `#4b5070` | `#7986cb` | `#4554a4` |
| `purple` | `#6a3ab0` | `#3f3652` / `#292338` | `#574a70` | `#a678f2` | `#6e3db8` |
| `magenta` | `#941cad` | `#47344d` / `#2f2233` | `#614469` | `#e056fd` | `#9c1eb8` |
| `pink` | `#b0236a` | `#4a3441` / `#31222b` | `#664558` | `#ff69b4` | `#b8256f` |

## Contrast honesty

- **Bright accents on white surfaces:** Upstream *arr light themes reuse luminous brand accents (`#ffc230`, `#35c5f4`, `#00a65b`, `#5d9cec`) designed for dark sidebars directly on `#ffffff` cards, where they fall below `4.5:1`. Here `--arr-accent` preserves the exact bright brand hex for dark sidebar borders and decorative accents, `--arr-rail-accent-fg` and `--arr-toolbar-hover-fg` provide AA-verified light tints on dark sidebars and toolbars (`>= 4.64:1`), and `--accent`, `--accent-text`, and `--link` are deepened per variant so buttons (`>= 4.61:1` with `#ffffff`), badges (`>= 5.25:1`), links (`>= 5.21:1` even on `#e9e9e9` popovers), and focus borders (`>= 4.6:1`) all pass WCAG AA.
- **Sonarr & Lidarr light header bars:** Upstream `#2193b5` (`3.56:1` with `#ffffff`) and `#00a65b` (`3.18:1` with `#ffffff`) fall short of AA for white header navigation text. `--arr-header-bg` deepens them slightly to `#1c7d9b` (`4.71:1`) and `#008247` (`4.90:1`) while keeping the exact upstream `#2193b5` in `--arr-accent-deep` and `#00a65b` in `--arr-accent`.
- **Muted text & light-mode toolbar labels:** `--muted` is `#606366` (`6.00:1` on `#ffffff`, `5.35:1` on `#f1f1f1`) rather than upstream `#909293` (`3.13:1`), and `--arr-toolbar-label-fg` is lightened (`#c8d0de` / `#ffffff`) so toolbar icons and captions remain readable on every tinted toolbar.
