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

try {
  for (const engine of engines) {
    const browser = await launch(engine);
    if (!browser) continue;
    console.log(`\n[${engine}] Running multi-device & full OS suite checks...`);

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
          if (osItem.slug === 'adwaita') {
            assert.equal(m.iconGlyphColor, 'rgb(255, 255, 255)', `[${engine}] adwaita icons must be white, got ${m.iconGlyphColor}`);
          }
          totalChecks += 1;
          if ((!variant || osItem.slug === 'alienware') && engine === engines[0]) {
            await saveShot(page, `desk1280-desktop-${osItem.slug}${variant ? '-' + variant : ''}`);
          }
        }
      }

      // Verify embedded sub-app launch + parent->child theme sync on desktop.html
      await openThemed(page, `${base}/desktop.html?theme=win7-aero`, 'win7-aero');
      await page.evaluate(() => { window.osDesktopApps.openBuiltIn('open-computer'); });
      await page.click('.explorer button[data-dir="apps"]');
      await page.locator('#exp-items .desktop-icon[data-app-launch="soundmixer.html"]').dblclick();
      await page.waitForSelector('.desktop-window[data-app-href="soundmixer.html"] iframe.app-window-frame');
      assert.match(page.url(), /desktop\.html/, 'Must stay inside desktop.html when launching soundmixer.html');
      const childFrame = page.frameLocator('.desktop-window[data-app-href="soundmixer.html"] iframe.app-window-frame');
      await childFrame.locator('.mixer').waitFor({ state: 'visible', timeout: 8000 });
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

      await ctx.close();
    }

    // 2. gallery.html interactions: Boot/logon, Display sub-themes, Theme Browser variant chips,
    //    Start Menu OS switcher + OS-native icon adaptation, and embedded sub-app window launch
    {
      const vp = VIEWPORTS.find((v) => v.name === 'desktop-1280');
      const ctx = await browser.newContext(contextOptions(engine, {
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.touch,
        isMobile: vp.touch,
      }));
      const page = await ctx.newPage();

      await openThemed(page, `${base}/gallery.html?theme=winxp-luna`, 'winxp-luna');
      await prepareDesktop(page, 'gallery');
      await page.addStyleTag({ content: FREEZE_CSS });
      const baseMetrics = await measureLayout(page, 'taskbar');
      assertShellMetrics(baseMetrics, `[${engine}] gallery.html winxp-luna desktop-1280`);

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

      // Switch to Aqua via Start Menu [data-os-switcher] -> check pure-CSS OS-native labels update
      await page.click('.taskbar-start');
      await page.click('[data-os-switcher] > button');
      await page.click('[data-os-switcher] button[data-os-theme="aqua"]');
      await waitThemeReady(page, 'aqua', '');
      const macCssLabel = await page.locator('.desktop-icon [data-os-role="computer"]').evaluate((el) => ({
        lblDisplay: getComputedStyle(el.querySelector('.os-lbl')).display,
        afterContent: getComputedStyle(el, '::after').content,
      }));
      assert.equal(macCssLabel.lblDisplay, 'none', `[${engine}] macOS CSS should hide .os-lbl`);
      assert.equal(macCssLabel.afterContent, '"Finder"', `[${engine}] macOS theme should render Finder via ::after, got ${macCssLabel.afterContent}`);
      const aquaMetrics = await measureLayout(page, 'dock');
      assertShellMetrics(aquaMetrics, `[${engine}] gallery.html aqua desktop-1280`);
      if (engine === engines[0]) await saveShot(page, 'desk1280-gallery-aqua');

      // Verify nested Start Menu variant flyout on an OS with real variants (Liquid Glass -> Dark)
      await page.click('.taskbar-start');
      await page.click('[data-os-switcher] > button');
      await page.click('[data-os-switcher] > ul > li.has-submenu > button:has-text("Liquid Glass")');
      await page.click('[data-os-switcher] button[data-os-theme="liquid-glass"][data-os-variant="dark"]');
      await waitThemeReady(page, 'liquid-glass', 'dark');
      const lgMetrics = await measureLayout(page, 'dock');
      assertShellMetrics(lgMetrics, `[${engine}] gallery.html liquid-glass~dark desktop-1280`);
      const lgLabel = await page.locator('.desktop-icon [data-os-role="computer"]').evaluate((el) => getComputedStyle(el, '::after').content);
      assert.equal(lgLabel, '"Finder"', `[${engine}] liquid-glass should render Finder via ::after, got ${lgLabel}`);

      // Check Adwaita CSS-driven labels, then return to Aqua before embedded app launch
      await page.evaluate(() => window.osDesktopApps.applyTheme('adwaita', ''));
      await waitThemeReady(page, 'adwaita', '');
      const linuxLabels = await page.evaluate(() => ({
        comp: getComputedStyle(document.querySelector('.desktop-icon [data-os-role="computer"]'), '::after').content,
        brw: getComputedStyle(document.querySelector('.desktop-icon [data-os-role="browser"]'), '::after').content,
      }));
      assert.deepEqual(linuxLabels, { comp: '"Files"', brw: '"Web"' });
      await page.evaluate(() => window.osDesktopApps.applyTheme('aqua', ''));
      await waitThemeReady(page, 'aqua', '');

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
      if (engine === engines[0]) await saveShot(wPage, 'desk1280-winamp-embedded');
      totalChecks += 4;
      await waCtx.close();
    }

    await browser.close();
  }
} finally {
  close();
}

console.log(`desktop_os_browser passed (${totalChecks} assertions across ${engines.join(', ')})`);
