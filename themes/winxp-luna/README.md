# Windows XP (Luna)

> The default Luna Blue desktop — glossy blue chrome, green go, rounded windows.

**Requires: L1** — sets `--app-*` layout properties; recolors correctly at L0 (tokens only) but only reaches its intended layout once the app shell is adopted. See "Adoption" below.

**Family:** Windows desktop; root of the XP → [Windows 7 Aero](../win7-aero/README.md) chain. It does not extend
[Windows 95](../windows95/README.md): 95's bevel rules beat XP's own tokens.

## What this theme is trying to achieve

The **Windows XP desktop as it shipped**, before anyone changed a setting:
the royal-blue glossy title bar with rounded corners, the tan/silver
"Luna" content background, Tahoma set everywhere, and the confident green
of the Start button. This is the theme most people picture the instant
someone says "Windows XP."

## Core values

1. **Gloss is the whole personality.** A light highlight band over every
   filled surface — the title bar, buttons, the nav bar — is what separates
   Luna from the flat Windows 95 look it replaced. Losing the highlight
   line at the top of the title bar is the single biggest tell.
2. **Round, never sharp — but never a pill.** Windows get 8px rounded
   top corners (`--modal-radius`, `--app-bar-radius`); the controls inside
   them are 3px (`--radius: 3px`, as on the push button). XP retired square
   dialogs on purpose, and never drew a stadium: badges, chips, the FAB and
   the switch are 3px, list boxes and their selection bar square.
3. **Blue chrome, tan content.** The title bar and taskbar are the vivid
   royal blue (`#0054e3`); the actual working area is the calmer
   `#ece9d8` tan, with white cards for real content. Don't paint the
   content area blue — that's the chrome's color, not the page's.
4. **Green is Start, blue is selection.** The Start-button green is kept
   for the Start pill and the transport's GO (`.btn-go`); dialog buttons,
   including the primary one, are the white-to-beige Luna push button —
   the primary one marked, as XP marked its default button, by a blue
   inner glow. `.btn-success` stays green. The selection blue (`#316ac5`,
   `--accent-2`) is for "this row is chosen," not "click me": table rows,
   list and menu highlights, the active nav item, pagination, segmented and
   toggle buttons and calendar days all use it, never the chrome `#0054e3`.
5. **Tahoma, not a modern system font.** Segoe UI is the *next* Windows —
   swapping it in undoes the one typographic signal that says "XP."

## Signature details

- Modal headers repeat the title bar's exact three-stop gloss gradient.
- The title bar is Luna's own multi-stop gradient (bright `#0997ff` lip,
  `#0050ee` body, lighter `#0066ff` lower band, `#003dd7` bottom edge),
  with white bold Trebuchet MS text carrying a 1px `#0f1089` drop shadow
  after a 16px program icon (a small window), and three separate 21px
  caption buttons (blue minimize/maximize, red-orange close) drawn as one
  inline SVG. Trebuchet falls back to Noto Sans (narrower than DejaVu)
  before the Tahoma stack. When the app bar has a `.nav-brand`, the
  caption is the brand row alone and the nav and actions wrap below it
  onto XP's menu bar: the tan face, black Tahoma with no caption shadow
  (whether the items sit directly in the bar or inside a wrapper), tight
  `0.2em 0.55em` items, `#316ac5` highlight with white text, a
  `--border` rule above the content.
- Menus (`.context-menu`, `.dropdown`, menu-bar submenus) are XP's: white,
  square, framed and divided in `--border` (`#aca899` on Luna Blue), a
  hard `2px 2px 3px` shadow, `3px 20px` rows in a 2px well (the row
  height still meets core's `--tap-min`).
- Page and section titles (`h1`–`h3`) are dark navy `#1c3f94`, as in
  Explorer and Control Panel; the bright `#0046d5` stays on group-box
  captions.
- The Start flag is XP's waving flag, one inline SVG (`--luna-flag`):
  four curved, radially lit panes with dark gaps and a short motion
  tail, never the flat four-square logo, and exactly one per button.
- Push buttons: `#ffffff → #ecebe6 → #d6d0c5` face, 1px `#003c74` border
  (`--luna-btn-frame`; neutral `#3a3a3a` on Royale Noir and Zune),
  3px corners; hover lights XP's orange inner glow, the primary/default
  button wears the blue one (a 1px ring on `.btn-sm`, so a small button
  does not read as a second default).
- The toolbar is XP's rebar band (`#f0eee2 → #efecdc`, `#d8d2bd` rule) on
  Luna Blue and Olive; the grey schemes derive both from their own face.
- Chart series are six distinct hues (accent, `#2e7a14`, `#ff8c00`,
  `#cc0000`, `#7a4fbf`, `#009aa6`; Olive swaps series 2 to blue), so no
  two legend swatches read alike.
- Desktop icon labels wrap at word breaks only; the cell is 7rem so
  "Network Neighborhood" breaks between the words in the fallback faces.
- Panels and cards are **group boxes**: a `#d0d0bf` hairline frame with
  3px corners and the caption in `#0046d5`, sitting on the frame line.
- Tabs are raised, round-topped, white-to-`#ecebe6` in a `#919b9c` frame,
  the selected one `#fcfcfe` with the orange `#ffc83c`/`#e68b2c` hot-track
  line on top. A `.tabset`'s panel is the tab page: `#fcfcfe` boxed in
  `#919b9c` on three sides, so the selected tab merges into it.
- Selects carry the combo box's drop-down button: a glossy rounded
  (2.5px) face with a white inner lip, 1px inside the field; on the blue
  schemes `#e0e9fd → #c1d3fb → #aac3f7` in a `#b8cbf6` edge with the
  scroll arrow's navy `#4d6185` chevron; Silver `#f1f1f6 → #c3c4d3` in
  `#a8a9c0` with a `#4d4d6a` chevron, Olive `#eef2dc → #bcc99a` in
  `#a4b080` with `#3d4a1f`, Zune and Royale Noir neutral grey.
- Filter chips (`.badge-button`) are toggle push buttons: the push-button
  face and `#003c74` frame, pressed in `#316ac5`. The switch is a white
  well in the field's `#7f9db9` frame, filled `#316ac5` when on, with the
  trackbar thumb's `#f3f3ef` face and `#778892` edge as its knob.
- A changed cell in a selected row keeps the plain selection fill; only
  the orange leading bar marks it.
- Toasts are the notification balloon: cream `#ffffe1`, black hairline,
  6px corners, soft drop shadow; a status toast keeps its colour as a
  thick inline-start edge.
- `.btn-danger` and `.btn-success` get the GO button's gloss: lighter top,
  darker foot, white 1px lip, darker edge.
- Checkboxes and radios are the Luna glyphs: `#d6d6cf → #ebebe6 → #fff`
  diagonal beige-to-white wells in a `#1c5180` frame, green tick / green dot, orange glow on hover.
- Progress is XP's segmented green block bar; the status strip is the
  taskbar's own gradient. Tray text is white (dark on Olive, Silver and
  Royale's pale wells), muted strip text a softened `--app-status-fg`.
- `--surface-2` (badges, wells, ratio boxes) is one step darker than the
  face (`#e3e0cd` on Luna Blue and Olive; each scheme its own step), so
  it never vanishes into `--bg`.
- Table column headers and badges keep an 11px (`0.85rem`) floor under
  the dense 13px root.
- Page titles are compact Trebuchet (`1.6rem`); a section `h2` is
  Explorer's: bold black over a 1px rule fading from `#4197ff` to nothing.
- Toolbar and list glyphs, and mono glyphs in panels, cards and the plain
  content area, take the Luna blue `#1f5fbf` (blue schemes), as XP's
  toolbar icons were coloured, not black; not inside a filled, selected,
  hovered-item or status parent, nor on the desktop wallpaper.
- The trackbar groove's `#9d9da1` edge is painted into its 4px content box
  (no border, `background-origin: content-box`, sideways on a vertical
  fader), since core's 24px/44px hit area hides the border.
- **Boot screen** (`.splash`): black, the waving flag, and three blue
  blocks marching through a rounded grey track (core's indeterminate
  sweep). `gallery.html` shows it while the themes load.

## Icons

`themes/winxp-luna/icons.svg` redraws the whole core set (178/178, 182
`<symbol>`s) as glossy two-tone glyphs: a `currentColor` fill for the base
shape, a soft white highlight band across the top for the gloss line Luna
put on every filled surface, and a thin `currentColor` outline to keep
edges crisp. That is the same three-layer recipe as the title bar and
buttons, applied at icon scale. Style rules:

- 24×24 grid. Closed shapes (rects, circles, closed paths) are filled
  `currentColor` at 0.85 opacity with a 1-unit `currentColor` outline and
  round joins.
- Open strokes are `currentColor`, 1.4 wide, with round caps and joins.
- Details that sit on a filled body (file text lines, fold corners, clock
  hands, envelope flaps, film perforations) are white strokes 1.4 wide,
  and small dots are filled white, like the white X on the close button.
  A slash across a filled body (eye-off, cloud-off) has a white gap under
  it.
- Gloss: one white ellipse at 0.3 opacity over the top-left of the
  icon's bounding box (centre 35%/22%, radii 28%/14% of the box). Glyphs
  that are only open lines get no gloss band.
- Shapes from "Round 2" on use the same straight-segment geometry as
  `windows95`, `winamp-classic` and `wmp11`, with real circles. The last
  47 ids ("Round 3", core-set top-up) came from a generator that applies
  these rules. `icon-player-play` copies `icon-play`.
- Known limit: in the selected state (`currentColor` turns white on
  blue), the white details merge into the fill, as on the original
  Round 1 icons.

## Variants

Select with `data-variant` on `<html>` (CONTRACT.md "Palette variants");
the window shape is shared, only the paint changes.

| `data-variant` | Look |
|---|---|
| *(none)* | Luna Blue: royal-blue gloss, beige `#ece9d8` dialog face. |
| `royale` | Royale / Media Center "Energy Blue": a glassier title bar with a strong upper highlight, cool grey-lilac `#ebe9ed` face, deep navy taskbar. The page's app bar is the measured caption's saturated lower half (`#3a76c8` to `#2e5ab4`, held for 4.6:1 under white) under an inset band of its bright `#7bb9ef` upper half. |
| `royale-noir` | Royale Noir: glossy black chrome and caption buttons, neutral grey `#ececec` face, graphite `#4a4a4a` selection. The orange hot-track and green Start survive. |
| `zune` | The Zune theme (2006): Royale Noir's black glass with burnt-orange Start/GO, selection and headings on a neutral grey face. Orange deepened to `#a54400` for 4.5:1 under white. |
| `embedded` | XP Embedded / Windows Embedded Standard: deeper, flatter steel-blue title bar and taskbar, grey-blue face, **blue** Start/GO instead of green. |
| `olive` | Olive Green ("HomeStead"): olive title bar and taskbar, Luna's beige face, olive selection, green Start. The bar is the pale measured olive, so its brand, nav items, icon buttons and breadcrumbs take dark #1f2a10 text with no shadow. |
| `silver` | Silver ("Metallic"): light silver title bar and taskbar with **dark** title and taskbar text, silver caption buttons with dark glyphs (red close kept), cool grey face, grey selection with black text. |

## Layout

The app shell becomes an **XP window**: a glossy round-cornered blue title
bar on top, a darker-blue taskbar-style strip on the bottom, and the tan
Luna background filling the well between them.

## Tell-tales of an inauthentic result

- A flat, single-color title bar with no gloss highlight.
- Square corners anywhere on the window frame.
- Segoe UI or a modern system font in place of Tahoma.
- Blue used for the content background instead of the tan/white pairing.

## Don'ts

- **No flat, single-colour title bar** — the gloss highlight line at the top is the theme.
- **No square window corners**, and no pill/stadium shapes either: windows are `8px`, controls `3px`, not Barbie.
- **No blue content area.** Blue is chrome; the well is tan `#ece9d8` and white.
- **No green on selection.** Green is Start/GO, `#316ac5` blue is selection.
- **No Segoe UI or system-ui swapped in for Tahoma** where Tahoma exists.

## Typography

`--font` is `Tahoma, "DejaVu Sans Condensed", Verdana, "Noto Sans", "Droid Sans", Arial, "Liberation Sans", sans-serif` (no Segoe UI; DejaVu Sans Condensed is the nearest Tahoma width on Linux and comes before Verdana, Tahoma's wide sibling, which Linux often aliases to the wider DejaVu Sans; the later faces are nearer Tahoma's width than a generic DejaVu Sans); `--font-mono` is `"Lucida Console", "Courier New", monospace`. Tahoma is the authentic XP face (named in `references/winxp-luna/RESEARCH.md`) but it is a **system font, not vendored**: Windows and macOS ship it, most Linux installs do not, and there Verdana, DejaVu Sans Condensed or the generic sans render instead.

## Contrast honesty

Luna's greens and blues sit on tan/white, and several needed adjustment:

- **Start green lifted.** The community-recreation green `#3d9f1e` is 3.4:1 under white text; shipped `--success` is `#2e7a14` (5.37:1). No official hex exists (`luna.msstyles` is a compiled resource), so this is a documented departure from folk consensus, not from a published value.
- **Success text on tan:** `--success` itself is only 4.40:1 on the `#ece9d8` background, so text uses `--success-text` `#296e12` (5.1:1 on tan, 6.2:1 on white; deepened from `#2c7613` so it also clears 4.5:1 on badge, callout and diff tints).
- **Blue on tan:** `--accent` `#0054e3` is 5.10:1 on tan and 6.22:1 on white/under white text. The selection blue `--accent-2` `#316ac5` is 4.31:1 on tan, so use it as a fill with white text (5.25:1), not as text on the tan well.
- **Warning:** `--warning` `#ff8c00` is 1.91:1 on tan and is a lamp/fill only; text uses `--warning-text` `#955200` (4.95:1 on tan; deepened from `#9e5700` for the warning callout tint).
- `--danger` `#cc0000` is 4.83:1 on tan, 5.89:1 under white text; as text on its own badge tint it uses `--danger-text` `#bb0000`. `--muted` `#5a5a5a` is 5.65:1 on tan.
- The app-bar nav text uses pale tints because the black tokens tuned for the tan area measured 1.0:1 on the blue bar.

## Reference status

`references/winxp-luna/` has 5 captures plus `RESEARCH.md`: a Luna Start-button crop (`RESEARCH.md` does not map which filename is which), a March Mountain XP icon promo, a tall XP icon grid, a Luna Sample dialog and a Bliss desktop with a real Start menu. They back the royal-blue gloss title bar, the tan content colour, the green Start pill and the red-orange Close button. `RESEARCH.md` lists no hex values, so `#0054e3`, `#ece9d8`, `#316ac5` and `#7f9db9` are the theme's own numbers, not sampled from these files (unverified against them).

## Adoption

This theme sets `--app-*` layout properties (manifest `shellAware:
true`). At **L0** (link the CSS, no shell markup) it renders correctly
recolored, but as the shell's *default* arrangement — not its intended
layout. Adopt the `.app`/`-bar`/`-rail`/`-main`/`-status` shell
(CONTRACT.md "The app shell" / "Adoption levels") to get this theme's real
layout at **L1**.

## Dialogs and the taskbar

- A desktop window's dialog face has no padding of its own beyond the 3px
  frame, so the title bar spans the window and the window body pads
  itself.
- **Every modal is an XP window:** the Luna title bar across the full
  width (rounded top corners, white bold Trebuchet caption, red close
  button), the title-bar blue carried down both sides and the bottom as a
  3px frame, the beige dialog face inside, square-cornered text fields
  and Luna push buttons (`.btn-secondary` included). Each variant's title
  bar and frame follow automatically.
- **The status strip is the taskbar:** the Start button at the left —
  italic "start" with the flag, rounded on its right, green (orange for
  Zune, blue for Embedded via `--taskbar-start-bg`) — status items along
  the bar, and the last item in the notification-area tray (a lighter
  well with a dark left edge; charcoal on Royale Noir/Zune). The pill is
  painted on the bar's `::before`, unless the taskbar carries its own
  `.taskbar-start`: then that real button wears the pill and the
  `::before` goes, so there is only ever one Start. The painted one is
  dropped on phones.

## v5 layout

- **Tiers.** On every tier an app bar with a `.nav-brand` draws the
  caption as the brand row alone (31px, like XP's 30px caption, all three
  caption buttons; only close on mobile), its text the caption's own
  white (dark on Olive/Silver); the rows the bar wraps onto
  are XP's menu bar on the dialog face (`--bg`), black text, `#316ac5`
  highlight, a `--border` rule above the content. Bliss behind the page
  is its flat `#3a7bd5` sky there (a 0.4rem sliver; two page-tall
  gradients cost scroll frames), segment buttons narrow their padding so
  no label breaks, and the Start button leaves the taskbar.
  No rail on any tier. A bare checkbox in a table cell is drawn at
  24px on touch tiers, as in core.
- **Nesting.** Group-box captions sit on the frame line at every depth.
  Where a caption can't sit on a frame (a scrolling panel clips it, or the
  header holds a search field and selects) it becomes a plain strip across
  the box's top. A drawer's header is the Luna title bar with the
  red-orange close button. `.btn-min`/`.btn-max` on a title bar are the
  blue glossy caption squares, cropped from each variant's own
  `--luna-caption` strip, so every variant matches, also when the buttons
  are wrapped in a group inside the header.
- **Edge spacing.** Group-box captions carry 4px of block padding (the
  negative margin takes it back, so they stay on the frame line), tabs
  `max(4px, 0.35em)`, header cells at least 4px.
- **Bliss only behind a window.** A page with no `.app` window (marketing,
  sign-in) is content, not desktop, so it sits on the `--bg` dialog face
  instead of the sky, where its text could not be read.
- **XL gutter art.** Bliss, washed almost out: a pale sky band and the
  rolling green hill within about 1.15:1 of the tan `--bg`. The
  full-strength Bliss behind the page gives way to `--bg` at XL. Still.


## Full-bleed / Embedded App Mode

In full-screen embedded apps (media players, kiosks, mobile, or TV), omit Bliss wallpaper margins and outer floating window borders so the warm `#ece9d8` Luna surface and glossy top/bottom chrome bands fill 100% of the viewport edge-to-edge. Keep top titlebars and bottom bars continuous across split panes without stepping at pane seams.
