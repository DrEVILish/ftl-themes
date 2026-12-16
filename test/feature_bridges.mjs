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

// controls.js: window.ftlControls.init(root), htmx:after:swap, bipolar keyboard stepping, and .param-reset.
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
  const bipolar = {
    value: '2', min: '-100', max: '100',
    matches: (sel) => sel.includes('is-bipolar'),
    closest: () => null,
    style: { setProperty() {} },
    dispatchEvent(ev) {
      for (const fn of docListeners.get(ev.type) || []) fn({ target: bipolar });
    },
  };
  const strayReset = { closest: (sel) => (sel === '.param-reset' ? strayReset : null) };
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

  // Synthetic/pointer input within 2% of midpoint snaps to 0
  for (const fn of docListeners.get('input') || []) fn({ target: bipolar });
  assert.equal(String(bipolar.value), '0');
  // Keyboard ArrowRight must NOT snap back to 0
  for (const fn of docListeners.get('keydown') || []) fn({ target: bipolar, key: 'ArrowRight' });
  bipolar.value = '1';
  for (const fn of docListeners.get('input') || []) fn({ target: bipolar });
  assert.equal(bipolar.value, '1');
  for (const fn of docListeners.get('keyup') || []) fn({ target: bipolar });
  // Orphan .param-reset click should be harmless
  for (const fn of docListeners.get('click') || []) fn({ target: strayReset });
  console.log('controls.js HTMX swap, init, and bipolar keyboard checks passed');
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

  const startMenu = { hidePopoverCalled: false, hidePopover() { this.hidePopoverCalled = true; } };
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
        if (sel.includes('.start-menu')) return [startMenu];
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

  // Standalone [data-drag] modal focus raises above --z-window (1500), never drops to ~20
  const dragModal = makeEl('div', ['modal'], { 'data-drag': '' });
  ctx.window.ftlWindows.focus(dragModal);
  assert.ok(Number(dragModal.style.zIndex) > 1500, `modal zIndex=${dragModal.style.zIndex}`);

  // NW resize clamped at left=0/top=0 keeps right/bottom edges pinned
  const resizeHandle = makeEl('span', ['window-resize'], { 'data-resize': 'nw' });
  deskWin.appendChild(resizeHandle);
  deskWin.parentElement = stage;
  deskWin.getBoundingClientRect = () => ({ left: 100, top: 80, width: 400, height: 300 });
  stage.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1024, height: 768 });
  resizeHandle.closest = (s) => (s.includes('window-resize') ? resizeHandle : deskWin.closest(s));
  for (const fn of pdown) fn({ isPrimary: true, button: 0, pointerType: 'mouse', pointerId: 9, clientX: 100, clientY: 80, target: resizeHandle });
  resizeHandle.dispatchEvent({ type: 'pointermove', clientX: -100, clientY: -100 });
  resizeHandle.dispatchEvent({ type: 'pointerup' });
  assert.equal(deskWin._props['--x'], '0px');
  assert.equal(deskWin._props['--w'], '500px');
  assert.equal(deskWin._props['--y'], '0px');
  assert.equal(deskWin._props['--h'], '380px');

  // Home mode (<=480px) clamp() preserves desktop coordinates without resetting to (0, 0)
  ctx.matchMedia = () => ({ matches: true });
  deskWin.getBoundingClientRect = () => ({ left: 0, top: 0, width: 380, height: 600 });
  ctx.window.ftlWindows.clamp(deskWin);
  assert.equal(deskWin._props['--w'], '500px');

  // Opening a desktop window via radio change raises/focuses it, clamps it, and dismisses Start menu
  ctx.matchMedia = () => ({ matches: false });
  const deskWin2 = makeEl('section', ['desktop-window']);
  deskWin2.parentElement = stage;
  deskWin2.getBoundingClientRect = () => ({ left: -40, top: 10, width: 420, height: 300 });
  const appRadio2 = { type: 'radio', checked: false, dispatchEvent() {} };
  const openRadio2 = {
    type: 'radio',
    checked: true,
    classList: makeClassList(['window-open']),
    matches: (sel) => sel.includes('window-open'),
    closest: (sel) => (sel.includes('.desktop-window') ? deskWin2 : null),
  };
  deskWin2.querySelector = (sel) => (sel.includes('window-app') ? appRadio2 : sel.includes('window-open') ? openRadio2 : null);
  const prevZ = Number(deskWin.style.zIndex);
  for (const fn of docListeners.get('change') || []) fn({ target: openRadio2 });
  assert.ok(Number(deskWin2.style.zIndex) > prevZ);
  assert.equal(deskWin2.classList.contains('is-active'), true);
  assert.equal(appRadio2.checked, true);
  assert.equal(deskWin2._props['--x'], '0px');
  assert.equal(startMenu.hidePopoverCalled, true);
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

// theme-loader.js: reject unknown or traversal slugs on apply
{
  const docListeners = new Map();
  let lastHref = 'dist/aqua.css';
  const pickerListeners = new Map();
  const pickerEl = {
    value: 'aqua',
    selectedIndex: 0,
    closest: () => null,
    appendChild() {},
    addEventListener: (t, fn) => pickerListeners.set(t, fn),
    set textContent(_) {},
  };
  const linkEl = {
    getAttribute: (k) => (k === 'href' ? lastHref : null),
    set href(v) { lastHref = v; },
    get href() { return lastHref; },
    addEventListener: () => {},
  };
  const ctx = {
    URLSearchParams: class { get() { return null; } },
    location: { search: '' },
    localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = v; } },
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve([{ slug: 'aqua', label: 'Aqua', category: 'os-shell' }]) }),
    matchMedia: () => ({ matches: false }),
    getComputedStyle: () => ({ backgroundColor: '', backgroundImage: 'none', getPropertyValue: () => '' }),
    document: {
      documentElement: { dataset: { theme: 'aqua' }, clientWidth: 1024, setAttribute() {}, removeAttribute() {} },
      head: { appendChild() {} },
      body: { appendChild() {} },
      createElement: () => ({ appendChild() {}, style: {} }),
      getElementById: (id) => (id === 'theme-link' ? linkEl : id === 'theme-picker' ? pickerEl : null),
      querySelector: () => null,
      querySelectorAll: () => [],
      dispatchEvent() {},
      addEventListener: (t, fn) => { if (!docListeners.has(t)) docListeners.set(t, []); docListeners.get(t).push(fn); },
    },
    CustomEvent: class { constructor(type, opts) { this.type = type; this.detail = opts?.detail; } },
    window: { addEventListener() {} },
    setTimeout,
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), ctx);
  await new Promise((r) => setTimeout(r, 10));
  pickerEl.value = '../bad';
  pickerListeners.get('change')();
  assert.equal(ctx.document.documentElement.dataset.theme, 'aqua');
  assert.equal(lastHref, 'dist/aqua.css');
  console.log('theme-loader.js invalid slug rejection passed');
}

// prefs.js: preserves sibling display-prefs from storage and cancels repeated splash timers
{
  const docListeners = new Map();
  const storage = { _m: { 'display-prefs': JSON.stringify({ 'text-size': 'xl' }) },
    getItem(k) { return k in this._m ? this._m[k] : null; },
    setItem(k, v) { this._m[k] = String(v); },
  };
  const sess = { getItem: () => null, setItem() {} };
  const htmlAttrs = {};
  let nextTimerId = 1;
  const activeTimers = new Map();
  const clearedIds = [];
  const prefsEl = { matches: (s) => s === '.prefs' };
  const contrastBox = {
    name: 'contrast', value: 'high', checked: true, defaultChecked: false, dataset: {},
    closest: (s) => (s === '.prefs' ? prefsEl : null),
  };
  const ctx = {
    localStorage: storage,
    sessionStorage: sess,
    matchMedia: () => ({ matches: false }),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    document: {
      documentElement: {
        setAttribute: (k, v) => { htmlAttrs[k] = v; },
        removeAttribute: (k) => { delete htmlAttrs[k]; },
        hasAttribute: (k) => k in htmlAttrs,
      },
      querySelectorAll: (s) => (s.includes('[name]') ? [contrastBox] : []),
      querySelector: () => null,
      addEventListener: (t, fn) => { if (!docListeners.has(t)) docListeners.set(t, []); docListeners.get(t).push(fn); },
      dispatchEvent: (ev) => { for (const fn of docListeners.get(ev.type) || []) fn(ev); },
    },
    addEventListener() {},
    removeEventListener() {},
    CustomEvent: class { constructor(type, opts) { this.type = type; this.detail = opts?.detail; } },
    setTimeout: (fn) => { const id = nextTimerId++; activeTimers.set(id, fn); return id; },
    clearTimeout: (id) => { clearedIds.push(id); activeTimers.delete(id); },
    window: {},
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/prefs.js', import.meta.url), 'utf8'), ctx);
  storage.setItem('display-prefs', JSON.stringify({ 'text-size': 'xl', motion: 'reduced' }));
  for (const fn of docListeners.get('change') || []) fn({ target: contrastBox });
  const saved = JSON.parse(storage.getItem('display-prefs'));
  assert.equal(saved['text-size'], 'xl');
  assert.equal(saved.motion, 'reduced');
  assert.equal(saved.contrast, 'high');
  const splash = { hidden: false, dataset: { intro: '500ms' } };
  ctx.window.playSplash(splash);
  ctx.window.playSplash(splash);
  assert.deepEqual(clearedIds, [1]);
  console.log('prefs.js shared storage and playSplash timer cleanup passed');
}

// tint.js: applies inline token, persists choice, clears when theme lacks tint
{
  let inserted = null;
  let insertedListener = null;
  const props = {};
  const storage = { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = v; }, removeItem(k) { delete this._m[k]; } };
  const picker = { insertAdjacentElement: (_, el) => { inserted = el; } };
  const ctx = {
    localStorage: storage,
    location: { search: '' },
    URLSearchParams: class { get() { return null; } },
    getComputedStyle: () => ({ getPropertyValue: () => '#3f7fb8' }),
    document: {
      documentElement: { style: { setProperty: (k, v) => { props[k] = v; }, removeProperty: (k) => { delete props[k]; } } },
      createElement: () => ({ addEventListener: (t, fn) => { insertedListener = fn; }, style: {} }),
      getElementById: () => null,
    },
    window: {},
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/tint.js', import.meta.url), 'utf8'), ctx);
  ctx.window.themeTint(picker, { slug: 'win7-aero', tint: { token: '--win7-glass', default: '#3f7fb8', label: 'Glass' } }, false);
  assert.equal(inserted.hidden, false);
  inserted.value = '#112233';
  insertedListener();
  assert.equal(props['--win7-glass'], '#112233');
  assert.equal(storage.getItem('example-tint:win7-aero'), '#112233');
  ctx.window.themeTint(picker, { slug: 'aqua' }, false);
  assert.equal(props['--win7-glass'], undefined);
  assert.equal(inserted.hidden, true);
  console.log('tint.js token application and storage checks passed');
}

// schedule.js: inclusive MM-DD end date, exclusive HH:MM end time, #theme-link update
{
  const rules = JSON.stringify([
    { from: '12-01', to: '12-31', theme: 'lego-classic' },
    { from: '19:00', to: '07:00', variant: 'night' },
  ]);
  const linkEl = { href: 'dist/blue-future.css', setAttribute(k, v) { if (k === 'href') this.href = v; }, getAttribute(k) { return k === 'href' ? this.href : null; } };
  const html = { dataset: { theme: 'blue-future', schedule: rules }, hasAttribute: () => false };
  const RealDate = Date;
  const MockDate = class {
    constructor() { return new RealDate('2026-12-31T07:00:00'); }
  };
  const ctx = {
    Date: MockDate,
    setInterval() {},
    document: {
      documentElement: html,
      getElementById: (id) => (id === 'theme-link' ? linkEl : null),
    },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/schedule.js', import.meta.url), 'utf8'), ctx);
  assert.equal(html.dataset.theme, 'lego-classic');
  assert.equal(html.dataset.variant, undefined);
  assert.equal(linkEl.href, 'dist/lego-classic.css');
  console.log('schedule.js date/time bounds and stylesheet swap checks passed');
}

// console.js: PEQ, dynamics curves, linked inputs, and patch history undo
{
  const docListeners = new Map();
  const makeNode = () => ({ attrs: {}, style: { setProperty() {} }, setAttribute(k, v) { this.attrs[k] = v; } });
  const dynLine = makeNode(), dynFill = makeNode(), dynThr = makeNode();
  const peqPath = makeNode(), eqNode = makeNode();
  const thrIn = { type: 'range', value: '-30', dataset: { param: 'threshold' } };
  const ratioIn = { type: 'range', value: '4', dataset: { param: 'ratio' } };
  const dynGroup = {
    dataset: { dyn: 'comp' },
    querySelector: (s) => (s.includes('threshold') ? thrIn : s.includes('ratio') ? ratioIn : null),
    querySelectorAll: (s) => (s === '.dyn-graph-line' ? [dynLine] : s === '.dyn-graph-fill' ? [dynFill] : s === '.dyn-graph-threshold' ? [dynThr] : []),
  };
  const bandG = { type: 'range', value: '6', dataset: { band: '1', param: 'g' } };
  const peqGroup = {
    dataset: { range: '15' },
    querySelector: (s) => (s.includes('eq-graph-curve') ? peqPath : s.includes('eq-node') ? eqNode : null),
    querySelectorAll: () => [bandG],
  };
  const twinA = { value: '50', dataset: { link: 'gain' }, dispatchEvent() {} };
  const twinB = { value: '10', dataset: { link: 'gain' }, dispatchEvent() {} };
  const cb1 = { type: 'checkbox', checked: true, closest: (s) => (s === '[data-history]' ? patchEl : null) };
  const patchEl = { id: 'p1', querySelectorAll: () => [cb1] };
  const undoBtn = { hasAttribute: (a) => a === 'data-undo', dataset: { for: 'p1' }, closest: (s) => (s.includes('data-undo') ? undoBtn : null) };
  const ctx = {
    document: {
      documentElement: { style: { setProperty() {} } },
      getElementById: (id) => (id === 'p1' ? patchEl : null),
      querySelectorAll: (s) => {
        if (s === '[data-peq]') return [peqGroup];
        if (s === '[data-dyn]') return [dynGroup];
        if (s.includes('data-link="gain"')) return [twinA, twinB];
        return [];
      },
      addEventListener: (t, fn) => { if (!docListeners.has(t)) docListeners.set(t, []); docListeners.get(t).push(fn); },
    },
    performance: { now: () => 100 },
    Event: class { constructor(t) { this.type = t; } },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/console.js', import.meta.url), 'utf8'), ctx);
  assert.match(dynLine.attrs.d, /L100\.00 37\.50$/);
  assert.match(peqPath.attrs.d, /^M0\.0 /);
  for (const fn of docListeners.get('input') || []) fn({ target: twinA });
  assert.equal(twinB.value, '50');
  for (const fn of docListeners.get('change') || []) fn({ target: cb1, isTrusted: true });
  assert.equal(cb1.checked, true);
  for (const fn of docListeners.get('click') || []) fn({ target: undoBtn });
  assert.equal(cb1.checked, false);
  console.log('console.js curves, links, and undo checks passed');
}

// carousel.js: next button wraps around cleanly without page jump
{
  const docListeners = new Map();
  let scrolledLeft = null;
  const s0 = { id: 's0', getBoundingClientRect: () => ({ left: -300 }) };
  const s1 = { id: 's1', getBoundingClientRect: () => ({ left: 0 }) };
  const carouselEl = {
    scrollLeft: 300, clientWidth: 300, children: [s0, s1],
    matches: (s) => s === '.carousel',
    getBoundingClientRect: () => ({ left: 0 }),
    scrollTo: ({ left }) => { scrolledLeft = left; },
    addEventListener() {},
  };
  const nextA = {
    hash: '#s0',
    matches: (s) => s === '.carousel-next',
    closest: (s) => (s.includes('a[href') ? nextA : s === '.carousel-nav' ? navEl : null),
  };
  const navEl = { previousElementSibling: carouselEl, querySelectorAll: () => [] };
  const ctx = {
    document: {
      querySelectorAll: (s) => (s === '.carousel-nav' ? [navEl] : []),
      getElementById: (id) => (id === 's0' ? s0 : null),
      addEventListener: (t, fn) => { if (!docListeners.has(t)) docListeners.set(t, []); docListeners.get(t).push(fn); },
    },
    setTimeout, clearTimeout,
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/carousel.js', import.meta.url), 'utf8'), ctx);
  let prevented = false;
  for (const fn of docListeners.get('click') || []) fn({ target: nextA, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(scrolledLeft, 0);
  console.log('carousel.js wrap navigation checks passed');
}

// eggs.js: opt-in Konami alert toggle and letter egg
{
  const listeners = new Map();
  const attrs = new Set(['data-easter-eggs']);
  const taAttrs = new Set();
  const ta = {
    value: 'Dear Diary,',
    matches: (s) => s === 'textarea',
    toggleAttribute: (k, f) => (f ? taAttrs.add(k) : taAttrs.delete(k)),
  };
  const ctx = {
    document: {
      documentElement: {
        dataset: {},
        hasAttribute: (k) => attrs.has(k),
        setAttribute: (k) => attrs.add(k),
        removeAttribute: (k) => attrs.delete(k),
      },
    },
    addEventListener: (t, fn) => { if (!listeners.has(t)) listeners.set(t, []); listeners.get(t).push(fn); },
    setTimeout: () => 1, clearTimeout() {},
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/eggs.js', import.meta.url), 'utf8'), ctx);
  for (const key of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) {
    for (const fn of listeners.get('keydown') || []) fn({ key });
  }
  assert.equal(ctx.document.documentElement.dataset.alert, 'red');
  for (const fn of listeners.get('input') || []) fn({ target: ta });
  assert.equal(taAttrs.has('data-egg-letter'), true);
  console.log('eggs.js Konami and letter checks passed');
}

// pwa.js, desktop-apps.js, context-menu.js: safe in stripped vm sandboxes + native preservation
{
  const pwaCtx = {
    document: { readyState: 'loading', documentElement: { dataset: {}, style: { setProperty() {}, removeProperty() {} } }, addEventListener() {}, querySelectorAll: () => [], dispatchEvent() {} },
    navigator: { onLine: true },
    matchMedia: () => ({ matches: false }),
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    window: { addEventListener() {}, location: { protocol: 'file:' } },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/pwa.js', import.meta.url), 'utf8'), pwaCtx);
  assert.equal(typeof pwaCtx.window.osPwa.getState, 'function');
  assert.equal(pwaCtx.window.osPwa.getState().online, true);

  const deskCtx = {
    document: { querySelector: () => null, addEventListener() {} },
    window: { addEventListener() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), deskCtx);
  // Early return without .desktop-screen stage leaves window clean or defines registry safely
  const stageCtx = {
    document: {
      documentElement: { dataset: { theme: 'windows95' } },
      querySelector: (sel) => (sel === '.desktop-screen' || sel === '.taskbar-tasks' ? { querySelector: () => null, querySelectorAll: () => [], style: {}, dataset: {} } : null),
      getElementById: () => null,
      addEventListener() {},
      querySelectorAll: () => [],
    },
    window: { addEventListener() {} },
    MutationObserver: class { observe() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), stageCtx);
  assert.equal(stageCtx.window.osDesktopApps.APPS.length, 48);

  const cmDocListeners = new Map();
  let menuShown = false;
  const fakeMenu = {
    style: {},
    showPopover() { menuShown = true; },
    hidePopover() { menuShown = false; },
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 180, height: 120 }),
    addEventListener() {},
    setAttribute() {},
    appendChild() {},
  };
  const cmCtx = {
    document: {
      readyState: 'complete',
      documentElement: { clientWidth: 1280, clientHeight: 800, dataset: { theme: 'win7-aero' } },
      body: { appendChild() {} },
      getElementById: (id) => (id === 'os-ctx-menu' ? fakeMenu : null),
      createElement: () => ({ setAttribute() {}, appendChild() {}, addEventListener() {} }),
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!cmDocListeners.has(t)) cmDocListeners.set(t, []); cmDocListeners.get(t).push(fn); },
    },
    window: {
      innerWidth: 1280,
      innerHeight: 800,
      location: { href: 'http://localhost/components.html' },
      getSelection: () => ({ toString: () => '' }),
    },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/context-menu.js', import.meta.url), 'utf8'), cmCtx);
  assert.equal(typeof cmCtx.window.osContextMenu.close, 'function');
  let preventedInput = false;
  for (const fn of cmDocListeners.get('contextmenu') || []) {
    fn({ type: 'contextmenu', target: { closest: (s) => (s.includes('textarea') ? {} : null) }, preventDefault() { preventedInput = true; }, stopPropagation() {} });
  }
  assert.equal(preventedInput, false);
  assert.equal(menuShown, false);
  let preventedPage = false;
  for (const fn of cmDocListeners.get('contextmenu') || []) {
    fn({ type: 'contextmenu', clientX: 200, clientY: 180, target: { closest: () => null }, preventDefault() { preventedPage = true; }, stopPropagation() {} });
  }
  assert.equal(preventedPage, true);
  assert.equal(menuShown, true);
  console.log('pwa.js, desktop-apps.js, and context-menu.js bridge checks passed');
}
