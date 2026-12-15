# iPhone, iPhone Duo & iOS PWA Integration Guide

This guide explains how consuming apps and subapps adopt `ftl-themes` cleanly across **all modern iPhone resolutions**, **iPhone Duo** (folded cover display, unfolded inner display, Split View, book/tabletop postures), and **both standard Safari website mode and installed "Add to Home Screen" PWA mode**.

---

## 1. Reference Viewport Matrix (CSS px, 3× DPR)

| Device / Mode | Orientation / State | CSS Viewport (`W × H`) | `ftl-themes` Behavior |
|---|---|---|---|
| **iPhone SE / mini** | Portrait | `375 × 667` / `375 × 812` | Mobile tier + `<= 390px` compact `.app-bar`/`.app-status` |
| **iPhone 16** | Portrait / Landscape | `393 × 852` / `852 × 393` | Mobile / short-landscape compact chrome + Dynamic Island insets |
| **iPhone 16 Pro / 17 / 17 Pro** | Portrait / Landscape | `402 × 874` / `874 × 402` | Mobile / short-landscape compact chrome + Dynamic Island insets |
| **iPhone 17 Air** | Portrait / Landscape | `420 × 912` / `912 × 420` | Mobile / short-landscape + coarse-pointer single-row nav |
| **iPhone 16 Plus / 17 Pro Max** | Portrait / Landscape | `430 × 932` – `440 × 956` / `932 × 430` – `956 × 440` | Mobile / short-landscape (`<= 1024px` + `pointer: coarse` keeps touch nav) |
| **iPhone Duo — Folded (Safari)** | Portrait (`svh`/`lvh`) | `382 × 580` / `382 × 618` | Mobile + `<= 390px` compact `.app-bar` |
| **iPhone Duo — Folded (PWA)** | Portrait | `466 × 678` | Mobile tier + `env(safe-area-inset-top)` header clearance |
| **iPhone Duo — Folded (Safari)** | Landscape (`svh`) | `594 × 368` | Short-landscape (`max-height: 500px`) compact bar & status |
| **iPhone Duo — Split View** | Side-by-side window | `385 × 571` | Mobile + `<= 390px` compact `.app-bar` |
| **iPhone Duo — Unfolded (Safari)** | Portrait (`svh`/`lvh`) | `669 × 867` / `669 × 902` | Tablet tier (`481–900px`) |
| **iPhone Duo — Unfolded (PWA)** | Landscape | `890 × 626` | Tablet / Book mode (`horizontal-viewport-segments: 2`) |
| **iPhone Duo — Unfolded (Safari)** | Landscape (`svh`/`lvh`) | `951 × 585` / `951 × 620` | Coarse-pointer touch nav (`<= 1024px` + `pointer: coarse`) |

> **Important:** Never branch on `screen.width` (which can report the static hardware ceiling `466px` or `890px`). Always rely on CSS media/container queries and dynamic viewport units (`svh` / `dvh`, with `100vh` in `@media (display-mode: standalone)`).

---

## 2. Required Subapp `<head>` & Manifest Setup

Every consuming app or subapp must opt into `viewport-fit=cover` so `env(safe-area-inset-*)` resolves accurately in both Safari and standalone PWA mode:

```html
<!doctype html>
<html lang="en" data-theme="blue-future">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="theme-color" content="#0d1626">
  <link rel="manifest" href="/manifest.webmanifest">
  <link id="theme-stylesheet" rel="stylesheet" href="/static/themes/blue-future.css">
</head>
<body class="app">
  <header class="app-bar is-sticky">
    <a class="nav-brand" href="/">My App</a>
    <nav class="nav" aria-label="Primary">…</nav>
  </header>
  <main class="app-main">…</main>
  <footer class="app-status">…</footer>
</body>
</html>
```

In `manifest.webmanifest`, use **`"display": "standalone"`** (avoid `"fullscreen"` on iOS so system safe-area insets stay predictable).

Sync `<meta name="theme-color">` on load and after any theme switch so Safari's toolbar and the status bar blend seamlessly with `.app-bar`:

```js
function syncThemeColor() {
  const bar = document.querySelector('.app-bar');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (bar && meta) meta.content = getComputedStyle(bar).backgroundColor;
}
```

---

## 3. Header Bars (`.app-bar`) & Status Bars (`.app-status`): PWA vs. Standard Website

`core/layout.css` handles both modes automatically with zero app-side CSS:

- **Standard Safari Website Mode:** Safari renders its own address bar above/below the viewport, so `env(safe-area-inset-top)` is `0px` (portrait) and `env(safe-area-inset-left/right)` is `~59px` in landscape. `.app-bar` renders at normal height (`0.6rem` top/bottom, or `0.3rem` in short landscape `<= 500px` height) while `.app-bar`, `.app-main`, and `.app-status` automatically clear the landscape Dynamic Island.
- **Installed iOS PWA Mode (`display-mode: standalone` + `black-translucent`):** `env(safe-area-inset-top)` resolves to `~59px` and `env(safe-area-inset-bottom)` resolves to `34px`. `.app-bar`'s background extends seamlessly behind the translucent Dynamic Island while its content is pushed below it via `calc(var(--app-bar-pad-top, 0.6rem) + env(safe-area-inset-top, 0px))`.
- **Sticky headers:** Add `.is-sticky` to `.app-bar` (`<header class="app-bar is-sticky">`) when you want a persistent top bar in either mode.
- **Viewport-locked touch apps (controllers, games, kiosks):** Add `.is-locked` to `.app` (`<body class="app is-locked">`). `ftl-themes` uses `100dvh` in browser mode and automatically switches to `100vh` inside `@media (display-mode: standalone)` to avoid WebKit's `100dvh` chin-gap bug.
- **Guardrail for subapp custom CSS:** Never write `padding-block`, `padding-top`, or `padding-bottom` shorthands on `.app-bar` or `.app-status` without preserving `+ env(safe-area-inset-top, 0px)` / `+ env(safe-area-inset-bottom, 0px)`.

---

## 4. Foldable Posture & Multi-Segment CSS

`core/layout.css` applies progressive-enhancement viewport-segment rules across both installed PWAs and regular browser windows (Chromium 138+ and WebKit foldable preview):

- **Book mode (`@media (horizontal-viewport-segments: 2)`):** Sets `--folding-mode: book` and `--fold-hinge-x`. Keeps `.app-bar` across the top, aligns `.master-detail`, `.columns`, and `.controller-deck` across segment `(0,0)` and segment `(1,0)` with the hinge as `column-gap`, and confines `.modal-overlay`, `.command`, `.sheet`, and `.drawer` to a single segment.
- **Tabletop mode (`@media (vertical-viewport-segments: 2)`):** Sets `--folding-mode: tabletop` and `--app-fold-hinge-y`. Keeps `.app-bar` compact (`auto`) by default (opt in to split-screen shell via `.app.is-tabletop-split`), splits `.controller-deck` telemetry into `(0,0)` and controls into `(0,1)`, and confines overlays to the lower segment `(0,1)`.
- **Tri-fold (`horizontal-viewport-segments: 3` / `vertical-viewport-segments: 3`):** Sets `--folding-mode: trifold` / `trifold-vertical` with two independent hinge tracks.
- **Optional JS metadata bridge:** Load `assets/js/foldable.js` only if your app logic needs `html[data-fold-mode]` or `html[data-fold-posture]` (`navigator.devicePosture`).

---

## 5. Testing & Simulation

- **Automated multi-device viewport audit:** `scripts/v5_audit.mjs` includes all iPhone and iPhone Duo presets (`iphone-se`, `iphone-15-pro`, `iphone-17-pro`, `iphone-17-pro-max`, `iphone-17-pro-max-landscape`, `duo-folded-safari`, `duo-folded`, `duo-folded-landscape`, `duo-split-view`, `duo-unfolded-portrait`, `duo-unfolded`, `duo-unfolded-landscape`):
  ```bash
  node scripts/v5_audit.mjs --device duo-folded-safari --device duo-folded-landscape --device duo-unfolded --device duo-unfolded-landscape
  ```
- **iOS Simulator & `xtool` note:** Apple's native iOS Simulator requires macOS. On Linux, [`xtool`](https://github.com/xtool-org/xtool) cross-compiles and deploys SwiftPM iOS apps to a physical USB-connected iPhone (it cannot run Apple's macOS-only iOS Simulator natively on Linux). For web/PWA verification on Linux, use Playwright WebKit/Chromium with `scripts/v5_audit.mjs` plus physical-device Safari Web Inspector testing.
