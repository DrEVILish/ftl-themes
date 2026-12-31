# Windows Media Center

> Iconic 10-foot living-room media center: luminous sapphire silk backdrop, glossy translucent focus tiles, light Segoe-metric display headings, and the signature emerald-green start/play orb.

**Requires: L0** — tokens and components work on any page without adopting the app shell.

## What this theme is trying to achieve

Recreate the unmistakable living-room atmosphere of Windows Media Center across its three classic eras — Windows 7's deep sapphire silk, Windows XP Media Center Edition 2005's Royale Energy Blue, and Windows Vista's Aurora Glass — with generous 10-foot readability and glossy specular tile chrome.

## Core values

1. **Sapphire silk depth:** atmospheric deep cobalt backdrop with `--list-scrim` protecting list and metadata legibility.
2. **The Green Button:** luminous emerald (`#4ee05c`) reserved for primary GO/Play actions and live status indicators, while sky-cyan (`#5ec8ff`) marks focus and selection.
3. **10-foot typography:** vendored static `Selawik` (Light 300 / Regular 400 / Semibold 600, Segoe UI metric substitute) at `--density: 1.06`.

## Variants

| `data-variant` | Aesthetic | Key materials |
|---|---|---|
| *(none)* | **Windows 7 Media Center** | Deep sapphire silk (`#061838`/`#0d2754`), sky-cyan focus glow (`#5ec8ff`), emerald Green Button (`#4ee05c`). |
| `xp-mce` | **XP Media Center 2005** | Brighter Royale Energy Blue (`#0a2566`/`#12378a`), glossy Energy Blue headers, crisp silvery-blue borders. |
| `vista` | **Vista Aurora Glass** | Midnight aurora teal-indigo (`#061a26`/`#0c2b3d`) with luminous aqua-cyan (`#4ee8ff`) glass highlights. |

## Signature details

- Specular top-half glass sheen on `.panel` and `.btn` with luminous cyan `:focus` halos.
- Emerald-green `.btn-go` primary trigger honoring the WMC remote's Green Button.
- Full-bleed edge-to-edge living-room chrome (no desktop wallpaper margins or fake outer window borders).
