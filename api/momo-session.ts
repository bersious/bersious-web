import type { VercelRequest, VercelResponse } from '@vercel/node';

/* Adapter: routes /api/session, /api/personas, /api/onboard, /api/mode,
   /api/chat, /api/transfer, /api/answer onto the single Core Ledger in
   momo-vault.ts. Keeps app.js unchanged. */

const BASE = '/api/momo-vault';

async function call(req: VercelRequest, body: any, sid: string) {
  const proto = (req.headers['x-forwarded-proto'] as string) || 'https';
  const host = (req.headers.host as string) || 'bersious.io.vn';
  const r = await fetch(`${proto}://${host}${BASE}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Session-Id': sid || '',
    },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  let json: any = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = { raw: text }; }
  return { status: r.status, json };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Id');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const path = (req.query.path ? String(req.query.path) : '').replace(/^\//, '');
  const sid = String(req.headers['x-session-id'] || (req.body && req.body.session_id) || '');

  try {
    // ---- GET /api/session?session_id=... -> restore
    if (req.method === 'GET' && path === 'session') {
      const q = String((req.query as any).session_id || '');
      const proto = (req.headers['x-forwarded-proto'] as string) || 'https';
      const host = (req.headers.host as string) || 'bersious.io.vn';
      const r = await fetch(`${proto}://${host}${BASE}`, { headers: { 'X-Session-Id': q } });
      const t = await r.text();
      let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { j = { raw: t }; }
      if (!r.ok || !j || !j.state) {
        // no session yet -> return a blank shell so UI can render onboarding
        return res.status(200).json({
          session_id: q || '',
          created_at: new Date().toISOString(),
          user: { name: '', age: 20, gender: 'male', phone: '' },
          persona: null, persona_name: null,
          categories: ['food', 'fun', 'shopping', 'grocery', 'move'],
          total_balance: 0, wallet_allowance: 0, daily_cap: 200000, month_fund: 1700000,
          spent_today: 0, spent_month: 0, day: new Date().toISOString().slice(0, 10),
          entities: {}, cat_spend: {}, mode_on: true, unlocked_until: null,
          chat: [], history: [], _fresh: true,
        });
      }
      return res.status(200).json({ ...j.state, ...j.derived });
    }

    // ---- GET /api/personas
    if (req.method === 'GET' && path === 'personas') {
      const r = await call(req, { action: 'NEW_SESSION' }, '');
      return res.status(200).json({ items: PERSONA_LIST });
    }

    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });

    const b = req.body || {};
    const route = path || String((req.url || '').split('?')[0]).replace('/api/', '');

    // ---- POST /api/onboard
    if (route === 'onboard') {
      const r = await call(req, { action: 'ONBOARD', payload: b }, '');
      if (!r.json || !r.json.state) return res.status(r.status).json(r.json);
      return res.status(200).json({ ...r.json.state, ...r.json.derived });
    }

    // ---- POST /api/mode
    if (route === 'mode') {
      const r = await call(req, { action: 'MODE', on: b.on }, sid);
      return res.status(200).json({ ...r.json.state, ...r.json.derived });
    }

    // ---- POST /api/chat
    if (route === 'chat') {
      const r = await call(req, { action: 'CHAT', text: b.text }, sid);
      return res.status(200).json({ state: r.json.state, reply: r.json.reply, decision: r.json.decision });
    }

    // ---- POST /api/transfer
    if (route === 'transfer') {
      const r = await call(req, { action: 'TRANSFER', text: `Chuyển ${b.amount} cho ${b.payee}`, amount: b.amount, payee: b.payee, category: b.category }, sid);
      return res.status(200).json({ state: r.json.state, decision: r.json.decision, reply: r.json.reply });
    }

    // ---- POST /api/answer (category pick after receipt)
    if (route === 'answer') {
      const r = await call(req, { action: 'TRANSFER', text: `Chuyển cho ${b.payee}`, amount: 0, payee: b.payee, category: b.category }, sid);
      return res.status(200).json({ state: r.json.state });
    }

    return res.status(404).json({ ok: false, error: `unknown route ${route}` });
  } catch (e: any) {
    return res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
}

const PERSONA_LIST = [
  { id: 'wife', label: 'Vợ' },
  { id: 'mom', label: 'Mẹ' },
  { id: 'husband', label: 'Chồng' },
  { id: 'girlfriend', label: 'Bạn Gái' },
  { id: 'boyfriend', label: 'Bạn Trai' },
  { id: 'secretary', label: 'Thư ký' },
  { id: 'duck', label: 'Con Vịt' },
];