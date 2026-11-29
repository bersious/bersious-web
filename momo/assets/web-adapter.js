/* VaultMate web adapter — keeps the local backend's /api/* shape, talks to
   the Vercel serverless function /api/momo-vault. This file is loaded only by
   the deployed copy in bersious-web/momo/assets. */
(function () {
  const realFetch = window.fetch.bind(window);

  const paths = new Set([
    '/api/session', '/api/onboard', '/api/personas', '/api/state',
    '/api/chat', '/api/transfer', '/api/answer', '/api/mode', '/api/reset',
    '/api/scenarios', '/api/scenario/activate', '/api/scenario/run',
  ]);

  window.fetch = async function (input, init = {}) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (!paths.has(url)) return realFetch(input, init);

    const method = (init.method || 'GET').toUpperCase();
    const body = init.body ? JSON.parse(init.body) : {};
    const headers = init.headers || {};
    const sid = headers['X-Session-Id'] || '';

    let action = '';
    if (url === '/api/session') action = 'NEW_SESSION';
    else if (url === '/api/onboard') action = 'ONBOARD';
    else if (url === '/api/state') action = 'GET_STATE';
    else if (url === '/api/chat') action = 'CHAT';
    else if (url === '/api/transfer') action = 'TRANSFER';
    else if (url === '/api/answer') action = 'ANSWER';
    else if (url === '/api/mode') action = 'MODE';
    else if (url === '/api/reset') action = 'RESET';

    // special static responses that do not touch redis
    if (url === '/api/personas') {
      return new Response(JSON.stringify({ items: Object.entries({
        wife: ['Vợ','💍'], mom: ['Mẹ','🌷'], husband: ['Chồng','👔'],
        girlfriend: ['Bạn Gái','🎀'], boyfriend: ['Bạn Trai','🧢'],
        secretary: ['Thư ký','📋'], duck: ['Con Vịt','🦆'],
      }).map(([id, [label, emoji]]) => ({ id, label, emoji })) }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url === '/api/scenarios') {
      return new Response(JSON.stringify({ items: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    const payload = url === '/api/state'
      ? undefined
      : JSON.stringify({ action, payload: url === '/api/onboard' ? body : undefined,
          text: body.text, amount: body.amount, payee: body.payee,
          category: body.category, on: body.on, scenario: body.scenario });

    const r = await realFetch('/api/momo-vault', {
      method: url === '/api/state' ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Session-Id': sid },
      body: payload,
    });
    const j = await r.json();

    // unwrap {ok, state, derived} -> app shape
    if (j.ok && j.state) {
      const s = j.state;
      s.vault_locked = j.derived.vault_locked;
      s.days_left = j.derived.days_left;
      s.categories = j.derived.categories;
      s.persona_meta = j.derived.persona_meta ? { ...j.derived.persona_meta, id: s.persona } : null;
      if (!s.guard) s.guard = { prompt_tokens: 0, completion_tokens: 0, blocked: 0, tier1_ms: 0, tier2_ms: 0, recent: [] };
      const out = { ...s };
      if (j.decision) out.decision = j.decision;
      if (j.category) out.category = j.category;
      if (j.reply) out.reply = j.reply;
      return new Response(JSON.stringify(out), { status: r.status, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify(j), { status: r.status, headers: { 'Content-Type': 'application/json' } });
  };
})();