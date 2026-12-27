# Testing

All the rendered checks run through Playwright from `scripts/node_modules`
(gitignored, no package.json). Install Playwright and axe-core there in
**one** command: npm prunes any package a later `npm i` doesn't name, so
installing axe-core alone deletes Playwright.

```sh
npm i --no-save --no-package-lock --prefix scripts playwright@1.63.0 axe-core
npx --prefix scripts playwright install firefox   # optionally add webkit as well
```

`FIREFOX_PATH` and `WEBKIT_PATH` override the executable. Shared plumbing
(engines, known issues, the static server, the theme-ready wait) lives in
`scripts/_harness.mjs`.

| Script | What it checks |
|---|---|
| `scripts/theme-ready.sh <slug>` | Every gate below for one theme, with a PASS/FAIL/WARN summary |
| `scripts/check.sh` (`check.py`) | Contract lint (`--no-build` skips rebuild), script `--test` suites, Python unit checks, and Node JS bridge checks |
| `scripts/test_cssparse.py` | CSS parser, manifest color, and bundle selector edge cases |
| `test/feature_edge_cases.py`, `test/feature_bridges.mjs` | Theme inheritance failures and JS bridge edge cases (dependency-free) |
| `test/theme_pack_validation.py` | Scoped local pack CSS, asset requests, and manifest types |
| `test/verification_tools.py` | Failed capture preservation, isolated core fixtures, and accessibility errors |
| `test/harness_browser.mjs` | Theme readiness rejects wrong stylesheets, variants and failed preparation |
| `test/feature_extensions_browser.mjs` | Rendered feature flows: family themes, reduced motion, feedback drawing (requires Playwright) |
| `test/interaction_browser.mjs` | Real pointer, keyboard and frame flows: window resize and split, Always On Top, tint sync, RTL carousel, Winamp playback |
| `test/page_errors_browser.mjs` | Every example page: script errors, failed requests, repeated ids, dangling id references and dead links, on load and after pressing every button |
| `test/desktop_os_browser.mjs` | The desktop page across OS themes: windows, start menus, apps, phone home screen |
| `test/phone_browser.mjs` | What you would check on a real phone, with real touches: see "Phone checks" |
| `test/slim_browser.mjs` | `scripts/slim.py` output looks the same as the full bundle on every example page |
| `scripts/core_regressions.mjs` | Core layout bugs reported by adopting apps |
| `scripts/v5_audit.mjs` | Overflow, touch targets, spacing, text-to-edge, XL cap |
| `scripts/a11y_audit.mjs` | axe-core on every example page |
| `scripts/screenshot_themes.py` | Screenshot baselines |

# Ready for review: `scripts/theme-ready.sh`

```sh
scripts/theme-ready.sh westworld                    # firefox
scripts/theme-ready.sh westworld --engine webkit    # add engines (repeatable)
```

Runs, in order: `build.sh`; `check.py --theme <slug> --no-build`;
`core_regressions.mjs <slug>`; `v5_audit.mjs` on the theme and its
variants (dashboard, components, nesting; all 17 target devices; `--strict`);
and `a11y_audit.mjs` on the theme and a reference theme with `--blame <slug>`
(fails only on serious/critical rules the theme causes, not ones every theme
shares). Budgets are
deferred and excluded from the default gate; run `python3 scripts/check.py
--budgets` when doing a later optimization pass. Logs go to
`$TMPDIR/theme-ready-<slug>/`
(default `/tmp`). Exit 1 when any gate FAILs.

# Engines and known issues

`v5_audit.mjs`, `core_regressions.mjs`, `a11y_audit.mjs` and
`screenshot_themes.py` take `--engine firefox|webkit`
(repeatable, default firefox). An engine that isn't installed prints a
`SKIP` line and the run carries on with the others. Strict device and
accessibility audits fail when no measurements run.

`test/engine-known-issues.json` lists engine-specific differences that are
reported as warnings instead of failures:

```json
{ "webkit": [ { "script": "v5_audit", "match": "^aqua iphone-15-pro \\S+ overflow$",
                "reason": "WebKit sizes the gel scrollbar into the layout (bug link)" } ] }
```

`match` is a regular expression tested against the failure's key:

| script | key |
|---|---|
| `v5_audit` | `<theme> <device> <page> <check>`, check one of `overflow`, `targets`, `spacing`, `edgeText`, `xl`, `error` |
| `core_regressions` | `<theme>: <message>` (the FAIL line's text) |
| `screenshots` | `<theme>/<page>` |
| `a11y` | `<theme> <tier> <page> <axe rule id>` |

Keep entries narrow, give a reason (with the browser bug where there is
one), and delete them when the engine is fixed.

# Phone checks: `test/phone_browser.mjs`

So nobody has to pick up a phone before a release. `test/_phone.mjs` sends
real touches (start, move, end, cancel) through each engine's own input
channel, and adds the phone behaviour desktop engines leave out:

- **The browser takes over a swipe.** Where `touch-action` lets the page pan
  along the finger's path, the touch is cancelled and the page scrolls, as on
  a phone. A drag that needs `touch-action` and lacks it fails here.
- **iPhone sliders** move only when touched on the thumb.
- **Safe areas.** `env(safe-area-inset-*)` is 0 on a desktop, so served CSS is
  rewritten with each phone's notch, home bar and corner sizes.
- **Long press** with Android's `contextmenu` event and without it (iPhone).

| `--part` | Checks |
|---|---|
| `pages` | Every page: nothing under the notch or home bar, no sideways scroll (also after turning the phone, and with 130% text), 16px form text (iPhone zoom), the focused field visible above the on-screen keyboard, no spot where a swipe can't scroll, pinch zoom allowed |
| `sliders` | One of every kind of slider and knob on every page: dragging along it moves it, swiping across it scrolls and changes nothing |
| `desktop` | Windows drag, held or not, and resize; icons drag; long press opens the menu on screen; the Start menu and each submenu open by tap and stay on screen |
| `menus` | Every popover button: not covered, opens on tap, stays on screen and clear of the notch |

```sh
node test/phone_browser.mjs --engine webkit                      # everything, about 20 minutes
node test/phone_browser.mjs --part sliders --page player         # one part, one page
for i in 1 2 3 4; do node test/phone_browser.mjs --part pages --shard $i/4 & done; wait
```

`--device` takes `iphone`, `iphone-landscape`, `iphone-se`, `small-android`
and `fold`. What this can't show: how it feels (speed, haptics, momentum), a
phone maker's own browser changes, and bugs in iOS itself that WebKit's
desktop build doesn't share.

# Every page in every theme: `a11y_audit.mjs --fast`

The normal audit runs every rule and loads the page for each theme. `--fast`
loads it once, swaps all 87 themes and their variants with the page's own
picker, and runs only what a theme can change (contrast, target size):

```sh
for i in 1 2 3 4; do node scripts/a11y_audit.mjs --fast --shard $i/4 --out /tmp/a11y-$i.json & done; wait
```

# Visual regression testing

`scripts/screenshot_themes.py` screenshots every theme in `dist/themes.json`
against the 7 baseline example pages (`components.html`, `dashboard.html`,
`marketing.html`, `ticketsystem.html`, `powerstation.html`, `soundmixer.html`,
`livechat.html`) at a fixed 1280x900 viewport, and either accepts those
screenshots as the new baseline or diffs them against the committed one.
`v5_audit.mjs` separately checks all 17 device viewports; `a11y_audit.mjs`
checks Mobile and Desktop.

## Usage

```sh
python3 scripts/screenshot_themes.py              # diff mode: compare against test/visual-baseline/
python3 scripts/screenshot_themes.py --baseline    # (re)write the committed baseline
python3 scripts/screenshot_themes.py --threshold 0.5   # tune diff sensitivity
python3 scripts/screenshot_themes.py --engine webkit   # another engine (repeatable)
python3 scripts/screenshot_themes.py --theme lcars~voyager --workers 1
```

A base slug includes its variants. Use `--theme slug~variant` to capture only
that palette's dashboard. The default is at most two simultaneous browsers.
Use `--workers 1` on memory-constrained machines. Missing captures prevent
updates to the accepted baseline.

Firefox's baseline is `test/visual-baseline/`; each other engine has its
own, `test/visual-baseline-<engine>/` (engines rasterise text and gradients
differently, so they are never compared with each other). The diff needs
Pillow (`python3 -m pip install pillow`).

Diff mode reports a pass/fail and a diff percentage per theme/page, and
writes any failing comparisons to `test/visual-diffs/` (gitignored
scratch output, not committed) for manual review.

## When to use `--baseline`

Only after confirming a rendering change is *intentional* — e.g. one of
this project's theme fidelity fixes, a new theme, or a core CSS change
that's meant to affect how existing themes render. Re-running with
`--baseline` overwrites `test/visual-baseline/` with the current
rendering, so don't run it reflexively just because diff mode reported
failures — read the diffs first.

## What's committed vs. not

- `test/visual-baseline/<slug>/<page>.webp` — committed. This is the
  accepted-good rendering of every theme × example page combination.
- `test/visual-baseline-<engine>/` — committed, once someone with that
  engine installed writes it.
- `test/visual-diffs/` — gitignored. Scratch output from a failing diff
  run, for local review only (one folder per engine,
  `test/visual-diffs/<engine>/`).

This is a local dev tool, not a CI gate — consistent with this project's
convention of running checks locally/manually rather than via GitHub
Actions (see CONTRACT.md).

# v5 audit (overflow, touch targets, spacing)

`scripts/v5_audit.mjs` is the PLAN.md §5 "Enforced by a check" pass. It
serves the repo root itself and loads the themed example pages across 17
device sizes, including phones in both orientations, foldables, a laptop
and a 1440p desktop. It checks horizontal overflow, touch-target size (44px
on mobile/tablet, 24px on desktop/xl), 8px gaps between targets on touch
tiers, text within 4px of a bordered/filled box edge, and the 1800px
centred `.app` cap on xl.

The text-to-edge check skips, whatever their `display`: chips whose tight
padding is the design (`.badge`, `code`, `kbd`, `samp`, `mark`, `.mention`,
`.tag`), anything inside `.visually-hidden`, `legend` (a caption that sits
on its fieldset's frame line by design), and anything with
`data-audit-edge="ignore"` on itself, an ancestor or the box it is measured
against. Use the attribute only for text that sits on a frame line by
design, and say why in a comment beside it.

```sh
node scripts/v5_audit.mjs                                  # everything (report mode, exit 0)
node scripts/v5_audit.mjs --theme blue-future --page dashboard --device iphone-15-pro
node scripts/v5_audit.mjs --theme lcars~voyager --strict   # exit 1 on any failure
```

`--theme`, `--page` and `--device` repeat. Palette variants default to the
dashboard and honour all explicit `--page` choices. A summary table goes to
stdout. The full report lists selectors and sizes in `test/v5-audit/report.json`
(gitignored) or the file selected with `--out`.

# Accessibility: `scripts/a11y_audit.mjs`

axe-core's WCAG 2.0/2.1/2.2 A and AA rules on every example page (each
root `*.html` that loads a theme, so new pages are picked up), per theme,
at Mobile (393x852, touch) and Desktop (1280x800). Palette variants default
to the dashboard and honour all explicit `--page` choices.

```sh
node scripts/a11y_audit.mjs --theme blue-future --theme windows95   # report mode
node scripts/a11y_audit.mjs --theme silo --page dashboard --tier mobile
node scripts/a11y_audit.mjs --theme minimal~dark --page soundmixer --out /tmp/mixer.json
node scripts/a11y_audit.mjs --strict                                # exit 1 on any serious/critical
node scripts/a11y_audit.mjs --theme silo --theme blue-future --blame silo   # exit 1 only on what silo causes
```

It prints rules and nodes by impact per theme, page and tier, then every
rule worst first, attributed to **core/page** (it fails the same way, same
node count, in every theme run on that page and tier) or to the **themes**
it fails only in, or fails worse in. Attribution needs two or more themes
in the run. The full report goes to `test/a11y/report.json` (gitignored)
or the file selected with `--out`.

# Performance budgets

`check.py --budgets` reports when a theme's bundle is over its gzipped budget,
its own CSS exceeds the theme threshold, or vendored fonts exceed the
per-file/total thresholds. This diagnostic is intentionally outside the
default lint and theme-ready gates while optimization is deferred.
`python3 scripts/check.py --budgets` prints the table; `--theme <slug>`
(repeatable) limits the lint to those themes, and failures outside them
(core, stale dist, other themes) become notes that don't affect the exit
status.
