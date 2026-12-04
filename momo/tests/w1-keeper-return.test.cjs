/* W1 keeper-return flow tests — scratch, Playwright, each flow < 45s. */
const { chromium } = require('C:/Users/nguye/momon-video-tools/node_modules/playwright');
const BASE = process.env.MOMO_BASE || 'http://127.0.0.1:8877/momo/app.html';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const t0 = Date.now();
const stamp = (m) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${m}`);

const BOOTSTRAP = () => {
  const now = new Date();
  const iso = (d) => new Date(now.getTime() - d * 86400000).toISOString();
  const state = {
    session_id: 'qa-session-1',
    user: { name: 'Thiện Nhân', age: 20, phone: '' },
    persona: 'me', persona_name: 'Mẹ', mode_on: true,
    month_fund: 3000000, daily_cap: 500000,
    wallet_allowance: 500000, vault_locked: 2500000, piggyBalance: 0,
    piggyLastSmashAt: null, piggySmashCount: 0, total_balance: 3000000,
    spent_today: 0, cat_spend: {},
    categories: [{ id: 'food', name: 'Ăn uống', color: '#F43F5E' },
      { id: 'move', name: 'Di chuyển', color: '#3B82F6' }],
    history: [{ id: 'seed-a', ts: iso(1), payee: 'Nhận lương', category: 'income', amount: 3550000, dir: 'in', status: 'done' }],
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
  if (!s) return null;
  return { wallet: s.wallet_allowance, vault: s.vault_locked, total: s.total_balance,
    spent: s.spent_today, cat: s.cat_spend || {}, history: (s.history || []).slice(0, 3) };
};

async function boot(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => stamp('PAGEERROR: ' + e.message));
  await page.addInitScript(BOOTSTRAP);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { try { show('s-home'); } catch (_) {} });
  await page.waitForTimeout(300);
  return { ctx, page };
}
const assert = (c, m) => { if (!c) throw new Error('FAIL: ' + m); stamp('  ok - ' + m); };

(async () => {
  const browser = await chromium.launch({ headless: true });
  let fail = 0;

  // ---------- Flow 1: chat phrase "a trả e 200k nhé" ----------
  {
    stamp('FLOW 1: chat phrase');
    const { ctx, page } = await boot(browser);
    const before = await page.evaluate(LEDGER);
    assert(before && before.wallet > 200000, `wallet seeded > 200k (got ${before && before.wallet})`);
    await page.evaluate(() => send('a trả e 200k nhé'));
    await page.waitForTimeout(700);
    const sheetOpen = await page.evaluate(() => !document.querySelector('#sheet').classList.contains('hide'));
    assert(sheetOpen, 'confirmation sheet opens from chat');
    const hasGo = await page.locator('#kr-go').count();
    assert(hasGo === 1, '#kr-go confirm button present');
    // no ledger change before confirm
    const preConfirm = await page.evaluate(LEDGER);
    assert(preConfirm.wallet === before.wallet && preConfirm.vault === before.vault,
      'no money moved before confirm');
    // double tap: dispatch two clicks
    await page.evaluate(() => { const b = document.querySelector('#kr-go'); b.click(); b.click(); b.click(); });
    await page.waitForTimeout(900);
    const after = await page.evaluate(LEDGER);
    assert(after.wallet === before.wallet - 200000, `wallet -200k (${before.wallet} -> ${after.wallet})`);
    assert(after.vault === before.vault + 200000, `vault +200k (${before.vault} -> ${after.vault})`);
    assert(after.total === before.total, `total unchanged (${before.total})`);
    assert(after.spent === before.spent, `spent_today unchanged (${before.spent})`);
    const top = after.history[0] || {};
    assert(/Trả lại/.test(top.payee || '') && top.dir === 'internal' && top.amount === 200000,
      `ledger row: ${top.payee} / ${top.dir} / ${top.amount}`);
    const receipt = await page.evaluate(() => !document.querySelector('#s-receipt').classList.contains('hide'));
    assert(receipt, 'receipt shown after confirm');
    await ctx.close();
  }

  // ---------- Flow 2: variants + insufficient balance guard ----------
  {
    stamp('FLOW 2: variants + balance guard');
    const { ctx, page } = await boot(browser);
    const variants = await page.evaluate(() => {
      const cases = ['a trả e 200k nhé', 'Anh trả em 200k nhé', 'trả cho em 150k đi', 'a hoan em 0,2tr nhe',
        'trả lại em 200000đ', 'chuyển lại em 100k', 'trả tiền nhà 300k', 'xin thêm 200k hạn mức', 'trả nợ 200k'];
      return cases.map(c => { const r = window.keeperReturnParse(c); return [c, r ? r.amount : null]; });
    });
    stamp('  parse: ' + JSON.stringify(variants));
    const map = Object.fromEntries(variants);
    assert(map['a trả e 200k nhé'] === 200000, 'variant 200k');
    assert(map['Anh trả em 200k nhé'] === 200000, 'variant co dau');
    assert(map['trả cho em 150k đi'] === 150000, 'variant 150k');
    assert(map['a hoan em 0,2tr nhe'] === 200000, 'variant 0,2tr');
    assert(map['trả lại em 200000đ'] === 200000, 'variant 200000d');
    assert(map['chuyển lại em 100k'] === 100000, 'variant chuyen lai');
    assert(map['trả tiền nhà 300k'] === null, 'non-keeper phrase ignored');
    assert(map['xin thêm 200k hạn mức'] === null, 'limit request ignored');
    assert(map['trả nợ 200k'] === null, 'debt phrase ignored');
    // insufficient: ask for more than wallet
    const before = await page.evaluate(LEDGER);
    await page.evaluate(() => send('a trả e 99999k nhé'));
    await page.waitForTimeout(600);
    const sheet = await page.evaluate(() => !document.querySelector('#sheet').classList.contains('hide'));
    const after = await page.evaluate(LEDGER);
    assert(!sheet, 'no confirm sheet when amount > wallet');
    assert(after.wallet === before.wallet, 'wallet untouched on over-balance');
    // confirm cancel path
    await page.evaluate(() => send('a trả e 100k nhé'));
    await page.waitForTimeout(600);
    await page.locator('#kr-cancel').click();
    await page.waitForTimeout(400);
    const c = await page.evaluate(LEDGER);
    assert(c.wallet === before.wallet, 'cancel moves nothing');
    await ctx.close();
  }

  // ---------- Flow 3: transfer menu entrance ----------
  {
    stamp('FLOW 3: transfer menu keeper recipient');
    const { ctx, page } = await boot(browser);
    const before = await page.evaluate(LEDGER);
    await page.evaluate(() => openTransfer());
    await page.waitForTimeout(600);
    const row = await page.locator('#tf-keeper [data-keeper]').count();
    assert(row === 1, 'keeper recipient row rendered in transfer list');
    await page.locator('#tf-keeper [data-keeper]').click();
    await page.waitForTimeout(500);
    const amtVisible = await page.locator('#krs-amt').count();
    assert(amtVisible === 1, 'transfer keeper sheet has amount input');
    await page.locator('[data-krsa="200000"]').click();
    await page.locator('#krs-go').click();
    await page.waitForTimeout(500);
    const shared = await page.locator('#kr-go').count();
    assert(shared === 1, 'shared confirmation sheet opened from transfer menu');
    await page.evaluate(() => { const b = document.querySelector('#kr-go'); b.click(); b.click(); });
    await page.waitForTimeout(900);
    const after = await page.evaluate(LEDGER);
    assert(after.wallet === before.wallet - 200000, `transfer menu: wallet -200k (${before.wallet} -> ${after.wallet})`);
    assert(after.vault === before.vault + 200000, 'transfer menu: vault +200k');
    assert(after.total === before.total, 'transfer menu: total unchanged');
    assert(after.spent === before.spent, 'transfer menu: spent_today unchanged');
    const hist = after.history.filter(h => /Trả lại/.test(h.payee || ''));
    assert(hist.length === 1, `exactly one ledger row (${hist.length})`);
    await ctx.close();
  }

  // ---------- Flow 4: guard rails — no spend change on chat expense ----------
  {
    stamp('FLOW 4: existing transfer still counts spend (regression)');
    const { ctx, page } = await boot(browser);
    const before = await page.evaluate(LEDGER);
    await page.evaluate(() => moveMoney({ amount: 30000, payee: 'Grab ride', receiver: { bank: 'vcb', stk: '0123456789' } }));
    await page.waitForTimeout(900);
    const after = await page.evaluate(LEDGER);
    assert(after.wallet === before.wallet - 30000, 'normal transfer still deducts wallet');
    assert(after.spent === before.spent + 30000, 'normal transfer still counts spent');
    await ctx.close();
  }

  await browser.close();
  stamp(fail ? 'DONE WITH FAILURES' : 'ALL FLOWS PASSED');
})().catch(e => { console.error('FATAL', e); process.exit(1); });