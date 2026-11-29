/* VaultMate controller — single phone, no split screen.
   Talks to FastAPI and renders the wallet + Messenger-style chat. */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const API = "";
const ASSET_BASE = new URL('.', document.currentScript.src).href;
let S = null;
let persona = null;
let chatOpen = false;
let teaserTimer = null;

const fmt = (n) => (n || 0).toLocaleString("vi-VN") + "đ";

// persona -> emoji avatar (no image files, nothing can break)
const P_EMOJI = {
  wife: "💍", mom: "🌷", husband: "👔", girlfriend: "🎀",
  boyfriend: "🧢", secretary: "📋", duck: "🦆",
};
// feature tiles: CSS gradient + glyph, never <img>
const TILES = {
  nap:    { bg: "linear-gradient(140deg,#FF8FC0,#D82D8B)", g: "＋" },
  rut:    { bg: "linear-gradient(140deg,#7FB2FF,#2563EB)", g: "－" },
  chuyen: { bg: "linear-gradient(140deg,#FFB27A,#F97316)", g: "⇄" },
  data:   { bg: "linear-gradient(140deg,#5EEAD4,#0D9488)", g: "📶" },
  save:   { bg: "linear-gradient(140deg,#FDE68A,#EAB308)", g: "🐷" },
  sp:     { bg: "linear-gradient(140deg,#C4B5FD,#7C3AED)", g: "◔" },
  off:    { bg: "linear-gradient(140deg,#FCA5A5,#EF4444)", g: "⏻" },
};

async function api(path, body, method = "POST") {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", "X-Session-Id": S ? S.session_id : "" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${path} -> ${res.status} ${await res.text()}`);
  return res.json();
}

function show(id) {
  $$(".screen").forEach((s) => s.classList.add("hide"));
  $("#" + id).classList.remove("hide");
}

/* ---------------- onboarding ---------------- */
$("#ob-go").onclick = () => { show("s-persona"); renderPersonas(); };
$("#ob-demo").onclick = () => start({
  name: "Thiện Nhân", age: 20, gender: "male", phone: "0900 000 000",
  persona: "girlfriend", persona_name: "Ngọc", daily_cap: 200000, month_fund: 1700000,
});

function renderPersonas() {
  api("/api/personas", null, "GET").then((d) => {
    $("#persona-grid").innerHTML = d.items.map((p) => `
      <div class="p" data-id="${p.id}">
        <span class="av-wrap"><span class="av-emoji">${P_EMOJI[p.id] || "🙂"}</span></span>
        <b>${p.label}</b>
      </div>`).join("");
    $$("#persona-grid .p").forEach((el) => {
      el.onclick = () => {
        $$("#persona-grid .p").forEach((x) => x.classList.remove("on"));
        el.classList.add("on");
        persona = el.dataset.id;
        const p = d.items.find((x) => x.id === persona);
        $("#ps-name").value = p ? p.label : "";
        show("s-name");
      };
    });
  });
}

$("#ps-go").onclick = () => {
  const nm = $("#ps-name").value.trim() || "Ngọc";
  start({
    name: $("#ob-name").value.trim() || "Thiện Nhân",
    age: Number($("#ob-age").value) || 20,
    gender: "male",
    phone: $("#ob-phone").value.trim(),
    persona, persona_name: nm,
    daily_cap: Number($("#ob-cap").value) || 200000,
    month_fund: Number($("#ob-fund").value) || 1700000,
  });
};
$$("[data-back]").forEach((b) => (b.onclick = () => show(b.dataset.back)));

async function start(payload) {
  S = await api("/api/onboard", payload);
  renderHome();
  const em = P_EMOJI[S.persona] || "🙂";
  $("#greet-emoji").textContent = em;
  $("#greet-name").textContent = S.persona_name;
  $("#greet-body").className = "chat-body " + (S.persona_meta?.theme || "");
  $("#greet-body").innerHTML = S.chat.filter((m) => m.from === "ai")
    .map((m) => `<div class="bub ai">${m.text}</div>`).join("");
  $("#cat-chips").innerHTML = S.categories
    .map((c) => `<button style="background:${c.color}22;color:${c.color}">${c.icon} ${c.name}</button>`)
    .join("") + `<button style="background:#F1F2F5;color:#667085">＋</button>`;
  show("s-greet");
}
$("#gr-go").onclick = () => {
  show("s-home");
  renderHome();
  const el = $("#chathead");
  el.classList.remove("hide");
  el.style.right = "14px";
  el.style.left = "auto";
  el.style.top = "560px";
  showTeaser("Anh cần thêm hạn mức thì nhắn em nhé!");
};

/* ---------------- home ---------------- */
function renderHome() {
  if (!S) return;
  const em = P_EMOJI[S.persona] || "🙂";
  $("#h-name").textContent = S.user.name;
  $("#ask-emoji").textContent = em;
  $("#ch-emoji").textContent = em;
  $("#m-emoji").textContent = em;
  $("#ask-name").textContent = S.persona_name;
  $("#m-name").textContent = S.persona_name;
  $("#v-pname").textContent = S.persona_name;
  $("#v-my").textContent = fmt(S.wallet_allowance);
  $("#v-vault").textContent = fmt(S.vault_locked);
  $("#v-total").textContent = fmt(S.total_balance);

  // today bar — yellow never overflows its segment
  const total = S.daily_cap || 1;
  const left = Math.max(S.wallet_allowance, 0);
  const pctLeft = Math.max(Math.min((left / total) * 100, 100), 0);
  const cats = Object.entries(S.cat_spend || {});
  let html = `<div class="bar-seg bar-left" style="width:${pctLeft}%">Còn lại: ${fmt(left)}</div>`;
  cats.forEach(([k, v]) => {
    const m = S.categories.find((c) => c.id === k) || { color: "#999" };
    const w = Math.max(Math.min((v / total) * 100, 100 - pctLeft), 0);
    if (w > 0) html += `<div class="bar-seg" style="width:${w}%;background:${m.color}"></div>`;
  });
  $("#bar").innerHTML = html;
  $("#legend").innerHTML = cats.map(([k, v]) => {
      const m = S.categories.find((c) => c.id === k) || { color: "#999", name: k };
      return `<span><i style="background:${m.color}"></i>${m.name} ${fmt(v)}</span>`;
    }).join("");

  // icon grid
  const items = [
    ["nap", "nap", `Nạp (cho ${S.persona_name})`, ""],
    ["rut", "rut", "Rút (từ ví tôi)", ""],
    ["chuyen", "chuyen", "Chuyển tiền", ""],
    ["vault", "", S.persona_name, "hot"],
    ["data", "data", "Nạp Data", ""],
    ["save", "save", "Tiết kiệm", ""],
    ["sp", "sp", "Quản lý chi tiêu", ""],
    ["off", "off", S.mode_on ? "Tắt chế độ" : "Bật chế độ", "off"],
  ];
  $("#icon-grid").innerHTML = items.map(([k, tile, label, cls]) => {
    const t = TILES[tile];
    const inner = k === "vault"
      ? `<span class="av-emoji" style="font-size:22px">${em}</span>`
      : t ? t.g : "";
    const bg = k === "vault" ? "linear-gradient(140deg,#FFE3F0,#FFC2DE)" : (t ? t.bg : "#eee");
    return `<div class="gi ${cls}" data-k="${k}">
      <div class="sq" style="background:${bg}">${inner}</div><span>${label}</span></div>`;
  }).join("");
  $$("#icon-grid .gi").forEach((el) => {
    el.onclick = () => {
      const k = el.dataset.k;
      if (k === "vault") return show("s-vault");
      if (k === "sp") { show("s-history"); setT2("sp"); return; }
      if (k === "off") return toggleMode();
      openSheet(k);
    };
  });

  renderVault();
}

function renderVault() {
  $("#vt-name").textContent = `Két sắt của ${S.persona_name}`;
  $("#vt-left").textContent = fmt(S.vault_locked);
  $("#vt-days").textContent = `còn ${S.days_left} ngày`;
  $("#vt-cap").textContent = fmt(S.daily_cap);
  $("#vt-my").textContent = fmt(S.wallet_allowance);
  $("#vt-spent").textContent = fmt(S.spent_month);
  const pct = S.month_fund ? S.spent_month / S.month_fund : 0;
  $("#vt-quote").textContent = pct < 0.3 ? "“Tốt! Cứ phát huy!”"
    : pct < 0.7 ? "“Ổn đó, nhưng đừng lố nha.”" : "“Ví sắp cạn rồi đó anh.”";
}

async function toggleMode() {
  S = await api("/api/mode", { on: !S.mode_on });
  renderHome();
}

/* ---------------- chat ---------------- */
function openChat() {
  chatOpen = true;
  $("#msgr").classList.remove("hide");
  $("#chathead").classList.add("hide");
  $("#m-quick").innerHTML = ["🍜 Ăn uống", "🍼 Tạp hóa/Đồ bé", "🛍️ Đơn Shopee", "🛵 Di chuyển"]
    .map((q) => `<button data-q="${q}">${q}</button>`).join("");
  $$("#m-quick button").forEach((b) => (b.onclick = () => send(b.dataset.q)));
  renderChat();
}
function closeChat() {
  chatOpen = false;
  $("#msgr").classList.add("hide");
  $("#chathead").classList.remove("hide");
}
$("#msgr-close").onclick = closeChat;
$("#ask-open").onclick = openChat;
$("#chathead").onclick = openChat;

function renderChat() {
  const theme = S.persona_meta?.theme || "";
  const em = P_EMOJI[S.persona] || "🙂";
  $("#m-body").className = "chat-body " + theme;
  $("#m-body").innerHTML = S.chat.map((m) => {
    if (m.kind === "scam_block") {
      return `<div class="bub card-b danger">
        <div class="cb-t">⛔ Chặn giao dịch — nguy cơ lừa đảo</div>
        <div class="cb-a">${fmt(m.amount)} → ${m.payee}</div>
        <ul>${(m.reasons || []).map((r) => `<li>${r}</li>`).join("")}</ul>
        <button class="cb-act" data-act="risk">Xem chi tiết rủi ro</button></div>`;
    }
    if (m.kind === "hold") {
      return `<div class="bub card-b">
        <div class="cb-t">⏸ Chờ người giữ két duyệt</div>
        <div class="cb-a">${fmt(m.amount)} → ${m.payee}</div>
        <div class="muted">Vượt hạn mức hôm nay (${fmt(S.wallet_allowance)}).</div>
        <button class="cb-act" data-act="ask">Xin duyệt</button></div>`;
    }
    if (m.kind === "system_card") {
      return `<div class="bub card-b ok">
        <div class="cb-t">✅ ${m.status === "auto_approved" ? "Tự động duyệt" : "Đã giải trình"}</div>
        <div class="cb-a">${fmt(m.amount)} → ${m.payee}</div>
        <div class="muted">${m.text}</div></div>`;
    }
    return `<div class="bub ${m.from === "ai" ? "ai" : "me"}">${m.text}</div>`;
  }).join("");
  $("#m-body").scrollTop = $("#m-body").scrollHeight;
  $$("#m-body [data-act]").forEach((b) => {
    b.onclick = () => {
      if (b.dataset.act === "ask") send("Em xin thêm hạn mức, anh cho em 500k nhé");
      else openSheet("risk");
    };
  });
  const unread = S.chat.filter((m) => m.from !== "user").length;
  $("#ch-badge").textContent = Math.min(unread, 9);
  $("#ch-badge").classList.toggle("hide", unread === 0 || chatOpen);
}

async function send(text) {
  if (!text.trim()) return;
  const r = await api("/api/chat", { text });
  S = r.state;
  renderChat(); renderHome();
  $("#m-input").value = "";
}
$("#m-send").onclick = () => send($("#m-input").value);
$("#m-input").onkeydown = (e) => { if (e.key === "Enter") send($("#m-input").value); };

/* ---------------- teaser bubble ---------------- */
function showTeaser(text) {
  const t = $("#ch-teaser");
  t.textContent = text;
  t.classList.remove("hide");
  clearTimeout(teaserTimer);
  teaserTimer = setTimeout(() => t.classList.add("hide"), 4000);
}

/* ---------------- sheet ---------------- */
function openSheet(kind) {
  const titles = {
    nap: `Nạp tiền cho ${S.persona_name}`, rut: "Rút từ ví của tôi", chuyen: "Chuyển tiền",
    data: "Nạp Data", save: "Tiết kiệm", risk: "Chi tiết rủi ro",
  };
  $("#sheet-body").innerHTML = `
    <h3 style="margin:0 0 4px;font-size:16px">${titles[kind] || "Chi tiết"}</h3>
    <p class="muted" style="margin:0 0 14px">${
      kind === "risk"
        ? "Các tín hiệu bất thường được đối chiếu từ MCP Context Hub."
        : "Thao tác chạy trên Single Core Ledger — số dư thực chỉ trừ một lần."
    }</p>
    ${kind === "risk"
      ? `<div class="card" style="box-shadow:none;background:#FAFBFC">
           <b style="font-size:13px">Tín hiệu đã đối chiếu</b>
           <ul class="muted" style="line-height:1.6;padding-left:18px">${
             (S.history.find((t) => t.status === "blocked_scam")?.reasons || ["Chưa có giao dịch bị chặn"])
               .map((r) => `<li>${r}</li>`).join("")
           }</ul></div>`
      : `<label class="fld">Số tiền (đ)<input id="sh-amt" type="number" value="50000" step="10000"></label>
         <button class="btn primary" id="sh-go">Xác nhận</button>`}
    <button class="btn ghost" id="sh-close" style="margin-top:8px">Đóng</button>`;
  $("#scrim").classList.remove("hide");
  $("#sheet").classList.remove("hide");
  $("#sh-close").onclick = closeSheet;
  if ($("#sh-go")) $("#sh-go").onclick = async () => {
    const amt = Number($("#sh-amt").value) || 0;
    const r = await api("/api/transfer", { payee: "Chuyển tay", amount: amt });
    S = r.state; closeSheet(); renderChat(); renderHome();
    if (r.decision === "HOLD") openChat();
  };
}
function closeSheet() {
  $("#scrim").classList.add("hide");
  $("#sheet").classList.add("hide");
}
$("#scrim").onclick = closeSheet;

/* ---------------- history ---------------- */
function setT2(which) {
  $$(".t2").forEach((b) => b.classList.toggle("active", b.dataset.t2 === which));
  $("#tx-list").classList.toggle("hide", which !== "tx");
  $("#donut-card").classList.toggle("hide", which !== "sp");
  if (which === "sp") drawDonut();
}
$$(".t2").forEach((b) => (b.onclick = () => setT2(b.dataset.t2)));
$$("[data-tab]").forEach((b) => (b.onclick = () => {
  if (b.dataset.tab === "history") { show("s-history"); renderHistory(); setT2("tx"); }
}));
$("#tab-qr").onclick = () => openSheet("chuyen");
$("#btn-bell").onclick = () => showTeaser("Bạn có 1 cảnh báo mới từ " + S.persona_name);
$("#btn-prev-day").onclick = () => showTeaser("Chế độ xem ngày trước sẽ có ở bản sau nhé.");

function renderHistory() {
  const meta = (id) => S.categories.find((c) => c.id === id) || { icon: "💸", color: "#999", name: "Khác" };
  const st = {
    auto_approved: ["ok", "Tự động duyệt"],
    persona_approved: ["hold", "Đã giải trình"],
    blocked_scam: ["bad", "Bị chặn lừa đảo"],
  };
  $("#tx-list").innerHTML = S.history.length
    ? S.history.map((t) => {
        const m = meta(t.category);
        const [cls, label] = st[t.status] || ["hold", t.status];
        return `<div class="tx">
          <div class="dotc" style="background:${m.color}22">${m.icon}</div>
          <div class="m"><b>${t.payee}</b><small>${m.name} ${t.note ? "· " + t.note : ""}</small>
            <span class="badge-s ${cls}">${label}</span></div>
          <div class="a">${fmt(t.amount)}</div></div>`;
      }).join("")
    : `<p class="muted" style="text-align:center;padding:18px 0">Chưa có giao dịch nào.</p>`;
  drawDonut();
}

function drawDonut() {
  const cv = $("#donut"); if (!cv) return;
  const ctx = cv.getContext("2d");
  const data = Object.entries(S.cat_spend || {});
  const total = data.reduce((a, [, v]) => a + v, 0);
  ctx.clearRect(0, 0, 320, 320);
  if (!total) {
    ctx.fillStyle = "#667085"; ctx.font = "13px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Chưa có chi tiêu", 160, 164); return;
  }
  let a0 = -Math.PI / 2;
  data.forEach(([k, v]) => {
    const m = S.categories.find((c) => c.id === k) || { color: "#999" };
    const a1 = a0 + (v / total) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(160, 160); ctx.arc(160, 160, 130, a0, a1);
    ctx.closePath(); ctx.fillStyle = m.color; ctx.fill(); a0 = a1;
  });
  ctx.beginPath(); ctx.arc(160, 160, 78, 0, Math.PI * 2);
  ctx.fillStyle = "#fff"; ctx.fill();
  ctx.fillStyle = "#101828"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(fmt(total), 160, 156);
  ctx.fillStyle = "#667085"; ctx.font = "12px sans-serif";
  ctx.fillText("Tổng chi", 160, 176);
  $("#donut-legend").innerHTML = data.map(([k, v]) => {
    const m = S.categories.find((c) => c.id === k) || { color: "#999", name: k };
    return `<span><i style="background:${m.color}"></i>${m.name} ${Math.round((v / total) * 100)}%</span>`;
  }).join("");
}

/* ---------------- draggable chat head ---------------- */
(function drag() {
  const el = $("#chathead");
  let sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
  const down = (e) => {
    const p = e.touches ? e.touches[0] : e;
    sx = p.clientX; sy = p.clientY; moved = false;
    const r = el.getBoundingClientRect();
    ox = r.left; oy = r.top;
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    document.addEventListener("touchmove", move, { passive: false });
    document.addEventListener("touchend", up);
  };
  const move = (e) => {
    const p = e.touches ? e.touches[0] : e;
    const dx = p.clientX - sx, dy = p.clientY - sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    if (e.cancelable && e.touches) e.preventDefault();
    const ph = $("#phone").getBoundingClientRect();
    const x = Math.min(Math.max(ox + dx - ph.left, 8), ph.width - 64);
    const y = Math.min(Math.max(oy + dy - ph.top, 60), ph.height - 150);
    el.style.left = x + "px"; el.style.top = y + "px"; el.style.right = "auto";
  };
  const up = () => {
    document.removeEventListener("mousemove", move);
    document.removeEventListener("mouseup", up);
    document.removeEventListener("touchmove", move);
    document.removeEventListener("touchend", up);
    if (!moved) return;
    const ph = $("#phone").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const snapLeft = (r.left - ph.left) < ph.width / 2;
    el.style.left = (snapLeft ? 10 : ph.width - 66) + "px";
    el.style.top = r.top - ph.top + "px";
  };
  el.addEventListener("mousedown", down);
  el.addEventListener("touchstart", down, { passive: true });
})();

/* ---------------- boot ---------------- */
function tickClock() {
  const d = new Date();
  $("#sb-time").textContent =
    String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
tickClock(); setInterval(tickClock, 20000);

api("/api/session", {}).then((s) => { S = s; renderHome(); show("s-onboard"); });