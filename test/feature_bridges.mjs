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
    window: { addEventListener() {} },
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
    window: { addEventListener() {} },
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

// window.js: 8-way resize handles, z-index focus, touch 1-tap open vs drag, split-handle, touch menubar.
{
  const makeClassList = (initial = []) => {
    const s = new Set(initial);
    return {
      add: (...c) => c.forEach((x) => s.add(x)),
      remove: (...c) => c.forEach((x) => s.delete(x)),
      toggle: (c, f) => (f === undefined ? (s.has(c) ? (s.delete(c), false) : (s.add(c), true)) : (f ? (s.add(c), true) : (s.delete(c), false))),
      contains: (c) => s.has(c),
    };
  };
  const docListeners = new Map();
  const makeEl = (tag, classes = [], attrs = {}) => {
    const lmap = new Map();
    const props = {};
    const el = {
      tagName: tag.toUpperCase(),
      dataset: {},
      style: {
        setProperty: (k, v) => { props[k] = v; },
        getPropertyValue: (k) => props[k] || '',
      },
      _props: props,
      attributes: { ...attrs },
      children: [],
      classList: makeClassList(classes),
      getAttribute: (k) => (k in el.attributes ? el.attributes[k] : null),
      setAttribute: (k, v) => { el.attributes[k] = String(v); },
      removeAttribute: (k) => { delete el.attributes[k]; },
      appendChild: (c) => { c.parentElement = el; el.children.push(c); return c; },
      matches: (sel) => sel.split(',').map((s) => s.trim()).some((s) => {
        if (s === '.desktop-window') return el.classList.contains('desktop-window');
        if (s === '.modal[data-resize]') return el.classList.contains('modal') && 'data-resize' in el.attributes;
        if (s === '.modal.is-resizable') return el.classList.contains('modal') && el.classList.contains('is-resizable');
        if (s === '.desktop-icon') return el.classList.contains('desktop-icon');
        if (s === '.desktop-screen') return el.classList.contains('desktop-screen');
        if (s === '.desktop') return el.classList.contains('desktop');
        if (s === '.has-submenu') return el.classList.contains('has-submenu');
        if (s === '.split-handle') return el.classList.contains('split-handle');
        if (s === '.split') return el.classList.contains('split');
        if (s === '.menubar') return el.classList.contains('menubar');
        return false;
      }),
      closest: (sel) => {
        let cur = el;
        while (cur) {
          if (cur.matches && cur.matches(sel)) return cur;
          cur = cur.parentElement;
        }
        return null;
      },
      addEventListener: (t, fn) => { if (!lmap.has(t)) lmap.set(t, []); lmap.get(t).push(fn); },
      removeEventListener: (t, fn) => { lmap.set(t, (lmap.get(t) || []).filter((f) => f !== fn)); },
      dispatchEvent: (ev) => { for (const fn of [...(lmap.get(ev.type) || [])]) fn(ev); },
      querySelector: () => null,
      querySelectorAll: () => [],
      setPointerCapture: () => {},
      getBoundingClientRect: () => ({ left: 10, top: 20, width: 400, height: 300, right: 410 }),
    };
    return el;
  };

  const deskWin = makeEl('section', ['desktop-window']);
  const modalRes = makeEl('div', ['modal'], { 'data-resize': '' });
  const stage = makeEl('main', ['desktop-screen']);
  const radio = { type: 'radio', checked: false, dispatchEvent() {} };
  const openBox = { checked: false, dispatchEvent() {}, closest: () => null };
  const openLbl = { getAttribute: (k) => k === 'for' ? 'open-win-1' : null };
  const icon1 = makeEl('div', ['desktop-icon']);
  icon1.parentElement = stage;
  icon1.querySelector = (s) => (s.includes('radio') ? radio : s.includes('desktop-icon-open') ? openLbl : null);

  const iconDrag = makeEl('div', ['desktop-icon']);
  iconDrag.parentElement = stage;
  const openBox2 = { checked: false, dispatchEvent() {}, closest: () => null };
  const openLbl2 = { getAttribute: (k) => k === 'for' ? 'open-win-2' : null };
  iconDrag.querySelector = (s) => (s.includes('radio') ? radio : s.includes('desktop-icon-open') ? openLbl2 : null);

  const split = makeEl('div', ['split']);
  const splitHandle = makeEl('div', ['split-handle']);
  splitHandle.parentElement = split;

  const menuLi = makeEl('li', ['has-submenu']);
  const menuBtn = makeEl('button');
  menuBtn.matches = (s) => s.includes(':is(button, a)');
  menuBtn.closest = (s) => (s.includes('.has-submenu > :is(button, a)') ? menuBtn : makeEl('ul', ['menubar']).closest ? menuLi : null);
  menuBtn.parentElement = menuLi;
  const subUl = makeEl('ul');
  menuLi.querySelector = (s) => (s.includes(':scope > ul') ? subUl : s.includes('button') ? menuBtn : null);
  const menubar = makeEl('ul', ['menubar']);
  menuLi.parentElement = menubar;

  const byId = { 'open-win-1': openBox, 'open-win-2': openBox2 };
  const ctx = {
    document: {
      readyState: 'complete',
      documentElement: { clientWidth: 1024, clientHeight: 768, dataset: {} },
      createElement: (tag) => makeEl(tag),
      getElementById: (id) => byId[id] || null,
      querySelectorAll: (sel) => {
        if (sel.includes('.desktop-window, .modal[data-resize]')) return [deskWin, modalRes];
        if (sel.includes('.desktop-window.is-active')) return [deskWin];
        if (sel.includes('is-open')) return menuLi.classList.contains('is-open') ? [menuLi] : [];
        return [];
      },
      addEventListener: (t, fn) => { if (!docListeners.has(t)) docListeners.set(t, []); docListeners.get(t).push(fn); },
    },
    window: { addEventListener() {} },
    Event: class { constructor(type) { this.type = type; } },
    setTimeout,
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/window.js', import.meta.url), 'utf8'), ctx);

  assert.equal(deskWin.children.length, 8);
  assert.equal(modalRes.children.length, 8);
  ctx.window.ftlWindows.init(ctx.document);
  assert.equal(deskWin.children.length, 8);

  // Raise focus z-index monotonically
  ctx.window.ftlWindows.focus(deskWin);
  const z1 = Number(deskWin.style.zIndex);
  ctx.window.ftlWindows.focus(deskWin);
  assert.equal(Number(deskWin.style.zIndex), z1 + 1);
  assert.equal(deskWin.classList.contains('is-active'), true);

  // Touch 1-tap icon opens directly without double-tap; mouse single-click only selects
  const pdown = docListeners.get('pointerdown') || [];
  const pclick = docListeners.get('click') || [];
  const pkey = docListeners.get('keydown') || [];

  for (const fn of pdown) fn({ isPrimary: true, button: 0, pointerType: 'mouse', pointerId: 1, clientX: 20, clientY: 20, target: icon1 });
  icon1.dispatchEvent({ type: 'pointerup', clientX: 20, clientY: 20 });
  assert.equal(openBox.checked, false);

  for (const fn of pdown) fn({ isPrimary: true, button: 0, pointerType: 'touch', pointerId: 2, clientX: 20, clientY: 20, target: icon1 });
  icon1.dispatchEvent({ type: 'pointerup', clientX: 21, clientY: 21, preventDefault() {} });
  assert.equal(openBox.checked, true);

  // Touch drag icon (>=10px) repositions via --icon-x / --icon-y without opening
  for (const fn of pdown) fn({ isPrimary: true, button: 0, pointerType: 'touch', pointerId: 3, clientX: 20, clientY: 20, target: iconDrag });
  iconDrag.dispatchEvent({ type: 'pointermove', clientX: 90, clientY: 70 });
  iconDrag.dispatchEvent({ type: 'pointerup', clientX: 90, clientY: 70, preventDefault() {} });
  assert.equal(iconDrag.getAttribute('data-pos'), '1');
  assert.equal(openBox2.checked, false);

  // Split-handle keyboard ArrowRight updates --split-size
  for (const fn of pkey) fn({ key: 'ArrowRight', target: splitHandle, preventDefault() {} });
  assert.equal(split._props['--split-size'], '53%');

  // Touch menubar toggle + Escape close
  menuBtn.closest = (s) => (s.includes('has-submenu >') ? menuBtn : s.includes('.menubar') ? menubar : null);
  for (const fn of pclick) fn({ target: menuBtn, preventDefault() {} });
  assert.equal(menuLi.classList.contains('is-open'), true);
  assert.equal(menuBtn.getAttribute('aria-expanded'), 'true');
  for (const fn of pkey) fn({ key: 'Escape' });
  assert.equal(menuLi.classList.contains('is-open'), false);
  console.log('window.js touch icon, drag, 8-way resize, stacking, split & menubar checks passed');
}

// theme-loader.js: guarded touch menubar handler works standalone
{
  const docListeners = new Map();
  const s = new Set();
  const menuLi = {
    classList: {
      add: (c) => s.add(c),
      remove: (c) => s.delete(c),
      toggle: (c, f) => (f === undefined ? (s.has(c) ? (s.delete(c), false) : (s.add(c), true)) : (f ? (s.add(c), true) : (s.delete(c), false))),
      contains: (c) => s.has(c),
    },
    matches: (sel) => sel.includes('.has-submenu'),
    querySelector: () => subUl,
    contains: () => false,
  };
  const subUl = { getBoundingClientRect: () => ({ right: 120 }) };
  const attrs = {};
  const trg = {
    tagName: 'BUTTON',
    parentElement: menuLi,
    setAttribute: (k, v) => { attrs[k] = v; },
    getAttribute: (k) => attrs[k] || null,
    closest: (sel) => (sel.includes('has-submenu >') ? trg : null),
  };
  menuLi.querySelector = (q) => (q.includes(':scope > ul') ? subUl : trg);
  const ctx = {
    URLSearchParams: class { get() { return null; } },
    location: { search: '' },
    localStorage: { getItem: () => null, setItem() {} },
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve([]) }),
    matchMedia: () => ({ matches: false }),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    document: {
      documentElement: { dataset: {}, clientWidth: 1024 },
      head: { appendChild() {} },
      createElement: () => ({}),
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: (q) => (q.includes('is-open') && s.has('is-open') ? [menuLi] : []),
      dispatchEvent() {},
      addEventListener: (t, fn) => { if (!docListeners.has(t)) docListeners.set(t, []); docListeners.get(t).push(fn); },
    },
    CustomEvent: class { constructor(type) { this.type = type; } },
    window: { addEventListener() {} },
    setTimeout,
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), ctx);
  assert.equal(ctx.window.__ftlMenubarInit, true);
  for (const fn of docListeners.get('click') || []) fn({ target: trg, preventDefault() {} });
  assert.equal(s.has('is-open'), true);
  assert.equal(attrs['aria-expanded'], 'true');
  for (const fn of docListeners.get('keydown') || []) fn({ key: 'Escape' });
  assert.equal(s.has('is-open'), false);
  console.log('theme-loader.js guarded touch menubar checks passed');
}
