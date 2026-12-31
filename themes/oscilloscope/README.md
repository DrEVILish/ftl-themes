# Oscilloscope

> Lab bench CRT oscilloscope with etched graticule divisions, luminous P31 phosphor green trace, and precision rotary instrument controls.

**Requires: L0** — tokens and components work on any page without adopting the app shell.

## What this theme is trying to achieve

Reproduce the crisp, high-contrast instrument legibility of a 1970s–80s Tektronix or Hewlett-Packard bench oscilloscope: pitch-dark phosphor glass (`#020604`), faint graticule grid lines, and glowing beam-green readouts.

## Core values

1. **Instrument clarity first:** pure monospace tabular telemetry (`Share Tech Mono`) on dark tube glass.
2. **Etched graticule:** subtle `2.5rem` coordinate grid inside panels without competing with text.
3. **Phosphor contrast:** every text, muted, badge, and status combination clears WCAG AA `4.5:1`.

## Signature details

- Etched graticule `--panel-bg` grid and recessed tube `--panel-shadow`.
- Luminous `#5cff9d` phosphor trace on `.eq-graph`, `.vu`, and rotary knobs.
- `data-variant="amber"` swaps to a warm P3 amber-phosphor bench analyzer.
