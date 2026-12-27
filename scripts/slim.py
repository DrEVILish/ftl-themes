#!/usr/bin/env python3
"""Cut a built theme bundle down to the rules one app can use.

    python3 scripts/slim.py --theme fluent --out static/fluent.css templates static/js
    python3 scripts/slim.py --theme lcars --keep toast --keep 'chart-*' --out lcars.css templates

Reads dist/<theme>.css and every file under the paths given, and drops a rule
only when none of its selectors can match: each needs a class whose name
appears nowhere in those files. The full bundle is not touched.

Kept whatever the files say: tokens, element rules, fonts, layers, and every
`is-*` / `has-*` state class. Pass every file that can put a class on the page
(templates, your scripts, and any assets/js/*.js you load), and name the ones
built from pieces ("chart-" + kind) or stored in a database with --keep.
"""
import argparse
import fnmatch
import os
import re
import sys
from pathlib import Path

import cssparse

ROOT = Path(__file__).resolve().parent.parent
WORD = re.compile(r"-?[A-Za-z_][\w-]*")
STATE = ("is-", "has-")
ANY_OF = (":is", ":where", ":has", ":-webkit-any", ":-moz-any")
SKIP_DIRS = {".git", "node_modules", "__pycache__"}


def words_in(paths):
    words = set()
    for root in map(Path, paths):
        if not root.exists():
            sys.exit(f"no such file or folder: {root}")
        for path in [root] if root.is_file() else root.rglob("*"):
            if path.is_file() and not SKIP_DIRS & set(path.parts):
                words.update(WORD.findall(path.read_text(encoding="utf-8", errors="ignore")))
    return words


def close_of(text, i, opening, closing):
    """Index just past the bracket that closes the one at text[i]."""
    depth, quote = 0, ""
    while i < len(text):
        c = text[i]
        if c == "\\":
            i += 1
        elif quote:
            quote = "" if c == quote else quote
        elif c in "\"'":
            quote = c
        elif c == opening:
            depth += 1
        elif c == closing:
            depth -= 1
            if not depth:
                return i + 1
        i += 1
    return len(text)


def possible(selector, used):
    """Could this selector match in an app whose classes all satisfy `used`?"""
    i = 0
    while i < len(selector):
        c = selector[i]
        if c == "\\":
            i += 2
        elif c == "[":
            i = close_of(selector, i, "[", "]")
        elif c == ".":
            m = WORD.match(selector, i + 1)
            # An escaped name (.w-1\/2) can't be looked up as a word: keep it.
            if m and selector[m.end():m.end() + 1] != "\\" and not used(m.group()):
                return False
            i = m.end() if m else i + 1
        elif c == "(":
            end = close_of(selector, i, "(", ")")
            name = re.search(r":[\w-]+$", selector[:i])
            if name and name.group().lower() in ANY_OF and not any(possible(s, used) for s in cssparse.split_top(selector[i + 1:end - 1])):
                return False
            i = end  # :not(), :nth-child() and the rest never rule a match out here
        else:
            i += 1
    return True


def slim(css, used):
    out = []
    for prelude, body in cssparse.statements(css):
        if body is None:
            out.append(prelude)
        elif prelude.lower().startswith(("@layer", "@media", "@supports", "@container", "@scope", "@starting-style")):
            inner = slim(body, used)
            if inner:
                out.append(f"{prelude} {{\n{inner}\n}}")
        elif prelude.startswith("@") or any(possible(s, used) for s in cssparse.split_top(prelude)):
            out.append(f"{prelude} {{{body}}}")
    return "\n".join(out)


def matcher(words, keep):
    def used(name):
        return name in words or name.startswith(STATE) or any(fnmatch.fnmatchcase(name, k) for k in keep)
    return used


def self_test():
    used = matcher({"btn", "card"}, ["chart-*"])
    for selector, want in {
        ".btn": True, ".toast": False, ".btn .toast": False, "html[data-theme=\"x.toast\"] .card": True,
        ":is(.toast, .btn) > a": True, ":is(.toast, .alert)": False, ".btn:not(.toast)": True, ".card:has(> .toast)": False,
        ".btn.is-active": True, ".chart-line": True, "h1": True, ":where(.card, .toast):not(:has(.alert))": True,
        "a:nth-child(2 of .toast)": True, ".w-1\\/2": True, ".btn::before": True,
    }.items():
        assert possible(selector, used) is want, selector
    css = "@layer ui; @layer ui { .btn { color: red } .toast { color: blue } @media (width > 1px) { .toast { top: 0 } } @keyframes a { to { top: 0 } } }"
    got = slim(css, used)
    assert "@layer ui;;" not in got and "@layer ui;" in got, got
    assert ".btn" in got and "toast" not in got and "@media" not in got and "@keyframes" in got, got
    print("slim self-test passed")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paths", nargs="*", help="files and folders that can put a class on the page")
    ap.add_argument("--theme")
    ap.add_argument("--out")
    ap.add_argument("--keep", action="append", default=[], metavar="CLASS", help="a class, or a pattern like 'chart-*', to keep anyway")
    ap.add_argument("--assets", help="URL of this repo's assets/ folder as your site serves it (default: its path relative to --out)")
    ap.add_argument("--test", action="store_true")
    args = ap.parse_args()
    if args.test:
        return self_test()
    if not (args.theme and args.out and args.paths):
        ap.error("--theme, --out and at least one path are required")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", args.theme) or args.theme in ("core", "tokens"):
        sys.exit(f"unknown theme: {args.theme}")
    src = ROOT / "dist" / f"{args.theme}.css"
    if not src.is_file():
        sys.exit(f"unknown theme: {args.theme}")
    out = Path(args.out)
    if out.resolve().parent == (ROOT / "dist").resolve():
        sys.exit("dist/ holds the full bundles: write somewhere else")
    full = src.read_text(encoding="utf-8")
    assets = (args.assets or os.path.relpath(ROOT / "assets", out.resolve().parent).replace(os.sep, "/")).rstrip("/") + "/"
    css = f"/* ftl-themes: {args.theme}, cut down by scripts/slim.py; do not edit */\n" + slim(cssparse.strip_comments(full), matcher(words_in(args.paths), args.keep)) + "\n"
    css = css.replace("../assets/", assets)
    out.write_text(css, encoding="utf-8")
    print(f"{out}: {len(css) // 1024} KB, down from {len(full) // 1024} KB")


if __name__ == "__main__":
    main()
