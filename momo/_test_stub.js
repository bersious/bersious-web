/* _test_stub.js — local visual-verification stub (no backend).
   Provides a deterministic mock session + intercepts /api/* calls so the
   static demo renders every screen. Safe to delete; not used in production. */
(function () {
  const CATS = [
    { id: "food", name: "Ăn uống", color: "#F59E0B", icon: "🍜" },
    { id: "shopping", name: "Mua sắm", color: "#D82D8B", icon: "🛍" },
    { id: "fun", name: "Giải trí", color: "#7C3AED", icon: "🎬" },
    { id: "home", name: "Nhà cửa", color: "#10B981", icon: "🏠" },
  ];
  function mkState() {
    return {
      session_id: "testsession01",
      mode_on: true,
      persona: "girlfriend",
      persona_name: "Ngọc",
      user: { name: "Thiện Nhân", age: 20, phone: "0900000000" },
      wallet_allowance: 200000,
      daily_cap: 200000,
      month_fund: 1700000,
      vault_locked: 1500000,
      total_balance: 1700000,
      spent_today: 0,
      cat_spend: {},
      categories: CATS,
      chat: [
        { from: "ai", text: "Chào anh, em giữ két cho anh nhé!" },
      ],
      history: [
        { id: "TX90210001", status: "ok", kind: "Quán cơm Bình Minh", amount: 35000, ts: new Date().toISOString(), category: "food" },
      ],
    };
  }
  let STATE = mkState();
  const origFetch = window.fetch.bind(window);
  window.fetch = function (url, opts) {
    const u = String(url);
    if (u.indexOf("/api/") === -1) return origFetch(url, opts);
    let payload = {};
    try { payload = JSON.parse((opts && opts.body) || "{}"); } catch (e) {}
    let data = {};
    if (u.indexOf("/api/session") !== -1) data = STATE;
    else if (u.indexOf("/api/onboard") !== -1) {
      STATE = Object.assign(mkState(), payload, {
        user: { name: payload.name || "Thiện Nhân", age: payload.age || 20, phone: payload.phone || "0900000000" },
        persona_name: payload.persona_name || "Ngọc",
        daily_cap: payload.daily_cap || 200000,
        wallet_allowance: payload.daily_cap || 200000,
        month_fund: payload.month_fund || 1700000,
      });
      data = STATE;
    } else if (u.indexOf("/api/personas") !== -1) {
      data = { items: [
        { id: "girlfriend", label: "Bạn gái" }, { id: "wife", label: "Vợ" },
        { id: "mom", label: "Mẹ" }, { id: "husband", label: "Chồng" },
        { id: "boyfriend", label: "Bạn trai" }, { id: "secretary", label: "Thư ký" },
        { id: "duck", label: "Vịt" },
      ] };
    } else if (u.indexOf("/api/transfer") !== -1) {
      const amt = payload.amount || 0;
      STATE.wallet_allowance = Math.max(0, STATE.wallet_allowance - amt);
      STATE.spent_today += amt;
      const id = "TX" + Date.now();
      STATE.history.unshift({ id, status: "ok", kind: payload.payee || "Chuyển tiền", amount: amt, ts: new Date().toISOString(), category: payload.category });
      data = { state: STATE, last: STATE.history[0] };
    } else if (u.indexOf("/api/answer") !== -1) {
      data = { state: STATE };
    } else {
      data = { state: STATE };
    }
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(data), text: () => Promise.resolve(JSON.stringify(data)) });
  };
})();