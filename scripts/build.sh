#!/usr/bin/env bash
# Builds dist/<theme>.css bundles (reset + core + theme [+ chrome]) and
# dist/themes.json, the machine-readable index consuming apps and
# components.html both read so nobody has to hardcode or scrape the theme list.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

mkdir -p dist

# Transform shared core CSS once and assemble dist/core.css, dist/<slug>.css,
# and dist/tokens.css atomically via temporary staging under dist/.
python3 scripts/build_bundles.py --bundles

# Manifest (including per-theme scheme/luminance and build identity) is
# generated in Python — its derivations must match what check.py re-derives,
# and check.py imports them from this script rather than re-implementing.
python3 scripts/build_manifest.py
python3 scripts/build_component_index.py

# Per-theme icon sprites: dist/icons/<slug>.svg merges the generic sprite
# (assets/icons/icons.svg) with that theme's own themes/<slug>/icons.svg
# overrides, if any — see scripts/build_icons.py and CONTRACT.md "Icon
# system". Every theme gets a merged sprite generated for it, even one
# with no overrides, so the reference path is always valid.
python3 scripts/build_icons.py

# Themed transactional emails: tokens resolved to literal colours in
# table-based, inline-styled HTML + plain text (dist/email/<slug>/).
python3 scripts/build_emails.py

# Per-theme favicons and app icons (SVG + PNG) — see scripts/build_favicons.py.
python3 scripts/build_favicons.py
