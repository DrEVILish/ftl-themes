// Dependency-free edge checks for the tiny browser-to-app JS bridges.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function runBridge(file, { standalone = true, mode = '', posture = null, appPresent = true, screenPresent = true } = {}) {
  const listeners = new Map();
  const html = { dataset: {} };
  const attrs = new Set();
  const app = appPresent ? {
    setAttribute: (key) => attrs.add(key),
    removeAttribute: (key) => attrs.delete(key),
  } : null;
  const screen = screenPresent ? { hidden: false } : null;
  const devicePosture = posture === null ? null : {
    type: posture,
    addEventListener: (name, fn) => listeners.set(`posture:${name}`, fn),
  };
  const documentListeners = new Map();
  const context = {
    document: {
      documentElement: html,
      querySelector: (selector) => selector.startsWith('.splash') ? screen : app,
      addEventListener: (name, fn, options) => documentListeners.set(name, { fn, options }),
      dispatchEvent: (event) => documentListeners.get(event.type)?.fn(event),
    },
    navigator: { devicePosture },
    matchMedia: () => ({ matches: standalone }),
    getComputedStyle: () => ({ getPropertyValue: () => mode }),
    addEventListener: (name, fn) => listeners.set(name, fn),
    Event: class { constructor(type) { this.type = type; } },
    window: {},
  };
  vm.runInNewContext(fs.readFileSync(new URL(`../assets/js/${file}.js`, import.meta.url), 'utf8'), context);
  return { context, html, attrs, app, screen, listeners, documentListeners };
}

// Fold bridge: works in both regular browser windows and installed PWAs;
// unknown CSS mode clears stale state; supports dual-segment and tri-fold
// modes; posture updates are forwarded and resize re-reads CSS-owned state.
const browserFold = runBridge('foldable', { standalone: false, mode: 'book' });
assert.equal(browserFold.html.dataset.foldMode, 'book');
const fold = runBridge('foldable', { mode: 'book', posture: 'continuous' });
assert.equal(fold.html.dataset.foldMode, 'book');
assert.equal(fold.html.dataset.foldPosture, 'continuous');
fold.context.getComputedStyle = () => ({ getPropertyValue: () => 'tabletop' });
fold.listeners.get('resize')();
assert.equal(fold.html.dataset.foldMode, 'tabletop');
fold.context.getComputedStyle = () => ({ getPropertyValue: () => 'trifold' });
fold.listeners.get('resize')();
assert.equal(fold.html.dataset.foldMode, 'trifold');
fold.context.getComputedStyle = () => ({ getPropertyValue: () => 'trifold-vertical' });
fold.listeners.get('resize')();
assert.equal(fold.html.dataset.foldMode, 'trifold-vertical');
fold.context.navigator.devicePosture.type = 'folded';
fold.listeners.get('posture:change')();
assert.equal(fold.html.dataset.foldPosture, 'folded');
fold.context.getComputedStyle = () => ({ getPropertyValue: () => 'unknown' });
fold.listeners.get('resize')();
assert.equal(fold.html.dataset.foldMode, undefined);

// Boot bridge: absent markup is harmless; app readiness is one-shot and also
// works when no app shell exists.
const noScreen = runBridge('boot', { screenPresent: false });
assert.equal(noScreen.context.window.ftlAppReady, undefined);
const boot = runBridge('boot');
assert.equal(boot.attrs.has('aria-busy'), true);
boot.context.window.ftlAppReady();
boot.context.window.ftlAppReady();
assert.equal(boot.attrs.has('aria-busy'), false);
assert.equal(boot.screen.hidden, true);
assert.equal(boot.html.dataset.appReady, '');
assert.equal(boot.documentListeners.get('ftl:app-ready').options.once, true);
const noApp = runBridge('boot', { appPresent: false });
noApp.context.window.ftlAppReady();
assert.equal(noApp.screen.hidden, true);
console.log('browser bridge edge checks passed (foldable and boot readiness)');

// CSS remains responsible for dual- and tri-fold segment layout and keeping
// overlays/status inside a segment; this guards the CSS half without hardware.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const layout = fs.readFileSync(path.join(root, 'core/layout.css'), 'utf8');
assert.match(layout, /@media\s*\(horizontal-viewport-segments:\s*2\)/);
assert.match(layout, /@media\s*\(vertical-viewport-segments:\s*2\)/);
assert.match(layout, /@media\s*\(horizontal-viewport-segments:\s*3\)/);
assert.match(layout, /@media\s*\(vertical-viewport-segments:\s*3\)/);
assert.match(layout, /env\(viewport-segment-right 0 0\)/);
assert.match(layout, /env\(viewport-segment-bottom 0 0\)/);
assert.match(layout, /env\(viewport-segment-width 2 0\)/);
assert.match(layout, /\.app-rail\s*\{\s*display:\s*none !important/);
assert.match(layout, /"bar bar"\s+"rail main"/);
assert.match(layout, /"bar bar"\s+"main main"/);
assert.match(layout, /\.app\.is-tabletop-split/);
console.log('foldable CSS guard checks passed (dual-fold, tri-fold, and hinge clearance)');

// controls.js: window.ftlControls.init(root) and htmx:after:swap sync dynamically inserted controls.
{
  const docListeners = new Map();
  const makeFader = (value, min = '0', max = '100') => {
    const props = {};
    return {
      value: String(value), min, max,
      matches: (sel) => sel.includes('input.fader'),
      closest: () => null,
      style: { setProperty: (k, v) => { props[k] = v; } },
      _props: props,
    };
  };
  const swappedFader = makeFader(25);
  const fragment = {
    matches: () => false,
    querySelectorAll: (sel) => sel.includes('input.fader') ? [swappedFader] : [],
  };
  const ctx = {
    document: {
      documentElement: { classList: { add() {}, remove() {} } },
      querySelectorAll: () => [],
      addEventListener: (type, fn) => {
        if (!docListeners.has(type)) docListeners.set(type, []);
        docListeners.get(type).push(fn);
      },
    },
    window: {},
    Event: class { constructor(type) { this.type = type; } },
    CustomEvent: class { constructor(type, opts) { this.type = type; this.detail = opts?.detail; } },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/controls.js', import.meta.url), 'utf8'), ctx);
  assert.equal(typeof ctx.window.ftlControls?.init, 'function');
  for (const fn of docListeners.get('htmx:after:swap') || []) fn({ target: fragment });
  assert.equal(swappedFader._props['--value'], '0.2500');
  swappedFader.value = '75';
  ctx.window.ftlControls.init(fragment);
  assert.equal(swappedFader._props['--value'], '0.7500');
  console.log('controls.js HTMX swap and init checks passed');
}
