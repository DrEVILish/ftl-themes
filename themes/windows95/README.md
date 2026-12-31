# Windows 95

> Beveled 3D gray — classic system dialog chrome on teal.

**Requires: L1** — sets `--app-*` layout properties; recolors correctly at L0 (tokens only) but only reaches its intended layout once the app shell is adopted. See "Adoption" below.

**Family:** Windows desktop, root theme.

## What this theme is trying to achieve

The **Windows 95/98 desktop**: a teal backdrop, battleship-grey controls,
and the 3D bevel language that made every control look physically pressable
on a 256-colour display. The target is a system dialog, not a nostalgia
poster.

## Core values

1. **The bevel is the entire system.** Light on the top-left, dark on the
   bottom-right, inverted while pressed. Every raised thing uses it; every
   sunken thing (inputs, the content well) uses it reversed. Get this wrong
   and nothing else matters.
2. **Zero radius, everywhere.** `--radius: 0`. There were no rounded
   corners.
3. **A strictly limited palette.** Grey `#c0c0c0`, navy `#000080`, teal
   `#008080`, plus the 16-colour VGA set. No intermediate tints.
4. **Text is black on grey.** Push buttons are all the grey face, the
   default one marked by a black frame and bold label; white on navy is for
   title bars and selection only — never the page background as a
   foreground, which is what `--on-*` exists to prevent here.
5. **Focus is a dotted rectangle.** Marching-ants, not a glow. Era-accurate
   *and* accessible.

## Signature details

- Modal headers take the solid navy `#000080` title bar with white bold text (measured flat on `dialog-font.png`; the navy→blue gradient is Windows 98).
- The shell is one window: a grey frame (`#c0c0c0` then `#ffffff` top and
  left, `#000000` then `#808080` bottom and right, measured on
  `dialog-font.png`) holds the caption, the content well and the status
  bar with 2px of face between them and no desktop showing through. The
  well is *sunken* (`#808080 #ffffff #ffffff #808080` plus an inner black
  line); the status strip is *raised*.
- Tables are Explorer's details view: raised push-button column headers
  (regular weight) over a white well with light horizontal rules only,
  no vertical body grid; selection is navy.
- `.btn-clear` / `.btn-icon.is-clear` are 95's flat toolbar buttons: no
  edge at rest, a thin raised edge on hover, sunken onto the 50% dither
  when pressed. Never a tinted wash.
- The FAB is a square 2rem push button with the ordinary bevel, and
  `.has-badge` counts are square `#800000` plates in a 1px black frame.
- Invalid fields stay white: the `#800000` ring and message carry the
  error, as error cells keep only their marker.
- Title bars sit 2px round 24px caption buttons with a mouse (about 28px,
  against 95's 18px; the buttons keep the `--tap-min` target).
- Checkboxes and radios are 95's sunken white wells (`#808080`/`#000000`
  over `#c0c0c0`/`#ffffff`) with a black pixel tick or dot, not the
  browser's accent-coloured control.
- Sliders are the 95 trackbar: a 4px sunken groove painted on the content
  box inside core's `--tap-min` hit area, and an 11x21 raised grey pointer.
- Filter chips, `.toggle-btn` and `.segmented` items are toolbar push
  buttons: raised, and pressed (sunken, white/grey 50% dither) while on.
  A pressed danger toggle (`.toggle-btn.is-danger`) sinks onto the same
  dither with a `#800000` label, never a maroon slab.
  Switches, which 95 never had, are a sunken white well holding a raised
  grey block; the well fills navy when on.
- No blended state tints: the bulk-selection bar is the plain face in a
  raised frame, dirty/saved/error cells keep only their marker bar, tick or
  ring, and chart and sparkline areas carry no alpha wash.
- Dialog scale: with a mouse the root is 13px (81.25%), panels pad 8px, and
  dialog footer buttons are at least 75px wide, as OK/Cancel were.
- Every push button is grey (`dialog-font.png`, `dialog-run.jpg`): the
  default (`.btn-primary`) adds a 1px black frame and bold label; danger
  and success are grey buttons with `#800000` / `#004d00` labels; disabled
  text is embossed `#808080` over a 1px white offset, not an opacity wash.
- Alerts and toasts keep the grey bevel and carry a 16px message-box glyph
  per state: white **i** (info), green tick (success), yellow **!**
  triangle (warning), red **X** (danger).
- Scrollbars (Chromium/WebKit) are 16px: raised square thumb and arrow
  buttons on the 50% white dither track. Firefox keeps its native bar.
  Every dither (scrollbar track, pressed toggles, active task) is one
  2x2 PNG token, `--w95-dither`, not a gradient re-rasterised on scroll.
- `.select` is the 95 combo box: a raised 16px grey drop button with a
  7x4 arrow, flush inside the sunken field's right edge.
- Separators (`hr`, `.divider`, accordion rows) are etched: `#808080`
  over `#ffffff`.
- `.list` is a white sunken well with no row rules, as Explorer's file
  list; selection is navy.
- Carousel dots and arrows, and the Display Properties monitor, are
  square; the arrows are raised push buttons.
- **Easter egg** (`data-easter-eggs`, `assets/js/eggs.js`): start a textarea with "Dear" and the Office assistant offers to help with the letter.

## Icons

`themes/windows95/icons.svg` redraws the whole core set (178/178, 182
`<symbol>`s) in the chunky, low-detail pixel-art style of the real 95
icon set. Style rules:

- 24×24 grid, outline only (no fills), stroke from the theme's heavy
  `--icon-stroke-width: 2.6`, so details stay at least ~3.5 units apart.
- Hard corners everywhere: `stroke-linecap: square` and
  `stroke-linejoin: miter` on every shape (per element, or on a wrapping
  `<g>` in the last batch), overriding the generic sprite's rounded
  default.
- Straight segments only. Circles become octagons (vertices at 22.5° +
  k·45°), ellipses become six-sided lozenges, curves (moon, clouds,
  rainbow, coins) become polylines through octagon vertices. The settings
  glyph is a plus of tabs around a square, not a gear: the same low-res
  simplification the real set used at 16×16/32×32.
- `currentColor` only, so icons follow text colour and every state —
  except the shell icons (`icon-device-desktop`, `icon-folder`,
  `icon-trash`, `icon-globe`, `icon-file-text`, `icon-network`,
  `icon-hard-drive`, `icon-disc`, `icon-print`, `icon-save`), which are
  95's colour icons in the 16-colour VGA palette (yellow folder,
  teal-screened computer, wire bin, blue/green globe, grey drive with a
  green lamp, silver CD, grey printer, navy floppy) with a 1px black
  outline and no stroke-width token.
- Shared geometry: from "Round 2" on, the shapes are the same as
  `winamp-classic`, `winxp-luna` and `wmp11`; only the rendering differs.
  The last 47 ids ("Round 3", core-set top-up) were drawn by a small
  generator that reproduces the Round 2 renderers exactly.
  `icon-player-play` copies this theme's `icon-play`.

## Layout

The app shell becomes a **desktop window**: the teal backdrop shows in a
0.25rem margin round one grey window frame, which holds a 1.6rem solid navy
title bar, the sunken content well and the raised status bar. Switching to this theme visibly boxes
the app up.

## Known compromise

MS Sans Serif is a bitmap font browsers do not render, so the stack
starts with "Microsoft Sans Serif" (its TrueType cut, on every Windows),
then Arial and its metric clones (Liberation Sans, Arimo), then Tahoma.
Microsoft Sans Serif shares Arial's metrics, so off Windows Liberation
Sans renders; Tahoma comes last because it is a wider 98/2000 face and is
often aliased to DejaVu Sans on Linux. With a mouse, W95FA (an OFL
outline cut of the 95 bitmap face, `assets/fonts/W95FA.woff2`, see
`assets/fonts/NOTICE.md`) sits right after the two MS faces, with
`size-adjust` putting its pixels on whole screen pixels at the 13px root;
it ships one weight, so bold captions are synthesised (as 95's own bold
was a double strike). Touch keeps the Arial-metric stack, where the pixel
face would be scaled past 1:1. Browsers still antialias the outline, so
it is pixel-shaped, not bitmap-sharp.

## Tell-tales of an inauthentic result

- Uniform 1px borders instead of two-tone bevels → flat-design cosplay.
- Any rounded corner or drop shadow.
- Buttons that don't invert their bevel on `:active`.
- Anti-aliased, modern-weight type in the title bar.

## Don'ts

- **No radius.** `--radius: 0`, `--badge-radius: 0`, `--progress-radius: 0`. Not "just 2px".
- **No drop shadow, no blur, no glow.** Depth is the two-tone bevel only.
- **No tints or in-between greys.** Stay on `#c0c0c0` / `#808080` / white / black plus navy and teal. `#dfdfdf` (98's "3D light") survives only in the taskbar and Start menu bevels, where no 95 capture has been measured yet; striped rows are white like an unstriped 95 list, and readonly and mirror fields, setting rows, skeletons, sliders and switches use the `#c0c0c0` face, and an answered Q&A row is the face with a 4px `#008000` bar.
- **No flat 1px border in place of the bevel**, and no bevel that fails to invert on `:active`. The bevel is two 1px lines per side (a 1px border plus a 1px inset shadow), not a 2px border: raised is `#ffffff` then face on the top-left and `#808080` then `#000000` on the bottom-right; sunken is `#808080` then `#000000`, and `#c0c0c0` then `#ffffff`. Measured on `references/windows95/dialog-font.png`; see its `RESEARCH.md`.
- **No transitions or fades.** Windows 95 repainted instantly.
- **No modern-weight, anti-aliased title-bar type**, and no Segoe UI in place of Tahoma/MS Sans Serif when a system copy is available.

## Typography

`--font` is `"Microsoft Sans Serif", "MS Sans Serif", Arial, "Liberation Sans", Arimo, Tahoma, sans-serif` on touch and adds `"W95FA"` (vendored, OFL) after the two MS faces with a fine pointer; `--font-mono` is `"Courier New", Consolas, monospace`. Arial sits before the generic so a machine without either 95 face gets a narrow neutral sans, not a wide humanist default. With a fine pointer the root is 81.25% (13px), close to 95's 8pt system font, and table headers, badges and field hints stop at 11px (8pt); touch keeps the browser size. The authentic face (MS Sans Serif, a bitmap font) is not a web font, so on Windows Microsoft Sans Serif renders, a close relative rather than the real thing. No capture in `references/windows95/` was measured for face; the claim rests on RESEARCH-level knowledge. The vendored W95FA stands in for it off Windows.

## Contrast honesty

- **`--bg` teal is lifted from the reference.** `references/windows95/RESEARCH.md` records the desktop as `#008080`. Shipped is `#008282` (2/255 more green and blue). Black text on `#008080` is 4.40:1; on `#008282` it is 4.52:1, just over the 4.5:1 floor. The desktop never carried body text on the real system, so the shift is invisible in practice, but it is a deviation.
- **AAA is not met on the teal pair, on purpose.** `--text` on `--bg` is ~4.5:1, below the 7:1 AAA target. Every readable surface in the real OS was the grey dialog (`--surface` `#c0c0c0`, black text 11.54:1), so the teal pair is decorative by construction. Brightening the teal further would be the inauthentic fix.
- Navy `#000080` under white is 16.01:1; navy on the teal desktop is 3.44:1 (chrome only, no text).
- `--muted` `#3a3a3a` is 6.2:1 on grey and 4.9:1 on the planner/notification tints, but fails on teal: text straight on the desktop (marketing hero, untinted bands) takes black for muted, link and trend text.
- **Inactive caption is `#757575`, not 95's `#808080`.** 95 drew inactive title bars `#808080` with `#c0c0c0` text (2.0:1). Shipped is white on `#757575` (4.6:1); white on `#808080` would be 3.95:1, under the floor for 13px bold.
- **Disabled push-button text** is the authentic embossed `#808080` on `#c0c0c0` (about 2:1). WCAG exempts disabled controls; the state is also exposed by `disabled`/`aria-disabled`.
- `--success` `#008000` and `--warning` `#808000` are lamp/fill colours only; text uses `--success-text` `#004d00` and `--warning-text` `#4d4d00`.

## Reference status

`references/windows95/` has 9 captures plus `RESEARCH.md`: desktop/Notepad, My Computer/Paint/WordPad/Calc windows, a German Explorer/Media Player shot, a DLL icon grid, an icon/cursor sheet, FreeCell (`freecell_windows_95.avif`), a Start-menu shot (`htg_windows_95.avif`), the Internet icon close-up (`win95_the_internet_icon.avif`) and the splash screen (`windows_95_splash_screen.avif`) — per the audit in `RESEARCH.md`. They back the grey/navy/teal palette, the two-tone bevel and the dotted focus rectangle. `RESEARCH.md` notes the hexes as `#c0c0c0`, `#000080`, `#008080`.

## Adoption

This theme sets `--app-*` layout properties (manifest `shellAware:
true`). At **L0** (link the CSS, no shell markup) it renders correctly
recolored, but as the shell's *default* arrangement — not its intended
layout. Adopt the `.app`/`-bar`/`-rail`/`-main`/`-status` shell
(CONTRACT.md "The app shell" / "Adoption levels") to get this theme's real
layout at **L1**.

## Window chrome and the newer components (2026-09 pass)

- **Title bar:** navy with a bold white caption and the three bevelled
  caption buttons (minimize and maximize together, close set apart), one
  inline SVG. The bar's nav is the **menu bar**: its own full-width
  `#c0c0c0` strip under the caption (Notepad on `Windows-95-desktop.png`),
  black text, the open or current item navy with white text. Every control
  left on the caption (icon buttons, the account tile) is a grey raised
  push button.
- **Panels are child windows:** every `.panel-header` is a navy caption
  bar (with light tints for muted and state text on it). Icon buttons on it
  are grey raised push buttons with black glyphs.
- **Tabs** are raised 95 tabs with the corners cut one pixel on the
  diagonal and a 1px edge (`#ffffff`, then `#000000`/`#808080` on the
  right); the selected one (`.is-active`, a checked radio inside, or
  `aria-selected`) stands 2px taller, overlaps its neighbours and
  covers the sheet's top line. The dotted focus box sits inside the tab.
  A `.tabset`'s `.tab-panel` is the property sheet: a raised frame
  (white left, `#808080` + black right and bottom) padded 8px, which the
  tab row's white top line closes (tablet and up; phones keep the width).
- **Wells:** the `.log` console and an inbox reading pane's message body
  are sunken white edit wells; setting rows (`.field-row`) are etched
  group frames; an input-group addon is a plain static label on the face.
  Your own chat messages are the grey read-only well, others' white.
- **Progress** is the segmented navy block bar in a sunken well.
- **Status bar** items sit in sunken fields.
- **Mixing console:** sunken bay, raised strips, keys that sink and light
  when on, a sunken trackbar groove with a raised grey thumb, and sunken
  white scribble and EQ fields.
- Icon buttons are square bevels, not circles.
- **Ghost buttons** are the flat toolbar button: no edge at rest, a thin
  raised edge on hover, sunken while pressed.
- **Labels** (`.label`, legends) are black like 95's "Font:" labels;
  `--muted` stays for hints and metadata. Stat labels are sentence case
  at normal tracking.
- **Avatars and logo tiles** are sunken white wells.
- **Headings** stay at dialog size (13-14px bold) in the app; the marketing
  hero is the Welcome screen, so its h1 is 2rem and band h2/h3 1.4/1.05rem.

## v5 layout

- **Tiers.** Desktop (901–1800px) is the v4 window unchanged. Tablet
  (481–900px) keeps the navy title bar; the bar wraps to two lines (brand
  and actions, then the scrolling nav) and the three caption buttons pin
  to the first line's right end instead of floating over both. Mobile
  (≤480px) drops the decorative caption buttons; the brand (whole), the
  bell and the account share the caption line, the theme select and search
  take the line under it, and the grey menu strip comes last. No rail on
  any tier.
- **Nesting.** Only the outermost surface is a window with a navy caption.
  A panel inside a panel, card, dialog or drawer becomes a group box: an
  etched `#808080`/`#ffffff` frame with its plain caption on the face,
  breaking the top line (`dialog-font.png`, Effects/Sample). Controls in a caption
  bar (search field, select) keep the dialog's own colours, and
  `.btn-min`/`.btn-max`/`.btn-close` anywhere in a title bar (also inside
  a wrapper) are grey bevelled squares with black glyphs (min and max touch, close 2px apart).
- **XL gutter art.** The teal desktop carries on beside the window, with a
  column of desktop icons (My Computer, a folder, the Recycle Bin) at the
  left and Network Neighborhood at the right, drawn in teal one step off
  `--bg` (about 1.2:1). Still.


## Full-bleed / Embedded App Mode

In full-screen embedded apps (media players, kiosks, mobile, or TV), omit the `#008282` teal desktop wallpaper margin and outer floating window border so the `#c0c0c0` (or `#d4d0c8` in `win98`) beveled chrome fills 100% of the viewport edge-to-edge. Keep the Windows 9x identity through 3D outset/inset control bevels, the navy (or 98 gradient) header bar, W95FA/MS Sans Serif typography, and recessed status wells.
