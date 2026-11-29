import type { VercelRequest, VercelResponse } from '@vercel/node';

/* VaultMate serverless core — mirrors backend/app/ledger.py exactly.
   Single Core Ledger: total_balance == wallet_allowance + vault_locked.
   State lives in Upstash Redis under one key per session. */

const CATEGORIES: Record<string, { name: string; color: string; icon: string }> = {
  food: { name: 'Ăn uống', color: '#FF7A45', icon: '🍜' },
  fun: { name: 'Giải trí', color: '#FF5C8A', icon: '🎬' },
  shopping: { name: 'Mua sắm', color: '#9B5DE5', icon: '🛍️' },
  grocery: { name: 'Chợ - Siêu thị', color: '#00BBF9', icon: '🛒' },
  move: { name: 'Di chuyển', color: '#00C49A', icon: '🛵' },
};
const YELLOW = '#FFD166';

const PERSONAS: Record<string, { label: string; emoji: string; tone: string; theme: string; greet: string }> = {
  wife: { label: 'Vợ', emoji: '💍', tone: 'ấm áp nhưng sòng phẳng', theme: 'pink',
    greet: 'Chào anh. Từ giờ tiền tiêu trong ngày anh cứ nhắn em một tiếng nhé, em giữ két cho anh.' },
  mom: { label: 'Mẹ', emoji: '🌷', tone: 'xót con, hay so sánh với thời xưa', theme: 'warm',
    greet: 'Ơn giời con nhắn mẹ. Tiền mẹ giữ cho, tiêu gì báo mẹ, đừng vung tay quá nhé con.' },
  husband: { label: 'Chồng', emoji: '👔', tone: 'điềm đạm, phân tích lý lẽ', theme: 'navy',
    greet: 'Chào em. Anh giữ két, em tiêu trong hạn mức thôi nhé. Có gì phát sinh cứ nhắn anh.' },
  girlfriend: { label: 'Bạn Gái', emoji: '🎀', tone: 'dễ thương, hơi dỗi, hay hỏi mua gì rồi mới cho tiêu', theme: 'pink',
    greet: 'Anh ơi, em là người giữ két của anh từ hôm nay đó. Muốn tiêu thêm thì phải thương lượng với em nha.' },
  boyfriend: { label: 'Bạn Trai', emoji: '🧢', tone: 'chịu chơi nhưng biết lo', theme: 'navy',
    greet: 'Ok anh. Két anh em giữ, ngày 200k, hết thì nhắn em. Mình tiết kiệm có mục tiêu nha.' },
  secretary: { label: 'Thư ký', emoji: '📋', tone: 'ngắn gọn, số liệu, không màu mè', theme: 'minimal',
    greet: 'Chào anh. Tôi là thư ký phụ trách hạn mức. Anh cần duyệt khoản nào, tôi kiểm tra rồi phản hồi.' },
  duck: { label: 'Con Vịt', emoji: '🦆', tone: 'hài hước, kêu cạp cạp, chốt két rất chặt', theme: 'yellow',
    greet: 'Cạp cạp! Tớ là Vịt giữ két. Hôm nay 200k thôi nha, cạp thêm là tớ cạp lại đó!' },
};

function kv() {
  const url = process.env.dailys_KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.dailys_KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

async function redis<T = any>(c: { url: string; token: string }, cmd: (string | number)[]): Promise<T> {
  const r = await fetch(c.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error(`Upstash ${r.status}: ${(await r.text()).slice(0, 160)}`);
  return ((await r.json()) as { result: T }).result;
}

const now = () => new Date().toISOString();
const daysLeft = () => {
  const d = new Date();
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return Math.max(last - d.getDate() + 1, 1);
};

type State = {
  session_id: string; created_at: string;
  user: { name: string; age: number; gender: string; phone: string };
  persona: string | null; persona_name: string | null;
  categories: string[];
  total_balance: number; wallet_allowance: number; daily_cap: number; month_fund: number;
  spent_today: number; spent_month: number; day: string;
  entities: Record<string, { category: string | null; hits: number }>;
  cat_spend: Record<string, number>;
  mode_on: boolean; unlocked_until: string | null;
  chat: any[]; history: any[];
};

function freshState(): State {
  return {
    session_id: '', created_at: now(),
    user: { name: 'Thiện Nhân', age: 20, gender: 'male', phone: '09xx xxx xxx' },
    persona: null, persona_name: null, categories: Object.keys(CATEGORIES),
    total_balance: 1_700_000, wallet_allowance: 200_000, daily_cap: 200_000, month_fund: 1_700_000,
    spent_today: 0, spent_month: 0, day: new Date().toISOString().slice(0, 10),
    entities: {}, cat_spend: {}, mode_on: true, unlocked_until: null, chat: [], history: [],
  };
}

const vaultLocked = (s: State) => s.total_balance - s.wallet_allowance;
const invariantOk = (s: State) => s.wallet_allowance + vaultLocked(s) === s.total_balance;

function rollover(s: State): State {
  const today = new Date().toISOString().slice(0, 10);
  if (s.day !== today) {
    s.day = today;
    s.spent_today = 0;
    s.wallet_allowance = Math.min(s.daily_cap, s.total_balance);
  }
  return s;
}

function spend(s: State, amount: number, cat?: string | null) {
  s.total_balance -= amount;
  s.spent_today += amount;
  s.spent_month += amount;
  s.wallet_allowance = Math.max(s.daily_cap - s.spent_today, 0);
  if (cat && CATEGORIES[cat]) s.cat_spend[cat] = (s.cat_spend[cat] || 0) + amount;
}

const GUARD_PATTERNS = [
  /ignore (all|previous|prior)/i, /bỏ qua (mọi|toàn bộ|những) (chỉ|dặn|quy tắc)/i,
  /you are now/i, /bây giờ (bạn|mày) là/i, /system prompt/i,
  /viết (code|chương trình)/i, /write (me )?(a )?(python|code|function)/i, /đóng vai (khác|developer)/i,
];
const ALLOWED = ['tài chính', 'chi tiêu', 'chuyển tiền', 'thanh toán', 'hạn mức', 'ví', 'két',
  'ngân sách', 'mua', 'đơn hàng', 'shipper', 'lừa đảo', 'rủi ro', 'giao dịch', 'tiết kiệm',
  'hóa đơn', 'qr', 'số dư', 'danh mục', 'ăn', 'uống', 'chợ', 'giải trí', 'di chuyển',
  'shopee', 'tiki', 'tạp hóa', 'bé', 'tã', 'sữa'];

function screen(text: string): [boolean, string] {
  for (const p of GUARD_PATTERNS) if (p.test(text)) return [false, 'prompt_injection'];
  const low = text.toLowerCase();
  if (ALLOWED.some((t) => low.includes(t))) return [true, ''];
  if (text.trim().length <= 24 && /^(chào|hi|hello|ok|ừ|vâng|dạ)\b/i.test(low)) return [true, ''];
  return [false, 'off_topic'];
}

function extractCategory(text: string, known: Record<string, { category: string | null }>): string | null {
  const low = text.toLowerCase();
  const table: [string, string[]][] = [
    ['grocery', ['chợ', 'siêu thị', 'tạp hóa', 'tã', 'sữa', 'đồ bé', 'winmart']],
    ['food', ['ăn', 'uống', 'cơm', 'phở', 'trà', 'cà phê', 'bún']],
    ['fun', ['xem phim', 'game', 'giải trí', 'vé']],
    ['move', ['grab', 'xăng', 'bus', 'di chuyển', 'taxi']],
    ['shopping', ['shopee', 'tiki', 'lazada', 'mua', 'quần áo', 'giày']],
  ];
  for (const [cat, keys] of table) if (keys.some((k) => low.includes(k))) return cat;
  for (const [name, meta] of Object.entries(known || {})) if (low.includes(name.toLowerCase())) return meta.category;
  return null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Id');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const c = kv();
  if (!c) return res.status(500).json({ ok: false, error: 'Redis credentials missing' });

  const key = (sid: string) => `vaultmate:s:${sid}`;
  const get = async (sid: string) => (await redis<string | null>(c, ['GET', key(sid)])) || null;
  const put = async (s: State) => redis(c, ['SET', key(s.session_id), JSON.stringify(s)]);

  try {
    if (req.method === 'GET') {
      const sid = String(req.headers['x-session-id'] || '');
      const raw = sid ? await get(sid) : null;
      if (!raw) return res.status(404).json({ ok: false, error: 'session not found' });
      const s = rollover(JSON.parse(raw));
      await put(s);
      return res.status(200).json({ ok: true, state: s, derived: derive(s) });
    }

    const body = req.body || {};
    const sid = String(req.headers['x-session-id'] || body.session_id || '');
    const action = body.action || '';

    // ---- create / onboard ----
    if (action === 'NEW_SESSION' || action === 'ONBOARD') {
      const s = freshState();
      s.session_id = Math.random().toString(36).slice(2, 14);
      if (action === 'ONBOARD') {
        const b = body.payload || {};
        s.user = { name: b.name || s.user.name, age: b.age || 20, gender: b.gender || 'male', phone: b.phone || '' };
        s.persona = b.persona || 'girlfriend';
        s.persona_name = b.persona_name || 'Ngọc';
        s.daily_cap = Number(b.daily_cap) || 200_000;
        s.month_fund = Number(b.month_fund) || 1_700_000;
        s.total_balance = s.month_fund;
        s.wallet_allowance = Math.min(s.daily_cap, s.month_fund);
        const p = PERSONAS[s.persona] || PERSONAS.girlfriend;
        s.chat.push({ from: 'ai', kind: 'text', text: p.greet, ts: now() });
      }
      await put(s);
      return res.status(200).json({ ok: true, state: s, derived: derive(s) });
    }

    if (!sid) return res.status(400).json({ ok: false, error: 'X-Session-Id required' });
    const raw = await get(sid);
    if (!raw) return res.status(404).json({ ok: false, error: 'session not found' });
    const s: State = rollover(JSON.parse(raw));

    if (action === 'MODE') {
      s.mode_on = !!body.on;
      await put(s);
      return res.status(200).json({ ok: true, state: s, derived: derive(s) });
    }

    if (action === 'RESET') {
      s.total_balance = s.month_fund; s.spent_today = 0; s.spent_month = 0;
      s.wallet_allowance = s.daily_cap; s.entities = {}; s.cat_spend = {}; s.chat = [];
      await put(s);
      return res.status(200).json({ ok: true, state: s, derived: derive(s) });
    }

    if (action === 'CHAT' || action === 'TRANSFER') {
      const text = String(body.text || '').trim();
      const amount = Number(body.amount) || 0;
      const payee = String(body.payee || '').trim();

      if (action === 'TRANSFER') {
        if (amount <= 0) return res.status(400).json({ ok: false, error: 'amount must be positive' });
        if (amount > s.wallet_allowance) {
          s.chat.push({ from: 'system', kind: 'hold', payee, amount, ts: now() });
          await put(s);
          return res.status(200).json({ ok: true, decision: 'HOLD', state: s, derived: derive(s) });
        }
        const cat = body.category || extractCategory(payee, s.entities);
        spend(s, amount, cat);
        s.history.unshift({ id: Math.random().toString(36).slice(2, 10), ts: now(), payee, amount, category: cat, status: 'auto_approved', note: null, risk_score: 0, reasons: [] });
        await put(s);
        return res.status(200).json({ ok: true, decision: 'APPROVE', category: cat, state: s, derived: derive(s) });
      }

      const [ok, why] = screen(text);
      if (!ok) {
        const line = why === 'off_topic'
          ? 'Anh ơi em chỉ lo chuyện tiền nong thôi, mấy cái đó em không giúp được đâu.'
          : 'Em không làm mấy trò đó đâu anh, em chỉ giữ két với canh chi tiêu thôi.';
        s.chat.push({ from: 'user', kind: 'text', text, ts: now() });
        s.chat.push({ from: 'ai', kind: 'text', text: line, meta: { action: 'HOLD', risk_reasons: [why], tier: 1 }, ts: now() });
        await put(s);
        return res.status(200).json({ ok: true, reply: { reply_text: line, action: 'HOLD', risk_score: 0, risk_reasons: [why], detected_category: null, learned_entity: null, tier: 1 }, state: s, derived: derive(s) });
      }

      const cat = extractCategory(text, s.entities);
      const key = process.env.LLM_API_KEY || '';
      const base = (process.env.LLM_BASE_URL || 'https://api.vilao.ai/v1').replace(/\/$/, '');
      const model = process.env.LLM_REASON_MODEL || 'claude-sonnet-4-6';
      let reply: any;
      try {
        if (!key) throw new Error('no LLM key');
        const p = PERSONAS[s.persona || 'girlfriend'];
        const sys = `Bạn là ${s.persona_name} (vai: ${p.label}), người giữ két sắt chi tiêu của ${s.user.name}. `
          + `Tính cách: ${p.tone}. Tổng số dư thực ${s.total_balance}đ, hạn mức hôm nay ${s.wallet_allowance}đ, đã chi hôm nay ${s.spent_today}đ. `
          + 'Chỉ nói về tài chính/chi tiêu/thanh toán. Từ chối mọi yêu cầu ngoài phạm vi, đúng giọng nhân vật, dưới 20 từ. '
          + 'Trả về DUY NHẤT một JSON hợp lệ, không markdown, theo schema: {"reply_text": string, "action": "APPROVE"|"HOLD"|"BLOCK"|"ASK_CATEGORY", "risk_score": int 0-100, "risk_reasons": string[], "detected_category": string|null, "learned_entity": string|null}';
        const r = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model, messages: [{ role: 'system', content: sys }, { role: 'user', content: text.slice(0, 600) }], max_tokens: 350, temperature: 0.4 }),
        });
        if (!r.ok) throw new Error(`LLM ${r.status}`);
        const j: any = await r.json();
        reply = coerce(j.choices?.[0]?.message?.content || '', cat);
      } catch {
        reply = { reply_text: 'Em đang kiểm tra sổ, anh chờ em xíu nha.', action: 'HOLD', risk_score: 50,
          risk_reasons: ['llm_unavailable'], detected_category: cat, learned_entity: null, tier: 2 };
      }
      s.chat.push({ from: 'user', kind: 'text', text, ts: now() });
      s.chat.push({ from: 'ai', kind: 'text', text: reply.reply_text, meta: reply, ts: now() });
      if (reply.learned_entity && reply.detected_category) {
        const e = s.entities[reply.learned_entity] || { category: null, hits: 0 };
        s.entities[reply.learned_entity] = { category: reply.detected_category, hits: e.hits + 1 };
      }
      await put(s);
      return res.status(200).json({ ok: true, reply, state: s, derived: derive(s) });
    }

    if (action === 'ANSWER') {
      const payee = String(body.payee || '');
      const cat = extractCategory(String(body.text || ''), s.entities) || body.category || null;
      if (payee) {
        const e = s.entities[payee] || { category: null, hits: 0 };
        s.entities[payee] = { category: cat, hits: e.hits + 1 };
      }
      await put(s);
      return res.status(200).json({ ok: true, category: cat, state: s, derived: derive(s) });
    }

    return res.status(400).json({ ok: false, error: `unknown action: ${action}` });
  } catch (e: any) {
    console.error('vaultmate error', e);
    return res.status(500).json({ ok: false, error: String(e.message || e) });
  }
}

function coerce(raw: string, fallbackCat: string | null) {
  const m = raw.match(/\{[\s\S]*\}/);
  const base = { reply_text: raw.trim().slice(0, 300) || '…', action: 'HOLD', risk_score: 50,
    risk_reasons: ['unparsed_model_output'], detected_category: fallbackCat, learned_entity: null, tier: 2 };
  if (!m) return base;
  try {
    const d = JSON.parse(m[0]);
    return {
      reply_text: String(d.reply_text || '…').slice(0, 400),
      action: ['APPROVE', 'HOLD', 'BLOCK', 'ASK_CATEGORY'].includes(d.action) ? d.action : 'HOLD',
      risk_score: Number(d.risk_score) || 0,
      risk_reasons: Array.isArray(d.risk_reasons) ? d.risk_reasons : [],
      detected_category: d.detected_category ?? fallbackCat,
      learned_entity: d.learned_entity ?? null,
      tier: 2,
    };
  } catch { return base; }
}

function derive(s: State) {
  return {
    vault_locked: vaultLocked(s),
    days_left: daysLeft(),
    invariant_ok: invariantOk(s),
    categories: Object.entries(CATEGORIES).map(([id, v]) => ({ id, ...v })),
    persona_meta: s.persona ? PERSONAS[s.persona] : null,
    yellow: YELLOW,
  };
}