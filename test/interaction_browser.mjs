#!/usr/bin/env node
// Real-browser checks for behaviour the mocked JS tests cannot see: window
// geometry, stacking, cross-frame tints, RTL scrolling and audio timing.
//   node test/interaction_browser.mjs [--engine firefox|webkit]...
import assert from 'node:assert/strict';
let harness;
try { harness = await import('../scripts/_harness.mjs'); }
catch (error) {
  if (error.code === 'ERR_MODULE_NOT_FOUND') {
    console.log('SKIP  Interaction checks: Playwright is not installed');
    process.exit(0);
  }
  throw error;
}
const { launch, openThemed, serveRoot, takeEngines } = harness;

// A silent WAV, so a "real file" track needs no fixture.
const wav = (seconds) => {
  const rate = 8000, n = Math.round(rate * seconds), b = Buffer.alloc(44 + n, 128);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate, 28);
  b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40);
  return b;
};

const server = await serveRoot();
const CASES = {
  async 'growing a window stops at the desktop edge'(page) {
    await openThemed(page, `${server.base}/desktop.html?theme=windows95`, 'windows95');
    await page.evaluate(() => window.osDesktopApps.openBuiltIn('open-notepad'));
    const win = page.locator('.desktop-window.is-active');
    await win.waitFor();
    await page.waitForTimeout(600); // the opening animation and fit-to-content
    for (const dir of ['e', 's', 'se']) {
      const before = await win.boundingBox();
      const h = await win.locator(`.window-resize[data-resize="${dir}"]`).boundingBox();
      await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
      await page.mouse.down();
      await page.mouse.move(1279, 799, { steps: 4 });
      await page.mouse.up();
      const after = await win.boundingBox();
      assert.ok(Math.abs(after.x - before.x) <= 1 && Math.abs(after.y - before.y) <= 1, `${dir}: the far edge moved ${JSON.stringify({ before, after })}`);
      if (dir !== 'se') assert.ok(after.width > before.width || after.height > before.height, `${dir}: the window did not grow`);
    }
  },
  async 'Always On Top survives raising another window'(page) {
    await openThemed(page, `${server.base}/desktop.html?theme=winxp-luna`, 'winxp-luna');
    const z = await page.evaluate(() => {
      window.osDesktopApps.openBuiltIn('open-taskmgr');
      const tm = document.querySelector('[data-os-taskmgr]').closest('.desktop-window');
      tm.querySelector('[data-tm-act="always-top"]').click();
      window.osDesktopApps.openBuiltIn('open-notepad');
      const other = document.querySelector('.desktop-window.is-active');
      window.ftlWindows.focus(tm); window.ftlWindows.focus(other);
      const on = [tm, other].map((w) => +getComputedStyle(w).zIndex);
      tm.querySelector('[data-tm-act="always-top"]').click();
      window.ftlWindows.focus(other);
      return { on, off: [tm, other].map((w) => +getComputedStyle(w).zIndex), same: tm === other };
    });
    assert.ok(!z.same && z.on[0] > z.on[1], `pinned Task Manager is covered: ${JSON.stringify(z)}`);
    assert.ok(z.off[0] < z.off[1], `unpinned Task Manager still on top: ${JSON.stringify(z)}`);
  },
  async 'arrow keys step a split from its real size'(page) {
    await openThemed(page, `${server.base}/components-navigation.html?theme=minimal`, 'minimal');
    const now = await page.evaluate(() => {
      const split = document.querySelector('.split:has(> .split-handle)'), handle = split.querySelector('.split-handle');
      const vertical = split.classList.contains('is-vertical');
      const size = () => { const s = split.getBoundingClientRect(), p = split.firstElementChild.getBoundingClientRect(); return vertical ? p.height / s.height * 100 : p.width / s.width * 100; };
      split.style.setProperty('--split-size', '240px');
      const before = size();
      handle.focus();
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      return { before, after: +handle.getAttribute('aria-valuenow') };
    });
    assert.ok(Math.abs(now.after - Math.max(18, now.before + 3)) <= 1.5, JSON.stringify(now));
  },
  async 'picking a sub-theme beats a ?tint= link and a tint synced by the desktop'(page) {
    const tint = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--aero-tint'));
    const pick = (value) => page.evaluate((v) => {
      const p = [...document.querySelectorAll('select')].find((s) => [...s.options].some((o) => o.value === v));
      p.value = v; p.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
    await openThemed(page, `${server.base}/dashboard.html?theme=win7-aero&tint=%23ff0000`, 'win7-aero');
    assert.equal(await tint(), '#ff0000');
    await pick('win7-aero:ruby');
    await page.waitForFunction(() => document.documentElement.dataset.variant === 'ruby');
    await page.waitForTimeout(100);
    assert.equal(await tint(), '', 'the link tint survived the pick');

    // The other direction, both sides live: desktop -> app window -> desktop.
    for (const app of ['components.html', 'dashboard.html']) {
      await openThemed(page, `${server.base}/desktop.html?theme=win7-aero`, 'win7-aero');
      await page.evaluate((a) => window.osDesktopApps.open(a), app);
      const sel = `.desktop-window[data-app-href="${app}"] iframe.app-window-frame`;
      const inFrame = (fn, arg) => page.evaluate(([s, f, a]) => new Function('doc', 'win', 'a', f)(document.querySelector(s).contentDocument, document.querySelector(s).contentWindow, a), [sel, fn, arg]);
      await page.waitForFunction((s) => document.querySelector(s)?.contentDocument?.querySelector('option[value="win7-aero:ruby"]'), sel);
      await page.evaluate((s) => document.querySelector(s).contentWindow.postMessage({ type: 'os:sync', theme: 'win7-aero', prefs: {}, tint: { token: '--aero-tint', value: '#00ff00' } }, location.origin), sel);
      await page.waitForFunction((s) => document.querySelector(s).contentDocument.documentElement.style.getPropertyValue('--aero-tint') === '#00ff00', sel);
      await inFrame(`const p = doc.querySelector('option[value="win7-aero:ruby"]').closest('select'); p.value = 'win7-aero:ruby'; p.dispatchEvent(new win.Event('change', { bubbles: true }));`);
      await page.waitForFunction(() => document.documentElement.dataset.variant === 'ruby');
      assert.equal(await inFrame(`return doc.documentElement.style.getPropertyValue('--aero-tint')`), '', `${app}: the synced tint survived the pick`);
    }
  },
  async 'carousel dots follow a right-to-left carousel'(page) {
    await openThemed(page, `${server.base}/marketing.html?theme=minimal`, 'minimal');
    const got = await page.evaluate(async () => {
      document.documentElement.dir = 'rtl';
      const nav = document.querySelector('.carousel-nav:has(.carousel-next)') || document.querySelector('.carousel-nav');
      const c = document.querySelector('.carousel');
      c.style.scrollBehavior = 'auto';
      c.scrollTo({ left: -c.clientWidth });
      await new Promise((r) => setTimeout(r, 400));
      return { dot: document.querySelector('.carousel-nav [aria-current="true"]')?.hash, slide: '#' + c.children[1].id, nav: !!nav };
    });
    assert.equal(got.dot, got.slide, JSON.stringify(got));
  },
  async 'Winamp lets a real file finish'(page) {
    await page.route('**/interaction-test.wav', (r) => r.fulfill({ contentType: 'audio/wav', body: wav(8.4) }));
    await openThemed(page, `${server.base}/winamp.html?theme=winamp-classic`, 'winamp-classic');
    const got = await page.evaluate(async () => {
      const wa = window.osWinamp;
      // Listed as 1 s long; the file runs 8.4 s (WebKit without a sound card plays about 1.5 s ahead).
      wa.addTracks([{ title: 'Test', duration: 1, url: 'interaction-test.wav' }]);
      const i = wa.getState().trackCount - 1;
      wa.playTrack(i);
      await new Promise((r) => setTimeout(r, 1700));
      return { i, now: wa.getState().currentIndex, dur: wa.getState().currentTrack.duration, row: document.querySelectorAll('.wa-pl-row[aria-current="true"]').length };
    });
    assert.equal(got.now, got.i, `skipped to the next track early: ${JSON.stringify(got)}`);
    assert.equal(got.row, 1);
    assert.ok(got.dur === 1 || Math.abs(got.dur - 8.4) < 0.1, `rounded duration: ${got.dur}`);
  },
};

let failed = 0;
try {
  for (const engine of takeEngines(process.argv.slice(2))) {
    const browser = await launch(engine);
    if (!browser) continue;
    await Promise.all(Object.entries(CASES).map(async ([name, run]) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
      try { await run(await context.newPage()); console.log(`pass  [${engine}] ${name}`); }
      catch (error) { failed++; console.error(`FAIL  [${engine}] ${name}\n      ${String(error.message).split('\n').slice(0, 3).join('\n      ')}`); }
      finally { await context.close(); }
    }));
    await browser.close();
  }
} finally { server.close(); }
process.exit(failed ? 1 : 0);
