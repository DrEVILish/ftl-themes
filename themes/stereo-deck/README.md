# Stereo Deck

> Tactile hi-fi audio hardware: brushed aluminum cassette deck, 1970s silverface receiver, handwritten mixtape j-card, and portable anti-shock CD player.

**Requires: L0** — tokens and components work on any page without adopting the app shell.

## Variants

| `data-variant` | Aesthetic | Key materials |
|---|---|---|
| *(none)* | **Cassette Deck** | Brushed charcoal-black aluminum (`#111114`/`#1a1a1f`), warm backlit amber VU meters (`#f2e2b3`), machined silver piano-key transport buttons, DSEG7 tape counter readouts. |
| `silverline` | **Silverline (1970s Hi-Fi)** | Machined silverface aluminum (`#cfd3d9`/`#e2e5ea`), Pioneer/Marantz ice-blue indicator accents (`#1a5bb8`), warm amber dial meters. |
| `mixtape` | **Mixtape (J-Card)** | Ruled cream j-card paper (`#f5eedc`), Sharpie charcoal ink (`#1c1915`), classic TDK/Maxell red stripe (`#b82a18`), `Courier Prime` label type. |
| `cd-player` | **CD Player** | Matte gunmetal Discman body (`#1e2125`/`#282c32`), sage-green backlit LCD display wells (`#a7b09a` with `#1a1f17` dark 7-segment digits), electric-blue `#4ea6ff` play indicator, round tactile keys. |

## Typography & Contrast

- Readout numerals use vendored **DSEG7 Classic Bold Italic** (`assets/fonts/DSEG7Classic-BoldItalic.woff2`) scoped to digits and clock punctuation, falling back to vendored **Share Tech Mono** (and **Courier Prime** in `mixtape`).
- Every text, muted, accent, and status pair clears WCAG AA `4.5:1`.
