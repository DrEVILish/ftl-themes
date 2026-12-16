# Repository instructions

## CSS before JavaScript

- When touching a JavaScript style, DOM action, transition or animation,
  first check whether HTML, modern CSS available at Baseline 2024, or a native
  browser feature can do the job. Prefer CSS for presentation and state; keep
  JS for data, app logic, persistence, or behavior CSS cannot express.
- Do not add JS to calculate layout already available through CSS media,
  container, or viewport features. A small JS bridge is appropriate only when
  app code needs a CSS result or browser-only metadata exposed as data.
- Never use `padding-block`, `padding-top`, or `padding-bottom` shorthands on
  `.app-bar` or `.app-status` without preserving `+ env(safe-area-inset-top, 0px)`
  / `+ env(safe-area-inset-bottom, 0px)` (see `CONTRACT.md` "iOS Standalone /
  Add-to-Home-Screen PWA Header Guardrail").

## Browser testing (no Chromium)

- Never use a Chromium-based browser (Chromium, Chrome, Edge, Brave, Opera,
  Vivaldi, or `chromium_headless_shell`) for testing, screenshots, auditing, or
  visual verification.
- Always use a non-Chromium browser engine instead — specifically **Firefox
  (Gecko)** or **WebKit** (for example Playwright `--engine firefox` and/or
  `--engine webkit`, `FIREFOX_PATH` / `WEBKIT_PATH`, or system Firefox /
  WebKit).
- Do not add or run Chromium-only CDP scripts, or
  silently fall back to Chromium when Firefox or WebKit is unavailable; report
  the missing non-Chromium engine explicitly instead.

## Verification and review guardrails

- **Audit siblings and inverse rules.** Whenever fixing a selector, media-query
  breakpoint, attribute, icon/launcher, or theme override, search the
  repository for every sibling instance and inverse media query (`min-width` vs
  `max-width`, light vs dark themes, desktop icon vs dock/taskbar launcher,
  every channel/strip) so partial fixes and colliding breakpoints do not ship.
- **Test full event and cross-frame cycles.** Whenever changing `postMessage`,
  `dispatchEvent`, pointer capture/drag listeners, or state sync, trace the
  complete round trip (`parent → child → parent`, press → leave element →
  release) and add regression tests in `test/feature_bridges.mjs` that wire
  both sides together instead of mocking one side in isolation.
- **Keep batches focused and critique diffs before pushing.** Prefer smaller
  subsystem commits over massive cross-repo passes. Whenever an edit touches
  more than ~5 source files or modifies shared `core/` CSS, `assets/js/`
  bridges, or OS theme chrome, run a read-only diff critique before committing
  and pushing.
- **Finish every requested phase.** Track multi-phase instructions (such as
  "fix, push, then re-critique") explicitly in the step list so trailing phases
  survive context compaction, and never mark work done while a requested phase
  remains unexecuted.

## Versioning and releases

- Use semantic versions in `MAJOR.MINOR.PATCH` order. Determine the current
  release from the latest versioned heading in `CHANGELOG.md` and confirm it
  against Git tags when available. Do not infer the release number from a
  plan title, feature size, commit count, or the contract number.
- A patch release (`x.y.Z`) fixes defects or documentation without adding
  public capability. A minor release (`x.Y.0`) adds backward-compatible
  features, components, themes, or supported behavior. A major release
  (`X.0.0`) changes the public contract incompatibly, such as removing or
  renaming classes, tokens, or required integration behavior.
- “Major feature” describes scope, not the SemVer major digit. If the current
  major line is already established, ship compatible feature sets as the
  next minor release (for example, `5.1.0` to `5.2.0`). Never reset an active
  line to `5.0.0` because a feature set feels substantial.
- Keep the library release number separate from the theme contract version.
  `dist/themes.json`'s `contract` field and `CONTRACT` in
  `scripts/build_manifest.py` change only when markup/token compatibility
  changes. The manifest's `version` is a generated content hash; never set it
  to a SemVer string by hand.
- Update release-facing references together: the versioned `CHANGELOG.md`
  heading, `README.md`, `PLAN.md` release status when relevant, and any
  minimum-library-version examples or fixtures affected by new features.
  Keep a pack's `minimumLibraryVersion` at the oldest release that supports
  the pack's requirements, not automatically at the newest release.
- Before choosing a bump, record whether the change adds compatible public
  capability or breaks an existing contract, then apply the patch/minor/major
  rules above. Base a changelog heading's summary and date on what actually
  shipped, not the original plan or implementation start date.
- Keep unreleased notes under `## Unreleased`. At release, move the shipped
  notes under one newest-first `## vX.Y.Z — summary (YYYY-MM-DD)` heading and
  leave `Unreleased` ready for future work. Group notes under `Added`,
  `Changed`, `Fixed`, and `Removed` when that makes the changes easier to
  scan; omit empty groups. Describe user-visible effects and link migration
  guidance for breaking changes.
- Add or update a migration guide for breaking releases. Do not describe an
  additive minor release as breaking solely because it contains a large
  feature set.
- Rebuild generated distribution files with `scripts/build.sh`; do not edit
  `dist/` outputs by hand. Check the manifest contract field, generated
  component index, changelog, README and package/version examples for
  consistency before committing a release.
