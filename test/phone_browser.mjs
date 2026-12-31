#!/usr/bin/env node
// What a person would check on a real phone, done with real touches
// (test/_phone.mjs) in Firefox and WebKit. See test/README.md "Phone checks".
//
// Usage: node test/phone_browser.mjs [--part pages|sliders|desktop|menus]... [--theme slug]...
//          [--device name]... [--page name]... [--engine firefox|webkit]... [--shard i/n]
// Exit 1 on any failure.
import { takeEngines, launch, contextOptions, serveRoot, themeReady, themeEntries, examplePages, FREEZE_CSS } from '../scripts/_harness.mjs';
import { phone, panAt, safeAreas, IPHONE_SLIDERS } from './_phone.mjs';

const DEVICES = {
  'iphone': { size: [402, 874], insets: { top: 59, right: 0, bottom: 34, left: 0 }, keyboard: 336 },
  'iphone-landscape': { size: [874, 402], insets: { top: 0, right: 59, bottom: 21, left: 59 }, keyboard: 209 },
  'iphone-se': { size: [375, 667], insets: { top: 20, right: 0, bottom: 0, left: 0 }, keyboard: 260 },
  'small-android': { size: [360, 640], insets: { top: 24, right: 0, bottom: 24, left: 0 }, keyboard: 280 },
  'fold': { size: [669, 867], insets: { top: 24, right: 0, bottom: 24, left: 0 }, keyboard: 320 },
};
const PARTS = ['pages', 'sliders', 'desktop', 'menus'];

const argv = process.argv.slice(2), engines = takeEngines(argv);
const want = { part: [], theme: [], device: [], page: [], shard: [] };
for (let i = 0; i < argv.length; i += 2) {
  const k = argv[i].replace(/^--/, '');
  if (!(k in want) || !argv[i + 1]) { console.error(`unknown or incomplete argument: ${argv[i]}`); process.exit(2); }
  want[k].push(argv[i + 1]);
}
for (const [k, known] of [['part', PARTS], ['theme', themeEntries()], ['device', Object.keys(DEVICES)], ['page', examplePages()]]) {
  for (const x of want[k]) if (!known.includes(x)) { console.error(`unknown ${k}: ${x} (known: ${known.join(', ')})`); process.exit(2); }
}
const pick = (k, all) => (want[k].length ? want[k] : all);
const [shard, shards] = (want.shard[0] || '1/1').split('/').map(Number);
if (!(shard >= 1 && shard <= shards)) { console.error('--shard is i/n, counted from 1'); process.exit(2); }
let turn = 0;
const mine = () => turn++ % shards === shard - 1;

const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };
const servers = new Map();
async function serve(insets) {
  const key = Object.values(insets).join();
  if (!servers.has(key)) servers.set(key, await serveRoot(safeAreas(insets)));
  return servers.get(key).base;
}
const failures = [];
let checks = 0;
const url = (base, pg, entry) => { const [t, v] = entry.split('~'); return `${base}/${pg}.html?theme=${t}${v ? `&variant=${v}` : ''}`; };

// One page per kind of phone, reused because a new one costs more than a check,
// but only ten times: WebKit grows by hundreds of megabytes otherwise.
const phones = new Map();
async function open(browser, engine, device, pg, entry, { iphoneSliders = false, insets = true } = {}) {
  const d = DEVICES[device], [width, height] = d.size, key = [engine, device, iphoneSliders, insets].join();
  if (phones.get(key)?.uses >= 10) { await phones.get(key).page.context().close(); phones.delete(key); }
  if (!phones.has(key)) {
    const ctx = await browser.newContext(contextOptions(engine, { viewport: { width, height }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }));
    const page = await ctx.newPage();
    if (iphoneSliders) await page.addInitScript(IPHONE_SLIDERS);
    phones.set(key, { page, d, finger: phone(page, engine), uses: 0 });
  }
  const p = phones.get(key);
  p.uses += 1;
  const [slug, variant] = entry.split('~');
  await p.page.setViewportSize({ width, height });
  if (p.uses > 1) {
    await p.page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
  }
  await p.page.goto(url(await serve(insets ? d.insets : NO_INSETS), pg, entry), { waitUntil: 'load', timeout: 120000 });
  if (!await themeReady(p.page, slug, 90000, variant)) throw new Error(`theme ${entry} never applied`);
  await p.page.addStyleTag({ content: FREEZE_CSS });
  if (pg === 'gallery') {  // past the splash and logon screens
    await until(p.page, () => !document.querySelector('[data-boot-screen]')?.checkVisibility());
    await p.page.evaluate(() => { document.getElementById('logged-on').checked = true; });
  }
  return p;
}
const fail = (line) => { failures.push(line); console.log(`FAIL  ${line}`); };
// A busy machine is slow, not wrong: give the page up to 10 seconds.
const until = (page, fn, arg) => page.waitForFunction(fn, arg, { timeout: 10000, polling: 50 }).then(() => true, () => false);
async function run(name, fn) {
  if (!mine()) return;
  try {
    const bad = await fn();
    checks += 1;
    for (const b of bad) fail(`${name}: ${b}`);
  } catch (err) { fail(`${name}: ERROR ${String(err?.message || err).split('\n')[0]}`); }
}

// ---- pages: what can be measured on a page at rest, on every page
const measure = ({ insets, panSrc }) => {
  const bad = [], panAt = (0, eval)(`(${panSrc})`);
  const name = (el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.classList[0] ? '.' + [...el.classList].slice(0, 2).join('.') : ''}`;
  const seen = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const add = (what, els) => { if (els.length) bad.push(`${what}: ${[...new Set(els.map(name))].slice(0, 5).join(', ')}${els.length > 1 ? ` (${els.length})` : ''}, first at ${['left', 'top', 'right', 'bottom'].map((k) => Math.round(els[0].getBoundingClientRect()[k]))}`); };

  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(`scrolls sideways: ${document.documentElement.scrollWidth} > ${innerWidth}`);
  // iPhone zooms the page in when a focused field's text is under 16px.
  add('text field under 16px, iPhone will zoom in', [...document.querySelectorAll('input:not([type=range],[type=checkbox],[type=radio],[type=color],[type=file],[type=button],[type=submit],[type=hidden]), select, textarea')]
    .filter((el) => seen(el) && !el.readOnly && parseFloat(getComputedStyle(el).fontSize) < 16));
  // Under the notch, home bar or rounded corners. Only what stays put counts
  // at the top and bottom once the page can scroll.
  const stuck = (el) => { for (; el; el = el.parentElement) { const cs = getComputedStyle(el); if (cs.position === 'fixed' || (cs.position === 'sticky' && (cs.top !== 'auto' || cs.bottom !== 'auto'))) return true; } return false; };
  // Half in view at the edge of a strip that scrolls sideways: scroll it.
  const inScroller = (el) => { for (; el; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; return false; };
  add('under the notch or home bar', [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [role=button], h1, .app-bar *')].filter((el) => {
    if (!seen(el) || (el.children.length && !el.matches('a, button, summary, h1')) || el.closest('.visually-hidden, .skip-link, iframe')) return false;
    const r = el.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2;
    if (r.width < 2 || r.height < 2 || cx < 0 || cx > innerWidth || cy < 0 || cy > innerHeight) return false;
    const hit = document.elementFromPoint(cx, cy);
    if (!hit || !(el === hit || el.contains(hit) || hit.contains(el))) return false;
    return r.top < insets.top - 1 || (!inScroller(el) && (r.left < insets.left - 1 || r.right > innerWidth - insets.right + 1)) || (stuck(el) && r.bottom > innerHeight - insets.bottom + 1);
  }));
  // A finger along a slider must move it and one across it must scroll.
  const along = [], across = [];
  const ranges = [...document.querySelectorAll('input[type=range]')].filter((el) => el.checkVisibility() && !el.disabled);
  for (const el of ranges) {
    const cs = getComputedStyle(el), v = cs.writingMode.startsWith('vertical') || el.closest('.knob'), ta = cs.touchAction;
    const free = (axis) => ta === 'auto' || ta === 'manipulation' || ta.includes(`pan-${axis}`);
    if (free(v ? 'y' : 'x')) along.push(el);
    if (!el.closest('.knob') && !free(v ? 'x' : 'y')) across.push(el);
  }
  add('dragging this slider scrolls the page instead', along);
  add('swiping across this slider cannot scroll', across);
  add('dragging this scrolls the page instead', [...document.querySelectorAll('.split-handle, .window-resize, .table-resizer, .stick, .modal[data-drag] > .modal-header')]
    .filter((el) => el.checkVisibility() && getComputedStyle(el).touchAction !== 'none'));
  // Anywhere else, a finger moving up must scroll: no dead zones.
  const own = 'input, .hud, .action-btn, .knob, .split-handle, .window-resize, .table-resizer, .stick-zone, .drag-handle, .modal[data-drag], [data-for], [data-fader-readout], .color-picker, .color-plane, .waveform, .carousel, .desktop-screen, .toast, .touch-pad, canvas';
  const dead = new Set();
  for (let top = 0; top < Math.min(document.documentElement.scrollHeight, 12 * innerHeight); top += innerHeight) {
    scrollTo({ top, behavior: 'instant' });
    for (let x = 20; x < innerWidth; x += 60) for (let y = 20; y < innerHeight; y += 60) {
      const el = document.elementFromPoint(x, y);
      if (el && !el.closest(own) && !panAt([x, y]).y.allowed) dead.add(el);
    }
  }
  scrollTo({ top: 0, behavior: 'instant' });
  add('dead zone, a swipe here cannot scroll', [...dead]);
  if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(document.querySelector('meta[name=viewport]')?.content || '')) bad.push('pinch zoom is disabled');
  return bad;
};

// With the on-screen keyboard up, is the field being typed into still in view?
const covered = () => {
  const bad = [];
  const fields = [...document.querySelectorAll('input:is([type=text],[type=search],[type=email],[type=password],[type=number],:not([type])), textarea')]
    .filter((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.disabled && !el.closest('.visually-hidden, .desktop-window'));
  for (const el of fields.filter((_, i) => i < 12 || i > fields.length - 4)) {
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.left < 0 || r.right > innerWidth + 1) continue;
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (hit?.closest('.modal') && hit.closest('.modal') !== el.closest('.modal')) continue;  // a dialog on top is meant to cover it
    if (!hit || !(hit === el || el.contains(hit) || hit.closest('label')?.contains(el) || hit.contains(el))) {
      bad.push(`with the keyboard up, ${el.tagName.toLowerCase()}[${el.id || el.name || el.getAttribute('aria-label') || el.placeholder}] is covered by ${hit ? hit.tagName.toLowerCase() + '.' + hit.classList[0] : 'nothing, it is off screen'}`);
    }
  }
  document.activeElement?.blur();
  scrollTo({ top: 0, behavior: 'instant' });
  return bad;
};

// Drawn at 1200x630 for a screenshot, never opened on a phone.
const onPhones = examplePages().filter((pg) => pg !== 'share-card');
async function pagesPart(browser, engine) {
  for (const device of pick('device', ['iphone', 'iphone-landscape', 'small-android'])) for (const entry of pick('theme', ['fluent', 'ios-flat', 'lcars'])) for (const pg of pick('page', onPhones)) {
    await run(`[${engine}] ${device} ${entry} ${pg}`, async () => {
      const { page, d } = await open(browser, engine, device, pg, entry);
        const [w, h] = d.size;
        const bad = await page.evaluate(measure, { insets: d.insets, panSrc: String(panAt) });
        await page.setViewportSize({ width: w, height: h - d.keyboard });
        bad.push(...await page.evaluate(covered));
        // Turn the phone and turn it back.
        for (const [width, height] of [[h, w], [w, h]]) {
          await page.setViewportSize({ width, height });
          const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (over > 1) bad.push(`after turning to ${width}x${height} it scrolls sideways by ${over}px`);
        }
        // Larger text in the phone's settings.
        const big = await page.evaluate(() => { document.documentElement.style.fontSize = '130%'; return document.documentElement.scrollWidth - innerWidth; });
        if (big > 1) bad.push(`with 130% text it scrolls sideways by ${big}px`);
        return bad;
    });
  }
}

// ---- sliders: one of every kind on every page, moved by a finger
async function slidersPart(browser, engine) {
  const device = pick('device', ['iphone'])[0];
  for (const entry of pick('theme', ['fluent', 'lcars'])) for (const pg of pick('page', examplePages())) for (const iphoneSliders of [false, true]) {
    await run(`[${engine}] ${entry} ${pg}${iphoneSliders ? ' (iPhone sliders)' : ''}`, async () => {
      const { page, finger } = await open(browser, engine, device, pg, entry, { iphoneSliders });
        const kinds = await page.evaluate(() => {
          const kinds = new Set(), out = [];
          document.querySelectorAll('input[type=range]').forEach((el, i) => {
            const p = el.parentElement, kind = `${el.className.replace(/\s+/g, '.')} in ${p.className.replace(/\s+/g, '.')}`;
            if (!el.checkVisibility() || el.disabled || kinds.has(kind) || el.closest('[inert]') || /fade|is-static/.test(kind) || getComputedStyle(el).pointerEvents === 'none' && !el.closest('.is-range, .waveform-region')) return;
            kinds.add(kind); el.dataset.phone = i; out.push([i, kind]);
          });
          return out;
        });
        const bad = [];
        for (const [i, kind] of kinds) {
          const spot = () => page.evaluate((i) => {
            const el = document.querySelector(`[data-phone="${i}"]`), cs = getComputedStyle(el), knob = !!el.closest('.knob');
            el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
            const r = el.getBoundingClientRect(), v = cs.writingMode.startsWith('vertical'), min = +el.min || 0, max = el.max === '' ? 100 : +el.max;
            let f = (el.value - min) / (max - min);
            if (cs.direction === 'rtl') f = 1 - f;
            f = Math.min(0.95, Math.max(0.05, f));
            const x = v || knob ? r.x + r.width / 2 : r.x + r.width * f, y = v ? r.y + r.height * f : r.y + r.height / 2;
            const hit = document.elementFromPoint(x, y);
            return { x, y, v: v || knob, knob, f, w: r.width, h: r.height, value: +el.value, span: max - min, onIt: hit === el || !!hit?.closest('.knob')?.contains(el), hit: hit?.className, top: scrollY, multi: !!el.closest('.is-range, .waveform-region') || !!hit?.closest('.waveform-region') };
          }, i);
          const now = () => page.evaluate((i) => [+document.querySelector(`[data-phone="${i}"]`).value, scrollY], i);
          const a = await spot();
          if (!a.onIt) { if (!a.multi) bad.push(`${kind}: a finger on the thumb touches "${a.hit}" instead`); continue; }
          // Along it: the value follows.
          const len = a.knob ? 80 : (a.v ? a.h : a.w) * 0.3, dir = a.knob ? (a.value > 0 && a.f > 0.5 ? 1 : -1) : (a.f > 0.5 ? -1 : 1);
          const how = await finger.swipe([a.x, a.y], a.v ? [a.x, a.y + dir * len] : [a.x + dir * len, a.y]);
          const [moved] = await now();
          if (how === 'panned') bad.push(`${kind}: dragging it scrolls instead`);
          else if (moved === a.value) bad.push(`${kind}: dragging it does nothing`);
          if (a.knob) continue;
          // Across it: the page scrolls and the value stays.
          const b = await spot(), across = b.v ? [b.x - 60, b.y] : [b.x, b.y - 60];
          if (!b.onIt) continue;
          const how2 = await finger.swipe([b.x, b.y], across);
          const [still] = await now(), slack = iphoneSliders ? 0 : (b.span * 0.1);  // the engine itself moves the thumb on contact
          if (how2 !== 'panned') bad.push(`${kind}: a swipe across it cannot scroll`);
          else if (Math.abs(still - b.value) > slack) bad.push(`${kind}: scrolling past it changed ${b.value} to ${still}`);
        }
        return bad;
    });
  }
}

// ---- desktop: windows, icons, Start menu and long press
async function desktopPart(browser, engine) {
  for (const entry of pick('theme', ['winxp-luna', 'win7-aero', 'windows95', 'fluent', 'aqua', 'adwaita', 'blue-future', 'lcars'])) {
    await run(`[${engine}] desktop windows ${entry}`, async () => {
      const { page, finger } = await open(browser, engine, 'fold', 'desktop', entry, { insets: false });
        await page.setViewportSize({ width: 1024, height: 768 });
        const bad = [];
        const box = (sel) => page.evaluate((sel) => { const el = [...document.querySelectorAll(sel)].find((e) => e.checkVisibility()); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
        const win = '.desktop-window[aria-label="My Computer"]';
        for (const hold of [0, 700]) {
          const a = await box(`${win} .modal-header`);
          if (!a) { bad.push('My Computer is not open'); break; }
          // A bare spot on the title bar: not a button, not under another window.
          const y = a.y + a.h / 2, x = await page.evaluate(([sel, a, y]) => {
            const header = document.querySelector(sel), xs = Array.from({ length: 19 }, (_, i) => a.x + a.w * (i + 1) / 20);
            return xs.find((x) => { const el = document.elementFromPoint(x, y); return el && header.contains(el) && !el.closest('button, a, .btn-min, .btn-max, .btn-close'); });
          }, [`${win} .modal-header`, a, y]);
          if (!x) { bad.push('no bare spot on the title bar'); break; }
          const how = await finger.swipe([x, y], [x - 30, y + 50], { hold });
          const b = await box(`${win} .modal-header`);
          if (how === 'panned' || Math.abs(b.y - a.y - 50) > 3 || Math.abs(b.x - a.x + 30) > 3) bad.push(`window ${hold ? 'held then ' : ''}dragged by (-30, 50) moved by (${Math.round(b.x - a.x)}, ${Math.round(b.y - a.y)})${how === 'panned' ? ', the page scrolled' : ''}`);
          if (await page.locator('#os-ctx-menu:popover-open').count()) bad.push('dragging a window opened the context menu');
        }
        const a = await box(`${win} > .modal`), grip = await box(`${win} .window-resize[data-resize=se]`);
        if (grip) {
          const x = grip.x + grip.w / 2, y = grip.y + grip.h / 2;
          await finger.swipe([x, y], [x + 40, y + 30]);
          const b = await box(`${win} > .modal`);
          if (Math.abs(b.w - a.w - 40) > 4 || Math.abs(b.h - a.h - 30) > 4) bad.push(`corner dragged by (40, 30) resized by (${Math.round(b.w - a.w)}, ${Math.round(b.h - a.h)})`);
        } else bad.push('no resize corner');
        // A free icon: drag it, then long-press the empty desktop.
        const free = () => page.evaluate(() => { for (const el of document.querySelectorAll('.desktop-screen > .desktop-icons .desktop-icon')) { const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 3; if (r.width && el.contains(document.elementFromPoint(x, y))) { el.id ||= 'phone-icon'; return { id: el.id, x, y, left: r.x, top: r.y }; } } return null; });
        const icon = await free();
        if (icon) {
          await finger.swipe([icon.x, icon.y], [icon.x + (icon.x > 512 ? -70 : 70), icon.y + 60]);
          const b = await box(`#${icon.id}`);
          if (Math.hypot(b.x - icon.left, b.y - icon.top) < 40) bad.push('dragging a desktop icon did not move it');
        }
        return bad;
    });
    for (const android of [false, true]) await run(`[${engine}] desktop long press ${entry} ${android ? 'android' : 'iphone'}`, async () => {
      const { page, finger } = await open(browser, engine, 'fold', 'desktop', entry, { insets: false });
        await page.setViewportSize({ width: 1024, height: 768 });
        const bad = [];
        const spot = await page.evaluate(() => { for (let y = 60; y < innerHeight - 120; y += 24) for (let x = 60; x < innerWidth - 60; x += 24) { const el = document.elementFromPoint(x, y); if (el?.closest('.desktop-screen') && !el.closest('.desktop-icon, .desktop-window, .taskbar, .dock, button, a, .menubar, .app-bar')) return [x, y]; } return null; });
        if (!spot) return ['no empty desktop to press'];
        await finger.hold(spot, { android });
        await until(page, () => [...document.querySelectorAll('#os-ctx-menu, #desk-context-menu')].some((e) => e.checkVisibility()));
        const menu = await page.evaluate(() => { const m = [...document.querySelectorAll('#os-ctx-menu, #desk-context-menu')].find((e) => e.checkVisibility()); if (!m) return null; const r = m.getBoundingClientRect(); return [r.left, r.top, r.right - innerWidth, r.bottom - innerHeight].map(Math.round); });
        if (!menu) bad.push('long press opened no menu');
        else if (menu[0] < 0 || menu[1] < 0 || menu[2] > 0 || menu[3] > 0) bad.push(`context menu is off screen: ${menu}`);
        return bad;
    });
    for (const device of pick('device', ['iphone', 'iphone-landscape', 'fold'])) await run(`[${engine}] ${device} ${entry} Start menu`, async () => {
      const { page, finger } = await open(browser, engine, device, 'desktop', entry);
        const bad = [];
        const start = await page.evaluate(() => { const el = [...document.querySelectorAll('[popovertarget="start-menu"]')].find((e) => e.checkVisibility()); if (!el) return null; const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return { x, y, hit: el.contains(document.elementFromPoint(x, y)) }; });
        if (!start) return bad;  // this theme's phone home screen has no Start button
        if (!start.hit) return ['something covers the Start button'];
        await finger.tap([start.x, start.y]);
        if (!await until(page, () => document.getElementById('start-menu').matches(':popover-open'))) return ['tapping Start did not open the menu'];
        // Tap through every submenu that can be seen, each from a closed state.
        const n = await page.evaluate(() => [...document.querySelectorAll('#start-menu li.has-submenu')].length);
        for (let i = 0; i < n; i++) {
          const target = () => page.evaluate((i) => {
            const li = document.querySelectorAll('#start-menu li.has-submenu')[i], b = li.querySelector(':scope > :is(button, a)');
            if (li.parentElement.closest('li.has-submenu') || !b.checkVisibility()) return null;
            const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
            return { x, y, h: r.height, name: b.textContent.trim(), hit: b.contains(document.elementFromPoint(x, y)) };
          }, i);
          const t = await target();
          if (!t) continue;
          if (!t.hit) { bad.push(`${t.name}: covered`); continue; }
          if (t.h < 40) bad.push(`${t.name}: only ${Math.round(t.h)}px tall`);
          await finger.tap([t.x, t.y]);
          await until(page, (i) => document.querySelectorAll('#start-menu li.has-submenu')[i].querySelector(':scope > ul').checkVisibility(), i);
          const sub = await page.evaluate((i) => {
            const ul = document.querySelectorAll('#start-menu li.has-submenu')[i].querySelector(':scope > ul');
            if (!document.getElementById('start-menu').matches(':popover-open')) return 'the tap closed the menu';
            if (!ul.checkVisibility()) return 'its submenu did not open';
            const r = ul.getBoundingClientRect();
            if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) return `its submenu is off screen (${[r.left, r.top, r.right, r.bottom].map(Math.round)})`;
            const covered = [...ul.children].filter((li) => { const b = li.querySelector(':scope > :is(button, a, label)'); if (!b?.checkVisibility()) return false; const q = b.getBoundingClientRect(); return !li.contains(document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)); });
            return covered.length ? `${covered.length} of its items are covered` : '';
          }, i);
          if (sub) bad.push(`${t.name}: ${sub}`);
          if (!await page.evaluate(() => document.getElementById('start-menu').matches(':popover-open'))) await finger.tap([start.x, start.y]);
        }
        return bad;
    });
  }
}

// ---- menus: tap every popover open and closed again
async function menusPart(browser, engine) {
  for (const device of pick('device', ['iphone', 'iphone-landscape'])) for (const entry of pick('theme', ['fluent', 'lcars'])) for (const pg of pick('page', examplePages())) {
    await run(`[${engine}] ${device} ${entry} ${pg} menus`, async () => {
      const { page, finger, d } = await open(browser, engine, device, pg, entry);
        const bad = [];
        const n = await page.evaluate(() => { const l = [...document.querySelectorAll('button[popovertarget]')].filter((b) => b.checkVisibility() && document.getElementById(b.getAttribute('popovertarget')) && b.getAttribute('popovertargetaction') !== 'hide' && !b.closest('[popover], .desktop-window')); l.forEach((b, i) => { b.dataset.phone = i; }); return Math.min(l.length, 12); });
        for (let i = 0; i < n; i++) {
          const t = await page.evaluate((i) => {
            const b = document.querySelector(`[data-phone="${i}"]`);
            document.querySelectorAll('[popover]:popover-open').forEach((p) => p.hidePopover());
            b.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
            const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
            return { x, y, id: b.getAttribute('popovertarget'), hit: b.contains(document.elementFromPoint(x, y)), seen: b.checkVisibility() };
          }, i);
          if (!t.seen) continue;
          if (!t.hit) { bad.push(`the button for #${t.id} is covered`); continue; }
          await finger.tap([t.x, t.y]);
          await until(page, (id) => document.getElementById(id).matches(':popover-open'), t.id);
          const r = await page.evaluate(({ id, insets }) => {
            const p = document.getElementById(id);
            if (!p.matches(':popover-open')) return 'did not open';
            // WebKit here draws a scrollbar a phone doesn't, and shifts fixed boxes by its width.
            const box = (el) => { const r = el.getBoundingClientRect(); return new DOMRect(r.x + visualViewport.offsetLeft, r.y + visualViewport.offsetTop, r.width, r.height); };
            const q = box(p);
            if (q.left < -1 || q.right > innerWidth + 2 || q.top < -1 || q.bottom > innerHeight + 1) return `is off screen (${[q.left, q.top, q.right, q.bottom].map(Math.round)} in ${innerWidth}x${innerHeight})`;
            const more = (el) => { for (; el && el !== p.parentElement; el = el.parentElement) if (el.scrollHeight - el.scrollTop > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true; return false; };  // a scroll brings it up
            const hidden = [...p.querySelectorAll('a[href], button, input, select')].filter((el) => { if (!el.checkVisibility()) return false; const c = box(el), at = el.getBoundingClientRect(); return c.width > 2 && c.bottom <= innerHeight && (c.top < insets.top - 1 || (Math.min(c.bottom, q.bottom) > innerHeight - insets.bottom + 1 && !more(el)) || c.left < insets.left - 1 || c.right > innerWidth - insets.right + 1) && el.contains(document.elementFromPoint(at.x + at.width / 2, at.y + at.height / 2)); });
            return hidden.length ? `(${[q.left, q.top, q.right, q.bottom].map(Math.round)}) has ${hidden.length} control(s) under the notch or home bar: ${hidden[0].textContent.trim().slice(0, 20)}` : '';
          }, { id: t.id, insets: d.insets });
          if (r) bad.push(`tapping its button, #${t.id} ${r}`);
        }
        return bad;
    });
  }
}

const RUN = { pages: pagesPart, sliders: slidersPart, desktop: desktopPart, menus: menusPart };
let ran = 0;
for (const engine of engines) {
  const browser = await launch(engine);
  if (!browser) continue;
  ran++;
  browser.on('disconnected', () => { if (!done) { console.log(`FAIL  the ${engine} browser died`); process.exit(1); } });
  let done = false;
  for (const part of pick('part', PARTS)) { turn = 0; await RUN[part](browser, engine); }
  done = true;
  await browser.close();
}
for (const s of servers.values()) s.close();
console.log(`phone_browser: ${checks} checks, ${failures.length} failure(s)`);
process.exit(failures.length || !ran || !checks ? 1 : 0);
