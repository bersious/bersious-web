/* Regression tests for the three defects reported from a real conversation:
   1. an EMPTY vault still answered "I can approve" — money must never be
      granted when the vault holds 0;
   2. the keeper could not see piggy bank / trust / linked apps / orders /
      today's spending, so it invented or ignored real state;
   3. trust barely influenced approval at all — it must nudge slightly, and
      never veto an essential need.

   Run: node --test tests/momon-state.test.mjs */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  EMPTY_VAULT_REPLY,
  applyTrust,
  buildSystemPrompt,
  grantCeiling,
  trustFactor,
  validateModelOutput,
  validateRequestBody,
} from '../lib/momon-policy.mjs';

function ctx(overrides = {}) {
  return {
    persona: 'boyfriend',
    persona_name: 'Bạn Trai',
    user_name: 'Thiện Nhân',
    wallet_allowance: 200000,
    vault_locked: 1500000,
    total_balance: 1700000,
    daily_cap: 200000,
    spent_today: 0,
    trust: 70,
    local_time: '2026-12-04T15:00:00+07:00',
    ...overrides,
  };
}

function validated(overrides = {}) {
  const parsed = validateRequestBody({
    text: 'Cho em xin thêm 200k mua thuốc',
    context: ctx(),
    ...overrides,
  });
  assert.equal(parsed.ok, true, parsed.error);
  return parsed.value;
}

function reply(overrides = {}) {
  return {
    text: 'Ừ, anh duyệt cho em 200.000đ mua thuốc nhé.',
    mood: 'happy',
    decision: 'approve',
    requested_amount: 200000,
    approved_amount: 200000,
    isScam: false,
    show_balance: false,
    risk_reasons: [],
    action: 'none',
    ...overrides,
  };
}

/* ---------------------------------------------- 1. an empty vault cannot approve */

test('empty vault: an approve reply is forced to deny with zero money', () => {
  const out = validateModelOutput(reply(), validated({ context: ctx({ vault_locked: 0, total_balance: 200000 }) }));
  assert.equal(out.decision, 'deny');
  assert.equal(out.approved_amount, 0);
  assert.equal(out.text, EMPTY_VAULT_REPLY);
  assert.equal(out.mood, 'warning');
});

test('empty vault: a partial reply is also refused, never a silent small grant', () => {
  const out = validateModelOutput(
    reply({ decision: 'partial', requested_amount: 500000, approved_amount: 50000 }),
    validated({ context: ctx({ vault_locked: 0, total_balance: 200000 }) }),
  );
  assert.equal(out.decision, 'deny');
  assert.equal(out.approved_amount, 0);
});

test('empty vault does not disturb chat, scam or proactive turns', () => {
  const chat = validateModelOutput(
    reply({ decision: 'none', requested_amount: 0, approved_amount: 0, text: 'Anh đây, em kể anh nghe đi.' }),
    validated({ context: ctx({ vault_locked: 0 }) }),
  );
  assert.equal(chat.decision, 'none');
  assert.notEqual(chat.text, EMPTY_VAULT_REPLY);

  const scam = validateModelOutput(
    reply({ isScam: true, decision: 'deny', requested_amount: 0, approved_amount: 0 }),
    validated({ context: ctx({ vault_locked: 0 }) }),
  );
  assert.equal(scam.decision, 'deny');
  assert.equal(scam.isScam, true);
});

test('a non-empty vault still approves normally', () => {
  const out = validateModelOutput(reply(), validated());
  assert.equal(out.decision, 'approve');
  assert.equal(out.approved_amount, 200000);
});

test('grant ceiling is the vault, and never negative or runaway', () => {
  assert.equal(grantCeiling(ctx({ vault_locked: 0 })), 0);
  assert.equal(grantCeiling(ctx({ vault_locked: 250000 })), 250000);
  assert.equal(grantCeiling(ctx({ vault_locked: -9 })), 0);
  assert.equal(grantCeiling(ctx({ vault_locked: 10 ** 12 })), 100000000);
});

/* ------------------------------------------------- 2. trust nudges, never vetoes */

test('trust factor is neutral at 70 and bounded in both directions', () => {
  assert.equal(trustFactor(70), 1);
  assert.ok(trustFactor(100) > 1 && trustFactor(100) <= 1.12);
  assert.ok(trustFactor(0) < 1 && trustFactor(0) >= 0.88);
  // never wild: a 100-trust keeper cannot invent 2x the money
  assert.ok(trustFactor(100) < 1.2);
});

test('applyTrust only ever scales the amount down or up slightly, never past the base', () => {
  assert.equal(applyTrust(200000, 70), 200000);
  assert.ok(applyTrust(200000, 95) >= 200000);
  assert.ok(applyTrust(200000, 95) <= 224000);
  assert.ok(applyTrust(200000, 10) < 200000);
  assert.equal(applyTrust(0, 100), 0);
});

test('approval is never larger than the model approved, even at maximum trust', () => {
  const out = validateModelOutput(
    reply({ requested_amount: 400000, approved_amount: 200000 }),
    validated({ context: ctx({ trust: 100 }) }),
  );
  assert.ok(out.approved_amount <= 200000, `got ${out.approved_amount}`);
});

test('a low-trust keeper still approves an essential need (trust is not a veto)', () => {
  const out = validateModelOutput(
    reply({ requested_amount: 100000, approved_amount: 100000 }),
    validated({ context: ctx({ trust: 5 }) }),
  );
  assert.equal(out.decision, 'approve');
  assert.ok(out.approved_amount > 0, 'essential request must still be grantable');
});

/* ------------------------------------------- 3. the keeper must see real state */

test('prompt carries piggy bank, trust hint and the linked-app list', () => {
  const prompt = buildSystemPrompt(
    validated({
      context: ctx({
        piggy_balance: 250000,
        trust: 92,
        linked_apps: { shopee: true, tiktok: false, sms: true },
      }),
    }),
  );
  assert.match(prompt, /Heo Đất \(tiền lẻ đã gom\): 250000đ/);
  assert.match(prompt, /Điểm tin cậy \(Trust\): 92\/100/);
  assert.match(prompt, /uy tín cao/);
  assert.match(prompt, /shopee, sms/);
  assert.doesNotMatch(prompt, /tiktok, /, 'unlinked app must not be listed as readable');
});

test('unlinked apps are reported as no permission, not as readable data', () => {
  const prompt = buildSystemPrompt(
    validated({ context: ctx({ linked_apps: { shopee: false, tiktok: false, sms: false } }) }),
  );
  assert.match(prompt, /không có app nào — CHƯA được cấp quyền đọc dữ liệu ngoài/);
  assert.match(prompt, /KHÔNG được bịa mã đơn/);
});

test('linked orders reach the prompt with code, COD and paid state', () => {
  const prompt = buildSystemPrompt(
    validated({
      context: ctx({
        linked_apps: { shopee: true },
        orders: [
          { app: 'shopee', code: 'SPXVN048291042', status: 'Đang giao', cod: 189000, paid: false, merchant: 'Tai nghe Baseus' },
        ],
      }),
    }),
  );
  assert.match(prompt, /shopee:SPXVN048291042/);
  assert.match(prompt, /COD 189000đ/);
  assert.match(prompt, /chưa thanh toán/);
});

test('today spending rows are described for the keeper', () => {
  const prompt = buildSystemPrompt(
    validated({
      context: ctx({ today_spending: [{ payee: 'Jollibee', amount: 100000, category: 'food' }] }),
    }),
  );
  assert.match(prompt, /Jollibee/);
  assert.match(prompt, /100000đ/);
});

test('orders from an app the user never linked are dropped before the prompt', () => {
  const parsed = validateRequestBody({
    text: 'kiểm tra đơn giúp mình',
    context: ctx({
      linked_apps: { shopee: false },
      orders: [
        { app: 'shopee', code: 'SPXVN048291042', cod: 189000 },
        { app: 'tiktok', code: 'TTVN99210482', cod: 0, paid: true },
      ],
    }),
  });
  assert.equal(parsed.ok, true);
  // The policy layer drops rows for apps the user never linked, so neither code
  // may reach the model even though the client sent them.
  assert.deepEqual(parsed.value.context.orders, []);
  const prompt = buildSystemPrompt(parsed.value);
  assert.doesNotMatch(prompt, /SPXVN048291042|TTVN99210482/);
  assert.match(prompt, /KHÔNG được bịa mã đơn/);
});

test('unknown apps and junk order rows are discarded, not trusted', () => {
  const parsed = validateRequestBody({
    text: 'xem đơn',
    context: ctx({
      linked_apps: { shopee: true, evil: true },
      orders: [
        { app: 'evil', code: 'HACK1', cod: 999 },
        { app: 'shopee', code: '', cod: 1 },
        { app: 'shopee', code: 'SPXVN1', cod: -5 },
        null,
        'nope',
      ],
    }),
  });
  assert.equal(parsed.ok, true);
  const c = parsed.value.context;
  assert.equal(c.linked_apps.evil, undefined);
  assert.equal(c.orders.length, 1);
  assert.equal(c.orders[0].code, 'SPXVN1');
  assert.equal(c.orders[0].cod, 0);
});
