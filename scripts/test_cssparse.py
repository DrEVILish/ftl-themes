#!/usr/bin/env python3
"""Tests for cssparse — the cases the old regex scanning got wrong.

Run: python3 scripts/test_cssparse.py (CI runs it before the lint).
"""
import sys

import build_bundles
import build_manifest
import cssparse


def test_selector_list_respects_parens():
    rules = cssparse.rules('html[data-theme="x"] :is(h1, h2), .a:not(.b, .c) { color: red; }')
    assert [r.selector for r in rules] == ['html[data-theme="x"] :is(h1, h2)', ".a:not(.b, .c)"]


def test_nested_has():
    assert cssparse.nested_has(".desktop:has(.win:nth-last-child(1 of .win:has(input:checked)))")
    assert cssparse.nested_has('a:HAS([title=")"]:not(b:has(c)))')
    assert not cssparse.nested_has("a:has(b:not(c)):has(d)")
    assert not cssparse.nested_has(r'a:has([title=":has("]):has(.x\()')
    assert not cssparse.nested_has('a[data-expr=":has(b:has(c))"]')


def test_context_is_recorded():
    rules = cssparse.rules("@media (min-width: 1px) { @supports (x: y) { .a { b: c; } } } .d { e: f; }")
    assert rules[0].context == ("@media (min-width: 1px)", "@supports (x: y)")
    assert not cssparse.unconditional(rules[0].context)
    assert rules[1].context == () and cssparse.unconditional(rules[1].context)
    assert cssparse.unconditional(cssparse.rules("@layer t { .a { b: c; } }")[0].context)


def test_opaque_at_rules_are_not_style_rules():
    css = "@font-face { font-family: F; } @keyframes k { from { a: b; } to { a: c; } } .x { y: z; }"
    assert [r.selector for r in cssparse.rules(css)] == [".x"]


def test_strings_and_comments():
    css = '.a { content: "}{ /* not a comment */"; } /* .gone { x: y; } */ .b { c: d; }'
    rules = cssparse.rules(css)
    assert [r.selector for r in rules] == [".a", ".b"]
    assert cssparse.declarations(rules[0].body) == [("content", '"}{ /* not a comment */"')]


def test_declarations_keep_parenthesised_semicolons_and_custom_case():
    decls = cssparse.declarations("--Bg: url(a;b.png); COLOR: red; broken")
    assert decls == [("--Bg", "url(a;b.png)"), ("color", "red")]


def test_root_tokens_ignore_conditional_and_variant_blocks():
    src = '''
      html[data-theme="t"] { --surface: #102030; }
      @media (min-width: 1px) { html[data-theme="t"] { --surface: #ffffff; } }
      html[data-theme="t"][data-variant="v"] { --surface: #eeeeee; }
    '''
    assert build_manifest.root_tokens(src, "t") == {"--surface": "#102030"}
    assert build_manifest.scheme_of(src, "t")[0] == "dark"


def test_tokens_bundle_keeps_whole_selectors():
    out = build_bundles.tokens_only('html[data-theme="t"] :is(h1, h2), .x { a: b; }')
    assert out == 'html[data-theme="t"] :is(h1, h2) { a: b; }'


def test_parse_color_syntaxes():
    p = build_manifest.parse_color
    assert p("#fff") == (255, 255, 255, 1.0)
    assert p("#00000080")[3] == 128 / 255
    assert p("rgb(1 2 3 / 50%)") == (1.0, 2.0, 3.0, 0.5)
    assert p("rgba(1, 2, 3, 0.25)") == (1.0, 2.0, 3.0, 0.25)
    assert p("oklch(0.7 0.1 150)") is None


def test_compact_css_preserves_strings_and_calc():
    raw = """
    /* strip this comment */
    .a {
      content: "/* keep literal */";
      width: calc(100% - 1rem);
    }
    """
    out = build_bundles.compact_css(raw)
    assert "strip this comment" not in out
    assert 'content: "/* keep literal */";' in out
    assert "width: calc(100% - 1rem);" in out
    assert "\n\n" not in out


def test_text_outside_a_rule_is_an_error():
    # `mt-*/mb-*` in a comment ends it; the apostrophe then swallowed the file.
    css = cssparse.strip_comments("/* the mt-*/mb-* that's */ .a { top: 0 } .b { top: 0 }")
    try:
        cssparse.statements(css)
    except ValueError:
        return
    raise AssertionError("statements() stopped early without saying so")


def test_unclosed_block_raises_value_error():
    try:
        cssparse.statements("@media (min-width: 1px) { .a { color: red; }")
    except ValueError:
        return
    raise AssertionError("statements() silently truncated an unclosed block")


def test_parse_color_rejects_bare_dot_alpha():
    assert build_manifest.parse_color("rgba(1, 2, 3, .)") is None
    assert build_manifest.parse_color("rgba(1, 2, 3, .5)") == (1.0, 2.0, 3.0, 0.5)


def test_rewrite_urls_handles_single_quotes():
    out = build_bundles.rewrite_urls("src: url('assets/fonts/a.woff2');")
    assert "url('../assets/fonts/a.woff2')" in out, out


def test_check_mix_colors_two_percentages():
    import check
    got = check.mix_colors({}, "color-mix(in srgb, #ff0000 20%, #0000ff 20%)")
    assert got == "rgba(128, 0, 128, 0.400)", got


if __name__ == "__main__":
    tests = [(n, f) for n, f in sorted(globals().items()) if n.startswith("test_")]
    failed = 0
    for name, fn in tests:
        try:
            fn()
        except AssertionError as e:
            failed += 1
            print(f"FAIL  {name}: {e!r}")
    print(f"{len(tests)} cssparse test(s), {failed} failed")
    sys.exit(1 if failed else 0)
