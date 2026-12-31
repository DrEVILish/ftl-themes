#!/usr/bin/env python3
"""Contract lint for ftl-themes.

Every rule corresponds to a bug that actually shipped once:

  tokens     a theme omitting a token silently inherited core's fallback,
             which looked plausible on dark themes and invisible on light.
  variants   a theme declaring background/color on a BASE component selector
             outranks core's unscoped variant rules (html[data-theme] .btn
             is 0,2,1 vs .btn-danger at 0,1,0), so danger/success buttons
             silently lost their fill. Themes must set --<comp>-* at root
             scope instead: a declaration on the element always beats an
             inherited one, so variants keep winning.
  focus      a theme setting `outline: none` left controls with no visible
             keyboard focus indicator.
  important  `* { box-shadow: none !important }` also erased the table's
             is-active row marker.
  contrast   filled controls painted with --bg as the foreground fail on
             light palettes; --on-* exist to prevent it. Soft checks
             (page-backdrop text, AAA target, accent legibility) are skipped
             for themes whose README documents a `contrast-exempt:` rationale;
             the hard 4.5:1 floor never is.
  dist       committed bundles must match a fresh build, since submodule
             consumers cannot run the build themselves. themes.json is
             deterministic (content-hash version, no wall-clock fields), so
             it is checked like every other dist file.
  docs       a theme without a stated intent gets "improved" into a different
             theme by the next contributor. Requires "Signature details" too,
             not just "Core values" — that's the section components.html's
             compare mode surfaces, and 11 themes shipped without it before
             a v3.5.1 pass caught the gap.
  layout     a theme is a layout as much as a palette; one that sets no
             --app-* property renders in the default arrangement.
  motion     unprompted infinite animation plays for users who asked the OS
             to stop it; gate it behind prefers-reduced-motion: no-preference
             (the matrix pattern), never behind nothing.
  requires   a theme without a Requires: L0/L1 badge leaves apps guessing
             whether it needs the app shell (the LCARS-on-a-token-only-app
             failure). All 26 themes were badged in one pass (#18); new
             themes must ship one too — promoted from warn to fail once
             the rollout reached 100%.
  icons      dist/icons/<slug>.svg (the theme's merged icon sprite — the
             generic set plus any themes/<slug>/icons.svg overrides) must
             exist and be well-formed XML, and an override file may only
             replace an id the generic sprite actually defines — an unused
             override silently never applies, since scripts/build_icons.py
             merges by id.
  color-scheme  without it, UA-owned chrome (scrollbars, native date/time
             pickers, autofill) renders for the wrong palette under every
             dark theme, even though every control is themed
             correctly. Declaring it changes no behavior — themes still
             don't respond to prefers-color-scheme, by design.
  remote-url a theme or core file referencing a remote url()/@import makes
             every consumer depend on connectivity; a field-offline
             consumer (a recorder with no network) needs every bundle to
             work fully embedded.
  chrome     chrome.css is concatenated into the same bundle as theme.css,
             so every per-rule check (variants, focus, important, motion,
             remote-url) applies to it too — it used to be skipped entirely.
  scheme     the manifest's scheme/luminance must match a re-derivation from
             the theme source, so hand-edited manifests can't drift. Distinct
             from the color-scheme rule above: this checks the *manifest's*
             stamped value against the CSS; that one checks the CSS declares
             a value at all.
  budget     optional diagnostic for bundle size, theme CSS, and vendored
             fonts; deliberately not part of the default quality gate
             below.

Usage: check.py [--theme slug]... [--budgets]
  --theme    lint only these themes; failures and warnings not attributed to
             them (core, dist, other themes) are printed as notes and do not
             affect the exit status.
  --budgets  print the size table (bundle, theme CSS, fonts) per theme.
"""
import argparse
import glob
import gzip
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

import cssparse  # noqa: E402
import build_manifest  # noqa: E402  (sys.path[0] is scripts/ when run as a script)
import theme_inheritance  # noqa: E402

# Performance budgets (PLAN.md §20), in bytes. Reported as warnings for now;
# they become failures once v5 ships. Set from the 2026-10 distribution of
# the 42 themes:
#  - Whole bundle, gzipped (reset + core + components + layout + theme):
#    core alone is ~112 KiB on 2026-10-02 with 11 v5 component groups (it
#    was ~81 KiB before them) and themes add 1.4-12.5 KiB, so bundles run
#    114-124 KiB. 144 KiB leaves ~20 KiB for the groups still to land plus
#    the largest theme; past it core needs splitting into opt-in groups,
#    not a theme fix. Every theme crossing it at once means core grew.
#  - The theme's own theme.css + chrome.css, gzipped: median 4.4 KiB, 90th
#    percentile 8.8 KiB, largest lcars at 12.5 KiB (it ships chrome.css).
#    16 KiB is a quarter above the heaviest legitimate theme.
#  - Vendored fonts: a Latin-subset woff2 of one weight is 10-35 KiB (most
#    files here are 12-22 KiB), and themes use 1-4 files. 40 KiB per file
#    flags an unsubsetted face; 64 KiB per theme is about three subset
#    weights. Fonts are counted from the theme's own url("assets/fonts/…").
BUDGET_BUNDLE_GZ = 144 * 1024
BUDGET_THEME_GZ = 16 * 1024
BUDGET_FONT_FILE = 40 * 1024
BUDGET_FONTS_TOTAL = 64 * 1024

failures = []
warnings = []


def fail(theme, rule, msg):
    failures.append(f"{theme}: [{rule}] {msg}")


def warn(theme, rule, msg):
    warnings.append(f"{theme}: [{rule}] {msg}")


strip_comments = cssparse.strip_comments

REDUCE_GATE = re.compile(r"prefers-reduced-motion\s*:\s*reduce", re.I)
MOTION_GATE = re.compile(r"prefers-reduced-motion\s*:\s*no-preference", re.I)


def in_gate(context, gate):
    return any(gate.search(p) for p in context)


def token_decls(body):
    """{name: value} for the --* declarations in a block, name unprefixed."""
    return {n[len("--"):]: v for n, v in cssparse.declarations(body)
            if n.startswith("--")}


def variant_of(selector):
    m = re.search(r'\[data-variant="([\w-]+)"\]', selector)
    return m.group(1) if m else None


contrast = build_manifest.contrast


def resolve(tokens, value):
    """build_manifest.resolve_color over check.py's unprefixed token names.
    A translucent result keeps its alpha: the pair site composites it."""
    return build_manifest.resolve_color({"--" + k: v for k, v in tokens.items()}, value)


def over(fg, bg):
    """Composite a possibly translucent color over an opaque one."""
    if fg[3] >= 1:
        return fg
    return tuple(fg[i] * fg[3] + bg[i] * (1 - fg[3]) for i in range(3)) + (1.0,)


def check_contrast(theme, tokens, exempt):
    for label, fg_tok, bg_tok, floor, hard in (
        ("primary button", "on-accent", "accent", 4.5, True),
        ("danger button", "on-danger", "danger", 4.5, True),
        ("success button", "on-success", "success", 4.5, True),
        ("body text", "text", "surface", 4.5, True),
        # Muted is used for small essential text (form labels, table
        # headers, tabs), so it gets the full AA floor, on both surfaces.
        ("muted text", "muted", "surface", 4.5, True),
        ("muted text on surface-2", "muted", "surface-2", 4.5, True),
        # State colors used as TEXT (.status, .stat-trend, colored
        # badges, danger menu items) read --<state>-text, falling back
        # to the fill color. A fill that works behind a button is often
        # unreadable as small text on the surface itself.
        ("success text", "success-text|success", "surface", 4.5, True),
        ("warning text", "warning-text|warning", "surface", 4.5, True),
        ("danger text", "danger-text|danger", "surface", 4.5, True),
        ("body text on page backdrop", "text", "bg", 4.5, False),
        ("body text (AAA)", "text", "surface", 7.0, False),
        ("body text on backdrop (AAA)", "text", "bg", 7.0, False),
        ("accent legibility", "accent", "surface", 3.0, False),
        ("accent on page backdrop", "accent", "bg", 3.0, False),
        # Conversation and file chips (v4.1): each side falls back along
        # the same chain core's rule does, so a theme that sets only the
        # bubble fill is still measured against the text it will get.
        ("message text", "message-fg|text", "message-bg|surface", 4.5, True),
        ("own message text", "message-own-fg|message-fg|text", "message-own-bg|message-bg|surface", 4.5, True),
        ("attachment text", "attachment-fg|text", "attachment-bg|surface-2", 4.5, True),
    ):
        if not hard and exempt:
            continue
        fg_tok = next((t for t in fg_tok.split("|") if t in tokens), fg_tok.split("|")[-1])
        bg_tok = next((t for t in bg_tok.split("|") if t in tokens), bg_tok.split("|")[-1])
        fg = resolve(tokens, mix_colors(tokens, tokens.get(fg_tok, "")))
        bg_raw = tokens.get(bg_tok, "")
        bg_one = resolve(tokens, mix_colors(tokens, bg_raw))
        bg_list = [bg_one] if bg_one else background_stops(tokens, bg_raw)
        if not (fg and bg_list):
            continue
        base = resolve(tokens, tokens.get("bg", ""))
        resolved_bgs = []
        for bg in bg_list:
            if bg[3] < 1:
                if bg_tok == "bg" or not base or base[3] < 1:
                    continue  # translucent with nothing known behind it
                bg = over(bg, base)
            resolved_bgs.append(bg)
        if not resolved_bgs:
            continue
        worst_bg = min(resolved_bgs, key=lambda b: contrast(over(fg, b), b))
        fg_c = over(fg, worst_bg)
        ratio = contrast(fg_c, worst_bg)
        if ratio < floor:
            msg = (f"{label}: --{fg_tok} {fg_c[:3]} on --{bg_tok} {worst_bg[:3]} = "
                   f"{ratio:.1f}:1 (floor {floor}:1)")
            (fail if hard else warn)(theme, "contrast", msg)

    # Check explicit root hover fill overrides for filled button variants.
    base_surf = resolve(tokens, tokens.get("surface", "")) or (0, 0, 0, 1.0)
    for label, fg_tok, hv_tok in (
        ("primary button hover", "on-accent", "btn-primary-bg-hover"),
        ("danger button hover", "on-danger", "btn-danger-bg-hover"),
        ("success button hover", "on-success", "btn-success-bg-hover"),
    ):
        if hv_tok not in tokens:
            continue
        fg = resolve(tokens, tokens.get(fg_tok, ""))
        stops = [over(s, base_surf) for s in background_stops(tokens, tokens[hv_tok])]
        if not (fg and stops):
            continue
        worst = min(contrast(over(fg, s), s) for s in stops)
        if worst < 4.5:
            fail(theme, "contrast", f"{label}: --{fg_tok} {fg[:3]} on --{hv_tok} = {worst:.1f}:1 (floor 4.5:1)")


def check_state_text(theme, tokens, css, variant=None, rules=None):
    """State-coloured small text on the three tinted places core puts it: a
    tinted .badge, a selected table row and the .app-status strip."""
    surface = resolve(tokens, tokens.get("surface", ""))
    page = resolve(tokens, tokens.get("bg", "")) or (0, 0, 0, 1.0)
    if not surface:
        return
    surface = over(surface, page)
    root = f'html[data-theme="{theme.split("[")[0]}"]'
    parsed = cssparse.rules(css) if rules is None else rules
    rules = [r for r in parsed if cssparse.unconditional(r.context)]

    def scoped(*parts):
        """tokens plus what the theme (then the variant) sets on those parts."""
        out = dict(tokens)
        for want in (None, variant) if variant else (None,):
            pre = root + (f'[data-variant="{want}"]' if want else "")
            for r in rules:
                if any(re.fullmatch(re.escape(f"{pre} {p}") + r"(:not\([^)]*\))?", r.selector) for p in parts):
                    out.update(token_decls(r.body))
        return out

    def measure(where, fix, toks, fg_value, bg_value, base, gradients=False):
        # A gradient under ink the theme chose is a job for the rendered audits.
        if not gradients and len(color_stops(toks, bg_value)) > 1:
            return
        fg = resolve(toks, fg_value)
        stops = [over(s, base) for s in background_stops(toks, bg_value)]
        if fg and stops:
            worst = min(contrast(over(fg, s), s) for s in stops)
            if worst < 4.5:
                fail(theme, "contrast", f"{where} is {worst:.2f}:1 (floor 4.5:1). {fix}")

    strip = scoped(".app-status")
    strip_bg = strip.get("app-status-bg") or "var(--surface)"
    row_bg = tokens.get("row-selected-bg", "color-mix(in srgb, var(--accent) 18%, transparent)")
    for state in ("accent", "danger", "success", "warning"):
        text = f"{state}-text" if f"{state}-text" in tokens else state
        fix = f"Set --{state}-text."
        badge = scoped(".badge", f".badge-{state}")
        badge_bg = badge.get("badge-bg") or f"color-mix(in srgb, var(--{state}) 20%, var(--surface))"
        measure(f".badge-{state} text", fix, badge, badge.get("badge-fg", f"var(--{text})"), badge_bg, surface)
        if state == "accent":
            continue
        # A table sits on a panel or straight on the page.
        for where, base in (("a panel", surface), ("the page", over(resolve(tokens, tokens.get("app-main-bg", "")) or page, page))):
            measure(f"{state} status in a selected row on {where}", fix, tokens,
                    tokens.get("row-selected-fg", f"var(--{text})"), row_bg, base)
        text = f"{state}-text" if f"{state}-text" in strip else state
        state_fg = strip.get("app-status-state-fg") or f"var(--{text})"
        measure(f"{state} status in .app-status", "Set --app-status-state-fg.",
                strip, state_fg, strip_bg, page, gradients=True)


def check_accents(theme, tokens):
    """Every accent choice, as experience.css applies it: its ink on the fill,
    and the pick as text on the theme's surfaces."""
    page = resolve(tokens, tokens.get("bg", "")) or (0, 0, 0, 1.0)
    for n in range(1, 7):
        name = f"accent-swatch-{n}"
        if name not in tokens:
            continue
        if f"on-{name}" not in tokens:
            fail(theme, "accents", f"--{name} has no --on-{name}; declare both halves.")
            continue
        picked = {**tokens, "accent": tokens[name], "on-accent": tokens[f"on-{name}"]}
        fill = resolve(picked, "var(--accent)")
        ink = resolve(picked, mix_colors(picked, f"color-mix(in srgb, var(--accent) {tokens.get('accent-text-share', '25%')}, var(--text))"))
        pairs = [("its text", resolve(picked, "var(--on-accent)"), fill)]
        for bg in ("var(--surface)", "var(--surface-2)", "color-mix(in srgb, var(--accent) 20%, var(--surface))"):
            back = resolve(picked, mix_colors(picked, bg))
            if back:
                pairs.append((f"as text on {bg}", ink, over(back, page)))
        row = resolve(picked, mix_colors(picked, "color-mix(in srgb, var(--accent) 18%, transparent)"))
        if "row-selected-bg" not in tokens and "row-selected-fg" not in tokens:
            for under in ("surface", "app-main-bg"):
                back = over(resolve(tokens, tokens.get(under, "")) or page, page)
                for state in ("danger", "success", "warning"):
                    text = resolve(tokens, tokens.get(f"{state}-text", tokens.get(state, "")))
                    pairs.append((f"tint on a selected row under {state} text", text, over(row, back)))
        for label, fg, bg in pairs:
            if fg and bg and contrast(over(fg, bg), bg) < 4.5:
                fail(theme, "accents", f"--{name} {label} is {contrast(over(fg, bg), bg):.2f}:1 (floor 4.5:1)")


def mix_colors(tokens, value):
    """Evaluate each `color-mix(in srgb, A p%, B [q%])` in value to a
    literal rgba(), so gradient stops built from a theme tint are measured
    as the color they render as, not as the raw tint inside the mix."""
    out, i = "", 0
    while True:
        j = value.find("color-mix(", i)
        if j < 0:
            return out + value[i:]
        k, depth = j + len("color-mix("), 1
        while depth and k < len(value):
            depth += value[k] == "("
            depth -= value[k] == ")"
            k += 1
        parts = cssparse.split_top(value[j + len("color-mix("):k - 1])
        mixed = None
        if len(parts) == 3 and parts[0].replace(" ", "") == "insrgb":
            def side(p):
                p = re.sub(
                    r"var\(\s*--([a-z0-9-]+)\s*\)",
                    lambda m: tokens[m.group(1)] if tokens.get(m.group(1), "").strip().endswith("%") else m.group(0),
                    p,
                )
                m = re.match(r"^(.*?)\s+(\d+(?:\.\d+)?)%$", p)
                if m:
                    return (m.group(1), float(m.group(2)) / 100)
                m = re.match(r"^(\d+(?:\.\d+)?)%\s+(.*)$", p)
                return (m.group(2), float(m.group(1)) / 100) if m else (p, None)
            (ca, pa), (cb, pb) = side(parts[1]), side(parts[2])
            if pa is None and pb is None:
                pa, pb = 0.5, 0.5
            elif pa is None:
                pa = 1 - pb
            elif pb is None:
                pb = 1 - pa
            total = pa + pb
            if total > 0:
                alpha_mult = min(1.0, total)
                pa, pb = pa / total, pb / total
                a_, b_ = resolve(tokens, mix_colors(tokens, ca)), resolve(tokens, mix_colors(tokens, cb))
                if a_ and b_:
                    # Premultiplied-alpha interpolation, as CSS Color 5 specifies.
                    al = (a_[3] * pa + b_[3] * pb)
                    ch = [round((a_[n] * a_[3] * pa + b_[n] * b_[3] * pb) / al) if al else 0 for n in range(3)]
                    mixed = f"rgba({ch[0]}, {ch[1]}, {ch[2]}, {al * alpha_mult:.3f})"
        out += value[i:j] + (mixed or value[j:k])
        i = k


def unwrap_var(tokens, value, depth=0):
    """Follow pure var(--name) references up to 6 hops before splitting layers."""
    if depth > 6:
        return value
    m = re.match(r"^\s*var\(\s*--([a-z0-9-]+)\s*\)\s*$", value)
    if m and m.group(1) in tokens:
        return unwrap_var(tokens, tokens[m.group(1)], depth + 1)
    return value


def background_stops(tokens, value):
    """Color stops for contrast checks, stripping hairline/sheen layers in multi-layer fills."""
    resolved = unwrap_var(tokens, value)
    layers = cssparse.split_top(resolved)
    if len(layers) <= 1:
        return color_stops(tokens, resolved)
    kept = []
    for layer in layers:
        if re.search(r"/[^,]*\b[12]px\b", layer) or re.search(r"/\s*\d{1,2}px\s+\d{1,2}px\b.*\bno-repeat\b", layer):
            continue
        lstops = color_stops(tokens, layer)
        if lstops:
            kept.append(lstops)
    if not kept:
        return color_stops(tokens, resolved)
    opaque = [s for lst in kept if any(c[3] >= 0.7 for c in lst) for s in lst]
    return opaque or [s for lst in kept for s in lst]


def color_stops(tokens, value, _seen=None):
    """Every resolvable color in a (possibly gradient) background value."""
    seen = set() if _seen is None else set(_seen)
    if value in seen:
        return []
    seen.add(value)
    stops = []
    value = mix_colors(tokens, value)
    for m in re.finditer(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|var\(--[a-z0-9-]+\)", value):
        c = resolve(tokens, m.group(0))
        if c is None and m.group(0).startswith("var("):
            name = m.group(0)[len("var(--"):-1]
            inner = tokens.get(name, "")
            stops.extend(color_stops(tokens, inner, seen) if inner and inner != value else [])
        elif c:
            stops.append(c)
    return stops


def check_app_bar(theme, tokens, css, variant=None, rules=None):
    """Nav text in the app bar vs every color stop of the bar background.

    .nav-brand/-item read --nav-*-fg, which themes tune for their
    content area; a bar painted in the accent (LCARS, XP, Material) needs
    those re-pointed in a `.app-bar` scoped block or the brand goes
    invisible. --app-bar-fg does NOT reach them.

    For a palette variant, tokens are the variant-merged ones, and both the
    theme's own `.app-bar` block and the variant's apply — the variant's
    last, since its extra attribute selector outranks the base one. Another
    variant's `.app-bar` block never does: the old any-selector-ending-
    in-.app-bar match let the last variant's bar tokens stand in for the
    default palette."""
    if not any(k.startswith("app-") for k in tokens):
        return  # not shell-aware; the bar falls back to --nav-bg
    scoped = dict(tokens)
    explicit_bar_clear = False
    parsed = cssparse.rules(css) if rules is None else rules
    bar_rules = [r for r in parsed
                 if r.selector.endswith((".app-bar", ".app-bar .btn-clear")) and cssparse.unconditional(r.context)]
    for wanted in (None, variant) if variant else (None,):
        for r in bar_rules:
            if variant_of(r.selector) == wanted:
                decls = token_decls(r.body)
                if "btn-clear-fg" in decls:
                    explicit_bar_clear = True
                scoped.update(decls)
    bar_value = scoped.get("app-bar-bg") or scoped.get("nav-bg") or scoped.get("surface", "")
    base = resolve(tokens, tokens.get("bg", "")) or (0, 0, 0, 1.0)
    stops = [over(s, base) for s in background_stops(scoped, bar_value)]
    if not stops:
        return
    # --app-bar-fg is what core gives text sitting straight on the bar
    # (.btn-secondary/.btn-ghost, .text-muted); unset, those fall back to
    # --nav-item-fg, already checked here.
    bar_checks = [("brand", "nav-brand-fg", "accent"), ("nav item", "nav-item-fg", "muted"),
                  ("bar text (.btn-secondary, .text-muted)", "app-bar-fg", None)]
    if explicit_bar_clear:
        bar_checks.append(("bar clear button (.btn-clear)", "btn-clear-fg", None))
    for label, tok, default in bar_checks:
        if default is None and tok not in scoped:
            continue
        fg = resolve(scoped, scoped.get(tok, f"var(--{default})"))
        if not fg:
            continue
        # A nav item with its own fill (pill items) is read against that
        # fill, not the bar behind it.
        own = {"nav-item-fg": "nav-item-bg", "nav-brand-fg": "nav-brand-bg"}.get(tok)
        own_stops = color_stops(scoped, scoped.get(own, "")) if own and scoped.get(own) else []
        item_stops = [over(c, s) for c in own_stops for s in stops] if own_stops else stops
        worst = min(contrast(over(fg, s), s) for s in item_stops)
        if worst < 4.5:
            fail(theme, "contrast",
                 f"app-bar {label}: --{tok} {fg[:3]} is {worst:.1f}:1 against the "
                 f"bar background (floor 4.5:1). Re-point --{tok} in a `.app-bar` "
                 f"scoped block (--app-bar-fg does not reach nav text).")

    # An unfilled .btn-go on the bar (no --go-bg): core gives its label
    # --go-fg, else the bar text colour (--app-bar-fg, --nav-item-fg, --text).
    # A filled GO is read against its own fill, which a gradient makes a
    # job for the rendered audits, not a stop-by-stop token check.
    if not color_stops(scoped, scoped.get("go-bg", "")):
        go_fg = resolve(scoped, scoped.get("go-fg") or scoped.get("app-bar-fg")
                        or scoped.get("nav-item-fg") or "var(--text)")
        worst = min(contrast(over(go_fg, s), s) for s in stops) if go_fg else 99
        if worst < 4.5:
            fail(theme, "contrast",
                 f"app-bar .btn-go: label {go_fg[:3]} is {worst:.1f}:1 against the "
                 f"bar (floor 4.5:1). Set --go-fg (or --go-bg) in a `.app-bar` scoped block.")

    # The status strip's own text (--app-status-fg) on its background.
    status_stops = [over(s, base) for s in background_stops(
        tokens, tokens.get("app-status-bg") or tokens.get("surface", ""))]
    fg = resolve(tokens, tokens.get("app-status-fg", "var(--muted)"))
    if status_stops and fg:
        worst = min(contrast(over(fg, s), s) for s in status_stops)
        if worst < 4.5:
            fail(theme, "contrast",
                 f"app-status text: --app-status-fg {fg[:3]} is {worst:.1f}:1 "
                 f"against the status strip background (floor 4.5:1)")


REQUIRED_TOKENS = [
    "bg", "surface", "surface-2", "border", "hairline", "text", "muted",
    "accent", "accent-2", "danger", "success", "warning",
    "on-accent", "on-danger", "on-success",
    "radius", "font", "font-mono", "flare",
]

BASE_COMPONENTS = [
    "btn", "panel", "modal", "dropdown", "input",
    "select", "textarea", "badge", "nav-item", "tab",
    "toast", "context-menu", "dropzone", "card",
    "alert", "avatar", "popover", "pagination-item",
    "breadcrumb-item",
    "drawer", "input-group", "list",
    "carousel", "scrollspy-link", "nav-collapse",
    "taskbar", "taskbar-start", "taskbar-task", "taskbar-tray",
    "mixer", "strip", "knob", "fader", "key", "scribble", "eq-curve",
    "message-bubble", "attachment", "bar-chart", "hero", "band",
]
FORBIDDEN_ON_BASE = ["background", "background-color", "color"]
FORBIDDEN_ON_BARE_BTN = [
    "border", "padding",
    "border-color", "border-width", "border-style", "border-radius",
    "font-size", "box-shadow", "clip-path", "overflow-wrap",
]
CALC_LENGTH_TOKENS = (
    "--btn-border-width", "--toggle-btn-border-width",
    "--input-border-width", "--btn-seam-width",
    "--radius", "--panel-radius", "--mockup-radius",
    "--btn-radius", "--btn-icon-radius", "--btn-close-radius",
    "--app-bar-height", "--meter-border-width", "--segmented-radius",
)


def check_selectors(owner, rules):
    for rule in rules:
        if cssparse.nested_has(rule.selector):
            fail(owner, "nested-has", f"nested :has() can invalidate the whole selector list: {rule.selector}")


def main(argv=None):
    failures.clear()
    warnings.clear()
    ap = argparse.ArgumentParser(description="Contract lint for ftl-themes (see the module docstring).")
    ap.add_argument("--theme", action="append", default=[], help="lint only this theme (repeatable)")
    ap.add_argument("--budgets", action="store_true", help="print the per-theme size table")
    ap.add_argument("--no-build", action="store_true", help="skip running scripts/build.sh before checking dist/")
    args = ap.parse_args(argv)
    only = set(args.theme)
    unknown = only - {os.path.basename(os.path.dirname(p)) for p in glob.glob("themes/*/theme.css")}
    if unknown:
        sys.exit(f"unknown theme(s): {', '.join(sorted(unknown))} — no themes/<slug>/theme.css")

    generic_ids = set(re.findall(
        r'<symbol\b[^>]*\bid=["\']([\w-]+)["\']',
        open("assets/icons/icons.svg", encoding="utf-8").read(),
    ))

    for path in sorted(glob.glob("themes/*/theme.css")):
        theme = os.path.basename(os.path.dirname(path))
        if only and theme not in only:
            continue
        css = open(path).read()
        inherited = theme_inheritance.rules(theme)
        own_body = strip_comments(css)
        body = strip_comments(inherited)

        root_sel = f'html[data-theme="{theme}"]'
        own_rules = cssparse.rules(css)
        theme_rules = cssparse.rules(inherited)
        check_selectors(theme, theme_rules)  # includes inherited chrome and the category kit
        tokens = {}
        for r in theme_rules:
            if r.selector == root_sel and cssparse.unconditional(r.context):
                tokens.update(token_decls(r.body))

        missing = [t for t in REQUIRED_TOKENS if t not in tokens]
        if missing:
            fail(theme, "tokens", f"missing required token(s): {', '.join('--' + t for t in missing)}")

        variants = {}
        for r in theme_rules:
            v = variant_of(r.selector)
            if v and r.selector == f'{root_sel}[data-variant="{v}"]' and cssparse.unconditional(r.context):
                variants.setdefault(v, dict(tokens)).update(token_decls(r.body))

        own_scheme_matches = [m for r in own_rules
                              if r.selector == root_sel and cssparse.unconditional(r.context)
                              for m in re.findall(r"color-scheme\s*:\s*(light|dark)\s*;", r.body)]
        inh_scheme_matches = [m for r in theme_rules
                              if r.selector == root_sel and cssparse.unconditional(r.context)
                              for m in re.findall(r"color-scheme\s*:\s*(light|dark)\s*;", r.body)]
        if len(own_scheme_matches) > 1:
            fail(theme, "color-scheme", f"multiple `color-scheme` declarations "
                                        f"({', '.join(own_scheme_matches)}) — exactly one expected.")
        elif not own_scheme_matches and not inh_scheme_matches:
            fail(theme, "color-scheme", "no `color-scheme` declaration — UA-owned controls "
                                        "(scrollbars, native pickers, autofill) render for the "
                                        "wrong palette. Declare `color-scheme: light;` or `dark;` "
                                        "in the theme's root block.")

        for m in re.finditer(r"url\(\s*['\"]?(https?:)?//", own_body):
            fail(theme, "remote-url", f"contains a remote `url(...)` reference "
                                      f"(`{m.group(0)}`) — themes must be usable fully offline; "
                                      f"vendor the asset into assets/ instead.")
        for m in re.finditer(r"@import\s+(?:url\()?['\"]?(https?:)?//", own_body):
            fail(theme, "remote-url", f"contains a remote `@import` (`{m.group(0)}`) — "
                                      f"themes must be usable fully offline.")

        chrome_path = os.path.join(os.path.dirname(path), "chrome.css")
        chrome = open(chrome_path).read() if os.path.exists(chrome_path) else ""

        for m in re.finditer(r"url\(\s*['\"]?(https?:)?//", strip_comments(chrome)):
            fail(theme, "remote-url", f"chrome.css contains a remote `url(...)` reference "
                                      f"(`{m.group(0)}`) — vendor the asset into assets/ instead.")
        for m in re.finditer(r"@import\s+(?:url\()?['\"]?(https?:)?//", strip_comments(chrome)):
            fail(theme, "remote-url", f"chrome.css contains a remote `@import` (`{m.group(0)}`).")

        top_variant_toks = {}
        top_variant_hover_fg = {}
        hover_gate = re.compile(r"hover\s*:\s*hover", re.I)
        v_classes = ("btn-primary", "btn-danger", "btn-success", "btn-secondary")
        for rule in theme_rules:
            s_parts = cssparse.split_top(rule.selector)
            if cssparse.unconditional(rule.context):
                tdecls = token_decls(rule.body)
                for sp in s_parts:
                    vname = variant_of(sp)
                    prefix = f'{root_sel}[data-variant="{vname}"]' if vname else root_sel
                    for vcls in v_classes:
                        if sp == f"{prefix} .{vcls}":
                            top_variant_toks.setdefault((vname, vcls), {}).update(tdecls)
            if cssparse.unconditional(rule.context) or all(hover_gate.search(c) for c in rule.context):
                rprops = dict(cssparse.declarations(rule.body))
                hfg = rprops.get("--btn-fg") or rprops.get("color")
                if hfg:
                    for sp in s_parts:
                        vname = variant_of(sp)
                        prefix = f'{root_sel}[data-variant="{vname}"]' if vname else root_sel
                        for vcls in v_classes:
                            if sp == f"{prefix} .{vcls}:hover":
                                top_variant_hover_fg[(vname, vcls)] = hfg

        for vname in [None, *variants.keys()]:
            base_toks = variants[vname] if vname else tokens
            tlabel = f"{theme}[{vname}]" if vname else theme
            prefix = f'{root_sel}[data-variant="{vname}"]' if vname else root_sel
            for vcls, dfg, dbg in (("btn-primary", "on-accent", "accent"), ("btn-danger", "on-danger", "danger"),
                                   ("btn-success", "on-success", "success"), ("btn-secondary", "accent-text", "surface")):
                merged = {}
                if vname is not None:
                    merged.update(top_variant_toks.get((None, vcls), {}))
                merged.update(top_variant_toks.get((vname, vcls), {}))
                if "btn-bg-hover" in merged:
                    vtoks = {**base_toks, "btn-bg": f"var(--{dbg})", "btn-fg": f"var(--{dfg})", **merged}
                    hfg_raw = top_variant_hover_fg.get((vname, vcls), top_variant_hover_fg.get((None, vcls)))
                    vfg = resolve(vtoks, hfg_raw or merged.get("btn-fg", vtoks.get(dfg, "")))
                    vsurf = resolve(vtoks, vtoks.get("surface", "")) or (0, 0, 0, 1.0)
                    vstops = [over(s, vsurf) for s in background_stops(vtoks, merged["btn-bg-hover"])]
                    if vfg and vstops:
                        vworst = min(contrast(over(vfg, s), s) for s in vstops)
                        if vworst < 4.5:
                            fail(tlabel, "contrast", f"`{prefix} .{vcls}` hover: fg {vfg[:3]} on `{merged['btn-bg-hover']}` = {vworst:.1f}:1 (floor 4.5:1)")

        for rule in theme_rules:
            sel, decls = rule.selector, rule.body
            props = dict(cssparse.declarations(decls))
            sel_parts = cssparse.split_combinators(sel)
            last = sel_parts[-1] if sel_parts else sel
            classes = set(re.findall(r"\.([\w-]+)", last))
            pos_sel = re.sub(r":not\([^)]*\)", "", sel)
            pos_parts = cssparse.split_combinators(pos_sel)
            pos_last = pos_parts[-1] if pos_parts else pos_sel
            pos_classes = set(re.findall(r"\.([\w-]+)", pos_last))
            has_pseudo = bool(re.search(r":[\w-]+", last))
            for comp in BASE_COMPONENTS:
                if classes == {comp} and not has_pseudo:
                    for prop in FORBIDDEN_ON_BASE:
                        if prop in props:
                            fail(theme, "variants",
                                 f"`{sel}` sets `{prop}` on a base component — this outranks "
                                 f"core's .{comp}-* variant rules and erases them. Set "
                                 f"--{comp}-bg / --{comp}-fg at root scope instead.")
            if len(sel_parts) == 2 and sel_parts[0].startswith(root_sel):
                sp_last = sel_parts[1]
                sp_pos = re.sub(r":not\([^)]*\)", "", sp_last)
                sp_pos_cls = set(re.findall(r"\.([\w-]+)", sp_pos))
                sp_has_non_not = bool(re.search(r":[\w-]+", sp_pos))
                if sp_pos_cls == {"btn"} and not sp_has_non_not:
                    nots = " ".join(re.findall(r":not\([^)]*\)", sp_last))
                    missing_ex = [req for req in (".btn-clear", ".btn-ghost", ".btn-tertiary") if req not in nots]
                    if missing_ex:
                        for prop in FORBIDDEN_ON_BARE_BTN:
                            if prop in props:
                                fail(theme, "variants",
                                     f"`{sel}` sets `{prop}` on bare `.btn` — use `--btn-*` tokens or "
                                     f"guard with `:not(.btn-clear, .btn-icon.is-clear, .btn-ghost, .btn-tertiary)`.")
                                break
            for tok in CALC_LENGTH_TOKENS:
                if props.get(tok, "").strip() == "0":
                    fail(theme, "tokens",
                         f"`{sel}` sets `{tok}: 0` without a unit — use `0px` so CSS calc() keeps valid length units.")
            rv = variant_of(sel)
            rbase = variants.get(rv, tokens) if rv else tokens
            rpref = f'{root_sel}[data-variant="{rv}"]' if rv else root_sel
            for vcls, dfg, dbg in (("btn-primary", "on-accent", "accent"), ("btn-danger", "on-danger", "danger"),
                                   ("btn-success", "on-success", "success"), ("btn-secondary", "accent-text", "surface")):
                if (vcls in pos_classes and sel.strip() != f"{rpref} .{vcls}"
                        and "--btn-bg-hover" in props and cssparse.unconditional(rule.context)):
                    vtoks = {**rbase, "btn-bg": f"var(--{dbg})", "btn-fg": f"var(--{dfg})", **token_decls(decls)}
                    vfg = resolve(vtoks, props.get("--btn-fg", vtoks.get(dfg, "")))
                    vsurf = resolve(vtoks, vtoks.get("surface", "")) or (0, 0, 0, 1.0)
                    vstops = [over(s, vsurf) for s in background_stops(vtoks, props["--btn-bg-hover"])]
                    if vfg and vstops:
                        vworst = min(contrast(over(vfg, s), s) for s in vstops)
                        if vworst < 4.5:
                            fail(f"{theme}[{rv}]" if rv else theme, "contrast", f"`{sel}` hover: fg {vfg[:3]} on `{props['--btn-bg-hover']}` = {vworst:.1f}:1 (floor 4.5:1)")
            if "focus" in sel and (
                re.match(r"(?i)(?:none\b|0+(?:\.0+)?(?:[a-z]+|%)?(?=$|[\s;!]))", props.get("outline", ""))
                or re.match(r"(?i)none\b", props.get("outline-style", ""))
                or re.match(r"(?i)0+(?:\.0+)?(?:[a-z]+|%)?(?=$|[\s;!])", props.get("outline-width", ""))
            ):
                fail(theme, "focus",
                     f"`{sel}` removes the focus outline. Recolor via --focus or add a "
                     f"glow via --focus-ring instead; never remove the indicator.")
            if (last in ("*", "*::before", "*::after") and "!important" in decls
                    and not in_gate(rule.context, REDUCE_GATE)):
                fail(theme, "important",
                     f"`{sel}` uses !important on a universal selector — it also erases "
                     f"state indicators like .table tr.is-active's marker.")
            if (any(re.search(r"\binfinite\b", props.get(p, ""))
                    for p in ("animation", "animation-iteration-count"))
                    and not in_gate(rule.context, MOTION_GATE)):
                fail(theme, "motion", f"`{sel}` runs an infinite animation outside a "
                     "prefers-reduced-motion: no-preference gate — it plays for users who "
                     "asked the OS to stop it; wrap it like matrix does")

        readme = os.path.join(os.path.dirname(path), "README.md")
        readme_text = open(readme).read() if os.path.exists(readme) else ""
        if not readme_text:
            fail(theme, "docs", "no README.md beside theme.css — every theme documents "
                                "what it is trying to achieve (see any existing theme)")
        else:
            for heading in ("What this theme is trying to achieve", "Core values", "Signature details"):
                if heading.lower() not in readme_text.lower():
                    warn(theme, "docs", f"README.md has no '{heading}' section")

        exempt = "contrast-exempt:" in readme_text.lower()
        check_contrast(theme, tokens, exempt)

        tm = re.search(r"(?m)^[ \t]*\*?[ \t]*Tint:[ \t]*(--[a-z0-9-]+)[ \t]+(#[0-9a-fA-F]{6})", css)
        if tm:
            have = tokens.get(tm.group(1)[2:], "").strip().lower()
            if have != tm.group(2).lower():
                fail(theme, "tint", f"Tint header names {tm.group(1)} {tm.group(2)}, but the root block sets it to {have or 'nothing'}")

        check_app_bar(theme, tokens, inherited, rules=theme_rules)
        check_state_text(theme, tokens, inherited, rules=theme_rules)
        check_accents(theme, tokens)
        for v, vtokens in variants.items():
            check_contrast(f"{theme}[{v}]", vtokens, exempt)
            check_app_bar(f"{theme}[{v}]", vtokens, inherited, variant=v, rules=theme_rules)
            check_state_text(f"{theme}[{v}]", vtokens, inherited, variant=v, rules=theme_rules)
            check_accents(f"{theme}[{v}]", vtokens)

        styled = {c for r in theme_rules
                  for c in re.findall(r"\.([A-Za-z][\w-]*)", re.sub(r"\[[^\]]*\]", "", r.selector))}
        proped = {m.group(1) for m in re.finditer(r"--(btn|panel|modal|input|nav|table|tab|badge|progress|slider|switch|dropdown)\b", body)}
        if not styled and not proped:
            warn(theme, "coverage", "styles no components at all beyond tokens")

        if not re.search(r"--app-[\w-]+\s*:", body):
            warn(theme, "layout", "defines no --app-* layout personality — the app "
                                  "shell will look identical to every other such theme")

        if "requires:" not in readme_text.lower():
            fail(theme, "requires", "README.md has no 'Requires: L0/L1' badge — "
                 "apps cannot tell whether this theme needs the app shell "
                 "(see CONTRACT.md \"Adoption levels\")")

        icon_dist_path = f"dist/icons/{theme}.svg"
        if not os.path.exists(icon_dist_path):
            fail(theme, "icons", f"missing {icon_dist_path} — run scripts/build.sh")
        else:
            try:
                ET.parse(icon_dist_path)
            except ET.ParseError as e:
                fail(theme, "icons", f"{icon_dist_path} is not well-formed XML: {e}")

        icon_override_path = os.path.join(os.path.dirname(path), "icons.svg")
        if os.path.exists(icon_override_path):
            try:
                override_tree = ET.parse(icon_override_path)
                override_ids = {el.get("id") for el in override_tree.getroot().iter()
                                if el.tag.endswith("symbol") and el.get("id")}
                unknown_ids = sorted(override_ids - generic_ids)
                if unknown_ids:
                    fail(theme, "icons", f"{icon_override_path} overrides unknown icon "
                         f"id(s) {unknown_ids} — every override must replace an id that "
                         f"exists in assets/icons/icons.svg")
            except ET.ParseError as e:
                fail(theme, "icons", f"{icon_override_path} is not well-formed XML: {e}")

        for fav_path in (f"dist/favicons/{theme}.svg", f"dist/favicons/{theme}-180.png"):
            if not os.path.exists(fav_path):
                fail(theme, "favicons", f"missing {fav_path} — run scripts/build.sh")

    LEGACY_RE = re.compile(r"(?<![A-Za-z0-9_])(?:--)?ftl-(?!themes)[A-Za-z0-9]")
    for path in sorted(glob.glob("core/*.css") + glob.glob("core/components/*.css") + glob.glob("themes/*/*.css")
                       + glob.glob("themes/*/icons.svg") + glob.glob("assets/js/*.js")
                       + glob.glob("*.html")):
        for n, line in enumerate(open(path, encoding="utf-8").read().split("\n"), 1):
            if LEGACY_RE.search(line):
                failures.append(f"prefix: [legacy-name] {path}:{n} uses a pre-v4 `ftl-` name "
                                f"(`{LEGACY_RE.search(line).group(0)}`) — v4 has no prefix; "
                                f"see docs/MIGRATING-v4.md.")

    for path in sorted(glob.glob("core/*.css") + glob.glob("core/components/*.css")):
        cbody = strip_comments(open(path).read())
        for m in re.finditer(r"url\(\s*['\"]?(https?:)?//", cbody):
            failures.append(f"core: [remote-url] {path} contains a remote `url(...)` "
                            f"reference (`{m.group(0)}`) — vendor the asset instead.")
        for m in re.finditer(r"@import\s+(?:url\()?['\"]?(https?:)?//", cbody):
            failures.append(f"core: [remote-url] {path} contains a remote `@import` "
                            f"(`{m.group(0)}`).")

    for path in sorted(glob.glob("core/*.css") + glob.glob("core/components/*.css")):
        cbody = strip_comments(open(path).read())
        for m in re.finditer(r"cursor:\s*pointer", cbody):
            failures.append(f"core: [cursor] {path} uses `cursor: pointer`; v5 controls keep the arrow.")
        for m in re.finditer(r"z-index:\s*(-?\d+)\s*[;}]", cbody):
            if m.group(1) not in ("0", "-1"):
                failures.append(f"core: [z-scale] {path} has `z-index: {m.group(1)}`; use a --z-* token.")

    for path in sorted(glob.glob("core/*.css") + glob.glob("core/components/*.css") + glob.glob("assets/css/*.css")):
        check_selectors(path, cssparse.rules(open(path, encoding="utf-8").read()))

    for path in sorted(glob.glob("*.html")):
        page = open(path, encoding="utf-8").read()
        for css in re.findall(r"<style\b[^>]*>(.*?)</style>", page, re.I | re.S):
            check_selectors(path, cssparse.rules(css))
        seen = set()
        for m in re.finditer(r'\sid="([^"]+)"', page):
            if m.group(1) in seen:
                failures.append(f"page: [duplicate-id] {path}:{page.count(chr(10), 0, m.start()) + 1} id=\"{m.group(1)}\" is declared twice")
            seen.add(m.group(1))
        for m in re.finditer(r'\s(aria-[\w-]+|title|alt|placeholder)="([^"]*\n[^"]*)"', page):
            failures.append(f"page: [attribute] {path}:{page.count(chr(10), 0, m.start()) + 1} {m.group(1)} spans lines (unclosed quote?)")

    if not args.no_build:
        subprocess.run(["scripts/build.sh"], check=True, stdout=subprocess.DEVNULL)
        dist_diff = subprocess.run(["git", "diff", "--name-only", "--", "dist"],
                                   capture_output=True, text=True).stdout.splitlines()
        untracked_dist = subprocess.run(
            ["git", "ls-files", "--others", "--exclude-standard", "--", "dist"],
            capture_output=True, text=True).stdout.splitlines()
        dist_changes = sorted(set(dist_diff + untracked_dist))
        if dist_changes:
            failures.append("dist: generated files differ from a fresh build — stage the rebuilt outputs "
                            f"({', '.join(dist_changes)})")

    budget_rows = []
    for path in sorted(glob.glob("themes/*/theme.css")) if args.budgets else []:
        theme = os.path.basename(os.path.dirname(path))
        if only and theme not in only:
            continue
        own = b"".join(open(p, "rb").read() for p in (path, os.path.join(os.path.dirname(path), "chrome.css"))
                       if os.path.exists(p))
        bundle = f"dist/{theme}.css"
        bundle_gz = len(gzip.compress(open(bundle, "rb").read(), 9)) if os.path.exists(bundle) else 0
        theme_gz = len(gzip.compress(own, 9))
        fonts = {f: os.path.getsize(f) for f in sorted(set(re.findall(
            r"url\(\s*['\"]?(assets/fonts/[^'\")\s]+)", strip_comments(own.decode("utf-8"))))) if os.path.exists(f)}
        if bundle_gz > BUDGET_BUNDLE_GZ:
            warn(theme, "budget", f"bundle is {bundle_gz / 1024:.1f} KiB gzipped (budget {BUDGET_BUNDLE_GZ // 1024} KiB)")
        if theme_gz > BUDGET_THEME_GZ:
            warn(theme, "budget", f"theme.css + chrome.css are {theme_gz / 1024:.1f} KiB gzipped (budget {BUDGET_THEME_GZ // 1024} KiB)")
        for f, size in fonts.items():
            if size > BUDGET_FONT_FILE:
                warn(theme, "budget", f"{f} is {size / 1024:.1f} KiB (budget {BUDGET_FONT_FILE // 1024} KiB per file) — subset it")
        if sum(fonts.values()) > BUDGET_FONTS_TOTAL:
            warn(theme, "budget", f"vendored fonts total {sum(fonts.values()) / 1024:.1f} KiB over {len(fonts)} file(s) "
                                  f"(budget {BUDGET_FONTS_TOTAL // 1024} KiB)")
        budget_rows.append((theme, bundle_gz, theme_gz, sum(fonts.values()), len(fonts)))

    manifest = json.load(open("dist/themes.json"))
    slugs = {e["slug"] for e in manifest}
    on_disk = {os.path.basename(os.path.dirname(p)) for p in glob.glob("themes/*/theme.css")}
    if slugs != on_disk:
        failures.append(f"manifest: dist/themes.json lists {sorted(slugs)} but themes/ has {sorted(on_disk)}")
    for entry in manifest:
        if not entry["description"]:
            warn(entry["slug"], "manifest", "no `Description:` line in the theme header comment")
        if entry.get("dataTheme") != entry.get("slug"):
            fail(entry.get("slug", "?"), "manifest",
                 f"dataTheme {entry.get('dataTheme')!r} != slug {entry.get('slug')!r} — "
                 f"CONTRACT.md guarantees these are always equal")
        missing = [k for k in ("version", "scheme", "luminance", "hasChrome", "shellAware", "contract")
                   if k not in entry]
        if missing:
            fail(entry.get("slug", "?"), "manifest", f"missing field(s): {', '.join(missing)}")
            continue
        if entry["slug"] not in on_disk:
            continue
        scheme, lum = build_manifest.scheme_of(theme_inheritance.rules(entry["slug"]), entry["slug"])
        if (entry["scheme"], entry["luminance"]) != (scheme, lum):
            fail(entry["slug"], "scheme",
                 f"manifest says {entry['scheme']}/{entry['luminance']} but the theme "
                 f"source re-derives to {scheme}/{lum} — rebuild the manifest, don't edit it")

    staged_raw = subprocess.run(["git", "show", ":dist/themes.json"],
                                capture_output=True, text=True)
    if staged_raw.returncode == 0:
        try:
            staged_manifest = json.loads(staged_raw.stdout)
        except json.JSONDecodeError as exc:
            failures.append(f"dist/themes.json: staged copy is not valid JSON ({exc}) — run scripts/build.sh")
        else:
            if not any("scheme" not in e for e in staged_manifest) and staged_manifest != manifest:
                failures.append("dist/themes.json: staged copy differs from a fresh build — "
                                "run scripts/build.sh and commit")

    if args.budgets:
        print(f"{'theme':22} {'bundle gz':>10} {'theme gz':>9} {'fonts':>13}   (KiB; budgets "
              f"{BUDGET_BUNDLE_GZ // 1024} / {BUDGET_THEME_GZ // 1024} / {BUDGET_FONTS_TOTAL // 1024})")
        for theme, b, t, f, n in budget_rows:
            flag = "  over" if b > BUDGET_BUNDLE_GZ or t > BUDGET_THEME_GZ or f > BUDGET_FONTS_TOTAL else ""
            print(f"{theme:22} {b / 1024:10.1f} {t / 1024:9.1f} {f / 1024:8.1f} ({n}f){flag}")
        print()

    mine = lambda line: not only or any(line.startswith((f"{t}:", f"{t}[")) for t in only)
    for w in warnings:
        print(f"{'warn' if mine(w) else 'note'}  {w}")
    for f in failures:
        print(f"{'FAIL' if mine(f) else 'note'}  {f}")
    counted_f = [f for f in failures if mine(f)]
    counted_w = [w for w in warnings if mine(w)]
    scope = ", ".join(sorted(only)) if only else f"{len(on_disk)} themes"
    print(f"\n{scope} checked — {len(counted_f)} failure(s), {len(counted_w)} warning(s)"
          + (f"; {len(failures) + len(warnings) - len(counted_f) - len(counted_w)} note(s) outside the scope" if only else ""))
    sys.exit(1 if counted_f else 0)


if __name__ == "__main__":
    main()
