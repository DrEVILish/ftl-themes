# lcars — reference design notes

The design rules the `lcars` theme is built and reviewed against. Sources
are listed at the end; everything below is a summary with the specifics
kept, so the theme can be checked against it rule by rule.

## 1. What LCARS is (origin and spirit)

- LCARS (Library Computer Access/Retrieval System) was designed by
  **Michael Okuda** for *Star Trek: The Next Generation* (1987); screens
  built in it are nicknamed "okudagrams".
- Gene Roddenberry asked that panels **not have a great deal of activity**
  on them; the minimalist look was meant to read as *more* advanced than
  the original series. The flashing/scrolling-number activity seen later
  is drama, not the design's intent.
- Bold, curved lines, soft rounded buttons, **no mechanical elements**,
  black background, flat touch panels in place of physical buttons and
  switches.
- **"The LCARS swept IS LCARS."** The single most characteristic element
  is the *swept* (the elbow: a bar curving round into a perpendicular
  bar). An interface that can be expressed in one shape. Do not disfigure
  it.
- Its known flaw is space efficiency; accept it rather than cramping.

## 2. Visual nature

- A clean **vector look**: solid flat shapes, **no gradients, no emboss,
  no bevels, no outlines/strokes**. (The frames are drawn as filled pen
  shapes; only the main *data displays* inside frames may be richer —
  waveforms, schematics, gauges.)
- Frames bend "here or there" to frame whatever content they hold.

## 3. Frames

- Common frame structures: an elbow opening one way (┌, └), a bracket
  (┌ … └ closed on one side, "C"), and pairs of elbows facing each other
  across a gap (the classic TNG split frame: an upper frame whose elbow
  opens down, a lower frame whose elbow opens up). Frames can continue
  "on and on" into further elbows.
- Draw frames continuous; how many **segments** a frame is cut into
  depends on how many options it offers up front.
- **Thickness rule ("this is OMEGA"): a frame NEVER keeps the same
  thickness round the next turn.** It always goes thick → thin or thin →
  thick at an elbow. In practice the vertical side (the rail/leg) is
  thick and the horizontal bar thin.
- Frames group related controls ("localised frames"). A frame that does
  nothing but frame a category is "already a 20% sin"; a mostly empty frame
  whose frame is itself fully useful is beautiful.
- **Prefer breaking the frame itself into buttons** (segments carrying
  labels/codes) over floating separate buttons inside an empty frame —
  unless the frame is too thin to press.

### Elbow and corner geometry (from the guideline diagrams)

- **The swept**: the outer curve is a long, flat ellipse running from
  the outside of the leg into the outside of the bar; the inner curve is
  a small, true quarter circle. Both are tangent to the straight edges
  they meet — no kinks, no flat spots, no step where leg meets bar.
- One consistent inner radius `r` per frame family. Outer radius =
  `(leg width + r)` across × `(bar thickness + r)` down, which is exactly
  what keeps the inner curve circular.
- Wrong sweeps (the ✗ examples): a square notch where the curve should
  be, a cap or button glued onto the sweep, an outer curve that ends
  before the bar starts.
- **Every other corner is square.** Bar ends, leg ends, segment ends and
  blocks are cut flat; the only other round thing is the **cap**, which
  is a full semicircle (radius = half the bar's thickness), separated
  from the bar by the in-frame gap.

## 4. The cap

- The rounded **cap** is LCARS's full stop: it marks the **termination**
  of a bar. Caps appear only at a bar's free ends, facing outward.
- Its unconnected nature makes it a natural **button**.
- "Nonsense" caps (the amateur tell): caps in the middle of a run, caps
  facing into each other or into a joint, half-caps on segments that
  continue.

## 5. Buttons

- The canonical button is the **round rectangle (pill) at about a 3:1
  ratio** (reference sample 126 × 42 px). Label set in black, **in the
  bottom-right corner**.
- If the label is too long for 3:1, the pill must not be stretched; it
  changes to a variation that suits its surroundings: a **flat-ended
  block** (square on the side that meets the frame, cap on the free
  end), or **label on black followed by a cap**.
- **Conformity:** buttons inside one frame look alike. Buttons in
  different frames may use different variations.
- Labels are codes or short words; long descriptions go beside the
  control, not on it.

## 6. Spacing and grid

- Align everything to an **invisible grid**; misaligned blocks are the
  amateur's "disjointed look".
- There are exactly **two spacing constants**:
  1. **Main frame spacing** — the gap between frames (e.g. between the
     upper and lower frame's bars).
  2. **Spacing of the frame itself** — the gap between the segments
     inside one frame (smaller).
  Every other gap should use one of the two. Only the four main buttons on
  top of the frame and the text's own letter spacing are exempt.

## 7. Typography

- Use the LCARS face (Swiss 911 Ultra Compressed on screen; Antonio is
  the free stand-in here) — **one face, consistently**.
- **Only three font sizes:**
  1. **Main title** — the application's title or what it is doing now.
  2. **Sub header** — the main buttons on top of the frame and any sub
     header in the content area.
  3. **Normal data** — scrolling numbers and content details.
- **Text uses two colours:** one for normal display, one for highlight
  (the data currently being processed/selected). Anything more needs a
  reason.
- Upper case throughout; condensed; numbers are tabular codes
  (`02-654598`, `4768`).

## 8. Colour

- The easiest crime is colour "with a vengeance" — multi-colour LCARS
  from "a horrific colour vortex". A monotone LCARS beats that.
- Rules of thumb (count every hue, tint and shade):
  - **1 colour** — never wrong; up to **5 tints/shades** of it.
  - **2 colours** — fine; total hue/tint combinations **≤ 5**.
  - **3 colours** — good; stop here (maybe two more tints if needed).
  - **4 colours** — danger zone: each must **mean** something, e.g. idle,
    normal operation, real-time operation, text.
  - **5 colours** — only with a reason; what does the fifth mean, and
    what does a button flashing in it mean?
  - **6+** — "I have not seen any LCARS interface with more than five
    colours and looked right."
- Choose colours by colour theory (complementary … tetradic), not from a
  fixed "LCARS palette".
- Documented TNG hues (Okuda palette, via trekcolors): atomic tangerine
  `#ff9900`, lilac `#cc99cc`, periwinkle `#9999ff`, peach `#ff9966`, tan
  `#ffcc99`, mariner `#3366cc`, red `#cc6666`.
- Era palettes seen in the references: **TNG** orange/lilac/peach/tan on
  black; **Voyager/DS9** gold-tan and blue-violet; **Picard (2399)** grey-
  blue and ice-blue frames, pale blue text, orange-red highlight;
  **Lower Decks** cyan/teal/blue family with red alert values.

## 9. Animation and behaviour

- If a new task is needed, show a **new screen**; new controls appearing
  on a screen must **never shift existing buttons**.
- Transitions: simple **fade in / fade out** (not cross-fade), **under
  1 s** ("1 second being way too long"). Animation is not core to LCARS.
- Decorative scrolling numbers: split them into independent timelines
  with different lengths, generate numbers in code, so nothing loops
  visibly as one unit.
- Sound: optional, never annoying.

## 10. Data displays seen in the references

- **Audio / signal waveforms** (Picard *Communications*): a dark field
  with a faint grid and numbered axis ticks, the waveform in bright blue
  with a soft glow, magenta-pink peaks, and circular lock-on rings; set
  inside a bracket frame, captioned in small caps above.
- **ECG trace** (Lower Decks *Sickbay*): a single glowing line inside a
  `[ ]` bracket frame whose uprights are thick and caps thin.
- **Vertical gauges** (TNG MSD panel, left side): tall black tubes with a
  tick ruler on both sides numbered 1–5, filled from the bottom in one
  frame colour fading upward, a colour-coded code block under each
  (`318`, `195`, `458`); beside them columns of orange/white codes.
- **Data rows** (TNG MSD centre, Study "Appearance"): `[half-cap][label
  block, label bottom-right][BIG number in the frame colour][pill]` — the
  big condensed number is the value; labels are initials/codes.
- **Readout values** (Lower Decks): value in large condensed type beside
  a small coloured label pill (`O2 SAT 89.6 %`), red for alarm values.
- **Keypads/dials** (Picard, Study): circular direction pads built from
  arcs and wedges, still flat fills.

## 11. Patterns across the lcars.org.uk panel collection

Drawn from the 512 screen-used LCARS panels captured from lcars.org.uk (#1–#512). After the 2026-10-01 cull, the 237 kept are in `tng/`, `tng-films/`, `voyager/` (DS9) and this folder, listed with scores in `INDEX.md`. The 446 non-LCARS Trek screens (#513–#958) now live in `references/star-trek-alien/`, `star-trek-enterprise/`, `star-trek-tos/` and `star-trek-kelvin/`, and the patterns below do not draw on them.
What recurs, and therefore belongs in the theme:

- **Elbow + segmented bars** frame almost every full screen (≈70%); the
  header is an elbow with a title at the right end of a bar, a second
  elbow opens up beneath it (split frame).
- **Columns of small numeric codes** sit in the upper frame of most
  screens (≈60%) — decoration that reads as data.
- The **content well** usually holds one data display: a schematic or
  cutaway (MSD), a map/star chart on a grid, or a waveform/graph, very
  often inside a `[ ]` bracket.
- **Pill buttons** cluster at the top-right of the header in 2–3 rows.
- Era palettes: TNG orange/lavender/peach; DS9 more blue/tan with grey
  elbows; alert screens switch the whole frame to red.
- PADD and wall-console captures show LCARS inside physical bezels —
  not relevant to the theme beyond colour.

## 12. Controls: sliders, levels, switches and selection

What a control may look like, and where that comes from. The two kinds of
evidence are kept apart: **seen** in a capture listed in `INDEX.md`, or
**adapted** because no panel shows one. Do not present an adaptation as canon.

### Seen

- **Touch bars** (#160 *Transporter System*): three tall, solid orange bars,
  fully rounded at both ends, side by side with thin lavender lines between
  them. The frame's bar crosses them. There is no rail, handle or knob: the
  bar itself is the control. #326 shows the same fat, round-topped bars
  growing out of a frame, banded near the top.
  Memory Alpha's *Transporter control* page, citing the *TNG Technical
  Manual*, describes the Enterprise-D's as three touch-sensitive light-up bars
  that pay homage to the original console's three sliders. (Read as a search
  summary; the page itself could not be opened, nor the book checked.)
- **Ruled levels** (#28 *Exterior Sensors*): a horizontal row of equal cells,
  solid up to the value, then **one pale yellow block at the leading edge**,
  then black cells to the end of the scale. Ends are cut flat.
- **Vertical ruled levels** (#251 *Vehicle Control*, `ENG PWR` / `ATT PWR`):
  segmented columns beside a numbered ruler, 1 to 10, inside a rounded frame.
- **Pointers on a scale** (#393 *Patient Biomedical Status*): a printed ruler
  with a flat triangle beside it at the value. For readings, not for input.
- **Selection is colour alone, on the whole key** (#251): `ENG STRT` and
  `DIAG SYS` are white among pale blue keys of the same shape. Nothing moves,
  sinks or grows an outline.
- **Round pads** (#160, #503): a direction pad cut into flat wedges.

- **Plain bars on a grid** (#25 *Composite Sensor Analysis*): solid flat bars,
  each with a **white block at the leading edge**, over a fine ruled grid that
  runs on past them to the end of the scale, with ticks along it.
- **Waveforms** (#226 *Life Functions Status*, #335 *Transporter System Log*,
  #22, #148): upright bars or a trace mirrored about a centre line, on black,
  over a ruled grid. The trace **stops at the present moment** and the grid
  carries on without it.
- **Dials** (#503, #271): a flat disc in rings of flat wedges with black joints
  between them. Every wedge is a key with a number on it; nothing on the dial
  rotates.
- **Typed input** (#246 *Maglock Portal Servo Ctl*, `ACCESS CODE =
  324782388470578`): plain text on black after its label. No box, no rule under
  it, no caret. The Picard panel (*Communications*) does the same with
  `MYRIAD CODEC AUTHORIZATION`.
- **Marks beside a label** (#49 *Neural Sensor Analysis*): a column of small
  solid lozenges, orange or lavender, one beside each line of text. State is
  the colour of the lozenge.

### Rules for the theme

- **Slider:** a ruled level. Lit to the value, pale leading block, black beyond,
  flat ends. Never a thin rail with a handle.
- **Fader and throttle:** a touch bar. Fat, capped at both ends, lit from the
  bottom, with the same pale leading block to show where to press.
- **Seek and volume bars:** #25's plain bar, pale leading edge, ruled grid to
  the end of the scale.
- **Waveform:** bars on a black ruled grid, lit up to the play position.
- **Knob:** the round pad's ring of flat wedges, lit up to the value, round a
  flat disc.
- **Text field:** text on black, no box. The cap at its start is a frame end,
  cut flat on the inside like every other cap.
- **Lit** is the highlight colour (`--accent`); the leading block is tan.

### Adapted (no source found)

- **Switch.** No panel shows a sliding switch; state is a lit key. The theme
  draws a bar segment that lights when on, with its end block marking the side
  so the state is not colour alone.
- **Leading block on a touch bar.** The transporter's bars have none. It is
  borrowed from #28, because a user has to see the value without the glow of
  a real panel.
- **Turning a knob.** The ring is from #503 and #271, but there each wedge is
  pressed. LCARS has no control that rotates, so the pointer on the disc is an
  invention that shows which way the value goes.
- **The rest of a waveform.** Panels leave the future blank. The theme dims it
  instead, because a user has to see what they are seeking into.
- **Checkboxes and radios.** Closest are #49's lozenges, which say on or off by
  colour alone. The theme adds a black tick or dot when on, and an unfilled
  frame when off, so that colour is not the only sign.
- **The field's start cap.** #246 has none; without it an empty field would be
  invisible. It also carries the valid and invalid colours.

The numbered captures come from the lcars.org.uk galleries and are small, so
colours and proportions are read by eye.

## Sources

- Bracer Jack, *Creating a Coherent LCARS Interface* (LCARS GuideLine),
  republished at http://www.lcars-terminal.de/tutorial/guideline.htm —
  sections 2–8 above.
- Bracer Jack, *The LCARS Manifesto*,
  http://www.lcars-terminal.de/tutorial/manifesto.htm — sections 1, 3, 5,
  9 above (its "LCARS programming language" part is out of scope here).
- *LCARS Design Evolution and Principles* (study, Scribd 907412350) —
  "Appearance" page captured as `buttonGrid-pillButton-dial.webp`; the full
  document is behind Scribd's wall and was not read.
- Captures in this folder are named by the components they show (see
  `INDEX.md`, which also maps every old filename):
  `picard/graph-dial-dataTable.jpg` (waveforms, Picard palette),
  `buttonGrid-numberColumns-pillButton.jpg` (frames, pills, data rows),
  `graph-gauge-alertState.webp` (Lower Decks palette, ECG bracket),
  `elbowFrame-gauge-bracketFrame.webp` (the TNG split frame),
  `shipCutaway-textBlock.webp` (Sovereign-class bracket frames and titles
  in bar breaks).
- lcars.org.uk panel galleries (TNG, TNG films, DS9) and lcars.htm, captured
  into `tng/`, `tng-films/`, `voyager/` and this folder, with a component
  index in `INDEX.md`.
- Other working examples: https://www.thelcars.com/ ,
  https://github.com/MichalSvatos/pi-hole-lcars-next-gen
- *Transporter control*, Memory Alpha,
  https://memory-alpha.fandom.com/wiki/Transporter_control (section 12; search
  summary only, page not opened).
