/* LOCAL QA STUB — not for production (untracked, add to .gitignore locally).
   Serves the MoMo API endpoints from memory so python -m http.server can be
   exercised end-to-end. Live site uses the real /api/* server routes. */
(function () {
  "use strict";
  const DB = {
    session: null,
    personas: { items: [
      { id: "girlfriend", label: "Bạn Gái" },
      { id: "wife", label: "Vợ" },
      { id: "mom", label: "Mẹ" },
      { id: "secretary", label: "Thư ký" },
    ] },
    state: {
      session_id: "qa-session",
      persona: "girlfriend",
      name: "Thiện Nhân",
      daily_cap: 200000,
      spent_today: 0,
      wallet_allowance: 200000,
      month_fund: 1700000,
      day: "2026-11-29",
      mode_on: true,
      categories: [
        { id: "food", name: "Ẩm thực", color: "#FF7A45", icon: "utensils" },
        { id: "fun", name: "Giải trí", color: "#9B5DE5", icon: "film" },
        { id: "shopping", name: "Mua sắm", color: "#F26D9B", icon: "shopping-bag" },
        { id: "move", name: "Đi lại", color: "#4F7CAC", icon: "car" },
        { id: "grocery", name: "Đồ dùng", color: "#4F9D8C", icon: "shopping-bag" },
      ],
      history: [],
    },
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const routes = {
    "/api/personas": () => clone(DB.personas),
    "/api/session": () => clone(DB.state),
    "/api/state": () => clone(DB.state),
  };
  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = typeof input === "string" ? input : input.url;
    const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
    if (routes[path]) {
      const body = init && init.body ? JSON.parse(init.body) : null;
      const method = (init && init.method) || "GET";
      if (method === "POST" && body && path !== "/api/personas") {
        // crude merge for state-mutating demo calls
        Object.assign(DB.state, body);
        if (body.spent_today !== undefined || body.daily_cap !== undefined) {
          DB.state.spent_today = Number(body.spent_today) || 0;
        }
      }
      return new Response(JSON.stringify(routes[path]()), {
        status: 200, headers: { "Content-Type": "application/json" },
      });
    }
    if (path.startsWith("/api/")) {
      return new Response(JSON.stringify({ items: [], history: [], categories: [] }), {
        status: 200, headers: { "Content-Type": "application/json" },
      });
    }
    return origFetch(input, init);
  };
  window.__qaDB = DB;
  window.__qaReset = () => {
    DB.state.spent_today = 0; DB.state.history = []; DB.state.persona = "girlfriend";
  };
})();