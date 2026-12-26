#!/usr/bin/env node
// v5 harness check (PLAN.md §2 target devices, §4 touch targets, §5
// "Enforced by a check"). For every theme x example page x target device:
//
//   1. horizontal overflow: documentElement.scrollWidth past the layout
//      viewport, plus the elements that escape it (no clipping/scrolling
//      ancestor holds them)
//   2. touch targets under the tier minimum (44px mobile/tablet, 24px
//      desktop/xl); inline links in running text are exempt (WCAG 2.5.8)
//   3. mobile/tablet only: adjacent targets closer than 8px
//   4. text closer than 4px to the padding edge of a bordered/filled box
//      (chips, legends and data-audit-edge="ignore" exempt, see below)
//   5. xl only: .app capped at <= 1800px and centred
//
// Usage (Playwright resolvable from scripts/node_modules, see test/README.md):
//   node scripts/v5_audit.mjs [--theme slug[~variant]]... [--page name]...
//                             [--device name]... [--engine firefox|webkit]...
//                             [--strict]
//                             [--out report.json]
// Writes test/v5-audit/report.json (or --out, for runs side by side). Exit 0 (report mode) unless --strict
// and something failed. A failure listed for its engine in
// test/engine-known-issues.json (script "v5_audit", key
// "<theme> <device> <page> <check>", check one of overflow, targets,
// spacing, edgeText, xl, error) is reported as a warning instead.
import fs from 'fs';
import path from 'path';
import { ROOT as root, examplePages, takeEngines, launch, contextOptions, knownIssues, serveRoot, openThemed, themeEntries, FREEZE_CSS } from './_harness.mjs';

const DEVICES = {
  'iphone-se': { width: 375, height: 667, tier: 'mobile' },
  'iphone-15-pro': { width: 393, height: 852, tier: 'mobile' },
  'iphone-17-pro': { width: 402, height: 874, tier: 'mobile' },
  'iphone-18': { width: 402, height: 874, tier: 'mobile' },
  'iphone-18-landscape': { width: 874, height: 402, tier: 'tablet' },
  'iphone-17-pro-max': { width: 440, height: 956, tier: 'mobile' },
  'iphone-17-pro-max-landscape': { width: 956, height: 440, tier: 'tablet' },
  'duo-folded-safari': { width: 382, height: 580, tier: 'mobile' },
  'duo-folded': { width: 466, height: 678, tier: 'mobile' },
  'duo-folded-landscape': { width: 594, height: 368, tier: 'tablet' },
  'duo-folded-landscape-wide': { width: 678, height: 466, tier: 'tablet' },
  'duo-split-view': { width: 385, height: 571, tier: 'mobile' },
  'duo-unfolded-portrait': { width: 669, height: 867, tier: 'tablet' },
  'duo-unfolded': { width: 890, height: 626, tier: 'tablet' },
  'duo-unfolded-landscape': { width: 951, height: 585, tier: 'tablet' },
  'macbook-air': { width: 1280, height: 800, tier: 'desktop' },
  'desktop-1440p': { width: 2560, height: 1440, tier: 'xl' },
};
// Every example page (as a11y_audit), except the fixed-size share card.
const PAGES = examplePages().filter(p => p !== 'share-card');

// ---- args
const argv = process.argv.slice(2), want = { theme: [], page: [], device: [], out: [] };
const engines = takeEngines(argv);
let strict = false;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--strict') strict = true;
  else if (a.startsWith('--') && a.slice(2) in want && argv[i + 1]) want[a.slice(2)].push(argv[++i]);
  else { console.error(`unknown or incomplete argument: ${a}`); process.exit(2); }
}
const all = themeEntries();
const themes = want.theme.length ? want.theme : all;
const pages = want.page.length ? want.page : PAGES;
// Keep default scans small, but honour explicit --page choices for variants.
const variantPages = want.page.length ? pages : ['dashboard'];
const devices = want.device.length ? want.device : Object.keys(DEVICES);
for (const [list, known, what] of [[themes, all, 'theme'], [pages, PAGES, 'page'], [devices, Object.keys(DEVICES), 'device']])
  for (const x of list) if (!known.includes(x)) { console.error(`unknown ${what}: ${x} (known: ${known.join(', ')})`); process.exit(2); }

const { base, close } = await serveRoot();

// ---- the in-page measurement (runs in the browser)
function measure({ tier }) {
  const touch = tier === 'mobile' || tier === 'tablet';
  const MIN = touch ? 44 : 24, GAP = 8, EDGE = 4, CAP = 1800;
  const vw = document.documentElement.clientWidth;
  const cs = (el, p) => getComputedStyle(el, p);
  const desc = (el) => {
    const one = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') +
      [...e.classList].slice(0, 2).map(c => '.' + c).join('');
    const txt = (el.innerText || el.getAttribute('aria-label') || (/^(button|submit|reset)$/.test(el.type) ? el.value : '') || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    return (el.parentElement && el.parentElement !== document.body ? one(el.parentElement) + ' > ' : '') + one(el) + (txt ? ` "${txt}"` : '');
  };
  const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest('[inert]');
  const clipsX = (el) => cs(el).overflowX !== 'visible';
  const r1 = (n) => Math.round(n * 10) / 10;

  // 1. overflow: elements whose right edge passes the viewport with no
  // clipping/scrolling ancestor to hold them. Only the outermost escapee of
  // each subtree is reported.
  const escapes = new Set();
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (!r.width || r.right <= vw + 0.5 || !visible(el)) continue;
    let a = el.parentElement, held = false;
    for (; a && a !== document.body; a = a.parentElement) if (clipsX(a)) { held = true; break; }
    if (!held) escapes.add(el);
  }
  const outer = [...escapes].filter(el => !escapes.has(el.parentElement))
    .map(el => ({ el: desc(el), px: r1(el.getBoundingClientRect().right - vw) })).sort((a, b) => b.px - a.px);
  // Nothing escaped but the page still scrolls: a ::before/::after or bare
  // text did it, which only shows as its own box's scrollWidth.
  if (!outer.length && document.documentElement.scrollWidth > vw) {
    const wide = [...document.body.querySelectorAll('*')].filter(el => visible(el) && !clipsX(el) && el.scrollWidth > el.clientWidth && el.getBoundingClientRect().left + el.scrollWidth > vw + 0.5);
    for (const el of wide.filter(e => !wide.some(o => o !== e && e.contains(o)))) outer.push({ el: desc(el) + ' (generated content or text)', px: r1(el.getBoundingClientRect().left + el.scrollWidth - vw) });
  }
  const overflow = { px: Math.max(0, document.documentElement.scrollWidth - vw), elements: outer.length, worst: outer.slice(0, 10) };

  // 2. touch targets. A checkbox/radio with a <label> is hit through the
  // label, so the label is measured instead. A positioned ::before/::after (the §4 hit
  // area expander) counts towards the hit size.
  const SEL = 'a[href], button, input:not([type=hidden]), select, textarea, summary, label, [role=button], [role=tab], [role=menuitem], [role=switch], [tabindex]:not([tabindex="-1"])';
  const blockOf = (el) => { let a = el.parentElement; while (a && cs(a).display.startsWith('inline')) a = a.parentElement; return a; };
  const inlineLink = (el) => el.tagName === 'A' && cs(el).display === 'inline' &&
    (blockOf(el)?.innerText || '').trim().length > (el.innerText || '').trim().length + 1;
  const hitSize = (el, r) => {
    let w = r.width, h = r.height;
    for (const p of ['::before', '::after']) {
      const s = cs(el, p);
      if (s.content === 'none' || s.display === 'none' || !/absolute|fixed/.test(s.position)) continue;
      const px = (v) => v.endsWith('px') ? parseFloat(v) : null;
      const [t, rt, b, l] = [s.top, s.right, s.bottom, s.left].map(px);
      const pw = l !== null && rt !== null ? el.clientWidth - l - rt : parseFloat(s.width) || 0;
      const ph = t !== null && b !== null ? el.clientHeight - t - b : parseFloat(s.height) || 0;
      w = Math.max(w, pw); h = Math.max(h, ph);
    }
    return [w, h];
  };
  const docW = document.documentElement.scrollWidth;
  const targets = [];
  for (const el of document.querySelectorAll(SEL)) {
    const check = (c) => c && /^(checkbox|radio)$/.test(c.type);
    if (el.tagName === 'LABEL' && !check(el.control)) continue;
    if (check(el) && el.labels && [...el.labels].some(visible)) continue;
    if (!visible(el) || inlineLink(el)) continue;
    // A stretched link's hit area is its positioned ancestor (the card).
    if (el.matches('.stretched-link')) { const host = el.offsetParent; if (host && host !== document.body) { const hr = host.getBoundingClientRect(); targets.push({ el, r: hr, w: hr.width, h: hr.height }); continue; } }
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.right <= 0 || r.left >= docW) continue;
    const [w, h] = hitSize(el, r);
    targets.push({ el, r, w, h });
  }
  // Grouped window caption buttons (minimise, maximise, close) keep their
  // titlebar's drawn size by design (14px on Windows 95) under a mouse; on
  // touch, core extends their height to the full target.
  const caption = (el) => el.matches('.modal-header :is(.btn-min, .btn-max, .btn-close)') && !!el.closest('.modal-header').querySelector('.btn-min, .btn-max');
  const small = targets.filter(t => caption(t.el) ? touch && t.h < MIN - 0.5 : t.w < MIN - 0.5 || t.h < MIN - 0.5)
    .sort((a, b) => Math.min(a.w, a.h) - Math.min(b.w, b.h))
    .map(t => ({ el: desc(t.el), w: r1(t.w), h: r1(t.h) }));

  // 3. spacing between targets (touch tiers). ponytail: O(n²) pair scan,
  // fine for a few hundred targets per page.
  const tight = [];
  if (touch) for (let i = 0; i < targets.length; i++) for (let j = i + 1; j < targets.length; j++) {
    const a = targets[i], b = targets[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    // WCAG 2.5.8: spacing only matters around undersized targets; full-size
    // rows stacked edge to edge (menus, lists, iOS-style groups) are fine.
    const big = (t) => t.w >= MIN - 0.5 && t.h >= MIN - 0.5;
    if (big(a) && big(b)) continue;
    if (caption(a.el) && caption(b.el)) continue;
    // Joined controls (.input-group) touch by design; their size is still checked.
    if (a.el.parentElement === b.el.parentElement && a.el.parentElement.matches('.input-group')) continue;
    const dx = Math.max(0, b.r.left - a.r.right, a.r.left - b.r.right), dy = Math.max(0, b.r.top - a.r.bottom, a.r.top - b.r.bottom);
    const gap = Math.max(dx, dy);
    if (gap < GAP - 0.5) tight.push({ a: desc(a.el), b: desc(b.el), gap: r1(gap) });
  }
  tight.sort((a, b) => a.gap - b.gap);

  // 4. text vs. the padding edge of the nearest bordered or filled box.
  const alpha = (c) => { const m = c.match(/[\d.]+/g); return !m ? 0 : m.length > 3 ? +m[3] : 1; };
  const bgOf = new Map();
  const effBg = (el) => {
    if (!el) return 'rgb(255, 255, 255)';
    if (!bgOf.has(el)) { const c = cs(el).backgroundColor; bgOf.set(el, alpha(c) > 0 ? c : effBg(el.parentElement)); }
    return bgOf.get(el);
  };
  const boxOf = new Map();
  // A filled box is checked on all four sides; a box drawn only by borders
  // (a row separator, a callout's left rule) only on its bordered sides.
  const SIDES = ['Top', 'Right', 'Bottom', 'Left'];
  const sidesOf = (el) => {
    const s = cs(el);
    if (s.backgroundImage !== 'none' || s.boxShadow !== 'none' ||
      (alpha(s.backgroundColor) > 0 && s.backgroundColor !== effBg(el.parentElement))) return SIDES;
    const b = SIDES.filter(k => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none' && alpha(s[`border${k}Color`]) > 0);
    return b.length ? b : null;
  };
  const isBox = (el) => sidesOf(el) !== null;
  const box = (el) => {
    if (!el || el === document.body || el === document.documentElement) return null;
    if (!boxOf.has(el)) boxOf.set(el, isBox(el) ? el : box(el.parentElement));
    return boxOf.get(el);
  };
  const edge = [];
  const EDGE_EXEMPT = '.badge, code, kbd, samp, mark, .mention, .tag, .visually-hidden, legend, .carousel-prev, .carousel-next, [data-audit-edge="ignore"]';
  const range = document.createRange();
  for (const el of document.body.querySelectorAll('*')) {
    const texts = [...el.childNodes].filter(n => n.nodeType === 3 && n.data.trim());
    if (!texts.length || /^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT)$/.test(el.tagName) || !visible(el)) continue;
    // Exempt, whatever their display: chips (badges, code, kbd, samp, mark,
    // mentions, tags), whose tight padding is the design and of which WCAG
    // asks nothing; hidden labels; captions that sit on a frame line by
    // design (legend); single-glyph arrow buttons (carousel prev/next),
    // centred in a fixed box, not text; and an explicit opt-out, data-audit-edge="ignore",
    // on the text's element, an ancestor, or the box itself.
    if (el.closest(EDGE_EXEMPT) || cs(el).color === 'rgba(0, 0, 0, 0)') continue; // transparent: carousel dots
    // Visually hidden by clipping (a stacked table's thead, .visually-hidden): nobody sees its text.
    let hid = false;
    for (let a = el; a && !hid; a = a.parentElement) hid = /^inset\(50%/.test(cs(a).clipPath);
    if (hid) continue;
    const b = box(el);
    if (!b || b.matches('[data-audit-edge="ignore"]')) continue;
    range.setStartBefore(texts[0]); range.setEndAfter(texts[texts.length - 1]);
    const t = range.getBoundingClientRect();
    if (t.width < 2 || t.height < 2) continue;
    const br = b.getBoundingClientRect(), s = cs(b);
    const pad = { l: br.left + parseFloat(s.borderLeftWidth), r: br.right - parseFloat(s.borderRightWidth),
      t: br.top + parseFloat(s.borderTopWidth), b: br.bottom - parseFloat(s.borderBottomWidth) };
    // A row midway through a scrolling dialog can briefly touch the bottom
    // of its viewport. Measure the actual content edges, including the first
    // and last rows, regardless of scroll position.
    if (/auto|scroll/.test(s.overflowY) && b.scrollHeight > b.clientHeight) {
      pad.t -= b.scrollTop;
      pad.b += b.scrollHeight - b.clientHeight - b.scrollTop;
    }
    if (/auto|scroll/.test(s.overflowX) && b.scrollWidth > b.clientWidth) {
      const extra = b.scrollWidth - b.clientWidth;
      pad.l -= b.scrollLeft + (s.direction === 'rtl' ? extra : 0);
      pad.r += (s.direction === 'rtl' ? 0 : extra) - b.scrollLeft;
    }
    const dist = { Left: t.left - pad.l, Right: pad.r - t.right, Top: t.top - pad.t, Bottom: pad.b - t.bottom };
    const d = Math.min(...sidesOf(b).map(k => dist[k]));
    if (d >= EDGE - 0.5) continue;
    // Fine if something between clips text that is past the edge (ellipsis),
    // or scrolls it: its place against the outer box then means nothing.
    let held = false;
    for (let a = el; a && !held; a = a === b ? null : a.parentElement) {
      held = a !== b && /auto|scroll/.test(cs(a).overflowY) || d < 0 && (cs(a).overflowX !== 'visible' || cs(a).overflowY !== 'visible');
    }
    if (held) continue;
    edge.push({ el: desc(el), box: desc(b), d: r1(d) });
  }
  edge.sort((a, b) => a.d - b.d);

  // 5. xl cap on the app shell. A page without .app (marketing's full-bleed
  // bands) is n/a: §3 caps the shell, not every layout.
  let xl = null;
  if (tier === 'xl') {
    const app = document.querySelector('.app');
    if (app) {
      const r = app.getBoundingClientRect(), left = r1(r.left), right = r1(vw - r.right);
      xl = { el: desc(app).replace(/ ".*/, ''), width: r1(r.width), left, right, ok: r.width <= CAP + 0.5 && Math.abs(left - right) <= 1 };
    }
  }

  return { viewport: vw, overflow, targets: { min: MIN, checked: targets.length, small: small.length, worst: small.slice(0, 10) },
    spacing: touch ? { min: GAP, tight: tight.length, worst: tight.slice(0, 10) } : null,
    edgeText: { min: EDGE, count: edge.length, sample: edge.slice(0, 10) }, xl };
}

// ---- run
const results = [];
for (const engine of engines) {
  const browser = await launch(engine);
  if (!browser) { results.push({ engine, skipped: true }); continue; }
  const known = knownIssues(engine, 'v5_audit');
  console.log(`\n[${engine}]`);
  console.log(['theme'.padEnd(22), 'device'.padEnd(14), 'page'.padEnd(13), ...['overflow', 'small', 'tight', 'edge', 'xl-cap'].map(h => h.padStart(8))].join(' '));
  for (const dname of devices) {
    const d = DEVICES[dname], touch = d.tier !== 'desktop' && d.tier !== 'xl';
    const ctx = await browser.newContext(contextOptions(engine, { viewport: { width: d.width, height: d.height }, hasTouch: touch, isMobile: touch }));
    const pw = await ctx.newPage();
    for (const entry of themes) {
      const [slug, variant] = entry.split('~');
      for (const pg of variant ? variantPages : pages) {
        const url = `${base}/${pg}.html?theme=${slug}` + (variant ? `&variant=${variant}` : '') + (pg === 'components' ? '&embed=1' : '');
        const row = { engine, theme: entry, device: dname, tier: d.tier, page: pg };
        let checks = [];
        try {
          await openThemed(pw, url, slug);
          if (pg === 'gallery') {
            await pw.waitForFunction(() => !document.querySelector('[data-boot-screen]:not([hidden])'), null, { timeout: 5000 });
            const logonUser = pw.locator('.logon-user').first();
            if (await logonUser.isVisible().catch(() => false)) await logonUser.click();
          }
          await pw.addStyleTag({ content: FREEZE_CSS });
          Object.assign(row, await pw.evaluate(measure, { tier: d.tier }));
          checks = [['overflow', row.overflow.px > 0 || row.overflow.elements > 0], ['targets', row.targets.small > 0],
            ['spacing', (row.spacing?.tight ?? 0) > 0], ['edgeText', row.edgeText.count > 0], ['xl', row.xl?.ok === false]]
            .filter(([, bad]) => bad).map(([k]) => k);
        } catch (err) {
          row.error = String(err?.message || err); checks = ['error'];
        }
        const excused = checks.map(c => known(`${entry} ${dname} ${pg} ${c}`)).filter(Boolean);
        if (excused.length) row.knownIssues = excused.map(e => e.reason || e.match);
        row.fail = excused.length < checks.length;
        results.push(row);
        const x = row.error ? ['ERROR', '', '', '', row.error.split('\n')[0]]
          : [row.overflow.px + (row.overflow.elements ? `/${row.overflow.elements}el` : ''), row.targets.small, row.spacing ? row.spacing.tight : '-',
            row.edgeText.count, row.xl ? (row.xl.ok ? 'ok' : `NO ${row.xl.width}w ${row.xl.left}/${row.xl.right}`) : d.tier === 'xl' ? 'n/a' : '-'];
        console.log([entry.padEnd(22), dname.padEnd(14), pg.padEnd(13), ...x.map(v => String(v).padStart(8)),
          row.fail ? ' FAIL' : checks.length ? ' warn (known issue)' : ' pass'].join(' '));
      }
    }
    await ctx.close();
  }
  await browser.close();
}
close();

const out = path.resolve(want.out[0] || path.join(root, 'test/v5-audit/report.json'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ generated: new Date().toISOString(), devices: DEVICES, results }, null, 1));
const failed = results.filter(r => r.fail).length, runs = results.filter(r => !r.skipped).length;
console.log('\nColumns: overflow px[/escaping elements], small targets, tight pairs, edge text, xl cap.');
console.log(`Report: ${path.relative(root, out)}`);
console.log(`${runs} runs, ${failed} failing.`);
process.exit(strict && (failed || !runs) ? 1 : 0);
