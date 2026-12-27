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
  async 'a snapped window is sized by CSS and goes back to its size'(page) {
    await openThemed(page, `${server.base}/desktop.html?theme=windows95`, 'windows95');
    await page.evaluate(() => window.osDesktopApps.openBuiltIn('open-notepad'));
    await page.waitForTimeout(600);
    const box = () => page.evaluate(() => {
      const w = document.querySelector('.desktop-window.is-active'), r = w.getBoundingClientRect(), s = w.closest('.desktop-screen').getBoundingClientRect();
      return { x: Math.round(r.x - s.x), w: Math.round(r.width), stage: Math.round(s.width) };
    });
    const before = await box();
    for (const side of ['left', 'right']) {
      await page.evaluate((d) => window.ftlWindows.snap(document.querySelector('.desktop-window.is-active'), d), side);
      for (const width of [1280, 1100]) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForTimeout(400);
        const b = await box();
        assert.ok(Math.abs(b.w - b.stage / 2) <= 2 && Math.abs(b.x - (side === 'left' ? 0 : b.stage / 2)) <= 2, `${side} at ${width}: ${JSON.stringify(b)}`);
      }
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    await page.evaluate(() => { const w = document.querySelector('.desktop-window.is-active'); window.ftlWindows.maximize(w, true); window.ftlWindows.maximize(w, false); });
    await page.waitForTimeout(400);
    assert.deepEqual(await box(), before);
  },
  async 'window buttons work from HTML state alone'(page) {
    await openThemed(page, `${server.base}/components-surfaces.html?theme=fluent`, 'fluent');
    const w1 = page.locator('#w1'), reopen = page.locator('#w-demo [type=reset]');
    assert.ok(!(await reopen.isVisible()));
    const small = (await w1.boundingBox()).width;
    await w1.locator('.btn-max').click();
    await page.waitForTimeout(400);
    assert.ok((await w1.boundingBox()).width > small + 100, 'maximize');
    // Double-click on the title toggles the same checkbox, both ways.
    await w1.locator('.modal-header').dblclick({ position: { x: 40, y: 12 } });
    await page.waitForTimeout(400);
    assert.ok(Math.abs((await w1.boundingBox()).width - small) < 2, 'restore by double-click');
    await w1.locator('.modal-header').dblclick({ position: { x: 40, y: 12 } });
    await page.waitForTimeout(400);
    await w1.locator('.btn-max').click();
    await page.waitForTimeout(400);
    assert.ok(Math.abs((await w1.boundingBox()).width - small) < 2, 'the button undoes a double-click');
    await w1.locator('.btn-close').click();
    await page.locator('#w2-closed').focus();
    await page.keyboard.press('Space');
    assert.ok(!(await w1.isVisible()) && !(await page.locator('#w2').isVisible()), 'close');
    await reopen.click();
    assert.ok((await w1.isVisible()) && (await page.locator('#w2').isVisible()) && !(await reopen.isVisible()), 'reopen');
    await openThemed(page, `${server.base}/components.html?theme=fluent`, 'fluent');
    const q = page.locator('#qa-win-modal');
    for (const [btn, back] of [['.btn-min', '.qa-restore'], ['.btn-close', '.qa-reopen']]) {
      await q.locator(btn).click();
      assert.ok(!(await q.isVisible()), btn);
      await page.locator(back).click();
      assert.ok((await q.isVisible()) && !(await page.locator(back).isVisible()), back);
    }
  },
  async 'forms are checked by the browser and stay on the page'(page) {
    await openThemed(page, `${server.base}/settings.html?theme=fluent`, 'fluent');
    await page.locator('nav .list-item', { hasText: 'Account' }).click();
    await page.getByRole('button', { name: 'Update account' }).click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'a-pass');
    assert.ok(await page.locator('#a-pass-err').isVisible());
    await page.locator('#a-pass').fill('long enough now');
    await page.getByRole('button', { name: 'Update account' }).click();
    assert.equal(await page.locator('#s2-status').textContent(), 'Changes saved.');
    assert.ok(!(await page.locator('#a-pass-err').isVisible()));

    await openThemed(page, `${server.base}/powerstation.html?theme=fluent`, 'fluent');
    const badges = () => page.$$eval('[data-pwr-badge]', (b) => b.filter((x) => x.checkVisibility()).map((x) => x.dataset.pwrBadge).join());
    assert.equal(await badges(), 'sync');
    await page.locator('#pwr-transport label', { hasText: 'Hold' }).click();
    assert.equal(await badges(), 'hold');
    await page.getByRole('button', { name: /Confirm SCRAM/ }).click();
    await page.locator('#ps-scram-go').click();
    assert.ok((await page.locator('#ps-scram-err').isVisible()) && await badges() === 'hold');
    await page.locator('#ps-scram-confirm').fill('scram');
    await page.locator('#ps-scram-go').click();
    assert.equal(await badges(), 'scram');
    assert.ok(!(await page.locator('#demo-modal').isVisible()));

    for (const name of ['components-experience', 'components-forms', 'components-shop']) {
      await openThemed(page, `${server.base}/${name}.html?theme=fluent`, 'fluent');
      const url = page.url();
      const seen = await page.evaluate(async () => {
        const form = document.querySelector('main form[method="dialog"]');
        const bad = !form.checkValidity();
        let sent = 0;
        form.addEventListener('submit', () => sent++);
        form.requestSubmit();
        const blocked = sent === 0;
        form.noValidate = true;
        form.requestSubmit();
        await new Promise((r) => setTimeout(r, 300));
        return { bad, blocked, sent };
      });
      assert.ok(page.url() === url && seen.sent === 1 && seen.bad === seen.blocked, `${name}: ${JSON.stringify(seen)}`);
    }
  },
  async 'gallery filters and wallpaper position are CSS'(page) {
    await openThemed(page, `${server.base}/gallery.html?theme=windows95`, 'windows95');
    await page.locator('.theme-card').first().waitFor({ state: 'attached' });
    const got = await page.evaluate(async () => {
      const cards = [...document.querySelectorAll('.theme-card')], out = [];
      const shown = () => cards.filter((c) => getComputedStyle(c).display !== 'none');
      const set = (sel, on) => { const el = document.querySelector(sel); el.checked = on; el.dispatchEvent(new Event('change', { bubbles: true })); };
      const count = () => +document.getElementById('theme-count').textContent;
      const want = (name, test) => { const s = shown(), w = cards.filter(test); if (s.length !== w.length || !s.every((c) => w.includes(c)) || count() !== w.length || !w.length) out.push(`${name}: ${s.length} shown, ${w.length} wanted, count ${count()}`); };
      set('[data-qf=light]', true); want('light', (c) => c.dataset.scheme === 'light');
      set('[data-qf=dark]', true); want('light and dark', () => true);
      set('[data-qf=light]', false); want('dark', (c) => c.dataset.scheme === 'dark');
      set('[data-qf=nav]', true); want('dark with nav', (c) => c.dataset.scheme === 'dark' && c.dataset.hasNav === 'true');
      set('[data-qf=dark]', false); set('[data-qf=nav]', false); set('[data-qf=variants]', true); want('variants', (c) => c.dataset.hasVariants === 'true');
      set('[data-qf=variants]', false); set('[name=theme-cat][value=sci-fi]', true); want('category', (c) => c.dataset.category === 'sci-fi');
      const pos = document.getElementById('gallery-wp-pos'), size = () => getComputedStyle(document.querySelector('.desktop')).backgroundSize;
      for (const [v, re] of [['tile', /^96px 72px/], ['center', /^72%/], ['stretch', /^(?!96px|72%)/]]) {
        pos.value = v; pos.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise((r) => requestAnimationFrame(r));
        if (!re.test(size())) out.push(`${v}: ${size()}`);
      }
      return out;
    });
    assert.deepEqual(got, []);
  },
  async 'skipping Winamp tracks quickly keeps the new one playing'(page) {
    await openThemed(page, `${server.base}/winamp.html?theme=winamp-classic`, 'winamp-classic');
    await page.locator('input[type=file]').first().setInputFiles(['a', 'b', 'c'].map((n) => ({ name: `${n}.wav`, mimeType: 'audio/wav', buffer: wav(20) })));
    // The files land after the built-in tracks and the first one starts on its own.
    await page.evaluate(() => { const at = window.osWinamp.getState().currentIndex; window.osWinamp.playTrack(at + 1); window.osWinamp.playTrack(at + 2); });
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => window.osWinamp.getState().status), 'playing');
  },
  async 'switching themes quickly leaves no unhandled rejection'(page) {
    await page.addInitScript(() => { window.__rej = []; addEventListener('unhandledrejection', (e) => window.__rej.push(String(e.reason))); });
    await openThemed(page, `${server.base}/dashboard.html?theme=minimal`, 'minimal');
    await page.evaluate(() => { const s = document.getElementById('theme-picker'); for (const v of ['lcars', 'aqua', 'minimal', 'lcars']) { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); } });
    await page.waitForTimeout(1500);
    assert.deepEqual(await page.evaluate(() => window.__rej), []);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'lcars');
  },
  async 'a pointer menu stays on screen and keeps its width'(page) {
    await openThemed(page, `${server.base}/desktop.html?theme=windows95`, 'windows95');
    const widths = [];
    for (const [x, y] of [[640, 300], [1275, 300], [640, 740]]) {
      await page.evaluate(([cx, cy]) => {
        const t = document.querySelector('.desktop-screen');
        t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: cx, clientY: cy }));
      }, [x, y]);
      await page.waitForTimeout(400);
      const b = await page.locator('.context-menu.is-at-pointer').boundingBox();
      assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.width <= 1280 && b.y + b.height <= 800, JSON.stringify(b));
      assert.ok(Math.abs(b.x - Math.min(x, 1280 - Math.max(160, b.width) - 8)) <= 16, `not at the pointer: ${JSON.stringify(b)}`);
      widths.push(Math.round(b.width));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    assert.ok(Math.max(...widths) - Math.min(...widths) <= 1, `widths ${widths}`);
  },
  async 'the screen saver and Properties boxes are native dialogs'(page) {
    await openThemed(page, `${server.base}/desktop.html?theme=windows95`, 'windows95');
    await page.evaluate(() => { document.getElementById('saver-preview-btn').click(); });
    const b = await page.locator('.screen-saver').boundingBox();
    assert.ok(b.x === 0 && b.y === 0 && b.width >= 1265 && b.height === 800, JSON.stringify(b));
    for (const key of ['a', 'Escape']) {
      await page.keyboard.press(key);
      await page.waitForTimeout(100);
      assert.equal(await page.locator('.screen-saver').count(), 0, key);
      if (key === 'a') await page.evaluate(() => { document.getElementById('saver-preview-btn').click(); });
    }
    await page.evaluate(() => { window.osDesktopApps.showItemProperties({ label: 'Notepad' }); });
    await page.waitForTimeout(400);
    const cut = await page.evaluate(() => {
      const box = document.getElementById('os-props-dialog'), r = box.getBoundingClientRect(), out = [];
      for (const el of box.querySelectorAll('.window-title, dt, dd, button')) {
        const b = el.getBoundingClientRect();
        if (b.left < r.left || b.right > r.right || b.top < r.top || b.bottom > r.bottom) out.push(el.textContent || el.className);
      }
      return out;
    });
    assert.deepEqual(cut, [], 'cut off in the Properties box');
  },
};

let failed = 0;
try {
  for (const engine of takeEngines(process.argv.slice(2))) {
    const browser = await launch(engine);
    if (!browser) continue;
    // Four at a time: with every page competing, Firefox delivers mouse events after the check has read the page.
    const queue = Object.entries(CASES);
    const one = async ([name, run]) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      try { await run(page); assert.deepEqual(errors, [], 'the page threw'); console.log(`pass  [${engine}] ${name}`); }
      catch (error) { failed++; console.error(`FAIL  [${engine}] ${name}\n      ${String(error.message).split('\n').slice(0, 3).join('\n      ')}`); }
      finally { await context.close(); }
    };
    await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await one(queue.shift()); }));
    await browser.close();
  }
} finally { server.close(); }
process.exit(failed ? 1 : 0);
