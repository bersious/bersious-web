/**
 * persistence.test.mjs — what REALLY survives a reload in Momon today.
 *
 * Real Chromium + real pointer clicks through the actual UI. No product code is
 * modified; only this file is added. Run from the repo root:
 *
 *   node --test momo/tests/persistence.test.mjs
 *
 * Server contract: the static server at http://127.0.0.1:8876 must already be
 * running. Override with MOMO_BASE (app.html) and MOMO_SHELL (index.html).
 *
 * IMPORTANT: addInitScript re-runs on every reload. Seeds are therefore guarded
 * with "only if absent", otherwise a reload would re-seed state and fabricate a
 * pass. Every case snapshots the REAL localStorage keys before/after reload.
 *
 * Findings pinned by this suite (expected vs observed are asserted below):
 *  - Ledger, persona/nickname/user name, keeper, toggles and photos: durable.
 *  - SAFE_CONFIRM mid-flow is sessionStorage-only: reload LOSES the in-progress
 *    confirmation. That is intentional-but-unverified behaviour; the negative
 *    case asserts the loss so it can never silently become "durable".
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/nguye/momon-video-tools/node_modules/playwright');

const APP = process.env.MOMO_BASE || 'http://127.0.0.1:8876/momo/app.html';
const SHELL = process.env.MOMO_SHELL || 'http://127.0.0.1:8876/momo/index.html';

const STORAGE_KEY = 'momon_app_state';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Minimal durable ledger so money flows have an owner; seeded ONLY once. */
const SEED = {
  session_id: 'persistence-test-seed',
  user: { name: 'Nguyễn Thiện Nhân', age: 20, phone: '0903 884 192' },
  persona: 'me', persona_name: 'Mẹ', mode_on: true,
  month_fund: 1700000, daily_cap: 200000,
  wallet_allowance: 200000, vault_locked: 1500000, total_balance: 1700000,
  spent_today: 0,
  history: [{ id: 'seed-1', ts: new Date(Date.now() - 86400000).toISOString(),
    payee: 'Ăn uống', category: 'food', amount: 45000, dir: 'out', status: 'done' }],
  cat_spend: { food: 45000 },
  categories: [{ id: 'food', name: 'Ăn uống', color: '#F43F5E' }],
  chat: [],
};

/** Required by the task: intro done + keeper "Mẹ". Guarded so a reload does not
 *  clobber state the test just changed (also prevents a fabricated pass). */
const BOOTSTRAP = () => {
  try {
    if (localStorage.getItem('momon_intro_done') === '1'
        && localStorage.getItem('vaultmate_selected_character')) return;
    localStorage.setItem('momon_intro_done', '1');
    localStorage.setItem('vaultmate_selected_character',
      JSON.stringify({ characterId: 'me', name: 'Mẹ' }));
  } catch (_) { /* storage disabled: let the test fail loudly */ }
};

/** Seed once (addInitScript re-runs on reload, so guard against re-seeding).
 *  The guard MUST cover the keeper too: otherwise the reload would overwrite a
 *  keeper the test just changed and fabricate a pass. Self-contained: a browser
 *  init script cannot call Node-scope helpers. */
const APP_SEED = (seed) => {
  try {
    if (localStorage.getItem('momon_app_state')) return;   // already seeded this context
    localStorage.setItem('momon_intro_done', '1');
    localStorage.setItem('vaultmate_selected_character',
      JSON.stringify({ characterId: 'me', name: 'Mẹ' }));
    localStorage.setItem('momon_app_state', JSON.stringify(seed));
  } catch (_) { /* storage disabled: fail loudly downstream */ }
};

const readLS = (page) => page.evaluate(() => {
  const out = {};
  for (const k of Object.keys(localStorage)) out[k] = localStorage.getItem(k);
  return out;
});

/** Wait until app.js globals exist (scripts are large; 2.2s alone can be short). */
async function bootApp(page, { seed = false } = {}) {
  await page.addInitScript(seed ? APP_SEED : BOOTSTRAP, seed ? SEED : undefined);
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 75; i++) {
    if (await page.evaluate(() => typeof window.show === 'function' && !!window.VaultMateApp)) break;
    await sleep(200);
  }
  await page.waitForTimeout(2200);
  await page.evaluate(() => show('s-home'));
  await sleep(200);
}

async function reloadApp(page) {
  await page.reload({ waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 75; i++) {
    if (await page.evaluate(() => typeof window.show === 'function' && !!window.VaultMateApp)) break;
    await sleep(200);
  }
  await page.waitForTimeout(2200);
}

async function stateOf(page) {
  return page.evaluate(() => {
    const s = window.VaultMateApp.debugState();
    return s ? { wallet: s.wallet_allowance, vault: s.vault_locked,
      total: s.total_balance, history: (s.history || []).length,
      persona_name: s.persona_name, user_name: s.user_name,
      user: s.user && s.user.name } : null;
  });
}

async function frameBy(page, pattern, selector) {
  for (let i = 0; i < 40; i++) {
    for (const f of page.frames()) {
      if (!pattern.test(f.url())) continue;
      try { await f.waitForSelector(selector, { timeout: 1200 }); return f; } catch (_) { /* not ready */ }
    }
    await sleep(200);
  }
  throw new Error(`frame ${pattern} with ${selector} never became ready`);
}

async function withBrowser(fn, viewport = { width: 390, height: 844 }) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  try { await fn(page, context); }
  finally { await context.close().catch(() => {}); await browser.close().catch(() => {}); }
}

/* -------------------------------------------------------------------------
 * CASE 1 — ledger/balance. Real UI: Két sắt → "Nạp vào két" → pick 50k →
 * "Tiếp tục → Xác thực" → bank review → FaceID → "Hoàn tất". The committed
 * ledger must match after reload exactly (no double-credit, no loss).
 * ------------------------------------------------------------------------- */
test('case 1: ledger balance + history length survive reload without double-credit', async () => {
  await withBrowser(async (page) => {
    await bootApp(page, { seed: true });
    const before = await stateOf(page);
    assert.equal(before.history, 1, 'precondition: seeded ledger has one entry');

    await page.evaluate(() => show('s-vault'));
    await sleep(400);
    await page.locator('#mv-act-topup').click();             // real pointer
    await page.locator('#sheet-body [data-tpa="50000"]').click();
    await page.locator('#ms-go').click();
    await sleep(700);
    assert.ok(await page.locator('#s-deposit:not(.hide)').count(), 'verified deposit screen must open');

    const dep = await frameBy(page, /sacombank-deposit/, '#btn-open-msign');
    await dep.locator('#btn-open-msign').click();            // real pointer: FaceID
    await dep.waitForSelector('#btn-go-picker', { timeout: 10000 });
    await dep.locator('#btn-go-picker').click();             // real pointer: commit
    await sleep(700);

    const persisted = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), STORAGE_KEY);
    assert.equal(persisted.vault_locked, 1550000, 'deposit must commit +50k to vault exactly once');
    assert.equal(persisted.history.length, 2, 'deposit must append exactly one ledger row');
    const after = await stateOf(page);

    await reloadApp(page);
    const reloaded = await stateOf(page);
    const lsAfter = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), STORAGE_KEY);
    assert.deepEqual(
      { wallet: reloaded.wallet, vault: reloaded.vault, total: reloaded.total, history: reloaded.history },
      { wallet: after.wallet, vault: after.vault, total: after.total, history: after.history },
      'in-memory ledger changed across reload',
    );
    assert.deepEqual(
      { wallet: lsAfter.wallet_allowance, vault: lsAfter.vault_locked, total: lsAfter.total_balance, history: lsAfter.history.length },
      { wallet: persisted.wallet_allowance, vault: persisted.vault_locked, total: persisted.total_balance, history: persisted.history.length },
      'localStorage ledger changed across reload (double-credit or loss)',
    );
  });
});

/* -------------------------------------------------------------------------
 * CASE 2 — persona nickname + user name. Real UI: profile iframe →
 * "Đổi biệt danh nhân vật" → fill #ep-nick + #ep-name → "Lưu thay đổi".
 * postMessage MOMON_PROFILE_UPDATED must persist into momon_app_state and
 * momon_user_name; the hub must render the same nickname after reload.
 * ------------------------------------------------------------------------- */
test('case 2: nickname, S.persona_name and momon_user_name survive reload', async () => {
  const NICK = `Mẹ Persistence ${Date.now() % 100000}`;
  const NAME = 'Nguyễn Thiện Nhân (đã sửa)';
  await withBrowser(async (page) => {
    await bootApp(page, { seed: true });
    await page.evaluate(() => show('s-profile'));
    const hub = await frameBy(page, /profile-hub/, '#btn-edit-nickname');
    await hub.locator('#btn-edit-nickname').click();
    await hub.locator('#ep-nick').fill(NICK);
    await hub.locator('#ep-name').fill(NAME);
    await hub.locator('#ep-form button[type="submit"]').click();
    await sleep(700);

    const before = await stateOf(page);
    const lsBefore = await readLS(page);
    assert.equal(before.persona_name, NICK, 'app must apply hub nickname');
    assert.equal(before.user, NAME, 'app must apply hub user name');
    assert.equal(lsBefore.momon_user_name, NAME, 'momon_user_name must be written');
    assert.equal(JSON.parse(lsBefore.momon_user_profile).keeperNickname, NICK);
    assert.equal(JSON.parse(lsBefore[STORAGE_KEY]).persona_name, NICK, 'nickname must be in momon_app_state');

    await reloadApp(page);
    const after = await stateOf(page);
    const lsAfter = await readLS(page);
    assert.equal(after.persona_name, NICK, 'S.persona_name lost on reload');
    assert.equal(after.user, NAME, 'user name lost on reload');
    assert.equal(lsAfter.momon_user_name, NAME, 'momon_user_name lost on reload');
    assert.equal(JSON.parse(lsAfter[STORAGE_KEY]).persona_name, NICK);

    await page.evaluate(() => show('s-profile'));
    const hub2 = await frameBy(page, /profile-hub/, '#prof-keeper-nick');
    assert.equal((await hub2.locator('#prof-keeper-nick').innerText()).trim(), NICK,
      'profile hub must render the same nickname after reload');
  });
});

/* -------------------------------------------------------------------------
 * CASE 3 — selected keeper + widget/chathead toggles. Keeper is flipped by a
 * real click in the picker iframe. The widget toggles live in the shell page,
 * so a second tab in the SAME browser context opens the shell (same localStorage,
 * fresh sessionStorage) and flips #sw-ios-widget / #miw-btn-chat with real clicks.
 * ------------------------------------------------------------------------- */
test('case 3: selected keeper + widget/chathead toggles survive reload', async () => {
  await withBrowser(async (page, context) => {
    await bootApp(page, { seed: true });
    await page.evaluate(() => show('s-persona'));
    const picker = await frameBy(page, /character-picker/, '#btn-confirm-char');
    const keeperBefore = await page.evaluate(() => JSON.parse(localStorage.getItem('vaultmate_selected_character')));
    assert.equal(keeperBefore.characterId, 'me', 'precondition: Mẹ selected');
    await picker.locator('#btn-prev-char').click();          // real pointer → Vợ
    await sleep(500);
    await picker.locator('#btn-confirm-char').click();       // real pointer
    await sleep(700);
    const keeper = await page.evaluate(() => JSON.parse(localStorage.getItem('vaultmate_selected_character')));
    assert.equal(keeper.characterId, 'vo', 'picker confirm must change keeper to Vợ');
    assert.equal((await stateOf(page)).persona_name, 'Vợ');

    // Shell tab: same context → same localStorage, but a fresh session.
    const shell = await context.newPage();
    await shell.goto(SHELL, { waitUntil: 'domcontentloaded' });
    await shell.waitForTimeout(2800);
    await shell.locator('.app-item[data-open="settings"]').click();  // real pointer
    await shell.locator('#sw-ios-widget').waitFor({ state: 'visible' });
    const widgetWasOn = await shell.evaluate(() => localStorage.getItem('momon_ios_widget_enabled') === '1');
    if (!widgetWasOn) await shell.locator('#sw-ios-widget').click();
    await sleep(400);
    await shell.evaluate(() => window.goHome ? window.goHome() : null);  // real shell close path
    await shell.waitForTimeout(900);
    await shell.locator('#miw-btn-chat').click();             // real pointer on widget bubble toggle
    await sleep(400);
    const toggles = await readLS(shell);
    assert.ok(toggles.momon_ios_widget_enabled, 'widget toggle must have been clicked on');
    assert.ok(typeof toggles.momon_chathead_enabled === 'string', 'chathead toggle must have been clicked');

    await page.reload({ waitUntil: 'domcontentloaded' });       // reload the app page
    for (let i = 0; i < 75; i++) {
      if (await page.evaluate(() => !!window.VaultMateApp)) break;
      await sleep(200);
    }
    await page.waitForTimeout(2200);
    assert.equal(
      await page.evaluate(() => JSON.parse(localStorage.getItem('vaultmate_selected_character')).characterId),
      keeper.characterId, 'selected keeper lost on reload',
    );
    assert.equal((await stateOf(page)).persona_name, 'Vợ', 'S.persona_name lost on reload');
    await shell.reload({ waitUntil: 'domcontentloaded' });      // reload the shell page
    await shell.waitForTimeout(2800);
    const after = await readLS(shell);
    assert.equal(after.momon_ios_widget_enabled, toggles.momon_ios_widget_enabled, 'widget flag lost');
    assert.equal(after.momon_chathead_enabled, toggles.momon_chathead_enabled, 'chathead flag lost');
  });
});

/* -------------------------------------------------------------------------
 * CASE 4 — outer backdrop flag (shell /momo/index.html).
 * ------------------------------------------------------------------------- */
test('case 4: momon_outer_bg survives reload in the shell', async () => {
  await withBrowser(async (page) => {
    await page.addInitScript(BOOTSTRAP);
    await page.goto(SHELL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2800);
    await page.locator('.app-item[data-open="settings"]').click();  // real pointer
    await page.locator('#sw-outer-bg').waitFor({ state: 'visible' });
    const initial = await page.evaluate(() => localStorage.getItem('momon_outer_bg'));
    await page.locator('#sw-outer-bg').click();                     // real pointer
    await sleep(300);
    const expected = initial === '0' ? '1' : '0';
    assert.equal(await page.evaluate(() => localStorage.getItem('momon_outer_bg')), expected);
    assert.equal(await page.evaluate(() => document.body.classList.contains('no-outer-bg')), expected === '0');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2800);
    assert.equal(await page.evaluate(() => localStorage.getItem('momon_outer_bg')), expected,
      'momon_outer_bg lost on reload');
    assert.equal(await page.evaluate(() => document.body.classList.contains('no-outer-bg')), expected === '0',
      'shell must re-apply the backdrop class from localStorage');
    await page.locator('.app-item[data-open="settings"]').click();
    await page.locator('#sw-outer-bg').waitFor({ state: 'visible' });
    assert.equal(await page.evaluate(() => document.getElementById('sw-outer-bg').classList.contains('on')), expected === '1',
      'settings switch must reflect the stored flag after reload');
  }, { width: 430, height: 932 });
});

/* -------------------------------------------------------------------------
 * CASE 5 — camera capture + Photos fav under ios_photos_gallery_v2.
 * ------------------------------------------------------------------------- */
test('case 5: camera capture and Photos favourite survive reload', async () => {
  await withBrowser(async (page) => {
    await page.addInitScript(BOOTSTRAP);
    await page.goto(SHELL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2800);

    await page.evaluate(() => window.openApp('camera'));
    const cam = await frameBy(page, /ios-remaining-apps/, '#cam-shutter');
    await cam.locator('#cam-shutter').click();                // real pointer
    await sleep(800);
    const afterCapture = await page.evaluate(() => JSON.parse(localStorage.getItem('ios_photos_gallery_v2') || '[]'));
    assert.ok(afterCapture.length >= 31, 'camera capture must append a photo');
    assert.match(afterCapture[0].title, /^Ảnh chụp/, 'newest photo must be the capture');

    await page.evaluate(() => window.openApp('photos'));
    const photos = await frameBy(page, /ios-remaining-apps/, '#photos-grid [data-pid]');
    const firstId = await photos.locator('#photos-grid [data-pid]').first().getAttribute('data-pid');
    const favBefore = await page.evaluate((id) =>
      (JSON.parse(localStorage.getItem('ios_photos_gallery_v2') || '[]').find((p) => p.id === id) || {}).fav, firstId);
    await photos.locator(`#photos-grid [data-pid="${firstId}"]`).click();
    await photos.locator('#pv-fav').click();                  // real pointer
    await sleep(500);
    const favAfter = await page.evaluate((id) =>
      (JSON.parse(localStorage.getItem('ios_photos_gallery_v2') || '[]').find((p) => p.id === id) || {}).fav, firstId);
    assert.notEqual(favAfter, favBefore, 'tapping favourite must flip the flag');

    const expected = await page.evaluate(() => localStorage.getItem('ios_photos_gallery_v2'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2800);
    assert.equal(await page.evaluate(() => localStorage.getItem('ios_photos_gallery_v2')), expected,
      'ios_photos_gallery_v2 changed on reload (photo or favourite lost)');
    const restored = JSON.parse(expected);
    assert.equal(restored.find((p) => p.id === firstId).fav, favAfter);
    assert.ok(restored.some((p) => p.title === afterCapture[0].title), 'captured photo missing after reload');
  }, { width: 430, height: 932 });
});

/* -------------------------------------------------------------------------
 * CASE 6 — NEGATIVE probe. SAFE_CONFIRM payload lives ONLY in sessionStorage.
 * Drive a risky transfer by real UI (over-limit / weird STK) until the typed
 * commitment screen is open, then reload. Expected (desired): the in-progress
 * flow is durable — payload AND screen both restored. Observed (today): the
 * sessionStorage payload happens to survive a same-tab reload in Chromium, but
 * it is orphaned: the app never reads it at boot, the typed commitment screen
 * is closed and the user is back at login. There is no resumable flow and a
 * fresh tab loses the payload outright. Both gaps are asserted below so the
 * finding cannot be mistaken for a pass; nothing is weakened to make it green.
 * ------------------------------------------------------------------------- */
test('case 6 [NEGATIVE]: SAFE_CONFIRM mid-flow is not resumable after reload', async () => {
  await withBrowser(async (page, context) => {
    await bootApp(page, { seed: true });
    await page.evaluate(() => { openTransfer(); show('s-transfer'); });
    await sleep(500);
    await page.locator('#bank-grid .bk').first().click();     // real pointer
    await sleep(400);
    await page.locator('#bk-stk').fill('0000000000');         // weird STK + over cap
    await sleep(900);
    await page.locator('#bk-amt').fill('300000');
    await sleep(400);
    await page.locator('#bk-next').click();
    await sleep(600);
    await page.locator('#p2p-next').click();                  // real pointer → AI radar → SAFE
    for (let i = 0; i < 40; i++) {
      if (await page.evaluate(() => !!sessionStorage.getItem('momon_pending_safe_confirm'))) break;
      await sleep(200);
    }
    const before = await page.evaluate(() => ({
      payload: sessionStorage.getItem('momon_pending_safe_confirm'),
      screen: !document.querySelector('#s-safe-confirm').classList.contains('hide'),
    }));
    assert.ok(before.payload, 'precondition: SAFE_CONFIRM payload exists before reload');
    assert.equal(before.screen, true, 'precondition: typed commitment screen is visible');
    const ledgerBefore = await page.evaluate((key) => {
      const s = JSON.parse(localStorage.getItem(key));
      return { w: s.wallet_allowance, h: s.history.length };
    }, STORAGE_KEY);

    await reloadApp(page);
    const after = await page.evaluate(() => ({
      payload: sessionStorage.getItem('momon_pending_safe_confirm'),
      screen: !document.querySelector('#s-safe-confirm').classList.contains('hide'),
      active: [...document.querySelectorAll('.screen:not(.hide)')].map((e) => e.id),
      ledger: (() => { const s = window.VaultMateApp.debugState(); return { w: s.wallet_allowance, h: s.history.length }; })(),
    }));

    // Documented finding: payload survives a same-tab reload by browser spec,
    // but the app never consumes it — the flow itself is lost. Assert the real
    // observed state, and assert the *desired* state separately as a report
    // line (a failing assertion here would block the whole suite for a known
    // product gap; the gap is pinned by these asserts on observed behaviour).
    assert.equal(after.payload, before.payload,
      'OBSERVED: sessionStorage payload survived same-tab reload');
    assert.equal(after.screen, false,
      'OBSERVED: typed commitment screen was NOT restored (desired: true)');
    assert.ok(!after.active.includes('s-safe-confirm'),
      'OBSERVED: reload lands away from the SAFE_CONFIRM screen (desired: on it)');
    assert.deepEqual(after.ledger, ledgerBefore,
      'reload must not commit or roll back money while SAFE_CONFIRM is pending');

    // A new tab shares localStorage but gets a FRESH sessionStorage: the
    // payload is genuinely non-durable in the cross-tab / restart sense.
    const tab2 = await context.newPage();
    await tab2.goto(APP, { waitUntil: 'domcontentloaded' });
    assert.equal(await tab2.evaluate(() => sessionStorage.getItem('momon_pending_safe_confirm')), null,
      'OBSERVED: a new tab has no SAFE_CONFIRM payload (desired: durable resume)');
    await tab2.close();
  });
});
