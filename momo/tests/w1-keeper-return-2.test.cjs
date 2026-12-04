/* W1 keeper-return — persistence, non-intercept, search, no duplicate rows. */
const { chromium } = require('C:/Users/nguye/momon-video-tools/node_modules/playwright');
const BASE = process.env.MOMO_BASE || 'http://127.0.0.1:8877/momo/app.html';
const t0 = Date.now();
const stamp = (m) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${m}`);

const BOOTSTRAP = () => {
  if (localStorage.getItem('qa_seeded') === '1') return;
  localStorage.setItem('qa_seeded', '1');
  const now = new Date();
  const state = {
    session_id: 'qa-session-2', user: { name: 'Thiện Nhân', age: 20, phone: '' },
    persona: 'me', persona_name: 'Mẹ', mode_on: true,
    month_fund: 3000000, daily_cap: 500000, wallet_allowance: 500000,
    vault_locked: 2500000, piggyBalance: 0, total_balance: 3000000, spent_today: 0,
    cat_spend: {}, categories: [{ id: 'food', name: 'Ăn uống', color: '#F43F5E' }],
    history: [{ id: 'seed-a', ts: new Date(now.getTime() - 86400000).toISOString(),
      payee: 'Nhận lương', category: 'income', amount: 3550000, dir: 'in', status: 'done' }],
    chat: [], _dayKey: new Date().toDateString(),
  };
  localStorage.setItem('momon_app_state', JSON.stringify(state));
  localStorage.setItem('momon_intro_done', '1');
  localStorage.setItem('momon_onboard_done', '1');
  localStorage.setItem('momon_force_onboarding', '0');
  localStorage.setItem('vaultmate_selected_character', JSON.stringify({ characterId: 'me', name: 'Mẹ' }));
};
const LEDGER = () => {
  const s = JSON.parse(localStorage.getItem('momon_app_state') || 'null');
  return s && { wallet: s.wallet_allowance, vault: s.vault_locked, total: s.total_balance,
    spent: s.spent_today, nRows: (s.history || []).length };
};
async function boot(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => stamp('PAGEERROR: ' + e.message));
  await page.addInitScript(BOOTSTRAP);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { try { show('s-home'); } catch (_) {} });
  await page.waitForTimeout(250);
  return { ctx, page };
}
const assert = (c, m) => { if (!c) throw new Error('FAIL: ' + m); stamp('  ok - ' + m); };

(async () => {
  const browser = await chromium.launch({ headless: true });

  // ---------- A: persist across reload + history rendering ----------
  {
    stamp('A: persistence + history');
    const { ctx, page } = await boot(browser);
    const before = await page.evaluate(LEDGER);
    await page.evaluate(() => send('a trả e 250k nhé'));
    await page.waitForTimeout(600);
    await page.locator('#kr-go').click();
    await page.waitForTimeout(800);
    const mid = await page.evaluate(LEDGER);
    assert(mid.wallet === before.wallet - 250000, 'wallet -250k after confirm');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2600);
    const after = await page.evaluate(LEDGER);
    assert(after.wallet === mid.wallet && after.vault === mid.vault, 'balances survive reload');
    assert(after.nRows === mid.nRows, 'no duplicate ledger row after reload');
    // history screen renders the internal row with no error
    const histOk = await page.evaluate(() => {
      try { show('s-history'); renderHistory(); return true; } catch (e) { return String(e); }
    });
    assert(histOk === true, 'history renders after keeper return: ' + histOk);
    await ctx.close();
  }

  // ---------- B: non-keeper chat text is NOT intercepted ----------
  {
    stamp('B: non-intercept phrases still reach chat');
    const { ctx, page } = await boot(browser);
    // do not wait for LLM: intercept check only — sheet must not open
    for (const t of ['trả tiền nhà 500k', 'mở két giúp em', 'ví còn bao nhiêu', 'xin thêm 100k']) {
      await page.evaluate((x) => send(x), t);
      await page.waitForTimeout(250);
      const sheet = await page.evaluate(() => !document.querySelector('#sheet').classList.contains('hide'));
      assert(!sheet, `no keeper sheet for "${t}"`);
      await page.evaluate(() => { try { closeSheet(); } catch (_) {} });
    }
    await ctx.close();
  }

  // ---------- C: search filters + no duplicate keeper host ----------
  {
    stamp('C: search + idempotent render');
    const { ctx, page } = await boot(browser);
    await page.evaluate(() => openTransfer());
    await page.waitForTimeout(500);
    assert((await page.locator('#tf-keeper').count()) === 1, 'single keeper host after first render');
    await page.evaluate(() => { renderTransfer(); renderTransfer(); renderTransfer(); });
    await page.waitForTimeout(300);
    assert((await page.locator('#tf-keeper').count()) === 1, 'still single keeper host after 3 re-renders');
    assert((await page.locator('#tf-keeper [data-keeper]').count()) === 1, 'single keeper row');
    await page.locator('#tf-search').fill('mẹ');
    await page.waitForTimeout(400);
    assert((await page.locator('#tf-keeper [data-keeper]').count()) === 1, 'keeper row matches search "mẹ"');
    await page.locator('#tf-search').fill('vietcombank');
    await page.waitForTimeout(400);
    assert((await page.locator('#tf-keeper [data-keeper]').count()) === 0, 'keeper row hidden for unrelated search');
    // keyboard activation
    await page.locator('#tf-search').fill('');
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const r = document.querySelector('#tf-keeper [data-keeper]');
      r.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    await page.waitForTimeout(400);
    assert((await page.locator('#krs-amt').count()) === 1, 'Enter key opens keeper amount sheet');
    // over-balance guard in transfer menu
    const before = await page.evaluate(LEDGER);
    await page.locator('#krs-amt').fill('900000');
    await page.locator('#krs-go').click();
    await page.waitForTimeout(500);
    assert((await page.locator('#kr-go').count()) === 0,
      'transfer menu: over-balance never reaches the confirm button');
    assert((await page.locator('#krs-amt').count()) === 1,
      'transfer menu: amount sheet stays open so the number can be fixed');
    const after = await page.evaluate(LEDGER);
    assert(after.wallet === before.wallet, 'transfer menu: over-balance moves nothing');
    await ctx.close();
  }

  // ---------- D: transfer-menu exact amount 100k via typed value ----------
  {
    stamp('D: typed amount in transfer menu');
    const { ctx, page } = await boot(browser);
    const before = await page.evaluate(LEDGER);
    await page.evaluate(() => openTransfer());
    await page.waitForTimeout(400);
    await page.locator('#tf-keeper [data-keeper]').click();
    await page.waitForTimeout(300);
    await page.locator('#krs-amt').fill('123000');
    await page.waitForTimeout(200);
    await page.locator('#krs-go').click();
    await page.waitForTimeout(400);
    await page.locator('#kr-go').click();
    await page.waitForTimeout(700);
    const after = await page.evaluate(LEDGER);
    assert(after.wallet === before.wallet - 123000, `typed 123k transferred (${before.wallet} -> ${after.wallet})`);
    assert(after.total === before.total, 'total unchanged on typed amount');
    assert(after.spent === before.spent, 'spent unchanged on typed amount');
    await ctx.close();
  }

  await browser.close();
  stamp('ALL PASS');
})().catch(e => { console.error('FATAL', e); process.exit(1); });