# Skyrim

> The Elder Scrolls V: Skyrim menus, carved Dovahzul dragon-claw runes, angular Nordic knotwork frames, SkyUI column tables, compass HUD ticks, and double-chevron attribute bars — with six lore sub-themes (`word-wall`, `sovngarde`, `dwemer`, `daedric`, `parchment`, `nightingale`).

**Requires: L1** — sets `--app-*` layout properties; recolors correctly at L0 (tokens only) but only reaches its intended layout once the app shell is adopted. See "Adoption" below.

## What this theme is trying to achieve

The in-game menus and architectural craft of *The Elder Scrolls V: Skyrim*
(Bethesda, 2011): **vanilla menu chrome** (chevron-pointed title bars with
compass HUD ticks, angular interlaced Nordic corner knots, double-chevron
Health / Magicka / Stamina bars, woven MCM diamond checkboxes, key-hint
footer strip), **carved Dovahzul dragon-claw runes** (tapered wedge strokes
and triangular talon punctures etched into dividers, modal headers, the left
rail, and XL Word Wall monolith gutters), and **SkyUI** column tables
(uppercase grey heads, right-aligned tabular figures, fading light selection
band ending in an arrow tip, rising active-tab caret).

Six `data-variant` sub-themes expand the palette and material vocabulary
across Skyrim's distinct cultures and UI modes:

- **Default (Nordic Iron & Runes):** Smoked warm black over cold mountain
  mist, weathered silver angular knotwork, carved stone Dovahzul runes,
  frost-steel level accent, and Health / Magicka / Stamina state fills.
- **`word-wall` (Word Wall / Thu'um):** Carved wet basalt monoliths where
  chiseled Dovahzul Words of Power ignite in icy cyan-teal fire (`#76e4f7`).
- **`sovngarde` (Sovngarde / Constellations):** The Skills Menu and Hall of
  Valor firmament — starry twilight indigo with emerald-teal and violet
  Aurora Borealis nebulae and starlight gold (`#f0cf7b`) knotwork.
- **`dwemer` (Dwemer Brass):** Markarth and Blackreach subterranean ruins —
  stepped geometric Art-Deco brass corner frets (`#dfb55c`), oiled bronze
  smoke, and Aetherium crystal cyan (`#6bdcf2`) gauges.
- **`daedric` (Daedric Ebony):** Blackened volcanic ebony veined with molten
  Oblivion crimson (`#ff6352`) and jagged barbed corner sigils.
- **`parchment` (Tome / Parchment Journal):** Light variant modeled on
  Skyrim's leather-bound lore books and journals — aged linen vellum
  (`#f3e9d2`), iron-gall sepia ink (`#231911`), rubricated crimson wax-seal
  accents (`#8c231c`), woodblock Nordic corners, `EB Garamond` body text,
  and `IM Fell English SC` small-caps headings.
- **`nightingale` (Nightingale / Thieves Guild):** Nocturnal's Twilight
  Sepulcher and Shadowmarks — midnight obsidian velvet, moonlit
  silver-amethyst (`#b9a6eb`) filigree, and shadow-jade markers.

Sources, palette samples, and a component-by-component mapping are in
`references/skyrim/RESEARCH.md`. No logo, dragon emblem, or game art is
reproduced.

## Core values

1. **Smoke, not glass and not solid.** Default panels are near-black warm
   smoke (`#161512`–`#24231f`, sampled from SkyUI lists) at 80–88% alpha so
   the mist or aurora behind reads through without glassmorphism blur. Only
   stacked modals/windows add an opaque base. `parchment` swaps smoke for
   aged vellum paper grain.
2. **Angular Nordic knotwork & Dovahzul runes.** Frames use thin rules with
   crisp 45° interlaced angular corner knots (zero circular loops) painted
   via a single 9-slice `border-image` — swapped to stepped Art-Deco frets on
   `dwemer`, jagged Oblivion sigils on `daedric`, woodblock ink corners on
   `parchment`, and Shadowmark chevrons on `nightingale`. Tapered claw-wedge
   Dovahzul runes appear in `hr` dividers, plain modal title flanks, the left
   rail, and XL monolith gutters.
3. **Condensed, quiet type (and tome serifs on `parchment`).** All dark
   variants use one condensed sans (`Sofia Sans Condensed`, fallback
   `Antonio`) with uppercase medium (500) headings, tiny uppercase table
   heads, and sentence-case body text. `parchment` switches to `EB Garamond`
   + `IM Fell English SC` for book-like reading.
4. **Selection is light, not opaque colour blocks.** Selected rows, list
   items, nav-rail items, and grouped choices use a fading highlight band
   (`--sky-select`) that builds toward the trailing arrow tip in tables. A
   lone primary button is the chevron-capped lit plate.
5. **Colour belongs to game state and variant material.** Health crimson,
   Magicka cobalt, Stamina emerald, and Legendary gold stay anchored to
   bars, series, and state diamonds; each variant tints its own chrome
   tokens cleanly via CSS masks and material-matched corner SVGs.
6. **Chevrons, diamonds, and claw wedges are the ornament vocabulary.**
   Title bars and attribute bars end in double-beveled chevron points; active
   tabs wear notched `◁ ▷` arrowheads plus SkyUI's rising bottom caret;
   MCM checkboxes are rotated diamonds that weave into a Nordic lattice when
   checked; panel section rules start with an inline Nordic knot and run as a
   double rule to an open diamond.

## Signature details

- **Compass-ticked chevron `.app-bar`:** Inset chevron-capped iron bar with
  double-beveled top/bottom rules, interlaced double-diamond Nordic knots in
  each point, and fine Skyrim HUD compass tick marks along the bottom lip.
- **Angular 9-slice corner frames:** Crisp 45° interlaced Nordic triquetra
  knots (rebuilt without circles to match `panel-tabs-journal.webp` and
  `table-infoCard.webp`), plus culture-specific corner frames for `dwemer`,
  `daedric`, `parchment`, and `nightingale`.
- **Carved Dovahzul rune dividers & monoliths:** `hr` renders a centered
  three-glyph tapered dragon-claw rune triad flanked by double rules; plain
  `.modal-header` titles wear compact claw-rune flanks; `.app-rail` and XL
  gutters carry subtle vertical Word Wall rune columns etched into stone.
- **MCM section headers (`.panel-header::after`):** Inline interlaced Nordic
  knot immediately after the title, followed by a double horizontal rule
  ending in an open diamond (`form-switch-sectionHeader.webp`), tinted via
  CSS mask so every variant inherits its exact metal or ink color.
- **MCM woven diamond checkboxes (`.checkbox`):** Hollow rotated diamond off;
  interlaced 45° Nordic lattice weave with bright core diamond on.
- **Double-chevron attribute bars (`.progress`, `.meter`, `.hud-bar`):** Diamond-capped
  bars with double-beveled inner grooves and top-third specular highlights;
  `.hud-bar-health` (Health crimson), `.hud-bar-mana` (Magicka cobalt/accent-2),
  and `.hud-bar-stamina` (Stamina emerald) match the in-game bars.
- **Tabs & tables:** `◁ ACTIVE ▷` notched arrowheads plus SkyUI's rising
  bottom caret on horizontal tabs; fading light selected-row band ending in
  an arrow tip in `.table`.
- **Dragon encounter & Word Wall `[data-alert]` overlays:** Yellow
  (*"You hear a roar in the distance"*), Red (*"A dragon approaches"*), and
  Blue (*"Word of Power Learned"*).
- **Easter egg** (`data-easter-eggs`, `assets/js/eggs.js`): the tenth failed
  form check earns the guard's line about an arrow in the knee.

## Typography

Dark variants name `"Futura PT Cond"`, `"Futura Condensed"`, and
`"Futura Std Condensed"` first, followed by vendored **Sofia Sans Condensed**
(Lettersoup, SIL OFL 1.1, `assets/fonts/SofiaSansCondensed.woff2`) and
**Antonio** (`Antonio-Regular.woff2`, `Antonio-Bold.woff2`). The light
`parchment` variant switches `--font` to **EB Garamond**
(`EBGaramond-Variable.woff2`) and `--font-display` to **IM Fell English SC**
(`IMFellEnglishSC-Regular.woff2`), both already vendored in `assets/fonts/`
and only fetched by browsers when `data-variant="parchment"` is active.

## Contrast honesty

All pairs across the default palette and all six `data-variant` sub-themes
meet or exceed WCAG AA (4.5:1) and AAA (7.0:1) on body text, with zero
exemptions claimed.

| Variant | `--text` / `--surface` | `--muted` / `--surface` | `--on-accent` / `--accent` |
|---|---|---|---|
| Default (`skyrim`) | `#ecebe6` / `#161512` (15.3:1) | `#a9a9a5` / `#161512` (7.7:1) | `#111110` / `#aec0d5` (10.2:1) |
| `word-wall` | `#e8f3f8` / `#0f151b` (16.3:1) | `#98b1bf` / `#0f151b` (8.2:1) | `#071217` / `#76e4f7` (12.8:1) |
| `sovngarde` | `#f2f0e6` / `#101829` (15.5:1) | `#a7b4cc` / `#101829` (8.5:1) | `#12100a` / `#f0cf7b` (12.6:1) |
| `dwemer` | `#f2e7cf` / `#1b160e` (14.6:1) | `#c0b090` / `#1b160e` (8.4:1) | `#171106` / `#dfb55c` (9.7:1) |
| `daedric` | `#f2e9e6` / `#140d0f` (16.1:1) | `#bc9ea2` / `#140d0f` (7.8:1) | `#140706` / `#ff6352` (6.7:1) |
| `parchment` (light) | `#231911` / `#f3e9d2` (14.3:1) | `#594737` / `#f3e9d2` (7.3:1) | `#faf3e6` / `#8c231c` (8.0:1) |
| `nightingale` | `#ebe9f5` / `#12111d` (15.6:1) | `#a8a3c2` / `#12111d` (7.7:1) | `#100d1a` / `#b9a6eb` (8.9:1) |

## Icons

`themes/skyrim/icons.svg` redraws all 178 core icons as rune-cut faceted
glyphs (`currentColor`, 1.6 stroke, butt caps, miter joins, hexagon facets,
solid diamond dots), automatically adopting every variant's ink and metallic
accent without duplication.

## Adoption

This theme sets `--app-*` layout properties (manifest `shellAware: true`).
Link `dist/skyrim.css` with `data-theme="skyrim"` (and optionally
`data-variant="word-wall|sovngarde|dwemer|daedric|parchment|nightingale"`) on
`<html>` and adopt the `.app` shell for the full menu layout at **L1**.
