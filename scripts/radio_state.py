#!/usr/bin/env python3
"""CSS-only selection for v5 (CONTRACT.md "CSS-only selection").

Reads a bundle on stdin and writes it out with every `.is-active` and
`[aria-selected="true"]` in a selector also matching an item whose own
radio/checkbox child is checked. That lets markup like

    <label class="list-item"><input type="radio" name="view" checked> …</label>

select items with no JS, and every theme's existing active styling applies
to it unchanged. The extra match sits in :where(), so no selector's
specificity changes. Occurrences already inside a :has(…) are left alone
(:has can't nest). Comments are copied untouched.
"""
import re
import sys

# A table row is selected by the checkbox in its first cell (selection column).
CHECKED = (':where(:has(> input:is([type="radio"], [type="checkbox"]):checked,'
           ' > td:first-child input[type="checkbox"]:checked))')
TOKENS = re.compile(r'\.is-active(?![\w-])|\[aria-selected="true"\]')


GROUPING_AT = re.compile(r"^@(?:media|supports|layer|container|scope|starting-style)(?![\w-])", re.I)


def rewrite(css):
    out, i, n = [], 0, len(css)
    has_depth = []  # paren depths at which a :has( opened
    depth = 0
    prelude = []
    block_stack = []  # True inside declaration/opaque block, False inside grouping @-rule
    in_at_prelude = False
    has_prelude_char = False

    def reset_prelude():
        nonlocal in_at_prelude, has_prelude_char
        prelude.clear()
        in_at_prelude = False
        has_prelude_char = False

    while i < n:
        if css.startswith("/*", i):
            j = css.find("*/", i + 2)
            j = n if j < 0 else j + 2
            out.append(css[i:j]); i = j; continue
        ch = css[i]
        if ch in "\"'":  # strings (content: "…", urls) pass through
            j = i + 1
            while j < n and css[j] != ch:
                j += 2 if css[j] == "\\" else 1
            out.append(css[i:j + 1]); i = j + 1; continue
        if ch == "\\" and i + 1 < n:
            esc = css[i:i + 2]
            if not any(block_stack):
                if not has_prelude_char:
                    has_prelude_char = True
                prelude.append(esc)
            out.append(esc); i += 2; continue
        if ch == ":" and css[i:i + 5].lower() == ":has(":
            depth += 1; has_depth.append(depth); out.append(css[i:i + 5])
            prelude.append(css[i:i + 5]); i += 5; continue
        if ch == "(":
            depth += 1
        elif ch == ")":
            if has_depth and has_depth[-1] == depth:
                has_depth.pop()
            depth -= 1
        elif ch == "{":
            p = "".join(prelude).strip()
            block_stack.append(not bool(GROUPING_AT.match(p)))
            reset_prelude()
            out.append(ch); i += 1; continue
        elif ch == "}":
            if block_stack:
                block_stack.pop()
            reset_prelude()
            out.append(ch); i += 1; continue
        elif ch == ";" and depth == 0:
            reset_prelude()
            out.append(ch); i += 1; continue

        in_opaque = any(block_stack)
        if not in_opaque and not has_prelude_char and not ch.isspace():
            has_prelude_char = True
            in_at_prelude = (ch == "@")

        if not has_depth and not in_opaque and not in_at_prelude:
            m = TOKENS.match(css, i)
            if m:
                tok = m.group(0)
                out.append(f":is({tok}, {CHECKED})")
                prelude.append(tok)
                i = m.end()
                continue
        if not in_opaque:
            prelude.append(ch)
        out.append(ch); i += 1
    return "".join(out)


if __name__ == "__main__":
    if sys.argv[1:] == ["--test"]:
        assert rewrite(".tab.is-active { x }") == f'.tab:is(.is-active, {CHECKED}) {{ x }}'
        assert rewrite(".a:has(.is-active) {}") == ".a:has(.is-active) {}"
        assert rewrite(".a:HAS(.is-active) {}") == ".a:HAS(.is-active) {}"
        assert rewrite(r".a:has(.x\)) .is-active {}") == rf".a:has(.x\)) :is(.is-active, {CHECKED}) {{}}"
        assert rewrite(r".a:has(.x\) .is-active) {}") == r".a:has(.x\) .is-active) {}"
        assert rewrite('/* .is-active */ .b[aria-selected="true"]{}').startswith("/* .is-active */ .b:is([aria-selected")
        assert rewrite('.c { content: ".is-active"; }') == '.c { content: ".is-active"; }'
        assert rewrite(".is-active-x {}") == ".is-active-x {}"
        assert rewrite(".foo { --x: .is-active; }") == ".foo { --x: .is-active; }"
        layered = rewrite("@layer ui { @media (min-width: 1px) { .tab.is-active { --y: .is-active; } } }")
        assert f".tab:is(.is-active, {CHECKED})" in layered and "--y: .is-active;" in layered
        print("ok"); sys.exit()
    sys.stdout.write(rewrite(sys.stdin.read()))
