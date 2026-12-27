#!/usr/bin/env node
// Every example page: no script error, failed request, repeated id, dangling id
// reference or dead link, on load and after pressing every button on it.
//   node test/page_errors_browser.mjs [--engine firefox|webkit]... [--theme slug] [--page name]
import { existsSync, readdirSync } from 'node:fs';
let harness;
try { harness = await import('../scripts/_harness.mjs'); }
catch (error) {
  if (error.code === 'ERR_MODULE_NOT_FOUND') {
    console.log('SKIP  Page checks: Playwright is not installed');
    process.exit(0);
  }
  throw error;
}
const { launch, openThemed, serveRoot, takeEngines } = harness;
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const theme = opt('--theme') || 'minimal', only = opt('--page');
const pages = readdirSync(new URL('..', import.meta.url)).filter((f) => f.endsWith('.html') && f !== 'index.html' && // index.html only redirects to the gallery
  (!only || f === `${only}.html`));
if (!pages.length) { console.error(`no such page: ${only}`); process.exit(1); }

const REFS = ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'popovertarget', 'commandfor', 'list', 'form'];
const readMarkup = (refs) => {
  const out = [], seen = new Set();
  for (const { id } of document.querySelectorAll('[id]')) { if (seen.has(id)) out.push(`id used twice: ${id}`); seen.add(id); }
  for (const ref of refs) for (const el of document.querySelectorAll(`[${ref}]`)) {
    for (const id of el.getAttribute(ref).split(/\s+/)) if (id && !seen.has(id)) out.push(`${ref}="${id}" points at nothing`);
  }
  for (const a of document.querySelectorAll('a[href]')) {
    const url = new URL(a.href);
    if (url.origin !== location.origin) continue;
    if (a.getAttribute('href').startsWith('#')) { if (url.hash.length > 1 && !seen.has(decodeURIComponent(url.hash.slice(1)))) out.push(`dead anchor: ${url.hash}`); }
    else out.push({ link: decodeURIComponent(url.pathname) });
  }
  return out;
};

const server = await serveRoot();
let failed = 0;
try {
  for (const engine of takeEngines(args)) {
    const browser = await launch(engine);
    if (!browser) continue;
    const queue = [...pages];
    const one = async (file) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
      const page = await context.newPage(), notes = new Set();
      page.on('pageerror', (e) => notes.add(`script error: ${e.message.split('\n')[0]}`));
      page.on('response', (r) => { if (r.status() >= 400) notes.add(`${r.status()} ${new URL(r.url()).pathname}`); });
      try {
        await page.addInitScript(() => {
          window.print = () => {};
          addEventListener('unhandledrejection', (e) => { throw new Error(`unhandled rejection: ${e.reason?.message || e.reason}`); });
        });
        if (file === 'theme-feedback.html') await page.goto(`${server.base}/${file}`);
        else await openThemed(page, `${server.base}/${file}?theme=${theme}`, theme);
        for (const note of await page.evaluate(readMarkup, REFS)) {
          if (typeof note === 'string') notes.add(note);
          else if (!existsSync(new URL(`..${note.link}`, import.meta.url))) notes.add(`dead link: ${note.link}`);
        }
        // submit buttons would leave the page; the form checks live in interaction_browser.mjs
        const pressed = await page.evaluate(() => {
          const all = [...document.querySelectorAll('button:not(:disabled)')].filter((b) => b.type !== 'submit' || !b.form);
          for (const b of all) if (b.isConnected) b.click();
          return all.length;
        });
        await page.waitForTimeout(900); // timers and animation frames the presses started
        if (process.env.VERBOSE) console.log(`      ${file}: ${pressed} buttons`);
      } catch (error) { notes.add(error.message.split('\n')[0]); }
      await context.close();
      if (notes.size) { failed++; console.error(`FAIL  [${engine}] ${file}\n      ${[...notes].join('\n      ')}`); }
    };
    await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await one(queue.shift()); }));
    await browser.close();
    console.log(`[${engine}] ${pages.length} pages checked`);
  }
} finally { server.close(); }
process.exit(failed ? 1 : 0);
