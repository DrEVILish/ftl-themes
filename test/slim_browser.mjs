#!/usr/bin/env node
// scripts/slim.py must not change how anything looks: on every example page,
// every kind of element and its ::before / ::after computes to the same styles under
// the slim stylesheet as under the full bundle, at phone and desktop widths.
//
// Usage: node test/slim_browser.mjs [--theme slug]... [--engine firefox|webkit]... [--shard i/n]
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { ROOT, takeEngines, launch, serveRoot, openThemed, themeEntries, examplePages, FREEZE_CSS } from '../scripts/_harness.mjs';

const argv = process.argv.slice(2), engines = takeEngines(argv), themes = [];
const baseSlugs = [...new Set(themeEntries().map((e) => e.split('~')[0]))];
let shard = [1, 1];
for (let i = 0; i < argv.length; i += 2) {
  if (argv[i] === '--theme' && baseSlugs.includes(argv[i + 1])) themes.push(argv[i + 1]);
  else if (argv[i] === '--shard' && /^\d+\/\d+$/.test(argv[i + 1])) {
    shard = argv[i + 1].split('/').map(Number);
    if (shard[0] < 1 || shard[1] < 1 || shard[0] > shard[1]) {
      console.error(`invalid shard: ${argv[i + 1]} (expected 1 <= i <= n)`);
      process.exit(2);
    }
  } else { console.error(`unknown or incomplete argument: ${argv[i]} ${argv[i + 1] || ''}`); process.exit(2); }
}
if (!themes.length) themes.push('fluent', 'lcars');
const pages = examplePages().filter((_, i) => i % shard[1] === shard[0] - 1);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'slim-'));
const scripts = path.join(ROOT, 'assets/js');

// One line per element: its path, then a hash of every computed property of it
// and of its drawn pseudo-elements. Elements with the same path of tags and
// classes match the same rules, so three of each kind stand for all of them.
const snapshot = () => {
  // Timed ones (a tray balloon) come and go: compare them open, every time.
  document.querySelectorAll('[popover=manual]:not(:popover-open)').forEach((el) => el.showPopover());
  const hash = (cs) => { let h = 0; for (const p of cs) { const v = cs.getPropertyValue(p); for (let i = 0; i < v.length; i++) h = (h * 31 + v.charCodeAt(i)) | 0; } return h; };
  const paths = new WeakMap(), count = new Map(), out = [];
  for (const el of document.querySelectorAll('body, body *')) {
    if (el.parentElement?.closest('svg')) continue;
    const own = `${el.tagName.toLowerCase()}.${el.className?.baseVal ?? el.className}`, full = `${paths.get(el.parentElement) || ''}>${own}`;
    paths.set(el, full);
    count.set(full, (count.get(full) || 0) + 1);
    if (count.get(full) > 3) continue;
    const pseudo = ['::before', '::after'].map((p) => { const cs = getComputedStyle(el, p); return /^(none|normal|)$/.test(cs.content) ? cs.content : hash(cs); });
    out.push(`${own} ${[hash(getComputedStyle(el)), ...pseudo].join(' ')}`);
  }
  return out;
};

// Swapped in by the server: WebKit can hang on a request Playwright intercepts.
let swap = null;
const { base, close } = await serveRoot((text, file) => (swap && file.endsWith(swap.path) ? swap.css : text));
let failed = 0, ran = 0, elements = 0;
const sizes = [];
try {
  for (const engine of engines) {
    const browser = await launch(engine);
    if (!browser) continue;
    try {
      for (const theme of themes) for (const pg of pages) {
        const file = path.join(tmp, `${theme}-${pg}.css`);
        execFileSync('python3', [path.join(ROOT, 'scripts/slim.py'), '--theme', theme, '--assets', '../assets', '--out', file, path.join(ROOT, `${pg}.html`), scripts], { stdio: 'pipe' });
        sizes.push(fs.statSync(file).size);
        // A toast or a clock can land between the two loads, or a busy machine time
        // one out: a real difference is still there the third time.
        let full = [], cut = [], diff = [], error;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const seen = [];
            for (const slim of [false, true]) {
              const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
              try {
                const page = await ctx.newPage();
                // A page's clock, timers and random data would differ between the two loads.
                await page.addInitScript(() => { Math.random = () => 0.5; window.setInterval = () => 0; const now = Date.now(); Date.now = () => now - now % 864e5; });
                swap = slim ? { path: `/dist/${theme}.css`, css: fs.readFileSync(file, 'utf8') } : null;
                await openThemed(page, `${base}/${pg}.html?theme=${theme}`, theme);
                await page.addStyleTag({ content: FREEZE_CSS });
                await page.waitForFunction(() => !document.querySelector('[data-boot-screen]')?.checkVisibility());
                const both = [];
                for (const width of [1280, 390]) { await page.setViewportSize({ width, height: 800 }); both.push(...(await page.evaluate(snapshot)).map((l) => `${width} ${l}`)); }
                seen.push(both);
              } finally {
                await ctx.close();
              }
            }
            [full, cut] = seen; diff = full.filter((l, i) => l !== cut[i]); error = null;
            if (!diff.length && full.length === cut.length) break;
          } catch (err) { error = err; }
        }
        if (error) { failed++; console.log(`FAIL  [${engine}] ${theme} ${pg}: ${String(error.message).split('\n')[0]}`); continue; }
        ran++; elements += full.length;
        if (diff.length || full.length !== cut.length) { failed++; console.log(`FAIL  [${engine}] ${theme} ${pg}: ${diff.length} of ${full.length} differ, e.g. ${diff.slice(0, 3).map((l) => l.split(' ').slice(0, -3).join(' ')).join(' | ')}`); }
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
sizes.sort((a, b) => a - b);
const sizeSummary = sizes.length ? `slim files ${sizes[0] >> 10}-${sizes.at(-1) >> 10} KB, median ${sizes[sizes.length >> 1] >> 10} KB` : 'no slim files built';
console.log(`slim_browser: ${ran} pages, ${elements} elements compared, ${failed} failure(s); ${sizeSummary}`);
process.exit(failed || !ran ? 1 : 0);
