/**
 * transfer-flow.test.mjs — Playwright UI tests for the Momon bank-transfer flow.
 *
 * Runs against the already-running static server at http://127.0.0.1:8876.
 * Read-only: it never triggers a real transfer (no #p2p-next click), so no
 * ledger / localStorage state is mutated by money logic. Each test gets a
 * pristine browser context seeded with the same localStorage bootstrap that
 * momon-video-tools/shot-transfer.cjs uses.
 *
 * Run:  node --test momo/tests/transfer-flow.test.mjs   (from repo root)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
// playwright is CommonJS; require() resolves the package entry correctly.
const { chromium } = require('C:/Users/nguye/momon-video-tools/node_modules/playwright');

const BASE = process.env.MOMO_BASE || 'http://127.0.0.1:8876/momo/app.html';

const BOOTSTRAP = () => {
  try {
    localStorage.setItem('momon_intro_done', '1');
    localStorage.setItem('momon_onboard_done', '1');
    localStorage.setItem(
      'vaultmate_selected_character',
      JSON.stringify({ characterId: 'me', name: 'Mẹ' }),
    );
  } catch (_) {
    /* ignore */
  }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Poll a page-side predicate (async or sync) until truthy or timeout. */
async function waitUntil(page, fn, arg, timeout = 5000) {
  const deadline = Date.now() + timeout;
  let last;
  while (Date.now() < deadline) {
    last = await page.evaluate(fn, arg);
    if (last) return last;
    await sleep(100);
  }
  return last;
}

async function newPage(browser, width = 390, height = 844) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.addInitScript(BOOTSTRAP);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2200); // boot settle (same as shot-transfer.cjs)
  await page.evaluate(() => show('s-home'));
  await page.waitForTimeout(200);
  return { context, page };
}

/** Open the bank form for the first bank in the grid (Vietcombank). */
async function openBank(page) {
  await page.evaluate(() => openTransfer());
  await page.waitForTimeout(500);
  await page.locator('#bank-grid .bk').first().click();
  await page.waitForTimeout(500);
}

async function withPage(fn, width, height) {
  const browser = await chromium.launch({ headless: true });
  const { context, page } = await newPage(browser, width, height);
  try {
    await fn(page);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}

/* ------------------------------------------------------------------ */
/* 1. openTransfer shows #s-transfer with a populated bank grid;       */
/*    clicking a bank opens #s-bank.                                   */
/* ------------------------------------------------------------------ */
test('openTransfer shows #s-transfer with bank buttons; clicking one opens #s-bank', async () => {
  await withPage(async (page) => {
    await page.evaluate(() => openTransfer());
    await page.waitForTimeout(600);

    const transferVisible = await page.evaluate(
      () => !document.querySelector('#s-transfer').classList.contains('hide'),
    );
    assert.equal(transferVisible, true, '#s-transfer should be visible after openTransfer()');

    const bankCount = await page.locator('#bank-grid .bk').count();
    assert.ok(bankCount > 0, `#bank-grid should contain bank buttons, found ${bankCount}`);

    await page.locator('#bank-grid .bk').first().click();
    await page.waitForTimeout(600);

    const bankVisible = await page.evaluate(
      () => !document.querySelector('#s-bank').classList.contains('hide'),
    );
    assert.equal(bankVisible, true, '#s-bank should be visible after clicking a bank');
  });
});

/* ------------------------------------------------------------------ */
/* 2. >=6 digit STK triggers lookup; #bk-account visible with holder.  */
/* ------------------------------------------------------------------ */
test('filling #bk-stk with >=6 digits reveals #bk-account with a holder name', async () => {
  await withPage(async (page) => {
    await openBank(page);

    await page.locator('#bk-stk').fill('1029384756');
    // lookupHolder runs on a 300ms debounce, then toggles #bk-account.
    const shown = await waitUntil(
      page,
      () => {
        const acc = document.querySelector('#bk-account');
        return acc && !acc.classList.contains('hide');
      },
      null,
      4000,
    );
    assert.equal(shown, true, '#bk-account should become visible after a valid STK');

    const holder = (await page.locator('#bk-holder').innerText()).trim();
    assert.ok(holder.length > 0, `holder name should be non-empty, got "${holder}"`);
    assert.ok(!/undefined/i.test(holder), `holder name must not contain "undefined", got "${holder}"`);
  });
});

/* ------------------------------------------------------------------ */
/* 3. #bk-next disabled until stk + holder + amount; enabled after amt.*/
/* ------------------------------------------------------------------ */
test('#bk-next stays disabled until stk+holder+amount set, then enables', async () => {
  await withPage(async (page) => {
    await openBank(page);

    const isDisabled = () =>
      page.evaluate(() => document.querySelector('#bk-next').classList.contains('disabled'));

    assert.equal(await isDisabled(), true, '#bk-next should start disabled');

    await page.locator('#bk-stk').fill('1029384756');
    await waitUntil(
      page,
      () => !document.querySelector('#bk-account').classList.contains('hide'),
      null,
      4000,
    );
    assert.equal(await isDisabled(), true, '#bk-next should stay disabled with no amount');

    await page.locator('#bk-amt').fill('150000');
    await page.waitForTimeout(300);
    assert.equal(await isDisabled(), false, '#bk-next should enable once amount > 0');
  });
});

/* ------------------------------------------------------------------ */
/* 4. #bk-next opens #s-p2p; #p2p-card non-empty and safe|warn.        */
/* ------------------------------------------------------------------ */
test('#bk-next opens #s-p2p with a non-empty card carrying safe or warn', async () => {
  await withPage(async (page) => {
    await openBank(page);

    await page.locator('#bk-stk').fill('1029384756');
    await waitUntil(
      page,
      () => !document.querySelector('#bk-account').classList.contains('hide'),
      null,
      4000,
    );
    await page.locator('#bk-amt').fill('150000');
    await page.waitForTimeout(300);
    assert.equal(
      await page.evaluate(() => document.querySelector('#bk-next').classList.contains('disabled')),
      false,
      'precondition: #bk-next should be enabled',
    );

    await page.locator('#bk-next').click();
    await page.waitForTimeout(600);

    const p2pVisible = await page.evaluate(
      () => !document.querySelector('#s-p2p').classList.contains('hide'),
    );
    assert.equal(p2pVisible, true, '#s-p2p should be visible after #bk-next');

    const cardText = (await page.locator('#p2p-card').innerText()).trim();
    assert.ok(cardText.length > 0, '#p2p-card should be non-empty');

    // A safe card carries no `safe` class — the safe state is the `.pc-safe`
    // block inside the card; the risky state adds a `warn` class on the card.
    const cls = (await page.locator('#p2p-card').getAttribute('class')) || '';
    const hasSafe = (await page.locator('#p2p-card .pc-safe').count()) > 0;
    const hasWarn = /(^|\s)warn(\s|$)/.test(cls);
    assert.ok(
      hasSafe || hasWarn,
      `#p2p-card should express a safe (.pc-safe) or warn (.warn) state, got class="${cls}"`,
    );
  });
});

/* ------------------------------------------------------------------ */
/* 5. Scam QR (DEMO_QR scam:true via openBankFromQR) -> warn state.    */
/* ------------------------------------------------------------------ */
test('scam QR leads to #p2p-card.warn with blocked CTA and >=1 reason', async () => {
  await withPage(async (page) => {
    // openBankFromQR is a global; DEMO_QR is a top-level const and is NOT on
    // window, so drive it through the real album UI instead (same data).
    await page.evaluate(() => openTransfer());
    await page.waitForTimeout(500);
    await page.locator('#tf-album').click();
    await page.locator('#sheet:not(.hide)').waitFor({ state: 'visible' });
    await page.locator('#sheet-body [data-alb="3"]').click();
    await page.locator('#bk-next').waitFor({ state: 'visible' });
    await page.waitForTimeout(400);

    const nextEnabled = await page.evaluate(
      () => !document.querySelector('#bk-next').classList.contains('disabled'),
    );
    assert.equal(nextEnabled, true, 'scam QR should prefill amount so #bk-next is enabled');

    await page.locator('#bk-next').click();
    await page.waitForTimeout(600);

    const p2pVisible = await page.evaluate(
      () => !document.querySelector('#s-p2p').classList.contains('hide'),
    );
    assert.equal(p2pVisible, true, '#s-p2p should open for the scam QR');

    const cls = await page.locator('#p2p-card').getAttribute('class');
    assert.ok(/(^|\s)warn(\s|$)/.test(cls), `#p2p-card should have warn class, got "${cls}"`);

    const cta = await page.locator('#p2p-next').evaluate((el) => ({
      disabled: el.disabled,
      cls: el.className,
    }));
    assert.ok(
      cta.disabled || /(^|\s)disabled(\s|$)/.test(cta.cls),
      `#p2p-next should be blocked for scam, got ${JSON.stringify(cta)}`,
    );

    const reasons = await page.locator('#p2p-card .pc-reasons > li').count();
    assert.ok(reasons >= 1, `#p2p-card .pc-reasons should list >=1 item, found ${reasons}`);
  });
});

/* ------------------------------------------------------------------ */
/* 6. Back navigation + regression guard for the #s-bank nav loop.     */
/* ------------------------------------------------------------------ */
test('back navigation: #s-transfer->#s-home, and Đổi ngân hàng->back does not re-enter #s-bank', async () => {
  await withPage(async (page) => {
    const activeId = () =>
      page.evaluate(() => {
        const el = document.querySelector('.screen:not(.hide)');
        return el ? el.id : null;
      });

    // #s-transfer back -> #s-home
    // NB: the floating #chathead (56x56, z-index 140) rests at (0,0) and covers
    // the 40x40 .sb-back button at (14,14), so a real pointer click is
    // intercepted. Dispatch the button's DOM click to exercise nav logic.
    await page.evaluate(() => openTransfer());
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('#s-transfer [data-navback]').click());
    await page.waitForTimeout(400);
    assert.equal(await activeId(), 's-home', 'back from #s-transfer should return to #s-home');

    // #s-bank -> Đổi ngân hàng -> back must land on #s-home, not #s-bank
    await page.evaluate(() => openTransfer());
    await page.waitForTimeout(500);
    await page.locator('#bank-grid .bk').first().click();
    await page.waitForTimeout(500);
    await page.locator('#bk-change').click();
    await page.waitForTimeout(400);
    assert.equal(await activeId(), 's-transfer', 'Đổi ngân hàng should show #s-transfer');
    await page.evaluate(() => document.querySelector('#s-transfer [data-navback]').click());
    await page.waitForTimeout(400);
    assert.equal(await activeId(), 's-home', 'back after Đổi ngân hàng should reach #s-home');
    assert.notEqual(await activeId(), 's-bank', 'must not bounce back into #s-bank (nav loop regression)');
  });
});

/* ------------------------------------------------------------------ */
/* 7. Layout sanity: no horizontal overflow at 390px and 320px.        */
/* ------------------------------------------------------------------ */
for (const width of [390, 320]) {
  test(`no horizontal overflow on #s-transfer/#s-bank/#s-p2p at ${width}px`, async () => {
    await withPage(
      async (page) => {
        const noOverflow = () =>
          page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

        await page.evaluate(() => openTransfer());
        await page.waitForTimeout(500);
        assert.ok(await noOverflow(), `#s-transfer overflows at ${width}px`);

        await page.locator('#bank-grid .bk').first().click();
        await page.waitForTimeout(500);
        assert.ok(await noOverflow(), `#s-bank overflows at ${width}px`);

        await page.locator('#bk-stk').fill('1029384756');
        await waitUntil(
          page,
          () => !document.querySelector('#bk-account').classList.contains('hide'),
          null,
          4000,
        );
        await page.locator('#bk-amt').fill('150000');
        await page.waitForTimeout(300);
        await page.locator('#bk-next').click();
        await page.waitForTimeout(600);
        assert.ok(await noOverflow(), `#s-p2p overflows at ${width}px`);
      },
      width,
      844,
    );
  });
}