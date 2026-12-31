# Departures

> Solari di Udine airport and rail split-flap departures board, plus a transit flip-dot display variant.

**Requires: L0** — tokens and components work on any page without adopting the app shell.

## What this theme is trying to achieve

Reproduce the high-legibility mechanical rhythm of mid-century Solari di Udine departure boards — matte charcoal frames, hinged split-flap tile cards, condensed uppercase typography, and Solari departure gold.

## Core values

1. **Instant departure legibility:** high-contrast warm parchment (`#f2ebd9`) and Solari gold (`#f4c430`) on deep matte charcoal (`#0a0b0d`).
2. **Tabular alignment:** vendored `Barlow Condensed SemiBold` headers paired with `Share Tech Mono` tabular numerals.
3. **Mechanical honesty:** horizontal center flap seams across tiles, readouts, and badges without gimmicky blur.

## Variants

| `data-variant` | Aesthetic | Key materials |
|---|---|---|
| *(none)* | **Solari Split-Flap** | Matte charcoal housing (`#0a0b0d`), recessed tile cards (`#15171c`/`#22252c`) with a centered split-flap hinge seam, warm parchment condensed capitals (`#f2ebd9`), and Solari departure gold (`#f4c430`). |
| `flipdot` | **Flip-Dot Transit** | Luminous chartreuse-yellow (`#d8e838`/`#e2f054`) electromagnetic transit flip-dots over matte black (`#080a08`). |

## Signature details

- Centered horizontal split-flap hinge seam (`--flap-seam`) on `.panel-header`, `.readout`, `.stat-value`, and `.badge`.
- `6px` dot-matrix grid in `flipdot` mode.
