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

// theme-loader.js: pages without window.js get it loaded for touch submenus; pages with it do not
for (const hasWindowJs of [false, true]) {
  const added = [];
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), {
    URLSearchParams,
    location: { search: '' },
    localStorage: { getItem: () => null, setItem() {} },
    fetch: () => new Promise(() => {}),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    document: {
      readyState: 'complete',
      documentElement: { dataset: {} },
      head: { appendChild: (el) => added.push(el.src) },
      createElement: () => ({ setAttribute() {} }),
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener() {},
    },
    window: { addEventListener() {}, ...(hasWindowJs ? { ftlWindows: {} } : {}) },
  });
  assert.equal(added.includes('assets/js/window.js'), !hasWindowJs);
}
console.log('theme-loader.js loads window.js submenus once passed');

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
  const cbEvents = [];
  const cb1 = { type: 'checkbox', checked: true, dispatchEvent(ev) { cbEvents.push(ev.type); }, closest: (s) => (s === '[data-history]' ? patchEl : null) };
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
  assert.ok(cbEvents.includes('change'));
  // Synthetic change (isTrusted: false) must not record another undo entry
  for (const fn of docListeners.get('change') || []) fn({ target: cb1, isTrusted: false });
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
  assert.equal(stageCtx.window.osDesktopApps.APPS.length, 50);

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

// desktop-apps.js: Start Menu submenu buttons, hash-safe URLs, XSS-free labels, strict origin
{
  const makeNode = (tag) => {
    const ls = new Map();
    const el = {
      tagName: String(tag).toUpperCase(),
      dataset: {},
      style: {},
      attributes: {},
      children: [],
      html: '',
      _text: '',
      _checked: false,
      set innerHTML(v) { this.html = String(v); },
      get innerHTML() { return this.html; },
      set textContent(v) { this._text = String(v); },
      get textContent() { return this._text || this.children.map((c) => c.textContent).join(''); },
      setAttribute(k, v) { this.attributes[k] = String(v); },
      getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; },
      hasAttribute(k) { return k in this.attributes; },
      removeAttribute(k) { delete this.attributes[k]; },
      appendChild(c) { c.parentElement = el; this.children.push(c); return c; },
      append(...cs) { cs.forEach((c) => this.appendChild(c)); },
      remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter((x) => x !== el); },
      addEventListener(t, fn) { if (!ls.has(t)) ls.set(t, []); ls.get(t).push(fn); },
      dispatchEvent(ev) { for (const fn of ls.get(ev.type) || []) fn(ev); },
      closest: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      getBoundingClientRect: () => ({ width: 1024, height: 640 }),
    };
    return el;
  };
  const winListeners = new Map();
  const docListeners = new Map();
  const appendedWins = [];
  const taskbarItems = [];
  const stageEl = makeNode('main');
  stageEl.appendChild = (c) => { c.parentElement = stageEl; stageEl.children.push(c); appendedWins.push(c); return c; };
  stageEl.querySelector = (sel) => {
    const mKey = sel.match(/data-win-key="([^"]+)"/);
    if (mKey) return appendedWins.find((w) => w.dataset.winKey === mKey[1]) || null;
    const mHref = sel.match(/data-app-href="([^"]+)"/);
    if (mHref) return appendedWins.find((w) => w.dataset.appHref === mHref[1]) || null;
    return null;
  };
  stageEl.querySelectorAll = () => appendedWins;
  const taskbarEl = makeNode('ul');
  taskbarEl.appendChild = (c) => { taskbarEl.children.push(c); taskbarItems.push(c); return c; };

  const startMenuEl = makeNode('div');
  const openCalcRadio = { checked: false, dispatchEvent() {}, closest: () => null };
  const parentMenuBtn = makeNode('button');
  parentMenuBtn.setAttribute('aria-haspopup', 'menu');
  const leafCalcBtn = makeNode('button');
  leafCalcBtn.textContent = 'Calculator';
  leafCalcBtn.dataset.openTarget = 'open-calc';
  const leafPaintBtn = makeNode('button');
  leafPaintBtn.textContent = 'Paint';
  leafPaintBtn.dataset.appLaunch = 'components-surfaces.html';
  const leafFreecellBtn = makeNode('button');
  leafFreecellBtn.textContent = 'FreeCell';
  leafFreecellBtn.dataset.appLaunch = 'hud.html';

  let focusedWin = null;
  const dCtx = {
    URLSearchParams,
    CSS: { escape: (s) => String(s).replace(/["\\]/g, '\\$&') },
    Event: class { constructor(t) { this.type = t; } },
    document: {
      documentElement: { dataset: { theme: 'windows95' } },
      createElement: (t) => makeNode(t),
      createElementNS: (_, t) => makeNode(t),
      querySelector: (s) => (s === '.desktop-screen' ? stageEl : s === '.taskbar-tasks' ? taskbarEl : null),
      querySelectorAll: () => [],
      getElementById: (id) => (id === 'start-menu' ? startMenuEl : id === 'open-calc' ? openCalcRadio : null),
      addEventListener: (t, fn) => { if (!docListeners.has(t)) docListeners.set(t, []); docListeners.get(t).push(fn); },
    },
    window: {
      location: { origin: 'https://example.com' },
      addEventListener: (t, fn) => { if (!winListeners.has(t)) winListeners.set(t, []); winListeners.get(t).push(fn); },
      ftlWindows: { focus: (w) => { focusedWin = w; }, init() {}, clamp() {} },
    },
    MutationObserver: class { observe() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), dCtx);

  // Start menu clicks inside .has-submenu ancestors
  for (const fn of startMenuEl.children.length ? [] : []) fn();
  startMenuEl.dispatchEvent({ type: 'click', target: { closest: () => parentMenuBtn } });
  assert.equal(openCalcRadio.checked, false);
  startMenuEl.dispatchEvent({ type: 'click', target: { closest: () => leafCalcBtn } });
  assert.equal(openCalcRadio.checked, true);
  startMenuEl.dispatchEvent({ type: 'click', target: { closest: () => leafPaintBtn } });
  assert.equal(appendedWins.some((w) => w.dataset.appHref === 'components-surfaces.html'), true);
  startMenuEl.dispatchEvent({ type: 'click', target: { closest: () => leafFreecellBtn } });
  assert.equal(appendedWins.some((w) => w.dataset.appHref === 'hud.html'), true);

  // Hash & query preservation + no duplicate theme= + XSS-free restore span
  const winComp = dCtx.window.osDesktopApps.open('components.html?foo=1&theme=old#buttons');
  const findTag = (node, tag) => {
    if (!node) return null;
    if (node.tagName === tag) return node;
    for (const c of node.children || []) { const hit = findTag(c, tag); if (hit) return hit; }
    return null;
  };
  const frameEl = findTag(winComp, 'IFRAME');
  assert.match(frameEl.src, /^components\.html\?foo=1&theme=windows95&embed=1&win=dyn-components-\d+#buttons$/);
  const evilWin = dCtx.window.osDesktopApps.open('x<img src=x>.html');
  assert.ok(evilWin);
  const evilTask = taskbarItems.at(-1);
  const restoreLbl = evilTask.children.find((c) => c.className === 'taskbar-restore');
  assert.equal(restoreLbl.html, '');
  assert.equal(restoreLbl.children[0].textContent.includes('<img src=x>'), true);

  // Strict origin check on os:focus
  focusedWin = null;
  for (const fn of winListeners.get('message') || []) {
    fn({ origin: 'null', data: { type: 'os:focus', win: winComp.dataset.winKey } });
  }
  assert.equal(focusedWin, null);
  for (const fn of winListeners.get('message') || []) {
    fn({ origin: 'https://example.com', data: { type: 'os:focus', win: winComp.dataset.winKey } });
  }
  assert.equal(focusedWin, winComp);
  console.log('desktop-apps.js Start Menu submenus, URL/XSS safety, and origin checks passed');
}

// context-menu.js: proportional 70% fader reset, .ps-mute over 48V, active bank channel name
{
  const cmListeners = new Map();
  const renderedItems = [];
  const faderSM = { value: '200', min: '0', max: '1000', step: '1', dispatchEvent() {} };
  const stripSM = {
    querySelector: (s) => (s.includes('fader') ? faderSM : s.includes('scribble-name') ? { textContent: 'Kick' } : null),
    querySelectorAll: () => [],
  };
  const phantomCb = { checked: true, getAttribute: () => 'Mic1 phantom power', closest: () => ({ textContent: '48V' }), dispatchEvent() {} };
  const psMuteCb = { checked: false, getAttribute: () => 'Mic1 mute', closest: () => ({ textContent: 'MUTE' }), dispatchEvent() {} };
  const faderPS = { value: '50', min: '0', max: '100', step: '1', dispatchEvent() {} };
  const stripPS = {
    querySelector: (s) => {
      if (s.includes('scribble-name [data-bank="1"]')) return { innerText: 'Kick' };
      if (s.includes('.ps-mute')) return psMuteCb;
      if (s.includes('fader')) return faderPS;
      return null;
    },
    querySelectorAll: () => [phantomCb, psMuteCb],
  };
  let curMenuItems = [];
  const makeMenuBtn = () => ({
    setAttribute() {},
    addEventListener(t, fn) { if (t === 'click') this._click = fn; },
    set textContent(v) { this._lbl = v; curMenuItems.push(this); },
    get textContent() { return this._lbl; },
  });
  const fakeMenuEl = {
    style: {},
    set textContent(_) { curMenuItems = []; },
    showPopover() { renderedItems.push(curMenuItems); },
    hidePopover() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 180, height: 120 }),
    addEventListener() {},
    setAttribute() {},
    appendChild(li) { return li; },
  };
  const cCtx = {
    Event: class { constructor(t) { this.type = t; } },
    document: {
      documentElement: { clientWidth: 1280, clientHeight: 800, dataset: { theme: 'proseries' } },
      body: { appendChild() {} },
      getElementById: (id) => (id === 'os-ctx-menu' ? fakeMenuEl : null),
      createElement: (tag) => (tag === 'button' ? makeMenuBtn() : { setAttribute() {}, appendChild() {} }),
      querySelector: (s) => (s.includes('ps-bank') ? { value: 'b1' } : null),
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!cmListeners.has(t)) cmListeners.set(t, []); cmListeners.get(t).push(fn); },
    },
    window: { innerWidth: 1280, innerHeight: 800, location: { href: 'https://example.com/proseries.html' }, getSelection: () => ({ toString: () => '' }) },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/context-menu.js', import.meta.url), 'utf8'), cCtx);

  for (const fn of cmListeners.get('contextmenu') || []) {
    fn({ type: 'contextmenu', clientX: 100, clientY: 100, target: { closest: (s) => (s.includes('.strip') ? stripSM : null) }, preventDefault() {}, stopPropagation() {} });
  }
  const resetBtnSM = renderedItems.at(-1).find((b) => b._lbl === 'Reset Fader (70%)');
  resetBtnSM._click();
  assert.equal(faderSM.value, '700');

  for (const fn of cmListeners.get('contextmenu') || []) {
    fn({ type: 'contextmenu', clientX: 100, clientY: 100, target: { closest: (s) => (s.includes('.strip') ? stripPS : null) }, preventDefault() {}, stopPropagation() {} });
  }
  assert.equal(renderedItems.at(-1)[0]._lbl, 'Channel: Kick');
  renderedItems.at(-1).find((b) => b._lbl === 'Toggle Mute')._click();
  assert.equal(phantomCb.checked, true);
  assert.equal(psMuteCb.checked, true);
  renderedItems.at(-1).find((b) => b._lbl === 'Reset Fader (70%)')._click();
  assert.equal(faderPS.value, '70');
  console.log('context-menu.js 70% fader scaling and ProSeries mute/bank checks passed');
}

// tint.js + theme-loader.js: __themeTintApplied sync, os:sync security, data-helpers-only, ftl:themes-loaded
{
  let inputFn = null;
  const props = {};
  const picker = { insertAdjacentElement() {} };
  const tCtx = {
    localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = v; }, removeItem(k) { delete this._m[k]; } },
    location: { search: '' },
    URLSearchParams: class { get() { return null; } },
    getComputedStyle: () => ({ getPropertyValue: () => '#3f7fb8' }),
    document: {
      documentElement: { style: { setProperty: (k, v) => { props[k] = v; }, removeProperty: (k) => { delete props[k]; } } },
      createElement: () => ({ addEventListener: (_, fn) => { inputFn = fn; }, style: {} }),
      getElementById: () => null,
    },
    window: {},
  };
  let trackedInput = null;
  const tCtx2 = {
    ...tCtx,
    document: {
      ...tCtx.document,
      createElement: () => { trackedInput = { addEventListener: (_, fn) => { inputFn = fn; }, style: {} }; return trackedInput; },
    },
    window: {},
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/tint.js', import.meta.url), 'utf8'), tCtx2);
  tCtx2.window.themeTint(picker, { slug: 'win7-aero', tint: { token: '--win7-glass', default: '#3f7fb8' } }, false);
  trackedInput.value = '#aabbcc';
  inputFn();
  assert.equal(tCtx2.window.__themeTintApplied?.token, '--win7-glass');
  assert.equal(tCtx2.window.__themeTintApplied?.value, '#aabbcc');
  tCtx2.window.themeTint(picker, { slug: 'aqua' }, false);
  assert.equal(tCtx2.window.__themeTintApplied, null);

  // theme-loader.js data-helpers-only skips fetch
  let fetchCalled = false;
  const hCtx = {
    URLSearchParams: class { get() { return null; } },
    location: { search: '', origin: 'https://example.com' },
    fetch: () => { fetchCalled = true; return Promise.resolve({ ok: true, json: () => Promise.resolve([]) }); },
    document: {
      currentScript: { hasAttribute: (a) => a === 'data-helpers-only' },
      documentElement: { dataset: {} },
      getElementById: () => null,
    },
    window: {},
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), hCtx);
  assert.equal(fetchCalled, false);
  assert.equal(typeof hCtx.window.__ftlThemeHelpers.populateSelect, 'function');

  // theme-loader.js os:sync rejects origin "null" & invalid tint tokens, broadcasts to exact origin, emits ftl:themes-loaded
  const winListeners = new Map();
  const docDispatched = [];
  const posted = [];
  const inlineStyles = {};
  const frameMock = { contentWindow: { postMessage: (m, target) => posted.push({ m, target }) } };
  const pkEl = { value: 'aqua', selectedIndex: 0, textContent: '', closest: () => null, appendChild() {}, addEventListener() {} };
  const lCtx = {
    URLSearchParams: class { get() { return null; } },
    location: { search: '', origin: 'https://example.com' },
    localStorage: { getItem: () => null, setItem() {} },
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve([{ slug: 'aqua', label: 'Aqua', category: 'os-shell' }]) }),
    matchMedia: () => ({ matches: false }),
    getComputedStyle: () => ({ backgroundColor: '#112233', backgroundImage: 'none', getPropertyValue: () => '' }),
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    setTimeout,
    document: {
      documentElement: {
        dataset: { theme: 'aqua' },
        style: { setProperty: (k, v) => { inlineStyles[k] = v; }, removeProperty: (k) => { delete inlineStyles[k]; } },
        setAttribute() {},
        removeAttribute() {},
      },
      head: { appendChild() {} },
      body: { appendChild() {} },
      createElement: () => ({ appendChild() {}, style: {} }),
      getElementById: (id) => (id === 'theme-picker' ? pkEl : null),
      querySelector: () => null,
      querySelectorAll: (s) => (s.includes('app-window-frame') ? [frameMock] : []),
      addEventListener() {},
      dispatchEvent: (ev) => docDispatched.push(ev.type),
    },
    window: { addEventListener: (t, fn) => { if (!winListeners.has(t)) winListeners.set(t, []); winListeners.get(t).push(fn); } },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), lCtx);
  await new Promise((r) => setTimeout(r, 15));
  assert.equal(docDispatched.includes('ftl:themes-loaded'), true);
  for (const fn of winListeners.get('message') || []) {
    fn({ origin: 'null', data: { type: 'os:sync', tint: { token: '--win7-glass', value: '#ff0000' } } });
    fn({ origin: 'https://example.com', data: { type: 'os:sync', tint: { token: 'display', value: 'none' } } });
    fn({ origin: 'https://example.com', data: { type: 'os:sync', tint: { token: '--win7-glass', value: 'url(evil)' } } });
  }
  assert.deepEqual(inlineStyles, {});
  for (const fn of winListeners.get('message') || []) {
    fn({ origin: 'https://example.com', data: { type: 'os:sync', tint: { token: '--win7-glass', value: '#112233' } } });
  }
  assert.equal(inlineStyles['--win7-glass'], '#112233');
  lCtx.window.__osThemeSync();
  assert.equal(posted.at(-1).target, 'https://example.com');
  console.log('tint.js and theme-loader.js security, sync, and helper checks passed');
}

// Run both PWA bridges. Only the host observes the overlay, and CSS owns its size.
{
  const source = fs.readFileSync(new URL('../assets/js/pwa.js', import.meta.url), 'utf8');
  const overlay = new EventTarget();
  const frame = (parent, controls) => {
    const document = Object.assign(new EventTarget(), {
      readyState: 'complete', documentElement: { dataset: {} }, querySelectorAll: () => [],
    });
    const window = { parent, document, matchMedia: () => ({ matches: !!controls?.visible }) };
    vm.runInNewContext(source, { document, window, navigator: { windowControlsOverlay: controls }, CustomEvent });
    return window;
  };
  const host = frame(null, overlay);
  const child = frame(host);
  const states = [];
  child.document.addEventListener('pwa:state', e => states.push(e.detail.wco));
  for (const visible of [true, false]) {
    overlay.visible = visible;
    overlay.dispatchEvent(new Event('geometrychange'));
    assert.equal(child.document.documentElement.dataset.pwaStandalone, visible ? '1' : undefined);
    assert.equal(child.osPwa.getState().wco, visible);
  }
  assert.deepEqual(states, [true, false]);
}

// pwa.js: iframe detaches parent listener on pagehide
{
  const parentListeners = new Set();
  const winListeners = new Map();
  const pCtx = {
    navigator: { onLine: true },
    matchMedia: () => ({ matches: false }),
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    document: { readyState: 'complete', documentElement: { dataset: {}, style: {} }, querySelectorAll: () => [], dispatchEvent() {}, addEventListener() {} },
    window: {
      location: { protocol: 'https:' },
      addEventListener: (t, fn) => { if (!winListeners.has(t)) winListeners.set(t, []); winListeners.get(t).push(fn); },
      parent: {
        osPwa: { getState: () => ({ canInstall: false, installed: false, standalone: false, online: true, sw: 'active', wco: false }) },
        document: {
          addEventListener: (_, fn) => parentListeners.add(fn),
          removeEventListener: (_, fn) => parentListeners.delete(fn),
        },
      },
    },
  };
  pCtx.window.parent.window = pCtx.window.parent;
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/pwa.js', import.meta.url), 'utf8'), pCtx);
  assert.equal(parentListeners.size, 1);
  const cleared = [];
  pCtx.caches = { keys: async () => ['some-other-app-v1', 'os-shell-cache-v9'], delete: async (k) => { cleared.push(k); return true; } };
  assert.equal(await pCtx.window.osPwa.clearCaches(), 1);
  assert.deepEqual(cleared, ['os-shell-cache-v9']);
  for (const fn of winListeners.get('pagehide') || []) fn();
  assert.equal(parentListeners.size, 0);
  console.log('pwa.js iframe pagehide cleanup passed');
}

// window.js: resize handle pointerdown + pointerup without pointermove keeps modal position
{
  const docListeners = new Map();
  const makeCls = (init = []) => {
    const s = new Set(init);
    return { add: (...a) => a.forEach((x) => s.add(x)), remove: (...a) => a.forEach((x) => s.delete(x)), toggle: (c, f) => (f ? s.add(c) : s.delete(c)), contains: (c) => s.has(c) };
  };
  const modal = {
    tagName: 'DIV',
    dataset: {},
    style: {},
    offsetWidth: 320,
    offsetHeight: 220,
    classList: makeCls(['modal']),
    attributes: { 'data-resize': '' },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k] ?? null; },
    matches: (s) => s.split(',').some((p) => p.trim() === '[data-drag]' || p.trim() === '.modal[data-resize]'),
    closest: (s) => (s.includes('[data-drag]') ? modal : null),
    getBoundingClientRect: () => (modal.style.left === '0px' && modal.style.top === '0px' ? { left: 0, top: 0, width: 320, height: 220 } : { left: 120, top: 90, width: 320, height: 220 }),
    appendChild() {},
    querySelectorAll: () => [],
  };
  const hLs = new Map();
  const handle = {
    classList: makeCls(['window-resize']),
    getAttribute: (k) => (k === 'data-resize' ? 'se' : null),
    closest: (s) => (s.includes('window-resize') ? handle : s.includes('[data-drag]') ? modal : null),
    addEventListener: (t, fn) => { if (!hLs.has(t)) hLs.set(t, []); hLs.get(t).push(fn); },
    removeEventListener: () => {},
    setPointerCapture: () => {},
  };
  const wCtx = {
    document: {
      readyState: 'complete',
      documentElement: { clientWidth: 1024, clientHeight: 768, dataset: {} },
      createElement: () => ({ className: '', setAttribute() {}, addEventListener() {} }),
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!docListeners.has(t)) docListeners.set(t, []); docListeners.get(t).push(fn); },
    },
    window: { addEventListener() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/window.js', import.meta.url), 'utf8'), wCtx);
  for (const fn of docListeners.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerId: 1, clientX: 440, clientY: 310, target: handle });
  for (const fn of hLs.get('pointerup') || []) fn();
  assert.equal(modal.style.left, '120px');
  assert.equal(modal.style.top, '90px');
  console.log('window.js non-drag resize tap position preservation passed');
}

// controls.js: a finger on a waveform marker drags the playhead on every phone; on a
// slider's track it does so only on iPhone, where the engine doesn't.
for (const iphone of [false, true]) {
  const doc = new Map(), sent = [];
  const on = (map) => (type, fn) => map.set(type, [...(map.get(type) || []), fn]);
  const target = (extra) => { const own = new Map(); return { own, addEventListener: on(own), removeEventListener() {}, setPointerCapture() {}, releasePointerCapture() {}, hasPointerCapture: () => false, ...extra }; };
  const input = target({
    value: '10', min: '0', max: '100', matches: (s) => s === 'input[type=range]', closest: () => null,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 40 }), dispatchEvent(e) { sent.push(`${e.type} ${input.value}`); },
  });
  const marker = target({ closest: (s) => (s.includes('.waveform-marker') && !s.includes('[data-time]') ? marker : null), parentElement: { querySelector: () => input }, matches: () => false });
  const ctx = {
    CSS: { supports: () => iphone }, getComputedStyle: () => ({ writingMode: 'horizontal-tb', direction: 'ltr' }),
    document: { documentElement: { classList: { add() {}, remove() {} } }, querySelectorAll: () => [], addEventListener: on(doc), removeEventListener() {} },
    window: { addEventListener: on(doc), removeEventListener() {} },
    Event: class { constructor(type) { this.type = type; } }, CustomEvent: class { constructor(type) { this.type = type; } },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/controls.js', import.meta.url), 'utf8'), ctx);
  const send = (el, type, x) => { const ev = { type, target: el, pointerId: 7, pointerType: 'touch', button: 0, clientX: x, clientY: 20, preventDefault() {} }; for (const fn of [...(el.own.get(type) || []), ...(doc.get(type) || [])]) fn(ev); };
  const drag = (el, xs) => { sent.length = 0; send(el, 'pointerdown', xs[0]); for (const x of xs.slice(1)) send(el, 'pointermove', x); send(el, 'pointerup', xs.at(-1)); return sent.join(', '); };
  assert.equal(drag(marker, [20, 22]), '', 'a tap on a marker is left to its click');
  assert.equal(drag(marker, [20, 100]), 'input 50, change 50');
  assert.equal(drag(input, [100, 160]), iphone ? 'input 80, change 80' : '', 'other engines move the slider themselves');
  assert.equal(drag(input, [40]), iphone ? 'input 20, change 20' : '', 'a tap on the track');
}
console.log('controls.js touch slider and waveform marker checks passed');

// controls.js zero-length ruler + console.js escaped selector guards
{
  const rulerEl = { clientWidth: 400, innerHTML: 'stale' };
  const wf = {
    id: 'wf0',
    dataset: {},
    style: { getPropertyValue: () => '', setProperty() {} },
    matches: (s) => s.includes('.waveform'),
    querySelector: () => ({ min: '10', max: '10', value: '10', closest: () => wf, matches: () => false, style: { setProperty() {} } }),
    querySelectorAll: () => [],
  };
  const cCtx = {
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    document: {
      documentElement: { classList: { add() {}, remove() {} } },
      querySelectorAll: (s) => (s === '.waveform[id]' ? [wf] : s.includes('waveform-ruler') ? [rulerEl] : []),
      addEventListener() {},
    },
    window: { addEventListener() {} },
    Event: class { constructor(t) { this.type = t; } },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/controls.js', import.meta.url), 'utf8'), cCtx);
  assert.equal(rulerEl.innerHTML, '');

  const docLs = new Map();
  let seenLinkQuery = '';
  const strangeTwin = { value: '42', dataset: { link: 'bus["A"]' }, closest: () => null };
  const conCtx = {
    CSS: { escape: (s) => String(s).replace(/["\\\]\[]/g, '\\$&') },
    document: {
      documentElement: { style: { setProperty() {} } },
      querySelectorAll: (s) => { if (s.includes('data-link')) seenLinkQuery = s; return []; },
      addEventListener: (t, fn) => { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push(fn); },
    },
    Event: class { constructor(t) { this.type = t; } },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/console.js', import.meta.url), 'utf8'), conCtx);
  for (const fn of docLs.get('input') || []) fn({ target: strangeTwin });
  assert.equal(seenLinkQuery, '[data-link="bus\\[\\"A\\"\\]"]');
  console.log('controls.js zero-length ruler and console.js CSS.escape guards passed');
}

// sw.js: strips query params into one pathname cache key and keeps worker alive with waitUntil
{
  const listeners = new Map();
  const putKeys = [];
  const waitPromises = [];
  const fakeCache = {
    put: async (k) => { putKeys.push(k); },
    add: async () => {},
  };
  const sCtx = {
    URL,
    Request: class { constructor(u) { this.url = u; } },
    self: {
      location: { origin: 'https://example.com' },
      addEventListener: (t, fn) => listeners.set(t, fn),
      skipWaiting() {},
      clients: { claim() {} },
    },
    caches: {
      open: async () => fakeCache,
      match: async () => null,
      keys: async () => [],
    },
    fetch: async () => ({ ok: true, type: 'basic', clone() { return this; } }),
  };
  vm.runInNewContext(fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), sCtx);
  const onFetch = listeners.get('fetch');
  let respP;
  onFetch({
    request: { method: 'GET', mode: 'navigate', url: 'https://example.com/proseries.html?embed=1&win=dyn-proseries-1' },
    respondWith: (p) => { respP = p; },
    waitUntil: (p) => waitPromises.push(p),
  });
  await respP;
  await Promise.all(waitPromises);
  assert.deepEqual(putKeys, ['https://example.com/proseries.html']);

  waitPromises.length = 0;
  onFetch({
    request: { method: 'GET', mode: 'cors', url: 'https://example.com/dist/aqua.css?v=1' },
    respondWith: (p) => { respP = p; },
    waitUntil: (p) => waitPromises.push(p),
  });
  await respP;
  assert.equal(waitPromises.length, 1);
  await Promise.all(waitPromises);
  assert.deepEqual(putKeys, ['https://example.com/proseries.html', 'https://example.com/dist/aqua.css']);

  // The origin's cache store is shared: drop only our own old versions
  const deleted = [];
  sCtx.caches.keys = async () => ['some-other-app-v1', 'os-shell-cache-v1'];
  sCtx.caches.delete = async (k) => { deleted.push(k); return true; };
  let activated;
  listeners.get('activate')({ waitUntil: (p) => { activated = p; } });
  await activated;
  assert.deepEqual(deleted, ['os-shell-cache-v1']);

  // ...and never answer from another project's cache
  const asked = [];
  sCtx.caches.match = async (k, opts) => { asked.push(opts?.cacheName); return null; };
  sCtx.fetch = async () => { throw new Error('offline'); };
  for (const [mode, url] of [['navigate', '/x.html'], ['cors', '/assets/a.png']]) {
    onFetch({
      request: { method: 'GET', mode, url: `https://example.com${url}` },
      respondWith: (p) => { respP = p; },
      waitUntil() {},
    });
    await Promise.resolve(respP).catch(() => {});
  }
  assert.ok(asked.length >= 3 && asked.every((n) => /^os-shell-cache-v\d+$/.test(n)), `cache lookups: ${asked}`);
  console.log('sw.js pathname cache deduplication, waitUntil, and foreign cache checks passed');
}

// Round 2 regressions: window.js already-checked label/snap/clamp/home drag, context-menu.js cleanup/Pan,
// controls.js wrapper .knob.is-bipolar, console.js numeric band sort, and pwa.js installed disable state.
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
  const docLs = new Map();
  let homeMode = false;
  const makeEl = (tag, classes = [], attrs = {}) => {
    const lmap = new Map();
    const props = {};
    const el = {
      tagName: tag.toUpperCase(),
      dataset: {},
      style: {
        setProperty: (k, v) => { props[k] = v; },
        removeProperty: (k) => { delete props[k]; },
        getPropertyValue: (k) => props[k] || '',
      },
      _props: props,
      attributes: { ...attrs },
      children: [],
      classList: makeClassList(classes),
      getAttribute: (k) => (k in el.attributes ? el.attributes[k] : null),
      setAttribute: (k, v) => { el.attributes[k] = String(v); },
      removeAttribute: (k) => { delete el.attributes[k]; },
      hasAttribute: (k) => k in el.attributes,
      appendChild: (c) => { c.parentElement = el; el.children.push(c); return c; },
      matches: (sel) => sel.split(',').map((s) => s.trim()).some((s) => {
        if (s === '.desktop-window') return el.classList.contains('desktop-window');
        if (s === '.desktop-window > input.window-open') return el.tagName === 'INPUT' && el.classList.contains('window-open') && el.parentElement?.classList.contains('desktop-window');
        if (s === '.desktop-window > input.window-app') return el.tagName === 'INPUT' && el.classList.contains('window-app') && el.parentElement?.classList.contains('desktop-window');
        if (s === '.window-max:checked') return el.classList.contains('window-max') && el.checked;
        if (s === 'input.window-max') return el.tagName === 'INPUT' && el.classList.contains('window-max');
        if (s === '.desktop-icon') return el.classList.contains('desktop-icon');
        if (s === '.desktop-screen') return el.classList.contains('desktop-screen');
        if (s === '.desktop') return el.classList.contains('desktop');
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
      setPointerCapture: () => { el._captured = true; },
      getBoundingClientRect: () => ({ left: 40, top: 30, width: 400, height: 280 }),
    };
    return el;
  };

  const stage = makeEl('main', ['desktop-screen']);
  stage.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1024, height: 768 });
  const win = makeEl('section', ['desktop-window'], { 'data-minimized': '1' });
  win.parentElement = stage;
  const openBox = makeEl('input', ['window-open']);
  openBox.type = 'checkbox';
  openBox.checked = true;
  openBox.parentElement = win;
  const maxBox = makeEl('input', ['window-max']);
  maxBox.type = 'checkbox';
  maxBox.checked = true;
  maxBox.parentElement = win;
  win.querySelector = (sel) => {
    if (sel === ':scope > input.window-max:checked') return maxBox.checked ? maxBox : null;
    if (sel === ':scope > input.window-max') return maxBox;
    if (sel === ':scope > input.window-open') return openBox;
    return null;
  };
  const lbl = makeEl('label', [], { for: 'open-r2' });
  lbl.matches = (sel) => sel === 'label[for]';
  const startMenu = { hid: false, hidePopover() { this.hid = true; } };
  const iconHome = makeEl('div', ['desktop-icon']);
  iconHome.parentElement = stage;

  const wCtx = {
    matchMedia: () => ({ matches: homeMode }),
    document: {
      readyState: 'complete',
      documentElement: { clientWidth: 1024, clientHeight: 768, dataset: {} },
      createElement: (tag) => makeEl(tag),
      getElementById: (id) => (id === 'open-r2' ? openBox : null),
      querySelectorAll: (sel) => {
        if (sel.includes('.desktop-window, .modal[data-resize]')) return [win];
        if (sel.includes('.start-menu')) return [startMenu];
        return [];
      },
      addEventListener: (t, fn) => { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push(fn); },
    },
    window: { addEventListener() {} },
    Event: class { constructor(type) { this.type = type; } },
    setTimeout,
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/window.js', import.meta.url), 'utf8'), wCtx);

  // clamp() skips minimized windows; label[for] on already-checked .window-open focuses, un-minimizes, snaps off max, clamps & closes start menu
  win._props['--x'] = '123px';
  wCtx.window.ftlWindows.clamp(win);
  assert.equal(win._props['--x'], '123px');

  // snap() unchecks .window-max and clamps/places onto left half when not in home mode
  wCtx.window.ftlWindows.snap(win, 'left');
  assert.equal(maxBox.checked, false);
  assert.equal(win.classList.contains('is-snapped-left'), true);

  // snap() is a no-op in home mode
  homeMode = true;
  wCtx.window.ftlWindows.snap(win, 'right');
  assert.equal(win.classList.contains('is-snapped-right'), false);

  // Home mode skips desktop icon drag (>=10px pointermove does not set data-pos or --icon-x)
  for (const fn of docLs.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerType: 'touch', pointerId: 1, clientX: 20, clientY: 20, target: iconHome });
  iconHome.dispatchEvent({ type: 'pointermove', clientX: 100, clientY: 80 });
  iconHome.dispatchEvent({ type: 'pointerup', clientX: 100, clientY: 80, preventDefault() {} });
  assert.equal(iconHome.getAttribute('data-pos'), null);
  assert.equal(iconHome._props['--icon-x'], undefined);

  // Already-checked label[for] click clears data-minimized, raises zIndex, clamps, and hides start menu
  homeMode = false;
  win.setAttribute('data-minimized', '1');
  const prevZ = Number(win.style.zIndex || 0);
  for (const fn of docLs.get('click') || []) fn({ target: lbl });
  assert.equal(win.hasAttribute('data-minimized'), false);
  assert.ok(Number(win.style.zIndex) > prevZ);
  assert.equal(win._props['--x'], '40px');
  assert.equal(startMenu.hid, true);

  // context-menu.js: is-at-pointer cleanup via close() and toggle newState=closed, plus Pan over EQ HF
  const cmLs = new Map();
  const menuListeners = new Map();
  const rendered = [];
  const propsMap = {};
  const clsSet = new Set();
  const fakeCm = {
    style: {
      setProperty: (k, v) => { propsMap[k] = v; },
      removeProperty: (k) => { delete propsMap[k]; },
      getPropertyValue: (k) => propsMap[k] || '',
    },
    classList: {
      add: (c) => clsSet.add(c),
      remove: (c) => clsSet.delete(c),
      contains: (c) => clsSet.has(c),
    },
    set textContent(_) { curBtns = []; },
    showPopover() {},
    hidePopover() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 180, height: 120 }),
    addEventListener: (t, fn) => { if (!menuListeners.has(t)) menuListeners.set(t, []); menuListeners.get(t).push(fn); },
    setAttribute() {},
    appendChild(li) { return li; },
  };
  let curBtns = [];
  const hfKnob = {
    value: '6', min: '-15', max: '15',
    getAttribute: (a) => (a === 'aria-label' ? 'HF gain' : null),
    closest: () => ({ textContent: 'HF' }),
    dispatchEvent() {},
  };
  const panEvents = [];
  const panKnob = {
    value: '0.8', min: '-1', max: '1',
    getAttribute: (a) => (a === 'aria-label' ? 'Pan' : null),
    closest: () => ({ textContent: 'Pan' }),
    dispatchEvent(ev) { panEvents.push(ev.type); },
  };
  const stripEl = {
    querySelector: () => null,
    querySelectorAll: (sel) => (sel.includes('is-bipolar') ? [hfKnob, panKnob] : []),
  };
  const cmCtx = {
    Event: class { constructor(t) { this.type = t; } },
    document: {
      documentElement: { clientWidth: 1280, clientHeight: 800, dataset: { theme: 'soundmixer' } },
      body: { appendChild() {} },
      getElementById: (id) => (id === 'os-ctx-menu' ? fakeCm : null),
      createElement: (tag) => (tag === 'button'
        ? { setAttribute() {}, addEventListener(t, fn) { if (t === 'click') this._click = fn; }, set textContent(v) { this._lbl = v; curBtns.push(this); } }
        : { setAttribute() {}, appendChild() {} }),
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!cmLs.has(t)) cmLs.set(t, []); cmLs.get(t).push(fn); },
    },
    window: { innerWidth: 1280, innerHeight: 800, location: { href: 'https://example.com/soundmixer.html' }, getSelection: () => ({ toString: () => '' }) },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/context-menu.js', import.meta.url), 'utf8'), cmCtx);
  for (const fn of cmLs.get('contextmenu') || []) {
    fn({ type: 'contextmenu', clientX: 220, clientY: 160, target: { closest: (s) => (s.includes('.strip') ? stripEl : null) }, preventDefault() {}, stopPropagation() {} });
  }
  assert.equal(clsSet.has('is-at-pointer'), true);
  assert.ok(propsMap['--x']);
  rendered.push(curBtns);
  curBtns.find((b) => b._lbl === 'Center Balance / Pan')._click();
  assert.equal(panKnob.value, '0');
  assert.equal(hfKnob.value, '6');
  assert.deepEqual(panEvents, ['input', 'change']);
  assert.equal(clsSet.has('is-at-pointer'), false);
  assert.equal(propsMap['--x'], undefined);

  for (const fn of cmLs.get('contextmenu') || []) {
    fn({ type: 'contextmenu', clientX: 300, clientY: 200, target: { closest: () => null }, preventDefault() {}, stopPropagation() {} });
  }
  assert.equal(clsSet.has('is-at-pointer'), true);
  for (const fn of menuListeners.get('toggle') || []) fn({ newState: 'closed' });
  assert.equal(clsSet.has('is-at-pointer'), false);
  assert.equal(propsMap['--y'], undefined);

  // controls.js: .knob.is-bipolar input[type=range] preserves keyboard ArrowRight without snapping back to center
  const ctrlLs = new Map();
  const knobInput = {
    type: 'range', min: '-1', max: '1', step: '0.1', value: '0',
    style: { setProperty() {} },
    matches: (s) => s.split(',').some((p) => p.trim() === '.knob.is-bipolar input[type=range]'),
    closest: (s) => (s.includes('.knob') ? { style: { setProperty() {} } } : null),
  };
  const ctrlCtx = {
    document: {
      documentElement: { classList: { add() {}, remove() {} } },
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!ctrlLs.has(t)) ctrlLs.set(t, []); ctrlLs.get(t).push(fn); },
    },
    window: { addEventListener() {} },
    Event: class { constructor(t) { this.type = t; } },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/controls.js', import.meta.url), 'utf8'), ctrlCtx);
  for (const fn of ctrlLs.get('keydown') || []) fn({ target: knobInput, key: 'ArrowRight' });
  knobInput.value = '0.4';
  for (const fn of ctrlLs.get('input') || []) fn({ target: knobInput });
  assert.equal(knobInput.value, '0.4');
  for (const fn of ctrlLs.get('keyup') || []) fn({ target: knobInput });

  // console.js: drawPeq sorts band keys numerically (1, 2, 10) instead of lexicographically (1, 10, 2)
  const curveAttrs = {};
  const peqCurve = { setAttribute: (k, v) => { curveAttrs[k] = v; } };
  const makeBand = (band, param, val, checked = false) => ({
    type: param === 'shelf' ? 'checkbox' : 'range',
    value: String(val),
    checked,
    dataset: { band: String(band), param },
  });
  const peqInputs = [
    makeBand(1, 'f', 0.1), makeBand(1, 'g', 0),
    makeBand(2, 'f', 0.5), makeBand(2, 'g', 0),
    makeBand(10, 'f', 0.9), makeBand(10, 'g', 12), makeBand(10, 'q', 10), makeBand(10, 'shelf', 1, true),
  ];
  const peqBox = {
    dataset: { range: '15' },
    querySelector: (s) => (s.includes('eq-graph-curve') ? peqCurve : null),
    querySelectorAll: () => peqInputs,
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/console.js', import.meta.url), 'utf8'), {
    document: {
      documentElement: { style: { setProperty() {} } },
      querySelectorAll: (s) => (s === '[data-peq]' ? [peqBox] : []),
      addEventListener() {},
    },
    Event: class { constructor(t) { this.type = t; } },
  });
  const endY = Number(curveAttrs.d.trim().split(' ').pop());
  assert.ok(endY < 80, `expected high-shelf boost on band 10 at x=1.0 (endY=${endY} < 80)`);

  // pwa.js: install button disables and updates label when installed becomes true
  const pwaWinLs = new Map();
  const installBtn = { disabled: false, textContent: '', dataset: {} };
  let beforeInstallEv = null;
  const pwaCtx = {
    document: {
      readyState: 'complete',
      documentElement: { dataset: {}, style: { setProperty() {}, removeProperty() {} } },
      addEventListener() {},
      querySelectorAll: (s) => (s === '[data-pwa-install]' ? [installBtn] : []),
      dispatchEvent() {},
    },
    navigator: { onLine: true },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    window: {
      location: { protocol: 'file:' },
      addEventListener: (t, fn) => { if (!pwaWinLs.has(t)) pwaWinLs.set(t, []); pwaWinLs.get(t).push(fn); },
    },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/pwa.js', import.meta.url), 'utf8'), pwaCtx);
  for (const fn of pwaWinLs.get('beforeinstallprompt') || []) {
    fn(beforeInstallEv = { preventDefault() {}, prompt() {}, userChoice: Promise.resolve({ outcome: 'accepted' }) });
  }
  assert.equal(installBtn.disabled, false);
  for (const fn of pwaWinLs.get('appinstalled') || []) fn();
  assert.equal(pwaCtx.window.osPwa.getState().installed, true);
  assert.equal(installBtn.disabled, true);
  assert.equal(installBtn.textContent, 'Installed as App');

  console.log('Round 2 JS regressions passed (window, context-menu, controls, console, pwa)');
}

// Round 3 JS regressions: two-sided parent<->child os:sync (no 2^n storm/clobbering),
// window.js icon release outside iconEl + is-flip-start, context-menu .kanban-column + gallery wallpaper,
// controls.js coarse step +/-0.5dB + no mid-drag change, console.js restore/clear, desktop-apps Calc & Display Cancel, sw.js offline fallback.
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

  // 1. Two-sided parent <-> child theme-loader.js + prefs.js os:sync round-trip
  let pToC = 0, cToP = 0;
  const makeFrameDoc = (opts) => {
    const attrs = new Map(Object.entries(opts.attrs || {}));
    const docLs = new Map();
    const winLs = new Map();
    const html = {
      dataset: { ...opts.dataset },
      style: { setProperty() {}, removeProperty() {} },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      removeAttribute: (k) => attrs.delete(k),
      hasAttribute: (k) => attrs.has(k),
      classList: makeClassList(),
    };
    const linkEl = { getAttribute: (a) => (a === 'href' ? html._href : null), set href(v) { html._href = v; }, addEventListener(t, fn) { if (t === 'load') setTimeout(fn, 0); } };
    html._href = `dist/${html.dataset.theme}.css`;
    return {
      winLs,
      attrs,
      ctx: {
        URLSearchParams: class { constructor(s) { this._m = new Map(String(s || '').replace(/^\?/, '').split('&').filter(Boolean).map((p) => p.split('='))); } get(k) { return this._m.get(k) || null; } },
        location: { search: opts.search, origin: 'https://example.com' },
        localStorage: { _m: { ...(opts.ls || {}) }, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = v; }, removeItem(k) { delete this._m[k]; } },
        sessionStorage: { getItem: () => null, setItem() {} },
        fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve([{ slug: 'win7-aero', label: 'Win7' }, { slug: 'aqua', label: 'Aqua' }]) }),
        matchMedia: () => ({ matches: false }),
        getComputedStyle: () => ({ backgroundColor: '#fff', backgroundImage: 'none', getPropertyValue: () => '' }),
        CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
        Event: class { constructor(t) { this.type = t; } },
        setTimeout, clearTimeout,
        document: {
          readyState: 'complete',
          documentElement: html,
          head: { appendChild() {} },
          body: { appendChild() {} },
          createElement: () => ({ appendChild() {}, style: {} }),
          getElementById: (id) => (id === 'theme-link' ? linkEl : null),
          querySelector: () => null,
          querySelectorAll: (s) => (opts.queryFrames && s.includes('app-window-frame') ? opts.queryFrames() : []),
          addEventListener: (t, fn) => { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push(fn); },
          dispatchEvent: (ev) => { for (const fn of [...(docLs.get(ev.type) || [])]) fn(ev); },
        },
        window: {
          addEventListener: (t, fn) => { if (!winLs.has(t)) winLs.set(t, []); winLs.get(t).push(fn); },
          removeEventListener() {},
        },
      },
    };
  };

  let childFrame, parentCtxWrap;
  const parentWin = { contentWindow: null };
  const childCtxWrap = makeFrameDoc({
    search: '?embed=1&win=w1',
    dataset: { theme: 'aqua' },
    ls: { 'display-prefs': JSON.stringify({ density: 'comfortable' }) },
  });
  parentWin.contentWindow = {
    postMessage: (m, origin) => {
      cToP++;
      for (const fn of parentCtxWrap.winLs.get('message') || []) fn({ origin, source: childFrame.contentWindow, data: m });
    },
  };
  childCtxWrap.ctx.window.parent = parentWin.contentWindow;
  childFrame = {
    contentWindow: {
      postMessage: (m, origin) => {
        pToC++;
        for (const fn of childCtxWrap.winLs.get('message') || []) fn({ origin, source: parentWin.contentWindow, data: m });
      },
    },
  };
  parentCtxWrap = makeFrameDoc({
    search: '',
    dataset: { theme: 'win7-aero' },
    attrs: { 'data-density': 'compact' },
    queryFrames: () => [childFrame],
  });
  let p2ToC2 = 0;
  const child2Attrs = new Map();
  const child2Frame = {
    contentWindow: {
      postMessage: (m) => { p2ToC2++; if (m?.prefs) for (const [k, v] of Object.entries(m.prefs)) child2Attrs.set(`data-${k}`, v); },
    },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), parentCtxWrap.ctx);
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), childCtxWrap.ctx);
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/prefs.js', import.meta.url), 'utf8'), childCtxWrap.ctx);
  await new Promise((r) => setTimeout(r, 20));
  // Child initial boot before os:sync must NOT push child's stale localStorage prefs up to parent
  assert.equal(cToP, 0);
  assert.equal(parentCtxWrap.attrs.get('data-density'), 'compact');

  pToC = 0; cToP = 0;
  parentCtxWrap.ctx.window.__osThemeSync();
  await new Promise((r) => setTimeout(r, 25));
  assert.equal(pToC, 1, `expected single os:sync to child, got ${pToC}`);
  assert.equal(cToP, 0, `expected zero echo os:child-sync back to parent, got ${cToP}`);
  assert.equal(childCtxWrap.ctx.document.documentElement.dataset.theme, 'win7-aero');
  assert.equal(childCtxWrap.attrs.get('data-density'), 'compact');

  // os:sync tint must persist even when apply(d.theme) invokes window.themeTint with localStorage stale value
  const childTintStyles = {};
  childCtxWrap.ctx.document.documentElement.style = { setProperty: (k, v) => { childTintStyles[k] = v; }, removeProperty: (k) => { delete childTintStyles[k]; } };
  childCtxWrap.ctx.window.themeTint = () => { childTintStyles['--win7-glass'] = '#stale0'; };
  for (const fn of childCtxWrap.winLs.get('message') || []) {
    fn({ origin: 'https://example.com', source: parentWin.contentWindow, data: { type: 'os:sync', theme: 'aqua', prefs: { density: 'compact' }, tint: { token: '--win7-glass', value: '#123456' } } });
  }
  await new Promise((r) => setTimeout(r, 15));
  assert.equal(childTintStyles['--win7-glass'], '#123456');

  // Child prefs.js change preserves os:sync density='compact' (does not clobber from localStorage) & propagates to parent -> child2 only
  parentCtxWrap.ctx.document.querySelectorAll = (s) => (s.includes('app-window-frame') ? [childFrame, child2Frame] : []);
  const motionEl = { name: 'motion', value: 'reduced', checked: true, defaultChecked: false, dataset: {}, closest: () => ({ matches: (s) => s === '.prefs' }) };
  pToC = 0; p2ToC2 = 0; cToP = 0;
  childCtxWrap.ctx.document.dispatchEvent({ type: 'change', target: motionEl });
  await new Promise((r) => setTimeout(r, 15));
  assert.equal(cToP, 1);
  assert.equal(childCtxWrap.attrs.get('data-density'), 'compact');
  assert.equal(parentCtxWrap.attrs.get('data-motion'), 'reduced');
  assert.equal(p2ToC2, 1);
  assert.equal(pToC, 0); // did NOT echo back to sending child1!

  // components.html loads theme-loader.js helpers-only and reports the user's pick through the same helper
  const helperChild = makeFrameDoc({ search: '?embed=1&win=w1', dataset: { theme: 'win7-aero' } });
  helperChild.ctx.window.parent = parentWin.contentWindow;
  helperChild.ctx.document.currentScript = { hasAttribute: (a) => a === 'data-helpers-only' };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), helperChild.ctx);
  assert.notEqual(parentCtxWrap.ctx.document.documentElement.dataset.theme, 'aqua');
  pToC = 0; p2ToC2 = 0;
  helperChild.ctx.window.__ftlThemeHelpers.notifyParentSync('aqua', null);
  await new Promise((r) => setTimeout(r, 15));
  assert.equal(parentCtxWrap.ctx.document.documentElement.dataset.theme, 'aqua');
  assert.equal(parentCtxWrap.attrs.get('data-motion'), 'reduced', 'a theme-only message keeps the parent prefs');
  assert.equal(p2ToC2, 1);
  assert.equal(pToC, 0);

  // 2. window.js: icon pointerup outside iconEl (on window) cleans up without ghost dragging + menubar is-flip-start
  const wWinLs = new Map();
  const wDocLs = new Map();
  const stageEl = { matches: (s) => s === '.desktop-screen', closest(s) { return s === '.desktop-screen' ? this : null; }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 600 }), querySelector: () => null, querySelectorAll: () => [] };
  const iconLs = new Map();
  const iconAttrs = {};
  const iconEl = {
    dataset: {},
    style: { setProperty() {} },
    classList: makeClassList(['desktop-icon']),
    matches: (s) => s.includes('.desktop-icon'),
    closest(s) { return s === '.desktop-icon' ? this : s === '.desktop-screen' ? stageEl : null; },
    addEventListener: (t, fn) => { if (!iconLs.has(t)) iconLs.set(t, []); iconLs.get(t).push(fn); },
    removeEventListener: (t, fn) => { iconLs.set(t, (iconLs.get(t) || []).filter((f) => f !== fn)); },
    getAttribute: (k) => iconAttrs[k] || null,
    setAttribute: (k, v) => { iconAttrs[k] = String(v); },
    getBoundingClientRect: () => ({ left: 10, top: 10, width: 80, height: 80 }),
    querySelector: () => null,
  };
  const endLi = { classList: makeClassList(['has-submenu', 'is-end']), querySelector: () => endUl };
  const endBtn = { tagName: 'BUTTON', getAttribute: () => null, setAttribute() {}, closest: (s) => (s.includes('has-submenu >') ? endBtn : null), parentElement: endLi };
  const endUl = { getBoundingClientRect: () => ({ left: -40, right: 120 }) };
  const wCtx3 = {
    matchMedia: () => ({ matches: false }),
    document: {
      readyState: 'complete',
      documentElement: { clientWidth: 400, clientHeight: 600, dataset: {} },
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!wDocLs.has(t)) wDocLs.set(t, []); wDocLs.get(t).push(fn); },
    },
    window: {
      addEventListener: (t, fn) => { if (!wWinLs.has(t)) wWinLs.set(t, []); wWinLs.get(t).push(fn); },
      removeEventListener: (t, fn) => { wWinLs.set(t, (wWinLs.get(t) || []).filter((f) => f !== fn)); },
    },
    Event: class { constructor(t) { this.type = t; } },
    setTimeout,
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/window.js', import.meta.url), 'utf8'), wCtx3);
  for (const fn of wDocLs.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerType: 'mouse', pointerId: 1, clientX: 12, clientY: 12, target: iconEl });
  for (const fn of [...(wWinLs.get('pointerup') || [])]) fn({ pointerId: 1, clientX: 15, clientY: 15 });
  assert.equal((iconLs.get('pointermove') || []).length, 0);
  assert.equal((wWinLs.get('pointermove') || []).length, 0);
  assert.equal((wWinLs.get('pointerup') || []).length, 0);
  assert.equal(iconAttrs['data-pos'], undefined);
  for (const fn of wDocLs.get('click') || []) fn({ target: endBtn, preventDefault() {} });
  assert.equal(endLi.classList.contains('is-flip-start'), true);
  // Clicking trigger again closes submenu AND clears is-flip / is-flip-start
  for (const fn of wDocLs.get('click') || []) fn({ target: endBtn, preventDefault() {} });
  assert.equal(endLi.classList.contains('is-open'), false);
  assert.equal(endLi.classList.contains('is-flip-start'), false);

  // 3. context-menu.js: .kanban-column hits #col-menu, fader reset emits change, and gallery vs desktop wallpaper
  const cmLs3 = new Map();
  let shownCol = false, shownDyn = false;
  const fader3 = { value: '10', min: '0', max: '100', step: '1', evs: [], dispatchEvent(e) { this.evs.push(e.type); } };
  const strip3 = { querySelector: (s) => (s.includes('fader') ? fader3 : null), querySelectorAll: () => [] };
  let btns3 = [];
  const colMenuEl = { style: {}, showPopover() { shownCol = true; }, hidePopover() {}, querySelector: () => null, addEventListener() {}, classList: makeClassList() };
  const dynMenuEl = { style: {}, classList: makeClassList(), set textContent(_) { btns3 = []; }, showPopover() { shownDyn = true; }, hidePopover() {}, querySelector: () => null, addEventListener() {}, appendChild() {}, getBoundingClientRect: () => ({ width: 180, height: 120 }) };
  const kanbanCol = { matches: (s) => s.includes('.kanban-column') };
  let deskMenuStub = null;
  const cmCtx3 = {
    Event: class { constructor(t) { this.type = t; } },
    document: {
      documentElement: { clientWidth: 1280, clientHeight: 800, dataset: { theme: 'aqua' } },
      body: { appendChild() {} },
      getElementById: (id) => (id === 'os-ctx-menu' ? dynMenuEl : id === 'desk-context-menu' ? deskMenuStub : null),
      createElement: (tag) => (tag === 'button' ? { setAttribute() {}, addEventListener(t, fn) { if (t === 'click') this._click = fn; }, set textContent(v) { this._lbl = v; btns3.push(this); } } : { setAttribute() {}, appendChild() {} }),
      querySelector: (s) => (s === '#col-menu' ? colMenuEl : null),
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!cmLs3.has(t)) cmLs3.set(t, []); cmLs3.get(t).push(fn); },
    },
    window: { innerWidth: 1280, innerHeight: 800, location: { href: 'https://example.com/gallery.html' }, getSelection: () => ({ toString: () => '' }) },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/context-menu.js', import.meta.url), 'utf8'), cmCtx3);
  for (const fn of cmLs3.get('contextmenu') || []) fn({ type: 'contextmenu', clientX: 50, clientY: 50, target: { closest: (s) => (s.includes('.kanban-column') ? kanbanCol : null) }, preventDefault() {}, stopPropagation() {} });
  assert.equal(shownCol, true);
  for (const fn of cmLs3.get('contextmenu') || []) fn({ type: 'contextmenu', clientX: 50, clientY: 50, target: { closest: (s) => (s.includes('.desktop-screen') ? {} : null) }, preventDefault() {}, stopPropagation() {} });
  assert.equal(shownDyn, true);
  shownDyn = false; deskMenuStub = { style: {} };
  for (const fn of cmLs3.get('contextmenu') || []) fn({ type: 'contextmenu', clientX: 50, clientY: 50, target: { closest: (s) => (s.includes('.desktop-screen') ? {} : null) }, preventDefault() {}, stopPropagation() {} });
  assert.equal(shownDyn, false);
  for (const fn of cmLs3.get('contextmenu') || []) fn({ type: 'contextmenu', clientX: 50, clientY: 50, target: { closest: (s) => (s.includes('.strip') ? strip3 : null) }, preventDefault() {}, stopPropagation() {} });
  btns3.find((b) => b._lbl === 'Reset Fader (70%)')._click();
  assert.deepEqual(fader3.evs, ['input', 'change']);

  // 4. controls.js: ±15 dB step 0.5 allows 0.5; balance -100..100 snaps 3->0 without firing change mid-drag
  const ctrLs3 = new Map();
  const eqEvs = [], balEvs = [];
  const eqK = { type: 'range', min: '-15', max: '15', step: '0.5', value: '0.5', style: { setProperty() {} }, matches: (s) => s.includes('.knob.is-bipolar'), closest: () => null, dispatchEvent(e) { eqEvs.push(e.type); } };
  const balS = { type: 'range', min: '-100', max: '100', step: '1', value: '3', style: { setProperty() {} }, matches: (s) => s.includes('input.is-bipolar'), closest: () => null, dispatchEvent(e) { balEvs.push(e.type); } };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/controls.js', import.meta.url), 'utf8'), {
    document: { documentElement: { classList: { add() {}, remove() {} } }, querySelectorAll: () => [], addEventListener: (t, fn) => { if (!ctrLs3.has(t)) ctrLs3.set(t, []); ctrLs3.get(t).push(fn); } },
    window: { addEventListener() {} },
    Event: class { constructor(t) { this.type = t; } },
  });
  for (const fn of ctrLs3.get('input') || []) { fn({ target: eqK }); fn({ target: balS }); }
  assert.equal(eqK.value, '0.5');
  assert.equal(balS.value, '0');
  assert.deepEqual(balEvs, ['input']);

  // 5. desktop-apps.js: Calculator Error clears dangling op + Display Properties snaps after themechange (not premature ftl:themes-loaded)
  const dLs = new Map();
  const cPadLs = new Map();
  const cDisp = { value: '0' };
  const pkMock = { value: 'windows95', options: [{ value: 'windows95' }, { value: 'lcars' }], innerHTML: '<option value="windows95">Win95</option><option value="lcars">LCARS</option>', addEventListener() {}, dispatchEvent() {} };
  const dpMock = { value: '', innerHTML: '', addEventListener() {} };
  const cancelBtn = { listeners: {}, addEventListener(t, fn) { this.listeners[t] = fn; } };
  const openDisp = { checked: true, addEventListener() {} };
  const dDocHtml = { dataset: { theme: 'windows95' } };
  const dCtx3 = {
    localStorage: { getItem: () => null, setItem() {} },
    document: {
      documentElement: dDocHtml,
      querySelector: (sel) => (sel === '.desktop-screen' || sel === '.taskbar-tasks' ? { style: {}, dataset: {}, querySelector: () => null, querySelectorAll: () => [] } : null),
      querySelectorAll: () => [],
      getElementById: (id) => ({ 'calc-pad': { addEventListener: (t, fn) => cPadLs.set(t, fn) }, 'calc-display': cDisp, 'theme-picker': pkMock, 'display-theme-picker': dpMock, 'display-cancel': cancelBtn, 'open-display': openDisp }[id] || null),
      addEventListener: (t, fn) => { if (!dLs.has(t)) dLs.set(t, []); dLs.get(t).push(fn); },
    },
    window: { addEventListener() {} },
    Event: class { constructor(t) { this.type = t; } },
    MutationObserver: class { observe() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), dCtx3);
  const pressCalc = (k) => cPadLs.get('click')({ target: { closest: () => ({ dataset: { k } }) } });
  for (const k of ['5', '/', '0', '+']) pressCalc(k);
  assert.equal(cDisp.value, 'Error');
  pressCalc('+');
  assert.equal(cDisp.value, 'Error');
  for (const k of ['3', '=']) pressCalc(k);
  assert.equal(cDisp.value, '3');
  for (const k of ['C', '5', '/', '0', '=', '+', '2', '=']) pressCalc(k);
  assert.equal(cDisp.value, '2');
  for (const k of ['C', '5', '0', '+', '1', '0', '%', '+', '1', '=']) pressCalc(k);
  assert.equal(cDisp.value, '51.1', '% keeps the pending sum');
  for (const k of ['C', '5', '+', '*', '3', '=']) pressCalc(k);
  assert.equal(cDisp.value, '15', 'a second operator replaces the first');
  // Simulate real order: ftl:themes-loaded while still windows95, then apply() sets lcars and emits themechange
  for (const fn of dLs.get('ftl:themes-loaded') || []) fn();
  dDocHtml.dataset.theme = 'lcars';
  pkMock.value = 'lcars';
  for (const fn of dLs.get('themechange') || []) fn();
  pkMock.value = 'windows95';
  cancelBtn.listeners.click();
  assert.equal(pkMock.value, 'lcars');
  pkMock.value = 'aqua';
  for (const fn of dLs.get('themechange') || []) fn();
  assert.equal(dpMock.value, 'aqua');

  // 5b. console.js: data-restore clears undone redo stack and data-clear ignores redundant empty snapshot
  const con3Ls = new Map();
  const hCb1 = { type: 'checkbox', checked: false, dispatchEvent() {}, closest: (s) => (s === '[data-history]' ? hBox : null) };
  const hBox = { id: 'hp1', querySelectorAll: () => [hCb1] };
  const cpBtn = { hasAttribute: (a) => a === 'data-checkpoint', dataset: { for: 'hp1' }, closest() { return this; } };
  const rstBtn = { hasAttribute: (a) => a === 'data-restore', dataset: { for: 'hp1' }, closest() { return this; } };
  const clrBtn = { hasAttribute: (a) => a === 'data-clear', dataset: { for: 'hp1' }, closest() { return this; } };
  const undo3Btn = { hasAttribute: (a) => a === 'data-undo', dataset: { for: 'hp1' }, closest() { return this; } };
  const redo3Btn = { hasAttribute: (a) => a === 'data-redo', dataset: { for: 'hp1' }, closest() { return this; } };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/console.js', import.meta.url), 'utf8'), {
    performance: { now: () => 100 },
    document: { documentElement: { style: { setProperty() {} } }, getElementById: (id) => (id === 'hp1' ? hBox : null), querySelectorAll: () => [], addEventListener: (t, fn) => { if (!con3Ls.has(t)) con3Ls.set(t, []); con3Ls.get(t).push(fn); } },
    Event: class { constructor(t) { this.type = t; } },
  });
  for (const fn of con3Ls.get('click') || []) fn({ target: clrBtn }); // already empty -> no undo pushed
  for (const fn of con3Ls.get('click') || []) fn({ target: cpBtn }); // mark = [false]
  hCb1.checked = true;
  for (const fn of con3Ls.get('change') || []) fn({ target: hCb1, isTrusted: true });
  hCb1.checked = false;
  for (const fn of con3Ls.get('change') || []) fn({ target: hCb1, isTrusted: true });
  for (const fn of con3Ls.get('click') || []) fn({ target: undo3Btn }); // undone = [[false]], checked = true
  for (const fn of con3Ls.get('click') || []) fn({ target: rstBtn }); // restores [false] AND clears undone
  assert.equal(hCb1.checked, false);
  for (const fn of con3Ls.get('click') || []) fn({ target: clrBtn }); // already false -> must NOT push undo
  for (const fn of con3Ls.get('click') || []) fn({ target: redo3Btn });
  assert.equal(hCb1.checked, false);

  // 6. sw.js: offline non-navigation GET cache miss returns Response error instead of undefined
  const swLs = new Map();
  let swRes = null;
  vm.runInNewContext(fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), {
    URL,
    Response: class { constructor(b, o) { this.body = b; this.status = o?.status; this.ok = false; } static error() { return { ok: false, type: 'error', status: 0 }; } },
    Request: class { constructor(u) { this.url = u; } },
    self: { location: { origin: 'https://example.com' }, addEventListener: (t, fn) => swLs.set(t, fn), skipWaiting() {}, clients: { claim() {} } },
    caches: { open: async () => ({ put: async () => {} }), match: async () => undefined, keys: async () => [] },
    fetch: async () => Promise.reject(new Error('offline')),
  });
  swLs.get('fetch')({ request: { method: 'GET', mode: 'cors', url: 'https://example.com/dist/aqua.css' }, respondWith: (p) => { swRes = p; }, waitUntil() {} });
  const offRes = await swRes;
  assert.ok(offRes && offRes.ok === false);

  console.log('Round 3 JS regressions passed (cross-frame sync, drag leak, detent, calc, display, sw)');

  // 7. Batch 4 regressions: console.js per-band PEQ (on/type/is-band/global on) & desktop-apps.js #desk-context-menu open/focus/dismiss
  const eqLs = new Map();
  const makeBandNode = () => ({ style: { props: {}, setProperty(k, v) { this.props[k] = v; }, opacity: '' } });
  const makeBandPath = () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } });
  const globalOn = { type: 'checkbox', checked: true, dataset: { param: 'on' } };
  const b1On = { type: 'checkbox', checked: true, dataset: { band: '1', param: 'on' } };
  const b1Type = { tagName: 'SELECT', value: 'low-cut', dataset: { band: '1', param: 'type' } };
  const b1F = { type: 'range', value: '0.2', dataset: { band: '1', param: 'f' } };
  const b1G = { type: 'range', value: '6', dataset: { band: '1', param: 'g' } };
  const b2Type = { tagName: 'SELECT', value: 'high-shelf', dataset: { band: '2', param: 'type' } };
  const b2F = { type: 'range', value: '0.8', dataset: { band: '2', param: 'f' } };
  const b2G = { type: 'range', value: '12', dataset: { band: '2', param: 'g' } };
  const b3On = { type: 'checkbox', checked: false, dataset: { band: '3', param: 'on' } };
  const b3Type = { tagName: 'SELECT', value: 'bell', dataset: { band: '3', param: 'type' } };
  const b3F = { type: 'range', value: '0.5', dataset: { band: '3', param: 'f' } };
  const b3G = { type: 'range', value: '12', dataset: { band: '3', param: 'g' } };
  const bp1 = makeBandPath(), bp2 = makeBandPath(), bp3 = makeBandPath(), compP = makeBandPath();
  const n1 = makeBandNode(), n2 = makeBandNode(), n3 = makeBandNode();
  const peqInputs2 = [b1On, b1Type, b1F, b1G, b2Type, b2F, b2G, b3On, b3Type, b3F, b3G];
  peqInputs2.forEach((el) => { el.closest = (s) => (s === '[data-peq]' ? multiPeq : null); });
  globalOn.closest = (s) => (s === '[data-peq]' ? multiPeq : null);
  const multiPeq = {
    dataset: { range: '18' },
    querySelector: (s) => {
      if (s === '[data-param="on"]:not([data-band])') return globalOn;
      if (s === '.eq-graph-curve path.is-band') return bp1;
      if (s === '.eq-graph-curve path:not(.is-band)') return compP;
      if (s === '.eq-graph-curve path.is-band[data-band="1"]') return bp1;
      if (s === '.eq-graph-curve path.is-band[data-band="2"]') return bp2;
      if (s === '.eq-graph-curve path.is-band[data-band="3"]') return bp3;
      if (s === '.eq-node[data-band="1"]') return n1;
      if (s === '.eq-node[data-band="2"]') return n2;
      if (s === '.eq-node[data-band="3"]') return n3;
      return null;
    },
    querySelectorAll: (s) => (s === '[data-band][data-param]' ? peqInputs2 : []),
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/console.js', import.meta.url), 'utf8'), {
    document: {
      documentElement: { style: { setProperty() {} } },
      querySelectorAll: (s) => (s === '[data-peq]' ? [multiPeq] : []),
      addEventListener: (t, fn) => { if (!eqLs.has(t)) eqLs.set(t, []); eqLs.get(t).push(fn); },
    },
    Event: class { constructor(t) { this.type = t; } },
  });
  assert.equal(n1.style.props['--g'], '0.0000');
  assert.ok(compP.attrs.d.startsWith('M0,200 ') && compP.attrs.d.endsWith('L1000,200 Z'));
  const b2Pts = bp2.attrs.d.split(' ');
  assert.ok(Number(b2Pts[b2Pts.length - 1]) < 120, 'high-shelf band 2 boosts high end even when band 3 exists');
  assert.equal(bp3.attrs.d, '');
  assert.equal(n3.style.opacity, '0.35');
  b3On.checked = true;
  for (const fn of eqLs.get('change') || []) fn({ target: b3On });
  assert.ok(bp3.attrs.d.startsWith('M0.0 '));
  assert.equal(n3.style.opacity, '');
  globalOn.checked = false;
  for (const fn of eqLs.get('change') || []) fn({ target: globalOn });
  assert.equal(bp1.attrs.d, '');
  assert.ok(compP.attrs.d.includes(' L500.0 200.0 '));

  let menuHid = 0, deskHid = 0, explored = '';
  const dmBtn = { dataset: { openTarget: 'open-display' }, closest: () => dmBtn };
  const smDirBtn = { dataset: { openTarget: 'open-computer', deskDir: 'pictures' }, closest: () => smDirBtn };
  const dmMenuLs = new Map(), smMenuLs = new Map();
  const dmMenu = { addEventListener: (t, fn) => dmMenuLs.set(t, fn), hidePopover: () => { menuHid++; } };
  const smMenu = { addEventListener: (t, fn) => smMenuLs.set(t, fn), hidePopover: () => { deskHid++; } };
  const dispWin = { attrs: { 'data-minimized': '' }, removeAttribute(a) { delete this.attrs[a]; } };
  const compWin = { attrs: {}, removeAttribute(a) { delete this.attrs[a]; } };
  const openDispR = { checked: false, addEventListener() {}, dispatchEvent() {}, closest: () => dispWin };
  const openCompR = { checked: false, dispatchEvent() {}, closest: () => compWin };
  const focused = [];
  const dCtx4 = {
    document: {
      documentElement: { dataset: { theme: 'windows95' } },
      querySelector: (s) => (s === '.desktop-screen' || s === '.taskbar-tasks' ? { style: {}, dataset: {}, querySelector: () => null, querySelectorAll: () => [] } : null),
      querySelectorAll: () => [],
      getElementById: (id) => ({ 'desk-context-menu': dmMenu, 'start-menu': smMenu, 'open-display': openDispR, 'open-computer': openCompR }[id] || null),
      addEventListener() {},
    },
    window: { addEventListener() {}, osExplorerOpen: (d) => { explored = d; }, ftlWindows: { focus: (w) => focused.push(w), clamp() {} } },
    Event: class { constructor(t) { this.type = t; } },
    MutationObserver: class { observe() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), dCtx4);
  dmMenuLs.get('click')({ target: dmBtn });
  assert.equal(openDispR.checked, true);
  assert.equal('data-minimized' in dispWin.attrs, false);
  assert.equal(menuHid, 1);
  assert.equal(focused[0], dispWin);
  smMenuLs.get('click')({ target: smDirBtn });
  assert.equal(explored, 'pictures');
  assert.equal(deskHid >= 1, true);
  console.log('Batch 4 JS regressions passed (console per-band PEQ, desk-context-menu open/raise/dismiss)');
}

// Batch 5: token-inspector.js & desktop-apps.js Extensions A/B two-sided regressions
{
  // Build a tiny lightweight DOM simulator for two-sided integration tests.
  function makeMockDom({ activeEl = null } = {}) {
    const docLs = new Map();
    const byId = new Map();
    const docObj = {
      readyState: 'complete',
      activeElement: activeEl || { tagName: 'BODY', isContentEditable: false },
      documentElement: { dataset: { theme: 'aqua', variant: 'graphite', scheme: 'light' }, style: {} },
      body: null,
      addEventListener(t, fn) {
        if (!docLs.has(t)) docLs.set(t, []);
        docLs.get(t).push(fn);
      },
      dispatchEvent(ev) {
        for (const fn of docLs.get(ev.type) || []) fn(ev);
      },
      getElementById: (id) => byId.get(id) || null,
      querySelector: (sel) => {
        if (sel.startsWith('#')) {
          const m = sel.match(/^#([A-Za-z0-9_-]+)/);
          const root = m ? byId.get(m[1]) : null;
          const rest = m ? sel.slice(m[0].length).trim() : '';
          if (!rest) return root;
          return root ? root.querySelector(rest) : null;
        }
        return docObj.body.querySelector(sel);
      },
      querySelectorAll: (sel) => {
        if (sel.startsWith('#')) {
          const m = sel.match(/^#([A-Za-z0-9_-]+)/);
          const root = m ? byId.get(m[1]) : null;
          const rest = m ? sel.slice(m[0].length).trim() : '';
          if (!rest) return root ? [root] : [];
          return root ? root.querySelectorAll(rest) : [];
        }
        return docObj.body.querySelectorAll(sel);
      },
      createElement: (tag) => makeEl(tag),
      createElementNS: (_ns, tag) => makeEl(tag),
    };

    function makeEl(tag, id = '') {
      const listeners = new Map();
      const clsSet = new Set();
      const attrs = new Map();
      const children = [];
      let textVal = '';
      const el = {
        tagName: String(tag).toUpperCase(),
        id,
        children,
        dataset: {},
        style: { cssText: '', color: '' },
        value: '',
        hidden: false,
        checked: false,
        open: false,
        _popoverOpen: false,
        parentElement: null,
        get className() { return Array.from(clsSet).join(' '); },
        set className(v) {
          clsSet.clear();
          String(v || '').split(/\s+/).filter(Boolean).forEach((c) => clsSet.add(c));
        },
        classList: {
          add: (...cs) => cs.forEach((c) => clsSet.add(c)),
          remove: (...cs) => cs.forEach((c) => clsSet.delete(c)),
          contains: (c) => clsSet.has(c),
          toggle: (c, f) => {
            const on = f === undefined ? !clsSet.has(c) : Boolean(f);
            if (on) clsSet.add(c); else clsSet.delete(c);
            return on;
          },
        },
        setAttribute(k, v) {
          attrs.set(k, String(v));
          if (k === 'id') { el.id = String(v); byId.set(el.id, el); }
          if (k.startsWith('data-')) {
            const prop = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
            el.dataset[prop] = String(v);
          }
        },
        getAttribute: (k) => (k === 'id' ? (el.id || attrs.get('id') || null) : (attrs.has(k) ? attrs.get(k) : null)),
        hasAttribute: (k) => attrs.has(k) || (k === 'data-ti-probe' && attrs.has('data-ti-probe')),
        removeAttribute(k) { attrs.delete(k); },
        appendChild(child) {
          child.parentElement = el;
          children.push(child);
          return child;
        },
        append(...nodes) { nodes.forEach((n) => el.appendChild(n)); },
        remove() {
          if (el.parentElement) {
            const idx = el.parentElement.children.indexOf(el);
            if (idx >= 0) el.parentElement.children.splice(idx, 1);
            el.parentElement = null;
          }
        },
        set textContent(v) {
          textVal = String(v ?? '');
          if (textVal === '') children.length = 0;
        },
        get textContent() {
          if (!children.length) return textVal;
          return textVal + children.map((c) => c.textContent).join('');
        },
        set innerHTML(_html) {
          // Only needed for ensureShell when Drawer creates initial scaffolding;
          // test uses pre-mounted shell elements below if needed or parses tags simply.
          children.length = 0;
        },
        addEventListener(t, fn) {
          if (!listeners.has(t)) listeners.set(t, []);
          listeners.get(t).push(fn);
        },
        dispatchEvent(ev) {
          ev.target = ev.target || el;
          for (const fn of listeners.get(ev.type) || []) fn(ev);
          if (ev.bubbles && el.parentElement) el.parentElement.dispatchEvent(ev);
          else if (ev.bubbles) docObj.dispatchEvent(ev);
        },
        click() {
          const ev = { type: 'click', target: el, preventDefault() {}, bubbles: true };
          el.dispatchEvent(ev);
        },
        focus() { docObj.activeElement = el; },
        showModal() { el.open = true; },
        close() { el.open = false; },
        showPopover() {
          el._popoverOpen = true;
          el.dispatchEvent({ type: 'toggle', newState: 'open', target: el, bubbles: false });
        },
        hidePopover() {
          el._popoverOpen = false;
          el.dispatchEvent({ type: 'toggle', newState: 'closed', target: el, bubbles: false });
        },
        matches(sel) {
          if (sel.includes(',') && !sel.startsWith('[')) {
            return sel.split(',').some((part) => el.matches(part.trim()));
          }
          if (/\s+/.test(sel) && !sel.includes(':scope >')) {
            const parts = sel.trim().split(/\s+/);
            if (!el.matches(parts[parts.length - 1])) return false;
            let cur = el.parentElement;
            for (let i = parts.length - 2; i >= 0; i--) {
              while (cur && !cur.matches(parts[i])) cur = cur.parentElement;
              if (!cur) return false;
              cur = cur.parentElement;
            }
            return true;
          }
          if (sel === ':popover-open') return el._popoverOpen;
          if (sel.includes(':checked') && !el.checked) return false;
          const clean = sel.replace(/:scope\s*>\s*/g, '').replace(/:checked/g, '').trim();
          if (clean === 'button[data-ti-token-value]') return el.tagName === 'BUTTON' && el.dataset.tiTokenValue != null;
          if (clean === '.desktop-window') return clsSet.has('desktop-window');
          if (clean === 'input.window-close') return el.tagName === 'INPUT' && clsSet.has('window-close');
          if (clean === 'input.window-minimize') return el.tagName === 'INPUT' && clsSet.has('window-minimize');
          if (clean === 'input.window-app') return el.tagName === 'INPUT' && clsSet.has('window-app');
          if (clean === '.window-switcher-item.is-active') return clsSet.has('window-switcher-item') && clsSet.has('is-active');
          if (clean === '.window-switcher-item') return clsSet.has('window-switcher-item');
          if (clean === '.notification.is-unread') return clsSet.has('notification') && clsSet.has('is-unread');
          if (clean === '.notification') return clsSet.has('notification');
          if (clean === '[role="option"]') return attrs.get('role') === 'option';
          if (clean === '[popovertarget="tray-quick"]') return attrs.get('popovertarget') === 'tray-quick';
          if (clean === '[name]') return Boolean(el.name || attrs.has('name'));
          if (clean.startsWith('[data-')) {
            const attrName = clean.slice(1, -1).split('=')[0];
            return attrs.has(attrName) || Boolean(el.dataset[attrName.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())]);
          }
          if (clean === '.modal[tabindex]') return clsSet.has('modal') && attrs.has('tabindex');
          if (clean.startsWith('.')) return clean.slice(1).split('.').every((c) => clsSet.has(c));
          return el.tagName.toLowerCase() === clean.toLowerCase();
        },
        closest(sel) {
          let cur = el;
          while (cur) {
            if (cur.matches(sel)) return cur;
            cur = cur.parentElement;
          }
          return null;
        },
        querySelector(sel) {
          return el.querySelectorAll(sel)[0] || null;
        },
        querySelectorAll(sel) {
          const out = [];
          const walk = (node) => {
            for (const c of node.children) {
              if (c.matches(sel)) out.push(c);
              walk(c);
            }
          };
          walk(el);
          return out;
        },
      };
      if (id) byId.set(id, el);
      return el;
    }

    docObj.body = makeEl('body');
    return { document: docObj, makeEl, byId };
  }

  // 1. token-inspector.js two-sided tests (real ensureShell DOM creation + Color 4 + MutationObserver + copy live announce)
  const tiDom = makeMockDom();
  const drawer = tiDom.makeEl('aside', 'token-inspector"');
  drawer.setAttribute('id', 'token-inspector');
  const tiThemeLink = tiDom.makeEl('link', 'theme-link');
  tiDom.document.body.append(drawer, tiThemeLink);

  let themeTokens = {
    '--bg': '#ffffff',
    '--surface': 'hsl(210 20% 98%)',
    '--surface-2': 'color(srgb 0.9 0.91 0.92)',
    '--text': '#111827',
    '--muted': 'rgb(75 85 99 / 0.9)',
    '--accent': '#2563eb',
    '--on-accent': '#ffffff',
    '--accent-2': 'color-mix(in srgb, #2563eb 70%, #000)',
    '--border': '#d1d5db',
    '--success': 'oklch(0.65 0.18 145)',
    '--warning': '#d97706',
    '--danger': '#dc2626',
  };
  const copied = [];
  let tiMo = null;
  const tiCtx = {
    document: tiDom.document,
    window: {},
    navigator: { clipboard: { writeText: (t) => { copied.push(t); return Promise.resolve(); } } },
    getComputedStyle: (el) => {
      if (el === tiDom.document.documentElement) {
        return { getPropertyValue: (n) => themeTokens[n] || '' };
      }
      return { getPropertyValue: () => '', color: el.style.color === 'var(--accent-2)' ? 'rgb(26, 69, 165)' : 'rgb(17, 24, 39)' };
    },
    MutationObserver: class {
      constructor(cb) { this.cb = cb; tiMo = this; }
      observe() {}
    },
    requestAnimationFrame: (fn) => fn(),
    setTimeout: () => 1,
    clearTimeout: () => {},
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/token-inspector.js', import.meta.url), 'utf8'), tiCtx);
  const ti = tiCtx.window.ftlTokenInspector;
  assert.equal(Math.round(ti.contrastRatio(ti.parseColor('#000'), ti.parseColor('#fff'))), 21);
  assert.equal(ti.toHex(ti.parseColor('rgb(37 99 235)')), '#2563eb');
  assert.equal(Boolean(ti.parseColor('hsl(220 90% 56%)')), true);
  assert.equal(Boolean(ti.parseColor('oklch(0.65 0.18 145)')), true);
  assert.deepEqual(ti.parseColor('hsl(200grad 90% 56%)'), ti.parseColor('hsl(180deg 90% 56%)'));
  assert.equal(Boolean(ti.parseColor('color(srgb 0 1 0.25)')), true);

  const tiMeta = drawer.querySelector('[data-ti-meta]');
  const tiContrast = drawer.querySelector('[data-ti-contrast]');
  const tiSwatches = drawer.querySelector('[data-ti-swatches]');
  const tiSnippet = drawer.querySelector('[data-ti-snippet]');
  const tiCopyBtn = drawer.querySelector('[data-ti-copy]');
  const tiAnnounce = drawer.querySelector('[data-ti-announce]');
  assert.equal(drawer.querySelector('.modal-header h2')?.textContent, 'Token Inspector');
  assert.equal(drawer.querySelector('.btn-close')?.getAttribute('popovertarget'), 'token-inspector');
  assert.equal(tiMeta.textContent.includes('aqua (graphite)'), true);
  assert.equal(tiContrast.children.length, 4);
  assert.equal(tiSwatches.querySelectorAll('button[data-ti-token-value]').length, 12);
  assert.equal(tiSwatches.textContent.includes('#1a45a5'), true);
  assert.equal(tiSnippet.value.includes('dist/aqua.css'), true);
  assert.equal(tiDom.document.querySelectorAll('[data-ti-probe]').length, 0);
  const unsetRes = ti.resolveToken('--unset-token', { style: {} });
  assert.equal(unsetRes.raw, '—');
  assert.equal(unsetRes.parsed, null);
  assert.equal(unsetRes.hex, '—');

  // Copy feedback + live region announcement + drawer open focus movement
  tiSwatches.querySelector('button[data-ti-token-value]').click();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(copied[0], '#ffffff');
  assert.equal(tiAnnounce.textContent.includes('#ffffff'), true);
  tiCopyBtn.click();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(copied[1], tiSnippet.value);
  assert.equal(tiCopyBtn.classList.contains('is-copied'), true);
  drawer.showPopover();
  assert.equal(tiDom.document.activeElement, drawer.querySelector('.btn-close'));

  // Variant switch via MutationObserver without reloading #theme-link
  tiDom.document.documentElement.dataset.variant = 'dark';
  themeTokens = { ...themeTokens, '--bg': '#111827', '--text': '#f9fafb' };
  tiMo?.cb?.([]);
  assert.equal(tiMeta.textContent.includes('aqua (dark)'), true);
  assert.equal(tiSnippet.value.includes('data-variant="dark"'), true);

  // Dynamic refresh on #theme-link load
  tiDom.document.documentElement.dataset.theme = 'matrix';
  delete tiDom.document.documentElement.dataset.variant;
  themeTokens = { ...themeTokens, '--bg': '#000000', '--text': '#00ff41', '--accent': '#00ff41', '--on-accent': '#000000' };
  tiThemeLink.dispatchEvent({ type: 'load', bubbles: false });
  assert.equal(tiMeta.textContent.includes('matrix'), true);
  assert.equal(tiSnippet.value.includes('dist/matrix.css'), true);

  // 1b. prefs.js multi-form sync & data-media OS preference toggles
  const pfDom = makeMockDom();
  const pfForm1 = pfDom.makeEl('form'); pfForm1.className = 'prefs';
  const pfForm2 = pfDom.makeEl('form'); pfForm2.className = 'prefs';
  const f1Compact = pfDom.makeEl('input'); f1Compact.name = 'density'; f1Compact.value = 'compact'; f1Compact.type = 'radio';
  const f1Default = pfDom.makeEl('input'); f1Default.name = 'density'; f1Default.value = ''; f1Default.type = 'radio'; f1Default.checked = true; f1Default.defaultChecked = true;
  const f2Compact = pfDom.makeEl('input'); f2Compact.name = 'density'; f2Compact.value = 'compact'; f2Compact.type = 'checkbox';
  const f2Motion = pfDom.makeEl('input'); f2Motion.name = 'motion'; f2Motion.value = 'reduced'; f2Motion.type = 'checkbox';
  f2Motion.setAttribute('data-media', '(prefers-reduced-motion: reduce)');
  f2Motion.setAttribute('data-off', 'full');
  pfForm1.append(f1Compact, f1Default);
  pfForm2.append(f2Compact, f2Motion);
  pfDom.document.body.append(pfForm1, pfForm2);
  pfDom.document.documentElement.setAttribute = (k, v) => { pfDom.document.documentElement[k] = v; };
  pfDom.document.documentElement.removeAttribute = (k) => { delete pfDom.document.documentElement[k]; };
  pfDom.document.documentElement.hasAttribute = (k) => k in pfDom.document.documentElement;
  const pfStore = new Map();
  const pfCtx = {
    document: pfDom.document,
    window: {},
    localStorage: { getItem: (k) => pfStore.get(k) ?? null, setItem: (k, v) => pfStore.set(k, String(v)) },
    sessionStorage: { getItem: () => null, setItem() {} },
    matchMedia: (q) => ({ matches: q.includes('prefers-reduced-motion') }),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    addEventListener() {},
    removeEventListener() {},
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    setTimeout: (fn) => { fn(); return 1; },
    clearTimeout() {},
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/prefs.js', import.meta.url), 'utf8'), pfCtx);
  pfDom.document.dispatchEvent({ type: 'DOMContentLoaded' });
  assert.equal(f2Motion.checked, true);
  f2Motion.checked = false;
  pfDom.document.dispatchEvent({ type: 'change', target: f2Motion });
  assert.equal(pfDom.document.documentElement['data-motion'], 'full');
  f2Compact.checked = true;
  pfDom.document.dispatchEvent({ type: 'change', target: f2Compact });
  assert.equal(pfDom.document.documentElement['data-density'], 'compact');
  assert.equal(f1Compact.checked, true);
  assert.equal(f1Default.checked, false);
  assert.equal(tiMeta.textContent.includes('matrix'), true);
  assert.equal(tiSnippet.value.includes('dist/matrix.css'), true);

  // 2. desktop-apps.js Extensions A & B tests
  const exDom = makeMockDom();
  const deskScreen = exDom.makeEl('main'); deskScreen.className = 'desktop-screen';
  const taskList = exDom.makeEl('ul'); taskList.className = 'taskbar-tasks';
  exDom.document.body.append(deskScreen, taskList);

  function addDeskWindow(id, title, { open = false, active = false, icon = 'file' } = {}) {
    const win = exDom.makeEl('section');
    win.className = 'desktop-window' + (active ? ' is-active' : '');
    const appR = exDom.makeEl('input', `app-${id}`); appR.className = 'window-app'; appR.checked = active;
    const openR = exDom.makeEl('input', `open-${id}`); openR.className = 'window-open'; openR.checked = open;
    const minR = exDom.makeEl('input', `min-${id}`); minR.className = 'window-minimize'; minR.checked = false;
    const closeR = exDom.makeEl('input', `closed-${id}`); closeR.className = 'window-close'; closeR.checked = !open;
    const modal = exDom.makeEl('div'); modal.className = 'modal'; modal.setAttribute('tabindex', '-1');
    const hdr = exDom.makeEl('div'); hdr.className = 'modal-header';
    const use = exDom.makeEl('use'); use.setAttribute('href', `assets/icons/icons.svg#icon-${icon}`);
    const tSpan = exDom.makeEl('span', `title-${id}`); tSpan.className = 'window-title'; tSpan.textContent = title;
    hdr.append(use, tSpan);
    modal.appendChild(hdr);
    win.append(appR, openR, minR, closeR, modal);
    deskScreen.appendChild(win);
    return { win, modal, appR, openR, minR, closeR };
  }
  const wComp = addDeskWindow('computer', 'My Computer', { open: true, active: true, icon: 'device-desktop' });
  const wCalc = addDeskWindow('calc', 'Calculator', { open: true, active: false, icon: 'table' });
  const wTerm = addDeskWindow('terminal', 'Terminal', { open: false, active: false, icon: 'terminal' });
  const termIn = exDom.makeEl('input', 'term-in'); termIn.className = 'terminal-input';
  wTerm.modal.appendChild(termIn);

  const switcher = exDom.makeEl('div', 'desk-switcher'); switcher.className = 'window-switcher';
  const switcherList = exDom.makeEl('div', 'desk-switcher-list');
  const switcherEmpty = exDom.makeEl('p'); switcherEmpty.setAttribute('data-switcher-empty', ''); switcherEmpty.hidden = true;
  const switcherBtn = exDom.makeEl('button', 'desk-switcher-btn'); switcherBtn.setAttribute('popovertarget', 'desk-switcher');
  switcher.append(switcherList, switcherEmpty);

  const cmdDlg = exDom.makeEl('dialog', 'desk-command'); cmdDlg.className = 'command';
  const cmdIn = exDom.makeEl('input', 'desk-cmd-input');
  const cmdList = exDom.makeEl('div', 'desk-cmd-list');
  const cmdBtn = exDom.makeEl('button', 'desk-cmd-btn');
  cmdDlg.append(cmdIn, cmdList);

  const scDlg = exDom.makeEl('dialog', 'desk-shortcuts');

  const notifs = exDom.makeEl('div', 'tray-notifs');
  const notifCount = exDom.makeEl('span', 'tray-notif-count'); notifCount.textContent = '2';
  const n1 = exDom.makeEl('div'); n1.className = 'notification is-unread';
  const n2 = exDom.makeEl('div'); n2.className = 'notification is-unread';
  const clearN = exDom.makeEl('button'); clearN.setAttribute('data-clear-notifs', '');
  const emptyN = exDom.makeEl('p'); emptyN.setAttribute('data-notif-empty', ''); emptyN.hidden = true;
  notifs.append(clearN, n1, n2, emptyN);

  const trayQuickBtn = exDom.makeEl('button', 'tray-quick-btn'); trayQuickBtn.setAttribute('popovertarget', 'tray-quick');
  const quickBox = exDom.makeEl('div', 'tray-quick');
  const quickDisp = exDom.makeEl('button'); quickDisp.setAttribute('data-open-target', 'open-display');
  const trayCmdOpen = exDom.makeEl('button', 'tray-cmd-open'); trayCmdOpen.setAttribute('popovertarget', 'desk-command');
  quickBox.append(quickDisp, trayCmdOpen);

  const pickerEl = exDom.makeEl('select', 'theme-picker');
  const optAqua = exDom.makeEl('option'); optAqua.value = 'aqua'; optAqua.textContent = 'Mac OS X Aqua';
  pickerEl.options = [optAqua];
  let pickerChanged = false;
  pickerEl.addEventListener('change', () => { pickerChanged = true; });

  const focusedWins = [];
  exDom.document.body.append(switcher, switcherBtn, cmdDlg, cmdBtn, scDlg, notifs, notifCount, trayQuickBtn, quickBox, pickerEl);
  const exCtx = {
    document: exDom.document,
    window: {
      addEventListener() {},
      ftlWindows: { focus: (w) => focusedWins.push(w), clamp() {} },
    },
    Event: class { constructor(t) { this.type = t; } },
    MutationObserver: class { observe() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), exCtx);

  // Alt+Q opens switcher with 2 open windows (excludes closed Terminal), cycles & focuses Calculator on Enter
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  assert.equal(switcher._popoverOpen, true);
  assert.equal(switcherList.querySelectorAll('.window-switcher-item').length, 2);
  assert.equal(switcherList.children[0].classList.contains('is-active'), true);
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  assert.equal(switcherList.children[1].classList.contains('is-active'), true);
  switcher.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {}, bubbles: false });
  assert.equal(focusedWins[focusedWins.length - 1], wCalc.win);
  assert.equal(switcher._popoverOpen, false);

  // Alt+Q Tab-focused item Enter + Escape focus restore + Empty switcher focus
  exDom.document.activeElement = cmdBtn;
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  assert.equal(switcher._popoverOpen, true);
  switcher.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() {}, bubbles: false });
  assert.equal(switcher._popoverOpen, false);
  assert.equal(exDom.document.activeElement, cmdBtn);

  // Tab focus on item 0 overrides .is-active on Enter
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  switcherList.children[0].focus();
  switcher.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {}, bubbles: false });
  assert.equal(focusedWins[focusedWins.length - 1], wComp.win);

  // Empty switcher focuses dialog container itself instead of stranding focus
  wComp.closeR.checked = true;
  wCalc.closeR.checked = true;
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  assert.equal(switcherList.querySelectorAll('.window-switcher-item').length, 0);
  assert.equal(exDom.document.activeElement, switcher);
  switcher.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() {}, bubbles: false });
  wComp.closeR.checked = false;
  wCalc.closeR.checked = false;

  // Ctrl+K closes dialog BEFORE focusing Terminal input (#term-in)
  let focusWasWhileDlgOpen = null;
  const origTermFocus = termIn.focus.bind(termIn);
  termIn.focus = () => {
    focusWasWhileDlgOpen = cmdDlg.open;
    origTermFocus();
  };
  exDom.document.dispatchEvent({ type: 'keydown', ctrlKey: true, altKey: false, metaKey: false, key: 'k', preventDefault() {} });
  cmdIn.value = 'Terminal';
  cmdIn.dispatchEvent({ type: 'input', bubbles: true });
  cmdIn.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {}, bubbles: false });
  assert.equal(focusWasWhileDlgOpen, false);
  assert.equal(exDom.document.activeElement, termIn);
  assert.equal(cmdIn.getAttribute('aria-expanded'), 'false');

  // Ctrl+K opens command palette, filters theme, Enter applies theme change & closes dialog
  exDom.document.dispatchEvent({ type: 'keydown', ctrlKey: true, altKey: false, metaKey: false, key: 'k', preventDefault() {} });
  assert.equal(cmdDlg.open, true);
  cmdIn.value = 'Aqua';
  cmdIn.dispatchEvent({ type: 'input', bubbles: true });
  assert.equal(cmdList.querySelectorAll('[role="option"]').length, 1);
  cmdIn.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {}, bubbles: false });
  assert.equal(pickerEl.value, 'aqua');
  assert.equal(pickerChanged, true);
  assert.equal(cmdDlg.open, false);

  // '?' opens shortcuts dialog ONLY when not inside an input/textarea
  exDom.document.activeElement = cmdIn;
  exDom.document.dispatchEvent({ type: 'keydown', key: '?', ctrlKey: false, altKey: false, metaKey: false, preventDefault() {} });
  assert.equal(scDlg.open, false);
  exDom.document.activeElement = { tagName: 'BODY', isContentEditable: false };
  exDom.document.dispatchEvent({ type: 'keydown', key: '?', ctrlKey: false, altKey: false, metaKey: false, preventDefault() {} });
  assert.equal(scDlg.open, true);

  // Tray notifications unread decrement + clear all + empty state
  n1.click();
  assert.equal(n1.classList.contains('is-unread'), false);
  assert.equal(notifCount.textContent, '1');
  clearN.click();
  assert.equal(notifCount.textContent, '0');
  assert.equal(notifCount.hidden, true);
  assert.equal(emptyN.hidden, false);

  // Suppress unused reference lint check
  assert.equal(Boolean(wComp && wTerm), true);

  // Rapid double-Alt+Q async toggle non-clobber
  const origShowPopover = switcher.showPopover;
  switcher.showPopover = () => { switcher._popoverOpen = true; };
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  assert.equal(switcherList.children[1].classList.contains('is-active'), true);
  switcher.dispatchEvent({ type: 'toggle', newState: 'open', target: switcher, bubbles: false });
  assert.equal(switcherList.children[1].classList.contains('is-active'), true);
  switcher.showPopover = origShowPopover;
  switcher.hidePopover();

  // popovertarget="desk-switcher" beforetoggle + Escape focus restore
  exDom.document.activeElement = switcherBtn;
  switcher.dispatchEvent({ type: 'beforetoggle', newState: 'open', target: switcher, bubbles: false });
  switcher.showPopover();
  switcher.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() {}, bubbles: false });
  assert.equal(switcher._popoverOpen, false);
  assert.equal(exDom.document.activeElement, switcherBtn);

  // Alt+Q Terminal activation focuses #term-in even when .modal[tabindex="-1"] wraps it
  wTerm.openR.checked = true; wTerm.closeR.checked = false;
  exDom.document.dispatchEvent({ type: 'keydown', altKey: true, ctrlKey: false, metaKey: false, key: 'q', preventDefault() {} });
  const termSwitchItem = [...switcherList.children].find((b) => b.textContent.includes('Terminal'));
  assert.ok(termSwitchItem);
  termSwitchItem.focus();
  switcher.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {}, bubbles: false });
  assert.equal(exDom.document.activeElement, termIn);

  // #tray-cmd-open closes quickBox & restores focus to trayQuickBtn on Escape inside #desk-cmd-input
  quickBox._popoverOpen = true;
  exDom.document.activeElement = trayCmdOpen;
  trayCmdOpen.click();
  assert.equal(cmdDlg.open, true);
  assert.equal(quickBox._popoverOpen, false);
  cmdIn.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() {}, bubbles: true });
  assert.equal(cmdDlg.open, false);
  assert.equal(exDom.document.activeElement, trayQuickBtn);

  console.log('Batch 5 regressions passed (token-inspector WCAG + Desktop Alt+Q/Ctrl+K/?/tray)');
}

// Critic 1 two-sided regressions: throwing setPointerCapture + window pointerup,
// re-entrant bipolar detent, and early os:sync tint + child Aa setStoredPref.
{
  const makeClassList = (initial = []) => {
    const s = new Set(initial);
    return {
      add: (...a) => a.forEach((c) => s.add(c)),
      remove: (...a) => a.forEach((c) => s.delete(c)),
      contains: (c) => s.has(c),
      toggle: (c, f) => (f === undefined ? (s.has(c) ? (s.delete(c), false) : (s.add(c), true)) : (f ? s.add(c) : s.delete(c), Boolean(f))),
    };
  };
  // 1. window.js throwing setPointerCapture + window pointerup across resize, split-handle & titlebar drag
  const wDocLs = new Map(), wWinLs = new Map();
  const stage = { matches: (s) => s === '.desktop-screen', closest: (s) => (s === '.desktop-screen' ? stage : null), getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 800 }), querySelectorAll: () => [] };
  const modalWin = {
    tagName: 'DIV', dataset: {}, offsetWidth: 400, offsetHeight: 300,
    style: { props: {}, setProperty(k, v) { this.props[k] = v; }, left: '100px', top: '100px' },
    classList: makeClassList(['modal']),
    attributes: { 'data-drag': '', 'data-resize': '' },
    getAttribute(k) { return this.attributes[k] ?? null; },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    hasAttribute(k) { return k in this.attributes; },
    matches: (s) => s.split(',').some((p) => ['.modal[data-resize]', '[data-drag]', '[data-drag][data-resize]'].includes(p.trim())),
    closest: (s) => (s.includes('[data-drag]') || s.includes('.modal') ? modalWin : s === '.desktop-screen' ? stage : null),
    getBoundingClientRect: () => ({ left: parseFloat(modalWin.style.left) || 100, top: parseFloat(modalWin.style.top) || 100, width: parseFloat(modalWin.style.width) || 400, height: parseFloat(modalWin.style.height) || 300 }),
    querySelector: () => null, querySelectorAll: () => [],
  };
  const nwHandle = {
    classList: makeClassList(['window-resize']),
    getAttribute: (k) => (k === 'data-resize' ? 'nw' : null),
    matches: (s) => s.includes('.window-resize'),
    closest: (s) => (s.includes('window-resize') ? nwHandle : modalWin.closest(s)),
    setPointerCapture: () => { throw new Error('capture refused'); },
    addEventListener() {}, removeEventListener() {},
  };
  const modHdr = {
    classList: makeClassList(['modal-header']),
    matches: (s) => s.includes('.modal-header'),
    closest: (s) => (s.includes('modal-header') ? modHdr : s.includes('[data-drag]') ? modalWin : null),
    setPointerCapture: () => { throw new Error('capture refused'); },
    addEventListener() {}, removeEventListener() {},
  };
  const splitBox = { classList: makeClassList(['split']), style: { props: {}, setProperty(k, v) { this.props[k] = v; } }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 500, height: 200 }), querySelector: () => null };
  const splitH = {
    attrs: {}, classList: makeClassList(['split-handle']),
    matches: (s) => s.includes('.split-handle'),
    closest: (s) => (s === '.split-handle' ? splitH : s === '.split' ? splitBox : null),
    setAttribute(k, v) { this.attrs[k] = String(v); },
    setPointerCapture: () => { throw new Error('capture refused'); },
    addEventListener() {}, removeEventListener() {},
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/window.js', import.meta.url), 'utf8'), {
    document: {
      readyState: 'complete',
      documentElement: { clientWidth: 1000, clientHeight: 800, dataset: {} },
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!wDocLs.has(t)) wDocLs.set(t, []); wDocLs.get(t).push(fn); },
    },
    window: {
      addEventListener: (t, fn) => { if (!wWinLs.has(t)) wWinLs.set(t, []); wWinLs.get(t).push(fn); },
      removeEventListener: (t, fn) => { wWinLs.set(t, (wWinLs.get(t) || []).filter((f) => f !== fn)); },
    },
    Event: class { constructor(t) { this.type = t; } },
  });
  for (const fn of wDocLs.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerId: 11, clientX: 100, clientY: 100, target: nwHandle });
  for (const fn of [...(wWinLs.get('pointermove') || [])]) fn({ pointerId: 11, clientX: 80, clientY: 150 });
  for (const fn of [...(wWinLs.get('pointerup') || [])]) fn({ pointerId: 11 });
  assert.equal(parseFloat(modalWin.style.height) >= 160, true);
  assert.equal((wWinLs.get('pointermove') || []).length, 0);

  for (const fn of wDocLs.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerId: 12, clientX: 250, clientY: 50, target: splitH });
  for (const fn of [...(wWinLs.get('pointermove') || [])]) fn({ pointerId: 12, clientX: 300, clientY: 50 });
  for (const fn of [...(wWinLs.get('pointerup') || [])]) fn({ pointerId: 12 });
  assert.equal(splitBox.style.props['--split-size'], '60%');
  assert.equal((wWinLs.get('pointermove') || []).length, 0);

  for (const fn of wDocLs.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerId: 13, clientX: 150, clientY: 110, target: modHdr });
  for (const fn of [...(wWinLs.get('pointermove') || [])]) fn({ pointerId: 13, clientX: 200, clientY: 140 });
  for (const fn of [...(wWinLs.get('pointerup') || [])]) fn({ pointerId: 13 });
  assert.equal((wWinLs.get('pointermove') || []).length, 0);

  // 2. controls.js throwing setPointerCapture + window pointerup (knob & waveform) + re-entrant bipolar detent
  const cDocLs = new Map(), cWinLs = new Map();
  const knobIn = {
    type: 'range', min: '0', max: '100', step: '1', value: '20',
    style: { props: {}, setProperty(k, v) { this.props[k] = v; } },
    focus() {},
    dispatchEvent(e) { for (const fn of cDocLs.get(e.type) || []) fn({ target: this }); },
  };
  const knobHost = {
    classList: makeClassList(['knob']),
    style: { props: {}, setProperty(k, v) { this.props[k] = v; } },
    matches: (s) => s.includes('.knob'),
    closest: (s) => (s === '.knob' ? knobHost : null),
    querySelector: (s) => (s.includes('input') ? knobIn : null),
    setPointerCapture: () => { throw new Error('capture refused'); },
    addEventListener() {}, removeEventListener() {},
  };
  knobIn.closest = (s) => (s === '.knob' ? knobHost : null);
  knobIn.matches = (s) => s.includes('.knob input');
  const wfScrub = {
    type: 'range', min: '0', max: '100', value: '0',
    style: { props: {}, setProperty(k, v) { this.props[k] = v; } },
    focus() {},
    dispatchEvent(e) { for (const fn of cDocLs.get(e.type) || []) fn({ target: this }); },
  };
  const wfEl = {
    id: 'wfTest',
    dataset: {}, classList: makeClassList(['waveform', 'is-zoom-select']),
    style: { props: {}, setProperty(k, v) { this.props[k] = String(v); }, removeProperty(k) { delete this.props[k]; }, getPropertyValue: (k) => wfEl.style.props[k] || '' },
    getBoundingClientRect: () => ({ left: 0, width: 200 }),
    matches: (s) => s.includes('.waveform'),
    closest: (s) => (s === '.waveform.is-zoom-select' || s === '.waveform' ? wfEl : null),
    querySelector: (s) => (s.includes('input') ? wfScrub : null),
    querySelectorAll: () => [],
    dispatchEvent() {},
    setPointerCapture: () => { throw new Error('capture refused'); },
    addEventListener() {}, removeEventListener() {},
  };
  wfScrub.closest = (s) => (s === '.waveform' ? wfEl : null);
  let biCount = 0;
  const biSlider = {
    type: 'range', min: '-100', max: '100', step: '1', value: '3',
    style: { setProperty() {} },
    matches: (s) => s.includes('input.is-bipolar'),
    closest: () => null,
    dispatchEvent(e) {
      biCount++;
      for (const fn of cDocLs.get(e.type) || []) fn({ target: this });
    },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/controls.js', import.meta.url), 'utf8'), {
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    document: {
      documentElement: { classList: { add() {}, remove() {} } },
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!cDocLs.has(t)) cDocLs.set(t, []); cDocLs.get(t).push(fn); },
    },
    window: {
      addEventListener: (t, fn) => { if (!cWinLs.has(t)) cWinLs.set(t, []); cWinLs.get(t).push(fn); },
      removeEventListener: (t, fn) => { cWinLs.set(t, (cWinLs.get(t) || []).filter((f) => f !== fn)); },
    },
    Event: class { constructor(t) { this.type = t; } },
  });
  for (const fn of cDocLs.get('pointerdown') || []) fn({ button: 0, pointerId: 21, clientX: 0, clientY: 100, target: knobHost, preventDefault() {} });
  for (const fn of [...(cWinLs.get('pointermove') || [])]) fn({ pointerId: 21, clientX: 0, clientY: 70, preventDefault() {} });
  for (const fn of [...(cWinLs.get('pointerup') || [])]) fn({ pointerId: 21 });
  assert.equal(Number(knobIn.value) > 20, true);
  assert.equal((cWinLs.get('pointermove') || []).length, 0);

  for (const fn of cDocLs.get('pointerdown') || []) fn({ button: 0, pointerId: 22, clientX: 50, clientY: 10, target: wfEl, preventDefault() {} });
  for (const fn of [...(cWinLs.get('pointermove') || [])]) fn({ pointerId: 22, clientX: 100, clientY: 10, preventDefault() {} });
  for (const fn of [...(cWinLs.get('pointerup') || [])]) fn({ pointerId: 22 });
  assert.equal(wfEl.style.props['--zoom-from'], '0.25000');
  assert.equal(wfEl.style.props['--zoom-to'], '0.50000');
  assert.equal((cWinLs.get('pointermove') || []).length, 0);

  for (const fn of cDocLs.get('input') || []) fn({ target: biSlider });
  assert.equal(String(biSlider.value), '0');
  assert.equal(biCount, 1);

  // 3. prefs.js + theme-loader.js: early os:sync tint before deferred themes.json + child Aa setStoredPref
  let resolveFetch = null;
  const fetchWait = new Promise((r) => { resolveFetch = r; });
  const cWinLs2 = new Map(), cDocLs2 = new Map();
  const cStyles2 = {};
  const cAttrs2 = new Map();
  const cToP2 = [];
  const cHtml2 = {
    dataset: { theme: 'aqua' },
    style: { setProperty: (k, v) => { cStyles2[k] = v; }, removeProperty: (k) => { delete cStyles2[k]; } },
    setAttribute: (k, v) => cAttrs2.set(k, String(v)),
    getAttribute: (k) => (cAttrs2.has(k) ? cAttrs2.get(k) : null),
    removeAttribute: (k) => cAttrs2.delete(k),
    hasAttribute: (k) => cAttrs2.has(k),
    classList: makeClassList(),
  };
  const cLink2 = { getAttribute: (a) => (a === 'href' ? 'dist/aqua.css' : null), set href(v) {}, addEventListener(t, fn) { if (t === 'load') setTimeout(fn, 0); } };
  const fakeParent = { postMessage: (m) => cToP2.push(m) };
  const aaBtn = {
    dataset: { prefName: 'text-size', prefVal: 's' },
    closest: (s) => (s === '[data-pref-name]' ? aaBtn : null),
  };
  let popClick = null;
  const cPicker = {
    value: 'aqua', selectedIndex: 0, options: [], textContent: '',
    closest: (s) => (s === '.demo-topbar' ? {} : null),
    insertAdjacentElement() {}, addEventListener() {}, appendChild() {},
  };
  const childEarlyCtx = {
    URLSearchParams: class { constructor() {} get(k) { return k === 'embed' ? '1' : null; } },
    location: { search: '?embed=1', origin: 'https://example.com' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {} },
    fetch: () => fetchWait,
    matchMedia: () => ({ matches: false }),
    getComputedStyle: () => ({ backgroundColor: '#fff', backgroundImage: 'none', getPropertyValue: () => '' }),
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    Event: class { constructor(t) { this.type = t; } },
    setTimeout, clearTimeout,
    document: {
      readyState: 'complete',
      documentElement: cHtml2,
      head: { appendChild() {} },
      body: { appendChild() {} },
      createElement: () => ({
        appendChild() {}, style: {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => [],
        addEventListener(t, fn) { if (t === 'click') popClick = fn; },
      }),
      getElementById: (id) => (id === 'theme-link' ? cLink2 : id === 'theme-picker' ? cPicker : null),
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!cDocLs2.has(t)) cDocLs2.set(t, []); cDocLs2.get(t).push(fn); },
      dispatchEvent: (ev) => { for (const fn of [...(cDocLs2.get(ev.type) || [])]) fn(ev); },
    },
    window: {
      parent: fakeParent,
      addEventListener: (t, fn) => { if (!cWinLs2.has(t)) cWinLs2.set(t, []); cWinLs2.get(t).push(fn); },
      removeEventListener() {},
    },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), childEarlyCtx);
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/prefs.js', import.meta.url), 'utf8'), childEarlyCtx);
  for (const fn of cWinLs2.get('message') || []) {
    fn({ origin: 'https://example.com', source: fakeParent, data: { type: 'os:sync', theme: 'aqua', prefs: { density: 'compact' }, tint: { token: '--win7-glass', value: '#abcdef' } } });
  }
  assert.equal(cStyles2['--win7-glass'], '#abcdef');
  resolveFetch({ ok: true, json: () => Promise.resolve([{ slug: 'aqua', label: 'Aqua', category: 'os' }]) });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(cStyles2['--win7-glass'], '#abcdef');
  assert.equal(cAttrs2.get('data-density'), 'compact');
  assert.equal(typeof popClick, 'function');
  popClick({ target: aaBtn });
  await new Promise((r) => setTimeout(r, 15));
  assert.equal(cAttrs2.get('data-text-size'), 's');
  assert.equal(cAttrs2.get('data-density'), 'compact');
  assert.equal(cToP2[cToP2.length - 1]?.prefs?.density, 'compact');
  assert.equal(cToP2[cToP2.length - 1]?.prefs?.['text-size'], 's');
  console.log('Critic 1 two-sided regressions passed (capture/window cleanup, detent, early tint, child Aa)');
}

// Desktop window resize & un-maximize leave untouched CSS-positioned windows responsive,
// while clamping windows marked data-win-moved="1" after pointer drag/resize/snap.
{
  const makeClassList = (initial = []) => {
    const s = new Set(initial);
    return {
      add: (...a) => a.forEach((c) => s.add(c)),
      remove: (...a) => a.forEach((c) => s.delete(c)),
      contains: (c) => s.has(c),
      toggle: (c, f) => (f === undefined ? (s.has(c) ? (s.delete(c), false) : (s.add(c), true)) : (f ? s.add(c) : s.delete(c), Boolean(f))),
    };
  };
  const docLs = new Map(), winLs = new Map();
  const deskStage = {
    matches: (s) => s === '.desktop-screen',
    closest: (s) => (s === '.desktop-screen' ? deskStage : null),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 700 }),
    querySelector: () => null,
    querySelectorAll: () => [],
    appendChild() {},
  };
  const makeDeskWin = (initRect) => {
    const props = { '--x': 'calc(50% - 21rem)', '--y': '1.5rem', '--w': '42rem', '--h': '31rem' };
    const win = {
      tagName: 'SECTION',
      dataset: {},
      classList: makeClassList(['desktop-window']),
      attributes: {},
      children: [],
      parentElement: deskStage,
      style: {
        setProperty: (k, v) => { props[k] = v; },
        getPropertyValue: (k) => props[k] || '',
      },
      _props: props,
      getAttribute: (k) => (k in win.attributes ? win.attributes[k] : null),
      setAttribute: (k, v) => { win.attributes[k] = String(v); },
      hasAttribute: (k) => k in win.attributes,
      removeAttribute: (k) => { delete win.attributes[k]; },
      appendChild: (c) => { c.parentElement = win; win.children.push(c); return c; },
      matches: (s) => s.split(',').some((p) => p.trim() === '.desktop-window'),
      closest: (s) => (s === '.desktop-window' ? win : s === '.desktop-screen' ? deskStage : null),
      getBoundingClientRect: () => initRect(),
      querySelector: () => null,
      querySelectorAll: () => [],
    };
    const modal = {
      tagName: 'DIV',
      classList: makeClassList(['modal']),
      parentElement: win,
      matches: (s) => s.split(',').some((p) => p.trim() === '.modal'),
      closest: (s) => (s === '.modal' ? modal : win.closest(s)),
      querySelector: () => null,
    };
    const hdr = {
      tagName: 'DIV',
      classList: makeClassList(['modal-header']),
      parentElement: modal,
      matches: (s) => s.split(',').some((p) => p.trim() === '.modal-header'),
      closest: (s) => (s === '.modal-header' ? hdr : modal.closest(s)),
      setPointerCapture() {},
      addEventListener() {},
      removeEventListener() {},
    };
    const maxInput = {
      tagName: 'INPUT',
      checked: false,
      classList: makeClassList(['window-max']),
      parentElement: win,
      matches: (s) => s.split(',').some((p) => p.trim() === '.desktop-window > input.window-max' || p.trim() === '.window-max'),
      closest: (s) => (s === '.desktop-window' ? win : null),
    };
    return { win, hdr, maxInput };
  };
  let curStageW = 1000;
  deskStage.getBoundingClientRect = () => ({ left: 0, top: 0, width: curStageW, height: 700 });
  const untouched = makeDeskWin(() => ({ left: 164, top: 24, width: 672, height: 496 }));
  const moved = makeDeskWin(() => (moved.win.dataset.winMoved ? { left: 900, top: 50, width: 400, height: 300 } : { left: 100, top: 50, width: 400, height: 300 }));
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/window.js', import.meta.url), 'utf8'), {
    document: {
      readyState: 'complete',
      documentElement: { clientWidth: 1000, clientHeight: 700, dataset: {} },
      createElement: () => ({ classList: makeClassList(), style: { setProperty() {} }, setAttribute() {}, removeAttribute() {}, remove() {} }),
      querySelectorAll: (sel) => (sel.includes('.desktop-window') ? [untouched.win, moved.win] : []),
      addEventListener: (t, fn) => { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push(fn); },
    },
    window: {
      addEventListener: (t, fn) => { if (!winLs.has(t)) winLs.set(t, []); winLs.get(t).push(fn); },
      removeEventListener: (t, fn) => { winLs.set(t, (winLs.get(t) || []).filter((f) => f !== fn)); },
    },
    Event: class { constructor(t) { this.type = t; } },
  });

  // Resize while untouched -> untouched stays responsive with CSS calc() expressions
  curStageW = 800;
  for (const fn of winLs.get('resize') || []) fn();
  assert.equal(untouched.win._props['--x'], 'calc(50% - 21rem)');
  assert.equal(untouched.win._props['--w'], '42rem');

  // Un-maximize untouched window -> still preserves CSS expressions
  untouched.maxInput.checked = false;
  for (const fn of docLs.get('change') || []) fn({ target: untouched.maxInput });
  assert.equal(untouched.win._props['--x'], 'calc(50% - 21rem)');

  // Drag moved window via header -> sets dataset.winMoved = '1', and subsequent resize clamps it into stage
  curStageW = 1000;
  for (const fn of docLs.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerId: 31, clientX: 150, clientY: 60, target: moved.hdr });
  for (const fn of [...(winLs.get('pointermove') || [])]) fn({ pointerId: 31, clientX: 220, clientY: 90 });
  for (const fn of [...(winLs.get('pointerup') || [])]) fn({ pointerId: 31 });
  assert.equal(moved.win.dataset.winMoved, '1');
  curStageW = 800;
  for (const fn of winLs.get('resize') || []) fn();
  assert.equal(moved.win._props['--x'], '400px');

  // Double-tap on .desktop-window.is-dialog header must NOT maximize the dialog
  const dlg = makeDeskWin(() => ({ left: 200, top: 40, width: 460, height: 480 }));
  dlg.win.classList.add('is-dialog');
  for (const fn of docLs.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerId: 32, timeStamp: 1000, clientX: 250, clientY: 55, target: dlg.hdr });
  for (const fn of [...(winLs.get('pointerup') || [])]) fn({ pointerId: 32 });
  for (const fn of docLs.get('pointerdown') || []) fn({ isPrimary: true, button: 0, pointerId: 33, timeStamp: 1120, clientX: 252, clientY: 56, target: dlg.hdr });
  for (const fn of [...(winLs.get('pointerup') || [])]) fn({ pointerId: 33 });
  assert.equal(dlg.win.classList.contains('is-maximized'), false);
  assert.equal(dlg.maxInput.checked, false);

  // sw.js network-first code/CSS freshness, offline cache fallback, and static media SWR
  const swLs2 = new Map();
  const swPut = [];
  const swWaits = [];
  let online = true;
  const cachedMap = new Map([
    ['https://example.com/dist/winxp-luna.css', { ok: true, type: 'basic', tag: 'stale-css' }],
    ['https://example.com/assets/icons/pwa-192.png', { ok: true, type: 'basic', tag: 'cached-img' }],
  ]);
  vm.runInNewContext(fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), {
    URL,
    Response: class { constructor(b, o) { this.body = b; this.status = o?.status; this.ok = false; } static error() { return { ok: false, type: 'error', status: 0 }; } },
    Request: class { constructor(u) { this.url = u; } },
    self: { location: { origin: 'https://example.com' }, addEventListener: (t, fn) => swLs2.set(t, fn), skipWaiting() {}, clients: { claim() {} } },
    caches: {
      open: async () => ({ put: async (k) => { swPut.push(k); }, add: async () => {} }),
      match: async (k) => cachedMap.get(k),
      keys: async () => [],
    },
    fetch: async (req) => {
      if (!online) return Promise.reject(new Error('offline'));
      return { ok: true, type: 'basic', tag: req.url.endsWith('.png') ? 'fresh-img' : 'fresh-css', clone() { return this; } };
    },
  });
  let pCss;
  swLs2.get('fetch')({ request: { method: 'GET', mode: 'no-cors', url: 'https://example.com/dist/winxp-luna.css' }, respondWith: (p) => { pCss = p; }, waitUntil: (p) => swWaits.push(p) });
  const rCss = await pCss;
  assert.equal(rCss.tag, 'fresh-css');
  await Promise.all(swWaits);
  assert.ok(swPut.includes('https://example.com/dist/winxp-luna.css'));

  let pImg;
  swLs2.get('fetch')({ request: { method: 'GET', mode: 'no-cors', url: 'https://example.com/assets/icons/pwa-192.png' }, respondWith: (p) => { pImg = p; }, waitUntil: (p) => swWaits.push(p) });
  const rImg = await pImg;
  assert.equal(rImg.tag, 'cached-img');

  online = false;
  let pOffCss;
  swLs2.get('fetch')({ request: { method: 'GET', mode: 'no-cors', url: 'https://example.com/dist/winxp-luna.css' }, respondWith: (p) => { pOffCss = p; }, waitUntil() {} });
  const rOffCss = await pOffCss;
  assert.equal(rOffCss.tag, 'stale-css');

  console.log('Window resize responsiveness & winMoved clamp + sw.js network-first regressions passed');

  // Sub-theme chips with dist/themes.json { id, label } schema, applyTheme, and gallery embedded launch
  const osDocLs = new Map();
  const pkChanges = [];
  const osPkMock = {
    value: 'winxp-luna',
    options: [{ value: 'winxp-luna' }, { value: 'winxp-luna:olive' }, { value: 'aqua' }, { value: 'aqua:graphite' }],
    addEventListener() {},
    dispatchEvent(e) { pkChanges.push({ type: e.type, value: this.value }); },
  };
  const osHtml = { dataset: { theme: 'winxp-luna', variant: '' } };
  const makeMockNode = (tag = 'div') => {
    const el = {
      tagName: tag.toUpperCase(),
      className: '', classList: makeClassList(), style: { cssText: '' }, dataset: {}, attrs: {}, children: [], _ls: {},
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return this.attrs[k] ?? null; },
      removeAttribute(k) { delete this.attrs[k]; },
      remove() {},
      addEventListener(t, fn) { if (!this._ls[t]) this._ls[t] = []; this._ls[t].push(fn); },
      append(...args) { this.children.push(...args); },
      appendChild(c) { this.children.push(c); return c; },
      querySelector: () => null,
      querySelectorAll: () => [],
      closest(s) { return s.includes('button[data-os-theme]') && this.tagName === 'BUTTON' && this.dataset.osTheme ? this : null; },
    };
    return el;
  };
  const varBoxEl = makeMockNode('div');
  const varWrapEl = { hidden: true };
  const osBoxEl = makeMockNode('div');
  const spawnedChildren = [];
  const osStage = Object.assign(makeMockNode('main'), {
    getBoundingClientRect: () => ({ width: 1200, height: 760 }),
    appendChild: (node) => spawnedChildren.push(node),
  });
  const osTaskList = makeMockNode('ul');
  const osCtx = {
    localStorage: { getItem: () => null, setItem() {} },
    document: {
      documentElement: osHtml,
      getElementById: (id) => ({
        'theme-picker': osPkMock,
        'display-variants': varBoxEl,
        'display-variants-wrap': varWrapEl,
        'display-os-links': osBoxEl,
      }[id] || null),
      querySelector: (s) => (s === '.desktop-screen' ? osStage : s === '.taskbar-tasks' ? osTaskList : null),
      querySelectorAll: () => [],
      addEventListener: (t, fn) => { if (!osDocLs.has(t)) osDocLs.set(t, []); osDocLs.get(t).push(fn); },
      createElement: (tag) => makeMockNode(tag),
      createElementNS: () => makeMockNode('svg'),
    },
    window: {
      __ftlThemes: [
        { slug: 'winxp-luna', label: 'Windows XP', variants: [{ id: 'olive', label: 'Olive' }] },
        { slug: 'aqua', label: 'macOS Aqua', variants: [{ id: 'graphite', label: 'Graphite' }] },
      ],
      addEventListener() {},
      location: { pathname: '/gallery.html', origin: 'https://example.com' },
      ftlWindows: { init() {}, focus() {}, clamp() {} },
    },
    Event: class { constructor(t) { this.type = t; } },
    MutationObserver: class { observe() {} },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), osCtx);
  await Promise.resolve();

  // Verify { id, label } variant chips rendered cleanly with aria-pressed and delegated click
  assert.equal(varWrapEl.hidden, false);
  const oliveBtn = varBoxEl.children.find((b) => b.dataset.themeChip === 'winxp-luna:olive');
  assert.ok(oliveBtn && oliveBtn.textContent === 'Olive');
  assert.equal(varBoxEl.children[0].attrs['aria-pressed'], 'true');
  for (const fn of varBoxEl._ls.click || []) fn({ target: oliveBtn });
  assert.equal(osPkMock.value, 'winxp-luna:olive');
  assert.equal(osCtx.window.osDesktopApps.applyTheme('aqua', 'graphite'), true);
  assert.equal(osPkMock.value, 'aqua:graphite');
  assert.equal(pkChanges.length, 2);

  // On gallery.html: clicking desktop.html opens embedded window, clicking gallery.html (self) does not
  let prevDefDesk = false, prevDefSelf = false;
  const makeLinkEv = (href, setPrev) => ({
    button: 0, defaultPrevented: false, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false,
    preventDefault() { setPrev(); this.defaultPrevented = true; },
    target: {
      closest: (s) => (s.includes('.desktop a[href]') ? {
        getAttribute: (a) => (a === 'href' ? href : null),
        hasAttribute: () => false,
      } : null),
    },
  });
  for (const fn of osDocLs.get('click') || []) {
    fn(makeLinkEv('desktop.html', () => { prevDefDesk = true; }));
    fn(makeLinkEv('gallery.html', () => { prevDefSelf = true; }));
  }
  assert.equal(prevDefDesk, true);
  assert.equal(prevDefSelf, false);
  assert.equal(spawnedChildren[0]?.dataset?.appHref, 'desktop.html');
  console.log('In-OS { id, label } sub-theme chips & gallery embedded launch unit checks passed');
}

// Two-sided touch press-and-hold right-click: context-menu.js + window.js round trip
{
  const timers = new Map();
  let nextTimerId = 1;
  let clockMs = 10000;
  const FakeDate = class extends Date {
    static now() { return clockMs; }
  };
  const docCaps = new Map();
  const docBubbles = new Map();
  const iconListeners = new Map();
  const attrs = new Map();
  const makeClassList = () => {
    const s = new Set();
    return { add: (...xs) => xs.forEach((x) => s.add(x)), remove: (...xs) => xs.forEach((x) => s.delete(x)), toggle: (k, f) => (f === undefined ? (s.has(k) ? (s.delete(k), false) : (s.add(k), true)) : (f ? s.add(k) : s.delete(k), !!f)), contains: (k) => s.has(k) };
  };
  let menuShown = false;
  let dispatchedCtxCount = 0;
  const radioInput = { type: 'radio', checked: false };
  const iconEl = {
    dataset: { app: 'winamp' },
    classList: makeClassList(),
    style: { setProperty(k, v) { this[k] = v; } },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    addEventListener(t, fn) { if (!iconListeners.has(t)) iconListeners.set(t, []); iconListeners.get(t).push(fn); },
    removeEventListener(t, fn) {
      const xs = iconListeners.get(t);
      if (xs) iconListeners.set(t, xs.filter((f) => f !== fn));
    },
    querySelector: (s) => (s.includes('radio') ? radioInput : null),
    closest(s) {
      if (s.includes('.desktop-icon')) return iconEl;
      if (s.includes('.desktop-screen > .desktop-icons')) return iconEl;
      if (s.includes('.desktop-screen')) return deskStage;
      return null;
    },
    getBoundingClientRect: () => ({ left: 40, top: 60, width: 64, height: 64 }),
    dispatchEvent(ev) {
      if (ev.type === 'contextmenu') {
        dispatchedCtxCount += 1;
        for (const fn of docBubbles.get('contextmenu') || []) fn(ev);
      }
      return true;
    },
  };
  const headerAttrs = new Map();
  const headerListeners = new Map();
  const winOpenInput = { type: 'checkbox', checked: true };
  const winModal = { style: {}, querySelector: () => null, getBoundingClientRect: () => ({ left: 100, top: 80, width: 420, height: 320 }), offsetWidth: 420, offsetHeight: 320 };
  const deskWin = {
    style: { left: '100px', top: '80px', width: '420px', height: '320px', zIndex: '10', setProperty(k, v) { this[k] = v; } },
    dataset: {},
    classList: makeClassList(),
    matches: (s) => s.includes('.desktop-window'),
    querySelector: (s) => (s === '.modal' ? winModal : s === '.window-open' ? winOpenInput : null),
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 100, top: 80, width: 420, height: 320 }),
    closest: (s) => (s.includes('.desktop-window') ? deskWin : s.includes('.desktop-screen') ? deskStage : null),
  };
  winModal.parentElement = deskWin;
  winModal.matches = (s) => s.includes('.modal');
  const winHeader = {
    style: {},
    parentElement: winModal,
    setAttribute(k, v) { headerAttrs.set(k, String(v)); },
    removeAttribute(k) { headerAttrs.delete(k); },
    addEventListener(t, fn) { if (!headerListeners.has(t)) headerListeners.set(t, []); headerListeners.get(t).push(fn); },
    removeEventListener(t, fn) {
      const xs = headerListeners.get(t);
      if (xs) headerListeners.set(t, xs.filter((f) => f !== fn));
    },
    setPointerCapture() {},
    releasePointerCapture() {},
    closest: (s) => (s.includes('.modal-header') ? winHeader : s.includes('.desktop-window') ? deskWin : null),
  };
  const deskStage = {
    classList: makeClassList(),
    style: {},
    getBoundingClientRect: () => ({ left: 0, top: 28, width: 1280, height: 740 }),
    querySelector: () => null,
    querySelectorAll: (s) => (s === '.desktop-icon' ? [iconEl] : s === '.desktop-window' ? [deskWin] : []),
    appendChild() {},
    closest: (s) => (s.includes('.desktop-screen') ? deskStage : null),
  };
  let dynMenuShown = false;
  const makeMenuNode = (id, onToggle) => ({
    id,
    style: { setProperty(k, v) { this[k] = v; } },
    dataset: {},
    children: [],
    className: '',
    innerHTML: '',
    showPopover() { onToggle(true); },
    hidePopover() { onToggle(false); },
    matches: (s) => (s === ':popover-open' ? (id === 'os-ctx-menu' ? dynMenuShown : menuShown) : false),
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 180, height: 140 }),
    addEventListener() {},
    setAttribute() {},
    removeAttribute() {},
    appendChild(c) { this.children.push(c); },
    replaceChildren(...xs) { this.children = xs; },
    closest: (s) => (s.includes('#desk-context-menu') || s.includes('#os-ctx-menu') ? deskMenu : null),
  });
  const deskMenu = makeMenuNode('desk-context-menu', (v) => { menuShown = v; });
  const dynMenu = makeMenuNode('os-ctx-menu', (v) => { dynMenuShown = v; });
  const ctx = {
    Date: FakeDate,
    setTimeout(fn) { const id = nextTimerId++; timers.set(id, fn); return id; },
    clearTimeout(id) { timers.delete(id); },
    MouseEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); this.defaultPrevented = false; } preventDefault() { this.defaultPrevented = true; } stopPropagation() {} },
    navigator: { vibrate() {} },
    document: {
      readyState: 'complete',
      documentElement: { clientWidth: 1280, clientHeight: 800, dataset: { theme: 'blue-future' } },
      body: { appendChild() {} },
      getElementById: (id) => (id === 'desk-context-menu' ? deskMenu : id === 'os-ctx-menu' ? dynMenu : null),
      createElement: () => makeMenuNode('created', () => {}),
      querySelector: (s) => (s === '.desktop-screen' ? deskStage : s === '.desktop-icon' ? iconEl : s === '.desktop-window' ? deskWin : null),
      querySelectorAll: (s) => {
        if (s === '.desktop-icon') return [iconEl];
        if (s === '.desktop-window') return [deskWin];
        if (s === '.desktop-window > .modal > .modal-header') return [winHeader];
        return [];
      },
      addEventListener(t, fn, opts) {
        const cap = typeof opts === 'boolean' ? opts : Boolean(opts && opts.capture);
        const m = cap ? docCaps : docBubbles;
        if (!m.has(t)) m.set(t, []);
        m.get(t).push(fn);
      },
    },
    window: {
      innerWidth: 1280,
      innerHeight: 800,
      location: { href: 'http://localhost/desktop.html' },
      getSelection: () => ({ toString: () => '' }),
    },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/context-menu.js', import.meta.url), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/window.js', import.meta.url), 'utf8'), ctx);
  ctx.window.ftlWindows.init();

  const fireDoc = (t, ev) => {
    for (const fn of docCaps.get(t) || []) fn(ev);
    for (const fn of docBubbles.get(t) || []) fn(ev);
  };
  const fireIcon = (t, ev) => {
    fireDoc(t, ev);
    for (const fn of (iconListeners.get(t) || []).slice()) fn(ev);
  };
  const flushTimers = () => {
    for (const [id, fn] of Array.from(timers.entries())) { timers.delete(id); fn(); }
  };

  // Scenario A: touch pointerdown -> hold (460ms) -> pointerup opens menu after release & suppresses click
  fireIcon('pointerdown', { pointerId: 11, pointerType: 'touch', isPrimary: true, button: 0, clientX: 60, clientY: 80, target: iconEl });
  assert.equal(timers.size > 0, true);
  flushTimers();
  assert.equal(iconEl.dataset.ctxHold, 'ready');
  assert.equal(ctx.window.osContextMenu.isLongPressActive(), true);
  assert.equal(dynMenuShown, false, 'menu must defer until pointerup to avoid popover light-dismiss');

  fireIcon('pointerup', { pointerId: 11, pointerType: 'touch', clientX: 60, clientY: 80, target: iconEl });
  assert.equal((iconListeners.get('pointermove') || []).length, 0);
  assert.equal(dynMenuShown, false, 'menu defers 0ms macrotask after pointerup');
  flushTimers();
  assert.equal(dynMenuShown, true);
  assert.equal(dynMenu.children.length > 0, true);
  assert.equal(iconEl.dataset.ctxHold, undefined);

  let clickPrevented = false, clickStopped = false;
  for (const fn of docCaps.get('click') || []) {
    fn({ type: 'click', target: iconEl, clientX: 60, clientY: 80, preventDefault() { clickPrevented = true; }, stopPropagation() {}, stopImmediatePropagation() { clickStopped = true; } });
  }
  assert.equal(clickPrevented, true);
  assert.equal(clickStopped, true);

  // Scenario B: move >10px cancels hold, and multi-touch cancels hold
  dynMenuShown = false;
  fireIcon('pointerdown', { pointerId: 12, pointerType: 'touch', isPrimary: true, button: 0, clientX: 70, clientY: 90, target: iconEl });
  assert.equal(ctx.window.osContextMenu.isLongPressActive(), false);
  fireIcon('pointermove', { pointerId: 12, pointerType: 'touch', clientX: 90, clientY: 90, target: iconEl });
  assert.equal(timers.size, 0);
  fireIcon('pointerup', { pointerId: 12, pointerType: 'touch', clientX: 90, clientY: 90, target: iconEl });
  flushTimers();
  assert.equal(dynMenuShown, false);

  fireIcon('pointerdown', { pointerId: 13, pointerType: 'touch', isPrimary: true, button: 0, clientX: 70, clientY: 90, target: iconEl });
  fireDoc('pointerdown', { pointerId: 14, pointerType: 'touch', isPrimary: false, button: 0, clientX: 110, clientY: 90, target: iconEl });
  assert.equal(timers.size, 0);
  fireIcon('pointerup', { pointerId: 13, pointerType: 'touch', clientX: 70, clientY: 90, target: iconEl });
  fireDoc('pointerup', { pointerId: 14, pointerType: 'touch', clientX: 110, clientY: 90, target: iconEl });

  // Scenario C: touch drag threshold on window header ignores <10px jitter & crossing >=10px cancels hold
  const fireHeader = (t, ev) => {
    fireDoc(t, ev);
    for (const fn of (headerListeners.get(t) || []).slice()) fn(ev);
  };
  fireDoc('pointerdown', { pointerId: 15, pointerType: 'touch', isPrimary: true, button: 0, timeStamp: 500, clientX: 150, clientY: 90, target: winHeader, preventDefault() {} });
  fireHeader('pointermove', { pointerId: 15, pointerType: 'touch', clientX: 158, clientY: 90, target: winHeader });
  assert.equal(deskWin.classList.contains('is-dragging'), false, '<10px touch header move must not start drag');
  fireHeader('pointermove', { pointerId: 15, pointerType: 'touch', clientX: 162, clientY: 90, target: winHeader });
  assert.equal(deskWin.classList.contains('is-dragging'), true, '>=10px touch header move must start drag');
  assert.notEqual(deskWin.style['--x'], undefined);
  flushTimers();
  assert.equal(ctx.window.osContextMenu.isLongPressActive(), false, 'dragging >=10px must cancel pending long-press');
  fireHeader('pointerup', { pointerId: 15, pointerType: 'touch', clientX: 162, clientY: 90, target: winHeader });

  // Scenario D: pressing and holding first must not block the drag of an icon or a window, and no menu follows
  dynMenuShown = false;
  fireIcon('pointerdown', { pointerId: 16, pointerType: 'touch', isPrimary: true, button: 0, clientX: 60, clientY: 80, target: iconEl });
  flushTimers();
  assert.equal(ctx.window.osContextMenu.isLongPressActive(), true);
  fireIcon('pointermove', { pointerId: 16, pointerType: 'touch', clientX: 120, clientY: 130, target: iconEl });
  assert.equal(iconEl.classList.contains('is-dragging'), true, 'hold then drag must move the icon');
  fireIcon('pointerup', { pointerId: 16, pointerType: 'touch', clientX: 120, clientY: 130, target: iconEl });
  assert.equal((iconListeners.get('pointermove') || []).length, 0);
  flushTimers();
  assert.equal(dynMenuShown, false);

  fireDoc('pointerdown', { pointerId: 17, pointerType: 'touch', isPrimary: true, button: 0, timeStamp: 2000, clientX: 150, clientY: 90, target: winHeader, preventDefault() {} });
  flushTimers();
  fireHeader('pointermove', { pointerId: 17, pointerType: 'touch', clientX: 180, clientY: 110, target: winHeader });
  assert.equal(deskWin.classList.contains('is-dragging'), true, 'hold then drag must move the window');
  // The header takes the touch over from the title text it started on: the drag goes on.
  fireHeader('lostpointercapture', { type: 'lostpointercapture', pointerId: 17, target: iconEl });
  assert.equal(deskWin.classList.contains('is-dragging'), true, 'capture handover must not end the drag');
  fireHeader('pointerup', { pointerId: 17, pointerType: 'touch', clientX: 180, clientY: 110, target: winHeader });
  assert.equal(deskWin.classList.contains('is-dragging'), false);
  flushTimers();
  assert.equal(dynMenuShown, false);
  console.log('Two-sided touch long-press context menu and window drag threshold checks passed');
}

// winamp.js: EQ presets, clamping, spline SVG, time format, playlist & transport checks
{
  const revokedUrls = [];
  const docLs = new Map();
  const winCtx = {
    URL: { revokeObjectURL: (u) => revokedUrls.push(u) },
    setInterval: () => 1,
    clearInterval() {},
    document: {
      readyState: 'loading',
      documentElement: { getAttribute: () => null },
      addEventListener(t, fn) { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push(fn); },
      getElementById: () => null,
      querySelectorAll: () => [],
    },
    window: { addEventListener() {}, matchMedia: () => ({ matches: true }) },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../assets/js/winamp.js', import.meta.url), 'utf8'), winCtx);
  const wa = winCtx.window.osWinamp;
  assert.equal(wa.BAND_FREQS.length, 10);
  assert.equal(Object.keys(wa.PRESETS).length, 12);
  assert.equal(wa.applyPreset('Rock'), true);
  assert.equal(wa.getState().preset, 'Rock');
  assert.equal(wa.getState().eqGains[0], 5);

  wa.setEqGain(0, 99);
  assert.equal(wa.getState().eqGains[0], 12);
  assert.equal(wa.getState().preset, 'Custom');
  wa.setPreamp(-99);
  assert.equal(wa.getState().preamp, -12);

  const curve = wa.eqSplinePath(wa.getState().eqGains, 114, 34);
  assert.ok(curve.line.startsWith('M ') && curve.line.includes(' C ') && curve.area.endsWith(' Z'));
  assert.equal(wa.formatTime(65, false, 120), '01:05');
  assert.equal(wa.formatTime(65, true, 120), '-00:55');

  assert.equal(wa.getState().trackCount, 4);
  assert.equal(wa.addTracks([{ title: 'Custom Wave', duration: 90, url: 'blob:http://localhost/custom-1' }]), 5);
  wa.playTrack(4);
  assert.equal(wa.getState().status, 'playing');
  assert.equal(wa.getState().currentIndex, 4);
  wa.removeTrack(0);
  assert.equal(wa.getState().trackCount, 4);
  assert.equal(wa.getState().currentIndex, 3, 'removing earlier track must keep currentIndex on Custom Wave');
  wa.pause();
  assert.equal(wa.getState().status, 'paused');
  wa.stop();
  assert.equal(wa.getState().status, 'stopped');
  wa.next();
  assert.equal(wa.getState().currentIndex, 0);
  wa.removeTrack(3);
  assert.equal(revokedUrls.includes('blob:http://localhost/custom-1'), true);
  assert.equal(wa.getState().trackCount, 3);
  wa.addTracks([{ title: 'Temp Blob', duration: 60, url: 'blob:http://localhost/custom-2' }]);
  wa.resetPlaylist();
  assert.equal(revokedUrls.includes('blob:http://localhost/custom-2'), true);
  assert.equal(wa.getState().trackCount, 4);
  console.log('winamp.js EQ, spline, transport, and playlist unit checks passed');
}

// Start Menu right-click, 1.5s XP boot hold, non-scrollable os:size round-trip, Browser, Cmd, and Task Manager checks
await (async () => {
  const makeClassList = () => {
    const s = new Set();
    return {
      add: (...a) => a.forEach((c) => s.add(c)),
      remove: (...a) => a.forEach((c) => s.delete(c)),
      contains: (c) => s.has(c),
      toggle: (c, f) => (f === undefined ? (s.has(c) ? (s.delete(c), false) : (s.add(c), true)) : (f ? (s.add(c), true) : (s.delete(c), false))),
    };
  };
  // 1. boot.js 1.5s hold under winxp-luna + instant bypass under reduced motion
  {
    const docLs = new Map();
    const timers = [];
    let nowMs = 1000;
    const screen = { hidden: false, getAttribute: () => null };
    const html = { dataset: { theme: 'winxp-luna' } };
    const dispatched = [];
    const ctx = {
      Date: { now: () => nowMs },
      setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
      Event: class { constructor(t) { this.type = t; } },
      window: { matchMedia: () => ({ matches: false }) },
      document: {
        documentElement: html,
        querySelector: (s) => (s.includes('splash') ? screen : { setAttribute() {}, removeAttribute() {} }),
        addEventListener: (t, fn, opts) => docLs.set(t, { fn, opts }),
        dispatchEvent: (ev) => { dispatched.push(ev.type); docLs.get(ev.type)?.fn?.(ev); },
      },
    };
    vm.runInNewContext(fs.readFileSync(new URL('../assets/js/boot.js', import.meta.url), 'utf8'), ctx);
    nowMs = 1050;
    ctx.window.ftlAppReady();
    assert.equal(screen.hidden, false, 'XP boot screen must remain visible until 1500ms hold finishes');
    assert.equal(timers.length, 1);
    assert.equal(timers[0].ms, 1450);
    timers[0].fn();
    assert.equal(screen.hidden, true);
    assert.equal(html.dataset.appReady, '');
    assert.ok(dispatched.includes('ftl:boot-dismissed'));

    // Reduced motion dismisses synchronously
    const rTimers = [];
    const rScreen = { hidden: false, getAttribute: () => null };
    const rCtx = {
      Date: { now: () => 1000 },
      setTimeout: (fn, ms) => { rTimers.push({ fn, ms }); },
      Event: class { constructor(t) { this.type = t; } },
      window: { matchMedia: () => ({ matches: true }) },
      document: {
        documentElement: { dataset: { theme: 'winxp-luna' } },
        querySelector: (s) => (s.includes('splash') ? rScreen : null),
        addEventListener: (t, fn, opts) => docLs.set(`r:${t}`, { fn, opts }),
        dispatchEvent: (ev) => docLs.get(`r:${ev.type}`)?.fn?.(ev),
      },
    };
    vm.runInNewContext(fs.readFileSync(new URL('../assets/js/boot.js', import.meta.url), 'utf8'), rCtx);
    rCtx.window.ftlAppReady();
    assert.equal(rScreen.hidden, true, 'reduced-motion must dismiss XP splash synchronously');
    assert.equal(rTimers.length, 0);
  }

  // 2. context-menu.js: Start Menu right-click opens popover="manual", builds actions & touch long-press works
  {
    const docLs = new Map();
    const attrs = new Map();
    const makeNode = (tag = 'div', id = '') => {
      const nodeAttrs = new Map();
      const children = [];
      const ls = new Map();
      let textVal = '';
      return {
        tagName: tag.toUpperCase(),
        id,
        children,
        dataset: {},
        style: { setProperty() {}, removeProperty() {} },
        classList: makeClassList(),
        parentElement: null,
        hidden: false,
        get textContent() { return textVal; },
        set textContent(v) { textVal = String(v ?? ''); if (!textVal) children.length = 0; },
        setAttribute: (k, v) => nodeAttrs.set(k, String(v)),
        getAttribute: (k) => (nodeAttrs.has(k) ? nodeAttrs.get(k) : null),
        hasAttribute: (k) => nodeAttrs.has(k),
        addEventListener: (t, fn) => { if (!ls.has(t)) ls.set(t, []); ls.get(t).push(fn); },
        click() { for (const fn of ls.get('click') || []) fn({ target: this, preventDefault() {} }); },
        removeEventListener() {},
        appendChild(ch) { ch.parentElement = this; children.push(ch); return ch; },
        append(...chs) { chs.forEach((c) => this.appendChild(c)); },
        insertBefore(n, ref) { n.parentElement = this; const i = children.indexOf(ref); if (i >= 0) children.splice(i, 0, n); else children.push(n); },
        contains(n) { return n === this || children.some((c) => c.contains?.(n)); },
        querySelector: () => null,
        querySelectorAll: () => [],
        focus() {},
        matches: (s) => (s.includes('popover-open') ? attrs.get(`${id}:open`) === '1' : false),
        showPopover() { attrs.set(`${id}:open`, '1'); },
        hidePopover() { attrs.set(`${id}:open`, '0'); },
        getBoundingClientRect: () => ({ left: 10, top: 10, width: 180, height: 140 }),
        cloneNode() { return makeNode(tag); },
      };
    };

    const startMenu = makeNode('div', 'start-menu');
    startMenu.classList.add('start-menu');
    const progList = makeNode('ul', '');
    progList.classList.add('start-menu-programs');
    const allLi = makeNode('li', '');
    allLi.classList.add('has-submenu', 'start-menu-all');
    const subMenu = makeNode('ul', '');
    const dashLi = makeNode('li', '');
    const dashAnchor = makeNode('a', '');
    dashAnchor.setAttribute('role', 'menuitem');
    dashAnchor.setAttribute('href', 'dashboard.html?theme=winxp-luna');
    dashAnchor.textContent = 'Analytics dashboard';
    dashLi.appendChild(dashAnchor);
    subMenu.appendChild(dashLi);
    allLi.appendChild(subMenu);
    progList.appendChild(allLi);
    startMenu.appendChild(progList);

    const desktopIcons = makeNode('div', 'desktop-icons');
    desktopIcons.querySelectorAll = () => desktopIcons.children;
    const ctxMenu = makeNode('ul', 'os-ctx-menu');
    const ctxTimers = [];

    const matchEl = (el, sel) => {
      if (!sel) return false;
      if (sel.includes('#os-ctx-menu') && el === ctxMenu) return true;
      if (sel.includes('.start-menu [role="menuitem"]') && el === dashAnchor) return true;
      if (sel.includes('.start-menu') && el === startMenu) return true;
      if (sel.includes('EXCLUDE') && el === startMenu) return true;
      return false;
    };
    const wireClosest = (el, map) => {
      el.closest = (s) => {
        for (const [k, v] of map) {
          if (s.split(',').some((part) => part.trim() && (k.includes(part.trim()) || part.trim().includes(k)))) return v;
        }
        return matchEl(el, s) ? el : null;
      };
    };
    wireClosest(dashAnchor, [
      ['.start-menu [role="menuitem"]', dashAnchor],
      ['.start-menu', startMenu],
      ['li', dashLi],
    ]);
    wireClosest(startMenu, [['.start-menu', startMenu]]);
    wireClosest(ctxMenu, [['#os-ctx-menu', ctxMenu]]);

    let dynMenuCreated = null;
    const cmOpenedUrls = [];
    const cmCtx = {
      innerWidth: 1024,
      innerHeight: 768,
      setTimeout: (fn) => { ctxTimers.push(fn); return ctxTimers.length; },
      clearTimeout() {},
      Event: class { constructor(t) { this.type = t; } },
      document: {
        documentElement: { dataset: { theme: 'winxp-luna' } },
        activeElement: dashAnchor,
        body: { appendChild(el) { dynMenuCreated = el; } },
        createElement: (tag) => makeNode(tag, ''),
        createElementNS: (_ns, tag) => makeNode(tag, ''),
        getElementById: (id) => (id === 'os-ctx-menu' ? dynMenuCreated : (id === 'start-menu' ? startMenu : null)),
        querySelector: (s) => {
          if (s.includes('.desktop-icons')) return desktopIcons;
          if (s.includes('.start-menu-programs')) return progList;
          if (s.includes('#start-menu')) return startMenu;
          return null;
        },
        querySelectorAll: () => [],
        addEventListener: (t, fn, cap) => { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push({ fn, cap }); },
        removeEventListener() {},
      },
      window: { innerWidth: 1024, innerHeight: 768, getSelection: () => ({ toString: () => '' }), open(u) { cmOpenedUrls.push(u); } },
      navigator: { clipboard: { writeText() {} } },
    };
    // Ensure excluded start-menu selector triggers when testing touch exclusion check
    startMenu.showPopover();
    const origClosest = dashAnchor.closest;
    dashAnchor.closest = (s) => {
      if (s.includes('.start-menu') && s.includes('.context-menu')) return startMenu;
      return origClosest(s);
    };

    vm.runInNewContext(fs.readFileSync(new URL('../assets/js/context-menu.js', import.meta.url), 'utf8'), cmCtx);
    const fireDoc = (type, ev) => { for (const h of docLs.get(type) || []) h.fn(ev); };
    let prevented = false;
    fireDoc('contextmenu', { target: dashAnchor, clientX: 90, clientY: 120, preventDefault() { prevented = true; }, stopPropagation() {} });
    assert.equal(prevented, true);
    assert.ok(dynMenuCreated, 'right-clicking Start Menu item must build #os-ctx-menu');
    assert.equal(dynMenuCreated.getAttribute('popover'), 'manual', 'menu opened inside Start Menu must use popover=manual so Start Menu stays open');
    const labels = dynMenuCreated.children.map((li) => li.children[0]?.textContent).filter(Boolean);
    assert.ok(labels.some((l) => l.includes('Open "Analytics dashboard"')));
    assert.ok(labels.includes('Open in Web Browser'));
    assert.ok(labels.includes('Create Desktop Shortcut'));
    assert.ok(labels.includes('Properties'));

    // Creating a shortcut normalizes '?theme=...' to canonical dashboard.html and deduplicates
    const createBtn = dynMenuCreated.children.find((li) => li.children[0]?.textContent === 'Create Desktop Shortcut')?.children[0];
    createBtn?.click?.();
    assert.equal(desktopIcons.children.length, 1, 'Create Desktop Shortcut should append one desktop icon');
    assert.equal(desktopIcons.children[0].dataset.appLaunch, 'dashboard.html', 'shortcut data-app-launch must strip query params');
    fireDoc('contextmenu', { target: dashAnchor, clientX: 90, clientY: 120, preventDefault() {}, stopPropagation() {} });
    const labelsAfter = dynMenuCreated.children.map((li) => li.children[0]?.textContent).filter(Boolean);
    assert.ok(labelsAfter.includes('On Desktop'), 'existing shortcut must be deduplicated as On Desktop');

    // Touch long-press on Start Menu item schedules hold timer
    fireDoc('pointerdown', { pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: 80, clientY: 120, target: dashAnchor });
    assert.equal(ctxTimers.length, 1, 'touch long-press must schedule timer for .start-menu [role="menuitem"]');
    fireDoc('pointerup', { pointerId: 77, pointerType: 'touch', isPrimary: true, clientX: 80, clientY: 120, target: dashAnchor });
    cmCtx.window.osContextMenu.close();
    assert.equal(dynMenuCreated.getAttribute('popover'), 'auto', 'closing manual menu restores popover=auto');

    // External https:// Start Menu desktop shortcut sets data-external-href and supports Open / Open in New Tab
    const extLi = makeNode('li', '');
    const extAnchor = makeNode('a', '');
    extAnchor.setAttribute('role', 'menuitem');
    extAnchor.setAttribute('href', 'https://example.org/help');
    extAnchor.textContent = 'Help & Support';
    extLi.appendChild(extAnchor);
    subMenu.appendChild(extLi);
    extAnchor.closest = (s) => {
      if (s.includes('.start-menu') && s.includes('.context-menu')) return startMenu;
      for (const [k, v] of [['.start-menu [role="menuitem"]', extAnchor], ['.start-menu', startMenu], ['li', extLi]]) {
        if (s.split(',').some((part) => part.trim() && (k.includes(part.trim()) || part.trim().includes(k)))) return v;
      }
      return matchEl(extAnchor, s) ? extAnchor : null;
    };
    fireDoc('contextmenu', { target: extAnchor, clientX: 90, clientY: 120, preventDefault() {}, stopPropagation() {} });
    dynMenuCreated.children.find((li) => li.children[0]?.textContent === 'Create Desktop Shortcut')?.children[0]?.click?.();
    const extIcon = desktopIcons.children[1];
    assert.equal(extIcon?.dataset?.externalHref, 'https://example.org/help', 'external shortcut must record data-external-href');
    extIcon.closest = (s) => (s.includes('.desktop-icon') ? extIcon : null);
    extIcon.querySelector = (s) => (s === 'span' ? extIcon.children[0]?.children?.[2] || null : null);
    fireDoc('contextmenu', { target: extIcon, clientX: 120, clientY: 140, preventDefault() {}, stopPropagation() {} });
    const extNewTabBtn = dynMenuCreated.children.find((li) => li.children[0]?.textContent === 'Open in New Tab')?.children[0];
    assert.ok(extNewTabBtn, 'external desktop shortcut context menu must include Open in New Tab');
    extNewTabBtn.click();
    assert.equal(cmOpenedUrls[0], 'https://example.org/help', 'Open in New Tab should launch external shortcut URL');
  }

  // 3. Two-sided os:measure / os:size round-trip (theme-loader.js <-> desktop-apps.js)
  {
    const winFitCalls = [];
    const docLs = new Map();
    const winLs = new Map();
    const frameContentLs = [];
    const makeEl = (tag = 'div', id = '') => {
      const attrs = new Map();
      const children = [];
      const ls = new Map();
      const styleMap = new Map();
      return {
        tagName: tag.toUpperCase(),
        id,
        children,
        dataset: {},
        className: '',
        classList: makeClassList(),
        offsetWidth: 460,
        offsetHeight: 360,
        clientWidth: 452,
        clientHeight: 320,
        scrollWidth: 452,
        scrollHeight: 320,
        style: {
          setProperty: (k, v) => styleMap.set(k, v),
          getPropertyValue: (k) => styleMap.get(k) || '',
          removeProperty: (k) => styleMap.delete(k),
        },
        contentWindow: null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
        hasAttribute: (k) => attrs.has(k),
        removeAttribute: (k) => attrs.delete(k),
        appendChild(ch) { children.push(ch); return ch; },
        append(...chs) { chs.forEach((c) => children.push(c)); },
        addEventListener(t, fn) {
          if (tag === 'iframe' && t === 'load') frameContentLs.push(fn);
          if (!ls.has(t)) ls.set(t, []);
          ls.get(t).push(fn);
        },
        remove() {},
        querySelector: (s) => {
          if (s.includes('iframe.app-window-frame')) return createdFrame;
          return null;
        },
        querySelectorAll: () => [],
        getBoundingClientRect: () => ({ left: 10, top: 10, width: 460, height: 360 }),
        dispatchEvent() {},
        focus() {},
      };
    };

    let createdWin = null;
    let createdFrame = null;
    const stage = makeEl('main', 'desk-stage');
    stage.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1200, height: 740 });
    const taskbar = makeEl('ul', 'taskbar-tasks');
    const appsMap = new Map();

    const pCtx = {
      URLSearchParams: class { constructor() { this._m = new Map(); } set(k, v) { this._m.set(k, v); } delete(k) { this._m.delete(k); } toString() { return 'embed=1&theme=winxp-luna&win=w1'; } },
      CSS: { escape: (s) => String(s) },
      document: {
        documentElement: { dataset: { theme: 'winxp-luna' } },
        body: makeEl('body'),
        createElement: (tag) => {
          const el = makeEl(tag, '');
          if (tag === 'section') { createdWin = el; appsMap.set('win', el); }
          if (tag === 'iframe') createdFrame = el;
          return el;
        },
        createElementNS: (_ns, tag) => makeEl(tag, ''),
        getElementById: () => null,
        querySelector: (s) => {
          if (s.includes('.desktop-screen')) return stage;
          if (s.includes('.taskbar-tasks')) return taskbar;
          if (s.includes('[data-app-href')) return null;
          return null;
        },
        querySelectorAll: () => [],
        addEventListener(t, fn) { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push(fn); },
      },
      window: {
        location: { origin: 'https://example.com', pathname: '/desktop.html' },
        ftlWindows: {
          init() {}, focus() {}, clamp() {},
          stageBounds: () => ({ left: 0, top: 0, width: 1200, height: 740 }),
          isHomeMode: () => false,
          fitToContent: (win, w, h) => { winFitCalls.push({ win, w, h }); return true; },
        },
        addEventListener(t, fn) { if (!winLs.has(t)) winLs.set(t, []); winLs.get(t).push(fn); },
      },
      fetch: () => Promise.resolve({ ok: false }),
      Event: class { constructor(t) { this.type = t; } },
    };
    stage.querySelector = (s) => {
      if (s.includes('data-win-key')) return createdWin;
      return null;
    };
    stage.querySelectorAll = () => [];
    vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), pCtx);

    const win = pCtx.window.osDesktopApps.open('404.html');
    assert.ok(win && createdFrame);
    const key = win.dataset.winKey;

    const cWinLs = new Map();
    const cHtml = { dataset: { theme: 'winxp-luna' }, style: { setProperty() {}, removeProperty() {} }, getAttribute: () => null, setAttribute() {}, removeAttribute() {}, hasAttribute: () => false, classList: makeClassList(), scrollHeight: 320, scrollWidth: 460 };
    const cBody = { scrollHeight: 320, scrollWidth: 460, classList: makeClassList(), getBoundingClientRect: () => ({ bottom: 320, height: 320, width: 460 }), appendChild() {} };
    const cCtx = {
      URLSearchParams: class { constructor() {} get(k) { return k === 'embed' ? '1' : (k === 'win' ? key : null); } },
      location: { search: `?embed=1&win=${key}`, origin: 'https://example.com' },
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      sessionStorage: { getItem: () => null, setItem() {} },
      fetch: () => Promise.resolve({ ok: false }),
      matchMedia: () => ({ matches: false }),
      getComputedStyle: () => ({ display: 'block', overflowY: 'visible', overflowX: 'visible', position: 'static', backgroundColor: '#fff', backgroundImage: 'none', getPropertyValue: () => '' }),
      Event: class { constructor(t) { this.type = t; } },
      CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
      setTimeout, clearTimeout,
      document: {
        readyState: 'complete',
        documentElement: cHtml,
        head: { appendChild() {} },
        body: cBody,
        createElement: () => ({ style: {}, appendChild() {} }),
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener() {},
        dispatchEvent() {},
      },
      window: {
        parent: {
          postMessage: (m, origin) => {
            for (const fn of winLs.get('message') || []) fn({ origin, source: createdFrame.contentWindow, data: m });
          },
        },
        addEventListener: (t, fn) => { if (!cWinLs.has(t)) cWinLs.set(t, []); cWinLs.get(t).push(fn); },
        removeEventListener() {},
      },
    };
    createdFrame.contentWindow = {
      postMessage: (m, origin) => {
        for (const fn of cWinLs.get('message') || []) fn({ origin, source: cCtx.window.parent, data: m });
      },
    };

    vm.runInNewContext(fs.readFileSync(new URL('../assets/js/theme-loader.js', import.meta.url), 'utf8'), cCtx);
    assert.ok(winFitCalls.length >= 1, 'non-scrollable child os:size must call fitToContent on parent');
    assert.equal(winFitCalls[winFitCalls.length - 1].h, 360, 'window height fits natural non-scrollable content + chrome');
    assert.equal(win.dataset.winMoved, undefined, 'auto-sizing must not mark window as user-moved');

    // Manual winMoved stops future auto-sizing
    const beforeCount = winFitCalls.length;
    win.dataset.winMoved = '1';
    for (const fn of frameContentLs) fn();
    assert.equal(winFitCalls.length, beforeCount, 'user-moved window must ignore os:measure/os:size');
  }

  // 4. Browser, Terminal, and Task Manager unit checks inside desktop-apps.js
  {
    const docLs = new Map();
    const makeDomEl = (tag = 'div', id = '') => {
      const attrs = new Map();
      const children = [];
      const ls = new Map();
      const st = new Map();
      let textVal = '';
      return {
        tagName: tag.toUpperCase(),
        id,
        children,
        dataset: {},
        className: '',
        classList: makeClassList(),
        style: { setProperty: (k, v) => st.set(k, v), getPropertyValue: (k) => st.get(k) || '', removeProperty: (k) => st.delete(k) },
        get textContent() { return textVal; },
        set textContent(v) { textVal = String(v ?? ''); if (!textVal) children.length = 0; },
        value: '',
        checked: true,
        hidden: false,
        disabled: false,
        href: '',
        options: [],
        scrollTop: 0,
        scrollHeight: 100,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
        hasAttribute: (k) => attrs.has(k),
        removeAttribute: (k) => attrs.delete(k),
        appendChild(ch) { ch.parentElement = this; children.push(ch); return ch; },
        append(...chs) { chs.forEach((c) => this.appendChild(c)); },
        addEventListener(t, fn) { if (!ls.has(t)) ls.set(t, []); ls.get(t).push(fn); },
        click() { for (const fn of ls.get('click') || []) fn({ target: this, preventDefault() {} }); },
        dispatchEvent(ev) { for (const fn of ls.get(ev.type) || []) fn(ev); },
        querySelector: () => null,
        querySelectorAll: () => [],
        focus() {},
        closest: () => null,
      };
    };

    const brWin = makeDomEl('section', '');
    const brTitle = makeDomEl('span', '');
    brTitle.classList.add('window-title');
    brTitle.textContent = 'Internet Explorer';
    const brShell = makeDomEl('div', '');
    brShell.dataset.osBrowser = 'home';
    const brAddr = makeDomEl('input', '');
    const brBack = makeDomEl('button', '');
    const brFwd = makeDomEl('button', '');
    const brPage = makeDomEl('div', '');
    const brFrame = makeDomEl('iframe', '');
    const brStatus = makeDomEl('span', '');
    const brZone = makeDomEl('span', '');
    brShell.closest = (s) => (s === '.desktop-window' ? brWin : null);
    brShell.querySelector = (s) => ({
      '[data-browser-address]': brAddr,
      '[data-browser-back]': brBack,
      '[data-browser-fwd]': brFwd,
      '[data-browser-builtin]': brPage,
      '[data-browser-frame]': brFrame,
    }[s] || null);
    brShell.querySelectorAll = () => [];
    brWin.querySelector = (s) => {
      if (s === '[data-browser-status]') return brStatus;
      if (s === '[data-browser-zone]') return brZone;
      if (s === '.window-title') return brTitle;
      if (s.includes('[data-os-browser]')) return brShell;
      return null;
    };

    const termRoot = makeDomEl('div', 'desk-terminal');
    const termOut = makeDomEl('div', 'term-out');
    const termIn = makeDomEl('input', 'term-in');
    const termPrompt = makeDomEl('span', '');
    termRoot.querySelector = (s) => (s.includes('data-term-prompt') ? termPrompt : null);

    const tmHost = makeDomEl('section', '');
    const tmOpenCb = makeDomEl('input', ''); tmOpenCb.checked = true;
    const tmAppsBody = makeDomEl('tbody', '');
    const tmProcsBody = makeDomEl('tbody', '');
    const tmAllUsers = makeDomEl('input', ''); tmAllUsers.checked = true;
    const tmProcsStat = makeDomEl('span', 'tm-procs');
    const tmCpuVal = makeDomEl('span', '');
    tmHost.querySelector = (s) => ({
      ':scope > input.window-open:checked': tmOpenCb,
      '[data-tm-apps] tbody': tmAppsBody,
      '[data-tm-procs] tbody': tmProcsBody,
      '[data-tm-all-users]': tmAllUsers,
      '[data-tm-stat="procs"]': tmProcsStat,
      '[data-tm-cpu-val]': tmCpuVal,
    }[s] || null);
    tmHost.querySelectorAll = () => [];

    const stage = makeDomEl('div', 'stage');
    stage.getBoundingClientRect = () => ({ width: 1024, height: 640 });
    stage.querySelectorAll = (s) => (s === '.desktop-window' ? [brWin] : []);
    const taskbarList = makeDomEl('div', 'taskbar');
    const tmIntervalFns = [];
    let iconThemeCalls = 0;

    const appCtx = {
      setInterval: (fn) => { tmIntervalFns.push(fn); return tmIntervalFns.length; },
      clearInterval() {},
      setTimeout: (fn) => { if (typeof fn === 'function') return 1; return 1; },
      clearTimeout() {},
      requestAnimationFrame: () => 1,
      matchMedia: () => ({ matches: false, addEventListener() {} }),
      document: {
        documentElement: { dataset: { theme: 'winxp-luna' } },
        body: makeDomEl('body', ''),
        createElement: (t) => makeDomEl(t, ''),
        createElementNS: (_n, t) => makeDomEl(t, ''),
        getElementById: (id) => ({ 'desk-terminal': termRoot, 'term-out': termOut, 'term-in': termIn, 'tm-procs': tmProcsStat }[id] || null),
        querySelector: (s) => ({
          '.desktop-screen': stage,
          '.taskbar-tasks': taskbarList,
        }[s] || null),
        querySelectorAll: (s) => {
          if (s === '[data-os-browser]') return [brShell];
          if (s === '[data-os-taskmgr]') return [tmHost];
          if (s === '[data-os-terminal]') return [termRoot];
          return [];
        },
        addEventListener(t, fn) { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push(fn); },
      },
      window: {
        location: { origin: 'https://example.com', pathname: '/gallery.html' },
        applyIconTheme() { iconThemeCalls += 1; },
        addEventListener() {},
        getComputedStyle: () => ({ getPropertyValue: () => '' }),
      },
      fetch: () => Promise.resolve({ ok: false }),
      Event: class { constructor(t) { this.type = t; } },
    };
    vm.runInNewContext(fs.readFileSync(new URL('../assets/js/desktop-apps.js', import.meta.url), 'utf8'), appCtx);

    assert.equal(appCtx.window.osBrowser.resolveUrl('javascript:alert(1)').page, 'blocked');
    assert.equal(appCtx.window.osBrowser.resolveUrl('data:text/html,x').page, 'blocked');
    assert.notEqual(appCtx.window.osBrowser.resolveUrl('//evil.example/gallery.html').kind, 'local');
    assert.notEqual(appCtx.window.osBrowser.resolveUrl('../gallery.html').kind, 'local');
    assert.equal(appCtx.window.osBrowser.resolveUrl('gallery.html').kind, 'local');
    assert.equal(appCtx.window.osBrowser.resolveUrl('ftl://search?q=100%').query, '100%', 'literal % in search URL must not throw URIError');
    appCtx.window.osBrowser.navigate('ftl://store');
    assert.equal(brTitle.textContent, 'ftl Store - Internet Explorer');
    appCtx.window.osBrowser.navigate('ftl://search?q=mixer');
    assert.equal(appCtx.window.osBrowser.getState().count, 3);
    assert.equal(brBack.disabled, false);
    brBack.click();
    assert.equal(appCtx.window.osBrowser.getState().index, 1);

    const verOut = appCtx.window.osTerminal.runCommand('ver');
    assert.ok(verOut[0].includes('5.1.2600'));
    appCtx.window.osTerminal.runCommand('cd Documents');
    assert.equal(termPrompt.textContent, 'C:\\Documents\\>');
    appCtx.window.osTerminal.runCommand('color f0');
    assert.equal(termRoot.style.getPropertyValue('--terminal-fg'), '#000000');
    assert.equal(termRoot.style.getPropertyValue('--terminal-prompt-fg'), '#000000');
    appCtx.window.osTerminal.runCommand('color 07');
    assert.equal(termRoot.style.getPropertyValue('--terminal-fg'), '');
    assert.equal(termRoot.style.getPropertyValue('--terminal-prompt-fg'), '');

    iconThemeCalls = 0;
    assert.ok(tmIntervalFns.length >= 1, 'Task Manager must register telemetry interval');
    tmIntervalFns[0]();
    assert.equal(iconThemeCalls, 0, 'Task Manager tick must not trigger whole-document applyIconTheme');
    const procNames = tmProcsBody.children.map((tr) => tr.children[0]?.textContent);
    assert.ok(procNames.includes('iexplore.exe'), `navigated browser window must remain iexplore.exe, got ${JSON.stringify(procNames)}`);

    const totalBefore = tmProcsBody.children.length;
    assert.ok(totalBefore >= 10);
    tmAllUsers.checked = false;
    tmAllUsers.dispatchEvent({ type: 'change' });
    const filteredCount = tmProcsBody.children.length;
    assert.ok(filteredCount < totalBefore && filteredCount >= 1, 'unchecking all-users must hide SYSTEM processes');

    // Selections follow the window, never its place in the list
    const makeTaskWin = (title) => {
      const w = makeDomEl('section', '');
      const t = makeDomEl('span', '');
      t.textContent = title;
      const close = makeDomEl('input', '');
      close.checked = false;
      w.closeRadio = close;
      w.querySelector = (s) => (s === '.window-title' ? t : s === ':scope > input.window-close' ? close : null);
      return w;
    };
    let openWins = [makeTaskWin('Alpha'), makeTaskWin('Beta'), makeTaskWin('Gamma')];
    const [, beta] = openWins;
    stage.querySelectorAll = (s) => (s === '.desktop-window' ? openWins : []);
    const tick = tmIntervalFns[0];
    const picked = (body) => body.children.filter((tr) => tr.getAttribute('aria-selected') === 'true').length;
    tick();
    const procRow = tmProcsBody.children.find((tr) => tr.children[0].textContent === 'beta.exe');
    const appRow = tmAppsBody.children[1];
    procRow.click();
    appRow.click();
    openWins = openWins.slice(1);
    tick();
    assert.equal(procRow.getAttribute('aria-selected'), 'true');
    assert.equal(appRow.getAttribute('aria-selected'), 'true');
    assert.ok(tmProcsBody.children.includes(procRow), 'rows are reused so keyboard focus survives a refresh');
    openWins = openWins.filter((w) => w !== beta);
    tick();
    assert.equal(picked(tmProcsBody) + picked(tmAppsBody), 0, 'closing the selected window must not select another');

    // taskkill without a name must not match every title
    assert.ok(appCtx.window.osTerminal.runCommand('taskkill')[0].startsWith('Usage'));
    assert.equal(openWins[0].closeRadio.checked, false);
    appCtx.window.osTerminal.runCommand('taskkill gam');
    assert.equal(openWins[0].closeRadio.checked, true);
  }

  console.log('Boot 1.5s hold, Start Menu right-click, non-scrollable fit, Browser, Cmd, and Task Manager unit checks passed');
})();

// Audit regressions: console.js mismatched-step data-link re-entrancy & controls.js ruler rounding
(() => {
  const listeners = {};
  let aVal = '-19.5', bVal = '-19.2';
  const makeSlider = (getV, setV) => ({
    dataset: { link: 'deq-1-thr' },
    type: 'range',
    get value() { return getV(); },
    set value(v) { setV(v); },
    closest: () => null,
    dispatchEvent(ev) { (listeners[ev.type] || []).forEach((fn) => fn({ target: this })); },
  });
  const sA = makeSlider(() => aVal, (v) => { aVal = String(Math.round(Number(v) * 2) / 2); });
  const sB = makeSlider(() => bVal, (v) => { bVal = String((Math.round(Number(v) / 0.8) * 0.8).toFixed(1)); });
  const doc = {
    documentElement: { style: { setProperty() {} } },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    querySelectorAll(sel) { return sel.includes('deq-1-thr') ? [sA, sB] : []; },
    getElementById: () => null,
  };
  const ctx = vm.createContext({
    document: doc,
    Event: class { constructor(type) { this.type = type; } },
    CSS: { escape: (v) => String(v) },
    performance: { now: () => 0 },
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/js/console.js'), 'utf8'), ctx);
  // Must not throw RangeError: Maximum call stack size exceeded
  sA.dispatchEvent({ type: 'input' });
  assert.equal(bVal, '-19.2');
  console.log('Audit regressions passed (console data-link guard)');
})();

// Audit Batch 2 regressions: applyIconTheme invalid slug, os:child-sync source verification,
// sw.js empty-cache offline fallback, prefs.js validation, schedule.js non-array rules
await (async () => {
  // 1. theme-loader.js: applyIconTheme rejects invalid/'toString' slugs & os:child-sync requires known iframe source
  {
    let fetches = [];
    const winLs = new Map();
    const syncApplied = [];
    const childWin = { postMessage() {} };
    const childFrame = { contentWindow: childWin };
    const lCtx = {
      URLSearchParams: class { get() { return null; } },
      location: { search: '', origin: 'https://example.com' },
      localStorage: { getItem: () => null, setItem() {} },
      fetch: (u) => { fetches.push(u); return Promise.resolve({ ok: true, json: () => Promise.resolve([{ slug: 'aqua', label: 'Aqua', category: 'os-shell' }]), text: () => Promise.resolve('<svg></svg>') }); },
      matchMedia: () => ({ matches: false }),
      getComputedStyle: () => ({ backgroundColor: '#112233', backgroundImage: 'none', getPropertyValue: () => '' }),
      CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
      setTimeout, clearTimeout,
      document: {
        documentElement: {
          dataset: { theme: 'aqua' },
          style: { setProperty() {}, removeProperty() {} },
          setAttribute(k, v) { syncApplied.push([k, v]); },
          removeAttribute() {},
        },
        head: { appendChild() {} },
        body: { appendChild() {} },
        createElement: () => ({ appendChild() {}, style: {} }),
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: (s) => (s.includes('iframe') ? [childFrame] : []),
        addEventListener() {},
        dispatchEvent() {},
      },
      window: { addEventListener: (t, fn) => { if (!winLs.has(t)) winLs.set(t, []); winLs.get(t).push(fn); } },
    };
    vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/js/theme-loader.js'), 'utf8'), lCtx);
    await new Promise((r) => setTimeout(r, 15));
    fetches = [];
    lCtx.window.applyIconTheme('toString');
    lCtx.window.applyIconTheme('../evil');
    assert.deepEqual(fetches, []);
    // Spoofed os:child-sync from unknown source must be ignored
    const beforeLen = syncApplied.length;
    for (const fn of winLs.get('message') || []) {
      fn({ origin: 'https://example.com', source: {}, data: { type: 'os:child-sync', theme: 'matrix' } });
    }
    assert.equal(syncApplied.length, beforeLen);
  }

  // 3. sw.js: offline navigation with empty cache resolves to 503 Response instead of undefined
  {
    const swLs = new Map();
    const swCtx = {
      self: {
        location: { origin: 'https://example.com' },
        addEventListener: (t, fn) => swLs.set(t, fn),
        skipWaiting: () => Promise.resolve(),
        clients: { claim: () => Promise.resolve() },
      },
      URL,
      Response: class { constructor(body, init) { this.body = body; this.status = init?.status ?? 200; } },
      caches: { match: async () => undefined, open: async () => ({ put: async () => {}, addAll: async () => {} }), keys: async () => [], delete: async () => true },
      fetch: () => Promise.reject(new Error('offline')),
    };
    vm.runInNewContext(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), swCtx);
    let responded = null;
    swLs.get('fetch')({
      request: { method: 'GET', url: 'https://example.com/desktop.html', mode: 'navigate' },
      respondWith(p) { responded = p; },
    });
    const res = await responded;
    assert.equal(res.status, 503);
  }

  // 4. prefs.js: ignores non-object JSON and safely handles reset with non-pref keys
  {
    const store = { 'display-prefs': '"not-an-object"' };
    const attrs = {};
    const docLs = new Map();
    const pCtx = {
      localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } },
      sessionStorage: { getItem: () => null, setItem() {} },
      document: {
        readyState: 'complete',
        documentElement: {
          dataset: {},
          setAttribute: (k, v) => { attrs[k] = v; },
          removeAttribute: (k) => { delete attrs[k]; },
          hasAttribute: (k) => k in attrs,
        },
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: (t, fn) => { if (!docLs.has(t)) docLs.set(t, []); docLs.get(t).push(fn); },
        dispatchEvent() {},
      },
      window: {},
      setTimeout,
      CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    };
    vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/js/prefs.js'), 'utf8'), pCtx);
    assert.deepEqual(attrs, {});
  }

  // 4. schedule.js: ignores non-array JSON (even with .length) without throwing
  {
    const sCtx = {
      document: {
        documentElement: { dataset: { schedule: '{"length":1}' } },
        addEventListener() {},
      },
      window: {},
      setInterval: () => 1,
    };
    vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/js/schedule.js'), 'utf8'), sCtx);
  }

  console.log('Audit Batch 2 JS/SW regressions passed');
})();
