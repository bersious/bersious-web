/* _test_stub.js — local visual-verification stub (no backend, no Redis).
   Intercepts /api/* and serves a deterministic in-memory VaultMate session so
   every screen renders from `python -m http.server`. Safe to delete. */
(function () {
  const CATS = [
    { id: "food", name: "Ăn uống", color: "#FF7A45", icon: "🍜" },
    { id: "fun", name: "Giải trí", color: "#FF5C8A", icon: "🎬" },
    { id: "shopping", name: "Mua sắm", color: "#9B5DE5", icon: "🛍️" },
    { id: "grocery", name: "Chợ - Siêu thị", color: "#00BBF9", icon: "🛒" },
    { id: "move", name: "Di chuyển", color: "#00C49A", icon: "🛵" },
  ];
  const GREET = {
    girlfriend: "Anh ơi, em giữ két cho anh từ hôm nay nha. Hôm nay anh tiêu trong 200k thôi nhé!",
    wife: "Chào anh. Tiền tiêu trong ngày anh cứ nhắn em một tiếng nhé.",
    mom: "Ơn giời con nhắn mẹ. Tiền mẹ giữ cho, tiêu gì báo mẹ nhé con.",
    husband: "Chào em. Két anh giữ, em tiêu trong hạn mức thôi nhé.",
    boyfriend: "Ok anh. Két anh em giữ, ngày 200k, hết thì nhắn em.",
    secretary: "Chào anh. Tôi phụ trách hạn mức, anh cần duyệt khoản nào tôi kiểm tra rồi phản hồi.",
    duck: "Cạp cạp! Tớ là Vịt giữ két. Hôm nay 200k thôi nha!",
  };
  const now = () => new Date().toISOString();

  function mkState() {
    return {
      session_id: "testsession01", created_at: now(),
      user: { name: "Thiện Nhân", age: 20, gender: "male", phone: "0900000000" },
      persona: "girlfriend", persona_name: "Ngọc",
      categories: CATS.map((c) => c.id),
      total_balance: 1700000, wallet_allowance: 200000, daily_cap: 200000, month_fund: 1700000,
      spent_today: 0, spent_month: 0, day: new Date().toISOString().slice(0, 10),
      entities: {}, cat_spend: {}, mode_on: true, unlocked_until: null,
      chat: [{ from: "ai", kind: "text", text: GREET.girlfriend, ts: now() }],
      history: [],
    };
  }
  let S = mkState();

  const derived = () => ({
    vault_locked: S.total_balance - S.wallet_allowance,
    days_left: 17,
    invariant_ok: S.wallet_allowance + (S.total_balance - S.wallet_allowance) === S.total_balance,
    categories: CATS,
    persona_meta: null,
    yellow: "#FFD166",
  });
  // app.js consumes the state object directly (S = await api(...)), so derived
  // fields must be merged in — exactly what api/momo-session.ts does.
  const out = (extra) => Object.assign({}, S, derived(), extra || {});

  function seed(s) {
    s.chat.push({ from: "user", kind: "text", text: "Cho anh xin thêm hạn mức nhé", ts: now() });
    s.chat.push({ from: "system", kind: "system_card", status: "auto_approved", amount: 120000, payee: "Shop Uy Tín", text: "Trong hạn mức, đã tự động duyệt.", ts: now() });
    s.chat.push({ from: "system", kind: "hold", amount: 450000, payee: "Cong ty TNHH Vang Chanh", ts: now() });
    s.chat.push({ from: "system", kind: "scam_block", amount: 450000, payee: "Cong ty TNHH Vang Chanh", reasons: ["Số tài khoản có báo cáo lừa đảo", "Lần đầu chuyển cho người nhận này"], ts: now() });
    s.cat_spend = { food: 185000, shopping: 420000, move: 58000 };
    s.spent_today = 35000; s.spent_month = 663000;
    s.wallet_allowance = Math.max(s.daily_cap - s.spent_today, 0);
    s.history = [
      { id: "a1b2c3d4e5", ts: now(), payee: "Quán cơm Bình Minh", amount: 35000, category: "food", status: "auto_approved", note: null, risk_score: 0, reasons: [] },
      { id: "f6g7h8i9j0", ts: new Date(Date.now() - 864e5).toISOString(), payee: "Shop Uy Tín", amount: 120000, category: "shopping", status: "persona_approved", note: "Xin phép", risk_score: 10, reasons: [] },
      { id: "k1l2m3n4o5", ts: new Date(Date.now() - 1728e5).toISOString(), payee: "Cong ty TNHH Vang Chanh", amount: 450000, category: null, status: "blocked_scam", note: null, risk_score: 92, reasons: ["Số tài khoản có báo cáo lừa đảo"] },
    ];
    return s;
  }
  window.__STUB_SEED = () => { S = seed(S); return out(); };

  const routes = {
    "/api/session": () => out(),
    "/api/personas": () => ({
      items: [["wife", "Vợ"], ["mom", "Mẹ"], ["husband", "Chồng"], ["girlfriend", "Bạn Gái"],
        ["boyfriend", "Bạn Trai"], ["secretary", "Thư ký"], ["duck", "Con Vịt"]]
        .map(([id, label]) => ({ id, label })),
    }),
    "/api/onboard": (b) => {
      S = mkState();
      S.user = { name: b.name || S.user.name, age: b.age || 20, gender: "male", phone: b.phone || "" };
      S.persona = b.persona || "girlfriend";
      S.persona_name = b.persona_name || "Ngọc";
      S.daily_cap = Number(b.daily_cap) || 200000;
      S.month_fund = Number(b.month_fund) || 1700000;
      S.total_balance = S.month_fund;
      S.wallet_allowance = Math.min(S.daily_cap, S.month_fund);
      S.chat = [{ from: "ai", kind: "text", text: GREET[S.persona] || GREET.girlfriend, ts: now() }];
      return out();
    },
    "/api/mode": (b) => { S.mode_on = !!b.on; return out(); },
    "/api/chat": (b) => {
      const text = String(b.text || "");
      S.chat.push({ from: "user", kind: "text", text, ts: now() });
      if (/lừa|vang chanh/i.test(text)) {
        S.chat.push({ from: "system", kind: "scam_block", amount: 450000, payee: "Cong ty TNHH Vang Chanh", reasons: ["Số tài khoản có báo cáo lừa đảo"], ts: now() });
      } else if (/thêm|500|hạn mức/i.test(text)) {
        S.chat.push({ from: "system", kind: "hold", amount: 500000, payee: "Chuyển tay", ts: now() });
      } else {
        S.chat.push({ from: "ai", kind: "text", text: "Dạ vâng anh, em ghi nhận rồi nhé.", ts: now() });
      }
      return { state: out(), reply: { reply_text: "ok", action: "APPROVE" }, decision: "APPROVE" };
    },
    "/api/transfer": (b) => {
      const amount = Number(b.amount) || 0;
      if (amount > S.wallet_allowance) {
        S.chat.push({ from: "system", kind: "hold", amount, payee: b.payee, ts: now() });
        return { state: out(), decision: "HOLD" };
      }
      S.total_balance -= amount;
      S.spent_today += amount; S.spent_month += amount;
      S.wallet_allowance = Math.max(S.daily_cap - S.spent_today, 0);
      if (b.category && CATS.some((c) => c.id === b.category)) S.cat_spend[b.category] = (S.cat_spend[b.category] || 0) + amount;
      S.history.unshift({ id: Math.random().toString(36).slice(2, 10), ts: now(), payee: b.payee || "Chuyển tay", amount, category: b.category || null, status: "auto_approved", note: null, risk_score: 0, reasons: [] });
      return { state: out(), decision: "APPROVE", category: b.category || null };
    },
    "/api/answer": () => ({ state: out() }),
  };

  const origFetch = window.fetch.bind(window);
  window.fetch = async function (url, opts) {
    const path = String(url).split("?")[0];
    if (!routes[path]) return origFetch(url, opts);
    let payload = {};
    try { payload = JSON.parse((opts && opts.body) || "{}"); } catch (e) { /* GET */ }
    await new Promise((r) => setTimeout(r, 40));
    let data;
    try { data = routes[path](payload); } catch (e) { data = { error: String(e) }; }
    return { ok: true, status: 200, json: async () => data, text: async () => JSON.stringify(data) };
  };
})();