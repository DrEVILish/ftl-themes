// A finger for the rendered checks. Playwright only offers tap(), so this
// sends touchStart / touchMove / touchEnd through the engine's own input
// channel: trusted events, implicit capture, native slider dragging.
//
// A desktop engine never pans the page for a finger. Phones do, and cancel the
// page's gesture when they take it over, which is how "I can't drag it" bugs
// happen. swipe() applies that rule: past the slop, if touch-action lets the
// browser pan along the finger's axis, the touch is cancelled and the nearest
// scroller moves instead.
const SLOP = 8;

// Runs in the page: for each axis, may the browser pan from this point, and
// what would scroll? (Pointer Events: touch-action is the intersection from the
// target up to the element that scrolls.)
export function panAt([x, y]) {
  const out = {};
  for (const axis of ['x', 'y']) {
    let allowed = true, scroller = null;
    for (let el = document.elementFromPoint(x, y); el; el = el.parentElement) {
      const cs = getComputedStyle(el), ta = cs.touchAction;
      if (cs.display !== 'inline' && !/auto|manipulation/.test(ta) && !ta.includes(`pan-${axis}`)) allowed = false;
      const [size, room, flow] = axis === 'x' ? [el.clientWidth, el.scrollWidth, cs.overflowX] : [el.clientHeight, el.scrollHeight, cs.overflowY];
      if (el !== document.documentElement && el !== document.body && /auto|scroll/.test(flow) && room > size + 1) { scroller = el; break; }
    }
    out[axis] = { allowed, scroller };
  }
  return out;
}

export function phone(page, engine) {
  // shortcut: reaches Playwright's private session, replace when it gains a public touch API
  const delegate = page._connection.toImpl(page).delegate;
  const send = engine === 'firefox'
    ? (type, pts) => delegate._session.send('Page.dispatchTouchEvent', { type, touchPoints: pts, modifiers: 0 })
    : (type, pts) => delegate._pageProxySession.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, id) => ({ ...p, id })), modifiers: 0 });
  const at = (x, y) => [{ x: Math.round(x), y: Math.round(y) }];

  // Press, optionally hold, drag, release. Resolves to 'dragged' or 'panned'.
  async function swipe([x0, y0], [x1, y1], { hold = 0, steps = 8 } = {}) {
    const axis = Math.abs(x1 - x0) > Math.abs(y1 - y0) ? 'x' : 'y';
    const allowed = (await page.evaluate(panAt, [x0, y0]))[axis].allowed;
    await send('touchStart', at(x0, y0));
    if (hold) await page.waitForTimeout(hold);
    for (let i = 1; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
      if (allowed && Math.hypot(x - x0, y - y0) > SLOP) {
        await send('touchCancel', engine === 'firefox' ? at(x, y) : []);
        await page.evaluate(`(() => { const s = (${panAt})([${x0}, ${y0}]).${axis}.scroller || document.scrollingElement;
          s.scrollBy({ ${axis === 'x' ? 'left' : 'top'}: ${axis === 'x' ? x0 - x1 : y0 - y1}, behavior: 'instant' }); })()`);
        return 'panned';
      }
      await send('touchMove', at(x, y));
    }
    await send('touchEnd', at(x1, y1));
    await page.waitForTimeout(30);
    return 'dragged';
  }

  // A long press. Android fires contextmenu while the finger is down; iPhone never does.
  async function hold([x, y], { android = false, ms = 650 } = {}) {
    await send('touchStart', at(x, y));
    await page.waitForTimeout(ms);
    if (android) await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2 })), [x, y]);
    await send('touchEnd', at(x, y));
    await page.waitForTimeout(80);
  }

  return { swipe, hold, tap: ([x, y]) => page.touchscreen.tap(x, y) };
}

// What desktop engines report as 0: the notch, the home bar and the rounded
// corners. A rewrite for serveRoot() that puts a phone's sizes in every
// env(safe-area-inset-*).
export const safeAreas = (insets) => (text) => text.replace(/env\(\s*safe-area-inset-(top|right|bottom|left)\s*(?:,[^()]*)?\)/g, (_, side) => `${insets[side]}px`);

// iPhone Safari moves a slider only when the touch starts on its thumb, so a
// tap on the track, or a grab beside a thin thumb, does nothing natively. This
// undoes every move the engine makes itself, leaving only what scripts do.
export const IPHONE_SLIDERS = () => {
  const supports = CSS.supports.bind(CSS), isRange = (el) => el.matches?.('input[type=range]');
  CSS.supports = (...a) => a.join(':').includes('-webkit-touch-callout') || supports(...a);
  const last = new WeakMap();
  addEventListener('pointerdown', (e) => { if (isRange(e.target)) last.set(e.target, e.target.value); }, true);
  for (const type of ['input', 'change']) addEventListener(type, (e) => {
    if (!isRange(e.target)) return;
    if (!e.isTrusted) last.set(e.target, e.target.value);
    else if (last.has(e.target)) { e.stopImmediatePropagation(); e.target.value = last.get(e.target); }
  }, true);
};
