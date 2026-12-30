# LCARS

> Star Trek TNG/DS9/Voyager on-screen computer — candy pills on black.

**Requires: L1** — sets `--app-*` layout properties; recolors correctly at L0 (tokens only) but only reaches its intended layout once the app shell is adopted. See "Adoption" below.

## What this theme is trying to achieve

The **Library Computer Access/Retrieval System** as it appeared on screen
from 1987 onward: a black field organised by fat, rounded, candy-coloured
blocks, set in a tall condensed face, with sweeping elbow corners joining
horizontal bars to vertical rails.

The target is *recognisable at a glance from across a room* — someone
should identify it before reading a single word. If a screenshot needs a
caption to say which theme it is, it has failed.

## Variants

The frame is the same across the shows; the paint changed. The default is
plain **LCARS** — the orange-led palette. Select the others with `data-variant` on `<html>` (CONTRACT.md
"Palette variants"):

| `data-variant` | Era | Palette |
|---|---|---|
| *(none)* | LCARS | Orange-led candy: orange, lavender, peach, tan. |
| `voyager` | Voyager / DS9 | Gold-tan `#cc9966`/`#ddbb88` structure with blue-violet `#9999cc`/`#6688cc` and brick `#cc6666`. |
| `picard` | Picard (2399) | Sampled from `picard/graph-dial-dataTable.jpg`: slate/steel structure `#8c9ab4`/`#b9c4d6`/`#7a8aa8` (shell frame, elbows, table head), cyan `#4fb3f6` for active/selected only, red-orange `#e8553f` highlight, ice-blue text `#dde6f2`. |

Every fill keeps black text at 4.5:1 or better (lowest: `#cc6666` 5.66:1).

## Core values

1. **Black is the substrate, not a colour choice.** LCARS is colour blocks
   floating on true black. Any grey "card" background is wrong.
2. **The elbow is the signature.** A horizontal bar that curves down into a
   vertical rail is the single most identifying shape in the whole system.
   The app shell's bar does exactly this (`--app-bar-radius`).
3. **Five colours, each with a job** (see `references/lcars/RESEARCH.md` §8). The orange/lavender/periwinkle/
   rose/tan palette is decorative structure. Resist making every lavender
   block mean one semantic thing — that's a modern dashboard habit.
4. **Rounded ends, flat joins.** A block is a pill where it terminates and
   square where it meets its neighbour. Stand-alone buttons are full pills
   with the label pushed to the right-hand end; a row of tabs is touching
   square blocks, pill-capped only at the two ends of the row.
5. **Chunky, never dense.** This is a wall panel operated by hand, so
   `--density: 1.15`. A cramped LCARS is a wrong LCARS.
6. **Type is tall, condensed, uppercase.** Antonio stands in for the
   original's Swiss 911/Helvetica Compressed, and sets *everything*, body
   copy included — in upper case, prose, table cells, menus and buttons
   too. What the user types (inputs, textareas), code, SI unit elements
   (`.readout-unit`, `.metric-tile-unit`, `.tape-unit`, `.unit`), and any
   element marked `data-preserve-case` keep their own case (so `mW` stays
   `mW` and long-form `.prose[data-preserve-case]` blocks can opt into
   mixed case while keeping headings and controls uppercase).
7. **Two text colours, three sizes.** Normal text is tan (`#ffcc99`), the
   highlight orange (`--accent`), never white. Two on-screen exceptions:
   a frame's title takes the frame's own colour (as on the ship displays),
   and periwinkle marks information text (trend deltas, ARMED/CONNECTED,
   message times). Type comes
   in three sizes only: main title (2.4rem), sub header (1.25rem), normal
   data (0.95rem, 1.05rem on phones, where Antonio's thin strokes need
   the extra size); only printed ruler numerals on scales are exempt.

## How the tokens carry that

| Token | Value | Why |
|---|---|---|
| `--bg` | `#000000` | True black. Not near-black — the blocks must float. |
| `--accent` | `#ff9900` | The canonical LCARS orange; the system's primary structural colour. Matches "atomic tangerine" in the documented Okuda reference palette exactly. |
| `--lcars-lavender` / `-periwinkle` / `-peach` / `-tan` | `#cc99cc` `#9999ff` `#ff9966` `#ffcc99` | With `--accent` `#ff9900`, the five structural colours: orange = active/real-time, lavender = idle controls, periwinkle = information, peach and tan = frame (tan is also the text colour). `--lcars-sky`, `-rose` and `-gold` survive only as aliases into these five, so no sixth hue appears. `--danger` is the one alert colour. |
| `--surface` | `#000000` | Panels have no fill; they are candy elbow frames on the black substrate. |
| `--text` / `--muted` | `#ffcc99` / `#ffcc99` | One normal text colour; the highlight is `--accent`. |
| `--radius` | `0` | Blocks are square; only caps are round, and pill components (buttons, tabs, badges, keys) say so through their own tokens. |
| `--lcars-frame` / `--lcars-title` | `var(--accent)` | Shell elbows, first panel frame and screen title. The Picard era repaints them slate / ice-blue so cyan stays for selection. |
| `--on-accent` | `#000000` | Black text on candy fills. LCARS never sets light text on a colour block. |
| `--density` | `1.15` | Deliberately loose. |

Source: the Okuda-designed LCARS palette (Michael and Denise Okuda,
conceived for TNG starting 1987) as documented by the `trekcolors`
reference project — not a single "official" style sheet, since LCARS
predates CSS by a decade, but the closest thing to a canonical hex list
this catalog could verify against.

## Signature details

- **Panels are elbow frames.** `.panel`, `.card` and `.modal` get a thick
  candy leg down the left that sweeps round a curved elbow into a bar
  across the top (two borders; the inner curve falls out of the outer
  radius minus the border widths). A panel's `.panel-header` is pulled up
  into that bar at the left, in a black break cut out of it, the text in
  the frame's colour — the on-screen section-title position. The title
  wins the bar's room over the decoration up to the bar's end cap; every
  panel, card and modal top bar ends in that separate pill cap, at least
  0.75rem tall (on a thin card bar it stands proud of the bar). Frame
  colours rotate orange → lavender → peach → periwinkle by position.

- **Meters** are MSD-panel gauges — black tubes with a lavender tick ruler, filled from the bottom — banded periwinkle → orange → alert red rather than
  green/amber/red. A traffic-light meter instantly reads as a modern audio
  app wearing an LCARS costume.
- **Readouts** set in Antonio, large and blocky — the on-screen numerals.
- **The transport** is a black bar with a thick orange edge, and GO is a
  solid orange elbow (`0 1.4rem 1.4rem 0`), not an outline. On this theme
  the primary action is a *block*, consistent with everything else.
- **Lamps** are rounded rectangles, not circles: LCARS has few true circles.
  Icon buttons likewise are capped blocks (`999px 0.3rem 0.3rem 999px`),
  ghost ones included (lavender, black glyph), and so are the small
  glyph keys (bulk-bar clear, carousel and page arrows); only glyphs
  sitting in a panel's title break stay bare, sized to the break. A lit lamp is full candy and steady; an
  off one is the unlit dim lavender (`--surface-2`).
- **No green.** `--success` is periwinkle and charts draw in the candy set
  (orange, periwinkle, lavender, peach, tan); badges are solid candy blocks
  with black text. Red is kept for danger/alert only; a falling sparkline
  is peach.
- **Black menus.** Dropdowns, context menus, popovers and the dropzone are
  black framed by a 0.6rem lavender leg; text fields are black too, carried
  by their lavender cap (a read-only field is an unlit block).
  File chips and sticky header bars take the same leg; card lists are black
  blocks with a leg in the state colour (lavender, orange featured,
  periwinkle success). `--surface-2` is unlit lavender, not navy-grey, so
  skeletons, off tracks, switch tracks, and placeholders read
  as dark candy blocks; a skeleton blinks unlit/lit in steps, no shimmer.
  `--border` is transparent, so no grey hairline survives anywhere.
- **Sliders** are ruled levels, as on the *Exterior Sensors* panel: orange up
  to the value, a tan block at the leading edge, black cells beyond.
- **Faders and throttles** are the transporter console's touch bars: fat,
  capped at both ends and lit from the bottom.
- **Switches** are a bar segment that lights when on, its end block marking
  the side. No panel shows one, so this is an adaptation. The evidence for
  every control is in `references/lcars/RESEARCH.md` §12.
- **Desktop windows** carry MIN/MAX/CLOSE as small candy keys after the
  title (lavender, peach, orange); the words stay down to a 20rem header,
  and only below that become large glyph keys.

### Icons

`themes/lcars/icons.svg` redraws six icons (home, settings, search,
close, user, bell) entirely out of LCARS' own geometric vocabulary —
pill-ended rounded rects, sharp elbow curves and solid `currentColor`
block fills — never naturalistic iconography. Settings becomes a plus of
pill segments around a dot (a targeting-reticle abstraction, not a gear),
and close is two pill bars crossed at 45°, matching the on-screen UI's
habit of representing every control as an abstract colour block rather
than a picture of the thing it does. The sprite ships 181 `<symbol>`s in total (`grep -c '<symbol'`), and each differs from the generic outline sprite in `assets/icons/icons.svg`; only the six above are described in detail. The sprite now covers the full core set (178/178). Style rules for the
whole file, followed by the 45 ids added in the 2026-10 top-up: 24 grid;
line work is a 2.6 round-cap, round-join stroke; anything that is a
silhouette (bookmark, filter, pin, heart, moon, cloud, play triangle,
microphone capsule, record label, note head) is a solid `currentColor`
block; rects are rounded (rx about 2, never sharp); dots are filled
circles; colour is `currentColor` only.

## Layout — this theme moves the furniture

Selecting LCARS re-arranges the app shell, it does not merely recolour it:

- a **7rem candy rail** appears down the left (`--app-columns`), drawn
  entirely in CSS as fixed-height blocks (rem stops, so a long page doesn't
  stretch them into slabs) separated by black gaps, every block carrying a black block code at
  its lower right, the last running on to the bottom;
- the **top bar becomes an orange elbow**: a thick leg over the rail that
  curves into a thin bar running right, ending in separate pill-capped
  segments (the tan end cap a true half-disc on black); the brand becomes
  the large right-aligned screen title and nav items — `.nav-item` and the
  top-level `.menubar` keys — become lavender pills on the black above the
  bar, label bottom-right, the current one orange;
- the **status strip is the mirrored bottom elbow**, in tan, closing the
  frame.

On phones the rail becomes a horizontal colour strip under the bar rather
than disappearing — the colour coding is most of the identity.

`themes/lcars/chrome.css` additionally offers a richer, opt-in frame with
individually rounded rail bars and a real nav inside the rail, for apps
willing to add markup. Most apps should use the shell instead.

## Extending it

Do:
- Add new colours from the candy palette, namespaced `--lcars-*`.
- Keep black text on every coloured block.
- Let blocks touch with flat joins and terminate with pills.

Don't:
- Introduce grey surfaces, gradients, or drop shadows — LCARS is flat.
- Make it dense to "fit more".
- Circle-round the elbow corners uniformly; the asymmetry is the point.
- Use semantic red/green for meters or status blocks where a candy colour
  would do.

## Tell-tales of an inauthentic result

- Grey cards on a dark background → a generic dark theme with orange
  accents, not LCARS.
- Uniformly rounded pills everywhere → the elbow language is gone.
- Green/amber/red meters → an audio app in costume.
- Tight rows and small type → a spreadsheet wearing LCARS colours.

## Typography

- **Display:** Antonio (Regular 400 and Bold 700), **vendored** in `assets/fonts/` (SIL OFL 1.1, see `assets/fonts/NOTICE.md`). It drives the sweep bar (`--app-bar-font`), the big numeric readouts (`--readout-font`) and the other all-caps display spots in `theme.css`. It is a stand-in: the on-screen originals are usually described as Swiss 911 / Helvetica Compressed, but nothing in `references/lcars/` names a face, so that attribution is unverified.
- **Body:** `--font` is Antonio too (falling back to `"Arial Narrow"`/condensed system faces). A proportional humanist body face under Antonio headings read as a web page, not a panel.
- Labels are uppercase and set tight, `0.02em` tracking (`--label-tracking`, `--btn-tracking`, bar, nav and headings alike), as the packed on-screen type is. Lowercase Antonio at display size undoes the look.
- Weight: Antonio Bold 700 for the screen title, h1, panel titles and readouts/stat values; 400 for data, labels and keys.

## Contrast honesty

The palette follows the trekcolors/Okuda hexes, so almost nothing was lifted to reach AA; black-on-candy clears the 4.5:1 floor on its own. Measured ratios of the black `--on-*` text on each fill:

| Fill | Hex | Black text |
|---|---|---|
| orange (`--accent`) | `#ff9900` | 9.81:1 |
| peach | `#ff9966` | 10.0:1 |
| tan | `#ffcc99` | 14.35:1 |
| lavender | `#cc99cc` | 9.0:1 |
| rose | `#cc6699` | 5.93:1 (the tightest candy block) |
| periwinkle | `#9999ff` | 8.35:1 |

- **Deviations from the reference:** none in the structural palette — all five fills are documented Okuda hexes. `--danger` `#d15a5a` (5.32:1 under black) and the success/warning fills are catalogue additions for state; LCARS has no canonical red/green semantics.
- **Nav on the sweep bar:** the root nav tokens (orange brand, lavender items) measured 1.0:1 and 1.3:1 on the orange bar, so the bar overrides both to black (9.81:1).
- `--text` / `--muted` `#ffcc99` is 14.35:1 on black; the `--accent` highlight `#ff9900` is 9.81:1.

## Reference status

`references/lcars/` holds 237 captures plus `RESEARCH.md`: the default (TNG) look at the top level and in `tng/` and `tng-films/`, the `voyager` variant's DS9 panels in `voyager/`, and the `picard` variant's capture in `picard/`. Every file is named by the UI components it shows (`elbowFrame-pillButton.webp`) and scored in `INDEX.md`, which also maps each old filename. No people in any of them. No hex values were sampled from these images, so the candy hexes rest on the trekcolors palette (cited above).

## v5 layout

- **Tiers.** Phones and tablets (up to 900px): the rail becomes a horizontal colour strip under the bar (a 7rem rail would cost a tablet its content width), and the frame's leg slims to 2.5rem. In the bar the app's actions and the screen title share line 1 (the title keeps its place at the right end and truncates) and the nav pills run along line 2, scrolling sideways. The split frame's second bar and the block codes are desktop-only. `chrome.css` collapses its optional rail at the same 900px tier.
- **Nesting.** Panel titles are pulled into the bar using core's `--surface-pad`, so they land in the bar at every tier. A frame inside a frame steps down to the thin card weights and keeps clear of the content above it. A scrolling panel's title sits under its bar (a scroller clips anything pulled out of it), and a header holding form controls becomes a full-width control row under the bar. Stacked-table labels use `--muted`.
- **XL gutter art (1801px+).** Out-of-focus neighbouring panels: dimmed candy bar fragments and elbows, within about 1.3:1 of the black.

## Adoption

This theme sets `--app-*` layout properties (manifest `shellAware:
true`). At **L0** (link the CSS, no shell markup) it renders correctly
recolored, but as the shell's *default* arrangement — not its intended
layout. Adopt the `.app`/`-bar`/`-rail`/`-main`/`-status` shell
(CONTRACT.md "The app shell" / "Adoption levels") to get this theme's real
layout at **L1**.

## Frame fidelity against the originals (2026-09 audit)

Checked against the TNG wallpaper frame and the Sovereign-class display in
`references/lcars/`. Differences found, and what changed:

1. **Split double frame.** The originals stack two frames: the header's
   elbow opens *down*, and below a black gap a second elbow opens *up*
   out of the rail's first block into a bar over the content. The shell
   had only the first. Now `.app-main` carries the lower bar and the
   inner curve, the rail's top block rounds into it, and the column gap
   is gone so the bar runs flush out of the rail.
2. **Segmented bars.** Original bars break along their whole run — long
   runs, short blocks, thin strips riding one edge, black gaps. Both the
   header bar and the new lower bar now do.
3. **Titles in a break in the bar.** Original titles are coloured text
   on black set into a gap in the bar, taller than the bar — not black
   text printed on it. Panel titles now are, in the frame's colour.
4. **Bracket frames.** Original frames are brackets: leg, top bar *and*
   a bottom bar with its own elbow. Panels, cards and modals now close
   along the bottom too.
5. **No strokes.** LCARS has no outlines or hairlines, only fills. Inputs
   are black with a 0.8rem candy cap on the left end (lavender;
   red when invalid, periwinkle when valid, orange in a table cell being
   edited — the cap carries the state, never a stroke), the log/switches/toggles lose
   their outlines, table rules and hairlines are gone, strips are filled
   blocks.
6. **Labels bottom-right.** Button labels now sit in the bottom-right
   corner of taller blocks, as on every LCARS key.

The shell rail is one empty element: its top two blocks carry codes from
its two pseudo-elements, and every block below them gets its code from an
SVG tile painted into the rail's background (six codes, repeating with
the blocks). An SVG image can't reach the page's fonts, so the tile
carries its own 1.3 KB Antonio subset (digits and hyphen, OFL, renamed)
as an inline data-URI `@font-face`; every code matches. The leg below them repeats a run of
varied blocks — 7rem tan, 4rem tan, 10rem lavender — split by 0.3rem
black gaps, so a tall page doesn't read as a column of equal slabs.

## Polish round 2

- **Alerts and toasts** keep core's variant colour on their leg: info
  orange, success periwinkle, warning tan, danger red.
- **Settings rows** (`.field-row`) hang off a short lavender leg on
  black; **segmented controls** and joined toggle groups are lavender
  blocks (active orange) split by 0.3rem black gaps and capped only at
  the two ends, like the tabs.
- **Checkboxes and radios** are flat: a black square (or disc) in a
  lavender ring, lit orange with a black mark when on.
- **Side nav columns** (`.nav-rail`, the inbox folders) are blocks flat
  against the frame, capped on the free end, label bottom-right, count
  as a code at the left.
- **Window keys** (MIN lavender, MAX peach, CLOSE orange) render on any
  window header, not only `.desktop-window`.
- **Three sizes**: stacked-table labels, legends, group titles, preference
  hints and connection labels are set at the data size; placeholders are
  upper case.
- **Picard** frames, elbows, the screen title and the table head are
  slate / ice-blue (`--lcars-frame`, `--lcars-title`); cyan is kept for
  active and selected states only.
- A bare-text panel title ellipsizes instead of being cut mid-letter.

## Reference rules pass (against `references/lcars/RESEARCH.md`)

Reviewed every demo page against the guideline and manifesto rules:

- **Frame thickness** — panels now run a thick leg (1.6rem) into thin
  bars (0.8rem top, 0.5rem foot); cards 1rem into 0.4/0.3rem.
- **Three sizes / two text colours / five colours** — enforced as above.
- **Vector look** — knobs are flat discs with a black pointer, lit keys no longer glow.
- **No strokes** — dropdowns, context menus, popovers, tooltips,
  dropzones and keycaps lost their outlines (dark wells / lavender pills).
- **Two spacing constants** — 0.3rem inside a frame (segments, rail
  blocks, tabs), 0.6rem between frames (the upper and lower frame).
- **3:1 buttons** — 6.5rem × 2.3rem minimum, labels bottom-right, never
  wrapped. Long labels still stretch the pill: CSS can't see label
  length, so choosing the flat-ended variant for them is the app's call.
- **Modal titles** sit on black under the bar (a modal scrolls, so a
  title pulled into its border would be clipped).
- **Data displays** — meters are gauges; the EQ curve is a glowing
  periwinkle trace on a black grid inside a `[ ]` bracket.

## Corner geometry pass

- One elbow rule everywhere: outer radius `(leg + r) × (bar + r)`, inner
  curve a true circle of radius `r` (shell r = 1.5rem, panels 0.8rem,
  cards/transport 0.5rem). The shell's upper elbow, lower (rail) elbow,
  status elbow and every panel/card/transport bracket now follow it; the
  lower elbow's inner fillet is sized to its own r instead of a fixed
  1.25rem.
- Every other corner is square: `--radius` is 0, so dropdowns, menus,
  popovers, tooltips, dropzones, meters, logs, mixer strips and EQ
  fields are cut flat. Only buttons, tabs, badges, keys and caps are
  round.
- Bar arms end flat; a panel's top arm then carries a separate cap (gap,
  then a full semicircle), and both shell bars end in a short capped
  segment after a gap — the cap is the full stop, never a rounded bar.
- The transport is a bracket (thick leg, thin arms, square ends) instead
  of a left edge with one rounded corner.

## Per-page review (theme vs markup)

Fixed in the theme:

- **Modals clipped** (powerstation, livechat, marketing, components): an
  LCARS modal ran 30-70px taller than other themes', so fixed-height demo
  stages cut its top and bottom bars off. Modals are now compact.
- **Panel titles** ran into the bar's cap in narrow panels, and headers
  with a sub-line or buttons (ticket header) lost their controls; titles
  now stop short of the cap, sub-lines sit inline and shrink first,
  header buttons drop their minimum width.
- **Button rows overflowed** their frame (ticket actions): minimum widths
  are smaller and long labels break onto a second line, bottom-right.
- **Tabs** wrapped into two rows (caps mid-run); they now stay one row and
  scroll sideways.
- **Horizontal meters** (tables, cards) had no visible track; only
  vertical meters are ruler tubes now.
- **One face**: logs, codes and table figures were Consolas; now Antonio
  with tabular figures.
- **Zebra rows**, **plain accordion rows** and **plain section links**:
  no grey bands; accordion rows are lavender bar segments with caps (open
  = orange); section links are lavender codes.
- **Pages without the app shell** (marketing) had no frame at all; the
  free-standing top nav is now an elbow with the brand as screen title.

Needs markup (left as is):

- Demo stages are fixed-height; marketing's is too small even for Aqua.
- The ticket inbox column and chat presence list are not in panels, so
  they get no frame; the chat's narrow side columns squeeze names.
- Long button labels should switch to the flat-ended variant — an app
  decision, not visible to CSS.
- Settings' Profile title is a plain heading in the pane, not a
  `.panel-header`, so it sits under the bar rather than in a break of it.

## Polish round 4

- **Panel titles** in the bar break are no longer cut: badges and icon
  keys are sized to the break (icon keys keep their touch area through an
  invisible overlay).
- **Menubar keys** in the shell bar are lavender pills, current orange.
- **Window keys** render on a window whose MIN/MAX/CLOSE sit straight in
  `.modal-header` (no `.desktop-window`); CLOSE stays in the title row.
- **Master-detail section lists** (settings) are capped lavender blocks,
  the open section orange, matching the inbox folders.
- **Small glyph keys** (bulk-bar clear, carousel and page arrows) are
  candy keys with the glyph at the sub size; checkboxes and radios are at
  least 24px.
- **Chart legends** are at the data size everywhere.
- **Voyager** repaints the structure too: peach becomes brick `#cc6666`
  and tan a dimmer gold-tan `#ddbb88`, so rail and bars change era.

## Polish round 5

- **Keys put the label in the corner.** Filled buttons are at least 6.5rem
  wide with `0.75rem` right / `2rem` left padding, the shell nav pills
  likewise, and GO is a wide block with its label bottom-right, so short
  labels leave empty candy to their left. Text-only keys (ghost,
  tertiary, link) have no minimum width.
- **Panel-header badges** are never cut mid-glyph: a short badge stays
  whole, a long one stops at 8em with an ellipsis; the title then
  ellipsizes when the break is still too narrow.
- **Glyphs on candy are black**: the accordion's +/× mark (a bold sans,
  Antonio's + is a speck), the settings section chevrons and the
  editable-cell pencils on selected rows (`--cell-edit-glyph-fg:
  currentColor`).
- **Tighter, heavier type**: tracking cut to 0.01–0.03em; titles and
  readouts in Antonio Bold.
- **Thin-bar caps** keep a 0.75rem floor; the rail's background repaints
  under `contain: paint`.

## Polish round 6

- **Dividers are candy strips**: `.divider` is a 0.3rem lavender bar
  across the run, `.divider-v` a 0.3rem lavender leg — never a hairline.
- **Joined toggle groups** break between keys with the tabs' 0.3rem
  black gap.
- **Cards side by side** in a `.grid` stretch to the row, so their bottom
  bars and caps share a baseline.
- **Inline code** is no grey box: black, hung off a 0.2rem lavender leg.
- **Phones**: normal data steps up to 1.05rem; in a panel title break the
  icon keys shrink to their glyph (touch area kept by an invisible
  overlay) and the badge ellipsizes before the title.

## Solid fills pass (2026-12)

An audit of every demo page against `references/lcars/RESEARCH.md`:

- **A tone is a solid block with a black label.** Kanban labels, chips, tags,
  avatars, calendar and Gantt bars, annunciators, pads, deck keys and console
  keys no longer show core's tinted fill with a 1px outline.
- **Black columns hung from a bar.** Mixer strips and kanban columns are black
  under a lavender bar; the selected strip or drop target turns orange, an
  over-limit column red.
- **Desktop.** Icons start below the frame's second bar; taskbar entries are
  pills, the front one orange. On a phone the clock and tray have their own
  line above the colour strip, and home tiles are flat squares with black
  glyphs.
- **Rows never wrap mid-run.** Tabs, toggle groups and segmented rows scroll
  sideways, so a cap stays at the end of the row.
- **Touch headers.** A panel header holding keys sits under its bar at 900px
  and below; the page title takes its own line when it can't fit.
