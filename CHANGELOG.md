# Changelog

Consuming apps pin `ftl-themes` as a git submodule, so breaking contract
changes are called out explicitly here.

## Unreleased

## v5.13.0 — *arr theme family (arr-dark & arr-light) with 14 colour-wheel variants (2027-01-01)

Compatible feature release (98 themes, 123 variants); the theme contract remains v4.

### Added
- **`*arr` Dark (`themes/arr-dark/theme.css`) & `*arr` Light (`themes/arr-light/theme.css`, extending `arr-dark`):** Two sibling `app-shell` themes faithfully reproducing the Servarr media-management UIs (**Radarr**, **Sonarr**, and **Lidarr**) across exact charcoal dark (`#202020` canvas, `#333333` cards, `#2a2a2a` header/sidebar/modals, `#262626` toolbar) and cool off-white light (`#f5f7fa` canvas, `#ffffff` cards, `#515253` ink, classic Bootstrap-3 light alerts, and dark/tinted header/sidebar/toolbar chrome) surfaces.
- **14 symmetric colour-wheel `data-variant` subthemes on both `arr-dark` and `arr-light`:** Covers every primary, secondary, and tertiary standard colour plus pink (`amber`, `cyan`, `green`, `red`, `vermilion`, `orange`, `yellow`, `chartreuse`, `teal`, `blue`, `indigo`, `purple`, `magenta`, `pink`), anchored to canonical Radarr (`amber` `#ffc230`), Sonarr (`cyan` `#35c5f4`), and Lidarr (`green` `#00a65b` with `#0b8750` CTA/slider), enabling clean `Auto / Light / Dark` theme swapping while keeping the active colour variant unchanged.
- **Complete `--arr-*` semantic token layer and `.color-impaired` stripes:** Exposes upstream layout dimensions (`60px` header/toolbar, `210px` rail, `35px` inputs, `20px` checkboxes, `5px`/`15px`/`20px` progress bars, `2px`/`3px`/`4px`/`5px`/`6px` radii), header/sidebar/toolbar/calendar/popover/poster-pill/protocol tokens (`--arr-queue`, `--arr-torrent`, `--arr-usenet`, `--arr-advanced-fg`), and `.color-impaired` 90° danger / 45° warning stripe rules with full WCAG AA contrast across all 28 theme+variant palettes.

## v5.12.0 — Skyrim redesign and 6 lore sub-themes (2026-12-31)

Compatible feature release (96 themes, 95 variants); the theme contract remains v4.

### Added
- **Skyrim sub-themes (`themes/skyrim/theme.css`):** Added 6 distinct `data-variant` sub-themes with material-specific corner frames, carved vertical rune columns, and full Sound Mixer inheritance:
  - `word-wall` (**Word Wall (Thu'um)**): Carved wet basalt monoliths with luminous frost-cyan Dovahzul runes.
  - `sovngarde` (**Sovngarde**): Skills Menu & Hall of Valor starry twilight indigo with emerald/violet Aurora Borealis nebulae and starlight gold knotwork.
  - `dwemer` (**Dwemer Brass**): Stepped geometric Art-Deco bronze-gold corner frets and Aetherium crystal cyan accents.
  - `daedric` (**Daedric Ebony**): Blackened volcanic ebony veined with molten Oblivion crimson and jagged barbed corner sigils.
  - `parchment` (**Tome (Parchment)**): Light lore-book and journal variant on aged linen vellum with iron-gall sepia ink, rubricated crimson wax accents, woodblock Nordic corners, `EB Garamond` body text, and `IM Fell English SC` small-caps headings.
  - `nightingale` (**Nightingale**): Nocturnal's Twilight Sepulcher obsidian velvet, moonlit silver-amethyst Shadowmark corners, and shadow-jade markers.
- **Skyrim `data-alert="blue"`:** Added a Word Wall Shout-absorption banner (*"Word of Power Learned"*).

### Changed
- **Skyrim main theme redesign (`themes/skyrim/theme.css`):** Rebuilt the 9-slice corner frame into authentic angular 45° interlaced Nordic knotwork (removing circular loops), added tapered claw-wedge Dovahzul rune dividers (`hr`), modal header rune flanks, subtle vertical Word Wall rune columns in `.app-rail` and XL gutters, HUD compass graduation ticks in `.app-bar`, SkyUI's inline Nordic knot + double horizontal rule on `.panel-header`, woven MCM diamond lattice checkboxes, rising active-tab carets, and double-beveled Health/Magicka/Stamina attribute bars (`.progress`, `.meter`, `.hud-bar`).

## v5.11.1 — full-repo audit fixes (2026-12-31)

Patch release (96 themes, 89 variants); the theme contract remains v4.

### Fixed
- **Core CSS:** Fixed `.btn-secondary` hover tokens inheriting `--btn-variant-*-hover`, wired `--list-scrim` into `.list`, raised default disabled button opacity to `0.55`, restored `data-age` rendering on stale table rows (`tr.is-stale`), replaced `.composer:focus-within`'s border-only focus with a full outline + `--focus-ring`, wired `.app-status` `border-top` to `--app-status-rule-width`, and removed shadowed `.badge-*` and `.head-grid` declarations.
- **Themes & variants:** Added full Sound Mixer tokens to `baize` and `haight`, fixed variant inheritance and contrast across `editorial:washi`, `stereo-deck` (`silverline`, `mixtape`), `incredibles`, `ray-gunn`, `oscilloscope`, `departures:flipdot`, `ipod-classic`, `neobrutalism:raygun`, `windows95:win98`, `win7-aero` (`twilight`, `chocolate`), `msdos:tui`, `winamp-classic:amber-vfd`, `teletext:trinitron`, `bloomberg:phosphor`, `vaporwave:synthwave`, `steampunk`, `adwaita`, `fluent`, `gameboy`, and `prometheus`; removed 4 unused/duplicate vendored font files and brought `stereo-deck`, `departures`, and `ipod-classic` READMEs up to contract headings.
- **JS runtime & service worker:** Fixed offline navigation fallback and precache list (`v10`) in `sw.js`, hardened local-page URL matching against protocol-relative and traversal paths in `desktop-apps.js` and `context-menu.js`, added `e.source` verification and sandbox exclusions in `theme-loader.js` and `components.html`, fixed bfcache/lifecycle cleanup in `pwa.js`, `winamp.js`, `desktop.html`, and `theme-loader.js`, fixed `.param` partial number edits and knob sync in `controls.js`, hardened JSON parsing in `prefs.js` and `schedule.js`, and gated clipboard copy confirmation in `token-inspector.js`.
- **Build, lint & test tooling:** Added `@starting-style` and `split_combinators()` to `scripts/cssparse.py`, preserved `@property` and `@container` overrides in `dist/tokens.css`, fixed `var(--name, fallback)` and multi-layer `barBg`/favicon color resolution in `scripts/build_manifest.py` and `scripts/build_emails.py` (fixing `skyrim` favicons and `matrix`/`prometheus`/`win7-aero`/`windows-media-center` manifest swatches), expanded `scripts/check.py` contrast/focus/bare-button lint checks, fixed escape handling in `scripts/radio_state.py`, hardened `scripts/validate_theme_pack.py`, `scripts/new-theme.sh`, and `scripts/_harness.mjs`, and fixed cleanup/guard gaps in browser test runners.
- **Catalogue counts:** Updated stale 87-theme catalogue references to 96 themes across `README.md`, `CONTRACT.md`, `gallery.html`, `desktop.html`, `manifest.webmanifest`, `share-card.html`, and `assets/js/desktop-apps.js`.

## v5.11.0 — Windows Media Center theme (2026-12-31)

Compatible feature release (96 themes, 89 variants); the theme contract remains v4.

### Added
- **Windows Media Center (`windows-media-center`):** New 10-foot living-room media center theme featuring luminous sapphire silk backdrop, glossy translucent focus tiles, static `Selawik` light display headings, emerald Green Button `.btn-go` primary trigger, plus `xp-mce` (XP Media Center 2005 Royale Energy Blue) and `vista` (Vista Aurora Glass) variants.

## v5.10.0 — Brad Bird themes: The Incredibles and Ray Gunn (2026-12-31)

Compatible feature release (95 themes, 87 variants); the theme contract remains v4.

### Added
- **Incredibles (`incredibles`):** Mid-century modern 1960s spy-fi theme inspired by Brad Bird, Lou Romano, and Teddy Newton — geometric `Jost` typography, graphic hard-edge shadows, crimson-and-gold title-card headers, plus `nomanisan` (Ken Adam volcanic island lair), `edna` (architectural monochrome studio), and `frozone` (arctic glacier) variants.
- **Ray Gunn (`ray-gunn`):** Streamline Moderne Technicolor Noir theme ("Buck Rogers meets *The Maltese Falcon*") — venetian-blind shadow wash, triple deco speedline headers, `Michroma` display titles paired with `Jost` body copy, plus `worldsfair` (1939 World's Fair daylight alabaster) and `venus` (Technicolor velvet plum lounge) variants.

## v5.9.0 — Oscilloscope, Baize, Haight, 8 new variants, and embedded port guardrails (2026-12-31)

Compatible feature release (93 themes, 82 variants); the theme contract remains v4.

### Added
- **Oscilloscope (`oscilloscope`):** New lab-bench CRT oscilloscope theme with etched graticule grid, P31 phosphor green trace, and `amber` (P3 amber trace) variant.
- **Baize (`baize`):** New British billiard-table green felt & brushed brass theme with `EB Garamond` headings and `crimson` (Club Crimson velvet) variant.
- **Haight (`haight`):** New 1967 Fillmore/Haight-Ashbury psychedelic concert poster theme with velvet plum, sunset orange, `Shrikhand` headings, and `electric` variant.
- **Extended 7 existing themes with 8 new variants:**
  - `editorial` + `swiss` (Swiss Grid) and `washi` (Washi Paper)
  - `stereo-deck` + `vinyl` (Vinyl Turntable)
  - `winamp-classic` + `amber-vfd` (Amber VFD)
  - `teletext` + `trinitron` (Trinitron CRT)
  - `bloomberg` + `phosphor` (Amber Phosphor CRT)
  - `blue-future` + `hud` (Aerospace HUD)
  - `neobrutalism` + `raygun` (Ray Gun Zine)
- **Downstream & embedded port guardrails:** Added full-bleed embedded OS-shell mode rules, split-pane/TV overscan chrome continuity, static font substitute & wide-font width budgets, backdrop scrim tokens, and `375×667` compact-phone visual QA rules to `CONTRACT.md`, `docs/authoring-a-theme.md`, `docs/contributing-a-theme.md`, `docs/agent-theme-brief.md`, and OS-shell theme READMEs.

## v5.8.0 — Hi-fi deck, Departures board, iPod Classic, and retro variants (2026-12-30)

Compatible feature release (90 themes, 71 variants); the theme contract remains v4.

### Added
- **Stereo Deck (`stereo-deck`):** New brushed charcoal aluminum cassette deck theme with warm amber backlit VU meters, silver piano-key transport controls, and DSEG7 7-segment readouts, plus three variants: `silverline` (1970s brushed-aluminum receiver), `mixtape` (ruled cream j-card paper & red cassette stripe), and `cd-player` (gunmetal Discman with sage-green backlit LCD well and blue LED).
- **Departures (`departures`):** New Solari di Udine airport/rail split-flap departure board theme with hinged flap seams, warm parchment condensed capitals, and departure gold, plus `flipdot` (electromagnetic transit flip-dot display).
- **iPod Classic (`ipod-classic`):** New glossy polycarbonate click-wheel handheld theme with recessed monochrome backlit LCD readouts and circular controls, plus `black` (5th Gen Video Black) and `u2` (Special Edition red wheel).
- **Extended existing themes with new variants:**
  - `msdos` + `tui` (TUI Dark ANSI terminal palette)
  - `windows95` + `win98` (Windows 98 warm chrome, slate desktop, and blue titlebar gradient)
  - `gameboy` + `pocket` (Game Boy Pocket silver-grey LCD) and `amber` (AmpBoy backlit amber LCD)
  - `vaporwave` + `synthwave` (Outrun midnight indigo & sunset chrome orange-to-magenta)

## v5.7.0 — LCARS accessibility, alert states, and unit casing (2026-12-30)

Compatible feature release; the theme contract remains v4.

### Added
- **LCARS:** `data-alert="blue"` (steady blue alert palette with WCAG AA fills) and `[data-preserve-case]` / `.unit` case-preservation opt-out (preserving uppercase headings and controls inside `.prose[data-preserve-case]`).

### Fixed
- **LCARS:** raised Red Alert `--lcars-lavender` from `#cc4444` (4.48:1) to `#d44d4d` (4.97:1) so buttons, tabs, and badges pass WCAG AA 4.5:1 against black text.
- **LCARS:** fixed WCAG AA contrast on completed Gantt bars (`.gantt-bar.is-done`) across all variants and alerts by using an unlit candy fill with `--text` and a solid leading cap.
- **LCARS:** set `--lcars-tan` during Yellow Alert so the Picard variant no longer leaks steel `#b9c4d6` into yellow alert bars and elbows.
- **LCARS:** preserved SI unit casing on `.readout-unit`, `.metric-tile-unit`, and `.tape-unit` so units like `mW`, `kHz`, `dB`, and `Mb/s` are no longer uppercased.
- **LCARS (`chrome.css`):** fixed mobile rail height and bar-height selector specificity so `.lcars-chrome-nav` items no longer clip or overlap content at `<= 900px`, and routed structural chrome bars through `--lcars-frame` so Picard keeps slate framing.

## v5.6.0 — more HTML and CSS, less JavaScript (2026-12-27)

Compatible feature release; the theme contract remains v4.

### Added
- **Windows without script:** minimize, maximize, close and reopen work from checkboxes, labels and a form reset button. See CONTRACT.md "Window pattern".
- `test/page_errors_browser.mjs` opens every example page, presses every button and reports script errors, failed requests, repeated ids and dead links. `scripts/check.sh` runs it.

### Changed
- **Snapped desktop windows** are sized by CSS. They follow the desktop as it resizes, stop short of a fold, and go back to their earlier size.
- Gallery filters, wallpaper position, the power station controls, form checks, pointer menu position and the `--wco-*` title bar values now come from HTML and CSS. JavaScript keeps what CSS can't do: dragging, audio, saved settings, live data and messages between frames.
- The screen saver preview is a native `<dialog>`.
- The desktop's web browser opens outside sites without `allow-same-origin`, so a framed page can't lift its own sandbox. Sites that need cookies or storage may not work inside it.

### Fixed
- **Properties box:** its title bar was squashed and its labels cut off.
- **ProSeries:** linked sliders with different steps no longer crash the page.
- **Winamp:** the equalizer still works after going back to the page, and a file that can't be played says so.
- **Waveform rulers** no longer show times such as `0:00.100`.
- **Phones on their side:** Liquid Glass pages and menus keep clear of the notch, and so does a drawer's close button in every theme. Prometheus no longer scrolls sideways with larger text. With the keyboard up, the bars scroll away instead of covering the field you type in.
- Interrupted desktop icon drags let go of the icon.
- Switching themes quickly, or copying where the browser blocks the clipboard, no longer logs errors.
- A stopped `screenshot_themes.py` run no longer leaves browsers working.
- **Build:** an unclosed `{` in CSS, a broken `icons.svg` or clashing gradient ids now stop the build, which leaves the old icons in place. `slim.py` no longer writes `;;`. `check.py` reads `color-mix()` with two percentages and sees overrides written with `>`, `+` or `~`.

## v5.5.0 — phone fixes, a touch test suite and slim stylesheets (2026-12-26)

### Added
- **`scripts/slim.py`** cuts a theme bundle down to the rules your app can use, from your own templates and scripts. The demo dashboard drops from 137 KB to 44 KB compressed. The full bundles are unchanged, and `test/slim_browser.mjs` checks that every example page computes to the same styles either way.
- **`test/phone_browser.mjs`** checks what you would otherwise try on a real phone, with real touches: dragging, scrolling past controls, long press, the notch, the on-screen keyboard, rotation and larger text. See `test/README.md`.
- `a11y_audit.mjs --fast` runs the contrast and target size rules on every page in every theme and variant; `--shard` splits it.
- `scripts/migrate-v4.py` and its rename map are back in the repo. `docs/MIGRATING-v4.md` fetched them from a tag that is no longer published.

### Fixed
- **Knobs** turn on touch screens. A swipe that started on the dial scrolled the page instead.
- **Desktop icons** can be dragged by touch where the desktop has windows.
- **Sliders on touch screens:** swiping across one now scrolls the page, and vertical faders and graphic EQ bands no longer scroll it when dragged. With `controls.js`, an iPhone slider follows the finger from anywhere on its track, not only from the thumb.
- **Selected table rows** keep their colour in the pinned first column when a theme's `--row-selected-bg` is a gradient. The first cell was white on white in iOS Skeuomorphic and unselected in Windows 7, Windows Live and Hot Wheels.
- **Right to left:** `.scrubber`, `.volume` and `.waveform` fill from the right.
- **`.mt-xs`** works. A comment in `core.css` closed early and swallowed it; the same slip hid the last third of that file from `check.py`, which now reports CSS it can't read.
- **Waveforms:** a drag that lands on a cue marker moves the playhead. It did nothing before.
- **Popovers and menus** keep clear of the notch and the home bar, and one that fits on neither side of its button takes the full width instead of running off the edge.
- **Text fields** are at least 16px on every touch screen in every theme, so an iPhone no longer zooms in when you tap one. LCARS, MS-DOS, Silo, Bloomberg and others set a smaller size that won.
- **Desktop on a phone:** the clock is no longer cut off in LCARS, the status bar can be read in Liquid Glass, Teenage Engineering and Cassette Futurism (new `--home-statusbar-shadow`), Windows 95 Start menu rows are full height, windows stay clear of the notch in landscape, and the Dock fits with larger text.
- **Drawers:** the close button sits at the end of the header, and in LCARS the title and close button are no longer cut off at the top.
- On phones, `.app-status` readouts wrap when larger text no longer fits one line, and the ProSeries master strip holds its lights.
- Contrast and target size: error text in Aquaman and Cyborg, lit mute keys in Motorsport Telemetry, links in Windows 7, cancelled events in Catppuccin Frappé, the window buttons in Alienware and Windows 7, and steppers in Windows 95 and Winamp.
- **LCARS:** seek and volume bars, waveforms, knobs and text fields now follow on-screen panels: plain bars with a pale leading edge on a ruled grid, and a knob ringed by flat segments. `references/lcars/RESEARCH.md` §12 lists the panel behind each one.

## v5.4.1 — full-size touch targets and LCARS controls from the source (2026-12-26)

### Fixed
- **Throttle levers:** `.throttle-lever` draws its handle at the full `--throttle-handle-width`. It had shrunk to about 14px wide in every theme.
- **Touch targets:** these now reach 44px on touch screens and 24px with a mouse: labels beside a switch in a `.field-row` or `.cluster`, linked `.nav-brand`s, and the links in `.site-footer`, `.contact-list` and `.cart-line`, plus `.inspector` headings and legend buttons.
- **Buttons:** a one-character `.btn` and joined `.btn-group.is-attached` buttons are at least 24px wide with a mouse.
- **LCARS:** a value between two labels in an `.input-group` stays visible on phones, and full-width header bars no longer make the page scroll by a pixel.
- **LCARS controls:** sliders, faders, throttles and switches now follow on-screen panels instead of web conventions. A slider is a ruled bar lit up to its value, faders and throttles are the transporter console's capped touch bars, and a switch is a segment that lights. `references/lcars/RESEARCH.md` §12 separates what panels show from what is adapted.
- `v5_audit.mjs` measures a `.stretched-link` by whatever box it covers, not only cards and panels.

## v5.4.0 — category kits, accents, desktop windows and readable text in every theme (2026-12-26)

Compatible feature release; the theme contract remains v4.

### Added
- **More tokens:** `--panel-header-state-fg` (state and muted text on a coloured panel header), `--throttle-scale-fg` and `--arrangement-clip-fg`.
- `scripts/check.py` fails a `:has()` inside another `:has()`, which makes browsers drop the whole rule.
- **Category kits (`core/kits/`):** each of the 11 theme categories has a shared set of defaults, placed under every theme's own rules. HUD bars, gauges, splash screens, callouts, chips and the command palette now look like the family in every theme. See CONTRACT.md "Category kits".
- **Accent choices in every theme:** six named, contrast-checked accents per category. Themes with their own set keep it. `teletext`, `gameboy`, `nokia-3310` and `msdos` opt out with `* Accents: none`.
- **New tokens:** `--app-status-state-fg` (state labels on a strongly coloured strip), `--accent-text-share` (how much of a picked accent stays in small text), `--taskbar-task-fg-active` and `--on-warning`.
- `scripts/check.py` checks state text, accent swatches and unitless lengths. `test/interaction_browser.mjs` tests window, frame-sync, carousel and Winamp behaviour in a real browser.
- **Interactive Winamp 2.x Classic Emulator (`winamp.html`, `assets/css/winamp.css`, `assets/js/winamp.js`):** Added a 3-window Winamp 2.95 deck (`WINAMP`, `WINAMP EQUALIZER`, `WINAMP PLAYLIST`) with Web Audio API procedural synth tracks and local file playback routed through preamp, 10-band peaking EQ (`Flat`..`Techno` presets + live SVG spline curve), stereo panner, and live spectrum/oscilloscope canvas, plus pure-CSS `:has()` Windowshade, 2x size, and EQ/PL visibility toggles; registered in `scripts/demo_nav.py`, `assets/js/desktop-apps.js` (`APPS.length = 50`), `desktop.html`, and `gallery.html`.
- **Blue Future Sci-Fi OS Interface (`themes/blue-future/theme.css`):** Added full cyberpunk/sci-fi HUD desktop shell (`--os-family: scifi`, reticle desktop icon wells, tray telemetry LED, L-bracketed Command Launcher, token-driven captions, and conic radar boot splash), wired into `OS_SHOWCASE` (`assets/js/desktop-apps.js`) and `OS_SUITES` (`test/desktop_os_browser.mjs`).
- **Touch press-and-hold right-click (`assets/js/context-menu.js`, `assets/js/window.js`, `core/core.css`, `core/components/desktop.css`):** Added delegated touch/pen long-press `contextmenu` recognition (460ms threshold, 10px move cancel, multi-touch cancel, `pointerup`-deferred popover open, capture-phase click suppression, iOS `-webkit-touch-callout: none` across icons/pads/strips, and 10px touch window-header drag threshold).
- **Installable Desktop PWA stack (`manifest.webmanifest`, `sw.js`, `assets/js/pwa.js`):** Added offline service worker caching (`os-shell-cache-*`), install prompt & Window Controls Overlay integration (`window.osPwa` with iframe delegation), SVG and PNG app icons (`assets/icons/pwa-icon.svg`, `pwa-192.png`, `pwa-512.png`, `pwa-maskable-512.png`), and manifest links across `desktop.html`, `gallery.html`, and `settings.html`.
- **Responsive app-bar search, dense card grids, fixed tables, and flex helpers:**
  - Guarded `.app-bar > .nav-brand` zero-basis shrinking on touch tiers with `:where(:not(:has(> .app-bar-search, > [role="search"])))`, and added `.app-bar-search` and `.app-bar > .nav.is-subrow` for inline search bars and opt-in full-width second-row navs across all viewports (`core/layout.css`).
  - Added `.grid-xs` (`--grid-min: 9.5rem`), `.grid.is-items-stretch`, `.card.is-compact` (`--card-pad-compact`), `.card-footer` (with stretched row alignment on `.card.has-media` and `.card-body`), and `.card.has-media.is-square` (`--card-media-ratio: 1`) (`core/core.css`, `core/components/surfaces.css`).
  - Added `.table.is-fixed` (`table-layout: fixed; inline-size: 100%`) (`core/components/tables.css`).
  - Widened horizontal `.tabs:not([aria-orientation="vertical"])` sideways scrolling to `@media (max-width: 900px), (max-width: 1024px) and (pointer: coarse)`, and added `.flex-1` (`flex: 1 1 0`) and `.flex-grow` (`flex: 1 1 var(--grow-min, 12rem)`) (`core/core.css`).
- **iPhone Duo & multi-iPhone responsive shell + subapp guide** ([`docs/iphone-duo-and-ios-guide.md`](docs/iphone-duo-and-ios-guide.md)):
  - Added `.app-bar.is-sticky` (`position: sticky; inset-block-start: 0; z-index: var(--z-sticky)`) for scrolling standard websites and PWAs.
  - Added `min-height: 100svh; min-height: 100dvh;` on `.app` (with `100vh` inside `@media (display-mode: standalone)` to avoid iOS WebKit chin gaps).
  - Extended touch-tier single-row scrolling `.app-bar > .nav` and brand truncation to `@media (max-width: 1024px) and (pointer: coarse)` so iPhone Duo unfolded landscape (`951px`) and iPhone 16/17 Pro Max landscape (`932–956px`) no longer wrap header rows.
  - Expanded compact cover-screen `.app-bar`/`.app-status` breakpoint from `360px` to `390px` (covering iPhone Duo Safari cover `382px`, Split View `385px`, and iPhone SE `375px`).
  - Generalized short-landscape (`@media (orientation: landscape) and (max-height: 500px)`) `.app-bar`/`.app-status`/`.app-main` compaction and horizontal safe-area clearance to all `.app` shells (both standard websites and `.app.is-locked` PWAs) while preserving `+ env(safe-area-inset-top/bottom)`.
  - Updated all 45 responsive demo, template, and example HTML pages with `viewport-fit=cover`, and expanded `scripts/v5_audit.mjs` to a 14-device iPhone & iPhone Duo matrix.
- Twenty-two more `superhero` themes completing the full Justice League (12), Top 20 Avengers, and X-Men (catalogue now **87 themes / 60 variants**):
  - **Avengers (+14):** `spider-man` (+ `symbiote`), `black-panther`, `doctor-strange`, `scarlet-witch`, `vision`, `ant-man`, `wasp`, `captain-marvel`, `winter-soldier`, `falcon`, `war-machine`, `nick-fury`, `shang-chi`, and `she-hulk`.
  - **Justice League (+7):** `aquaman`, `cyborg`, `martian-manhunter`, `green-arrow`, `hawkgirl`, `shazam`, and `supergirl`.
  - **X-Men (+1):** `x-men` (+ `wolverine`, `cyclops`, `storm`, `phoenix`, and `magneto` squad variants).
- Eleven new `superhero` themes (catalogue now **65 themes / 54 variants**):
  - **Marvel:** `iron-man` (+ `stealth` War Machine), `captain-america` (+ `stealth` Stealth Strike), `hulk` (+ `banner` Bruce Banner Lab), `hawkeye`, `black-widow`, and `thor`.
  - **DC:** `batman` (+ `beyond` Batman Beyond), `superman` (+ `fortress` Fortress of Solitude), `wonder-woman`, `flash`, and `green-lantern`.
- Modern CSS progressive enhancements & optimisations in core:
  - `interpolate-size: allow-keywords` on `:root` with smooth `::details-content` +
    `allow-discrete` transitions on `.accordion-item` (zero JS).
  - `text-wrap: balance` on headings (`h1`–`h4`) and `text-wrap: pretty` on body copy (`p`, `li`, `dd`).
  - `scrollbar-gutter: stable` on `.drawer` and `.scroll` to prevent layout shift.
  - `.grid.is-subgrid` (`grid-template-rows: subgrid`, `--subgrid-rows: 3`) for cross-card row alignment.
- Remaining top-10 UI library parity primitives (CSS-first): `.scroll.has-shadows` (scroll-driven
  overflow edge shadows), `.tour-spotlight` / `.tour-popover` / `.tour-footer` (guided tour /
  coachmark spotlight), `.rating.is-half` (interactive half-star rating), `.combobox.is-multi`
  (multi-select & tree-select composition), and `.color-picker` (2D SV plane + hue/alpha sliders).
- Five new themes (catalogue now **54 themes / 49 variants**):
  - `xbox` (`game-ui`, 2000s — Official Xbox WindowBlinds 2002 measured palette)
  - `editorial` (`design-system` — Paper default + `sepia` & `dark` Night Ink E-Ink variants)
  - `neobrutalism` (`design-system` — bold 2px frames & hard offset shadows, light + `dark`)
  - `adwaita` (`os-shell`, 2020s — GNOME / libadwaita Linux desktop, light + `dark`)
  - `gameboy` (`handheld-device`, 1990s — Game Boy DMG-01 4-shade olive LCD)
- Top-10 UI library parity & specialist components (CSS-first, Baseline 2024):
  - Forms (`core/components/forms.css`): `.fab-dial` (Speed Dial expandable FAB), `.strength-meter`
    (4-segment password strength meter), `.transfer` (dual-list shuttle).
  - Surfaces (`core/components/surfaces.css`): `.hover-card`, `.compare` (before/after image
    comparison slider synced by `controls.js`), `dialog.lightbox`, `.masonry`, `.watermark`,
    `.spoiler` (pure-CSS expandable clamp), `.marquee`, `.scroll-progress` (scroll-driven), and
    `.back-to-top`.
  - Prose (`core/components/prose.css`): `.diff` / `.diff.is-split` (unified & side-by-side diff
    viewer) and `.inspector` (collapsible JSON/object tree).
  - Live & specialist (`core/components/live.css`): `.match-score` (confidence meter),
    `.reconcile-row` (side-by-side entity reconciliation), `.job-list` / `.job` (async background
    task cards), and `.worker-strip` / `.worker-pip` (queue/worker monitor).
  - Instruments (`core/components/instruments.css`): `.timeline.is-alternate`.
- Three new `design-system` themes (catalogue now 49 themes / 45 variants): `fluent` (Windows 11
  Fluent 2 light + `dark`), `minimal` (modern neutral monochrome light + `dark`), and `catppuccin`
  (Mocha default + `latte`, `frappe`, `macchiato`).
- Multi-foldable & multi-screen layout support across both installed PWAs and regular browsers
  (dual-segment book/tabletop, tri-fold 3-segment `horizontal-viewport-segments: 3` /
  `vertical-viewport-segments: 3`, segment-aware `.master-detail`, `.columns`, `.modal-overlay`,
  `.command`, `.sheet`, `.drawer`, and cover-screen `<= 360px` ergonomics).
- Tokenized window/modal header gaps (`--modal-header-gap`, `--window-header-gap`) and
  `.window-tasks` border/divider tokens (`--window-tasks-border`, `--window-task-header-border`),
  with authentic `.window-tasks` styling added to `win7-aero`, `windows95`, `aqua`,
  `windows-live`, `liquid-glass`, and `winxp-luna` (`is-special`, `olive`, `silver`), plus
  fixed desktop-window caption button gaps/overlaps in `win7-aero`, `winxp-luna`, `alienware`,
  and `windows-live`, `imac-g3` fruit variants exposed in `dist/themes.json`, `wmp11` modal
  scrolling, and `components.html` Compare-mode tabs + variant pickers.
- Multi-device UX utilities and responsive fixes:
  - `.table.is-stacked-md` (stacks tables into cards at `<= 760px` for landscape phones, unfolded
    foldables, and portrait mini tablets), unfreezing `.is-frozen-2`'s second column at `<= 720px`,
    and stacking `[data-label]` above values at `<= 360px` for foldable cover screens.
  - `.form-measure` (`--form-max`, default `48rem`) to keep form-heavy views readable on ultrawide
    (`1801px+`) displays while tables keep the full shell width.
  - `.app.is-tabletop-split` opt-in for split-screen vertical foldable layouts.
- `.progress.is-indeterminate` and `.progress-bar.is-indeterminate` (animated sweeping bar for
  `div`-based progress indicators, matching native `progress.progress:indeterminate`), plus
  CSP-friendly layout/scroll presets `.columns.is-sidebar` (`--columns-sidebar`, default
  `14rem minmax(0, 1fr)`) and `.scroll.is-viewport` (`--scroll-viewport-max`, default `75vh`).
- Per-variant `#rrggbb` `tint` defaults in `dist/themes.json` for tint-enabled themes (e.g.
  `win7-aero` variants now expose their resolved hex tint directly for `<input type="color">`).
- `window.ftlControls.init(root)` in `assets/js/controls.js` for idempotent re-sync of dynamically
  inserted controls, plus automatic `htmx:after:swap` (HTMX 4) and `htmx:afterSwap` (HTMX 2) hooks.
- `.dropdown-item.is-danger`, `.field-row.is-wrap` (wrapping label, hint under it in the row),
  `label.switch` with a `.switch-label` (a form checkbox switch with its text), and display-only
  `.waveform.is-static` (no hover preview, no seeking).
- `alienware` variants `alienmorph` (AlienMorph), `area-51` (the Area-51 Superman edition) and
  `aurora-dark` / `aurora-light` (the Aurora Star Wars editions), named after the systems they
  shipped on; the theme now covers all eight AlienGUIse suites.
- `references/xbox-windowblinds/`: the Official Xbox WindowBlinds theme (The Skins Factory, 2002),
  found alongside the Alienware suites, with its measured system colours, for a possible future
  theme.
- Collapsible task groups: a `<details class="window-task">` whose `<summary>` is the header, with a
  toggle at its end (`--window-task-toggle-*`; a chevron by default). `winxp-luna` draws XP's round
  double-chevron button.
- Window task pane: `.window-tasks` beside a window's content, holding titled `.window-task` groups
  (`.is-special` for the first), with `--window-tasks-*` and `--window-task-*` tokens that fall back to
  the base tokens. A `.list` inside a group becomes a plain column of task links. The gallery's My
  Computer and Theme Browser windows use it.
- Event displays and signage (#68), new group `core/components/signage.css` and demo `signage.html`:
  `.countdown[data-state]` timer states (armed, paused, held, alert1/2, overtime with sign and
  tenths), `.timeline-bar` day bar with a now needle, `.stage-edge` alert ring, `.is-attention` and
  `.is-urgent`, `.lower-third` message band, `.qr-card`, `.word-cloud`, `.ranked-list` live wall,
  `.count` count-up with `.is-counting` bars, `[data-enter]`/`[data-exit]` motion, the signage
  surface (`html[data-surface="signage"]`, `.safe-area`, `data-fit`).
- `html[data-motion="always"]` for unattended screens: every animation runs even when the device
  reports reduced motion (`scripts/motion_always.py` in the build).
- Operator and admin pieces (#68): `.btn-lg`, `.btn-block`, two-tap `.btn.is-armed`, pressed and
  pending looks for any `.btn[aria-pressed]` (`aria-busy`), `.color-dot`, `.badge-solid`,
  `.badge-outline`, `.meter.is-solid`, `.status-rec` in core, text tones, `.grid.is-fill` and gap
  steps, `.container-narrow`/`-wide`/`.is-page`, `.ratio.is-canvas` + `.ratio-item`, `.thumb`,
  `.glyph-legend`, `.tabs.is-sticky`, `.card-dismiss` + `.btn-close.is-danger`,
  `.toggle-group.is-block`/`.is-stacked` with title and hint, `.otp` separator cells and
  `.is-alnum`, `.editable` outside tables, table row states (`.is-past`, `.is-next`,
  `.is-current`, `.has-row-color`), drag-to-reorder rows, a `tr.table-now` line and
  `.table.is-daysheet` print, `.connection[data-state="connecting"]`, `.dashboard.is-fixed`,
  `.splash.is-stage`/`.is-standby`, logo `.splash-art`, `.overlay`, `.gauge-mark.is-needle`.
- Waveform fades (#69): `--gain` per bar (visible height `--level × --gain`), `.waveform.has-ghost`
  (the full level as a faint ghost), `.waveform-region.is-fade-in/-out` with
  `data-curve="linear|smooth|log|exp"` drawn as the fade's shape, one-input fade regions whose free
  edge drags, and `data-row="2|3"` marker rows.
- Waveform zoom (#70): `--zoom-from/--zoom-to` show part of the clip without changing any input's
  min, max or value; `.waveform-zoom` buttons (in, out, fit, box zoom, reset), wheel pan, a
  `.waveform-overview` with a draggable window, a `.waveform-ruler`, out-of-view edge arrows and
  `waveform-view` events, all in `controls.js`. Demo: `audio-components.html`.
- `.list.list-cards`: each item is a card with the theme's card tokens, the list has no box; items
  take `.is-featured` (thick accent border) and `.is-success/-warning/-danger/-info` (status border and
  tint). `.list-item-body` stacks a title and meta line beside a row's trailing buttons (#67, #68 M-A6).
- `proseries` theme: a Pro Series live-console touch screen (navy desk, blue strips, bevelled keys,
  tick-ring knobs, hourglass fader caps). References in `references/proseries/`.
- Console: `.led-list` (options chosen by a lit LED), sixteen channel tag colours (`.scribble[data-tag]`
  with `--tag-*` tokens), an assignable panel page counter, unassigned columns and navigation keys.
  `console.js` adds tap tempo, radio-list next/previous, and undo/redo/checkpoint/restore/clear for
  a patch of checkboxes.
- Console knobs take `data-pointer="ribbed|mini|lobed|clock|flat|sculpted|chicken|ring|dots"`: the
  console's pointer styles drawn in CSS. Units and racks can take `data-finish="brushed|steel|leather"`
  (CSS brushed metal; leather from a generated SVG grain), `.finish` paints any element with one, and
  `.engraved` presses text into it.
- `proseries.html`: a Pointer styles panel on Home with all twelve console pointers. The 3-band
  compressor has LED-dot caps and bands you select by name. The dual stereo delay is brushed metal,
  the dual stereo chorus is leather with an engraved title, and the flanger has brushed panels and its
  own glossy lobed knobs. The mono GEQ uses mini pointers. New unit: Delay (the black tempo delay with
  left/right rows, damping, EQ, rate, a Dig./Anlg. model switch and in/out meters).
- Console keys can take `data-tone="cyan|blue|orange|brown|mauve|grey|white"`; `.knob.is-led` is a
  gain pot in a ring of LED segments; `.dyn-graph-fill` shades the area under a dynamics curve.
- Console group (`core/components/console.css`): channel name tags, aux `.sends`, `.dyn-graph`
  transfer curves, `.rack` of `.rack-unit` faceplates, `.faceplate`, the `.assignable` soft-key
  panel, a `.geq` graphic EQ and a `.patchbay`. `assets/js/console.js` draws parametric EQ responses
  and gate/compressor curves, shows values and links twin controls.
- `proseries.html`: a working console with input channels (8 banks of names, 16 tag colours with a
  picker), channel detail (4-band PEQ, gate, compressor, filters, direct out, safes, delay, processing
  order), an effects rack and device library of 21 units each drawn after its original faceplate over
  its assignable controls (chamber, hall, plate, ambience and vintage-room reverbs, DN780 reverb
  processor, dynamic EQ, mono and stereo GEQ, flanger, phaser, pitch shifter, dual stereo chorus,
  dual stereo delay, delay, 3-band compressor, SQ1 dynamics, 16 output comp./limiters, matrix mixer, and
  rear-panel views for third-party units), patching with mode, checkpoint, restore, undo, redo,
  clear and a patch list, a Scenes page with next/previous/GO, Load Preset, Save File and Edit Scene
  dialogs, tap tempo, meters and home.
- `gallery.html` is now a desktop: Windows XP Luna by default, built only from ftl-themes markup,
  with a boot screen, a logon screen, desktop icons, a Start menu and eleven windows (Theme
  Browser, Media Player, Messenger, Volume Control, an online shop, Task Manager, every example,
  Display Properties with wallpapers, loading screens and display settings, Command Prompt and a
  readme of gaps). The Theme Browser applies any theme to the whole desktop.
- `winxp-luna` boot screen: black, the four-pane flag and the marching blue blocks.
- The desktop shell pairs up to 12 windows with task buttons (was 6).
- `theme-loader.js`: `<html data-theme-default>` starts a page in its own theme instead of the
  visitor's last pick.
- `alienware` palette variants from Alienware's Windows XP factory themes (AlienGUIse):
  `darkstar` (black and red), `invader` (navy, silver frames, blue LEDs) and `alx` (light grey
  brushed metal). The theme's glows now mix from `--accent`, so variants only set a palette.
- References: Alienware factory-theme research and icon packs, Windows XP original and modern icon
  sets and wallpapers, and a Windows 7 start-orb collection (references/README.md).
- Audio controls group (`core/components/audio.css`) for AudioCN parity: meter RMS core, gradient
  meters and stereo pairs, `.clip` indicator, `.visualizer` bars (mirror, idle, loading, electric),
  `.trace` lines (live, smooth, electric), `.param` sliders, centre-fill `.slider.is-bipolar`,
  `.device-select` states, `.channel` rows, `.pad`/`.soundboard`, scrubber buffering and an area
  spectrum. `controls.js` mirrors parameter sliders and numbers, resets on double-click or
  `.param-reset`, and snaps pan sliders to centre. `audio-blocks.html` composes AudioCN's six
  blocks; `docs/components/audio.md` maps every AudioCN component, block and hook.
- Bootstrap gaps in core: `.is-valid` + `.field-valid`, native `:user-valid`/`:user-invalid` in
  `.is-validated` forms, floating labels (`.field.is-floating`), `.spinner.is-grow`,
  `.progress-stack`, `.sticky-top`/`-bottom`, `.fixed-top`/`-bottom`, `.figure`, `.img-thumbnail`, `.vr`.
- Page sections group (`core/components/sections.css`, `components-sections.html`): page and
  section headings, action panels, media objects, feature grids, a CSS-only dismissable banner,
  bento grid, FAQ, logo cloud, testimonials, newsletter signup, team cards, post bylines, contact
  list, site footer, flyout and mega menu items.
- Shop group (`core/components/shop.css`, `components-shop.html`): product cards and grid, sale
  prices, read-only stars, review summaries and reviews, product detail with gallery, choice cards,
  filters, cart lines, order summary, order history and a two-column shop layout.
- Waveform regions and markers: `.waveform-region` (two native range inputs as draggable,
  keyboard-nudgeable edges, a tint and label, body drag, `.is-static`, fixed highlights) and
  `.waveform-marker` (seeking buttons or labels, `.is-end`), both with `data-color`; hover time
  (`data-hover-time`); `.is-bottom`, `.is-envelope` and `.is-loading` waveforms.
  `assets/js/controls.js` syncs regions, drags them, seeks markers and sets the hover preview, so
  `player.html` drops its inline script (docs/components/media.md).
- Themed exits: a theme names how it leaves with `--motion-leave` (`power-off`, `bsod`, `rain`,
  `warp`, `shatter`, `drop`, `iris`, `genie`), and 40 themes do. `theme-loader.js` copies it to
  `data-leaving` so the theme switch plays it (docs/components/experience.md).
- Alert level: `<html data-alert="yellow|red">` frames the page in every theme; LCARS, Windows 95,
  Matrix, Skyrim and Nokia 3310 answer in their own way (docs/components/live.md).
- Easter eggs (PLAN.md §20), off unless `<html data-easter-eggs>`: `assets/js/eggs.js` sets the
  attributes (Konami code for red alert, a Windows 95 letter helper, Matrix idle rain, Skyrim's
  arrow in the knee) and each theme draws its own. Demo: `components-experience.html`.
- `.status-ready` (#71): armed and waiting, the green of a recorder on standby (accent-2 in
  `bloomberg`). `.status-idle` is neutral in every theme.
- `* Inherit: none` theme header (#71): beside `Extends`, keeps the family link in `themes.json`
  but copies none of the parent's rules, for a child that draws all of its own chrome.
- `dist/icons/core.svg` (#71): the generic sprite under the theme-less bundle's name.
- A `hidden` `.app-rail` is dropped and its column collapsed in every theme (#71).

### Changed
- `--on-success` and `--on-warning` default to black or white, whichever reads on the theme's fill. A theme that sets its own keeps it.
- Themes write derived colours from `var(--accent)`, so a picked accent reaches buttons, links, tabs and rows.
- Third-party reference images are no longer in the repository; only the research notes are. `references` in `dist/themes.json` is now `{"research": true|false}`, without the `files` count.
- Visual baselines are lossless WebP, captured in parallel and freshly taken for every theme.
- **Alienware Icon & Skin Overhaul (`themes/alienware/icons.svg`, `themes/alienware/theme.css`):** Replaced legacy XP-copied icons in `themes/alienware/icons.svg` with sculpted obsidian/titanium + `var(--aw-icon-glow)` icons (all 178 core icons covered across 184 overrides), unified tray foreground contrast across all 8 variants (`XenoMorph`, `darkstar`, `invader`, `alx`, `alienmorph`, `area-51`, deduplicated `aurora-dark`/`aurora-light`), added Alien-head emblems, and fixed `.is-dialog` sprite clipping and `.desktop-window > .modal` padding.
- **Desktop OS Shell Fidelity (`core/components/desktop.css` & 11 OS themes):** Isolated Explorer `.window-pane` icon styling from desktop icon tiles; added Fluent (Windows 11 Bloom, centered Acrylic taskbar, 4-pane Start button, dark Sound Mixer), Adwaita (black GNOME top bar, dark translucent Dash Dock, Libadwaita captions, dark Sound Mixer), MS-DOS (Explorer/modal select contrast & VGA taskbar tokens), Aqua (blue window glyphs, frosted menu bar, varied icon tiles), Liquid Glass (blurred menu bar & Dock capsule, pill path bar), iMac G3 (Platinum light menu bar, 5 fruit-colorway Dock tiles), iOS Flat/Skeuomorphic (scoped alert `.modal` rules, Dark Mode dock/wallpaper, 3D dock shelf), WinXP Luna (21x21 fine captions, sunken active task bevel), Win7 Aero (Harmony layers, Peek sliver, Start dome gloss), and Windows 95 (16x14 fine captions, sunken 3D path bar).
- **Windowed Desktop App Launcher (`assets/js/desktop-apps.js` & `theme-loader.js` sync bridge):** All 50 sub-page demos now launch live inside draggable, 8-way resizable `.desktop-window` frames with `?embed=1` chrome suppression, `os:sync` / `os:focus` postMessage theme/variant/tint/prefs synchronization, Start Menu live search (`#start-menu-search`), Explorer `App Center (50)`, interactive 5-tab Display Properties (live wallpaper persistence + Canvas Screen Saver preview + boot preview + PWA status), working Calculator (`#open-calc`), live Task Manager window list, and interactive Notepad menu actions.
- **Universal Accessible Context Menus (`assets/js/context-menu.js`):** Right-click and `Shift+F10` / `ContextMenu` keyboard capture across Desktop OS (icons, window titlebars, taskbar items, wallpaper), `gallery.html` theme cards, mixer strips, tables, tabs, and list/track/message popovers (`#track-menu`, `#msg-menu`, `#col-menu`, `#pad-menu`, `#mp-track-menu`) while preserving native browser menus on text inputs, selections, and `Shift+Right-Click`.
- **Expanded `gallery.html` & `settings.html` Display Controls:** Full `.prefs` panels (density, reduced transparency, touch targets, link underlines, theme accent swatches, and Reset), wallpaper persistence with Cancel snapshot restore in `gallery.html`, mirrored in-pane Theme & PWA controls, live password length validation, non-reloading form status feedback, and `#danger-confirm` confirmation modal in `settings.html`.
- Reworked CSS bundle generation into `scripts/build_bundles.py --bundles` (transforming core CSS once and writing to temporary staging under `dist/` before atomic replacement, cutting `scripts/build.sh` runtime ~10x) and added `--no-build` to `scripts/check.py` (used by `scripts/theme-ready.sh`), plus stale-output pruning in `build_emails.py` and `build_favicons.py`.
- Expanded `scripts/check.sh` with `--test` checks for `radio_state.py`, `build_emails.py`, `build_favicons.py`, and `demo_nav.py`, and added unit coverage in `test/feature_bridges.mjs` for `prefs.js`, `tint.js`, `schedule.js`, `console.js`, `carousel.js`, and `eggs.js`.
- Updated `README.md`, `CONTRACT.md` (all 87 themes in the Theme index), `test/README.md`, and `share-card.html` to reflect the 87-theme catalogue and current behavior.
- `alienware` rebuilt as Alienware's AlienGUIse suites for Windows XP: it now extends `winxp-luna`
  and re-skins XP's title bars, caption buttons, Start menu, taskbar, task pane and controls per
  suite, measured from the suites' own WindowBlinds files (XenoMorph, both Aurora editions) and
  lossless AlienGUIse previews (the rest), all from archive.org. XenoMorph is the default; Darkstar,
  Invader and ALX (now labelled ALXMorph) are re-measured. Window contents are light, as the suites
  drew them; the angular clip-path cuts and AlienFX rail are gone. Each suite's highlight stays for
  fills, with a darker `--accent-text` for text. The 30 most-used icons are the XP-style colour set.
  Sources and every measurement: `references/alienware/RESEARCH.md`.
- `winxp-luna` taskbar measured from a lossless 1:1 XP capture: the Start pill is brighter green
  (`#3a861d` → `#3cb03c` at 70% → `#2c8230`, border `#267544`, was `--success` → `#1f5c0a`), and the
  taskbar lip is `#3168d5` over a 3px `#4993e6` band (was a dark `#1f2f86` line over `#4490e6`).
  `win7-aero` inherits both.
- Gallery "Turn off computer" dialog in XP's layout, measured from a genuine capture: no window
  chrome, `#003399` bands with a light rule, a body brightest in the middle, and Stand By / Turn Off
  / Restart as big coloured tiles labelled below. Other themes derive the colours from `--accent`.
- Gallery logon screen measured from a genuine XP logon: flat blue with a top-left glow, bands at
  12.5% / 15.6% of the height, fading white and orange rules, a faint divider, a selected user tile
  that fades out, and a "Turn off computer" footer. Other themes derive the colours from `--accent`.
- `winxp-luna` draws at XP's scale with a mouse: a 13px root (81.25%, declared as `--root-font-size` so
  Text size still scales it; touch screens keep the browser size). Quick Launch buttons keep 24px and
  horizontal sliders a 24px footprint, so targets stay at the 24px minimum.
- `.waveform-overview` defaults to `max(1.6rem, 24px)` tall, so its zoom handles never drop under the
  24px target size on a theme with a small root.
- `winxp-luna` icons: 31 of the most used (computer, folders, documents, Recycle Bin, globe, network,
  Messenger, volume, Task Manager, Command Prompt, files, palette, settings, drives, CD, mail, music,
  Favorites star, game controller, calendar, Log Off, Turn Off, help, search, printer, picture,
  refresh, play, save) are full-colour XP-style drawings with their own gradients instead of one-colour
  glyphs. Desktop icons are 32px with no added shadow, and a selected one is tinted toward the
  selection blue.
- `winxp-luna` taskbar buttons sampled from a genuine XP taskbar: a flat `#3980f4` body between a
  lighter top band and a darker bottom edge, 160px wide, 11px text, a faint dark edge instead of a
  white one; Quick Launch and tray icons at 16px.
- Desktop: `--window-caption-opacity-inactive` (default `1`) fades an inactive window's caption
  buttons; `winxp-luna` uses `0.6`, which matches the sampled inactive close and minimise buttons.
- `winxp-luna` desktop wallpaper re-fitted to the Bliss reference photograph: sky `#5186e1` to
  `#99c0f3`, the hill crest at the measured 54% / 50% / 59% of the height, sunlit and shadow greens
  and the shaded right slope matching the photo's colours, cumulus centre-right. Still CSS, not the
  photograph.
- `winxp-luna` inactive desktop windows' frames pale with their captions (`--luna-frame-inactive`,
  `#718fe0` measured for Luna, `#bccd9c` Olive Green, `#bcbfcf` Silver, derived for the others);
  `win7-aero` keeps its own glass edge.
- `winxp-luna` Royale, Royale Noir, Zune and Embedded sampled from genuine captures of each scheme:
  active captions (dark at the top, lighter below), taskbars and task buttons (light upper, dark lower
  half), trays, Start menus with dark program and places columns and white text, and task panes with
  square groups under saturated header bars (Zune's orange). Inactive captions, which no capture
  shows, are the active caption desaturated. Royale's page app bar and status strip use the darker
  half of its blues so white text passes 4.5:1; windows and the desktop taskbar keep the measured
  gradients.
- `winxp-luna` Olive Green and Silver sampled from genuine captures of both schemes. Their taskbars
  were upside down: XP's run from a dark top line and a darker band near the top to pale at the
  bottom. Taskbar, task buttons, tray (Olive's is khaki), Start menu header, places column and
  footer (which were Luna blue), inactive captions and task panes now follow the captures, as does
  Silver's active caption. Olive's active caption, which no capture shows, follows its sampled Start
  menu header the way Silver's does, with a matching frame. Text on these pale parts is dark: XP drew
  white with a shadow at under 2:1.
- `winxp-luna` sliders are XP trackbars, sampled at 200% from a genuine Volume Control: a 4px
  groove and an 11×21 thumb with a `#f3f3ef` face, `#778892` edge and green ends (turned for
  `.is-vertical`).
- `winxp-luna` Start menu measured from a genuine 1:1 XP Start menu (282×354): 141px columns,
  programs every 30px, places every 24px (XP: 22px; 24px is the minimum target size), a 48px header
  with a 38px picture, a 30px footer; long names wrap as XP's do. Replaces the earlier ~380px menu,
  which was sized from a capture of unknown scale.
- Desktop: while the Start menu is open every window is inactive, as in XP, where the menu takes
  focus.
- Gallery Explorer windows from a genuine capture at 200%: the task pane and content run to the frame,
  section headings are bold over a 1px rule fading from the light caption blue, items are Tiles (48px
  icons in XP), and My Computer has XP's Standard Buttons band (round Back / Forward, Search) and an
  Address bar. `winxp-luna` toolbars use XP's `#f0eee2` → `#efecdc` rebar band.
- `winxp-luna` Start menu at XP's size: 11px text, 32px program icons, 24px place and footer icons,
  two ~190px columns, a 64px header with a 48px picture.
- `winxp-luna` inactive title bar and Explorer task pane sampled from a genuine XP capture: the
  inactive caption runs from a `#9bb6ea` lip through `#7a96df` to `#82a9e9`; the task pane is
  `#7ba2e7` → `#6375d6` with `#d6dff7` groups, white-to-`#c6d3f7` headers and `#215dc6` links.
- In the `.app` shell the toast region starts below the app bar (#68 R-A7).
- Breadcrumb separators use `--muted` and follow the app bar's text colour (#68 R-A1).
- Editing cells take `--cell-editor-font-size/-pad-x/-arrow-space` and style controls inside an
  `.input-group` (#68 R-A2, R-A3).
- `.otp` has its natural width in a flex row (#68 M-A3); `.connection` lamps scale with the
  text (`--connection-lamp-size`, #68 D-A4); a read-only `.schedule-item` is no longer a touch
  target (#68 D-A9); `--gauge-linear-label-room` follows the label size (#68 D-A8).
- CONTRACT: `.grid-sm`/`.grid-lg` set the column minimum (the docs said gap), popovers shared
  by many triggers (`showPopover({ source })`), small forms in a `.dropdown`.
- `.accordion-panel` text is `--text` (was `--muted`); `--accordion-panel-fg` sets it (#68 M-A7).
- The v4 codemod (`scripts/migrate-v4.py`, `scripts/v4-rename-map.json`) is retired;
  `docs/MIGRATING-v4.md` shows how to run it from the v5.3.0 tag.
- `dashboard.html` previews its live-data scenarios with a `.toggle-group` of radios and `:has()`;
  `assets/js/dashboard-demo.js` is gone, so the page loads only `theme-loader.js` and `tint.js`.
- `components-tables.html` selects rows from their checkboxes with CSS alone; its row-selection script is gone.
- Scripts share one copy of the colour helpers: `check.py` and `build_emails.py` use
  `build_manifest.contrast` / `resolve_color` and `cssparse.split_top`.

### Fixed
- **Taskbar:** the window in front is marked on the taskbar, on load and as you switch. The rule never applied before, in any theme. Themes without their own active style get an underline.
- **Contrast, second pass:** all demo pages were measured in every theme and variant. Lit mixer keys, waveform region labels, tape readouts, throttle and phase-meter scales, transport keys, column counts and live text on coloured headers and status bars now read at 4.5:1 or better. Lit keys pick a black or white label unless the theme names one.
- **Progress rings:** drawn again in every theme. A theme with a gradient progress fill, such as the superheroes, showed the number with no ring. Fill and track now accept both solid colours and gradients.
- **Long option labels:** inside the app shell, a narrow `.select` with a long label no longer makes the page scroll sideways in Safari.
- **Bypassed effects:** marked with a dashed border instead of being faded, so their labels stay readable.
- **Audit tools:** `a11y_audit.mjs` and `v5_audit.mjs` check a variant on the pages you name with `--page`, where they could report success after checking nothing. `screenshot_themes.py` captures a requested variant, refuses an incomplete baseline, and takes `--workers`.
- **Mentions:** the coloured chip no longer covers the bottom of the line above.
- **Mixer in the other colour scheme:** the dark variants of `minimal`, `neobrutalism`, `editorial` and `liquid-glass`, and the light `catppuccin~latte`, kept the opposite variant's mixer strips, with labels too faint to read. Each now has a console in its own colours.
- **Contrast:** about 60 themes and variants had state, link or badge text below 4.5:1. Also fixed: code diffs, JSON inspector, highlighted text, chips, calendar selection, toolbars and small print on coloured status bars.
- **Windows:** resizing stops at the desktop edge, Always On Top stays on top, and split dividers move from the size on screen.
- **Desktop:** Enter opens the selected task, a tint set in a window reaches the desktop and back, and phone home-screen status bars are readable on light wallpapers.
- **Winamp:** opened files play to their real end, and the playlist marks the current track for screen readers.
- Carousels work right to left; the token inspector reads `grad` angles; the service worker only answers from its own cache.
- **Start menu:** no longer scrolls. On phones and short screens an open submenu takes the menu over (its own item stays on top to go back); short, wide screens get two columns, and long side lists split into columns.
- **Dragging windows:** a press on the title text no longer ends a touch drag, press-and-hold then drag moves windows and icons, and a window can hang past the side and bottom edges with part of its title bar left to grab. Windows on the desktop page open clear of the icons, including Mac-style right-aligned icons (`aqua`, `imac-g3`, `liquid-glass`), while `adwaita` keeps its icons on the left.
- **Desktop accessibility:** `.os-lbl` stays in the accessibility tree when replaced by OS-native `::after` labels, so desktop icon radios keep accessible names in Mac, iOS, Linux and sci-fi OS themes.
- **Covered text:** fixed text hidden or cut by other elements, mainly double-height headings in `teletext`, page layouts without a rail in `lcars` and `international-rescue`, ribbons, overlay cards, media markers, mixer strips, maps and the signage page on phones. Also labelled switches in the iOS, `liquid-glass` and `cyberpunk-2077` themes, clipped nested menus and stacked panel titles in `ios-flat`, the Finder tree in `imac-g3`, `.compare` in `tron`, and opened Start menu lists in `win7-aero` on touch.
- **LCARS:** every demo page checked against the theme's own design rules. Labels, chips, avatars, calendar and Gantt bars, warning lights, pads and mixer keys are solid colour blocks with black text, where some were outlined or too dim to read. On phones the desktop clock and tray no longer sit on the colour strip, the selected home icon is visible, page titles are shown in full and the menu fits one line. Also fixed: desktop icons cut by the frame, clipped titles and floating button labels, unreadable limit counts, cancelled events and finished tasks, and floating labels under the field cap.
- Phone layout: no sideways scrolling on the signage, `teletext` and `nokia-3310` desktop pages.
- **Offline cache (`sw.js`, `assets/js/pwa.js`):** Updating the service worker or pressing "Clear Offline Cache" now deletes only `os-shell-cache-*`, not the caches of other projects on the same origin.
- **Task Manager (`assets/js/desktop-apps.js`):** The selected task or process stays with its window when another window closes, so End Task / End Process can no longer hit a different one. Rows are keyboard operable (Tab, arrows, Enter/Space) and keep focus through the live refresh. Removed the inert "Minimize On Use" and "Hide When Minimized" items.
- **Terminal and Calculator:** `taskkill` without a title prints its usage instead of closing the first window; `%` keeps the pending sum (`50 + 10 % + 1` is `51.1`, not `1.1`).
- **Desktop theme sync:** A theme picked inside the `components.html` window now reaches the desktop.
- Removed the unused fallback terminal, context menu and task table from the desktop page. `theme-loader.js` loads `window.js` for touch submenus instead of carrying a second copy.
- Renamed `--vu-radius` to `--vu-corner` across 47 themes to restore VU meter arcs (`core/components/metering.css`), changed unitless `--app-padding: 0` / `--dock-gap-below: 0` declarations to `0px` across 12 themes to fix `calc()` invalidation, added an `icon-sliders` fallback symbol (`assets/icons/icons.svg`), and switched `desktop.html` Task Manager icons to `#icon-activity` + inline icon sprite updates in `renderDir()`.
- Fixed OS shell fidelity across `win7-aero`, `winxp-luna`, `windows95`, `aqua`, `liquid-glass`, `ios-flat`, `lcars`, `windows-live`, and `wmp11`: `Selawik` vertical font metrics inside `<select>` controls, Aero glass Start menu columns + Control Panel styling, `.btn-icon` / `.modal-footer` min-width/height scoping, Start menu item alignment specificity (`core/components/desktop.css`), single-line `.start-menu` item spans, pinned Display Properties modal footers, Aqua mobile topbar spacing, Liquid Glass desktop shell overrides, and 4-column `100dvh` mobile home grids with single-line ellipsis labels and unclipped bottom docks.
- Unified `display-prefs` `"standard"` contrast normalization and `"accent"` key persistence across `assets/js/prefs.js`, `assets/js/tint.js`, and `assets/js/theme-loader.js`, and synced `.taskbar-task.is-active` across `.desktop` in `assets/js/window.js`.
- Fixed `<main class="desktop-screen">` collapsing to a `0px` implicit column on `901–1024px` touch viewports (`core/layout.css` tablet grid rule), clamped off-stage desktop windows inside `.desktop-screen`, preserved bottom/inline safe-area insets on taskbar themes (`core/components/desktop.css`, `winxp-luna`, `win7-aero`, `windows95`, `msdos`), and avoided 3-row `.demo-topbar` wrapping on wide touch devices (`assets/css/demo.css`).
- Fixed `winxp-luna` full-bleed desktop chrome, top/bottom/side safe-area bleeding on the titlebar, Start button, and cyan notification tray (plus tray icon contrast and refined Bliss clouds), fixed `Themes (87)` button flex gap spacing and `theme-color` syncing in `gallery.html` / `assets/js/theme-loader.js`.
- Hoisted theme icon SVG gradients with fallback paint colors in `scripts/build_icons.py`, mounted gradient sprites inline in `assets/js/theme-loader.js` so WebKit/Safari renders filled glossy icons instead of hollow outlines, and raised/clamped newly opened desktop windows while dismissing the Start menu in `assets/js/window.js`.
- Escaped/DOM-built new cue rows in `soundmixer.html` (preventing HTML injection in cue names), kept per-theme links intact when switching themes in `gallery.html`, fixed `desktop.html` context menu `inset` shorthand order and terminal unknown-theme lookup, and preserved palette variants on reload in `components.html` compare mode.
- Fixed standalone `[data-drag]` modal stacking (`modalZ > 1500` in `assets/js/window.js`), West/North window resize clamping without shifting opposite edges, and skipping `clamp()` on `.desktop-window` in phone `home` mode so unfolding a foldable device preserves desktop coordinates.
- Fixed `assets/js/controls.js` keyboard arrow stepping on `.is-bipolar` sliders (2% center detent no longer traps `ArrowLeft`/`ArrowRight`), replaced the per-move global `.waveform` DOM scan, and guarded orphan `.param-reset` clicks.
- Prevented `assets/js/prefs.js` and `assets/js/theme-loader.js` from overwriting each other's `display-prefs` keys, cleaned up repeated `playSplash()` timers, rejected invalid/empty slugs in `theme-loader.js`, and fixed inclusive `MM-DD` date ranges and `#theme-link` stylesheet updates in `assets/js/schedule.js`.
- Defined `--z-popover: 1060` in `core/core.css` (with fallback in `core/components/surfaces.css`), fixed `.app-status` placement inside tri-fold horizontal layout (`@media (horizontal-viewport-segments: 3)` in `core/layout.css`), restored a `:focus-within` ring on `.terminal-prompt`, and enforced 44px coarse-pointer target sizing on `.tint-picker`.
- Hardened `scripts/radio_state.py` (ignore `.is-active` inside declaration blocks) and `scripts/motion_always.py` (clean compound `@media` clauses), and resolved `Extends:` inheritance in `scripts/build_manifest.py`, `scripts/build_emails.py`, `scripts/build_favicons.py`, and `scripts/check.py`.
- Core spacing & cascade fixes across all 54 themes:
  - Scoped `.stack`/`.cluster`/`.grid` child margin reset to `:where(.stack, .cluster, .grid) > :not(.panel-header, .modal-header, .modal-footer, .divider)` so `class="panel stack"` / `class="modal stack"` no longer detach headers/footers or strip `.divider` margins.
  - Changed `.stack-sm`/`.stack-lg`/`.cluster-sm`/`.cluster-lg`/`.grid-gap-sm`/`.grid-gap-lg` to set `gap` directly instead of inheriting custom properties into nested containers.
  - Added default bottom margin (`--tabs-margin-end`, `var(--space-s)`) to standalone `.tabs` (kept `0` inside `.tabset`), `flex-wrap: wrap; max-inline-size: 100%` + `white-space: nowrap` on `.segmented`/`.segmented-item`, roomier `.accordion-trigger`/`.accordion-panel` padding, `env(safe-area-inset-bottom)` on `.sticky-bottom`, and `--surface-pad`-scaled `.modal-footer` top margin.
  - Per-theme spacing fixes: `liquid-glass` `.modal-header` uses `var(--surface-pad)`, `teenage-engineering` & `bloomberg` main/panel padding, `winxp-luna`/`alienware` headerless modal top padding & `--surface-pad`, and `lcars` `.panel-header` button vertical padding.
- `.app-bar` and `.app-status` now respect `env(safe-area-inset-*)` (`top` + `left`/`right`
  on `.app-bar`, `bottom` + `left`/`right` on `.app-status`), including cover-screen
  (`<= 360px`), sticky/fixed, and mobile desktop bar layouts, so bars clear the iPhone
  status bar / Dynamic Island, landscape notches, and home indicator under `viewport-fit=cover`.
  Per-side `--app-bar-pad-*` and `--app-status-pad-*` tokens keep safe-area insets automatically
  across all built-in themes while preserving `--app-bar-padding` / `--app-status-padding`
  shorthand compatibility.
- Keep the first digit visible after filling an OTP, align default modal titles
  with their content, and let maximized native dialogs and popovers fill the
  viewport (#72).
- Rendered checks verify the requested stylesheet and palette variant, and stop before
  measuring or saving screenshots when theme preparation fails. Accessibility `--blame`
  also fails on check errors; failed captures leave accepted baselines unchanged.
- Core regression runs use private temporary fixtures, so parallel checks cannot overwrite
  or delete each other's pages.
- Committed audio parameter number edits follow their slider's bounds and step without
  interrupting partial typing. Waveform edges honor the native default step of one.
- Local pack validation checks every theme selector and rejects disguised imports and
  asset requests. Unsupported CSS escapes and `image-set()` are documented in
  [`docs/theme-packs.md`](docs/theme-packs.md); numeric manifest slugs are rejected.
- `nesting.html`: the always-open three-level context menu has room below it and opens its
  submenus towards the inside, so on a phone it no longer spills over the status bar's Save button.
- `.now-playing` docked in `.app` on a phone: the shell holds the screen height and `.app-main`
  scrolls above the bar, so the bar never covers the last visible track row.
- Closable tabs: the documented `.tabs.is-scroll` markup puts the tabs in an inner
  `.tabs[role="tablist"]` (laid out with `display: contents`) and keeps `.tab-add` outside it, with
  pointer-only close buttons `aria-hidden`, so the tablist owns only tabs.
- Demo pages: labelled buttons include their visible text in the accessible name (`.clip`, track
  play buttons, cockpit `RNG±` keys, the comment pin), presence and account buttons name themselves
  with visually hidden text, `.compass-strip` and `.heatmap` items in a `role="img"` list are
  `role="none"`, and the scrolling sticky-header demo in `components.html` is keyboard-focusable.
- `.taskbar-tray` shrinks on a narrow bar and its text readouts truncate instead of running to the
  bar's edge; `.taskbar-start` reaches `--tap-min` wide on touch tiers.
- The demo pages' theme picker shows the selected palette variant for `?theme=slug~variant`, and
  falls back to the base theme for an unknown variant instead of showing a blank value.
- `components.html`: the Uploads window's minimise, maximise and close buttons are direct children
  of `.modal-header` (the documented window pattern), so they take the title bar's colour.
- Windows XP (Luna) and the themes built on it (Alienware, Windows 7 Aero): group-box captions
  get 4px above and below, so their text no longer touches the caption box; the page behind the
  window paints `--desktop-bg`, so a child's own desktop replaces Bliss; and the app bar's ghost
  buttons, breadcrumbs and nav text follow `--app-bar-fg`, so light title bars (Alienware Invader
  and AlienMorph, Luna Olive, Aero) no longer get a white bell icon.
- `.icon` is `inline-block`: an icon before text in a block (a `.dropdown-item`, an `.alert`, a
  modal title, a label) stayed on its own line because the reset makes every `svg` a block.
- `.context-menu-item` keeps a leading icon beside its label (it was pushed to the opposite edge);
  only a trailing `<kbd>` or submenu arrow goes to the end.
- Anchored `.dropdown`, `.popover` and `.context-menu` stay on screen when neither side has room:
  they take the roomier side and scroll, so the inline flip still applies.
- A table row that is both `.is-selected` and `.is-active` keeps its selection fill.
- `blue-future` and `xbmc`: selected table rows are a clearly stronger tint than stripes.
- Console group in every theme, not only `proseries`: aux sends, dynamics curves, the assignable
  panel, the graphic EQ, the patchbay, faceplate displays and the rack's head strip fell back to the
  ProSeries navy, blue and grey, so they looked the same in all 46 themes (blue curves on Windows 95,
  black sends on Barbie, light grey GEQ on Matrix). They now fall back to the theme's own surfaces,
  input wells, keys, accent and `--eq-*` tokens; `proseries` sets the console's colours as tokens and
  looks as before. New optional tokens: `--assignable-shadow`, `--assignable-key-shadow`,
  `--patch-device-fg`, `--patch-name-bg`/`-fg`, `--patch-point-border`, `--patch-jack`,
  `--rack-head-bg` (see [`docs/components/console.md`](docs/components/console.md)).
- A channel tag's number (`.scribble[data-tag] .scribble-num`) takes the tag's own text colour instead
  of the theme's muted grey, which was unreadable on light tags.
- `proseries.html` in other themes: the active page key, title-bar scene and tap-tempo boxes, channel
  sidebar, scene list, effect unit housings, home tiles, routing boxes and the big mute key now use the
  theme's tokens (the active key had no colour at all outside ProSeries; the tap-tempo text was dark on
  black in light themes). ProSeries keeps its own colours.
- Console keys and badges in a panel header stay readable in `international-rescue`, `msdos`,
  `teletext` and `ios-skeuomorphic` (they took the header's light caption colour on a light key, or
  black on Teletext's black badges in the Sound mixer demo).
- `winamp-classic`: recoloured from neutral steel grey to the 2.x base skin's indigo-grey chassis
  (`#32324f` face, `#1b1b2b` shadow), sampled from `references/winamp-classic/WinAmp_5.9.2,_Windows_10.png`.
  Push buttons are the base skin's pale silver-blue keys with dark labels, the default button reads as
  the LCD (green on black), and the selected table row is the playlist's `#0000FF` (webamp's base-skin
  `pledit` values). The README no longer calls that capture a Vista-glass skin.
- `aqua`: title bar, traffic lights and buttons now match a lossless Snow Leopard capture
  (`references/aqua/31db2b68338d1ae9.png`, measured in its `RESEARCH.md`). The app bar is the grey
  `#cdcdcd`→`#a8a8a8` title bar with near-black text; the traffic lights are 14px discs on a 21px
  pitch with dark rims, a specular cap and bodies that lighten downward; push buttons are the
  flat-topped grey gel that lightens to white at the bottom; the default button is the pale blue gel
  with a black label instead of a saturated blue with white text.
- `windows95`: bevels now match a lossless Windows 95 capture (`references/windows95/dialog-font.png`,
  measured pixel by pixel; table in its `RESEARCH.md`). Buttons, inputs, panels, cards, toasts, keys
  and the content well draw 95's 2px edge (white then face on the top-left, `#808080` then black on
  the bottom-right; sunken fields `#808080`/black over `#c0c0c0`/white) instead of 98's 3px edge
  with a `#dfdfdf` inner line. The README no longer calls the title bar a gradient: it is flat navy.
- `win7-aero` icons inside a window (not on the wallpaper) are black-labelled with blue glyphs, as in
  Windows 7's Explorer; their selected labels were white on pale blue (1.2:1).
- `winxp-luna` Olive Green and Zune badges on their accent tint now pass 4.5:1 (`--accent-text`).
- Start menu: "All Programs" stays on one line in the two-column layout (its columns-only "All "
  span was stacked above "Programs").
- `winxp-luna` no longer extends `windows95`. Since v5.2.0 the inherited 95 rules drew raised 95
  bevels on every XP button, panel, card, alert, dropdown, menu, popover and close button, hid the
  Quick Launch area, and gave theme switches 95's BSOD exit. `win7-aero` still extends `winxp-luna`.
- `ios-flat` toasts: white, shadowed text inherited from `ios-skeuomorphic` on the light banner.
- TimerPi end-to-end theme bugs (#71):
  - `ios-flat` and `liquid-glass` no longer carry their parents' chrome (they use
    `Inherit: none`): no black status-bar bezel, brand on its own row or overlapping nav
    items in `liquid-glass`'s capsule bar; no navy alert inks, "Done" close pill or embossed
    labels on its light modals; no white embossed breadcrumbs, steel panel headers, white
    selected rows or black tab bar in `ios-flat`.
  - `liquid-glass`: a toolbar that wraps or grows no longer covers the top of the page, and
    `--app-rail-display: none` on `.app` hides the decorative sidebar.
  - `ios-skeuomorphic`: the tab bar's white inks sit on its black `.tabs` bar, not the root.
  - `blue-future`, `bloomberg`: `.status-idle` no longer reads as ready (green, accent-2).
  - Tinted and black buttons labelled in the accent (`bloomberg`, `cyber-goth`, `matrix`,
    `nerv`, `pipboy`, `prometheus`, `tron`, `winamp-classic`) read `--accent-text`, so an app
    that sets its own `--accent` keeps legible labels.
  - `imac-g3`: the default button label is white (it was ~2.3:1 dark teal on the clear gloss);
    placeholders and floating labels in the white input well are dark teal, not white.
  - `hot-wheels`: status text sits on solid black chips over the checkered strip.
  - `steampunk`: the readout's dial needle is drawn in the left padding, not across the digits.
  - On `html[data-surface="signage"]` the XL gutter art (teletext's edge blocks on a 1920px TV)
    and `vaporwave`'s corner sun emblem stand down.
- `scripts/build.sh` orders the component groups the same under every locale (a C-locale build
  put `media-devices.css` before `media.css`).
- `test/feature_extensions_browser.mjs` passes again: scoped splash locators, cleared the
  corrupt-storage fixture, and reset scroll before each drag on the feedback stage.

- `winxp-luna`: radios and checkboxes are 13px Luna glyphs again (touch sizing had stretched them
  into ovals; the wrapping `.check` label keeps the hit area), and a primary button is XP's default
  button: the plain Luna face and navy border with the blue inner glow.
- `win7-aero`: the glass title bar has a z-index, so dropdowns and notification popovers opened from
  it are no longer painted under the blurred content area.
- Touch targets and spacing from the blue-future audit (failing page runs 30 → 4): `.badge-button`s,
  scrollspy links and console `.key`s reach `--tap-min` wide; channel-strip keys and reaction chips
  sit 8px apart on touch tiers and vertical sliders grow to touch width; links and buttons in a
  `.toast` are full-size targets; a `.check` holding a `.visually-hidden` name is positioned so the
  name cannot widen a scrolling table; `.transport` wraps; `.divide-y` children, scribble strips and
  `.scrollspy-nav` get inner padding. Still flagged on blue-future: an unbreakable button label on
  `nesting.html`, a taskbar tray at phone width, and text in a sideways-scrolling nav.

- A `.btn-go` in the app bar no longer vanishes on themes whose bar is painted in the accent
  (material, windows95, nokia-3310, msdos, weyland-yutani, lego-classic and 30 more theme/variant
  pairs measured 1.0–3.7:1): unless the theme styles its GO, it takes the bar's text colour.
  `scripts/check.py` fails an unfilled GO under 4.5:1 on the bar.
- Plain text in the app bar (a clock, a title) follows the bar instead of the page: it falls back
  to `--nav-item-fg` when a theme sets no `--app-bar-fg`. lego-classic's bar text goes from 2.5:1
  to 6.9:1.
- `liquid-glass`: from 901 to 1100px the sidebar slims from 12rem to 5rem, so the window keeps
  its width at the narrow end of the desktop tier.
- `components.html`: the text input's accessible name was 50 lines of tag-stripped page text (an
  unclosed `aria-label`); `fleet.html` declared the `pin-VAN-12` popover twice.
  `scripts/check.py` now fails duplicate ids and text attributes that span lines in the demo pages.

### Removed
- `data-eq-show="pre"`: superseded by the `data-rta-view` radios.

## v5.3.0 — metering, tape-deck components and button hierarchy (2026-10-07)

Compatible feature release; the theme contract remains v4.

### Added

- **Metering and EQ** (`core/components/metering.css`,
  [docs](docs/components/metering.md), `metering.html`): `.vu` analogue
  VU/PPM needle meters (backlit paper or theme face, peak LED, 300 ms
  ballistics via `@property`), `.ledbar` segmented bargraphs (ghosted unlit
  segments, reference band, peak hold, overs) and `.ledarc` arc loudness
  meters with a CSS-only Peak/Overs/Mode panel; a VFD look (`.is-vfd`,
  `.vfd`, theme opt-in `--meter-style: vfd`, set in blue-future); and
  `.eq-graph`, a parametric EQ with log grid, spectrogram and 31-band RTA
  overlays and selectable band handles. The sound mixer's EQ and master
  strip use them.
- **EQ analyser controls** (`.eq-editor`, all radios and checkboxes): a
  linked Pre / Pre + Post / Post RTA selector, 30 / 60 dB range, slow /
  med / fast decay (bars ease over `--rta-decay`), and Peak, RMS, Avg,
  Peak/RMS and Peak/Avg detectors (`--v`, `--avg`, `--peak` per band). The
  pre RTA now draws bars and peak caps too; both RTA layers sit at 75%
  behind the EQ curve and handles. The spectrogram shows the pre or post
  signal (a switch) on a five-step colour scale (signal, low, medium,
  high, peak) from each theme's own palette (`--spectro-*`; blue-future:
  cyan, green, yellow, amber, red), with Scale, Mono and Thermal presets.
- **Tape-recorder components (#66, for pi9696):**
  - `.seg7` seven-segment digits (`<i data-d="3">`, ghost segments,
    `--seg7-skew`, lit/unlit tokens), standalone, in the `.media-deck` head
    window, or behind VFD glass. The VFD gains `--vfd-glow`,
    `--vfd-brightness` and `--vfd-ghost(-opacity)`; cassette-futurism and
    steampunk glow amber.
  - `.transport-keys` (Rec/Stop/Play/Pause lamp keys on `.key`): Play
    flashes at 2 Hz while paused and is steady with a dashed edge under
    reduced motion. `.media-deck` states also follow checked transport
    radios, so decks need no JavaScript.
  - `[data-lamp]` deck lamps with `--deck-lamp-r` and a larger, glowing
    record lamp; the `.deck-hud` lamp band; `[data-when]` state text.
  - `core/components/graphs.css` ([docs](docs/components/graphs.md)):
    `.graph-grid`/`.graph-card` small-multiple telemetry graphs, uPlot DOM
    hooks plus a token snippet, and a `.system-pane` above the status
    footer. `media-decks.html` is now a JavaScript-free tape-recorder demo.
- **`.btn-tertiary`**: a third emphasis level in core (accent text, no fill
  or border until hover), and `--btn-font-size` for the label size. In the
  app bar it follows the bar's text colour like secondary.

### Changed

- **blue-future button hierarchy:** primary is a solid 80% accent with
  black text at 1.1em; secondary is tinted (accent text and border over a
  25% fill, 40% and a matching glow on hover); tertiary is the accent
  outline with no fill until hover. Danger and success are tinted in red
  (text lifted to `#ff7a8f` for 4.5:1) and green; plain buttons use the
  text colour.
- The demo menu lists Audio components, Media decks and Signature navigation
  patterns on every page.

### Fixed

- **Cross-theme polish** from the showcase pages: `.tag-remove` gets a real
  24px target; mention and avatar ink meet 4.5:1 in every theme; menubar
  items, toggles, tabs, segments, breadcrumbs, badge buttons and colour
  wells reach the touch minimum; boxed gauge readouts are padded and LCARS
  readouts are no longer oversized; an app-bar menubar takes the bar's text
  colour; stacked and frozen selected rows follow checked rows; hot-wheels
  toggles, windows95/win7 tabs and nav-brand chips fixed; `.carousel` gets a
  CSS `::scroll-marker` / `::scroll-button()` enhancement where supported.

## v5.2.0 — theme families and authoring tools (2026-10-05)

Compatible feature release; the theme contract remains v4.

- Add cursor role tokens and a documented optional cursor pack format.
- Add build-time theme inheritance for Windows and iOS families.
- Add a local box-selection theme feedback page with JSON export.
- Keep foldable layout detection in CSS and reduce the posture script to a
  metadata bridge; defer performance budgets from the default quality gate.
- Hardened theme build tools against invalid slugs, path traversal, and shell
  interpolation; the review gate now builds before reading variant metadata
  and runs under macOS's system Bash. Guarded empty carousels and zero-span
  mixer controls.

- **Media decks.** Added a theme-token `.media-deck` component with Pi9696's
  reel-to-reel plate and reel/tape motion, plus vinyl, portable cassette and
  MiniDisc examples. Play/record/pause states honor reduced motion; see
  `media-decks.html`, `docs/components/media-devices.md` and
  `THIRD_PARTY_NOTICES.md`.

- **Audio control coverage.** AudioCN's audio showcase now includes a
  two-track waveform timeline composed from existing waveform, transport,
  scrubber and mute/solo controls. The guide marks editing gestures and
  timeline synchronization as app responsibilities.

- More cockpits: `cockpit-boat.html` (chart plotter with AIS, radar with
  EBL/VRM, wind, depth, twin engines, VHF with guarded DSC),
  `cockpit-submarine.html` (sonar waterfall, passive bearings, periscope,
  "Christmas tree" board, torpedo tubes, depth orders) and
  `cockpit-spaceship.html` (orbit display, 8-ball, RCS quads, docking camera,
  burn timer, guarded abort). `vehicles.css` adds `.radar-line`,
  `.radar-vrm`, `.ownship`, `.dial-bug`, `.annunciator-switch`, a CSS-only
  `.waterfall` and an `.orbit` diagram.

- New apps, all JavaScript-free: `smart-home.html` (tablet-first wall
  panel: scenes and room filter via `:has()`, alarm confirm, cameras,
  energy), `inventory.html` (location tree, asset table with kit rows,
  CSS-only selection and bulk bar, barcode, check-out, maintenance,
  purchase-order kanban) and `fleet.html` (map with shaped status pins and
  routes, vehicle master-detail, runs gantt, deliveries kanban, exceptions,
  dispatch notes). New group `core/components/ops.css`
  ([docs](docs/components/ops.md)). Aqua's zebra stripe no longer covers a
  checkbox-selected row.

- **Live data and dashboards** (`core/components/live.css`,
  [docs](docs/components/live.md)): the PLAN §18 live-data states
  (`.is-updated`, `.is-up`/`.is-down`, `.is-stale` + `data-age`,
  `.connection[data-state]`, `time.updated`, `.feed`, `.depth-bar`) and the
  `.dashboard` widget grid with a CSS-only edit mode.
- New apps: `mission-control.html` (launch clock with hold/recycle, go/no-go
  poll, ground track, telemetry) and `trading.html` (watchlist with live
  ticks and stale rows, depth, order ticket, sector map, positions, news
  feed), both JavaScript-free. LCARS buttons now reach the touch minimum.

- **Desktop shell** (`desktop.html`, `core/components/desktop.css`,
  [docs](docs/components/desktop.md)): one markup renders as a Windows 95/XP/7
  taskbar desktop with a cascading Start menu, a Mac OS X menu bar and
  magnifying Dock (aqua), or an iOS home screen (ios-flat,
  ios-skeuomorphic). Windows open, minimise, maximise, close and come to
  the front with radios and `:has()`, no JavaScript. `--desktop-shell`
  picks the arrangement per theme; every theme becomes a touch home screen
  on phones. Desktop blocks in windows95, winxp-luna, win7-aero, aqua,
  ios-flat, ios-skeuomorphic and liquid-glass. Tree rows get a little more
  vertical padding.

- **Vehicle cockpits** (CSS only, all 45 themes): `cockpit-car.html`
  (cluster, centre display, gear selector), `cockpit-plane.html` (overhead
  annunciators, autopilot, PFD, ND, EICAS, levers, checklists) and
  `cockpit-jet.html` (HUD, soft-key MFDs, radar warning, guarded master
  arm). New group `core/components/vehicles.css`
  ([docs](docs/components/vehicles.md)): `.attitude`, `.tape`, `.radar`,
  `.annunciator`, `.telltale`, `.tyres`, `.mfd`, `.guard`, `.checklist`,
  `.throttle`, `.pfd`, `.flight-hud`.
- Demo pages open in their own `data-theme` when no theme was picked
  (they used to fall back to the first theme alphabetically), and
  `v5_audit.mjs` covers every example page.

- **Demo apps rebuilt as v5 showcases.**
  - Dashboard: SVG `.chart`, sparklines, donut, heatmap, an editable orders
    table that stacks into cards on phones with a `.bulk-bar`, and a popover
    `.command` palette.
  - Power station: dial, arc and linear gauges, a lamp annunciator, a
    timeline and `dl.props`.
  - Support desk and team chat: presence, mentions, the notification centre,
    `.tag-input`, a native-datalist combobox, `.progress-ring`, checkbox
    reactions and a nested popover context menu.
  - Sound mixer: a `.waveform`/`.scrubber` deck and toggle groups. Marketing:
    `.card.has-media`, a `.prose` teaser and pricing links.
  - Page JavaScript removed: `carousel.js` (dashboard, marketing) and the
    inline scripts; only the mixer keeps `controls.js` for its knobs.
  - Every example page shares one sectioned `ul.menubar` written by
    `scripts/demo_nav.py`.
- **CSS-only row selection:** a table row is selected (every theme's
  selected look) when the checkbox in its first cell is checked, and a
  `.bulk-bar` before the table shows while any is. Stacked tables keep the
  selection cell full width. Menubar docs use `role="none"` on every `li`.

- **Theme identity: favicons, share cards, icon coverage.**
  - `scripts/build_favicons.py`: per-theme SVG favicon, maskable icon and
    PNG app icons (180/192/512) in `dist/favicons/`; the demo loader swaps
    the tab icon with the theme.
  - `share-card.html`: a 1200×630 Open Graph image template in any theme.
  - `assets/icons/core-set.txt` defines the 178-icon core UI set;
    `build_icons.py` reports each theme's coverage ("icon complete").
    **All 45 themes are now icon complete**: 21 themes got full sets drawn
    in their own style, 24 had their partial sets topped up to match. Each
    theme README has an "Icons" section with its style rules.

- New theme `cyberpunk-2077` (inspired by the game's menus and HUD): coral-red
  condensed caps on near-black maroon, cyan for live and selected state,
  cut-corner frames drawn in the background, netrunner breach-grid tables,
  glowing angled HUD bars, an [ESC] key-cap modal close, glitch only under
  full motion. Vendors Rajdhani Medium and Bold (OFL). 15 references in
  `references/cyberpunk-2077/`.

- New theme `teenage-engineering` (inspired by the OP-1 / OP-1 field / OP-Z;
  no marks): off-white aluminium keys around one dark display window
  (readouts, meters, gauges, charts, code, toasts, status strip), the four
  encoder colours cycling through knobs, tab dots, slider thumbs and chart
  series; `.knob` is a flat slotted encoder cap. Grille-and-encoder rail,
  black selected states and close key, XL gutters continue the key bed.
  10 Commons references in `references/teenage-engineering/`.

- New theme `motorsport-telemetry`: pit-wall and broadcast timing graphics on
  carbon, with a painted timing-tower rail, rev-light strip, sector-coloured
  selection, tyre-compound badge chips, a rev-counter dial gauge, a
  validated chart palette and telemetry-trace XL gutter art. Vendors
  Titillium Web (OFL). 14 references in `references/motorsport-telemetry/`.

- **v5 kits, emails, scheduling and quality tooling.**
  - New component groups with pages and docs: social (`components-social.html`),
    game HUD (`hud.html`: overlay regions, resource bars with damage trail,
    minimap, quest tracker, hotbar/inventory slots with cooldown and
    `data-rarity`, floating numbers, achievement toast, key/gamepad prompts)
    and productivity (`planner.html`: kanban, month/week/day calendar,
    Gantt timeline with dependency links, schedule list) and media
    (`player.html`: track list, now-playing bar and mini player, scrubber,
    volume and waveform with JS-free played fill, CSS-only repeat
    off/all/one, album grid, lyrics, queue).
  - Accessibility fixes from the new axe audit: `.slider.is-range` inputs
    span the full touch target, the nested-menu pattern in CONTRACT.md
    marks wrapper `<li>`s `role="none"`, blue-future's `--muted` reaches
    4.5:1 on every surface.
  - Prose and page templates: `.prose` (`components-prose.html`) styles
    class-less Markdown with a library-neutral `--code-*` palette and
    callouts; six no-JS templates (sign in, settings, master–detail, inbox,
    onboarding wizard, pricing) in `docs/templates.md`.
  - `.tabset` now hides the unchosen panels instead of setting
    `display: block` on the chosen one, so a panel can be a `.stack` or a
    grid.
  - Links in running text (class-less `a` in `p`, `li`, `dd`, `td`,
    `blockquote`, `figcaption`, `small`) are underlined in every theme
    (WCAG 1.4.1).
  - Read-only editable cells use `td.is-readonly` (`aria-readonly` is
    still styled, for `role="grid"` tables); selected Gantt rows use
    `.is-selected`; cancelled calendar events keep readable text
    (`--calendar-event-cancelled-fg`).
  - Demo pages: `lang`, labelled controls, `role="none"` menu items,
    focusable scroll regions, table checkboxes in `label.check` (44px touch
    target), status role on spinners. blue-future gains `--danger-text`.
    axe on blue-future: 50 of 52 page runs failing → 4.
  - `scripts/v5_audit.mjs` covers the kit and template pages.
  - Core contrast fixes found by the axe sweep: `.btn-secondary` and
    `.schedule` read `--accent-text`; striped tables keep `--row-active-bg`
    on active rows; ghost buttons in table heads follow `--table-head-fg`;
    `--pending-opacity` 0.6 → 0.8; `--table-drag-opacity` (1) and
    `--kanban-drag-opacity` (1) defaults; a disabled tag input no longer
    fades its tags; live-cursor labels pick black or white by lightness;
    `.countdown` reads `--readout-bg`; the default code `function` colour
    leans on `--text`.
  - Breadcrumbs in the app bar take the bar's ink (`--app-bar-fg`);
    footnote back-links in `.prose` are underlined like other text links.
  - Selected list items default to `--text` (not the inherited colour),
    readouts read `--accent-text`, and track meta on a selected row follows
    the row ink (`--track-meta-fg-active`).
  - Contrast sweep: every theme's own colour-contrast failures fixed through
    tokens (muted, status text, accent text, selected rows, tints), keeping
    each theme's palette; READMEs note changed hexes.
  - Themed transactional emails: `scripts/build_emails.py` writes six
    table-based, inline-styled emails per theme to `dist/email/<slug>/`
    (HTML + plain text), run by `build.sh`.
  - `assets/js/schedule.js` switches theme, variant or season by time of
    day or date; a user's own choice always wins.
  - Quality: `--engine chromium|firefox|webkit` on every browser script
    (`scripts/_harness.mjs`, per-engine known issues in
    `test/engine-known-issues.json`), `scripts/a11y_audit.mjs` (axe-core,
    `--blame <slug>`), size budgets in `check.py` (`--theme`, `--budgets`),
    `scripts/render_cost.mjs` (frame times under 4x CPU throttle) and
    `scripts/theme-ready.sh <slug>` running every gate. New docs:
    `docs/contributing-a-theme.md`, `docs/agent-theme-brief.md`.

- **CSS-only tabs, panes and selection; knobs; button widths; hovers.**
  - Hidden radios select list items, nav items, tabs, pagination, segmented
    items and menu items with no JS; the build (`scripts/radio_state.py`)
    gives them every theme's existing `.is-active` / `[aria-selected]`
    look. `.tabset` shows the panel for the checked tab. `.drawer[popover]`
    opens and closes with `popovertarget`.
  - Demo pages converted: tabs switch panels (ticket details as a property
    list, activity as a timeline), channel/view/ticket/cue lists select,
    drawers are popovers, menu entries are buttons, breadcrumbs link to real
    pages, and no `href="#"` remains (it scrolled to the top).
  - Knobs turn by dragging up and down (`controls.js`), their labels and
    `[data-for]` / fader readouts drag too, and the mixer's EQ curves redraw
    live from the band knobs.
  - `.toggle-btn` keeps its width when its label changes ("Rec" →
    "Recording"), and follows the theme's button padding and border so it
    lines up with buttons beside it (Windows Live, Windows 95, Liquid Glass,
    LCARS mixer transport).
  - Hover feedback added where every theme had none: accordion triggers,
    breadcrumbs, interactive list items, mixer keys; Win7 tabs light up blue
    (`--tab-bg-hover`, `--tab-border-hover`).

- **v5: six component groups, all 41 themes rolled out, integration fixes.**
  - Component groups in `core/components/` with pages and docs: tables
    (editable cells, stacked/frozen/grouped/tree tables, bulk bar),
    instruments and charts (needle gauge, compass, map, rings, donut,
    heatmap, timeline, clock, library-neutral chart contract), buttons and
    forms (19 components incl. date picker, combobox, tag input), navigation
    (menubar, tree, tab bar, sheet, rail, steps, command palette, split
    panes, keyboard layer), surfaces (image cards, draggable windows, brand
    sign-in buttons) and display settings (accessibility attributes, forced
    colours, `.prefs` + `prefs.js`, motion tokens, view-transition theme
    switching, splash, themed empty states, `404.html`). See CONTRACT.md
    "v5 component groups".
  - Every theme: v5 tiers (v4 720px queries replaced), phone and tablet
    layout fixes, XL gutter art, and a nesting pass so nested panels, cards,
    modals and drawers step down instead of repeating full decoration
    (e.g. Win7 nested title bars become group boxes, LCARS frames no longer
    collide, Aqua/Windows nested windows lose their window controls).
  - Period-correct modal close controls in every theme, with new close
    tokens (size, width, start placement); minimise/maximise follow the
    title bar's colour and group with close.
  - Core fixes found on the way: `data-accent` and `data-contrast="high"`
    now actually apply (they lost to every theme's root block); meter warn
    and peak bands are sized to the track, not the fill; switches and
    sliders get touch hit areas without changing their look; nav items
    centre their labels; `.btn` reaches the touch width; panel headers with
    controls wrap; `aria-current="page"` nav items and `aria-selected`
    table rows are styled; the tap-size rule no longer outranks components;
    a rail's tier display now beats `.app-rail:empty`; per-tier
    `--app-columns-mobile|-tablet`.
  - `scripts/v5_audit.mjs` covers the component pages and ignores inline
    chips (code, kbd, badges) in the text-to-edge check.

- **Fix: scrolling and carousels.** `.app-main` is no longer a scroll
  container (`overflow-x: clip; overflow-y: visible`). With v4's
  `overflow: auto`, anything sticking out of it (an open menu near the
  bottom) turned it into an inner scroller inside the scrolling page.
  Sticky elements inside main now stick to the screen. Carousel dots and
  prev/next no longer jump the page: `assets/js/carousel.js` scrolls only
  the carousel, steps prev/next from the current slide, and marks the
  current dot with `aria-current` (links still work without JS).

- **v5: containers and hover.** `.modal`, `.drawer` and the new opt-in `.cq`
  are size containers for `@container` rules (not `.app-main` or panels:
  a container traps fixed overlays and creates a stacking context).
  `.columns` collapses up to 900px (was 960px) and in containers narrower
  than 480px. Hover-only styles in core now sit inside
  `@media (hover: hover)`.

- **v5, slice 2: floating surfaces, nested menus, nesting fixes** (found by
  `nesting.html`).
  - `[popover]` popovers, context menus and dropdowns now open in the top
    layer correctly. v4's `position: absolute` had sent them off-screen.
    They open beside their button and flip at the screen edges where anchor
    positioning is supported. `.is-at-pointer` with `--x`/`--y` places a
    context menu at the pointer.
  - `.toast-region[popover="manual"]` works: it is hidden until shown, sits
    top-right without the browser's popover box, and appears above an open
    modal.
  - Nested `<ul>` context menus: flyouts on desktop that flip at the screen
    edge, inline expansion on touch tiers, separators and a submenu marker.
  - Anchored surfaces size to their content instead of the trigger.
  - `.drawer` pads its content, so a `.panel-header` inside one is no
    longer clipped.
  - Sticky headers in modals cover the padding band. `.table-wrap` scrolls
    wide tables inside their box. `--scroll-max` caps a `.scroll` region.
  - Long unbroken text wraps instead of spilling into the next column.
  - Hidden tooltips no longer widen the page. Tooltips wrap within the
    screen width.

- **v5, first slice (PLAN.md phases 0–2, on `blue-future`).** Breaking for
  layouts; v4 stays on the `v4` branch.
  - **Tiers:** mobile ≤480, tablet 481–900, desktop 901–1800, XL ≥1801px,
    replacing v4's single 720px breakpoint. Per-tier shell tokens
    (`--app-*-mobile|-tablet`, with the v4 `-sm` tokens as fallback), and
    `--tier` for container style queries.
  - **XL:** the shell is capped at `--app-max` (1800px) and centred, with
    theme art in the side gutters (`--app-gutter-art`). `blue-future`
    ships a starfield and drifting telemetry grid.
  - **Spacing:** the `--space-*` scale steps per tier, and container
    padding moved onto it through `--*-pad` tokens. Fixes a v4 bug where a
    density-scaled panel's header was pulled back by a fixed 1rem.
  - **Layers:** a `--z-*` scale replaces every literal z-index in core.
  - **Touch:** `--tap-min` (44px on touch tiers and coarse pointers, 24px
    otherwise) for every control's hit area; carousel dots and table
    checkboxes get bigger targets; inputs are 16px on touch devices.
  - **Cursor:** controls keep the arrow cursor (`cursor: pointer` removed
    from core and three themes).
  - **Bar:** wraps instead of overflowing; on touch tiers the brand
    truncates and the nav scrolls on its own line. Tabs scroll instead of
    wrapping up to 900px. The demo pages' bars now use the contract's brand
    / nav / actions markup (`lcars` adapted to it).
  - **New harness:** `nesting.html` (41 nesting and layering cases) and
    `scripts/v5_audit.mjs` (overflow, touch targets, spacing, edge text and
    the XL cap, across five target devices).

- **Core fixes from adopting ftl-themes in Playlist Lab.** All six are
  checked across every theme by the new `scripts/core_regressions.mjs`
  (Chromium, at 1280px and 390px).
  - `hidden` now hides components that set their own `display`
    (`.alert`, `.badge`, `.btn`, `.stack`, `.field`…). The reset adds
    `[hidden] { display: none !important }`, leaving `until-found` alone.
  - `.nav-collapse` paints on desktop in Chromium 131+, whose
    `::details-content` hid a closed `<details>`. Its open-state column
    layout only applies under 720px.
  - `.modal` and `.modal-sm|-lg|-xl` set a width, not just a maximum, so
    form modals no longer shrink to their content.
  - `.modal-header` is a flex row with the close button at the end, in the
    title bar's colour. A heading used as the title takes the header's type
    and colour. `winxp-luna` shows a real close button as its red Luna ×
    (no second, decorative one). `lcars`, `msdos` and `prometheus`, whose
    headers are only as wide as the title, put it in the modal's corner.
  - `.btn-secondary`, `.btn-ghost` and `.text-muted` in `.app-bar` take
    `--app-bar-fg` (or `--nav-item-fg`), so they no longer vanish on a
    coloured bar. `check.py` now also checks `--app-bar-fg` against the bar.
  - A `.table.is-sticky` header cell holding an open dropdown or popover is
    raised above its neighbours.

- **New theme: `westworld`.** The Delos tablet and Mesa control-room UI (by Chris Kieffer): cyan line-work on slate e-paper, condensed caps in the vendored Antonio, `[bracketed]` values. The shell becomes a tri-fold tablet of rounded panes with a right-hand rail of segmented attribute sliders, under a red cove-light status strip. Meters and progress bars are segmented ladders. 14 stills plus RESEARCH.md in `references/westworld/`. Self-scored fidelity 7/10.

- **New theme: `silo`** (Apple TV+'s Silo). Teal phosphor on CRT glass inside a steel monitor bezel; PACT-style bar with auto-numbered nav between pale-yellow double rules, pale-teal title/status plates, yellow-outline selection. Ships a `legacy` variant (Territory Studio's gold S2 tablet); 15 reference stills in `references/silo/` (`legacy/` for the variant). Self-scored fidelity 7.5/10.

- **New theme: `tokie`.** Black full-grain leather with saddle-stitched panel edges and gold-foil debossed Didone headings, textures CSS-only. Brushed gold for structure (spine rail, bar hinge rail, status nameplate), polished mirror gold for buttons, thumbs, the knob's watch crown and the focus ring. Watch-box layout: inset leather tray on a gold spine rail. 13 Commons references in `references/tokie/`. Self-scored fidelity 7/10.

- **xmb: readable modals.** Modals, toasts and tooltips are near-opaque navy smoked glass (`--modal-bg`/`--toast-bg`/`--tooltip-bg`) over a heavier, blurred `--overlay-bg`, as on real PS3 system dialogs; page content no longer shows through an open dialog. Modal title now 12.5:1 (was as low as 4.1), `.field-error` 6.2:1 (was 2.8). Four PS3 user's-guide captures added to `references/xmb/`.

- **New theme: `skyrim`** (The Elder Scrolls V: Skyrim + SkyUI). Smoke-black panels in thin silver rules with knotwork corners, a chevron-capped title bar, SkyUI column tables with an arrow-tipped selected band, diamond-capped health/magicka/stamina bars and MCM diamond toggles. 15 references in `references/skyrim/`. Self-scored fidelity 7/10.

- **New theme: `cassette-futurism`** (light). 1970s-80s retro-future hardware: beige housing, dark recessed VFD/LED windows, sculpted TR-808-coloured keycaps, Dymo-tape badges, a yellow/orange/red/brown stripe and a right-hand ribbed vent rail. `.switch` is a chrome bat-handle toggle, not a pill. Readouts use the newly vendored DSEG7 (OFL, `assets/fonts/`). 16 Commons references. Self-scored fidelity 7/10.

- **New theme: `liquid-glass`** (iOS 26 / macOS Tahoe 26), with a `dark` variant. Translucent capsule controls (blur + saturate, four-layer specular rim) over a CSS Tahoe-style wallpaper; content cards are frosted with no rim. Inset full-height glass sidebar, a frosted window, and sticky capsule toolbar and tab bar that content scrolls under. Honours `prefers-reduced-transparency`. 14 Apple Newsroom references (`dark/` for the variant). Self-scored fidelity 7/10.

- **check: palette variants may declare their own `color-scheme`.** The one-`color-scheme` rule now counts only the theme's root block, so a `dark` variant can say `color-scheme: dark;` instead of working around the lint.

- **New theme: `ios-flat`** (iOS 7 to 18, the flat era between `ios-skeuomorphic` and `liquid-glass`), with a `dark` variant on the iOS 13+ dark system colours. A frosted large-title nav bar (page nav as a segmented control) over grouped grey, inset grouped cards under uppercase section headers, a frosted tab-bar status strip, the green 51x31 switch, round checkmarks, centred alerts and iMessage bubbles. systemBlue is deepened to `#0071E3` for 4.5:1 under white text. 14 archived Apple HIG references. Self-scored fidelity 7/10.

- **New theme: `ios-skeuomorphic`** (iPhone OS 1 to iOS 6). Glossy blue nav bar with an embossed title over a black status strip, the Settings pinstripe behind rounded grouped cells, the black glossy tab bar, ON/OFF lettered switches, the navy alert view, iPad popover frame, red SpringBoard badge and iOS 5 banner toasts. CSS-only linen, legal pad, felt and stitched leather. The nav bar gradient is darker than the real `#bdcbdc` so the white title holds 4.5:1. 15 references. Self-scored fidelity 8/10.

- **`game-ui` category** in `themes/categories.json` (for `skyrim`); `gallery.html` now labels `game-ui`, `design-system` and `app-shell`.

- **References: Star Trek set culled and renamed (972 → 391 images).** Every
  capture in `references/lcars/` was tagged with the 1-3 UI components it
  uniquely shows and scored 0-10. Deleted: score < 5 (132), near-duplicates
  (28, the larger file kept), and images whose components a better image
  in the same gallery already shows (421). Files are now named by their
  components in camelCase, `-` between them (`elbowFrame-pillButton.webp`);
  `INDEX.md` lists each one's score and original lcars.org.uk number.

- **References: one folder per theme, one subfolder per variant.**
  `references/lcars/lcars-org-uk/` is gone. Its LCARS galleries moved into
  `lcars/` (default look), `lcars/tng/`, `lcars/tng-films/` and
  `lcars/voyager/` (DS9 panels). The Picard capture is in `lcars/picard/`.
  The non-LCARS Trek galleries now have their own folders:
  `references/star-trek-{alien,enterprise,tos,kelvin}/`. Variant-only images
  moved into variant folders for `weyland-yutani` (`mother`, `emergency`,
  `earth`), `winxp-luna` (`royale`, `royale-noir`, `zune`, `embedded`;
  filename prefixes dropped) and `prometheus` (`suit`). Every doc that names
  these files is updated.

- **`docs/theme-backlog.md` deleted.** Docs that pointed to it now say
  plainly what is not done yet.

- **GitHub Pages serves `main` again.** Pages was set to deploy from a
  workflow, and there have been no workflows since CI was removed. It now
  deploys straight from the branch root. `index.html` redirects to
  `gallery.html`, and `.nojekyll` makes Pages skip Jekyll.

- **References: the rest of lcars.org.uk.** The Alien-species, Enterprise
  (NX-01), TOS/TOS-films and Star Trek (2009) galleries are captured and
  component-tagged in `references/lcars/lcars-org-uk/` (446 screens,
  #513–#958), with a per-gallery table in INDEX.md. Marked as non-LCARS
  references; the Voyager gallery remains Flash-only.

- **winxp-luna: `olive` (Olive Green) and `silver` (Silver) variants,**
  completing the XP colour schemes. Silver has dark title-bar, dialog and
  taskbar text and silver caption buttons; the dialog title now follows
  `--modal-header-fg`.

- **steampunk: Nixie tubes, needle gauges, knife switches, filigree.**
  Counters and timecode glow in Nixie tubes; horizontal meters are
  edgewise panel meters with a needle; switches are hinged copper knife
  switches; cards and dialogs carry brass scrollwork corners. From the
  reference notes' "not yet done" list.

- **v4.1 components styled in 22 more themes.** Each gives the
  conversation, file chip and bar chart its own character: Aqua's iChat
  gel bubbles and gel columns, Barbie's pink speech bubbles, Winamp's
  spectrum analyser, Windows 95's sunken fields and navy progress blocks,
  steampunk's riveted-leather and brass message plates over copper-pipe
  columns, teletext's Ceefax colour bands, MS-DOS double-line boxes,
  Tron's hollow light-line columns, Hot Wheels' checkered-flag highlight,
  NERV's hazard stripes, and matching treatments for alienware,
  bloomberg, imac-g3, lego-classic, material, matrix, nokia-3310, pipboy,
  vaporwave, wmp11, xbmc and xmb.


## v5.1.0 — screen-aware layouts and expanded theme system (2026-10-05)

Feature release of the v5 layout and component work. The class/token contract
remains contract v4; v5 is the library release number. Existing v4 breaking
changes are documented in [`docs/MIGRATING-v4.md`](docs/MIGRATING-v4.md), and
v5 migration notes are in [`docs/MIGRATING-v5.md`](docs/MIGRATING-v5.md).

- Four screen tiers, touch sizing, shell layout updates, CSS-only selection,
  tabs and panes, floating surfaces, and expanded component groups across
  the theme catalogue.
- New experience patterns for foldable installed PWAs, app-signaled boot
  readiness, and reduced-motion loading states.
- Dashboard state scenarios, signature navigation comparisons, generated
  component discovery data, theme authoring reports, and validated local
  theme packs.
- Rebuilt theme bundles and manifests; all HTML examples use the current
  generated theme styles. See §29 of [`PLAN.md`](PLAN.md) for the delivered
  feature extensions and remaining follow-up work.

## v4.1.0 — conversation, charts and console components; two new themes (2026-10-01)

Additive over v4.0.0: no class or token was renamed or removed. Two
behaviour notes for upgraders: a `.nav` inside `.app-bar` no longer
paints its own box (themes opt back in with `--app-bar-nav-bg`), and
popover/`<dialog>` modals are positioned by core in the top layer. New
themes: `windows-live`, `prometheus`. New core components: the
mixing-console primitives and the v4.1 conversation, row, chart and page
components (CONTRACT.md). Theme tint is a documented appearance setting.

- **Demo top bars stay on one line.** The theme picker is capped at
  11rem, marketing drops its "Sign in" button and "Power station" is
  "Power"; at 1280px the bar now wraps only in three wide-lettered
  theme/page combinations (it wrapped in 52).
- **v4.1 components, upstreamed from the example pages** (CONTRACT.md
  "v4.1 additions"): `.thread` / `.message` (`.is-own`) /
  `.thread-divider` / `.typing`, `.attachment`, two-line `.list-item`
  (`.list-item-title` / `-meta`), `.bar-chart`, `.value-row`,
  `.meter-bank`, `.table.is-matrix`, `.toolbar.is-plain`, `.hero`,
  `.band`, `.price`, `.feature-list`; layout helpers `.push`, `.columns`
  and `.is-auto`. All token-driven; added to the lint's base-component
  rule, with message, own-message and attachment text added to the
  contrast pairs. Styled in lcars, winxp-luna, win7-aero, windows-live,
  weyland-yutani and prometheus. Shown on components.html.
- **Example pages use them.** The chat and ticket threads, ticket inbox,
  dashboard chart and goals, power-station tanks and setpoints, mixer
  routing table and the marketing hero/bands/pricing are now core
  markup; the page-local grids are `.columns`; inline margins are
  `.mt-*`. The scaffolding that stays demo-only (static modal stages,
  inline previews of floating surfaces, top-bar wrapping) moved into one
  shared `assets/css/demo.css` instead of six drifting copies.

- **Demo pages link to each other.** The six example apps' top-bar nav
  is now real navigation between them (Dashboard, Marketing, Support,
  Power station, Mixer, Chat; the current page active), and the links
  carry the current `?theme=`/`&variant=` along. The gallery has a row of
  links to every example page at the top.

- **New theme: `prometheus`** — the USCSS Prometheus's holographic ship
  displays (2012): cyan holo-glass on deep navy, every panel opened by a
  rounded left bracket and named on a filled pill tab, outlined pill
  controls, dark value-box readouts, a dash-and-cross grid behind the
  shell and orange edge codes up the rail. `suit` variant: the suit
  room's amber over blue glass. Vendors Michroma, Share Tech and Share
  Tech Mono (SIL OFL). Seven reference frames.
- **weyland-yutani: screen variants `mother` (MU/TH/UR green),
  `emergency` (red) and `earth` (Alien: Earth cyan).** One phosphor each,
  with an inverse-video phosphor band replacing the beige plate and the
  top bar as the screen's header row. All palettes now draw the status
  strip as a row of outlined soft keys. The theme's hard-coded line and
  glass colours became `--wy-*` hooks; the default renders as before.
  19 new reference frames.
- **Demo pages:** the ticket inbox column is a panel, the chat's side
  columns are a fixed 17rem so names don't wrap, and marketing's dialog
  stage is larger so framed modals fit.

- **winxp-luna: real XP dialogs and taskbar.** Modals get the full Luna
  window frame (title bar with red close, blue side/bottom frame, beige
  face, Luna buttons, square fields); the status strip becomes the
  taskbar with the Start button and the notification-area tray, per
  variant (green / orange Zune / blue Embedded; charcoal tray on the
  black styles).

- **New theme: `windows-live`** — Windows Live Essentials 2011: Scenic
  Ribbon tab strip with the blue application button and Windows flag,
  white panes on a pale-blue aurora, Segoe UI Light headings (Live green
  titles), Windows 7 controls, Explorer selection and Messenger's glossy
  green presence frame on every avatar. 14 reference captures.
- **winxp-luna: `zune` and `embedded` variants** (orange-on-black;
  steel blue with a blue Start), XP balloon-tooltip corners, and new
  Royale / Royale Noir / Zune / Embedded / balloon references.
- **win7-aero:** flyouts and balloons are white in a tinted-glass frame;
  tray, balloon and Start-search references.
- **check:** a brand with its own fill (`--nav-brand-bg`, e.g. an
  application button) is measured against that fill.

- **No-JS modals:** `<div class="modal" popover>` opened by
  `<button popovertarget>` (and `<dialog class="modal">` via showModal)
  now sit centred in the top layer with the themed `::backdrop`, even in
  themes that set `position` on `.modal`. Every demo page has an **Open
  dialog** button that opens its dialog for real.
- **Theme tint is documented HTML/CSS-first:** render
  `style="--token: #rrggbb"` on `<html>` from a plain `<input type=color>`
  setting; JS only for optional live preview.
- **win7-aero dialogs:** tinted glass frame with the caption on the glass,
  white client area, #f0f0f0 command strip, and standard push buttons for
  `.btn-secondary` (was an outlined blue link look).

- **Theme tint — a required appearance setting.** A theme can declare a
  user-chosen colour (`Tint: --token #default Label` header →
  `tint: {token, default, label}` in `dist/themes.json`); apps must offer
  it as a colour control beside the theme/sub-theme picker, set the token
  on `<html>`, persist it per theme, and clear it when a preset sub-theme
  is chosen (CONTRACT.md "Theme tint"). win7-aero declares
  `--aero-tint` (Window Color). Every demo page and the components QA
  page show the control (`assets/js/tint.js`); `?tint=` sets it for
  screenshots. The lint checks a declared tint matches its root token.

- **win7-aero: Window Color.** One `--aero-tint` token tints every glass
  surface; Win7's fifteen other presets ship as variants (`twilight` …
  `frost`).
- **check: `color-mix()` is evaluated** (premultiplied, CSS Color 5) when
  measuring gradient stops, instead of reading the raw colour inside it.
- **Visual baseline: variants are shot on `dashboard` only** — a variant
  only repaints, and seven pages per variant bloated the baseline.
- **References:** 512 lcars.org.uk panels captured and component-tagged
  (`references/lcars/lcars-org-uk/INDEX.md`); five WMP11 captures; written
  reference notes for steampunk (new), teletext (CRT grid, Bedstead vs
  edit.tf's GPL TeletextKit), Windows 95 dialogs and Win7 Explorer/colour.

- **lcars: per-page review fixes.** Compact modals (no longer clipped in
  fixed-height boxes), panel titles that stop before the cap and keep
  their controls, wrapping two-line keys instead of overflowing rows,
  one-row scrolling tabs, visible tracks on horizontal meters, Antonio for
  codes and logs, no zebra, LCARS accordion rows and section links, and an
  elbow frame on pages without the app shell. Review notes in the README.

- **lcars: corner geometry follows the guide.** One elbow rule for every
  swept (outer `(leg + r) × (bar + r)`, inner a true circle), square
  corners everywhere else (`--radius: 0`), flat arm ends with separate
  semicircular caps, and the transport drawn as a bracket. Fixes the
  mismatched inner/outer curves at the top-left of the shell and the odd
  rounded ends on panel arms and overlays.

- **lcars: reference rules pass.** `references/lcars/RESEARCH.md` now
  summarises the LCARS guideline and manifesto (Bracer Jack, via
  lcars-terminal.de) plus four new captures. Every demo page was reviewed
  against it: thick-leg/thin-bar frames; three type sizes and two text
  colours; five structural colours with assigned meanings (sky/rose/gold
  now alias into them); flat knobs, fader caps and keys; no outlines on
  overlays, dropzones or keycaps; two spacing constants; 3:1 buttons;
  modal titles no longer clipped; gauge-style meters and a bracketed
  signal-trace EQ curve.

- **lcars: frames follow the originals.** Audited against the TNG and
  Sovereign-class references: the shell is now the split double frame
  (a second, upward elbow from the rail into a bar over the content);
  bars are segmented along their whole run; panel titles are coloured
  text in a break in the bar; panels/cards/modals are closed brackets
  with a bottom elbow; every outline and hairline is gone (fills only);
  button labels sit bottom-right. Findings in the theme README.

- **steampunk: valves and sight glasses.** Knobs become valve handwheels,
  faders sight glasses filled to their level (brass T-handle), progress
  and sliders glass tubes, keys glowing brass push-buttons, scribble
  strips nameplates, the EQ curve a parchment chart-recorder trace.
- **wmp11: closer to the player.** Black-glass panels with dark gloss
  header bars; the blue glossy tab capsule for every selected state (tabs,
  segments, pagination, rows, lists); a glowing seek-line progress bar and
  orb slider thumbs; white headings; brighter silk, now also behind pages
  that don't use the app shell.
- **windows95: the newer demo pages in 95 chrome.** A real title bar with
  caption buttons (the nav's grey strip is gone); panels as navy
  child-window caption bars; raised 95 tabs; segmented navy progress;
  sunken status-bar fields; square icon buttons; and the mixing console in
  95 bevels (sunken bay, raised strips, sinking lit keys, trackbar thumb,
  sunken scribble and EQ fields).
- **core:** `--fader-track` replaces a fader's whole groove, and
  `assets/js/controls.js` now also keeps each `.fader`'s `--value` (0–1)
  in step, so a theme can draw a track that fills to the fader.

- **Mixing-console primitives** (new core components), from the channel
  strips of the Yamaha CL/QL StageMix, Midas Heritage 3000 / HD96 and SSL
  4000: `.mixer` bay and `.strip` channel strip; `.knob` rotary control
  (value arc, centre-detent `.is-bipolar`, SSL band caps
  `.knob-hf|hmf|lmf|lf`); `.fader` long-throw fader with `.scale` dB
  legend and unity mark; `.meter.is-segmented` LED ladder and
  `.meter.is-gr` gain reduction; `.key` backlit keys (`.key-on|mute|solo|sel`);
  `.scribble` strip; `.eq-curve` thumbnail. `assets/js/controls.js` keeps
  knob rotation in step with its input. lcars, msdos and teletext paint
  them in their own palettes. See CONTRACT.md "Mixing-console primitives".
- **soundmixer demo rebuilt as a console:** eight input strips and a
  master in a bay (gain/48V/Ø, EQ curve + band knobs, gate lamps + GR,
  pan, mute/solo/sel, dB readout, scale + fader + LED meter, scribble
  strip), plus a selected-channel EQ / dynamics / aux-sends section.

- **Palette variants are now discoverable.** A theme lists its variants in
  its header (`Variants: id=Label, …`); `dist/themes.json` carries them as
  `variants: [{id, label}]`, the demo picker offers each one, pages accept
  `?variant=`, and the visual baseline shoots each as `<slug>~<variant>`.
- **lcars: `voyager` and `picard` era variants** alongside the default LCARS palette.
- **winxp-luna: fidelity pass + `royale` / `royale-noir` variants.** Real
  Luna title-bar and taskbar gradients, separate 21px caption buttons, a
  thick blue window frame, group-box panels with the caption on the frame
  line, raised tabs with the orange hot-track line, Luna push buttons
  (orange hover glow, blue default-button glow — primary is no longer
  green), Luna checkboxes/radios and the segmented green progress bar. The
  brand no longer vanishes into a white nav box in the title bar.
- **wmp11: more of the actual player.** The shell is one player window:
  the black glossy tab strip with evenly spaced tabs, a blue glossy active
  tab with its ▼, and round back/forward orbs; a blue-silk visualization
  behind the content; and the transport bar with its blue seek line and
  centred stop / prev / play-orb / next / volume capsule.
- **win7-aero: authentic chrome on the existing glass.** Harmony-blue
  desktop instead of pastel blobs; one glass window with diagonal glare
  streaks, glowing black caption text and the joined min/max/red-close
  caption group; a near-white client area; Win7 grey-gloss buttons and
  tabs with the pale-blue hover (primary is the default-button glow, no
  longer a blue fill); Explorer selection and the green glossy progress
  bar. The nav no longer paints a frosted box inside the title bar.
- **core: a `.nav` inside `.app-bar` no longer paints its own box.** It
  drew `--nav-bg` (tuned for a free-standing nav) as a second strip
  inside the bar, which hid the brand and nav items outright on barbie,
  material and vaporwave and left stray white boxes on aqua, aperture and
  imac-g3. The contrast lint already measured nav text against the bar,
  so this is what it assumed. A theme that wants the strip opts in with
  `--app-bar-nav-bg` (+ `-rule-width`, `-radius`); windows95 and
  hot-wheels do, and render unchanged.
- **msdos: Norton/EDIT chrome.** Grey menu bar with inverted open item;
  cyan double-line boxes with the title set into the frame; yellow
  headings and column heads; shadowed block buttons; grey dialogs with a
  hard drop shadow; the two-tone `1Help … 10Quit` F-key bar; and the
  real IBM VGA 9x16 text-mode font, vendored (Px437 by VileR, CC BY-SA
  4.0 — see `assets/fonts/NOTICE.md`).
- **steampunk: steam-age furniture.** Vendored IM Fell English SC (OFL)
  for display text with engraved headings; brass nameplates with screws
  for panel titles; copper steam pipes with bolted flanges along the bar
  and status strip; a meshing brass/copper gear train at the bar's end,
  turning only when reduced motion isn't requested.
- **teletext: the real character generator and page furniture.** Vendored
  Bedstead (CC0 SAA5050 recreation) for every glyph; a white P100 header
  row with rainbow index links; a double-height yellow-on-blue section
  banner; full-width colour-band panel titles; no rules anywhere; and a
  real Fastext row (red/green/yellow/cyan key words) replacing the stripe.
- **barbie:** numerals and readouts set in Baloo instead of Consolas;
  pale state-text tints on the magenta status strip.

- **lcars: fidelity pass against the on-screen references.** The shell is
  now a real elbow frame — a thick orange leg curving into a thin bar with
  pill-capped end segments, fixed-height labelled rail blocks, and a
  mirrored tan bottom elbow on the status strip. Panels, cards and modals
  are candy elbow frames on black (no grey cards) with the panel title set
  black in the top bar, flush right; colours rotate by position. Antonio
  now sets all text, body copy is tan and secondary text periwinkle,
  buttons are right-labelled pills, tabs are touching blocks, and the
  brand is the large right-aligned screen title.
- **check: pill nav items are measured against their own fill.** The
  app-bar nav-item contrast lint now reads `--nav-item-bg` when a theme
  sets one, instead of always measuring against the bar behind it.

## v4.0.0 — the `ftl-` prefix is gone (2026-09-29)

> ### ⚠ BREAKING — read [`docs/MIGRATING-v4.md`](docs/MIGRATING-v4.md) before upgrading
>
> v4 has **no backward-compatibility layer**. Nothing from v3 keeps working
> under its old name, and an un-migrated app renders **unstyled** — there is no
> warning at runtime because the library is CSS. Pin the `v3` branch
> (v3.14.0) if you are not ready.
>
> 1. **Every class name lost its prefix**: `.ftl-btn` → `.btn`, `.ftl-card` →
>    `.card`, `.ftl-app` → `.app`, … (all 190+ of them).
> 2. **Every custom property lost its prefix**: `--ftl-text` → `--text`,
>    `--ftl-btn-bg` → `--btn-bg`, … (500+). Bare names such as `--text`,
>    `--bg`, `--border`, `--accent` and `--radius` will collide with an app
>    that already defines them.
> 3. **Keyframes, ids, storage keys and files were renamed too**
>    (`ftl-spin` → `spinner-rotate`, `dist/ftl-core.css` → `dist/core.css`,
>    `core/ftl-*.css` → `core/*.css`, `window.ftlApplyIconTheme` →
>    `window.applyIconTheme`, `data-ftl-drag` → `data-drag`).
> 4. **Every bundle is wrapped in `@layer ui`.** Your unlayered CSS now always
>    beats the library, and an unlayered framework (Bootstrap, …) now beats it
>    wherever both define the same class — see the collision list in the
>    migration guide.
> 5. **`dist/themes.json`**: `version` is the bare content hash (it was
>    `ftl-<hash>`), and every entry has `"contract": 4`.
>
> **Names that now collide with popular frameworks** (documented, not aliased):
> 35 class names match Bootstrap 5 (`.btn`, `.card`, `.table`, `.modal`, `.nav`,
> `.badge`, `.alert`, `.row`, `.text-muted`, …) and `.flex`, `.grid`,
> `.container`, `.table`, `.divide-y` match Tailwind utilities with different
> meanings.

### Added

- Restored seven themes from `archive/themes-pending-reference/`: `aperture`, `cue-lab`, `material`, `nerv`, `pipboy`, `steampunk`, `tron` (32 themes now ship). The archive folder is gone.
- `screenshot_themes.py --theme X` now limits capture in `--baseline` mode too, so re-baselining one theme no longer rewrites the rest.
- Fixed: `.btn-primary` text was dark-on-dark in `tron`, `pipboy` and `alienware`; `build_manifest.py` now fails loudly if `git hash-object` fails.

- **Three themes**: `blue-future` (restored from the archive with the full
  original CuTePi default spec — #49, #60), `weyland-yutani` (Alien-franchise
  industrial: bone-beige equipment plates, amber phosphor readouts, hazard
  striping confined to danger states) and `international-rescue`
  (*Thunderbirds*, a light 1960s control-room theme). 25 themes now ship.
- **Components** (#51–#59): `.table-blank-rows`, `.switch` as
  `<button role="switch" aria-checked>`, `.slider.is-vertical`,
  `.toggle-btn` / `.is-danger`, `.schedule`, `.input.is-mirror`, form states and
  sizes (`.is-invalid`, `[aria-invalid]`, `.field-error`, `.input-sm`/`-lg`,
  readonly), `.btn-group`, `.btn-toolbar`. CONTRACT.md gains "Using v4 next to
  Bootstrap" (layer order) and a Recipes section (the canvas fade envelope,
  #55, is documented rather than shipped as a component).
- **Design docs** (#50): every theme README has Typography, Contrast honesty
  and Reference status sections with recomputed ratios; stale "no references
  folder" claims replaced with real citations.
- `docs/MIGRATING-v4.md`, `scripts/migrate-v4.py`, a `prefix` lint rule.

### Changed

- **A theme can no longer out-rank the app's own CSS.** With bundles in
  `@layer ui`, theme rules that target the *app's* classes (rather than
  library classes) lose to the app's unlayered rules. The example pages
  showed it: xbmc/xmb's nav-centring no longer overrides the pages' own
  `.demo-topbar`, and the msdos "twin-pane divider" that styled the example
  pages' private `.demo-two-col`/`.demo-split` classes was **removed** — it
  could never work for a real consumer.
- `dist/tokens.css` no longer carries theme rules that target any class
  (previously it leaked two page-specific msdos rules).
- `scripts/_pw_shot.mjs` counts nested rules when waiting for a bundle (a
  layered bundle has one top-level rule).

### Migration tooling

- `scripts/migrate-v4.py` rewrites your templates/CSS/JS from the v3 names to
  v4 (`--dry-run`, `--check`), driven by `scripts/v4-rename-map.json` (725
  names). It is exact-name, not a blind regex.
- `scripts/check.py` gained a `prefix` rule: any `ftl-` class/property/id
  in `core/`, `themes/`, `assets/js/` or the example pages fails the build.

## v3.14.0 — window pattern, taskbars, carousel/scrollspy, and v3.13 regression fixes (2026-09-28)

**Last v3 release.** v4.0.0 (next) removes the `ftl-` prefix from every
class name, custom property, keyframe and id; see the v4 section once it
lands. Pin the `v3` branch to stay on this contract.

### Fixed (regressions from v3.13.0 — upgrade if you are on it)

- **Spacing utilities were dead and `.ftl-stack` lost its gap.** A stray
  `*/` inside a comment in `core/ftl-core.css` closed it early, so the
  `:root { --ftl-space-* }` block was parsed as part of an invalid selector
  and dropped; the utility layer also redefined the existing `.ftl-stack`
  component, overriding its density-scaled gap and the `-sm`/`-lg`
  modifiers. `.ftl-stack` is left alone again, `.is-gap-*` set `gap`
  directly (they no longer inherit into nested containers), and the
  `--ftl-space-*` scale works.
- **`scripts/build_icons.py` read commented-out `<symbol>` stubs as live
  overrides**, so a freshly scaffolded theme shipped three placeholder icons.
- **Print:** the universal reset no longer erases meter/progress fills, chart
  bars or the selected-row marker (background and box-shadow are reset on
  named surfaces only); text is forced black on every element, not just
  `html, body` (a heading's own colour used to survive).
- **RTL:** `.ftl-select`'s arrow now mirrors with the padding.
- **`.ftl-table.is-striped`:** even rows keep their hover/focus highlight.
- **`assets/js/theme-loader.js`:** `?theme=` and the stored value are
  validated against `dist/themes.json`; it no longer overwrites the stored
  preference for a theme chosen by URL, guards a missing `#ftl-theme-link`,
  and builds the picker with DOM calls instead of `innerHTML`.

### Added / changed in this release

- **Window pattern (v3.14.0): `.ftl-btn-min` / `.ftl-btn-max`** mirroring
  `.ftl-btn-close` (glyph tokens `--ftl-btn-min-glyph` /
  `--ftl-btn-max-glyph`, usable as buttons or checkbox-hack labels);
  **maximize** (`.is-maximized` ≡ `.ftl-window-max:checked + .ftl-modal`),
  **minimize** (`.is-minimized` ≡ `.ftl-window-min:checked + .ftl-modal`,
  tray restore via app sibling rule), **focus stacking**
  (`:focus-within` → `--ftl-window-focus-z`), **`.is-resizable`**;
  **drag** stays a ~10-line `assets/js/window.js` reference snippet
  (non-contract). See CONTRACT.md "Window pattern" and the live
  `example.html` demo.

- **Taskbars for the desktop-OS themes (v3.14.0): new `.ftl-taskbar` /
  `-start` / `-task` / `-tray` family** — pair with `.ftl-app-status`
  for an OS task strip. windows95 paints raised bevels, a pressed +
  dotted active task and a sunken tray; winxp-luna paints the green
  Start pill and lighter-blue tasks (all white-text pairs ≥4.5:1);
  win7-aero paints the glowing orb and glassy tasks with an accent
  light-bar on the running one. All other themes keep the plain
  fallback. Token-driven (`--ftl-taskbar-*`, 4-sided bevels fit one
  token); all four classes join the base-component lint.
- **Tighter buttons on the same three themes:** windows95 gets compact
  dialog-scale padding plus the authentic extra black frame on the
  default (primary) button, pressed state included; winxp-luna radius
  4px → 3px; win7-aero command buttons break out of the 6px window
  radius to their own 3px.

- **Icon-only buttons no longer collapse:** `.ftl-icon` carries
  `min-width: var(--ftl-icon-size, 1.2em)` so the reset's
  `max-width: 100%` can't resolve circularly to 0 inside shrink-to-fit
  buttons (`.ftl-btn-icon .ftl-icon` floors at its own 1.1em). No-op
  everywhere the width already resolves.

- **New components (v3.14.0): `.ftl-drawer`, `.ftl-input-group`,
  `.ftl-list`** — slide-in side panel (app-toggled `.is-open`,
  `.is-start` edge, print-hidden, reduced-motion aware), joined
  input addons (unit/prefix/attached button sharing one border), and a
  bordered row stack with `.is-active` background + marker. All
  token-driven (`--ftl-drawer-*`, `--ftl-input-addon-*`,
  `--ftl-list-*`, reusing `--ftl-row-*` state tokens); all three join
  `scripts/check.py`'s base-component lint.
- **New utilities (v3.14.0): `.ftl-ratio`** (`--ftl-ratio`, default
  16/9, plus `-1x1`/`-4x3`/`-16x9`/`-21x9`), **`.ftl-text-truncate`**,
  **`.ftl-clamp-2`/`-3`**, **`.ftl-stretched-link`**,
  **`.ftl-divide-y`**, **`.ftl-container`**
  (`--ftl-container-max`, default 64rem). See CONTRACT.md
  "v3.14.0 additions" and `example.html` for live demos.
- **No-JS carousel, scrollspy, nav toggler (v3.14.0): `.ftl-carousel`**
  (scroll-snap track + anchor dots/arrows, smooth scroll
  reduced-motion gated), **`.ftl-scrollspy`** (sticky nav, smooth
  scroll, `--ftl-scrollspy-offset`; active-link mapping is one
  app-side `:target` rule per section — see CONTRACT.md — or
  `.is-active` from a scroll observer), **`.ftl-nav-collapse`**
  (native `<details>` toggler, hamburger below 720px, always laid out
  above). All three join the base-component lint.
- **`.ftl-meter` band fix:** `--ftl-meter-span` now defaults to `100%`
  (the element's own track) instead of `100vw`/`100vh`, so the default
  warn/peak bands land on-track. Apps that set the token explicitly are
  unaffected.
- **`.ftl-scroll` reads the browser-chrome tokens** (`--ftl-scrollbar-*`),
  so one tuning point drives both the page scrollbar and opted-in inner
  boxes; inner scroll containers are documented as opt-in via
  `.ftl-scroll` in CONTRACT.md.
- **New switch tokens** `--ftl-switch-border-on` / `--ftl-switch-thumb-bg-on`
  (both fall back to `--ftl-accent`); `nokia-3310` uses them for a
  hard-invert on-state instead of an accent-vs-muted thumb change.
- **`vaporwave` `--ftl-border` lightened** to `#8a5fc0` (3.6:1 on the
  panel) so secondary-button/input outlines are perceptible.
- **`windows95` tables get an opaque canvas** so badge fills can't bleed
  into whatever sits behind the rows.
- **3 new generic icons** (`icon-qr-code`, `icon-hourglass`,
  `icon-timer`, same Tabler source/version as the bulk batch);
  CONTRACT.md no longer hardcodes the 55-id list — grep the sprite.
- **`youtube` added as a `pending` logo** with its brand-resources URL,
  plus a "Self-hosting a third-party mark" path in
  `assets/logos/README.md`.

## v3.13.0 — four new themes, an extensible icon+logo system, layout primitives (2026-09-24)

**First git-tagged release.** Every version above this one shipped and is
recorded here, but was never tagged in git — there's no `v3.12.0` (etc.)
tag to check out. Going forward, a version heading in this file gets a
matching git tag at the commit that closes it, so consuming apps that
pin `ftl-themes` as a submodule have something more specific than `main`
HEAD to point at.

### Added

- **Vertical `.ftl-tabs` variant** (`aria-orientation="vertical"`): the left
  hand tab rail a settings sheet reaches for — column stack, selection
  marker on the inline edge, lead-aligned labels, inline-end hairline;
  same `--ftl-tab-*` tokens as the horizontal strip.

- **4 new themes: Teletext, Nokia 3310, XMB, XBMC.** All four ship a
  `README.md`, `theme.css` and `icons.svg`, and pass `scripts/check.py`.
  Unlike the rest of the catalog, none of the four has a
  `references/<slug>/` folder of captured real-world reference images yet
  — each was built from well-documented real-world facts about its
  reference platform instead. That's a deliberate, accepted,
  permanent-for-now state for these four (not a TODO to archive them
  over): they're fully built, documented, and already have icon
  overrides and fixes riding on them, so pulling them into
  `archive/themes-pending-reference/` the way the material/nerv/etc.
  batch was would undo real shipped work over a missing screenshot
  folder. Each theme's README now says so under a "Reference status"
  heading.
- **3 generic example layout pages**, plus a strict multi-category
  independent review-panel pass across the full theme set and the fixes
  it surfaced (signature-detail visibility, fidelity scores raised past
  8.0 for a dozen themes, `alienware`/`win7-aero` polish, `imac-g3`
  tangerine-variant AAA contrast).
- **Icon system built out further**: the generic set grew to 100 icons;
  every one of the 22 shipping themes now has a `themes/<slug>/icons.svg`
  override file (falling back to the generic set for any id it doesn't
  redraw); `docs/icon-library-roadmap.md` documents the scaling approach
  and a packs-vs-logos comparison; `docs/icon-license-research.md`
  records the licensing diligence behind the generic set's sourcing.
- **`assets/logos/`**: a separate, opt-in third-party brand-mark pack
  (not part of the MIT-style-licensed icon library — see
  `assets/logos/README.md` for the licensing rationale and rules).
- **`assets/fonts/NOTICE.md`**: license/designer/source audit for every
  vendored font family (Antonio, Audiowide, Baloo 2, Orbitron, Pacifico —
  all verified SIL OFL 1.1, checked per family rather than assumed
  uniform).
- **`scripts/new-theme.sh`** now also scaffolds a starter
  `themes/<slug>/icons.svg` (with commented-out example `<symbol>`
  stubs), so a new theme's author sees the icon-override option instead
  of discovering it later.
- **Core: layout utilities, `.ftl-btn-close`, table zebra striping, and
  modal sizes** — the feature set CONTRACT.md's own prose labels
  "v3.8.0" in its component-vocabulary section. Note: that label collides
  with this file's own already-used `v3.8.0` heading below (example
  pages / contrast fixes); the two are different, unrelated pieces of
  work that ended up sharing a version number in CONTRACT.md's inline
  notes. Recorded here under Unreleased rather than re-numbered, since
  this project hasn't cut a formal tag for either and reusing a number
  a second time would only compound the confusion.

### Removed — breaking for integrators that reference these paths

- **No GitHub Actions CI.** `.github/workflows/ci.yml`, `package.json`,
  `package-lock.json` and `scripts/audit_layers.mjs` are gone. Review
  happens directly on GitHub instead of via a runner; there is no
  `rendered` job, and no npm/Playwright dev-dependency to install. Run
  `python3 scripts/check.py` locally instead — it covers the same
  contract/lint ground the `check` job did.

- **`examples/` is gone** (26 per-theme pages + `index.html`, generated by
  the now-deleted `scripts/build_examples.py`). There is one example page
  now: `example.html` at the repo root, with a picker/stepper that
  switches the applied theme without changing the markup — the fair way to
  compare two themes' own CSS, and the thing to link instead of any
  `examples/<slug>.html` URL. One consequence: the "library classes only,
  no inline styles or app-specific markup" rule `build_examples.py`
  enforced on those 26 pages has no automated check anymore; `example.html`
  itself is a QA harness and was never held to that rule.
- **`demo.html` is gone.** It was a strict subset of `example.html`'s
  single-theme view (same components, same picker) minus the design-doc
  checklist and compare mode; `example.html` replaces it.
- **`dist/<slug>.layered.css` (26 files) is gone.** Wrap a bundle in a
  layer yourself instead — `@import url("dist/<slug>.css") layer(ftl);` —
  which needs no prebuilt file and does the same thing. See CONTRACT.md
  "Cascade layers" for the two behavioral differences from the old
  prebuilt form (mainly `@font-face` inside the layer) and how to recover
  the old form's finer-grained `reset`/`core`/`layout`/`theme` layer split
  if you genuinely need it.
- **`dist/<slug>-tokens.css` (26 files) is now one file, `dist/tokens.css`,
  holding every theme's tokens.** Each theme's rules stay scoped under its
  own `html[data-theme="slug"]`, so nothing collides — link it once and
  switch palettes via `data-theme` instead of swapping stylesheets.
- **`references/<slug>/SOURCES.md` (26 files) folded into
  `references/README.md`** as a "Capture targets, by theme" section.

`dist/` dropped from 80 files to 29 (26 theme bundles + `ftl-core.css` +
`tokens.css` + `themes.json`); the repo root and `examples/` together
dropped from 30 HTML files to 1.

### Changed

- **`themes.json` `version` no longer carries a `-dirty` suffix.** It is
  the content hash of the bundles and nothing else. The suffix described
  the author's working tree, not the build, and forced every source change
  into two commits. Integrators that matched on `-dirty` should stop; the
  hash still changes iff any served CSS changes.

### Fixed

- `scheme`/`luminance` are derived from the theme's unconditional root
  block only; imac-g3's luminance was read from its Tangerine variant.
- Bundles of deleted themes are removed from `dist/` by the build.
- The tokens bundle no longer splits `:is(a, b)`-style selectors at the
  inner comma (which produced invalid CSS).

### Lint

- A shared CSS reader (`scripts/cssparse.py`) replaces regex scanning:
  rules inside `@media`/`@supports` no longer count as root tokens, and
  selector lists split correctly.
- `chrome.css` is linted like `theme.css`; the app-bar contrast check runs
  per palette variant; the motion rule catches
  `animation-iteration-count: infinite`; the focus rule catches
  `outline: 0`.
- `scripts/audit_rendered.mjs` reads text colors of any syntax (oklch,
  lab, color-mix) instead of assuming `rgb()`.

## v3.12.0 — all text meets WCAG AA

**Visible change:** muted text is darker (light themes) or lighter (dark
themes) in 8 themes, and a few buttons and badges shift slightly. No
tokens or classes were renamed.

### Changed

- **Muted text floor raised from 3.0:1 to 4.5:1**, on `--ftl-surface` and
  `--ftl-surface-2`. Muted carries labels, table headers and tabs, which are
  essential small text. New `--ftl-muted` in aqua, aperture, barbie,
  bloomberg, death-star, imac-g3 (near-white: its variants' inset surfaces
  are mid-tones), material and winamp-classic. Each keeps its hue; the old
  value and ratio are in a comment beside it.
- **Badge tints are mixed into the surface**, not into transparent. A
  translucent badge in a tinted table row stacked on the row color, so its
  contrast depended on where it sat.
- aqua: accent text (active tab, secondary button, transport trigger) uses a
  deeper `--ftl-accent-text`; the primary gel's top stop is deeper so its
  white label holds 4.5:1.
- winxp-luna: the green gloss top stop is deeper for the same reason.
- aperture, alienware, hot-wheels, lego-classic, win7-aero: state/muted text
  nudged where it sat on a selected row or a badge tint.

### Audit

- `audit_rendered.mjs` skips content inside a closed `<details>` (it has a
  box but is not painted).
- Result: **0 text elements below 4.5:1** across all 26 example pages
  (was 69).

## v3.11.0 — layout, levels, anchoring, radios

Everything the example pages couldn't express without custom CSS. All
additive.

### Added

- **Layout primitives**: `.ftl-stack`, `.ftl-cluster`, `.ftl-grid` (+ `-sm`/
  `-lg`), density-scaled gaps. Components still carry no outer margin.
- **Native levels**: `<progress class="ftl-progress">` and
  `<meter class="ftl-meter">` are styled, so levels need no inline style.
  Meter bands use `--ftl-meter-low`/`-mid`/`-high`. The div forms still work.
- **`.ftl-anchor`** with `.is-below`/`.is-above`/`.is-end`: a positioned
  parent for popovers, context menus and dropdowns.
- **`.ftl-radio`, `.ftl-radio-group`** (fieldset + legend, `.is-inline`),
  **`.ftl-check`** (inline control + label).

### Fixed

- imac-g3 secondary buttons: accent text was 2.6:1 on the lighter part of
  the card gloss.
- `audit_rendered.mjs` no longer measures `<meter>`/`<progress>` fallback
  text, which browsers never display.

## v3.10.0 — cascade layers and token-only bundles

### Added

- **`dist/<slug>.layered.css`** (#29): each bundle wrapped in
  `@layer ftl.reset, ftl.core, ftl.layout, ftl.theme`, so unlayered app CSS
  always beats the library. Opt-in; the default bundles are unchanged. All
  26 themes compute identical styles in both forms.
- **`dist/<slug>-tokens.css`** (#4): a theme's tokens, fonts and
  element-level rules without any `.ftl-*` component or shell CSS, for apps
  that keep their own markup.
- Both are built by `scripts/build_bundles.py`, called from `build.sh`.

### Lint

- The dist staleness check now sees uncommitted *new* files in `dist/`, not
  only modified ones.

## v3.9.0 — open issues

### Added

- `.ftl-lamp.is-active`: an accent lamp that pulses for work happening now
  (#22). The pulse is gated on `prefers-reduced-motion: no-preference`.
- `.ftl-table` row highlight on hover and `:focus-within`
  (`--ftl-row-hover-bg`) (#30). Sticky headers already exist as
  `.ftl-table.is-sticky`.
- `--ftl-btn-icon-radius`, so `.ftl-btn-icon` can be square as well as
  round (#20).
- `prefers-contrast: more` applies the high-contrast boost automatically;
  `data-contrast="standard"` opts out (#27).
- Chart palette tokens `--ftl-chart-text`, `-grid`, `-series-1`…`-6` with
  base-token defaults; pipboy overrides them as a worked example (#24).
- `.ftl-log`, `.ftl-log-line[data-level]`, `.ftl-log-time`: a log console
  (#28).

## v3.8.0 — example pages, and the contrast bugs they exposed

Building one page per theme from library classes only (`examples/`, no
custom CSS, no inline styles) surfaced defects the token lint couldn't see.
Every fix below was found on a rendered page first, then measured.

### Fixed

- **Invisible app-bar text in 8 themes.** `.ftl-nav-brand`/`-item` read
  `--ftl-nav-*-fg`, never `--ftl-app-bar-fg`, so themes with a colored bar
  rendered their brand and nav at down to 1.0:1 (lcars, winxp-luna 1.0;
  windows95 1.3; barbie 1.5; aqua, death-star, win7-aero, winamp-classic
  3.8–4.3). Each now re-points the nav tokens in a `.ftl-app-bar` block, the
  pattern material and vaporwave already used. vaporwave's own fix still
  failed over its purple middle stop (3.6:1) and is corrected too. Barbie's
  bar and status strip are a deeper pink, because no text color reached
  4.5:1 across the old gradient.
- **State colors as text below 4.5:1 in 21 themes**, on `--ftl-surface`
  (16 themes) or on `--ftl-surface-2` / a translucent selection where
  status text also sits (5 more). As low as 1.3:1: barbie's mint and
  yellow on its own pink rows. New optional
  `--ftl-success-text`/`-warning-text`/`-danger-text`/`-accent-text` tokens
  keep each fill for lamps and buttons and give text a readable version of
  the same hue. `.ftl-status`, `.ftl-stat-trend`, colored badges and danger
  menu items read them.
- **State text on selected rows.** A green status on a solid blue selection
  measured 1.0:1. Status and trend text in `tr.is-selected` now follows
  `--ftl-row-selected-fg` when the theme sets one.
- **Row marker on every cell.** `tr.is-active`'s marker was a box-shadow on
  every `td`, so it drew a bar at every column. Now only the first cell.
- **`.ftl-field-row` spacing.** Consecutive rows touched, and a following
  label sat directly on the row above. Rows now have a bottom gap
  (`--ftl-field-row-gap`, default `0.5rem`).
- **imac-g3 Tangerine: body text at 3.8:1.** Surfaces deepened to a burnt
  tangerine (white text now 6.3:1). Blueberry and Grape accents lightened
  so link and active-tab text is legible (2.4 and 2.8 → 3.5 and 4.0:1).
- **imac-g3 gloss never rendered.** The pinstripe rule set
  `background-image` on `.ftl-panel` and `.ftl-app-bar`, replacing the
  gloss gradient and the panel fill. The stripe is now layered into the
  token value instead.
- **Smaller fixes:** winxp-luna's title-bar top stop (white text sat at
  exactly 4.5:1) and its footer status text (1.3:1); win7-aero's primary
  button (white on its pale glass top stop, 2.8:1); status-strip text in
  aqua, death-star, win7-aero and winamp-classic.

### Added

- **`examples/`**: one page per theme, written for that theme's world and
  built by `scripts/build_examples.py`, which refuses to emit a page with
  inline styles or undefined classes. `examples/README.md` lists the
  library gaps the pages exposed.
- **`references/README.md`**: where to see the real thing each theme is
  modelled on (links only; the originals are copyrighted).
- **`scripts/audit_rendered.mjs`**: measures every text element on the
  example pages against the pixels actually behind it. Fails below 3:1,
  reports below 4.5:1. Needs Playwright.

### Lint

- Contrast floors now run for every `data-variant` palette, not only the
  default one. Previously only the first value of each token was read.
- New hard rules: success/warning/danger text on `--ftl-surface` (4.5:1),
  app-bar brand and nav text against every stop of the bar background
  (4.5:1), and status-strip text (4.5:1).
- Translucent surfaces are composited over `--ftl-bg` instead of skipped.

## v3.7.0 — segmented control, sortable/sticky tables, remaining chrome gaps

Closes out the backlog flagged alongside v3.6.0: a component pattern
common enough to add speculatively (segmented control), two `.ftl-table`
hooks a data-heavy consumer will need, and the three browser-chrome
surfaces v3.6.0 didn't reach (native `<select>`'s closed-box arrow,
autofill, native `<dialog>`'s `::backdrop`). All additive, all
token-driven with base-token fallbacks.

### Added

- **`.ftl-segmented`** (+ `.ftl-segmented-item`, `.is-active`) — a
  segmented control / toggle group for mutually-exclusive view switches,
  distinct from `.ftl-tabs` (navigates) and `.ftl-badge-button`
  (multi-select filter chips).
- **`.ftl-table` sticky header** — `.ftl-table.is-sticky thead th` pins
  the header within the table's own scroll container.
- **`.ftl-table` sort indicator** — a clickable cursor, hover tint, and
  themed arrow on any `<th aria-sort="ascending"/"descending">`, reusing
  the attribute a screen reader already wants rather than adding a
  parallel `.is-sorted` class.
- **`.ftl-select` closed-box arrow** now themed via a CSS-triangle
  (`--ftl-select-arrow-fg`, default `--ftl-muted`) instead of the
  browser's own. The open dropdown list stays native OS chrome — no CSS
  can reach it.
- **Autofill** on `.ftl-input` now respects `--ftl-input-bg`/`-fg`
  instead of the browser's forced yellow/blue fill.
- **`dialog.ftl-modal::backdrop`** themed via `--ftl-overlay-bg`/`-blur`,
  for apps using the native `<dialog>` element instead of the
  `.ftl-modal-overlay` div pattern.

## v3.6.0 — browser-chrome theming

Closes the gap between "every `.ftl-*` component is themed" and "the whole
page looks themed": platform-painted surfaces (text selection, scrollbars,
form placeholder text, the input caret, `<kbd>`/`<code>`/`<pre>`) previously
fell back to the browser's own default appearance regardless of theme,
which was the most visible remaining "generic browser" tell in an
otherwise fully-themed retro/console page. All additive, all token-driven
with base-token fallbacks — no theme file needs to change to pick these up.

### Added

- **`::selection`** now themed (`--ftl-selection-bg`/`-fg`, default accent /
  on-accent).
- **Scrollbars** themed via `scrollbar-color`/`scrollbar-width` (Firefox)
  and the `::-webkit-scrollbar*` pseudo-elements (Chromium/Safari):
  `--ftl-scrollbar-thumb` (default `--ftl-border`), `-thumb-hover` (default
  `--ftl-accent`), `-track` (default transparent), `-size`, `-radius`,
  `-width`.
- **`::placeholder`** on `.ftl-input`/`.ftl-textarea` (`--ftl-input-placeholder`,
  default `--ftl-muted`) — previously always the browser's own gray.
- **Input caret color** (`--ftl-input-caret`, default `--ftl-focus`).
- **`<kbd>`** — a themed inline keyboard-shortcut glyph
  (`--ftl-kbd-bg`/`-fg`/`-border`/`-radius`/`-shadow`).
- **`<code>`/`<pre>`** — themed inline and block code
  (`--ftl-code-bg`/`-fg`, `--ftl-code-block-bg`/`-border`), distinct from
  `.ftl-readout` (a live machine value) and `.ftl-mono` (a bare
  font-family utility).

## v3.5.2 — consumer-reported fixes: color-scheme, density-scaled targets, offline lint

Addresses issues filed from real integration work in CuTePi, PI9696, and
Playlist Lab.

### Added

- **`color-scheme` per theme** (#21). Every theme's root block now
  declares `color-scheme: light;`/`dark;` matching its palette, judged
  from `--ftl-surface` (the substrate that actually carries content, not
  `--ftl-bg`, which can be purely decorative — windows95's teal desktop
  is the case that mattered here). UA-owned chrome (scrollbars, native
  date/time pickers, autofill) now matches instead of defaulting to light
  under every dark theme. `scripts/check.py` fails a theme with zero or
  more than one declaration. Themes still don't respond to
  `prefers-color-scheme` — this only declares what they already are.
- **`--ftl-density` now scales interactive targets** (#26): `.ftl-checkbox`,
  `.ftl-switch`, and `.ftl-slider`'s thumb size with density, not just
  padding. A touch-first theme at density 1.15+ gets bigger grab targets
  to match its roomier spacing. Default density renders byte-identical to
  before; per-part tokens (`--ftl-switch-*`, `--ftl-slider-thumb-size`)
  still override.
- **`.ftl-badge-warning`** (#19) — the fourth severity variant, matching
  `-accent`/`-danger`/`-success`.
- **Lint: no remote URLs** (#25). `scripts/check.py` now fails any theme
  or core file containing a remote `url(...)` or `@import` — a
  field-offline consumer embeds the bundles specifically so the UI works
  with zero network access; one remote reference upstream would silently
  break that guarantee.
- **"Requires: L0/L1" badge rolled out to all 26 READMEs** (#18), all
  `Requires: L1` (every current theme sets `--ftl-app-*`). The lint is
  promoted from warn to fail now that the rollout is complete.

### Verified already fixed (stale issue reports)

Issues #8 (LCARS headings), #9 (TRON focus-outline clipping), #10
(windows95 body-text contrast), and #11 (cue-lab GO min-target) were
already resolved in an earlier pass — confirmed against current source,
no further change needed.

## v3.5.1 — compare mode, signature-detail pass, source-accuracy fixes

### Added

- **`example.html` compare mode.** Pick two themes and see both rendered
  full-width side by side (each an embedded copy of the page itself), with
  each theme's "Signature details" pulled from its README into the
  sidebar for a read-without-scrolling comparison. Deep-linkable via
  `?compare=1&a=<slug>&b=<slug>`.
- **`docs/engine-improvements.md`** — a written set of recommendations
  from this review pass: what was implemented, what's deferred and why
  (visual regression testing, a token-diff tool, a per-theme token-usage
  report), and what was deliberately rejected (an authenticity "score",
  auto-generating READMEs from CSS).
- Every theme's README now has a "Signature details" section (11 of 26
  didn't); `scripts/check.py`'s docs rule now warns if a new theme ships
  without one, since that's the section compare mode surfaces.

### Changed

- Every theme's one-line `Description:` (feeds `dist/themes.json` and
  theme pickers) now names a concrete signature detail instead of a
  generic palette summary. `CONTRACT.md`'s theme index rewritten
  accordingly, with a new "Signature detail" column.
- **`lcars`**: `--ftl-lcars-sky` corrected from an unsourced pastel
  periwinkle (`#9999ff`) to `#6699ff`, closer to the Okuda reference
  palette's documented blue family ("mariner"/"bahama-blue") while
  staying inside the button-text contrast floor (the literal reference
  blue fails at 3.9:1). `--ftl-accent` and `--ftl-lcars-lavender` were
  verified exact matches to the reference and needed no change.
- **`winxp-luna`**: softened an overclaiming comment about the Start-button
  green being "the actual" color to "the commonly cited" one — no single
  hex was ever an officially published constant.

## v3.5.0 — five more themes: Windows 7 Aero, Alienware, Vaporwave, Material, Bloomberg Terminal

### Added

- **`win7-aero`** — frosted glass via real `backdrop-filter` blur over the
  Aero blue desktop gradient, distinct from `winxp-luna`'s opaque gloss.
- **`alienware`** — matte black, angular `clip-path`-cut corners (reusing
  tron's clipped-focus workaround), a single AlienFX cyan glow.
- **`vaporwave`** — outrun synthwave: magenta/cyan gradient chrome text,
  deep-purple void, perspective grid-floor status strip.
- **`material`** — Google Material Design: flat color, layered elevation
  `box-shadow` stacks instead of gloss/blur, underlined text fields.
- **`bloomberg`** — black-and-amber monospace data density; `--ftl-density:
  0.7` as a deliberate extreme-density stress test for `.ftl-table`.

All five contrast-checked (≥4.5:1 on required pairs) before landing;
`vaporwave`'s danger red was darkened one step past the literal reference
(`#ff3864` fails 4.5:1 against white) for the same reason `winxp-luna`'s
success green and `barbie`'s accent pink were.

### Fixed

- **`winxp-luna`**: `.ftl-btn-primary` and `.ftl-btn-go` used the chrome
  blue, contradicting this theme's own README ("green means go, blue means
  select"). Both now use the Start-button green; the title bar, focus
  ring, and "this is selected" states stay blue.
- **`material`**, **`vaporwave`**: the app bar's `.ftl-nav-brand` and
  active `.ftl-nav-item` used the shared `--ftl-nav-*` token defaults
  (accent-colored text), which are invisible or near-invisible against
  these two themes' accent-colored bars. Re-pointed the tokens on
  `.ftl-app-bar` specifically so the standalone `.ftl-nav` component
  (different background) is unaffected.

## v3.4.2 — remove `winxp-zune`

**Breaking for any app pinning `data-theme="winxp-zune"` or serving
`dist/winxp-zune.css`.** The theme is removed: `themes/winxp-zune/` and
`dist/winxp-zune.css` are deleted, and its row is gone from `dist/themes.json`
and the CONTRACT.md theme index. `winxp-luna` (the default Luna Blue XP
desktop, added in v3.3.0) remains and is unaffected — the two were always
visually distinct, not a swap of one for the other. An app still on
`winxp-zune` should switch its `data-theme`/link to `winxp-luna` or another
theme; there is no automatic redirect.

## v3.4.1 — flagship-theme fidelity pass on the v3.4.0 components

Fixes the gap where all 22 themes rendered the 19 new v3.4.0 components
(toast, alert, card, context menu, dropzone, avatar, tooltip, popover,
pagination, breadcrumbs, skeleton) with plain unstyled fallback tokens.
Seven themes with the strongest visual identity now give them real
theme-specific chrome, matching their existing idiom: `lcars` (candy-bar
borders, elbow radii), `matrix` (green glow, phosphor shadows), `tron`
(cyan glow, cut corners kept square on these), `windows95` (beveled
chrome, marching-ants tooltip), `winxp-luna` (Luna gloss), `barbie`
(pink/gold gloss), `hot-wheels` (flame glow). All new fg/bg pairs
contrast-checked (≥5:1) before landing. The remaining 15 themes are
unaffected — token-only theming is still a legitimate baseline.

## v3.4.0 — component library expansion

Non-breaking: every token and class from prior versions is unchanged. All
additions read existing base tokens with fallbacks, so every theme picks
them up with zero theme-file changes.

### Added

Sourced from real duplication found in the three consuming apps (CuTePi's
context menu and dropzone, PI9696's icon button and settings rows,
Playlist-Lab's toast/card/badge-button/empty-state) plus a curated set of
generic primitives the component landscape was conspicuously missing:

- `.ftl-toast` / `.ftl-toast-region` — transient dismissable notifications.
- `.ftl-spinner` — a bare loading indicator for non-htmx async work.
- `.ftl-context-menu` (+ `-item`, `-divider`) — cursor/anchor-positioned menu.
- `.ftl-dropzone` — drag-and-drop file target, with `.is-dragover` state.
- `.ftl-field-group` (+ `-title`) — a titled group of `.ftl-field` rows.
- `.ftl-btn-icon` — a circular icon-only button modifier on `.ftl-btn`.
- `.ftl-card` — a lighter-weight `.ftl-panel` sibling.
- `.ftl-badge-button` — a clickable badge (filter chip).
- `.ftl-empty-state` (+ `-icon`, `-title`, `-hint`).
- `.ftl-tooltip` via `[data-tooltip]` — CSS-only, no JS required.
- `.ftl-popover` — a `.ftl-dropdown`-style surface, app-toggled.
- `.ftl-accordion-item`/`-trigger`/`-panel` — built on native `<details>`.
- `.ftl-breadcrumbs` (+ `-item`, `.is-current`).
- `.ftl-pagination` (+ `-item`, `.is-active`, `.is-disabled`).
- `.ftl-alert` (+ `-info/-success/-warning/-danger`) — persistent inline banner.
- `.ftl-skeleton` (+ `-text`, `-block`) — shimmer loading placeholder.
- `.ftl-avatar` (+ `-sm`, `-lg`).
- `.ftl-stat` (+ `-value`, `-label`, `-trend`) — KPI tile.
- `.ftl-divider` / `.ftl-divider-v`.

See CONTRACT.md "Component vocabulary — v3.4.0 additions" for markup
examples of each. `demo.html` has a new "v3.4.0 additions" section.

## v3.3.0 — three more themes: Windows XP (Luna), Barbie, Hot Wheels

### Added

- **`winxp-luna`** — the default Luna Blue Windows XP desktop (glossy
  round-cornered blue title bar, tan/white content, Tahoma), distinct from
  the already-shipped `winxp-zune` reskin.
- **`barbie`** — hot-pink glamour: glossy pill chrome, gold sparkle
  headings, mint success state with dark-on-fill text.
- **`hot-wheels`** — blister-pack orange on track-black: a diagonal flame
  stripe across the app bar, a checkered-flag status strip, bold italic
  uppercase type.

All three ship a full `--ftl-app-*` layout personality (`shellAware:
true`), a `README.md`, and pass `scripts/check.py` at 0 failures / 0
warnings, including contrast: two of the three needed their accent one
shade darker than the "true" brand color to clear 4.5:1 against white fill
text (`winxp-luna`'s success green `#3d9f1e` → `#2e7a14`; `barbie`'s pink
`#e0218a` → `#c81b7a`) — noted inline in each theme's source so the
deviation from the brand reference is documented, not silent.

All additive, all inside individual themes or a single component's fixed
floor — no token or component contract changed shape.

### Fixed

- **`lcars` headings rendered in Trebuchet, not Antonio** (#8). Antonio is
  already shipped for the shell bar and readouts; `h1`-`h3` now lead with
  it too, so section titles stop reading as a second, unrelated theme next
  to the readouts.
- **`tron`'s cut-corner `clip-path` silently clipped the focus outline**
  (#9). `clip-path` clips everything the box paints, including core's
  `:focus-visible` outline — a keyboard user got no visible focus on
  buttons or panels, undetectable by `scripts/check.py`'s `outline: none`
  lint since nothing sets it to `none`. Added a `filter: drop-shadow(...)`
  focus treatment, which isn't clipped because it post-processes the
  already-cut shape. Also dropped `Eurostile, Orbitron` from the font
  stack: neither is vendored in `assets/`, so naming them just meant every
  real system silently rendered the generic-sans fallback while the stack
  claimed a face the theme doesn't ship.
- **`windows95`'s `--ftl-text` on `--ftl-bg` was 4.4:1, just under the
  4.5:1 floor** (#10). `--ftl-bg` moves from `#008080` to `#008282` — 2/255
  of extra green/blue, imperceptible on a decorative desktop backdrop that
  never carries body text, and the minimal change that crosses the floor.
  Real dialog contrast is unaffected: panels read `--ftl-surface`, not
  this token.
- **`.ftl-btn-go` had no minimum hit target** (#11): `--ftl-density`
  scaling (e.g. `cue-lab`'s `0.85` for a dense cue list) could shrink the
  one control every other element in a theme is allowed to compress
  around. Added a fixed `min-width`/`min-height: 44px` floor
  (`--ftl-go-min-target`) that density scaling cannot shrink — every other
  `.ftl-btn` in a theme keeps compressing freely.

## v3.2.0 — layout-tier themes degrade gracefully; adoption levels documented

Filed as ftl-themes#3 and #4 after real integrations (PI9696, CuTePi,
Playlist-Lab) all shipped as token-only: linking a layout-defining theme
like LCARS without adopting the `.ftl-app` shell produced "an orange-tinted
blue-future," not LCARS — technically correct, but not what "generic
project other apps can use easily" should mean without a documented path
to the real experience. All additive.

### Added

- **`.ftl-app-rail` degrades gracefully with no shell markup.**
  `core/ftl-layout.css`: `.ftl-app-rail:empty { display: none }` collapses
  a theme's decorative rail when the app added the element but left it
  empty (the documented, `aria-hidden`, no-content case); `.ftl-app:not(:has(>
  .ftl-app-rail))` collapses the column track itself when the app never
  added the element at all. Either way, a theme that opens a rail (LCARS,
  tron, wmp11, aqua, …) no longer paints an unexplained empty gutter in an
  app that hasn't adopted the shell — it just quietly doesn't reserve the
  space, per CONTRACT.md's new degrade rule: *a theme must not look broken
  one level down from what it was authored for*.
- **CONTRACT.md "Adoption levels"**: formalizes L0 (tokens only — today's
  actual state for every sibling app), L1 (the `.ftl-app` shell — layout-
  tier theming), L2 (theme-specific chrome or full `.ftl-*` component
  adoption), replacing the previous informal "adopting the shell is
  optional" note with an explicit, named ladder an integrator can point at.
- **`shellAware` field on every `dist/themes.json` entry** — `true` when a
  theme sets any `--ftl-app-*` property (the same detection
  `scripts/check.py`'s existing `layout` warning already used), so a
  picker can tell the user up front that a theme's full intent needs L1,
  instead of them discovering the gap after linking it.
- **A "Requires" note in every theme's `README.md`** naming what's lost at
  L0 and pointing at CONTRACT.md's "Adoption levels" for the fix.
- **`demo.html` L0/L1 toggle** — unchecking "App shell" strips the
  `.ftl-app*` classes from the same elements live, so the fidelity gap is
  visible in the one place a theme is meant to be evaluated, rather than
  only discoverable after a real app integration.

## v3.1.1 — contract gaps found by the first real integration

CuTePi's integration (DrEVILish/CuTePi#1) surfaced six gaps between what
the contract implied and what it actually guaranteed. All additive; no
existing field changed shape.

### Added

- **`dataTheme` field on every `dist/themes.json` entry**, explicitly equal
  to `slug` — CONTRACT.md already guaranteed this by construction, but an
  integrator had to infer or verify it themselves. Use `dataTheme`, not
  `slug`, when building a picker id.
- **`version`/`builtAt` on every manifest entry**, from `scripts/build.sh`
  (`git describe` + UTC timestamp). Since dist bundles inline the core
  component structure, every core change touches every theme's file — this
  is how an integrator confirms which build a deployment is actually
  serving. `scripts/check.py`'s dist-sync check now diffs `themes.json`'s
  content *excluding* these two fields (they legitimately change on every
  rebuild) while still failing on any other drift.
- **`dist/ftl-core.css`** — the reset + `.ftl-*` component structure alone,
  no theme, no app shell. For an app doing colour-only adoption (a token
  bridge onto its own existing classes, no `.ftl-*` markup) that doesn't
  want to load a full theme bundle just to get the component CSS it will
  never use. See CONTRACT.md "Color-only adoption".
- **CONTRACT.md**: a "Cache-busting" section recommending `?v=<manifest
  version>`, so family apps stop each inventing their own scheme (CuTePi's
  binary-mtime scheme predates this and still works — this just gives the
  next app a documented default); an "Avoiding name collisions with an
  app's own themes" section documenting the qualified-picker-id pattern
  (`app:lcars` / `ftl:lcars`) CuTePi had to invent from scratch; and the
  sibling-asset-serving requirement (previously a paragraph under "Serving
  the assets") promoted and spelled out as load-bearing, not incidental.

## v3.1.0 — palette variants, accent swatches, display options, 10 new themes

### Added

- **Palette variants** (`data-variant`) — a theme may ship more than one
  colorway under one identity, selected by an extra attribute on the
  theme's own selector (`html[data-theme="x"][data-variant="y"]`, which at
  specificity `(0,2,1)` outranks the theme's `(0,1,1)` root block, so no
  core mechanism is needed). `imac-g3` ships Bondi Blue (default) plus
  Blueberry/Grape/Tangerine.
- **Accent swatches** (`data-accent="1".."6"`) — a theme may offer curated,
  contrast-checked alternate accents as `--ftl-accent-swatch-<n>` /
  `--ftl-on-accent-swatch-<n>` pairs; core reads whichever the theme
  defines. This is the supported replacement for a "paste your own theme
  JSON" feature: every swatch is a colour the theme's author vouched for.
- **User display options**, independent of theme choice: a density
  override via inline style (`<html style="--ftl-density: 0.85">`, which
  wins over any stylesheet regardless of specificity); `data-motion`
  (`"reduced"`) to force animations/transitions off from an in-app toggle,
  not just the OS setting; `data-contrast` (`"high"`) to pull
  `--ftl-hairline`/`--ftl-muted` up to `--ftl-border`/`--ftl-text` and
  thicken the focus ring, without leaving the theme.
- **Ten new themes**: `imac-g3`, `winxp-zune`, `msdos`, `pipboy`, `nerv`,
  `aperture`, `death-star`, `lego-classic`, `steampunk`, `cyber-goth` —
  each with a `README.md`, contrast-checked, and given a distinct
  `--ftl-app-*` layout personality.

## v3.0.0 — themes control layout; instrument primitives; theme docs

### Added

- **The app shell (`core/ftl-layout.css`).** A theme is a layout as much as
  a palette. One markup contract — `.ftl-app` + `.ftl-app-bar` +
  `.ftl-app-rail` + `.ftl-app-main` + `.ftl-app-status` — which every theme
  re-arranges through `--ftl-app-*` properties, so switching theme moves the
  furniture instead of only recolouring it. LCARS opens a 6rem candy rail
  and elbows its sweep bar into it; blue-future runs edge-to-edge with no
  rail; Aqua and WMP11 become floating rounded windows; Windows 95 and
  WinAmp become beveled window chrome. The rail is decorative and painted
  in CSS, so no app ships theme-specific markup. Adopting the shell is
  optional.
- **Instrument primitives**: `.ftl-meter` (+ `.ftl-meter-v`, peak hold,
  tokenised band thresholds), `.ftl-readout` (+ `-lg`/`-sm`/`-unit`),
  `.ftl-transport` + `.ftl-btn-go`, and `.ftl-lamp`. These exist because the
  themes here are control surfaces — a recorder, a show console, a starship
  computer — and a palette alone cannot express that.
- **`--ftl-density`** — scales button, table-cell and panel padding.
  `cue-lab` sets `0.85` (fit the cue list), `lcars` sets `1.15` (wall panel).
- **A `README.md` beside every theme's CSS**, stating what that theme is
  trying to achieve: the reference, its core values, why the significant
  token values are what they are, what not to change, and the tell-tales of
  an inauthentic result. The lint now fails a theme that has none.
- Lint rules for the two above: `docs` (README present, with the expected
  sections) and `layout` (warns when a theme defines no `--ftl-app-*`
  personality).

### Changed

- **`blue-future`'s palette is reconciled against its reference device**
  rather than approximating it: `--ftl-accent` `#2fd6ff`→`#00d9ff`,
  `--ftl-border` `#176095`→`#0f3a5c`, `--ftl-surface` `#07172a`→`#0a1526`,
  `--ftl-text` `#dff4ff`→`#cfeeff`, `--ftl-muted` `#7ca6c3`→`#5b8aa8`,
  `--ftl-danger` `#ff5f87`→`#ff3355`, `--ftl-success` `#42ddb2`→`#2bffb0`,
  `--ftl-warning` → `#ff8c1a`, and the font stack leads with Consolas.
  Apps that used the old values will see a slight shift.
- `themes/lcars/chrome.css` is demoted to the optional richer frame; the
  shell is the default path. The Antonio `@font-face` moved into
  `theme.css`, since the shell's bar and the readouts both use it.
- `demo.html` is built on the shell, so the theme switcher demonstrates the
  layout change, and exercises the instrument primitives.

## v2.0.0 — app-agnostic contract, hardened

### Breaking

- **`--ctp-*` tokens renamed to `--ftl-*`.** An app bridging its own tokens
  must update its alias block.
- **Bootstrap class names dropped.** Themes no longer style `.btn`,
  `.form-control`, `.table-dark`, `.navbar`, `.modal-content`; the
  vocabulary is now `.ftl-*` (see `CONTRACT.md`). An app can bridge by
  aliasing tokens and adopting the `.ftl-*` classes incrementally.
- **All app-specific selectors removed.** Nothing in this repo references
  any particular application's markup any more.
- **New required tokens**: `--ftl-on-accent`, `--ftl-on-danger`,
  `--ftl-on-success`. A theme omitting them now fails the lint.
- **Themes must set component look via `--ftl-<component>-*` at root
  scope**, not by declaring `background`/`color` on base component
  selectors. See the fix below for why.

### Fixed

- **Button variants were silently erased in 6 of 9 themes.** A theme's
  `html[data-theme="x"] .ftl-btn` rule (specificity 0,2,1) outranked core's
  unscoped `.ftl-btn-danger` (0,1,0), so semantic fills never applied — a
  delete button rendered identically to a normal one in `matrix`, `tron`,
  `winamp-classic` and `wmp11`. Components now read local custom properties
  with inline fallbacks, and variants set those properties on the element,
  where a declaration always beats an inherited one regardless of
  specificity. Verified: all 9 themes now resolve their semantic fills.
- **The LCARS display font never loaded** — the vendored Antonio files had
  no `@font-face` rule. Added, and `scripts/build.sh` now rewrites relative
  asset URLs for the `dist/` bundles so they resolve from there.
- **Invalid `border-radius` in the LCARS chrome** (a comma-separated list,
  which browsers drop whole) replaced with a valid shorthand.
- **`windows95` inputs had no focus indicator**: the theme set
  `outline: none` and replaced it with a `box-shadow` identical to its
  resting state. Core now always draws the outline; themes recolor it via
  `--ftl-focus` or add a glow via `--ftl-focus-ring`.
- **`cue-lab`'s `* { box-shadow: none !important }`** also erased
  `.ftl-table tr.is-active`'s row marker. "Flat" is now expressed by
  leaving shadow properties unset; row states additionally carry a
  background so no single language is load-bearing.
- **Contrast failures** in `aqua` (primary), `cue-lab` (danger) and `lcars`
  (danger) — palettes adjusted to clear 4.5:1.
- **Core's achromatic fallbacks**: were the blue-future palette, so a theme
  with a missing token inherited a plausible-looking dark navy that went
  invisible on light themes. Now obviously-wrong grays.

### Added

- `scripts/check.sh` — contract lint (token completeness, the variant rule,
  focus indicators, universal `!important`, contrast floors, stale `dist/`,
  manifest sync), run in CI by `.github/workflows/ci.yml`. Every rule maps
  to a bug in the "Fixed" list above.
- `dist/themes.json` — machine-readable theme index, so apps and `demo.html`
  stop hardcoding or scraping the theme list.
- **htmx state styling**: `.ftl-indicator`, plus `.htmx-request`,
  `.htmx-swapping`, `.htmx-added` and `.htmx-settling` treatments, themeable
  per theme. Previously every consuming app would have hand-rolled this.
- **New components**: `.ftl-modal-overlay` (was left to each app to
  reinvent), `.ftl-tabs`/`.ftl-tab`, `.ftl-label`/`.ftl-field`/
  `.ftl-field-hint`, `.ftl-textarea`, `.ftl-toolbar`, `.ftl-panel-header`,
  and the `.ftl-mono` tabular-numerals utility.
- Six new themes: `windows95`, `matrix`, `tron`, `aqua`, `winamp-classic`,
  `wmp11`.
- `demo.html` now builds its switcher from the manifest, exercises every
  component including htmx states, and has a `?chrome=1` mode that renders
  the LCARS chrome primitive.
- `docs/theme-backlog.md`, `docs/lcars-chrome.md`, `docs/authoring-a-theme.md`,
  `scripts/new-theme.sh`.
- `color-mix()` uses are now behind `@supports` with flat-color fallbacks.

### Known issues

- `windows95`'s body text on its teal *page backdrop* is 4.4:1 (the lint
  warns). Text in that theme sits on `#c0c0c0` panels at 11.5:1; the teal is
  a decorative desktop color that carries no body text, which is why this is
  a warning rather than a failure.
- `windows95` and `tron` name reference fonts (MS Sans Serif, Eurostile)
  that aren't web-available and fall back. Vendoring open substitutes is
  tracked in `docs/theme-backlog.md`.
