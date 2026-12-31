#!/usr/bin/env node
// Rendered regression check for core layout bugs reported by adopting apps
// (Playlist Lab, 2026-10): [hidden] on display-setting components,
// .nav-collapse <details> disclosure (::details-content), shrink-to-fit .modal,
// .modal-header layout, transparent buttons/muted text in .app-bar, and
// sticky table headers trapping an open dropdown. Runs every theme.
//
// Usage (Playwright in scripts/node_modules or on NODE_PATH):
//   node scripts/core_regressions.mjs [--engine firefox|webkit]... [theme ...]
// Exits non-zero on any failure. A failure listed for its engine in
// test/engine-known-issues.json (script "core_regressions", key
// "<theme>: <message>") is printed as a warning instead.
import fs from 'fs';
import path from 'path';
import { ROOT as root, takeEngines, launch, knownIssues, serveRoot } from './_harness.mjs';

const args = process.argv.slice(2), engines = takeEngines(args);
const themes = args.length ? args
  : JSON.parse(fs.readFileSync(path.join(root, 'dist/themes.json'))).map(t => t.slug);

const page = (base, slug) => `<!doctype html><html data-theme="${slug}"><head>
<link rel="stylesheet" href="${base}/dist/${slug}.css"></head><body>
<div class="app"><header class="app-bar"><span class="nav-brand">App</span><a class="nav-item" id="barnav" href="#">Home</a>
  <button class="btn btn-secondary" id="barbtn">Log out</button>
  <span class="text-muted" id="barmuted">jo@example.com</span></header>
<main class="app-main">
  <div class="alert alert-warning" id="h1" hidden>x</div><span class="badge" id="h2" hidden>1</span>
  <details class="nav-collapse" id="nc"><summary class="nav-toggle"></summary>
    <nav class="nav" id="ncnav"><a class="nav-item" href="#">One</a><a class="nav-item" href="#">Two</a></nav></details>
  <table class="table is-sticky"><thead><tr><th id="th1"><details open><summary>f</summary>
    <div class="dropdown">opts</div></details></th><th id="th2">b</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>
  <div class="throttle"><label class="throttle-lever"><input class="fader" id="lever" type="range" aria-label="Thrust"><span>1</span></label></div>
  <div class="table-wrap"><table class="table"><tbody><tr class="is-selected"><td id="pin">Keys</td><td>1</td></tr></tbody></table></div>
  <div class="scrubber" dir="rtl"><input type="range" id="rtlseek" value="30" aria-label="Seek"></div>
  <div id="selbox" style="width: 10rem"><select class="select" id="sel" aria-label="Long"><option>${'A long option label '.repeat(5)}</option></select></div>
</main></div>
<div class="modal-overlay" id="ov"><div class="modal modal-lg" id="m">
  <div class="modal-header" id="mh"><h2>Edit</h2><button class="btn-close" id="mc" aria-label="Close"></button></div>
  <input class="input"></div></div>
</body></html>`;


let failures = 0, warnings = 0;
const ran = [];
const { base, close } = await serveRoot();
try {
  for (const engine of engines) {
    const browser = await launch(engine);
    if (!browser) continue;
    ran.push(engine);
    try {
      const known = knownIssues(engine, 'core_regressions');
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await ctx.newPage();
    await p.route(`${base}/__core-regression.html*`, (route) => {
      const slug = new URL(route.request().url()).searchParams.get('theme') || themes[0];
      return route.fulfill({ contentType: 'text/html', body: page(base, slug) });
    });
    const fail = (t, msg) => {
      const k = known(`${t}: ${msg}`);
      if (k) { warnings++; console.log(`warn  [${engine}] ${t}: ${msg} (known issue: ${k.reason || k.match})`); }
      else { failures++; console.log(`FAIL  [${engine}] ${t}: ${msg}`); }
    };

    for (const t of themes) {
      await p.setViewportSize({ width: 1280, height: 900 });
      await p.goto(`${base}/__core-regression.html?theme=${encodeURIComponent(t)}`);
    const r = await p.evaluate(() => {
      const $ = (id) => document.getElementById(id), cs = (id) => getComputedStyle($(id));
      const m = $('m').getBoundingClientRect(), mh = $('mh').getBoundingClientRect(), mc = $('mc').getBoundingClientRect();
      return {
        hidden: [cs('h1').display, cs('h2').display],
        navVisible: $('ncnav').checkVisibility(), navDir: cs('ncnav').flexDirection,
        modalW: m.width, closeEnd: m.right - mc.right < 48 || (getComputedStyle($('mc')).order === '-1' && mc.left - m.left < 64) /* a theme may put it first (Mac OS 9, Aqua) */, closeRow: mc.bottom <= document.querySelector('#m .input').getBoundingClientRect().top,
        dbg: [m.right, mc.right, mc.bottom, document.querySelector('#m .input').getBoundingClientRect().top, mh.width],
        titleFg: getComputedStyle(document.querySelector('#mh h2')).color, headFg: cs('mh').color,
      
        thZ: cs('th1').zIndex, th2Z: cs('th2').zIndex,
      };
    });
    if (r.hidden.some(d => d !== 'none')) fail(t, `[hidden] ignored (display ${r.hidden})`);
    if (!r.navVisible || r.navDir !== 'row') fail(t, `.nav-collapse nav not laid out on desktop (visible=${r.navVisible}, ${r.navDir})`);
    if (r.modalW < 600) fail(t, `.modal-lg shrank to ${r.modalW}px`);
    if (process.env.DEBUG && (!r.closeEnd || !r.closeRow)) console.log(t, r.dbg);
    if (!r.closeEnd || !r.closeRow) fail(t, `.btn-close not in the modal's top-right`);
    if (r.titleFg !== r.headFg) fail(t, `<h2> in .modal-header is ${r.titleFg}, header text is ${r.headFg}`);
    if (!(Number(r.thZ) > Number(r.th2Z))) fail(t, `sticky th with an open dropdown not lifted (z ${r.thZ} vs ${r.th2Z})`);
    // Bar text contrast, measured on pixels: hide the text, screenshot what
    // is behind it (gradients, gloss and glass included), take the median.
    // The modal's overlay would dim the bar, so it goes first.
    await p.evaluate(() => document.getElementById('ov').style.display = 'none');
    for (const [id, label] of [['barbtn', '.btn-secondary'], ['barmuted', '.text-muted']]) {
      const loc = p.locator('#' + id), fg = await loc.evaluate(e => getComputedStyle(e).color);
      await loc.evaluate(e => e.style.setProperty('color', 'transparent', 'important'));
      const png = (await loc.screenshot()).toString('base64');
      await loc.evaluate(e => e.style.removeProperty('color'));
      const c = await p.evaluate(async ([png, fg]) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
        const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
        const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, cv.width, cv.height).data, px = [];
        for (let k = 0; k < d.length; k += 4) px.push([d[k], d[k + 1], d[k + 2]]);
        const med = [0, 1, 2].map(ch => px.map(q => q[ch]).sort((a, b) => a - b)[px.length >> 1]);
        const [r, gg, b, a = 1] = fg.match(/[\d.]+/g).map(Number);
        const f = [r, gg, b].map((v, ch) => v * a + med[ch] * (1 - a));
        const L = (c) => { const [x, y, z] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * x + 0.7152 * y + 0.0722 * z; };
        const [hi, lo] = [L(f), L(med)].sort((m, n) => n - m); return (hi + 0.05) / (lo + 0.05);
      }, [png, fg]);
      if (c < 4.5) fail(t, `${label} in .app-bar is ${c.toFixed(1)}:1 on the bar (floor 4.5)`);
    }
    const forcedOpen = await p.evaluate(() => { const d = document.getElementById('nc'); d.open = true;
      const dir = getComputedStyle(document.getElementById('ncnav')).flexDirection; d.open = false; return dir; });
    if (forcedOpen !== 'row') fail(t, `.nav-collapse forced open on desktop stacks (${forcedOpen})`);
    await p.setViewportSize({ width: 390, height: 900 });
    const small = await p.evaluate(() => { const n = document.getElementById('ncnav'), d = document.getElementById('nc');
      const closed = n.checkVisibility(); d.open = true; return { closed, dir: getComputedStyle(n).flexDirection }; });
    const lever = await p.evaluate(() => document.getElementById('lever').getBoundingClientRect().width);
    if (lever < 43.5) fail(t, `.throttle-lever fader is ${lever.toFixed(1)}px wide at 390px (floor 44)`);
    const spill = await p.evaluate(() => { const b = document.getElementById('selbox'); return b.scrollWidth - b.clientWidth; });
    // A theme's gradient selection colour once voided the pinned cell's whole background.
    const pin = await p.evaluate(() => getComputedStyle(document.getElementById('pin')).backgroundImage);
    if (pin === 'none') fail(t, 'the pinned first cell of a selected row has no background');
    const from = await p.evaluate(() => getComputedStyle(document.getElementById('rtlseek')).getPropertyValue('--_from').trim());
    if (from !== '270deg') fail(t, `a right-to-left .scrubber fills from the wrong side (${from || 'unset'})`);
    if (spill > 1) fail(t, `long option label in a narrow .select overflows its container by ${spill}px`);
    if (small.closed || small.dir !== 'column') fail(t, `.nav-collapse at 390px: closed nav visible=${small.closed}, open direction ${small.dir}`);
  }
    } finally {
      await browser.close();
    }
  }
} finally {
  close();
}
console.log(`${themes.length} themes x ${ran.join(', ') || 'no engine'}: ${failures} failure(s), ${warnings} known-issue warning(s)`);
process.exit(failures || !ran.length ? 1 : 0);
