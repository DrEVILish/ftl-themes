#!/usr/bin/env python3
"""Builds dist/icons/<slug>.svg — one merged icon sprite per theme.

Every theme MAY ship themes/<slug>/icons.svg containing only the
<symbol id="icon-name"> entries it wants to override, drawn in that
theme's own visual language. This script starts from a full copy of the
generic sprite (assets/icons/icons.svg) and, for every symbol id a theme
also defines, replaces that symbol with the theme's version (same id, so
every existing <use href="...#icon-name"/> keeps working unchanged).
Themes that ship no icons.svg get dist/icons/<slug>.svg as a straight
copy of the generic sprite — the fallback case has to work with zero
per-theme files, so every theme still gets a merged sprite generated for
it, even when there is nothing to merge.

dist/icons/generic.svg is also written, so an app can link the fallback
sprite directly before any theme is picked (see CONTRACT.md "Icon
system"), and the same sprite as dist/icons/core.svg, so an app that names
the sprite after its bundle (dist/core.css) finds one too.
"""
import glob
import os
import re
import sys
import tempfile

COMMENT_RE = re.compile(r"<!--.*?-->", re.DOTALL)
SYMBOL_RE = re.compile(r'<symbol\b([^>]*)>.*?</symbol>', re.DOTALL)
ID_ATTR_RE = re.compile(r'\bid=["\']([\w-]+)["\']')
GRADIENT_RE = re.compile(r"<(?:linear|radial)Gradient\b[^>]*id=[\"']([\w-]+)[\"'][^>]*>.*?</(?:linear|radial)Gradient>", re.DOTALL)
EMPTY_DEFS_RE = re.compile(r"<defs>\s*</defs>")
STOP_COLOR_RE = re.compile(r"stop-color=[\"']([^\"']+)[\"']")
PAINT_URL_RE = re.compile(r'\b(fill|stroke)=["\']url\(#([\w-]+)\)(?:\s+[^"\']*)?["\']')


def hoist_gradients(symbols):
    """Hoist nested <symbol><defs> gradients into a single top-level block and add flat fill/stroke fallbacks."""
    gradients = {}
    fallbacks = {}
    cleaned = []
    for sym in symbols:
        def collect(m):
            gid = m.group(1)
            grad = m.group(0)
            if gid in gradients and gradients[gid] != grad:
                raise ValueError(f"conflicting gradient id {gid!r} across symbols")
            gradients.setdefault(gid, grad)
            if gid not in fallbacks:
                stops = STOP_COLOR_RE.findall(grad)
                if stops:
                    fallbacks[gid] = stops[len(stops) // 2]
            return ""
        sym_clean = EMPTY_DEFS_RE.sub("", GRADIENT_RE.sub(collect, sym))
        cleaned.append(sym_clean)

    def add_fallback(m):
        attr, gid = m.group(1), m.group(2)
        fb = fallbacks.get(gid)
        return f'{attr}="url(#{gid}) {fb}"' if fb else m.group(0)

    cleaned = [PAINT_URL_RE.sub(add_fallback, sym) for sym in cleaned]
    return list(gradients.values()), cleaned


def parse_symbols(text):
    """{id: full "<symbol ...>...</symbol>" markup} in source order."""
    text = COMMENT_RE.sub("", text)  # commented-out stubs are not overrides
    out = {}
    for m in SYMBOL_RE.finditer(text):
        id_m = ID_ATTR_RE.search(m.group(1))
        if id_m:
            out[id_m.group(1)] = m.group(0)
    return out


def self_test():
    syms = parse_symbols('<svg><symbol viewBox="0 0 24 24" id="icon-a"><path/></symbol><symbol id=\'icon-b\'><path/></symbol></svg>')
    assert list(syms.keys()) == ["icon-a", "icon-b"], syms
    grads, cleaned = hoist_gradients([
        '<symbol id="icon-a"><defs><linearGradient id="g1"><stop stop-color="#111"/><stop stop-color="#222"/></linearGradient></defs><path fill="url(#g1)"/></symbol>'
    ])
    assert len(grads) == 1 and 'fill="url(#g1) #222"' in cleaned[0], (grads, cleaned)
    try:
        hoist_gradients([
            '<symbol id="icon-a"><defs><linearGradient id="g1"><stop stop-color="#111"/></linearGradient></defs></symbol>',
            '<symbol id="icon-b"><defs><linearGradient id="g1"><stop stop-color="#999"/></linearGradient></defs></symbol>',
        ])
    except ValueError:
        pass
    else:
        raise AssertionError("expected ValueError on conflicting gradient id")
    print("build_icons self-test passed")


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)

    generic_path = "assets/icons/icons.svg"
    generic_text = open(generic_path, encoding="utf-8").read()
    generic_symbols = parse_symbols(generic_text)
    if not generic_symbols:
        raise SystemExit(f"{generic_path}: no <symbol id=\"...\"> entries found")

    # The core UI set (assets/icons/core-set.txt): the icons components and
    # pages use. A theme is "icon complete" when it redraws all of them.
    core = ["icon-" + l.strip() for l in open("assets/icons/core-set.txt", encoding="utf-8") if l.strip()]
    missing_core = [c for c in core if c not in generic_symbols]
    if missing_core:
        raise SystemExit(f"assets/icons/core-set.txt: not in {generic_path}: {missing_core}")

    outputs = {"generic.svg": generic_text, "core.svg": generic_text}
    logs = ["built dist/icons/generic.svg", "built dist/icons/core.svg"]

    for theme_dir in sorted(glob.glob("themes/*/")):
        slug = os.path.basename(os.path.dirname(theme_dir))
        if not os.path.isfile(os.path.join(theme_dir, "theme.css")):
            continue  # not a theme (see build.sh)

        override_path = os.path.join(theme_dir, "icons.svg")
        merged = dict(generic_symbols)
        overridden = []
        if os.path.isfile(override_path):
            override_symbols = parse_symbols(open(override_path, encoding="utf-8").read())
            unknown = [sid for sid in override_symbols if sid not in generic_symbols]
            if unknown:
                raise SystemExit(
                    f"{override_path}: overrides unknown icon id(s) {unknown} — "
                    f"every override must replace an id that exists in {generic_path}")
            merged.update(override_symbols)
            overridden = sorted(override_symbols)

        try:
            hoisted, symbols = hoist_gradients([merged[sid] for sid in generic_symbols])  # generic's own order
        except ValueError as exc:
            raise SystemExit(f"{override_path}: {exc}")
        grad_block = ("\n    ".join(hoisted) + "\n    ") if hoisted else ""
        body = "\n    ".join(symbols)
        out = (
            f'<svg xmlns="http://www.w3.org/2000/svg">\n'
            f'  <!-- ftl-themes: dist/icons/{slug}.svg — generated by scripts/build_icons.py.\n'
            f'       Do not edit; edit assets/icons/icons.svg and/or\n'
            f'       themes/{slug}/icons.svg instead.\n'
            f'       {"Overrides: " + ", ".join(overridden) if overridden else "No per-theme overrides — this is the generic sprite."} -->\n'
            f'  <defs>\n    {grad_block}{body}\n  </defs>\n'
            f'</svg>\n'
        )
        outputs[f"{slug}.svg"] = out
        have = sum(c in overridden for c in core)
        logs.append(f"built dist/icons/{slug}.svg" + (f" ({len(overridden)} override(s))" if overridden else "")
                    + f", core set {have}/{len(core)}" + (" (icon complete)" if have == len(core) else ""))

    os.makedirs("dist/icons", exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".tmp-icons-", dir="dist/icons") as tmp:
        for name, text in outputs.items():
            with open(os.path.join(tmp, name), "w", encoding="utf-8") as f:
                f.write(text)
        for name in outputs:
            os.replace(os.path.join(tmp, name), os.path.join("dist/icons", name))
    for path in glob.glob("dist/icons/*.svg"):
        if os.path.basename(path) not in outputs:
            os.remove(path)
    for line in logs:
        print(line)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--test":
        self_test()
    else:
        main()
