# WinAmp Classic

> Indigo-grey skinned player — silver keys, tiny caps, llama-green readouts.

**Requires: L1** — sets `--app-*` layout properties; recolors correctly at L0 (tokens only) but only reaches its intended layout once the app shell is adopted. See "Adoption" below.

## What this theme is trying to achieve

A **skinned desktop media player** from the late 1990s: a compact
indigo-grey window (the 2.x base skin's chassis, `#32324f`), brushed
horizontal texture, pale silver-blue keys, tiny uppercase labels, and a bright
green LCD-style readout. It really whips the llama's ass.

## Core values

1. **Small, tight, compact.** This is a player window that lives in a
   corner of the screen, not a full-page app. Type is small (root 87.5%,
   14px body); the title bar is 1.8rem.
2. **Steel texture, not flat grey.** A 4px horizontal stripe gives the
   brushed-metal body; panels and cards carry a finer 3px rib of the same
   chassis bands. Both (and the title-bar ridges) are tiny tiled SVGs, not
   repeating gradients, so they rasterise once and scrolling stays cheap.
3. **The readout is green-on-black.** Track info and values set in the
   monospace face on true black — an LCD panel inset into the chassis.
   `.readout` (timecodes, counters, dB values) is the main display:
   `--lcd` digits on black in a 1px recessed well, units in dim green.
   KPI figures (`.stat-value`) get the same well, like the time and
   kbps/kHz displays.
4. **Beveled hardware.** Like Windows 95 but subtler: 1px two-tone borders,
   inverted on press. The main window (`.app-main`) has a 2px raised
   outer edge (`#686883` lit top-left) and a dark `#1b1b2b` inner frame.
5. **Uppercase micro-labels.** Buttons, the brand, bar nav, tabs, panel
   and window titles are tiny bold caps, as on the original's chassis.
   Tabs are a native property sheet (Winamp's own Preferences): each a
   1px bevelled box (`#686883` lit top-left, `#1b1b2b` right), the
   selected one 2px taller and joined to the page, no underline. Inside a
   window they are bold mixed case, untracked, so a dialog's strip stays
   on one row; on phones the caps tracking and padding tighten so four
   tabs fit.
   Below the h1 readout, h2 (1.1em) and h3 (0.9em) are two distinct caps
   steps.

## Signature details

- Inputs are black with green monospace text — they read as the display,
  not as form fields.
- Title bars carry the base skin's gold ridge lines (`#ffefa6` over
  `#c7b070`, sampled): window, modal and panel titles sit centred between
  two ridge runs on the title-strip gradient (`#484861` to `#32324f`), like
  the WINAMP EQUALIZER / PLAYLIST strips; badges and actions follow the
  right run. On the app bar one run fills the space from the nav to the
  actions (hidden on phones, where the bar wraps).
- Tables, lists and the tracklist are the playlist editor: a black field
  with green (`#00e000`) Arial rows, `.mono` cells and track durations in
  the readout face. The playing track is white (pledit "current"); the
  gold equaliser glyph is the only gold in the list.
- Selection follows pledit: `#0000ff`. A multi-selected table row keeps its
  green text (the playlist's selected, non-current look), as does a
  selected (`.is-active`) track; the current entry (an active list item, a
  table row with `.is-active` or `aria-current`, the playing track), menus
  and the pager use white. Blue stays on the black playlist field: on
  phones a selected stacked row is a `#0000ff` edge bar on `#00006a`.
- Segmented controls, radio toggle groups and filter chips are rows of
  silver keys in both states; the on key is pressed in (inverted bevel,
  `#d2dfe7` face) with dark-green `#006400` text (5.47:1).
- Sliders are a plain recessed groove (dark top edge, light foot) drawn
  with `--slider-bg` inside core's tap-sized box, with a wide ribbed gold
  seek-bar thumb; vertical sliders are tall EQ bands: the groove lit green
  at the foot through yellow to red at the top, with a short, wide silver
  cap (1.4rem by 0.7rem, `#f0ffff`/`#deeff1`/`#8e9cad`, a `#414f61`
  outline so it reads at 1x). The now-playing seek and volume bars use the
  same square ribbed thumb on a dark groove, with no fill.
- Every text button but ghost is a pale silver key (`#deeff1` face, dark
  label, bevel), like ADD/REM/SEL and PRESETS; icon buttons are square
  silver keys like the transport row; toggles show a dark-green lamp glyph
  when on. GO / PLAY (`.btn-go`) is the same silver transport key.
- Lamps are square LED blocks with no bloom (the EQ/PL and ON/AUTO
  indicators); avatars are square too.
- Line charts are the visualiser: a green trace on a black field, the
  previous series in chassis grey, small mono labels.
- Panel and window titles are 0.72em caps tracked 0.12em (bar nav 0.78em,
  0.1em), one line between the ridge runs. Panel titles, table headers,
  badges and stacked-row labels keep a 0.75rem (10.5px) floor; field text
  a 0.9rem floor, since Share Tech Mono's small x-height reads smaller
  than Arial. Stacked-row labels are always the Arial caps, whatever the
  cell's face.
- Window caption buttons (minimize, maximize, close) are three matching
  small square silver keys (`#f0ffff`/`#deeff1`/`#d2dfe7`, `#414f61`
  edge), dark glyphs.
- Meters and VU bars are the analyser's LED stacks: the green-yellow-red
  fill cut into 2px segments with 1px gaps. Progress and goal bars fill
  with the playlist green `#00e000`.
- Nothing is round: status bullets are square LEDs, carousel dots square,
  carousel arrows small silver keys.
- Lists, tables, logs and text areas take a gold-on-dark scrollbar, the
  playlist editor's scroll thumb.
- No gold active fills: gold is the ridge colour. Like the EQ/PL and
  ON/AUTO keys, an on switch is a silver track with a lit green lamp
  thumb, an active filter chip a silver key with dark-green (`#006400`)
  text, and checkboxes and labelled radios are small square silver keys
  that press in with a dark-green (`#006400`) lamp when checked (forced
  colours keep the native control).
- The status strip repeats the chassis gradient, framing the window.

## Icons

`icons.svg` redraws the whole core set (178/178, 182 `<symbol>`s) as thin
LCD-segment line work with a hardware readout feel:

- 24×24 grid, outline only. The stroke comes from the theme's
  `--icon-stroke-width: 1.5`. Symbols set no stroke or fill of their own,
  so caps and joins stay core's round default.
- Geometric and blocky, never curvy. Circles become octagons (vertices at
  22.5° + k·45°), ellipses become six-sided lozenges, and arcs become
  straight angled segments (moon, clouds, rainbow, coins).
- `currentColor` only, so icons read green-on-black and in the selected
  state alike.
- From "Round 2" on, shapes share geometry with `windows95` (same
  octagons, thinner line). The last 47 ids ("Round 3", core-set top-up)
  came from a generator that reproduces that rendering.
  `icon-player-play` copies `icon-play`.

## Layout

The shell is a **player window**: 0.25rem outer padding, a 1.8rem beveled
gradient title bar, a bordered inset content area, and a gradient footer.
Everything is snug against everything else.

## v5 layout

Tiers: mobile ≤480px, tablet 481–900px, desktop 901–1800px, XL ≥1801px (the shell is capped at 1800px and centred, with gutter art beside it).

- **Phone (≤480) and tablet (481–900):** core's one-column shell. On phones the bar's ridge run is dropped, nav items are tightened, the bar's row gaps close and buttons drop their keyboard-shortcut hint (so the actions and avatar share one row), so the wrapped bar stays compact (the brand keeps its full name on a row of its own when the nav will not fit beside it). The bar's right padding now clears the dotted grip, so the last action never sits on it (on desktop too).
- **XL gutters (≥1801):** the spectrum analyser along the foot of the desk: twelve-band bars in a dim, translucent analyser green, with the page's brushed 4px ribbing showing through as LED segments. Paused, not animated.

## Tell-tales of an inauthentic result

- Large comfortable type → a modern music app, not a skin.
- Flat grey with no texture.
- Green used as a general accent rather than confined to readouts.
- Rounded corners anywhere.

## Don'ts

- **No LCD green as a general accent.** `--accent` is the ridge gold `#c7b070` and `--accent-text` its highlight `#ffefa6`; LCD green (`--lcd`) is confined to readouts (h1, inputs, table digits), the playlist (table, list and track rows), meters, the switch and checkbox lamps, the playlist's selected row text and the default (`.btn-primary`) button, drawn as the LCD (green on black).
- **No radius above `0.1rem`, no gloss.** Chunky 2px bevels only.
- **No body copy in the LCD face.** Only h1 and the readout/table digits use the mono stack.
- **No yellow fader caps here** without knowing this deviates from the reference (see Contrast honesty).

## Typography

`--font` is `Arial, Helvetica, "Liberation Sans", Arimo, "Nimbus Sans", sans-serif` (the base skin's playlist font, then Arial's metric-compatible clones so a box without Arial does not fall to a wider face). No Arial clone is vendored yet in `assets/fonts/` (outside a theme's files), so a box with none of these falls back to its system sans, often the wider DejaVu Sans. `--font-mono` is `"Share Tech Mono", "Fixedsys", "Courier New", Consolas, monospace`; Share Tech Mono (OFL) is already vendored in `assets/fonts/`. The real skin's readout is a bitmap face; Share Tech Mono's square, narrow digits are closer to it than Courier New. Labels are tiny bold caps.

## Contrast honesty

- **Ridge gold `#c7b070` (`--accent`)** is 5.79:1 on `--surface` and 7.97:1 on `--bg`; `--accent-text` `#ffefa6` is 10.65:1 on `--surface`. Dark text on gold (`--on-accent #1b1b2b`) is 7.97:1.
- **LCD green `#00ff00` (`--lcd`)** is 12.42:1 on `--bg` and 8.29:1 on `--surface`. `RESEARCH.md` records no hex for the real skin's green, so that value is the theme's own, unverified against captures.
- **Yellow fader deviation.** The reference has yellow EQ faders (`RESEARCH.md`). Horizontal sliders keep the base skin's ribbed gold seek thumb (`#ffefa6`/`#c7b070`); vertical (EQ) faders have a silver cap on a green-yellow-red band, not a yellow one. `--warning` `#ffcc00` (11.27:1) is used for warning states.
- **Text is the chassis legends' cool white:** `--text` `#dfe3ee` (9.6:1 on `--surface`, 6.89:1 on `--surface-2`), `--muted` `#bcc0d0` (about 6.7:1 on `--surface`, 4.8:1 on `--surface-2`). User, series and highlight tints, pads and waveform markers mix into `--bg`, not `--surface`, so the text keeps 4.5:1 on them.
- **Nav, brand and status text** are `#c8ccd8` (7.68:1 on `--surface`, 5.51:1 on `--surface-2`, the bar's lighter top stop).
- **State text:** `--success-text` `#00d900` (5.92:1 on `--surface`) and `--danger-text` `#f1a8a8` (5.91:1); the raw `--danger` `#cc2020` is 3.08:1 on `--bg` (fill only, white text 5.53:1).

## Reference status

[`winamp.html`](../../winamp.html) provides a dedicated interactive Winamp 2.x Classic emulator built directly against this theme's tokens and primitives.

`references/winamp-classic/` has 3 captures plus `RESEARCH.md`: `WinAmp_5.9.2,_Windows_10.png` (the classic base skin: main window, EQ and playlist, slightly rescaled), `ddbr1i4-….png` (a Classic Modern lite skin, full stack) and `winamp-classic-screenshot.avif`. They back the indigo-grey chassis, the silver keys, the green LCD readout and the playlist editor; `RESEARCH.md` tables the colours sampled from the base-skin capture. `ddbr1i4-….png` is a modern remake of the classic skin, not the original.

## Adoption

This theme sets `--app-*` layout properties (manifest `shellAware:
true`). At **L0** (link the CSS, no shell markup) it renders correctly
recolored, but as the shell's *default* arrangement — not its intended
layout. Adopt the `.app`/`-bar`/`-rail`/`-main`/`-status` shell
(CONTRACT.md "The app shell" / "Adoption levels") to get this theme's real
layout at **L1**.
