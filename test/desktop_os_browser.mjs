#!/usr/bin/env node
// Multi-device & multi-OS browser test suite (Firefox + WebKit ONLY — never Chromium).
// Verifies immersive OS shell chrome, zero overflow/collision across iPhone 18,
// iPhone Duo Folded/Unfolded (both orientations), and desktop viewports,
// live in-OS sub-theme switching, OS-adaptive labels, and embedded sub-app windows.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ENGINES,
  serveRoot,
  launch,
  openThemed,
  contextOptions,
  FREEZE_CSS,
} from '../scripts/_harness.mjs';

const args = process.argv.slice(2);
const wantEngines = [];
let shotsDir = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--engine' && args[i + 1]) {
    const e = args[++i];
    if (!ENGINES.includes(e)) {
      console.error(`Unsupported engine ${e}; allowed: ${ENGINES.join(', ')}`);
      process.exit(2);
    }
    if (!wantEngines.includes(e)) wantEngines.push(e);
  } else if (args[i] === '--shots' && args[i + 1]) {
    shotsDir = path.resolve(args[++i]);
  }
}
const engines = wantEngines.length ? wantEngines : ENGINES;

const VIEWPORTS = [
  { name: 'iphone-18-portrait', width: 402, height: 874, touch: true },
  { name: 'iphone-18-landscape', width: 874, height: 402, touch: true },
  { name: 'duo-folded-portrait', width: 466, height: 678, touch: true },
  { name: 'duo-folded-landscape', width: 678, height: 466, touch: true },
  { name: 'duo-unfolded-portrait', width: 669, height: 867, touch: true },
  { name: 'duo-unfolded-landscape', width: 951, height: 585, touch: true },
  { name: 'desktop-1280', width: 1280, height: 800, touch: false },
  { name: 'desktop-1440', width: 1440, height: 900, touch: false },
];

const OS_SUITES = [
  { slug: 'winxp-luna', shell: 'taskbar', variants: ['olive', 'royale-noir'] },
  { slug: 'win7-aero', shell: 'taskbar', variants: ['ruby'] },
  { slug: 'windows95', shell: 'taskbar', variants: [] },
  { slug: 'fluent', shell: 'taskbar', variants: ['dark'] },
  { slug: 'aqua', shell: 'dock', variants: [] },
  { slug: 'liquid-glass', shell: 'dock', variants: ['dark'] },
  { slug: 'imac-g3', shell: 'dock', variants: ['blueberry', 'tangerine'] },
  { slug: 'ios-flat', shell: 'home', variants: ['dark'] },
  { slug: 'ios-skeuomorphic', shell: 'home', variants: [] },
  { slug: 'adwaita', shell: 'dock', variants: ['dark'] },
  { slug: 'msdos', shell: 'taskbar', variants: [] },
  { slug: 'alienware', shell: 'taskbar', variants: ['invader', 'darkstar', 'area-51'] },
  { slug: 'blue-future', shell: 'taskbar', variants: [] },
];

async function waitThemeReady(page, slug, variant = '') {
  await page.waitForFunction(
    ([s, v]) => {
      const ds = document.documentElement.dataset;
      const link = document.querySelector(`link[rel="stylesheet"][href$="dist/${s}.css"]`);
      if (ds.theme !== s || (ds.variant || '') !== v || !link?.sheet) return false;
      return Boolean(getComputedStyle(document.body).getPropertyValue('--desktop-shell').trim());
    },
    [slug, variant]
  );
}

async function prepareDesktop(page, pageName) {
  if (pageName === 'gallery') {
    await page.waitForFunction(() => Boolean(document.querySelector('[data-boot-screen]')?.hidden), { timeout: 5000 });
    const logon = page.locator('.logon-user').first();
    if (await logon.isVisible().catch(() => false)) {
      await logon.click();
    }
    // Dismiss balloon toast so it doesn't obscure icon geometry measurements
    const closeBalloon = page.locator('#balloon .btn-close');
    if (await closeBalloon.isVisible().catch(() => false)) {
      await closeBalloon.click();
    }
  }
}

async function measureLayout(page, expectedThemeShell) {
  return page.evaluate((themeShell) => {
    const cs = (el) => getComputedStyle(el);
    const body = document.body;
    const shell = cs(body).getPropertyValue('--_shell').trim() || themeShell;
    const vw = document.documentElement.clientWidth;
    const overflowPx = Math.max(0, document.documentElement.scrollWidth - vw);

    const topbar = document.querySelector('.desktop > .app-bar.demo-topbar');
    const tbRect = topbar ? topbar.getBoundingClientRect() : null;
    const tbHidden = !topbar || cs(topbar).display === 'none' || tbRect.height < 1;

    const pushEl = topbar?.querySelector(':scope > .push');
    const pushHidden = !pushEl || cs(pushEl).display === 'none' || pushEl.getBoundingClientRect().width < 1;

    const navEl = topbar?.querySelector(':scope > .demo-nav');
    const navRect = navEl ? navEl.getBoundingClientRect() : null;
    const trayEl = document.querySelector('.desktop-bar > .taskbar-tray');
    const trayRect = trayEl ? trayEl.getBoundingClientRect() : null;
    const dockEl = document.querySelector('.desktop-dock');
    const dockRect = dockEl ? dockEl.getBoundingClientRect() : null;

    const visibleIcons = Array.from(document.querySelectorAll('.desktop-screen > .desktop-icons > .desktop-icon'))
      .filter((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    const firstIconTop = visibleIcons.length ? Math.min(...visibleIcons.map((el) => el.getBoundingClientRect().top)) : null;

    const openWins = Array.from(document.querySelectorAll('.desktop-window'))
      .filter((w) => w.querySelector(':scope > input.window-open:checked') || (shell === 'home' && w.querySelector(':scope > input.window-app:checked')))
      .filter((w) => {
        const m = w.querySelector(':scope > .modal');
        return m && cs(m).display !== 'none';
      });
    const topOpenWinRect = openWins.length ? openWins[0].querySelector(':scope > .modal').getBoundingClientRect() : null;

    const iconGlyphColor = visibleIcons[0]?.querySelector('.icon') ? cs(visibleIcons[0].querySelector('.icon')).color : '';

    return {
      theme: document.documentElement.dataset.theme,
      variant: document.documentElement.dataset.variant || '',
      shell,
      vw,
      overflowPx,
      tbHidden,
      tbHeight: tbRect ? Math.round(tbRect.height) : 0,
      pushHidden,
      navRight: navRect ? Math.round(navRect.right) : 0,
      trayLeft: trayRect ? Math.round(trayRect.left) : 0,
      trayBottom: trayRect ? Math.round(trayRect.bottom) : 0,
      dockRight: dockRect ? Math.round(dockRect.right) : 0,
      firstIconTop: firstIconTop === null ? null : Math.round(firstIconTop),
      topOpenWinTop: topOpenWinRect ? Math.round(topOpenWinRect.top) : null,
      iconGlyphColor,
    };
  }, expectedThemeShell);
}

function assertShellMetrics(m, label) {
  assert.ok(m.overflowPx <= 1, `${label}: horizontal overflow ${m.overflowPx}px`);
  if (m.shell === 'taskbar' || m.shell === 'home') {
    assert.equal(m.tbHidden, true, `${label}: demo-topbar must be hidden in ${m.shell} shell (h=${m.tbHeight})`);
  }
  if (m.shell === 'dock') {
    assert.equal(m.tbHidden, false, `${label}: dock shell must show OS menu bar`);
    assert.equal(m.pushHidden, true, `${label}: dock shell must hide website pill buttons`);
    assert.ok(m.tbHeight <= 52, `${label}: dock menu bar wrapped to ${m.tbHeight}px`);
    assert.ok(m.navRight <= m.trayLeft + 2, `${label}: dock menu bar nav (${m.navRight}) collided with tray (${m.trayLeft})`);
    assert.ok(m.dockRight <= m.vw + 2, `${label}: dock shelf exceeded viewport (${m.dockRight} > ${m.vw})`);
  }
  if (m.shell === 'home' && m.firstIconTop !== null) {
    assert.ok(m.firstIconTop >= m.trayBottom - 1, `${label}: home icon grid (${m.firstIconTop}) overlaps status bar (${m.trayBottom})`);
    if (m.topOpenWinTop !== null) {
      assert.ok(m.topOpenWinTop >= m.trayBottom - 1, `${label}: opened home app (${m.topOpenWinTop}) covers status bar (${m.trayBottom})`);
    }
  }
}

async function saveShot(page, name) {
  if (!shotsDir) return;
  fs.mkdirSync(shotsDir, { recursive: true });
  await page.screenshot({ path: path.join(shotsDir, `${name}.png`) });
}

const { base, close } = await serveRoot();
let totalChecks = 0;
const ranEngines = [];

try {
  for (const engine of engines) {
    const browser = await launch(engine);
    if (!browser) continue;
    ranEngines.push(engine);
    console.log(`\n[${engine}] Running multi-device & full OS suite checks...`);
    try {

    // 1. Desktop (1280x800): all 12 OS themes + key sub-theme variants on desktop.html
    {
      const vp = VIEWPORTS.find((v) => v.name === 'desktop-1280');
      const ctx = await browser.newContext(contextOptions(engine, {
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.touch,
        isMobile: vp.touch,
      }));
      const page = await ctx.newPage();

      for (const osItem of OS_SUITES) {
        const variants = ['', ...osItem.variants];
        for (const variant of variants) {
          const url = `${base}/desktop.html?theme=${osItem.slug}${variant ? `&variant=${variant}` : ''}`;
          await openThemed(page, url, osItem.slug);
          await page.addStyleTag({ content: FREEZE_CSS });
          const m = await measureLayout(page, osItem.shell);
          assert.equal(m.theme, osItem.slug);
          assert.equal(m.variant, variant);
          assertShellMetrics(m, `[${engine}] desktop.html ${osItem.slug}${variant ? '~' + variant : ''} desktop-1280`);
          if (osItem.shell === 'taskbar') {
            // The front window's task is lit on load, then follows the chosen window.
            const lit = () => page.evaluate(() => [...document.querySelectorAll('.taskbar-tasks > li > .taskbar-task')]
              .filter((el) => getComputedStyle(el).getPropertyValue('--_task-active').trim() === '1').map((el) => el.htmlFor).join());
            assert.equal(await lit(), 'app-notepad', `[${engine}] ${osItem.slug}: front window's task must be lit on load`);
            await page.evaluate(() => { document.getElementById('app-computer').checked = true; });
            assert.equal(await lit(), 'app-computer', `[${engine}] ${osItem.slug}: chosen window's task must be lit`);
            await page.evaluate(() => { document.getElementById('app-home').checked = true; });
          }
          if (osItem.slug === 'adwaita') {
            assert.equal(m.iconGlyphColor, 'rgb(255, 255, 255)', `[${engine}] adwaita icons must be white, got ${m.iconGlyphColor}`);
          }
          totalChecks += 1;
          if ((!variant || osItem.slug === 'alienware') && engine === engines[0]) {
            await saveShot(page, `desk1280-desktop-${osItem.slug}${variant ? '-' + variant : ''}`);
          }
        }
      }

      // Verify embedded sub-app launch + parent->child theme sync + Win7 Start Menu Search on desktop.html
      await openThemed(page, `${base}/desktop.html?theme=win7-aero`, 'win7-aero');
      await page.click('.taskbar-start');
      await page.waitForSelector('.start-menu:popover-open', { timeout: 3000 });
      const win7DeskMenu = await page.evaluate(() => {
        const sm = document.querySelector('.start-menu').getBoundingClientRect();
        const hd = document.querySelector('.start-menu-header').getBoundingClientRect();
        const pg = document.querySelector('.start-menu-programs').getBoundingClientRect();
        const sr = document.querySelector('.start-menu-search').getBoundingClientRect();
        const pl = document.querySelector('.start-menu-places').getBoundingClientRect();
        const ft = document.querySelector('.start-menu-footer');
        const fr = ft.getBoundingClientRect();
        return {
          sm,
          pgRightVsPlLeft: pl.left - pg.right,
          srTopVsPgBottom: sr.top - pg.bottom,
          srLeftDelta: Math.abs(sr.left - pg.left),
          plTopVsHdBottom: pl.top - hd.bottom,
          ftTopVsPlBottom: fr.top - pl.bottom,
          ftRightVsSmRight: sm.right - fr.right,
          ftOverflow: ft.scrollWidth - ft.clientWidth,
        };
      });
      assert.ok(win7DeskMenu.pgRightVsPlLeft >= -2, `[${engine}] win7 desktop Start Menu columns overlap: ${JSON.stringify(win7DeskMenu)}`);
      assert.ok(win7DeskMenu.srTopVsPgBottom >= -3 && win7DeskMenu.srLeftDelta <= 3, `[${engine}] win7 Start Menu search misaligned: ${JSON.stringify(win7DeskMenu)}`);
      assert.ok(win7DeskMenu.plTopVsHdBottom >= -3 && win7DeskMenu.ftTopVsPlBottom >= -3 && win7DeskMenu.ftOverflow <= 3, `[${engine}] win7 Start Menu right column/footer broken: ${JSON.stringify(win7DeskMenu)}`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-desktop-win7-startmenu');
      await page.click('.taskbar-start');
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-computer'); });
      await page.click('.explorer button[data-dir="apps"]');
      await page.locator('#exp-items .desktop-icon[data-app-launch="soundmixer.html"]').dblclick();
      await page.waitForSelector('.desktop-window[data-app-href="soundmixer.html"] iframe.app-window-frame');
      assert.match(page.url(), /desktop\.html/, 'Must stay inside desktop.html when launching soundmixer.html');
      const childFrame = page.frameLocator('.desktop-window[data-app-href="soundmixer.html"] iframe.app-window-frame');
      await childFrame.locator('.mixer').waitFor({ state: 'visible', timeout: 8000 });
      await page.waitForFunction(() => document.querySelector('.desktop-window[data-app-href="soundmixer.html"] iframe.app-window-frame')?.contentDocument?.documentElement.dataset.theme === 'win7-aero');
      const childTheme = await childFrame.locator('html').evaluate((el) => el.dataset.theme);
      assert.equal(childTheme, 'win7-aero', `[${engine}] Child iframe theme mismatch`);

      // Switch sub-theme chip inside Display Properties and check parent + child iframe sync
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-display'); });
      await page.click('#display-variants button[data-theme-chip="win7-aero:ruby"]');
      await page.waitForFunction(() => document.documentElement.dataset.variant === 'ruby');
      await page.waitForFunction(() => {
        const f = document.querySelector('.desktop-window[data-app-href="soundmixer.html"] iframe.app-window-frame');
        return f?.contentDocument?.documentElement?.dataset?.variant === 'ruby';
      });
      await page.evaluate(() => { window.osDesktopApps.open('soundmixer.html'); });
      if (engine === engines[0]) await saveShot(page, 'desk1280-desktop-win7-ruby-soundmixer');
      totalChecks += 3;

      // 1b. Verify built-in Web Browser, Terminal, and 5-tab Task Manager on desktop.html
      await openThemed(page, `${base}/desktop.html?theme=windows95`, 'windows95');
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-browser'); });
      await page.waitForSelector('[data-os-browser]');
      await page.fill('[data-os-browser] [data-browser-address]', 'ftl://home');
      await page.click('[data-os-browser] [data-browser-go]');
      await page.waitForSelector('[data-os-browser] [data-browser-builtin] h2:has-text("Start Portal")');
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-terminal'); });
      await page.fill('#term-in', 'ver');
      await page.press('#term-in', 'Enter');
      assert.ok((await page.locator('#term-out').textContent()).includes('5.1.2600'));
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-taskman'); });
      assert.equal(await page.locator('[data-os-taskmgr] .tabs > .tab').count(), 5);
      assert.equal(await page.locator('[data-os-taskmgr] .tm-status > *').count(), 3);
      totalChecks += 3;

      await ctx.close();
    }

    // 2. gallery.html interactions: 1.5s XP boot hold, Start Menu flyouts & right-click,
    //    Web Browser, Command Prompt, 5-tab XP Task Manager, auto-sizing, OS switcher & embedded app launch
    {
      const vp = VIEWPORTS.find((v) => v.name === 'desktop-1280');
      const ctx = await browser.newContext(contextOptions(engine, {
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.touch,
        isMobile: vp.touch,
      }));
      const page = await ctx.newPage();

      // Verify WinXP boot loading screen holds for ~1.5s and balloon waits until dismissal
      const bootT0 = Date.now();
      await page.goto(`${base}/gallery.html?theme=winxp-luna`, { waitUntil: 'domcontentloaded' });
      await waitThemeReady(page, 'winxp-luna', '');
      const earlyState = await page.evaluate(() => ({
        splashHidden: document.querySelector('[data-boot-screen]')?.hidden,
        balloonOpen: document.getElementById('balloon')?.matches?.(':popover-open') || false,
      }));
      await page.waitForFunction(() => Boolean(document.querySelector('[data-boot-screen]')?.hidden), { timeout: 6000 });
      const bootElapsed = Date.now() - bootT0;
      assert.ok(bootElapsed >= 1200 && bootElapsed < 5000, `[${engine}] XP boot screen hold expected >=1200ms, got ${bootElapsed}ms`);
      assert.equal(earlyState.balloonOpen, false, `[${engine}] Tray balloon must wait until after XP boot splash`);

      await prepareDesktop(page, 'gallery');
      await page.addStyleTag({ content: FREEZE_CSS });
      const baseMetrics = await measureLayout(page, 'taskbar');
      assertShellMetrics(baseMetrics, `[${engine}] gallery.html winxp-luna desktop-1280`);

      // Verify Start Menu All Programs and nested leaf flyout stack above neighboring grid columns and fit in viewport
      await page.click('.taskbar-start');
      await page.hover('.start-menu-all > button');
      const allMenu = page.locator('.start-menu-all > ul');
      await allMenu.waitFor({ state: 'visible', timeout: 3000 });
      const firstSubBtn = page.locator('.start-menu-all > ul > li.has-submenu > button').first();
      await firstSubBtn.hover();
      const leafMenu = page.locator('.start-menu-all > ul > li.has-submenu > ul').first();
      await leafMenu.waitFor({ state: 'visible', timeout: 3000 });
      const xpFlyoutAudit = await page.evaluate(() => {
        const menu = document.querySelector('#start-menu');
        const all = document.querySelector('.start-menu-all > ul');
        const leaf = document.querySelector('.start-menu-all > ul > li.has-submenu > ul');
        const places = document.querySelector('.start-menu-places');
        const ar = all.getBoundingClientRect();
        const lr = leaf.getBoundingClientRect();
        const mr = menu.getBoundingClientRect();
        const allHit = document.elementFromPoint(ar.left + ar.width * 0.5, ar.top + ar.height * 0.5);
        const allRightHit = document.elementFromPoint(ar.right - 8, ar.top + ar.height * 0.5);
        const leafHit = document.elementFromPoint(lr.left + lr.width * 0.5, lr.top + lr.height * 0.5);
        return {
          vh: window.innerHeight,
          menuBottom: mr.bottom,
          allRect: { top: ar.top, bottom: ar.bottom, width: ar.width, height: ar.height },
          leafRect: { top: lr.top, bottom: lr.bottom, width: lr.width, height: lr.height },
          allInFront: Boolean(allHit && all.contains(allHit) && allRightHit && all.contains(allRightHit)),
          leafInFront: Boolean(leafHit && leaf.contains(leafHit)),
          placesZ: getComputedStyle(places).zIndex,
          allHitClass: allRightHit?.className || allRightHit?.tagName || null,
        };
      });
      assert.ok(xpFlyoutAudit.allInFront, `[${engine}] winxp-luna All Programs flyout occluded: ${JSON.stringify(xpFlyoutAudit)}`);
      assert.ok(xpFlyoutAudit.leafInFront, `[${engine}] winxp-luna All Programs leaf flyout occluded: ${JSON.stringify(xpFlyoutAudit)}`);
      assert.ok(xpFlyoutAudit.allRect.top >= 0 && xpFlyoutAudit.allRect.bottom <= xpFlyoutAudit.menuBottom + 2,
        `[${engine}] winxp-luna All Programs flyout overflows menu/taskbar: ${JSON.stringify(xpFlyoutAudit)}`);
      assert.ok(xpFlyoutAudit.leafRect.top >= 0 && xpFlyoutAudit.leafRect.bottom <= xpFlyoutAudit.vh,
        `[${engine}] winxp-luna All Programs leaf flyout overflows viewport: ${JSON.stringify(xpFlyoutAudit)}`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-start-allprograms');

      // Right-click a pinned Start Menu item: #os-ctx-menu opens WITHOUT closing #start-menu
      await page.locator('#start-menu .start-menu-programs > li > label[for="open-welcome"]').click({ button: 'right' });
      await page.waitForSelector('#os-ctx-menu:popover-open', { timeout: 3000 });
      const startCtxState = await page.evaluate(() => ({
        startOpen: Boolean(document.getElementById('start-menu')?.matches?.(':popover-open')),
        ctxOpen: Boolean(document.getElementById('os-ctx-menu')?.matches?.(':popover-open')),
        popoverAttr: document.getElementById('os-ctx-menu')?.getAttribute('popover'),
        items: Array.from(document.querySelectorAll('#os-ctx-menu [role="menuitem"]')).map((b) => b.textContent.trim()),
      }));
      assert.equal(startCtxState.startOpen, true, `[${engine}] Right-clicking Start Menu item must keep Start Menu open`);
      assert.equal(startCtxState.ctxOpen, true, `[${engine}] Start Menu right-click must open #os-ctx-menu`);
      assert.equal(startCtxState.popoverAttr, 'manual');
      assert.ok(startCtxState.items.includes('Properties'), `[${engine}] Missing Properties action: ${JSON.stringify(startCtxState.items)}`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-start-rightclick');

      // Escape closes #os-ctx-menu while keeping #start-menu open
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.getElementById('os-ctx-menu')?.matches?.(':popover-open'));
      assert.equal(await page.evaluate(() => Boolean(document.getElementById('start-menu')?.matches?.(':popover-open'))), true,
        `[${engine}] Escape should close context menu only without dismissing Start Menu`);

      // Create Desktop Shortcut via Start Menu right-click (click keeps nested menus open while moving diagonally)
      await page.click('.start-menu-all > button');
      await page.locator('.start-menu-all > ul > li.has-submenu > button:has-text("Apps")').click();
      await page.locator('.start-menu-all a[href^="dashboard.html"]').click({ button: 'right' });
      await page.waitForSelector('#os-ctx-menu button:has-text("Create Desktop Shortcut")');
      await page.click('#os-ctx-menu button:has-text("Create Desktop Shortcut")');
      assert.equal(await page.locator('.desktop-icons .desktop-icon[data-shortcut-created="1"][data-app-launch="dashboard.html"]').count(), 1);
      await page.click('.taskbar-start');

      // Verify working Web Browser (Store interaction + Portal + Search + Local Iframe + Back)
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-ie'); });
      await page.waitForSelector('.desktop-window:has(#open-ie) [data-os-browser]');
      await page.locator('[data-os-browser] button:has-text("Add to Bag")').first().click();
      assert.match((await page.locator('[data-os-browser] [data-store-cart]').textContent()) || '', /Bag \(1\)/);
      await page.fill('[data-os-browser] [data-browser-address]', 'ftl://home');
      await page.click('[data-os-browser] [data-browser-go]');
      await page.waitForSelector('[data-os-browser] h2:has-text("Start Portal")');
      assert.equal(await page.locator('[data-os-browser] [data-browser-back]').isDisabled(), false);
      await page.fill('[data-os-browser] [data-browser-address]', 'components-shop.html');
      await page.click('[data-os-browser] [data-browser-go]');
      await page.waitForSelector('[data-os-browser] iframe[data-browser-frame]:not([hidden])');
      await page.waitForFunction(() => document.querySelector('[data-browser-status]')?.textContent === 'Done');
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-browser');
      await page.click('[data-os-browser] [data-browser-back]');
      await page.waitForSelector('[data-os-browser] h2:has-text("Start Portal")');
      await page.evaluate(() => { document.getElementById('closed-ie').click(); });

      // Verify Command Prompt edge-to-edge fill, output click-to-focus, commands, and ArrowUp history
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-cmd'); });
      const cmdGap = await page.evaluate(() => {
        const wb = document.querySelector('#open-cmd')?.closest('.desktop-window')?.querySelector('.window-body');
        const tr = document.getElementById('desk-terminal');
        const br = wb.getBoundingClientRect();
        const rr = tr.getBoundingClientRect();
        return { topGap: Math.abs(rr.top - br.top), leftGap: Math.abs(rr.left - br.left), winScroll: wb.scrollHeight - wb.clientHeight };
      });
      assert.ok(cmdGap.topGap <= 1 && cmdGap.leftGap <= 1, `[${engine}] Command Prompt must fill client area without padding gap: ${JSON.stringify(cmdGap)}`);
      assert.ok(cmdGap.winScroll <= 1, `[${engine}] Command Prompt outer .window-body must not double-scroll: ${cmdGap.winScroll}`);
      await page.click('#term-out');
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'term-in');
      await page.keyboard.type('ver');
      await page.keyboard.press('Enter');
      await page.keyboard.type('dir');
      await page.keyboard.press('Enter');
      await page.keyboard.type('color 0a');
      await page.keyboard.press('Enter');
      assert.ok((await page.locator('#term-out').textContent()).includes('5.1.2600'));
      await page.keyboard.press('ArrowUp');
      assert.equal(await page.inputValue('#term-in'), 'color 0a');
      await page.fill('#term-in', '');
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-cmd');
      await page.keyboard.type('color 07');
      await page.keyboard.press('Enter');
      await page.evaluate(() => { document.getElementById('closed-cmd').click(); });

      // Verify authentic 5-tab XP Task Manager across all tabs
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-taskmgr'); });
      const tmWin = page.locator('.desktop-window[data-os-taskmgr]');
      assert.equal(await tmWin.locator('.menubar > li').count(), 5);
      assert.equal(await tmWin.locator('.tabs > .tab').count(), 5);
      assert.equal(await tmWin.locator('.tm-status > *').count(), 3);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-taskmgr-apps');

      await tmWin.locator('.tabs > .tab:has-text("Processes")').click();
      const procBefore = await tmWin.locator('[data-tm-procs] tbody tr').count();
      await tmWin.locator('[data-tm-all-users]').uncheck();
      const procUserOnly = await tmWin.locator('[data-tm-procs] tbody tr').count();
      assert.ok(procBefore >= 10 && procUserOnly < procBefore, `[${engine}] Expected all-users filter to hide system rows (${procBefore} -> ${procUserOnly})`);
      await tmWin.locator('[data-tm-all-users]').check();

      // Keyboard: arrows move the selection, and focus survives the live refresh and re-sort
      const tmRowState = () => page.evaluate(() => {
        const a = document.activeElement;
        return { inRow: Boolean(a?.matches('[data-tm-procs] tbody tr[aria-selected="true"]')), name: a?.cells?.[0]?.textContent || '' };
      });
      await tmWin.locator('[data-tm-procs] tbody tr[tabindex="0"]').focus();
      await page.keyboard.press('ArrowDown');
      const rowBefore = await tmRowState();
      assert.ok(rowBefore.inRow, `[${engine}] ArrowDown must select and focus a process row`);
      await page.evaluate(() => { for (let i = 0; i < 6; i++) window.osTaskManager.stepTelemetry(true); });
      assert.deepEqual(await tmRowState(), rowBefore);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-taskmgr-procs');

      await tmWin.locator('.tabs > .tab:has-text("Performance")').click();
      const perfAudit = await tmWin.evaluate(() => ({
        wellBg: getComputedStyle(document.querySelector('[data-os-taskmgr] .tm-well')).backgroundColor,
        legends: Array.from(document.querySelectorAll('[data-os-taskmgr] fieldset.field > legend')).map((l) => l.textContent.trim()),
      }));
      assert.equal(perfAudit.wellBg, 'rgb(0, 0, 0)');
      for (const req of ['CPU Usage', 'CPU Usage History', 'PF Usage', 'Page File Usage History', 'Totals', 'Physical Memory (K)', 'Commit Charge (K)', 'Kernel Memory (K)']) {
        assert.ok(perfAudit.legends.includes(req), `[${engine}] Performance tab missing groupbox ${req}`);
      }
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-taskmgr-perf');

      await tmWin.locator('.tabs > .tab:has-text("Networking")').click();
      assert.equal(await tmWin.locator('[data-tm-net] tbody tr').count() >= 1, true);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-taskmgr-net');

      await tmWin.locator('.tabs > .tab:has-text("Users")').click();
      assert.ok((await tmWin.locator('[data-tm-users] tbody').textContent()).includes('Visitor'));
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-taskmgr-users');
      await page.evaluate(() => { document.getElementById('closed-taskmgr').click(); });

      // A theme picked inside the components.html window reaches the desktop, and the desktop reaches it back
      await page.evaluate(() => { window.osDesktopApps.open('components.html'); });
      const compFrame = page.frameLocator('.desktop-window[data-app-href="components.html"] iframe');
      const themeIs = (slug) => page.waitForFunction((want) => {
        const f = document.querySelector('.desktop-window[data-app-href="components.html"] iframe');
        return document.documentElement.dataset.theme === want && f?.contentDocument?.documentElement.dataset.theme === want;
      }, slug, { timeout: 8000 });
      const themeBefore = await page.evaluate(() => document.documentElement.dataset.theme);
      await compFrame.locator('#theme-picker option[value="windows95"]').waitFor({ state: 'attached' });
      await compFrame.locator('#theme-picker').selectOption('windows95');
      await themeIs('windows95');
      await page.selectOption('#theme-picker', themeBefore, { force: true });
      await themeIs(themeBefore);
      await page.evaluate(() => { document.querySelector('.desktop-window[data-app-href="components.html"] > input.window-close').click(); });

      // Verify auto-sizing of a non-scrollable page window (404.html shrinks/fits cleanly without scrolling)
      await page.evaluate(() => { window.osDesktopApps.open('404.html'); });
      const errWin = page.locator('.desktop-window[data-app-href="404.html"]');
      await errWin.locator('iframe.app-window-frame').waitFor({ state: 'visible' });
      await page.waitForFunction(() => {
        const w = document.querySelector('.desktop-window[data-app-href="404.html"]');
        const f = w?.querySelector('iframe.app-window-frame');
        const doc = f?.contentDocument;
        return Boolean(doc && doc.readyState === 'complete' && Number(w.dataset.fitPass || 0) >= 1);
      }, { timeout: 6000 });
      const errFit = await errWin.evaluate((w) => {
        const f = w.querySelector('iframe.app-window-frame');
        return {
          winH: w.getBoundingClientRect().height,
          scrollDiff: f.contentDocument.documentElement.scrollHeight - f.clientHeight,
          winMoved: w.dataset.winMoved || '',
        };
      });
      assert.ok(errFit.scrollDiff <= 4 && errFit.winH < 480, `[${engine}] Non-scrollable 404 window must fit cleanly without empty void: ${JSON.stringify(errFit)}`);
      assert.equal(errFit.winMoved, '');
      await page.evaluate(() => {
        document.querySelector('.desktop-window[data-app-href="404.html"] > input.window-close')?.click();
      });
      totalChecks += 8;

      // Open Display Properties via desktop icon double click (or radio launch) and switch XP sub-theme
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-display'); });
      await page.waitForSelector('#display-variants button[data-theme-chip="winxp-luna:olive"]');
      // Switch to Desktop tab and confirm all 5 wallpaper options fit cleanly in view
      await page.click('.desktop-window:has(#open-display) .tab:has-text("Desktop")');
      const noneRect = await page.locator('label.list-item:has(input[value="none"])').evaluate((el) => {
        const list = el.closest('.list');
        const lr = list.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        return { bottomGap: lr.bottom - er.bottom, height: er.height };
      });
      assert.ok(noneRect.bottomGap >= -2 && noneRect.height >= 20, `[${engine}] gallery Display (None) item clipped: ${JSON.stringify(noneRect)}`);

      // Back to Themes tab, click Olive variant + capture Display Properties shot
      await page.click('.desktop-window:has(#open-display) .tab:has-text("Themes")');
      await page.click('#display-variants button[data-theme-chip="winxp-luna:olive"]');
      await waitThemeReady(page, 'winxp-luna', 'olive');
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-display-olive');

      // Open Theme Browser -> click Win7 Ruby sub-theme chip inside Theme Browser card
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-themes'); });
      const rubyChip = page.locator('[data-variant-chip="win7-aero:ruby"]');
      await rubyChip.waitFor({ state: 'visible', timeout: 5000 });
      await rubyChip.click();
      await waitThemeReady(page, 'win7-aero', 'ruby');
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-themebrowser-ruby');

      // Deep Win7 Aero checks on default Sky: Start Menu grid, Orb open state, Show Desktop sliver, font, Explorer & inactive Close
      await page.evaluate(() => {
        window.osDesktopApps.applyTheme('win7-aero', '');
        document.getElementById('closed-display')?.click();
        document.getElementById('closed-themes')?.click();
      });
      await waitThemeReady(page, 'win7-aero', '');
      await page.click('.taskbar-start');
      await page.waitForSelector('.start-menu:popover-open', { timeout: 3000 });
      const win7MenuAudit = await page.evaluate(() => {
        const sm = document.querySelector('.start-menu').getBoundingClientRect();
        const hd = document.querySelector('.start-menu-header').getBoundingClientRect();
        const pg = document.querySelector('.start-menu-programs').getBoundingClientRect();
        const srEl = document.querySelector('.start-menu-search');
        const sr = srEl ? srEl.getBoundingClientRect() : null;
        const pl = document.querySelector('.start-menu-places').getBoundingClientRect();
        const ft = document.querySelector('.start-menu-footer');
        const fr = ft.getBoundingClientRect();
        const orbCs = getComputedStyle(document.querySelector('.desktop-bar > .taskbar-start'));
        const trayCs = getComputedStyle(document.querySelector('.desktop-bar > .taskbar-tray'));
        return {
          vh: window.innerHeight,
          vw: window.innerWidth,
          sm: { top: sm.top, bottom: sm.bottom, left: sm.left, right: sm.right },
          pgRightVsPlLeft: pl.left - pg.right,
          srTopVsPgBottom: sr ? sr.top - pg.bottom : 0,
          srLeftDelta: sr ? Math.abs(sr.left - pg.left) : 0,
          plTopVsHdBottom: pl.top - hd.bottom,
          ftTopVsPlBottom: fr.top - pl.bottom,
          ftRightVsSmRight: sm.right - fr.right,
          ftOverflow: ft.scrollWidth - ft.clientWidth,
          orbBg: orbCs.backgroundImage,
          trayBg: trayCs.backgroundImage,
          trayPadRight: parseFloat(trayCs.paddingRight),
        };
      });
      assert.ok(win7MenuAudit.sm.top >= 0 && win7MenuAudit.sm.bottom <= win7MenuAudit.vh && win7MenuAudit.sm.right <= win7MenuAudit.vw,
        `[${engine}] win7 Start Menu out of viewport: ${JSON.stringify(win7MenuAudit)}`);
      assert.ok(win7MenuAudit.pgRightVsPlLeft >= -2, `[${engine}] win7 programs overlaps places: ${JSON.stringify(win7MenuAudit)}`);
      assert.ok(win7MenuAudit.srTopVsPgBottom >= -3 && win7MenuAudit.srLeftDelta <= 3, `[${engine}] win7 search misaligned under programs: ${JSON.stringify(win7MenuAudit)}`);
      assert.ok(win7MenuAudit.plTopVsHdBottom >= -3 && win7MenuAudit.ftTopVsPlBottom >= -3, `[${engine}] win7 places/footer vertical stack wrong: ${JSON.stringify(win7MenuAudit)}`);
      assert.ok(win7MenuAudit.ftOverflow <= 3 && win7MenuAudit.ftRightVsSmRight >= -2, `[${engine}] win7 footer overflows right column: ${JSON.stringify(win7MenuAudit)}`);
      assert.ok(!win7MenuAudit.orbBg.includes('42, 106, 19') && !win7MenuAudit.orbBg.includes('45, 124, 18'),
        `[${engine}] win7 Start Orb leaked XP green when open: ${win7MenuAudit.orbBg}`);
      assert.ok(win7MenuAudit.trayBg.includes('linear-gradient') && win7MenuAudit.trayPadRight >= 16,
        `[${engine}] win7 Show Desktop sliver missing on tray: ${JSON.stringify({ bg: win7MenuAudit.trayBg, pr: win7MenuAudit.trayPadRight })}`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-win7-startmenu');
      await page.click('.taskbar-start');

      // Open Explorer on top of Welcome -> inspect Explorer + inactive Welcome Close button vs active Explorer Close button
      await page.evaluate(() => {
        document.getElementById('open-welcome')?.click();
        window.osDesktopApps.openBuiltIn('open-computer');
      });
      await page.locator('.desktop-window:has(#open-computer) > .modal').waitFor({ state: 'visible', timeout: 3000 });
      const win7ChromeAudit = await page.evaluate(() => {
        const compClose = document.querySelector('.desktop-window:has(#open-computer) .modal-header .btn-close');
        const welcClose = document.querySelector('.desktop-window:has(#open-welcome) .modal-header .btn-close');
        const title = document.querySelector('.desktop-window:has(#open-computer) .window-title');
        return {
          compBg: getComputedStyle(compClose).getPropertyValue('--btn-close-bg'),
          welcBg: getComputedStyle(welcClose).getPropertyValue('--btn-close-bg'),
          font: getComputedStyle(title).fontFamily,
          selawikLoaded: document.fonts ? document.fonts.check('12px Selawik') : false,
        };
      });
      assert.ok(win7ChromeAudit.compBg.includes('208, 87, 60') || win7ChromeAudit.compBg.includes('d0573c'),
        `[${engine}] win7 active Close button should be glossy red: ${win7ChromeAudit.compBg}`);
      assert.ok(!win7ChromeAudit.welcBg.includes('208, 87, 60') && !win7ChromeAudit.welcBg.includes('d0573c'),
        `[${engine}] win7 inactive Close button should tone down from active red: ${win7ChromeAudit.welcBg}`);
      assert.ok(/Selawik|Segoe UI/i.test(win7ChromeAudit.font), `[${engine}] win7 should use Segoe UI/Selawik: ${win7ChromeAudit.font}`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-win7-explorer');
      await page.evaluate(() => { document.getElementById('closed-computer')?.click(); });

      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-taskmgr'); });
      await page.locator('[data-os-taskmgr] > .modal').waitFor({ state: 'visible', timeout: 3000 });
      await page.locator('[data-os-taskmgr] .tabs > .tab:has-text("Performance")').click();
      await page.waitForSelector('[data-os-taskmgr] .tm-well', { state: 'visible', timeout: 3000 });
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-win7-taskmgr');
      await page.evaluate(() => { document.getElementById('closed-taskmgr')?.click(); });
      totalChecks += 9;

      // Switch to Aqua via Start Menu [data-os-switcher] -> check pure-CSS OS-native labels update
      await page.click('.taskbar-start');
      await page.click('[data-os-switcher] > button');
      await page.click('[data-os-switcher] button[data-os-theme="aqua"]');
      await waitThemeReady(page, 'aqua', '');
      const macCssLabel = await page.locator('.desktop-icon [data-os-role="computer"]').evaluate((el) => {
        const lbl = el.querySelector('.os-lbl');
        const cs = getComputedStyle(lbl);
        return {
          lblHidden: cs.display === 'none' || (cs.position === 'absolute' && cs.clipPath !== 'none' && lbl.getBoundingClientRect().width <= 1),
          afterContent: getComputedStyle(el, '::after').content,
        };
      });
      assert.ok(macCssLabel.lblHidden, `[${engine}] macOS CSS should visually hide .os-lbl`);
      assert.equal(macCssLabel.afterContent, '"Finder"', `[${engine}] macOS theme should render Finder via ::after, got ${macCssLabel.afterContent}`);
      const aquaSettingsLabels = await page.evaluate(() => Array.from(document.querySelectorAll('[data-os-role="settings"]')).map((el) => getComputedStyle(el, '::after').content));
      assert.ok(aquaSettingsLabels.length >= 4 && aquaSettingsLabels.every((v) => v === '"System Preferences"'),
        `[${engine}] Aqua must label all settings roles "System Preferences", got ${JSON.stringify(aquaSettingsLabels)}`);
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-display'); });
      await page.locator('.desktop-window:has(#open-display) > .modal').waitFor({ state: 'visible', timeout: 3000 });
      const aquaBtnOrder = await page.evaluate(() => {
        const footer = document.querySelector('.desktop-window:has(#open-display) .modal-footer');
        const ok = footer.querySelector('.btn-primary').getBoundingClientRect();
        const cancel = footer.querySelector('.btn-secondary').getBoundingClientRect();
        return { okLeft: ok.left, cancelLeft: cancel.left };
      });
      assert.ok(aquaBtnOrder.okLeft >= aquaBtnOrder.cancelLeft,
        `[${engine}] Aqua OK button should sit to the right of Cancel: ${JSON.stringify(aquaBtnOrder)}`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-aqua-sysprefs');
      await page.evaluate(() => { document.getElementById('closed-display')?.click(); });
      const aquaMetrics = await measureLayout(page, 'dock');
      assertShellMetrics(aquaMetrics, `[${engine}] gallery.html aqua desktop-1280`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-aqua');

      // Verify Start Menu All Programs inverse downward flyout in dock mode
      await page.click('.taskbar-start');
      await page.hover('.start-menu-all > button');
      const aquaAllMenu = page.locator('.start-menu-all > ul');
      await aquaAllMenu.waitFor({ state: 'visible', timeout: 3000 });
      const aquaFlyoutAudit = await page.evaluate(() => {
        const all = document.querySelector('.start-menu-all > ul');
        const ar = all.getBoundingClientRect();
        const hit = document.elementFromPoint(ar.left + ar.width * 0.5, ar.top + ar.height * 0.5);
        return {
          vh: window.innerHeight,
          allRect: { top: ar.top, bottom: ar.bottom, width: ar.width, height: ar.height },
          allInFront: Boolean(hit && all.contains(hit)),
        };
      });
      assert.ok(aquaFlyoutAudit.allInFront, `[${engine}] aqua All Programs flyout occluded: ${JSON.stringify(aquaFlyoutAudit)}`);
      assert.ok(aquaFlyoutAudit.allRect.top >= 0 && aquaFlyoutAudit.allRect.bottom <= aquaFlyoutAudit.vh,
        `[${engine}] aqua All Programs flyout overflows viewport: ${JSON.stringify(aquaFlyoutAudit)}`);
      await page.click('.taskbar-start');

      // Verify nested Start Menu variant flyout on an OS with real variants (Liquid Glass -> Dark)
      await page.click('.taskbar-start');
      await page.click('[data-os-switcher] > button');
      await page.click('[data-os-switcher] > ul > li.has-submenu > button:has-text("Liquid Glass")');
      await page.click('[data-os-switcher] button[data-os-theme="liquid-glass"][data-os-variant="dark"]');
      await waitThemeReady(page, 'liquid-glass', 'dark');
      const lgMetrics = await measureLayout(page, 'dock');
      assertShellMetrics(lgMetrics, `[${engine}] gallery.html liquid-glass~dark desktop-1280`);
      const lgLabels = await page.evaluate(() => ({
        comp: getComputedStyle(document.querySelector('.desktop-icon [data-os-role="computer"]'), '::after').content,
        settings: Array.from(document.querySelectorAll('[data-os-role="settings"]')).map((el) => getComputedStyle(el, '::after').content),
      }));
      assert.equal(lgLabels.comp, '"Finder"', `[${engine}] liquid-glass should render Finder via ::after, got ${lgLabels.comp}`);
      assert.ok(lgLabels.settings.every((v) => v === '"System Settings"'),
        `[${engine}] liquid-glass must label settings "System Settings": ${JSON.stringify(lgLabels.settings)}`);
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-display'); });
      await page.locator('.desktop-window:has(#open-display) > .modal').waitFor({ state: 'visible', timeout: 3000 });
      const lgTabsOk = await page.evaluate(() => {
        const tabs = document.querySelector('.desktop-window:has(#open-display) .tabset > .tabs');
        const tr = tabs.getBoundingClientRect();
        const hr = document.querySelector('.desktop-window:has(#open-display) .modal-header').getBoundingClientRect();
        return { tabsClip: tabs.scrollWidth - tabs.clientWidth, tabsLeft: tr.left, hrLeft: hr.left, hrRight: hr.right, tabsRight: tr.right };
      });
      assert.ok(lgTabsOk.tabsClip <= 4 && lgTabsOk.tabsLeft >= lgTabsOk.hrLeft,
        `[${engine}] liquid-glass System Settings tabs clipped: ${JSON.stringify(lgTabsOk)}`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-lg-syssettings');
      await page.evaluate(() => { document.getElementById('closed-display')?.click(); });

      // Check iMac G3 Platinum "Control Panels" label & dialog, plus Adwaita CSS-driven labels
      await page.evaluate(() => window.osDesktopApps.applyTheme('imac-g3', ''));
      await waitThemeReady(page, 'imac-g3', '');
      const imacSettings = await page.evaluate(() => Array.from(document.querySelectorAll('[data-os-role="settings"]')).map((el) => getComputedStyle(el, '::after').content));
      assert.ok(imacSettings.every((v) => v === '"Control Panels"'),
        `[${engine}] iMac G3 must label settings "Control Panels": ${JSON.stringify(imacSettings)}`);
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-display'); });
      await page.locator('.desktop-window:has(#open-display) > .modal').waitFor({ state: 'visible', timeout: 3000 });
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-imac-cpanels');
      await page.evaluate(() => { document.getElementById('closed-display')?.click(); });

      await page.evaluate(() => window.osDesktopApps.applyTheme('adwaita', ''));
      await waitThemeReady(page, 'adwaita', '');
      const linuxLabels = await page.evaluate(() => ({
        comp: getComputedStyle(document.querySelector('.desktop-icon [data-os-role="computer"]'), '::after').content,
        brw: getComputedStyle(document.querySelector('.desktop-icon [data-os-role="browser"]'), '::after').content,
      }));
      assert.deepEqual(linuxLabels, { comp: '"Files"', brw: '"Web"' });
      await page.evaluate(() => window.osDesktopApps.applyTheme('aqua', ''));
      await waitThemeReady(page, 'aqua', '');
      totalChecks += 6;

      // Launch dashboard.html from My Computer in gallery.html and assert it stays inside gallery.html window
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-computer'); });
      await page.locator('.explorer-files a[href^="dashboard.html"]').first().click();
      await page.waitForSelector('.desktop-window[data-app-href="dashboard.html"] iframe.app-window-frame');
      assert.match(page.url(), /gallery\.html/, 'Must stay inside gallery.html when launching dashboard.html');
      const galChildTheme = await page.frameLocator('.desktop-window[data-app-href="dashboard.html"] iframe.app-window-frame')
        .locator('html').evaluate((el) => el.dataset.theme);
      assert.equal(galChildTheme, 'aqua');
      totalChecks += 6;

      await ctx.close();
    }

    // 3. Responsive Matrix across all 8 viewports x representative OS shells (taskbar, dock, home, imac-g3)
    const matrixThemes = [
      { slug: 'winxp-luna', variant: '', shell: 'taskbar' },
      { slug: 'aqua', variant: '', shell: 'dock' },
      { slug: 'liquid-glass', variant: 'dark', shell: 'dock' },
      { slug: 'imac-g3', variant: 'tangerine', shell: 'dock' },
      { slug: 'adwaita', variant: '', shell: 'dock' },
      { slug: 'ios-flat', variant: '', shell: 'home' },
      { slug: 'ios-skeuomorphic', variant: '', shell: 'home' },
    ];

    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext(contextOptions(engine, {
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.touch,
        isMobile: vp.touch,
      }));
      const page = await ctx.newPage();

      for (const t of matrixThemes) {
        for (const pg of ['desktop', 'gallery']) {
          const url = `${base}/${pg}.html?theme=${t.slug}${t.variant ? `&variant=${t.variant}` : ''}`;
          await openThemed(page, url, t.slug);
          await prepareDesktop(page, pg);
          await page.addStyleTag({ content: FREEZE_CSS });
          const expected = vp.width <= 480 ? 'home' : t.shell;
          const m = await measureLayout(page, expected);
          assertShellMetrics(m, `[${engine}] ${pg}.html ${t.slug}${t.variant ? '~' + t.variant : ''} ${vp.name}`);

          // Test single-tap app launch in home shell on iPhone 18 & Duo Folded Portrait
          if (expected === 'home' && t.slug === 'ios-flat' && pg === 'gallery' && vp.name === 'iphone-18-portrait') {
            const iosLabels = await page.evaluate(() => ({
              comp: getComputedStyle(document.querySelector('.desktop-icon [data-os-role="computer"]'), '::after').content,
              set: getComputedStyle(document.querySelector('.desktop-icon [data-os-role="settings"]'), '::after').content,
            }));
            assert.deepEqual(iosLabels, { comp: '"Files"', set: '"Settings"' });
            await page.locator('.desktop-screen > .desktop-icons > .desktop-icon').first().click({ force: true });
            const openWin = await measureLayout(page, 'home');
            assert.ok(openWin.topOpenWinTop !== null && openWin.topOpenWinTop >= openWin.trayBottom - 1,
              `[${engine}] iPhone 18 opened app covers status bar (${openWin.topOpenWinTop} < ${openWin.trayBottom})`);
            if (engine === engines[0]) await saveShot(page, `${vp.name}-${pg}-${t.slug}-openapp`);
            // Tap home indicator to return to SpringBoard
            await page.locator('.desktop-window:has(> .window-app:checked) .window-home').click({ force: true });
          }

          totalChecks += 1;
          if (engine === engines[0] && pg === 'gallery') {
            await saveShot(page, `${vp.name}-${pg}-${t.slug}${t.variant ? '-' + t.variant : ''}`);
          }
        }
      }
      await ctx.close();
    }

    // 4. Touch press-and-hold right-click on desktop.html + 5. Interactive Winamp standalone & embedded
    {
      const touchCtx = await browser.newContext(contextOptions(engine, {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      }));
      const tPage = await touchCtx.newPage();
      await openThemed(tPage, `${base}/desktop.html?theme=blue-future`, 'blue-future');
      await prepareDesktop(tPage, 'desktop');

      const openWinsBefore = await tPage.locator('.desktop-window > .window-open:checked').count();
      const coords = await tPage.locator('.desktop-screen > .desktop-icons > .desktop-icon').first().evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      });
      await tPage.locator('.desktop-screen > .desktop-icons > .desktop-icon').first().evaluate((el, pt) => {
        el.dispatchEvent(new PointerEvent('pointerdown', {
          pointerId: 91, pointerType: 'touch', isPrimary: true, button: 0, bubbles: true, cancelable: true, clientX: pt.x, clientY: pt.y,
        }));
      }, coords);
      await tPage.waitForTimeout(540);
      const holdState = await tPage.locator('.desktop-screen > .desktop-icons > .desktop-icon').first().getAttribute('data-ctx-hold');
      assert.equal(holdState, 'ready', `[${engine}] long-press should mark icon data-ctx-hold="ready"`);
      await tPage.locator('.desktop-screen > .desktop-icons > .desktop-icon').first().evaluate((el, pt) => {
        el.dispatchEvent(new PointerEvent('pointerup', {
          pointerId: 91, pointerType: 'touch', isPrimary: true, button: 0, bubbles: true, cancelable: true, clientX: pt.x, clientY: pt.y,
        }));
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: pt.x, clientY: pt.y }));
      }, coords);
      await tPage.waitForSelector('#os-ctx-menu:popover-open', { timeout: 3000 });
      await tPage.waitForTimeout(240);
      const ctxOpacity = await tPage.locator('#os-ctx-menu').evaluate((el) => Number(getComputedStyle(el).opacity));
      assert.ok(ctxOpacity > 0.9, `[${engine}] #os-ctx-menu opacity ${ctxOpacity} should settle > 0.9`);
      const openWinsAfter = await tPage.locator('.desktop-window > .window-open:checked').count();
      assert.equal(openWinsAfter, openWinsBefore, `[${engine}] long-press right-click must not launch app window on release`);
      if (engine === engines[0]) await saveShot(tPage, 'iphone-touch-contextmenu-blue-future');
      totalChecks += 2;
      await touchCtx.close();

      // Standalone Winamp + Desktop-embedded Winamp check
      const waCtx = await browser.newContext(contextOptions(engine, { viewport: { width: 1280, height: 800 } }));
      const wPage = await waCtx.newPage();
      const waErrors = [];
      wPage.on('pageerror', (e) => waErrors.push(e.message));
      await openThemed(wPage, `${base}/winamp.html?theme=winamp-classic`, 'winamp-classic');
      await wPage.waitForSelector('#wa-root .wa-pl-row');
      assert.equal(await wPage.locator('#wa-pl-list .wa-pl-row').count(), 4, `[${engine}] winamp default playlist should have 4 tracks`);
      await wPage.selectOption('#wa-eq-preset', 'Rock');
      assert.equal(await wPage.locator('#wa-band-0').inputValue(), '5', `[${engine}] Rock preset 60Hz should be +5 dB`);
      await wPage.click('.wa-transport [data-wa-action="play"]');
      assert.equal((await wPage.locator('#wa-play-glyph').textContent()).trim(), '▶');
      await wPage.click('.wa-transport [data-wa-action="stop"]');
      await wPage.click('label[for="wa-shade"]');
      assert.equal(await wPage.locator('.wa-shade-strip').isVisible(), true, `[${engine}] Windowshade should reveal compact bar`);
      assert.equal(await wPage.locator('.wa-main-body').isVisible(), false, `[${engine}] Windowshade should hide full deck body`);
      await wPage.click('label[for="wa-shade"]');
      const overflow = await wPage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 2, `[${engine}] winamp.html overflow ${overflow}px`);
      assert.deepEqual(waErrors, [], `[${engine}] winamp.html page errors: ${waErrors.join('; ')}`);
      if (engine === engines[0]) await saveShot(wPage, 'winamp-standalone');

      await openThemed(wPage, `${base}/desktop.html?theme=winamp-classic`, 'winamp-classic');
      await prepareDesktop(wPage, 'desktop');
      await wPage.evaluate(() => { window.osDesktopApps.open('winamp.html'); });
      const waFrame = wPage.frameLocator('.desktop-window[data-app-href="winamp.html"] iframe.app-window-frame');
      await waFrame.locator('#wa-root').waitFor({ state: 'visible', timeout: 8000 });
      const embeddedTheme = await waFrame.locator('html').evaluate((el) => el.dataset.theme);
      assert.equal(embeddedTheme, 'winamp-classic', `[${engine}] embedded winamp must sync winamp-classic theme`);
      await wPage.waitForFunction(() => {
        const w = document.querySelector('.desktop-window[data-app-href="winamp.html"]');
        const f = w?.querySelector('iframe.app-window-frame');
        return Boolean(
          f?.contentDocument?.getElementById('wa-root')
          && w.getBoundingClientRect().bottom <= window.innerHeight
          && (f.contentDocument.documentElement.scrollWidth - f.clientWidth) <= 2
        );
      }, { timeout: 6000 });
      if (engine === engines[0]) await saveShot(wPage, 'desk1280-winamp-autofit');
      if (engine === engines[0]) await saveShot(wPage, 'desk1280-winamp-embedded');
      totalChecks += 4;
      await waCtx.close();
    }

    // The Start menu fits without scrolling, with any submenu open, and windows
    // move by touch: pressed on the title text, held first, and past the edge.
    for (const [width, height, touch] of [[390, 844, true], [844, 340, true], [1024, 700, true], [1280, 560, false]]) {
      const ctx = await browser.newContext(contextOptions(engine, { viewport: { width, height }, hasTouch: touch, isMobile: touch }));
      const page = await ctx.newPage();
      for (const slug of ['winxp-luna', 'win7-aero', 'windows95', 'fluent', 'msdos', 'windows-live', 'blue-future']) {
        await openThemed(page, `${base}/desktop.html?theme=${slug}`, slug);
        await page.waitForSelector('#start-menu [data-os-switcher]', { state: 'attached' });
        const bad = await page.evaluate(() => {
          const menu = document.getElementById('start-menu');
          const out = [];
          const check = (label) => {
            for (const el of [menu, ...menu.querySelectorAll('ul')]) {
              if (!el.checkVisibility()) continue;
              const r = el.getBoundingClientRect();
              if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1) out.push(`${label}: scrolls ${el.scrollHeight}/${el.clientHeight}`);
              if (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1) out.push(`${label}: off screen`);
            }
          };
          const trigger = (li) => li.querySelector(':scope > :is(button, a)');
          menu.showPopover();
          check('menu');
          for (const li of menu.querySelectorAll('li.has-submenu')) {
            document.body.click();
            const chain = [];
            for (let e = li; e; e = e.parentElement.closest('li.has-submenu')) chain.unshift(e);
            chain.forEach((e) => trigger(e).click());
            check(trigger(li).textContent.trim());
          }
          menu.hidePopover();
          document.body.click();
          return out;
        });
        assert.deepEqual(bad, [], `[${engine}] ${slug} Start menu at ${width}x${height}`);
        totalChecks += 1;
      }
      if (width === 1024) {
        const moved = await page.evaluate(async () => {
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          const header = document.querySelector('.desktop-window[aria-label="My Computer"] .modal-header');
          const title = header.querySelector('.window-title, span');
          const drag = async (hold, dx, dy) => {
            const a = header.getBoundingClientRect();
            const x = a.left + 60, y = a.top + a.height / 2;
            const send = (type, mx = 0, my = 0) => title.dispatchEvent(new PointerEvent(type, {
              bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, pointerType: 'touch', button: 0, clientX: x + mx, clientY: y + my,
            }));
            send('pointerdown');
            await wait(hold);
            send('pointermove', dx / 2, dy / 2);
            send('lostpointercapture');
            send('pointermove', dx, dy);
            send('pointerup', dx, dy);
            await wait(500);
            const b = header.getBoundingClientRect();
            return [Math.round(b.left - a.left), Math.round(b.top - a.top)];
          };
          return [await drag(0, -60, 50), await drag(700, 40, 30), await drag(0, 300, 0), document.querySelectorAll('#os-ctx-menu:popover-open').length];
        });
        assert.deepEqual(moved, [[-60, 50], [40, 30], [300, 0], 0], `[${engine}] touch window drags`);
        totalChecks += 1;
      }
      await ctx.close();
    }

    // Dock themes keep open windows clear of desktop icons (right-aligned in
    // Mac-style themes, left-aligned in Adwaita).
    {
      const ctx = await browser.newContext(contextOptions(engine, { viewport: { width: 1280, height: 800 } }));
      const page = await ctx.newPage();
      for (const [slug, side] of [['aqua', 'right'], ['imac-g3', 'right'], ['liquid-glass', 'right'], ['adwaita', 'left']]) {
        await openThemed(page, `${base}/desktop.html?theme=${slug}`, slug);
        const res = await page.evaluate(() => {
          const icons = [...document.querySelectorAll('.desktop-screen > .desktop-icons .desktop-icon')]
            .map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0);
          const wins = [...document.querySelectorAll('.desktop-window')]
            .map((w) => ({ label: w.getAttribute('aria-label'), m: w.querySelector(':scope > .modal') }))
            .filter(({ m }) => m && getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0)
            .map(({ label, m }) => ({ label, rect: m.getBoundingClientRect() }));
          const overlaps = [];
          for (const w of wins) {
            for (const ic of icons) {
              if (Math.min(w.rect.right, ic.right) - Math.max(w.rect.left, ic.left) > 2
                && Math.min(w.rect.bottom, ic.bottom) - Math.max(w.rect.top, ic.top) > 2) {
                overlaps.push(w.label);
              }
            }
          }
          return {
            iconLeft: Math.min(...icons.map((r) => r.left)),
            overlaps: [...new Set(overlaps)],
          };
        });
        assert.deepEqual(res.overlaps, [], `[${engine}] ${slug} open windows overlap desktop icons`);
        if (side === 'right') assert.ok(res.iconLeft > 640, `[${engine}] ${slug} icons should sit on right (${res.iconLeft})`);
        else assert.ok(res.iconLeft < 100, `[${engine}] ${slug} icons should sit on left (${res.iconLeft})`);
        totalChecks += 2;
      }
      await ctx.close();
    }
    } finally {
      await browser.close();
    }
  }
} finally {
  close();
}

if (!ranEngines.length) {
  console.error('desktop_os_browser: no browser engine ran');
  process.exit(1);
}
console.log(`desktop_os_browser passed (${totalChecks} assertions across ${ranEngines.join(', ')})`);
