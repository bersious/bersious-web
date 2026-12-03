/**
 * chathead-smoke.test.mjs — real-browser smoke tests for the Momon chat bubble.
 *
 * Architecture note (discovered, not assumed):
 *   - #chathead, #msgr-popover, #s-transfer live in  /momo/app.html  (the Momon app).
 *   - #remaining-iframe lives in  /momo/index.html  (the iOS shell / launcher).
 *   The shell lazy-loads the Momon app into #momon-iframe from CONFIG.momonUrl
 *   ("/momo/app?ios_shell=1"). On Vercel `cleanUrls:true` maps /momo/app -> app.html;
 *   the local static server (python http.server) has no such rewrite, so this suite
 *   installs a Playwright route that rewrites /momo/app?... -> /momo/app.html?... .
 *   That is a test-harness emulation of production routing, NOT a product change.
 *
 * Determinism:
 *   - Each test gets a pristine context seeded (addInitScript) with a non-fresh
 *     persona ledger + chatIntroSeen so #chathead is shown on #s-home without the
 *     4s intro timer racing the assertion.
 *   - "Real click" means a genuine Playwright mouse click at the element's centre
 *     (page.mouse.click / element bounding-box centre) — never a DOM .click().
 *
 * Run:  node --test momo/tests/chathead-smoke.test.mjs   (from repo root)
 * Requires the already-running static server at http://127.0.0.1:8876.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
// playwright is CommonJS; require() resolves the package entry correctly.
const { chromium } = require('C:/Users/nguye/momon-video-tools/node_modules/playwright');

const BASE = process.env.MOMO_BASE || 'http://127.0.0.1:8876';
const SHELL_URL = `${BASE}/momo/index.html`;
const APP_URL = `${BASE}/momo/app.html?ios_shell=1`;

// A non-fresh persona ledger so MomonChatHeadState.get().ready === true and
// #chathead is revealed on #s-home. chatIntroSeen skips the 4s intro timer.
const STATE = JSON.stringify({
  session_id: 'smoke', user: { name: 'Thiện Nhân', age: 20, phone: '' },
  persona: 'me', persona_name: 'Mẹ', mode_on: true, chatIntroSeen: true,
  month_fund: 5000000, daily_cap: 200000, wallet_allowance: 200000,
  vault_locked: 4800000, spent_today: 0, history: [], cat_spend: {}, categories: [],
  chat: [{ from: 'ai', kind: 'text', text: 'Chào' }],
});

const BOOTSTRAP = (state) => {
  try {
    localStorage.setItem('momon_intro_done', '1');
    localStorage.setItem('momon_onboard_done', '1');
    localStorage.setItem('vaultmate_selected_character', JSON.stringify({ characterId: 'me', name: 'Mẹ' }));
    localStorage.setItem('momon_chathead_enabled', '1');
    localStorage.setItem('momon_chat_unlocked', '1');
    localStorage.setItem('momon_app_state', state);
  } catch (_) { /* ignore */ }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test('Launcher drag glides, then Momon takes over at the same position', async () => {
  const browser = await chromium.launch();
  try {
    const context = await newContext(browser);
    const page = await context.newPage();
    await installCleanUrlRewrite(page);
    await page.addInitScript(BOOTSTRAP, STATE);
    await page.goto(SHELL_URL, { waitUntil: 'domcontentloaded' });
    const shell = page.locator('#shell-chat');
    await shell.waitFor({ state: 'visible' });
    const b = await shell.boundingBox();
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 210, y - 60, { steps: 10 });
    const dragged = await shell.boundingBox();
    await page.mouse.up();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('momon_chathead_position') || 'null')?.x === 0);
    const settled = await shell.boundingBox();
    assert.ok(settled.x < dragged.x - 15, 'release glides to the left edge');
    await page.evaluate(() => window.openApp('momon'));
    const app = page.frameLocator('#momon-iframe');
    await app.locator('#chathead').waitFor({ state: 'attached' });
    const frame = page.frames().find(f => /\/momo\/app(?:\.html)?\?/.test(f.url()));
    assert.ok(frame);
    await frame.waitForFunction(() => window.MomonChatHeadState?.get().ready);
    await frame.evaluate(() => window.show('s-home'));
    const inner = app.locator('#chathead');
    await inner.waitFor({ state: 'visible', timeout: 15000 });
    await shell.waitFor({ state: 'hidden', timeout: 7000 }).catch(() => {});
    await sleep(650);
    const inside = await inner.boundingBox();
    assert.ok(Math.abs(inside.x - settled.x) < 3 && Math.abs(inside.y - settled.y) < 3,
      `handoff: shell ${settled.x},${settled.y}; app ${inside.x},${inside.y}`);
  } finally { await browser.close(); }
});

/** Poll a page-side predicate until truthy or timeout. Returns last value. */
async function waitUntil(page, fn, arg, timeout = 9000) {
  const deadline = Date.now() + timeout;
  let last;
  while (Date.now() < deadline) {
    last = await page.evaluate(fn, arg);
    if (last) return last;
    await sleep(120);
  }
  return last;
}

/**
 * Install the Vercel-cleanUrls emulation: /momo/app?... -> /momo/app.html?...
 * (production serves app.html at the extensionless /momo/app path).
 */
async function installCleanUrlRewrite(page) {
  await page.route('**/momo/app?*', async (route) => {
    const u = new URL(route.request().url());
    u.pathname = '/momo/app.html';
    await route.continue({ url: u.toString() });
  });
}

async function newContext(browser, opts = {}) {
  return browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    reducedMotion: opts.reducedMotion || 'no-preference',
  });
}

/** Seed + navigate to the Momon app (app.html) and reveal #chathead on #s-home. */
async function openMomonApp(browser, opts = {}) {
  const context = await newContext(browser, opts);
  const page = await context.newPage();
  await page.addInitScript(BOOTSTRAP, STATE);
  await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
  await sleep(2200);
  // Wait for the chat-head API to exist before driving it.
  await waitUntil(page, () => !!(window.MomonChatHeadState && window.MomonChatHeadState.get), null, 6000);
  // Reveal the chat bubble deterministically (skip the 4s intro).
  await page.evaluate(() => { if (window.show) window.show('s-home'); });
  await waitUntil(
    page,
    () => {
      try {
        if (!window.MomonChatHeadState || !window.MomonChatHeadState.get) return false;
        const ch = document.getElementById('chathead');
        if (!ch) return false;
        const cs = getComputedStyle(ch);
        return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0;
      } catch (_) { return false; }
    },
    null,
    6000,
  );
  return { context, page };
}

/** Seed + navigate to the iOS shell, load the Momon app, return to shell Home. */
async function openShellHome(browser, opts = {}) {
  const context = await newContext(browser, opts);
  const page = await context.newPage();
  await installCleanUrlRewrite(page);
  await page.addInitScript(BOOTSTRAP, STATE);
  await page.goto(SHELL_URL, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  // Lazy-load the Momon app so the shell<->frame chat bridge becomes ready.
  await page.evaluate(() => { if (window.openApp) window.openApp('momon'); });
  await waitUntil(
    page,
    () => {
      try { return document.getElementById('momon-iframe').contentWindow.MomonChatHeadState.get().ready; }
      catch (_) { return false; }
    },
    null,
    10000,
  );
  // Reveal #chathead inside the frame so the mirrored shell bubble can appear.
  const frame = page.frames().find((f) => f.url().includes('app?'));
  if (frame) { await frame.evaluate(() => { if (window.show) window.show('s-home'); }); await sleep(500); }
  // Return to the shell Home screen.
  await page.evaluate(() => { if (window.goHome) window.goHome(); });
  await sleep(1000);
  return { context, page };
}

/* ================================================================== */
/* (1) Home: #chathead visible, opacity>0, mc-breathe active (motion), */
/*     and a real pointer click at its centre opens #msgr-popover.open */
/* ================================================================== */
test('(1) Home: #chathead visible + mc-breathe active + real click opens #msgr-popover.open', async () => {
  const browser = await chromium.launch({ headless: true });
  const { context, page } = await openMomonApp(browser, { reducedMotion: 'no-preference' });
  try {
    const info = await page.evaluate(() => {
      const ch = document.getElementById('chathead');
      const cs = getComputedStyle(ch);
      const before = getComputedStyle(ch, '::before');
      const r = ch.getBoundingClientRect();
      return {
        display: cs.display, visibility: cs.visibility,
        opacity: parseFloat(cs.opacity), animName: cs.animationName,
        beforeAnim: before.animationName, beforeContent: before.content,
        rect: { x: r.x, y: r.y, w: r.width, h: r.height },
        stateHidden: window.MomonChatHeadState.get().hidden,
      };
    });

    assert.notEqual(info.display, 'none', `#chathead must be displayed, got display=${info.display}`);
    assert.notEqual(info.visibility, 'hidden', `#chathead must be visible, got visibility=${info.visibility}`);
    assert.ok(info.opacity > 0, `#chathead opacity must be > 0, got ${info.opacity}`);
    assert.equal(info.stateHidden, false, `MomonChatHeadState.hidden must be false, got ${info.stateHidden}`);
    assert.ok(info.rect.w > 0 && info.rect.h > 0, `#chathead must have non-zero size, got ${info.rect.w}x${info.rect.h}`);
    // Not reduced-motion here: a breathing animation must be active. The product
    // runs it either on #chathead (`mc-breathe`) or on the composite-only
    // #chathead::before pseudo (`mc-breathe-soft`); both are the same "breathing"
    // effect, so we require a mc-breathe* animation on either surface.
    const breatheNames = [info.animName, info.beforeAnim].filter((n) => n && n !== 'none');
    assert.ok(
      breatheNames.some((n) => /^mc-breathe/.test(n)),
      `a breathing animation (mc-breathe*) must be active when not reduced-motion; got #chathead="${info.animName}", ::before="${info.beforeAnim}"`,
    );

    // Real pointer click at the bubble's centre.
    await page.mouse.click(info.rect.x + info.rect.w / 2, info.rect.y + info.rect.h / 2);
    await sleep(800);

    const pop = await page.evaluate(() => {
      const p = document.getElementById('msgr-popover');
      return {
        exists: !!p,
        hasOpen: !!p && p.classList.contains('open'),
        cls: p ? p.className : null,
        stateOpen: window.MomonChatHeadState.get().open,
      };
    });
    assert.equal(pop.exists, true, '#msgr-popover must exist after clicking the bubble');
    assert.equal(pop.hasOpen, true, `#msgr-popover must carry the .open class after a real click, got class="${pop.cls}"`);
    assert.equal(pop.stateOpen, true, `MomonChatHeadState.open must be true after click, got ${pop.stateOpen}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
});

/* Reduced-motion guard: same visibility, but animation must be off. */
test('(1b) Home reduced-motion: #chathead visible but animation disabled', async () => {
  const browser = await chromium.launch({ headless: true });
  const { context, page } = await openMomonApp(browser, { reducedMotion: 'reduce' });
  try {
    const info = await page.evaluate(() => {
      const ch = document.getElementById('chathead');
      const cs = getComputedStyle(ch);
      const before = getComputedStyle(ch, '::before');
      return {
        display: cs.display, opacity: parseFloat(cs.opacity),
        animName: cs.animationName, beforeAnim: before.animationName,
      };
    });
    assert.notEqual(info.display, 'none', `#chathead must still be displayed under reduced-motion, got ${info.display}`);
    assert.ok(info.opacity > 0, `#chathead opacity must be > 0 under reduced-motion, got ${info.opacity}`);
    assert.equal(info.animName, 'none', `#chathead animation must be none under reduced-motion, got "${info.animName}"`);
    assert.equal(info.beforeAnim, 'none', `#chathead::before animation must be none under reduced-motion, got "${info.beforeAnim}"`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
});

/* ================================================================== */
/* (2) Sub-apps via #remaining-iframe ?app=<id>&embed=1:              */
/*     bubble remains visible + real click still opens popover.       */
/*     App ids are discovered from the shell's REMAINING_APPS set.    */
/* ================================================================== */
const SUBAPP_IDS = ['photos', 'camera', 'maps'];

for (const appId of SUBAPP_IDS) {
  test(`(2) subapp ${appId}: shell bubble visible + real click opens popover`, async () => {
    const browser = await chromium.launch({ headless: true });
    const { context, page } = await openShellHome(browser);
    try {
      // Open the sub-app through the real shell controller.
      await page.evaluate((id) => { if (window.openApp) window.openApp(id); }, appId);
      await sleep(1400);

      // The remaining iframe must actually be showing this app.
      const frameState = await page.evaluate((id) => {
        const rf = document.getElementById('remaining-iframe');
        const doc = rf && rf.contentDocument;
        const active = doc && doc.querySelector('.app-switch-btn.is-active');
        // getAttribute returns the raw attribute; the DOM may HTML-escape & as &amp;.
        const raw = rf ? (rf.getAttribute('src') || '') : '';
        return {
          src: raw,
          activeLabel: active ? active.textContent.trim() : null,
          appOpen: (document.querySelector('.app-window.open') || {}).id || null,
        };
      }, appId);
      const normSrc = (frameState.src || '').replace(/&amp;/g, '&');
      assert.ok(
        normSrc.includes(`?app=${appId}&embed=1`) || normSrc.includes(`?app=${appId}`),
        `#remaining-iframe must target app=${appId}, got src="${frameState.src}"`,
      );

      // The bubble must remain visible on the sub-app screen.
      const bubble = await page.evaluate(() => {
        const s = document.getElementById('shell-chat');
        if (!s) return { exists: false };
        const cs = getComputedStyle(s);
        const r = s.getBoundingClientRect();
        return {
          exists: true, hidden: s.hidden, display: cs.display, visibility: cs.visibility,
          opacity: parseFloat(cs.opacity),
          rect: { x: r.x, y: r.y, w: r.width, h: r.height },
        };
      });
      assert.equal(bubble.exists, true, `shell bubble (#shell-chat) must exist on subapp ${appId}`);
      assert.equal(bubble.hidden, false, `#shell-chat must not be hidden on subapp ${appId}, got hidden=${bubble.hidden}`);
      assert.notEqual(bubble.display, 'none', `#shell-chat must be displayed on subapp ${appId}, got display=${bubble.display}`);
      assert.ok(bubble.opacity > 0, `#shell-chat opacity must be > 0 on subapp ${appId}, got ${bubble.opacity}`);
      assert.ok(bubble.rect.w > 0 && bubble.rect.h > 0, `#shell-chat must have size on subapp ${appId}, got ${bubble.rect.w}x${bubble.rect.h}`);

      // Real pointer click at the bubble centre must open the popover.
      await page.mouse.click(bubble.rect.x + bubble.rect.w / 2, bubble.rect.y + bubble.rect.h / 2);
      await sleep(900);

      const opened = await page.evaluate(() => {
        const f = document.getElementById('momon-iframe');
        let pop = null, stateOpen = null, docClass = null;
        try {
          const d = f.contentDocument;
          pop = d.getElementById('msgr-popover');
          stateOpen = f.contentWindow.MomonChatHeadState.get().open;
          docClass = d.documentElement.className;
        } catch (_) { /* ignore */ }
        return {
          popExists: !!pop,
          popOpen: !!pop && pop.classList.contains('open'),
          stateOpen,
          shellChatOpen: document.getElementById('app-momon').classList.contains('shell-chat-open'),
          docClass,
        };
      });
      assert.equal(opened.popExists, true, `#msgr-popover must exist in the Momon frame after clicking on subapp ${appId}`);
      assert.equal(opened.popOpen, true, `#msgr-popover must carry .open after a real click on subapp ${appId}`);
      assert.equal(opened.stateOpen, true, `MomonChatHeadState.open must be true after click on subapp ${appId}, got ${opened.stateOpen}`);
    } finally {
      await context.close().catch(() => {});
      await browser.close().catch(() => {});
    }
  });
}

/* ================================================================== */
/* (3) Momon #s-transfer: back control NOT covered by chathead, and    */
/*     chathead remains visible.                                       */
/* ================================================================== */
test('(3) #s-transfer: back control not covered by chathead + chathead visible', async () => {
  const browser = await chromium.launch({ headless: true });
  const { context, page } = await openMomonApp(browser, { reducedMotion: 'no-preference' });
  try {
    await page.evaluate(() => { if (window.openTransfer) window.openTransfer(); });
    await sleep(600);

    const res = await page.evaluate(() => {
      const back =
        document.querySelector('#s-transfer [data-navback]') ||
        document.querySelector('#s-transfer .sb-back') ||
        document.querySelector('#s-transfer .back');
      const ch = document.getElementById('chathead');
      const cs = ch ? getComputedStyle(ch) : null;
      const cr = ch ? ch.getBoundingClientRect() : null;
      let atBack = null, backIsHit = null, backRect = null;
      if (back) {
        const br = back.getBoundingClientRect();
        backRect = { x: br.x, y: br.y, w: br.width, h: br.height };
        const els = document.elementsFromPoint(br.x + br.width / 2, br.y + br.height / 2);
        atBack = els.slice(0, 5).map((e) => e.id || e.className || e.tagName);
        backIsHit = els.some((e) => e === back || back.contains(e));
      }
      return {
        backFound: !!back,
        backRect,
        backIsHit,
        atBack,
        chatDisplay: cs ? cs.display : null,
        chatOpacity: cs ? parseFloat(cs.opacity) : null,
        chatRect: cr ? { x: cr.x, y: cr.y, w: cr.width, h: cr.height } : null,
      };
    });

    assert.equal(res.backFound, true, '#s-transfer must expose a back control');
    // The chathead must remain visible on the transfer screen.
    assert.notEqual(res.chatDisplay, 'none', `#chathead must stay visible on #s-transfer, got display=${res.chatDisplay}`);
    assert.ok(res.chatOpacity > 0, `#chathead opacity must be > 0 on #s-transfer, got ${res.chatOpacity}`);
    // elementFromPoint at the back centre must resolve to the back button or a descendant.
    assert.equal(
      res.backIsHit,
      true,
      `#s-transfer back centre must hit the back control (or descendant); elementsFromPoint=${JSON.stringify(res.atBack)}`,
    );
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
});

/* ================================================================== */
/* (4) Hide/show via existing window.MomonChatHeadState API:          */
/*     rendered visibility matches state in top page and frame.       */
/* ================================================================== */
test('(4) hide/show via MomonChatHeadState API: state matches rendered visibility (top + frame)', async () => {
  const browser = await chromium.launch({ headless: true });
  const { context, page } = await openShellHome(browser);
  try {
    // Helper: read both the top-level shell bubble and the in-frame chathead.
    const read = () =>
      page.evaluate(() => {
        const s = document.getElementById('shell-chat');
        const f = document.getElementById('momon-iframe');
        let frame = null;
        try {
          const d = f.contentDocument;
          const ch = d.getElementById('chathead');
          frame = {
            stateHidden: f.contentWindow.MomonChatHeadState.get().hidden,
            display: f.contentWindow.getComputedStyle(ch).display,
          };
        } catch (_) { frame = { err: true }; }
        const sr = s ? s.getBoundingClientRect() : null;
        return {
          top: { exists: !!s, hidden: s ? s.hidden : null, width: sr ? sr.width : 0 },
          frame,
        };
      });

    const visible = (r) => r.top.exists && r.top.hidden === false && r.top.width > 0;

    // --- initial state: visible ---
    const before = await read();
    assert.equal(visible(before), true, `shell bubble must start visible; got ${JSON.stringify(before.top)}`);
    assert.equal(before.frame.stateHidden, false, `frame chathead must start shown; got hidden=${before.frame.stateHidden}`);

    // --- hide via the in-frame API (window.MomonChatHeadState surface) ---
    await page.evaluate(() => {
      const w = document.getElementById('momon-iframe').contentWindow;
      // The state object exposes hide/show through VaultMateChatHead; the
      // canonical toggle is MOMON_CHATHEAD_TOGGLE handled by momonApplyChathead.
      w.postMessage({ type: 'MOMON_CHATHEAD_TOGGLE', enabled: false }, location.origin);
    });
    await sleep(600);
    const hidden = await read();
    assert.equal(hidden.frame.stateHidden, true, `frame chathead state must be hidden after toggle-off; got ${JSON.stringify(hidden.frame)}`);
    assert.notEqual(hidden.frame.display, 'flex', `frame chathead must not render after toggle-off; got display=${hidden.frame.display}`);
    assert.equal(visible(hidden), false, `top shell bubble must hide after toggle-off; got ${JSON.stringify(hidden.top)}`);

    // --- show again ---
    await page.evaluate(() => {
      const w = document.getElementById('momon-iframe').contentWindow;
      w.postMessage({ type: 'MOMON_CHATHEAD_TOGGLE', enabled: true }, location.origin);
    });
    await sleep(600);
    const shown = await read();
    assert.equal(shown.frame.stateHidden, false, `frame chathead state must be shown after toggle-on; got ${JSON.stringify(shown.frame)}`);
    assert.equal(shown.frame.display, 'flex', `frame chathead must render after toggle-on; got display=${shown.frame.display}`);
    assert.equal(visible(shown), true, `top shell bubble must reappear after toggle-on; got ${JSON.stringify(shown.top)}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
});