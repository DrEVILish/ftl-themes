#!/usr/bin/env python3
"""Small stdlib checks for the generated indexes and local theme packs."""
import json
import pathlib
import re
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]

def run(*args):
    return subprocess.run(args, cwd=ROOT, text=True, capture_output=True)

assert run("python3", "scripts/build_component_index.py", "--check").returncode == 0
themes = ("windows95", "winxp-luna", "win7-aero", "ios-skeuomorphic", "ios-flat", "liquid-glass")
report = run("python3", "scripts/theme_report.py", *sum((["--theme", slug] for slug in themes), []))
assert report.returncode == 0, report.stderr
coverage = json.loads(report.stdout)["themes"]
assert {row["slug"] for row in coverage} == set(themes)
assert all(row["componentCoverage"]["total"] > 0 for row in coverage)
catalogue = json.loads((ROOT / "dist/themes.json").read_text())
assert all({"tokens", "fonts", "iconCoverage", "references", "componentCoverage", "navigationPatterns", "family", "extends"} <= set(row) for row in catalogue)
assert all(row["iconCoverage"]["total"] == 178 for row in catalogue)
assert all(".app-status.tabbar" in (ROOT / "dist" / (row["slug"] + ".css")).read_text() for row in catalogue)
by_slug = {row["slug"]: row for row in catalogue}
# winxp-luna no longer extends windows95 (its bevels beat XP's tokens), so the
# Windows family is rooted at winxp-luna; alienware re-skins XP.
assert by_slug["win7-aero"]["family"] == "winxp-luna" and by_slug["win7-aero"]["extends"] == "winxp-luna"
assert by_slug["alienware"]["family"] == "winxp-luna" and by_slug["alienware"]["extends"] == "winxp-luna"
assert by_slug["winxp-luna"]["extends"] is None
assert by_slug["liquid-glass"]["family"] == "ios-skeuomorphic" and by_slug["liquid-glass"]["extends"] == "ios-flat"
assert 'html[data-theme="windows95"]' not in (ROOT / "dist/winxp-luna.css").read_text()
assert 'html[data-theme="win7-aero"]' in (ROOT / "dist/tokens.css").read_text()
assert "--cursor-default" in (ROOT / "core/cursors.css").read_text()
assert '"theme-feedback-v1"' in (ROOT / "theme-feedback.html").read_text()

with tempfile.TemporaryDirectory(prefix="ftl-theme-pack-") as temp:
    pack = pathlib.Path(temp)
    (pack / "theme.css").write_text('html[data-theme="my-theme"] { --bg:#111; --surface:#222; --surface-2:#333; --border:#555; --hairline:#444; --text:#fff; --muted:#ccc; --accent:#0af; --accent-2:#f0a; --danger:#f00; --success:#0f0; --warning:#ff0; --on-accent:#000; --on-danger:#000; --on-success:#000; --radius:4px; --font:sans-serif; --font-mono:monospace; --flare:#0af; }')
    (pack / "LICENSE.txt").write_text("CC0")
    manifest = {"formatVersion": 1, "name": "Test Pack", "slug": "my-theme", "contract": 4,
                "minimumLibraryVersion": "5.1.0", "css": "theme.css", "assets": [],
                "license": {"name": "CC0-1.0", "notice": "LICENSE.txt"}}
    manifest_path = pack / "manifest.json"
    manifest_path.write_text(json.dumps(manifest))
    valid = run("python3", "scripts/validate_theme_pack.py", str(pack), "--preview")
    assert valid.returncode == 0, valid.stderr
    assert (pack / "preview.html").is_file()
    manifest["css"] = "../outside.css"
    manifest_path.write_text(json.dumps(manifest))
    invalid = run("python3", "scripts/validate_theme_pack.py", str(pack))
    assert invalid.returncode != 0 and "PACK-CSS" in invalid.stderr

layout = (ROOT / "core/layout.css").read_text()
assert "--folding-mode: book" in layout and "--folding-mode: tabletop" in layout and "--folding-mode: trifold" in layout and "--folding-mode: trifold-vertical" in layout
assert "foldMode" in (ROOT / "assets/js/foldable.js").read_text()
assert "getComputedStyle(html)" in (ROOT / "assets/js/foldable.js").read_text()
assert "window.viewport" not in (ROOT / "assets/js/foldable.js").read_text()
assert "window.ftlAppReady" in (ROOT / "assets/js/boot.js").read_text()
assert "prefers-reduced-motion" in (ROOT / "core/components/experience.css").read_text()
aero_variants = {v["id"]: v for v in by_slug["win7-aero"]["variants"]}
assert aero_variants["twilight"]["tint"] == "#0046ad"
assert aero_variants["frost"]["tint"] == "#fcfcfc"
assert all(len(v.get("tint", "")) == 7 and v["tint"].startswith("#") for v in aero_variants.values())
core_dist = (ROOT / "dist/core.css").read_text()
for needle in (
    ".progress.is-indeterminate",
    ".progress-bar.is-indeterminate",
    ".columns.is-sidebar",
    ".scroll.is-viewport",
    ".form-measure",
    ".table.is-stacked-md",
    ".app-bar .nav-collapse[open] > .nav",
    "(pointer: coarse)",
    ".fab-dial",
    ".strength-meter",
    ".transfer",
    ".hover-card",
    ".compare",
    "dialog.lightbox",
    ".masonry",
    ".watermark",
    ".spoiler",
    ".marquee",
    ".scroll-progress",
    ".diff.is-split",
    ".inspector",
    ".match-score",
    ".reconcile-row",
    ".job-list",
    ".worker-strip",
    ".timeline.is-alternate",
    ".scroll.has-shadows",
    ".tour-spotlight",
    ".rating.is-half",
    ".combobox.is-multi",
    ".color-picker",
    ".stick-zone",
    ".stick-knob",
    ".action-btn",
    ".action-cluster",
    ".battery.is-segmented",
    ".grid-xs",
    ".grid.is-items-stretch",
    ".card.is-compact",
    ".card-footer",
    ".card.has-media.is-square",
    ".table.is-fixed",
    ".flex-1",
    ".flex-grow",
):
    assert needle in core_dist, f"missing {needle} in dist/core.css"
fluent_dist = (ROOT / "dist/fluent.css").read_text()
for needle in (".app-bar-search", ".app-bar > .nav.is-subrow"):
    assert needle in layout, f"missing {needle} in core/layout.css"
    assert needle in fluent_dist, f"missing {needle} in dist/fluent.css"
assert ".app-bar:where(:not(:has(> .app-bar-search, > [role=\"search\"]))) > .nav-brand" in layout
core_src = (ROOT / "core/core.css").read_text()
assert "@media (max-width: 900px), (max-width: 1024px) and (pointer: coarse) {\n  .tabs:not([aria-orientation=\"vertical\"])" in core_src
assert ".app.is-locked" in layout and ".controller-deck" in layout
assert ".app-bar.is-sticky" in layout
assert "min-height: 100svh;" in layout and "min-height: 100dvh;" in layout
assert "(max-width: 1024px) and (pointer: coarse)" in layout
assert "@media (max-width: 390px)" in layout
assert "padding-block-start: calc(0.25rem + env(safe-area-inset-top, 0px));" in layout
assert "padding-block-end: calc(0.2rem + env(safe-area-inset-bottom, 0px));" in layout
assert "@media (display-mode: standalone)" in layout and "block-size: 100vh;" in layout
assert (ROOT / "docs/iphone-duo-and-ios-guide.md").is_file()
desktop_css = (ROOT / "core/components/desktop.css").read_text()
assert "env(safe-area-inset-bottom, 0px)" in desktop_css and "env(safe-area-inset-top, 0px)" in desktop_css
assert "syncThemeColor" in (ROOT / "assets/js/theme-loader.js").read_text()
for html_path in sorted(ROOT.glob("*.html")):
    if html_path.name in ("share-card.html", "index.html"):
        continue
    html_text = html_path.read_text()
    for token in ("viewport-fit=cover", "apple-mobile-web-app-status-bar-style", 'name="theme-color"', '<script src="assets/js/foldable.js" defer></script>'):
        assert token in html_text, f"{html_path.name} missing {token}"
generic_icons = (ROOT / "dist/icons/generic.svg").read_text()
for icon_id in ("icon-bluetooth", "icon-bluetooth-off", "icon-bolt", "icon-flame", "icon-steering-wheel", "icon-bulb", "icon-rotate-clockwise", "icon-gauge"):
    assert f'id="{icon_id}"' in generic_icons, f"missing {icon_id} in dist/icons/generic.svg"
for slug in (
    "fluent", "minimal", "catppuccin", "xbox", "editorial", "neobrutalism", "adwaita", "gameboy",
    "iron-man", "captain-america", "hulk", "hawkeye", "black-widow", "thor",
    "batman", "superman", "wonder-woman", "flash", "green-lantern",
    "spider-man", "black-panther", "doctor-strange", "scarlet-witch", "vision",
    "ant-man", "wasp", "captain-marvel", "winter-soldier", "falcon",
    "war-machine", "nick-fury", "shang-chi", "she-hulk",
    "aquaman", "cyborg", "martian-manhunter", "green-arrow", "hawkgirl", "shazam", "supergirl",
    "x-men",
):
    assert slug in by_slug, f"missing theme {slug} in dist/themes.json"
    theme_src = (ROOT / "themes" / slug / "theme.css").read_text()
    assert "--desktop-bg:" in theme_src and "--chart-series-1:" in theme_src, f"missing enriched tokens in {slug}"
for row in catalogue:
    pal = row.get("palette")
    assert isinstance(pal, dict), f"missing palette in themes.json for {row['slug']}"
    for pk in ("bg", "surface", "barBg", "accent", "accent2", "text"):
        val = pal.get(pk, "")
        assert len(val) == 7 and val.startswith("#"), f"invalid palette.{pk}={val!r} for {row['slug']}"
gallery_html = (ROOT / "gallery.html").read_text()
for needle in ('value="superhero"', 'id="theme-search"', 'id="theme-cat-select"', ".theme-thumb-live"):
    assert needle in gallery_html, f"missing {needle} in gallery.html"
assert "46 themes" not in gallery_html
for page_name in ("marketing.html", "audio-components.html", "navigation-patterns.html", "proseries.html"):
    assert 'id="theme-picker"' in (ROOT / page_name).read_text(), f"missing theme-picker in {page_name}"
import re
steampunk_src = (ROOT / "themes/steampunk/theme.css").read_text()
sp_bar = re.search(r'html\[data-theme="steampunk"\] \.app-bar\s*\{([^}]+)\}', steampunk_src)
assert sp_bar and "overflow-x: clip;" in sp_bar.group(1) and "overflow: hidden;" not in sp_bar.group(1)
assert "calc(-0.35rem - 48px)" not in (ROOT / "themes/ios-flat/theme.css").read_text()
skyrim_src = (ROOT / "themes/skyrim/theme.css").read_text()
sky_desk = re.search(r'html\[data-theme="skyrim"\] \.desktop > \.app-bar\s*\{([^}]+)\}', skyrim_src)
assert sky_desk and "clip-path:" not in sky_desk.group(1)
loader_js = (ROOT / "assets/js/theme-loader.js").read_text()
assert "optgroup" in loader_js and "demo-appearance-pop" in loader_js
controls_js = (ROOT / "assets/js/controls.js").read_text()
assert "window.ftlControls" in controls_js and "htmx:after:swap" in controls_js and "htmx:afterSwap" in controls_js

# All themes customize Sound Mixer primitives
mixer_re = re.compile(r"--(?:mixer|strip|knob|fader|key|scribble|eq|vu|scale|meter)-[a-z0-9-]+\s*:")
for row in catalogue:
    slug = row["slug"]
    theme_src = (ROOT / "themes" / slug / "theme.css").read_text()
    assert len(mixer_re.findall(theme_src)) >= 15, f"{slug} missing full Sound Mixer tokens"

# New CSS-first core components present in built core.css
for selector in (
    ".filter-bar", ".prop-panel", ".copy-field", ".input-secret",
    ".metric-tile", ".phase-meter", ".meter-lufs", ".fx-chain",
    ".routing-matrix", ".arrangement", ".terminal", ".path-bar",
    ".file-toolbar", ".window-resize", ".btn-group.is-attached",
):
    assert selector in core_dist, f"missing {selector} in dist/core.css"

# Touch 1-tap desktop icon + non-hover-gated touch menubar
desktop_css = (ROOT / "core/components/desktop.css").read_text()
assert "@media (pointer: coarse), (hover: none)" in desktop_css
assert ".desktop-icon > .desktop-icon-open" in desktop_css
core_src = (ROOT / "core/core.css").read_text()
assert ":is(.context-menu, .menubar) .has-submenu:is(:focus-within, .is-open) > ul" in core_src

# App demos stripped of .demo-stage / .demo-inline clutter and desktop wired with window.js
for clean_page in ("soundmixer.html", "dashboard.html", "powerstation.html", "livechat.html", "ticketsystem.html", "marketing.html"):
    html_src = (ROOT / clean_page).read_text()
    assert "demo-stage" not in html_src and "demo-inline" not in html_src, f"stale QA clutter in {clean_page}"
assert "assets/js/window.js" in (ROOT / "desktop.html").read_text()

# Audit fixes: XSS-free soundmixer cue insert, gallery per-card links preserved,
# desktop context menu inset order + valid terminal theme, core --z-popover & tri-fold status
soundmixer_html = (ROOT / "soundmixer.html").read_text()
assert "li.innerHTML" not in soundmixer_html
gallery_card_line = next(line for line in gallery_html.splitlines() if "data-dash" in line)
assert "data-demo-link" not in gallery_card_line
desktop_html = (ROOT / "desktop.html").read_text()
context_menu_js = (ROOT / "assets/js/context-menu.js").read_text()
pointer_rule = core_src.split(".context-menu[popover].is-at-pointer {", 1)[1].split("}", 1)[0]
for edge, axis in (("left", "x"), ("top", "y")):
    assert pointer_rule.index("inset: auto") < pointer_rule.index(f"{edge}: var(--{axis}, 0)")
    assert f'menu.style.setProperty?.("--{axis}"' in context_menu_js
assert "Array.from(pk.options)" in (ROOT / "assets/js/desktop-apps.js").read_text()
components_html = (ROOT / "components.html").read_text()
assert '["other", "Other Themes"]' in loader_js and "validCompareValue" in components_html
assert "--z-popover:" in core_src and "var(--z-popover, var(--z-dropdown))" in (ROOT / "core/components/surfaces.css").read_text()
assert "env(viewport-segment-left 1 0)" in layout.split("@media (horizontal-viewport-segments: 3)")[1]
assert ".terminal-prompt:focus-within" in desktop_css
assert "(pointer: coarse)" in (ROOT / "assets/css/demo.css").read_text()
assert f"{len(catalogue)} switchable themes" in (ROOT / "share-card.html").read_text()
assert len(by_slug["alienware"]["tokens"]) > 300 and "--app-bar-height" in by_slug["alienware"]["tokens"]
assert len(by_slug["win7-aero"]["tokens"]) > 350 and "surface-2" not in by_slug["win7-aero"]["tokens"]

# iPhone Duo / touch tablet desktop stage visibility, XP safe-area chrome, and inline gradient sprites
assert "(min-width: 481px) and (max-width: 1024px) and (pointer: coarse)" in layout
assert ".app > .app-status:not(.desktop-bar)" in layout
assert "clamp(0.25rem, calc(var(--x" in desktop_css and "--taskbar-pad-inline" in desktop_css
assert "@media (max-width: 760px)" in (ROOT / "assets/css/demo.css").read_text()
assert '<meta name="theme-color" content="#0053ee">' in gallery_html
assert f'<span>Themes (<span data-theme-count>{len(catalogue)}</span>)</span>' in gallery_html
xp_src = (ROOT / "themes/winxp-luna/theme.css").read_text()
assert "calc(-1 * env(safe-area-inset-right, 0px))" in xp_src
assert "calc(5px + env(safe-area-inset-top, 0px))" in xp_src
assert "env(safe-area-inset-bottom, 0px)" in xp_src and "--desktop-bg-color:" in xp_src
xp_sprite = (ROOT / "dist/icons/winxp-luna.svg").read_text()
assert 'style="display:none"' not in xp_sprite
assert xp_sprite.index("<linearGradient") < xp_sprite.index("<symbol")
assert 'fill="url(#xp-gl-s) #' in xp_sprite
assert 'document.querySelector(".app-bar > .nav-brand")' in loader_js
assert "theme-icon-sprite" in loader_js

# Wave 2-4 PWA, windowed desktop launcher, Display Properties & context menu assets
pwa_manifest = json.loads((ROOT / "manifest.webmanifest").read_text())
assert pwa_manifest.get("display") == "standalone" and pwa_manifest.get("start_url") == "./desktop.html"
for ico in pwa_manifest.get("icons", []):
    assert (ROOT / ico["src"]).is_file(), f"missing PWA icon {ico['src']}"
for page_name in ("desktop.html", "gallery.html", "settings.html"):
    assert 'rel="manifest" href="manifest.webmanifest"' in (ROOT / page_name).read_text(), f"{page_name} missing manifest link"
for asset in ("sw.js", "assets/js/pwa.js", "assets/js/desktop-apps.js", "assets/js/context-menu.js"):
    assert (ROOT / asset).is_file(), f"missing {asset}"
assert "#icon-sliders" not in desktop_html
assert 'id="start-menu-search"' in desktop_html and 'id="open-calc"' in desktop_html
assert "osDesktopApps" in (ROOT / "assets/js/desktop-apps.js").read_text()
assert "osContextMenu" in (ROOT / "assets/js/context-menu.js").read_text()
assert all(isinstance(row.get("hasBaseline"), bool) for row in catalogue)
assert all((ROOT / "dist/favicons" / f"{row['slug']}-180.png").is_file() for row in catalogue)

# Round 2 CSS responsiveness, foldable confinement, and component index regressions
demo_css = (ROOT / "assets/css/demo.css").read_text()
demo_760 = demo_css.split("@media (max-width: 760px)")[1].split("\n}")[0]
assert "flex-wrap: wrap;" in demo_760 and "overflow: visible;" in demo_760
assert "overflow-x: auto" not in demo_760
assert ".app:not(.desktop) > .app-bar" in layout
assert '.columns:not(.is-stacked):not([style*="--columns"]):has(> :nth-child(2):last-child)' in layout
assert ":is(dialog.modal:modal, .modal[popover]:popover-open, dialog.lightbox:modal, dialog.sheet:modal, .sheet[popover]:popover-open, dialog.command:modal, .command[popover]:popover-open)" in layout
surfaces_css = (ROOT / "core/components/surfaces.css").read_text()
max_rule = surfaces_css.split(".modal[data-drag]:is(.is-maximized, .window-max:checked + *)")[1].split("}")[0]
assert "height: 100% !important;" in max_rule
comp_idx = json.loads((ROOT / "docs/components/index.json").read_text())
comp_by_id = {g["id"]: g for g in comp_idx["groups"]}
for grp in ("hud", "ops", "planner", "media", "media-devices", "metering", "graphs", "vehicles"):
    assert comp_by_id[grp]["example"] != "components.html", f"{grp} still fell back to components.html"

# Batch 3 regressions: button rhythm/variant isolation/surface headers, console touch, foldable & nav CSS
core_css = (ROOT / "core/core.css").read_text()
assert "--control-line-height:" in core_css and ":where(.btn.is-active):not(.btn-primary, .btn-danger, .btn-success, .btn-secondary, .btn-tertiary, .btn-ghost, .btn-clear)" in core_css
assert "--control-pad-y: calc(" not in core_css and "--control-pad-y-sm: calc(" not in core_css
assert "--btn-variant-bg-hover" in core_css and "--btn-variant-border-hover" in core_css
assert "--btn-bg-hover: var(--btn-primary-bg-hover, var(--btn-bg));" in core_css
assert "--btn-active-bg-hover" in core_css
assert "--modal-header-btn-fg" in core_css and "--panel-header-btn-fg" in core_css and "--table-head-btn-fg" in core_css
assert ".app-bar .btn-clear" in core_css and ".app-bar .btn-icon.is-clear" in core_css
assert ".modal-header :is(.btn-icon.btn-sm, a[data-external]):not([data-tooltip], .has-badge)" in core_css
assert ".btn-icon.btn-sm" in core_css and "--_btn-icon-box" in core_css
assert "@starting-style" in core_css and "scroll-shadow-top" not in core_css
assert ".modal[popover]:not(:popover-open)" in core_css and "dialog.modal:not(:modal)" in core_css and ".drawer[popover]:popover-open" in core_css
assert "background-attachment" not in core_css and "no-repeat local" in core_css
assert "var(--scroll-shadow-surface, var(--panel-bg" not in core_css
assert 'html[dir="rtl"]:root:not([data-motion="reduced"], [data-motion="none"]) .drawer.is-start[popover]:popover-open' in core_css
assert 'html[data-pointer="touch"] :is(.context-menu, .menubar) .has-submenu > ul' in core_css
assert "--app-main-pad-inline:" in layout and "--app-main-pad," not in layout
assert "dialog.lightbox:modal .lightbox-stage" in layout
nav_css = (ROOT / "core/components/navigation.css").read_text()
assert ".menubar ul .has-submenu.is-flip-start > ul" in nav_css
assert "(max-width: 1024px) and (pointer: coarse)" in (ROOT / "themes/lcars/chrome.css").read_text()
alienware_css = (ROOT / "themes/alienware/theme.css").read_text()
assert "--btn-bg-hover: inherit;" in alienware_css and "--btn-border-hover: inherit;" in alienware_css
assert '.columns:not(.is-stacked):not([style*="--columns"]):has(> :nth-child(2):last-child):not(.columns *)' in layout
console_css = (ROOT / "core/components/console.css").read_text()
assert "grid-area: 1 / 1 / 2 / 2" in console_css and "grid-area: 1 / 3 / 2 / 4" in console_css
assert ".menubar > li.is-flip-start > ul" in nav_css
tables_css = (ROOT / "core/components/tables.css").read_text()
assert ".table-toggle:has(> input:checked)::before" in tables_css

# Batch 5: 10 new CSS components, showcases, docs & Extensions A/B/C
forms_css = (ROOT / "core/components/forms.css").read_text()
for sel in (".chip-group", ".chip-remove", ".composer-input", ".swap-on"):
    assert sel in forms_css
prose_css = (ROOT / "core/components/prose.css").read_text()
assert ".code-tabs-bar" in prose_css and ".guide > li" in prose_css
surf_css = (ROOT / "core/components/surfaces.css").read_text()
for sel in (".popconfirm", ".toggletip", ".ribbon.is-corner", ".mockup-browser", ".mockup-phone"):
    assert sel in surf_css
assert ".cascader-col" in nav_css
inst_css = (ROOT / "core/components/instruments.css").read_text()
assert ".props.is-bordered" in inst_css and "grid-template-columns: minmax(0, 1fr);" in inst_css
assert ".timeline.is-alternate > li:not(:last-child)::after { display: none; }" in inst_css
assert "var(--accent-text, var(--accent))" in forms_css and "var(--on-warning)" in surf_css
desk_css = (ROOT / "core/components/desktop.css").read_text()
assert ".window-switcher[popover]" in desk_css

for fname in (
    "components-forms.html", "components-surfaces.html", "components-prose.html",
    "components-navigation.html", "components-instruments.html", "components.html",
    "desktop.html", "gallery.html",
):
    txt = (ROOT / fname).read_text()
    assert 'href="#"' not in txt, f"Found forbidden href=\"#\" placeholder in {fname}"

assert all(id_ in (ROOT / "components-forms.html").read_text() for id_ in ("c-chip", "c-composer", "c-swap", "c-fab-dial", "c-transfer"))
assert all(id_ in (ROOT / "components-surfaces.html").read_text() for id_ in ("c-extended-surfaces", "demo-popconfirm", "demo-toggletip", "demo-lightbox"))
assert all(id_ in (ROOT / "components-prose.html").read_text() for id_ in ("c-code-tabs", "c-guide", "c-diff"))
assert "c-cascader" in (ROOT / "components-navigation.html").read_text()
assert "is-bordered" in (ROOT / "components-instruments.html").read_text() and "is-alternate" in (ROOT / "components-instruments.html").read_text()
comp_html = (ROOT / "components.html").read_text()
assert "token-inspector" in comp_html and "scrollspy-nav qa-jump-nav" in comp_html
assert comp_html.index('<div class="app-main">') < comp_html.index('<nav class="scrollspy-nav qa-jump-nav"')
gal_html = (ROOT / "gallery.html").read_text()
assert all(s in gal_html for s in ("theme-quick-filters", "data-qf=\"nav\"", "tray-notifs", "tray-quick", "token-inspector"))
assert all(s in (ROOT / "desktop.html").read_text() for s in ("desk-switcher", "desk-command", "desk-shortcuts", "tray-notifs", "tray-quick"))
assert (ROOT / "assets/js/token-inspector.js").exists()

# Step 7 structural html.parser audit across all root HTML pages + index.json parity
from html.parser import HTMLParser
import json as _json


class _PageAudit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.frags = []
        self.bad_href = []
        self.pag_no_href = 0
        self.hidden_win = []
        self.unnamed_roles = []
        self.navs = []
        self.notif_div = 0

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if d.get("id"):
            self.ids.add(d["id"])
        cls = set((d.get("class") or "").split())
        role = d.get("role", "")
        if tag == "a":
            if "href" in d:
                h = d["href"]
                if h in ("#", "#!"):
                    self.bad_href.append(h)
                elif h.startswith("#") and len(h) > 1:
                    self.frags.append(h[1:])
            elif "pagination-item" in cls:
                self.pag_no_href += 1
        if tag == "input" and "hidden" in d and cls & {"window-max", "window-min", "window-close", "window-minimize"}:
            self.hidden_win.append(d.get("id") or tag)
        has_name = bool(d.get("aria-label") or d.get("aria-labelledby"))
        if role == "radiogroup" and not has_name:
            self.unnamed_roles.append(f"{tag}[role={role}]")
        if role == "menu" and ("context-menu" in cls or "popover" in d) and not has_name:
            self.unnamed_roles.append(f"{tag}#{d.get('id', '')}[role=menu]")
        if tag == "nav":
            self.navs.append((has_name, d.get("class", "")))
        if tag == "div" and "notification" in cls and role == "button":
            self.notif_div += 1


for html_path in sorted(ROOT.glob("*.html")):
    aud = _PageAudit()
    aud.feed(html_path.read_text(encoding="utf-8"))
    broken = [f for f in aud.frags if f not in aud.ids]
    unnamed_navs = [c for (has_n, c) in aud.navs if not has_n] if len(aud.navs) > 1 else []
    assert not aud.bad_href, f"{html_path.name}: forbidden placeholder hrefs {aud.bad_href}"
    assert not aud.pag_no_href, f"{html_path.name}: <a class='pagination-item'> without href"
    assert not broken, f"{html_path.name}: broken #fragment links {broken}"
    assert not aud.hidden_win, f"{html_path.name}: [hidden] window control inputs {aud.hidden_win}"
    assert not aud.unnamed_roles, f"{html_path.name}: unnamed interactive groups/menus {aud.unnamed_roles}"
    assert not unnamed_navs, f"{html_path.name}: unnamed secondary <nav> landmarks {unnamed_navs}"
    if html_path.name in ("desktop.html", "gallery.html"):
        assert not aud.notif_div, f"{html_path.name}: found <div class='notification' role='button'>"

assert "overflow-x: clip;" in comp_html and ".qa-main { padding:" in comp_html
soc_html = (ROOT / "components-social.html").read_text()
assert soc_html.index('<footer class="app-status">') < soc_html.index('<script src="assets/js/tint.js">')
assert ".popconfirm.is-warning" in surf_css

idx_groups = {g["id"]: g["classes"] for g in _json.loads((ROOT / "docs/components/index.json").read_text())["groups"]}
assert "is-half" in idx_groups["forms"]
assert "is-bordered" in idx_groups["instruments"]
assert {"is-corner", "is-start", "is-warning"}.issubset(set(idx_groups["surfaces"]))
trailing_dash = [c for cls_list in idx_groups.values() for c in cls_list if c.endswith("-")]
assert not trailing_dash, f"Comment fragments leaked into index.json: {trailing_dash}"

# Start menu grid integrity, compact touch caption buttons, tray anchor & OS regressions
for css_path in sorted(list((ROOT / "core").rglob("*.css")) + list((ROOT / "themes").rglob("*.css"))):
    css_txt = css_path.read_text(encoding="utf-8")
    for m in re.finditer(r"grid-template-areas\s*:\s*([^;{}]+);", css_txt):
        rows = re.findall(r'"([^"]+)"', m.group(1))
        if not rows:
            continue
        grid = [r.split() for r in rows]
        assert len({len(r) for r in grid}) == 1, f"{css_path}: unequal column counts in {rows}"
        cells = {}
        for r_i, row in enumerate(grid):
            for c_i, name in enumerate(row):
                if name != ".":
                    cells.setdefault(name, []).append((r_i, c_i))
        for name, coords in cells.items():
            rs = [p[0] for p in coords]
            cs = [p[1] for p in coords]
            expected = (max(rs) - min(rs) + 1) * (max(cs) - min(cs) + 1)
            assert len(coords) == expected, f"{css_path}: non-rectangular grid area {name!r} in {rows}"

assert 'grid-template-areas: "header header" "programs places" "footer footer";' in desk_css
assert '"search footer"' not in desk_css
assert "anchor-name: --desktop-bar;" in desk_css
assert ".start-menu-footer > li > :is(a, button, label)" in desk_css
assert "overflow-y: auto;" in desk_css
assert ".desktop-bar > .taskbar-tray > :is(button, .btn)" in desk_css
assert ".modal-header :is(.btn-min, .btn-max, .btn-close):not([data-tooltip], .has-badge)" in core_css
assert "min-block-size: min(var(--tap-min), 24px);" in core_css
balloon_css = gal_html.split("#balloon {")[1].split("}")[0]
assert "anchor(--desktop-bar top" in balloon_css and "env(safe-area-inset-bottom, 0px)" in balloon_css
win7_src = (ROOT / "themes/win7-aero/theme.css").read_text()
lcars_src = (ROOT / "themes/lcars/theme.css").read_text()
prom_src = (ROOT / "themes/prometheus/theme.css").read_text()
assert ".start-menu-footer > li > :is(a, button, label)" in xp_src
assert ".start-menu-footer > li > :is(a, button, label)" in win7_src
assert "position: relative;" in xp_src and "position: static;" not in xp_src
assert "position: relative;" in lcars_src and "position: static;" not in lcars_src
assert "position: relative;" in prom_src and "position: static;" not in prom_src

sw_src = (ROOT / "sw.js").read_text()
assert 'CACHE_PREFIX + "v10"' in sw_src and "STATIC_MEDIA_RE" in sw_src
assert '"./dist/blue-future.css"' in sw_src and '"./assets/js/carousel.js"' in sw_src
for slug in ("winxp-luna", "windows95", "win7-aero", "alienware"):
    dist_theme_css = (ROOT / "dist" / f"{slug}.css").read_text()
    assert ".desktop-window.is-dialog" in dist_theme_css, f"{slug}.css missing .is-dialog rules"
dist_xp = (ROOT / "dist/winxp-luna.css").read_text()
assert ".app.desktop" in dist_xp and "hyphens: none;" in dist_xp
assert "fieldset.field" in dist_xp and ".desktop-window.is-dialog .tabset > .tabs > .tab" in dist_xp
assert "gallery-display-apply" in gal_html and "gallery-wp-pos" in gal_html
gal_bg_tab = gal_html.split("Browse themes with previews")[1].split('role="radiogroup" aria-label="Wallpaper"')[0]
assert "desktop-monitor-screen" in gal_bg_tab
desk_bg_tab = desktop_html.split("Component QA</a>")[1].split('role="radiogroup" aria-label="Wallpaper"')[0]
assert "desktop-monitor-screen" in desk_bg_tab

# Immersive multi-OS desktop shells, sub-theme links, CSS-first OS labels, and embedded gallery apps
assert "@container style(--_shell: taskbar)" in desk_css and "body.app.desktop > header.app-bar.demo-topbar { display: none; }" in desk_css
assert "--desktop-tray-room-compact" in desk_css
assert "@container style(--os-family: mac)" in desk_css and "@container style(--os-family: ios)" in desk_css and "@container style(--os-family: linux)" in desk_css
for slug, fam in (("aqua", "mac"), ("liquid-glass", "mac"), ("imac-g3", "mac"), ("ios-flat", "ios"), ("ios-skeuomorphic", "ios"), ("adwaita", "linux")):
    assert f"--os-family: {fam};" in (ROOT / "themes" / slug / "theme.css").read_text(), f"missing --os-family: {fam} in {slug}"
adwaita_src = (ROOT / "themes/adwaita/theme.css").read_text()
assert "--desktop-icon-glyph: #ffffff;" in adwaita_src and "--desktop-menubar-height:" in adwaita_src
imac_src = (ROOT / "themes/imac-g3/theme.css").read_text()
assert "--desktop-shell: dock;" in imac_src and "--app-bar-fg: #0f3a44;" in imac_src
bf_src = (ROOT / "themes/blue-future/theme.css").read_text()
assert "--os-family: scifi;" in bf_src and "--desktop-shell: taskbar;" in bf_src
aw_icons = (ROOT / "themes/alienware/icons.svg").read_text()
assert "xp-" not in aw_icons and "aw-screen" in aw_icons
winamp_html = (ROOT / "winamp.html").read_text()
winamp_css = (ROOT / "assets/css/winamp.css").read_text()
winamp_js = (ROOT / "assets/js/winamp.js").read_text()
assert "winamp-classic.css" in winamp_html and "assets/js/winamp.js" in winamp_html
assert ":has(#wa-shade:checked)" in winamp_css and "osWinamp" in winamp_js
for needle in ('src="assets/js/desktop-apps.js"', 'id="display-variants"', 'id="display-os-links"', "theme-card-variants", 'style="--scroll-max: 9.75rem"', '<span class="os-lbl">'):
    assert needle in gal_html, f"missing {needle} in gallery.html"
assert "v.slug" not in gal_html and "v.slug" not in (ROOT / "assets/js/desktop-apps.js").read_text()
assert "syncOsLabels" not in (ROOT / "assets/js/desktop-apps.js").read_text()
for needle in ('id="display-variants"', 'id="display-os-links"', 'data-os-role="computer"', '<span class="os-lbl">'):
    assert needle in desktop_html, f"missing {needle} in desktop.html"
assert "desktop_os_browser.mjs" and (ROOT / "test/desktop_os_browser.mjs").is_file()

print("feature extension checks passed (Windows and iOS theme families)")
