/* Momon — super-app controller.
   AI-generated transparent PNG icons, spring-physics chat head with
   edge snap + inertia, clip-path morph-open Messenger, typing indicator.
   Keeps every id/data-* contract of the original build. */
const ico = (name, cls) => `<svg class="ic ${cls || ""}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const CAT_ICO = { food: "utensils", fun: "film", shopping: "shopping-bag", grocery: "shopping-bag", move: "car" };
/* Danh mục tự tạo (coach.js) lưu icon do người dùng chọn trong
   momon_custom_categories.cache icon: đọc localStorage mỗi lần quá đắt khi render
   danh sách dài, nhưng cache phải tự hết hạn khi key đổi (thêm/xoá danh mục). */
let __catIconRaw = null, __catIconMap = {};
function customCatIcon(id) {
  if (!id) return null;
  let raw = "";
  try { raw = localStorage.getItem("momon_custom_categories") || ""; } catch (_) { raw = ""; }
  if (raw !== __catIconRaw) {
    __catIconRaw = raw; __catIconMap = {};
    try {
      (JSON.parse(raw) || []).forEach((c) => {
        // Chỉ nhận tên icon có thật trong sprite, tránh ô trống.
        if (c && c.id && c.icon && (!window.document || document.getElementById("i-" + c.icon))) __catIconMap[c.id] = c.icon;
      });
    } catch (_) {}
  }
  return __catIconMap[id] || null;
}
const catIco = (id) => ico(customCatIcon(id) || CAT_ICO[id] || "banknote");

let chatHost = null;
const $ = (s) => document.querySelector(s) || chatHost?.querySelector(s) || null;
const $$ = (s) => [...document.querySelectorAll(s), ...(chatHost?.querySelectorAll(s) || [])];
// Cables exposed for non-code UI hooks (e.g. static tiles the legacy renderer
// cannot see). app.js remains the single owner of every screen/sheet mutation.
window.VaultMateApp = {
  answerMerchantCategory: (text) => answerMerchantCategory(text),
  pendingMerchantInquiry: () => (S && S.pendingMerchantInquiry) || null,
  merchantCats: () => MERCHANT_CATS.map(([id, label, icon]) => ({ id, label, icon })),
  // Trạng thái sổ tiền hiện tại — chỉ đọc, dùng cho kiểm thử tự động.
  debugState: () => S,
  openMoneySheet: (kind) => openMoneySheet(kind),
  toggleMode: () => toggleMode(),
  renderIcons: () => renderIcons(),
};
const IC = "/momo/assets/generated/icons/";
const AV = "/momo/assets/generated/";
const STORAGE_KEY = "momon_app_state";
/* ---- Kịch bản theo lượt truy cập: 1..10, tăng khi vào Home / resume >20s ---- */
const VISIT_STAGE_KEY = "momon_visit_stage";
function getVisitStage() {
  var n = 1;
  try { n = parseInt(localStorage.getItem(VISIT_STAGE_KEY) || "1", 10); } catch (_) {}
  if (!Number.isFinite(n) || n < 1) n = 1;
  if (n > 10) n = 10;
  return n;
}
function bumpVisitStage() {
  var fresh = true;
  try { fresh = !localStorage.getItem(VISIT_STAGE_KEY); } catch (_) {}
  // Lần đầu vào Home = kịch bản 1; các lần sau tăng 1 nấc (tối đa 10).
  var stage = fresh ? 1 : Math.min(10, getVisitStage() + 1);
  try { localStorage.setItem(VISIT_STAGE_KEY, String(stage)); } catch (_) {}
  try { window.parent.postMessage({ type: "MOMON_VISIT_STAGE", stage: stage }, "*"); } catch (_) {}
  return stage;
}
let visitHiddenAt = 0;
function enterHomeVisit() {
  var home = $("#s-home");
  if (!home || home.classList.contains("hide")) return;
  bumpVisitStage();
}
window.getVisitStage = getVisitStage;
window.bumpVisitStage = bumpVisitStage;
let S = null;
/* S có thể đang null (boot async) hoặc bị script khác gán null giữa luồng.
   Guard tập trung: luôn trả về một state đọc được, không để undefined giết
   luồng tiền. Ưu tiên S -> localStorage -> state mặc định; KHÔNG ghi đè S. */
function ensureState() {
  if (S) return S;
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (raw && typeof raw === "object") return raw;
  } catch (_) {}
  return {
    chat: [], history: [], categories: [], cat_spend: {},
    wallet_allowance: 200000, vault_locked: 1500000, piggyBalance: 0, piggyLastSmashAt: null, piggySmashCount: 0, total_balance: 1700000,
    daily_cap: 200000, spent_today: 0, _fresh: true,
  };
}
window.ensureState = ensureState;
/* ---------- Sulking (dỗi) sau phá két: uy tín 0% + khóa nạp két 30 ngày ---------- */
const SULKING_KEY = "momon_vault_sulking_until";
const SULKING_MS = 30 * 24 * 60 * 60 * 1000;
function getSulkingDaysLeft() {
  var until = 0;
  try { until = Number(localStorage.getItem(SULKING_KEY) || 0); } catch (_) {}
  if (!until && S && S.vault_locked_until) until = Number(S.vault_locked_until) || 0;
  if (!until || until <= Date.now()) return 0;
  return Math.max(1, Math.ceil((until - Date.now()) / (24 * 60 * 60 * 1000)));
}
function startSulking() {
  var until = Date.now() + SULKING_MS;
  if (S) { S.trust_score = 0; S.vault_locked_until = until; }
  try { localStorage.setItem(SULKING_KEY, String(until)); } catch (_) {}
  return until;
}
/* Câu dỗi: nhân vật nói ngôi thứ nhất, đúng xưng hô của persona đang chọn.
   Không tiền tố dẫn ("X đang dỗi...") và không bọc ngoặc kép. */
function sulkingPronouns() {
  const cid = (window.__vmCharacter && (window.__vmCharacter.characterId || window.__vmCharacter.id))
    || (S && S.persona) || "girlfriend";
  if (/vit|duck/i.test(cid)) return { i: "tớ", you: "bạn", head: "Quạc quạc! " };
  if (/meo|lucky_cat/i.test(cid)) return { i: "tớ", you: "bạn", head: "Meo meo! " };
  if (/co_van|advisor|thu_ky|secretary/i.test(cid)) return { i: "tôi", you: "bạn", head: "" };
  if (/chong|husband|ban_trai|boyfriend/i.test(cid)) return { i: "anh", you: "em", head: "" };
  if (cid === "ba") return { i: "ba", you: "con", head: "" };
  if (cid === "me") return { i: "mẹ", you: "con", head: "" };
  return { i: "em", you: "anh", head: "" };
}
function sulkingDialogue() {
  const p = sulkingPronouns();
  return p.head + "Hứ! " + p.you + " vừa phá két xong, " + getSulkingDaysLeft()
    + " ngày nữa " + p.i + " mới nguôi. Đừng hòng nhờ " + p.i + " giữ hộ nữa!";
}
window.getSulkingDaysLeft = getSulkingDaysLeft;
window.startSulking = startSulking;
window.sulkingDialogue = sulkingDialogue;
let persona = null;
let chatOpen = false;
let teaserTimer = null;
let chatIntroTimer = null, chatCloseTimer = null;
let balanceHidden = false;
let lastQuote = "";
let quoteCtx = "good";

/* ---- character mood + speech: driven by real ledger state --------------
   mood  = f(spent_today / daily_cap) via VaultCharacterRig.moodFromRatio
   speech = personaQuote(persona, ctx) from persona-dialogues.js
   ctx map: happy->good, warning->warning, angry->overspent, crying->overspent
   If the rig / skins / dialogue bundle is missing (older cache) every call
   degrades to the static persona PNG so the app never breaks. */
const MOOD_CTX = { happy: "good", warning: "warning", angry: "overspent", crying: "overspent" };
const MOOD_LIST = ["happy", "warning", "angry", "crying"];
/* Người giữ két đang chọn: __vmCharacter -> S.persona -> localStorage. */
function activePersonaName() {
  const vc = window.__vmCharacter;
  if (vc && (vc.characterId || vc.id)) {
    const aliases = { mom: "Mẹ", dad: "Ba", wife: "Vợ", husband: "Chồng", girlfriend: "Bạn Gái",
      boyfriend: "Bạn Trai", secretary: "Thư Ký", duck: "Con Vịt", ai_advisor: "Cố vấn AI", lucky_cat: "Mèo Thần Tài" };
    return vc.name || aliases[vc.characterId] || aliases[vc.id] || "Bạn Gái";
  }
  if (S && S.persona_name && S.persona_name !== "?") return S.persona_name;
  try {
    const saved = JSON.parse(localStorage.getItem("vaultmate_selected_character") || "null");
    if (saved && saved.name) return saved.name;
  } catch (_) {}
  return S && S.persona_name ? S.persona_name : "?";
}
/* Điểm tin cậy phải theo persona: đổi người giữ két thì reset về 70.
   `force` = đổi nhân vật có chủ đích (picker/hub/storage): luôn reset, kể cả
   khi hai lần đổi cùng tên nhưng khác vai. */
function syncTrustToPersona(force) {
  if (!window.MomonEmotion || !MomonEmotion.getState) return;
  const name = activePersonaName();
  const vc = window.__vmCharacter || null;
  const role = (vc && (vc.characterId || vc.id)) || (S && S.persona) || "";
  try {
    const em = MomonEmotion.getState();
    if (!em) return;
    if (force || em.personaName !== name || (role && em.personaRole !== role)) {
      em.personaName = name;
      em.personaRole = role;
      em.trustScore = 70;
      em.disciplineStreak = 1;
      MomonEmotion.saveState(em);
    }
  } catch (_) {}
}
window.syncTrustToPersona = syncTrustToPersona;
/* Đổi nhân vật (mọi đường: picker iframe, storage hub, profile hub) →
   history GIỮ NGUYÊN, trust reset 70, vẽ lại avatar/home/widget. */
function applyPersonaChange(vc, name) {
  if (!vc) return;
  window.__vmCharacter = vc;
  if (S) {
    S.persona = vc.characterId || vc.id || S.persona;
    if (name || vc.name) S.persona_name = name || vc.name;
    persistLedger();
  }
  persona = (vc && (vc.id || vc.characterId)) || persona;
  const nm = $("#ps-name");
  if (nm && (name || vc.name)) nm.value = name || vc.name;
  syncTrustToPersona(true);
  renderAllCharacterAvatars();
  renderHome();
  renderChat();
  syncWidgetState();
}
window.applyPersonaChange = applyPersonaChange;
function spentRatio() {
  if (!S) return 0;
  const cap = Number(S.daily_cap) || 0;
  const spent = Number(S.spent_today) || 0;
  if (cap > 0) return spent / cap;
  return spent > 0 ? 1 : 0;
}
function currentMood() {
  let base = "happy";
  // Đang dỗi sau phá két: nhân vật phải giận cho tới hết 30 ngày, bất kể
  // ví còn dày (phá két đẩy tiền từ két sang ví → ratio "happy" sai).
  if (getSulkingDaysLeft() > 0) return "angry";
  if (S) {
    const rig = window.VaultCharacterRig;
    if (rig && typeof rig.moodFromRatio === "function") {
      const m = rig.moodFromRatio(Number(S.spent_today) || 0, Number(S.daily_cap) || 0);
      if (MOOD_LIST.includes(m)) base = m;
      else {
        const r = spentRatio();
        base = r >= 1 ? "crying" : r > 0.8 ? "angry" : r > 0.5 ? "warning" : "happy";
      }
    } else {
      const r = spentRatio();
      base = r >= 1 ? "crying" : r > 0.8 ? "angry" : r > 0.5 ? "warning" : "happy";
    }
  }
  if (window.MomonEmotion && typeof window.MomonEmotion.getEffectiveMood === "function") {
    return window.MomonEmotion.getEffectiveMood(base);
  }
  return base;
}
function moodCtx() { return MOOD_CTX[currentMood()] || "good"; }

/* ---------- Momon iOS widget: snapshot bridge ----------
   Mọi thay đổi ví/két/nhân vật/cảm xúc được đẩy sang launcher (iframe cha)
   và lưu localStorage để widget đọc ngay cả khi app chưa mở. Module widget
   có thể chưa nạp -> chỉ dùng localStorage/postMessage, không gọi trực tiếp. */
const WIDGET_SNAPSHOT_KEY = "momon_widget_snapshot";
function widgetSnapshot() {
  const vc = window.__vmCharacter || null;
  const charId = (vc && (vc.characterId || vc.id)) || (S && !S._fresh ? S.persona : null) || null;
  const charName = (vc && vc.name) || (S && S.persona_name) || null;
  return {
    allowance: Number((S && S.wallet_allowance) || 0),
    dailyCap: Number((S && S.daily_cap) || 0),
    vaultLocked: Number(S && S.vault_locked != null
      ? S.vault_locked
      : ((Number(S && S.total_balance) || 0) - (Number(S && S.wallet_allowance) || 0))),
    mood: currentMood(),
    charId,
    charName
  };
}
function syncWidgetState() {
  const snapshot = widgetSnapshot();
  try { localStorage.setItem(WIDGET_SNAPSHOT_KEY, JSON.stringify(snapshot)); } catch (_) {}
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "MOMON_WIDGET_SYNC_STATE", snapshot }, "*");
    }
  } catch (_) {}
  try { window.dispatchEvent(new CustomEvent("momon-widget-sync-state", { detail: { snapshot } })); } catch (_) {}
  return snapshot;
}
window.syncWidgetState = syncWidgetState;
function walletCtx() { return moodCtx(); }
function say(ctx) {
  const fn = window.personaQuote;
  if (!fn || !S) return "";
  const q = fn(S.persona || "girlfriend", ctx || walletCtx(), lastQuote);
  lastQuote = q;
  return q;
}
/* Avatar vector 10 linh vật: registry SVG cho mọi bề mặt avatar nhỏ.
   Trả null khi registry chưa nạp -> caller dùng PNG fallback. */
window.getCharacterAvatarSVG = function (charId, mood) {
  const reg = window.VaultMateCharacters;
  if (!reg || typeof reg.getAvatarSVG !== "function") return null;
  const key = "av" + Math.random().toString(36).slice(2, 9);
  return reg.getAvatarSVG(charId || "ban_gai", mood || currentMood(), key);
};
function vmCharSvgOrNull() {
  const vc = window.__vmCharacter;
  const aliases = {mom:"me",dad:"ba",wife:"vo",husband:"chong",girlfriend:"ban_gai",boyfriend:"ban_trai",secretary:"thu_ky",duck:"con_vit",ai_advisor:"co_van",lucky_cat:"meo_than_tai"};
  const id = vc?.characterId || (S && !S._fresh && S.persona ? aliases[S.persona] || S.persona : null);
  return id ? window.getCharacterAvatarSVG(id) : null;
}
/* Trạng thái chưa chọn nhân vật: dấu ? SVG tím trên nền hồng phấn. */
const VM_QUESTION_SVG = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#FCE7F3"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8" stroke="#7C3AED" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17" r="1.4" fill="#7C3AED"/></svg>';
function vmChatEmptyState() {
  const box = $("#mp-body") || document.querySelector("#m-body");
  if (!box || (window.__vmCharacter && window.__vmCharacter.characterId)) return;
  if (box.querySelector(".vm-empty-keeper")) return;
  const d = document.createElement("div");
  d.className = "vm-empty-keeper";
  d.style.cssText = "text-align:center;padding:18px 12px;color:var(--ink3);font-size:13px";
  d.innerHTML = 'Bạn chưa chọn người giữ két <button type="button" class="btn ghost sm" style="margin-top:8px" onclick="show(\'s-persona\')">Chọn nhân vật ngay</button>';
  box.prepend(d);
}
function vmNameOrQuestion() { const vc = window.__vmCharacter; return (vc && vc.name) || "?"; }
/* Repoint một <img id> sang container div.avatar-svg (giữ nguyên id/class/style).
   Trả node hiện tại: div.avatar-svg nếu có SVG, <img> cũ nếu không. */
function mountAvatarSvg(sel) {
  const els = $$(sel);
  if (!els.length) return null;
  const svg = vmCharSvgOrNull() || VM_QUESTION_SVG;
  if (!svg) return els[0];
  let first = null;
  els.forEach((el) => {
    let box = el;
    if (el.tagName.toLowerCase() === "img") {
      box = document.createElement("div");
      for (const a of el.attributes) box.setAttribute(a.name, a.value);
      el.replaceWith(box);
    }
    // Node vừa thay thế: dataset còn trống -> luôn vẽ lần đầu.
    if (!(box.classList.contains("avatar-svg") && box.dataset.vmAvatarSvg === svg)) {
      box.classList.add("avatar-svg");
      box.innerHTML = svg;
      box.dataset.vmAvatarSvg = svg;
    }
    if (!first) first = box;
  });
  return first;
}
/* Chathead: bong bóng nổi #ch-emoji (div svg hoặc img PNG). */
function renderChatHead() {
  const el = $("#ch-emoji");
  if (!el) return;
  mountAvatarSvg("#ch-emoji");
}
/* Mọi bề mặt avatar (trừ chathead) + re-render khi persona/nhân vật đổi. */
function renderAllCharacterAvatars() {
  mountAvatarSvg("#m-emoji");
  mountAvatarSvg("#mp-emoji");
  mountAvatarSvg("#greet-emoji");
  mountAvatarSvg("#vt-keeper");
  mountAvatarSvg("#recv-av");
  renderChatHead();
  ensureVaultRig();
}
/* Static fallback used whenever character-rig.js / character-skins.js are absent. */
function staticPersonaImg(id) {
  const PDIR = "/momo/assets/generated/personas/";
  const map = { wife:"wife", mom:"mom", husband:"husband", girlfriend:"girlfriend",
    boyfriend:"boyfriend", secretary:"secretary", duck:"duck" };
  return PDIR + (map[id] || "girlfriend") + "_128.png";
}
/* Rig-backed persona surfaces: #home-character-svg (home stage) and the vault
   keeper (an <img id="vt-keeper"> in index.html, swapped for an inline <svg>
   with the same id when the persona ships svgLayers). Both reuse the shared
   320x320 rig coordinate space, so one skin renders identically in both. */
const RIG_SVG_NS = "http://www.w3.org/2000/svg";
function rigSkin(id) {
  const skins = window.CHARACTER_SKINS;
  return (skins && (skins[id] || skins.pinkgirl)) || null;
}
function mountKeeperRig() {
  const keeper = $("#vt-keeper");
  if (!keeper || keeper.tagName.toLowerCase() === "svg") return keeper;
  const skin = rigSkin(S && S.persona);
  if (!skin || !skin.svgLayers) return keeper; // keep the PNG fallback
  const svg = document.createElementNS(RIG_SVG_NS, "svg");
  svg.id = "vt-keeper";
  svg.setAttribute("viewBox", "0 0 320 320");
  svg.setAttribute("class", "keeper-img keeper-svg");
  svg.setAttribute("aria-label", "Người giữ két Momon");
  keeper.replaceWith(svg);
  return svg;
}
/* Point every persona <img> at the rig skin when available, else the PNG. */
function applyCharacterSkins() {
  if (!S) return;
  const skins = window.CHARACTER_SKINS;
  const mood = currentMood();
  const pick = (size) => {
    const s = skins && skins[S.persona];
    const set = s && (s[mood] || s.default);
    return (set && (set[size] || set[128] || set.full)) || staticPersonaImg(S.persona);
  };
  // Skins are keyed by role (pinkgirl / girlfriend / mom / ...), not by mood,
  // and the rig injects its own SVG layers — so only the static <img> surfaces
  // need repointing, and only when a skin set actually exists.
  const small = pick(128), full = pick("full");
  if (skins) {
    // Vector avatar surfaces own <img> sources; never repoint them to PNG.
    [["#ask-emoji", small]].forEach(([sel, src]) => {
      const el = $(sel);
      if (el && src && el.getAttribute("src") !== src) el.src = src;
    });
    const keeper = $("#vt-keeper");
    // only a leftover <img> (skin without svgLayers) needs the PNG swapped
    if (keeper && keeper.tagName.toLowerCase() !== "svg" && !keeper.classList.contains("avatar-svg") && full && keeper.getAttribute("src") !== full) keeper.src = full;
  }
  ensureVaultRig();
  renderAllCharacterAvatars();
  const stage = $("#s-home");
  if (stage) stage.dataset.mood = mood;
}
/* One rig instance per surface; rebuild (and re-inject layers) on persona change. */
function mountPersonaRig(slot, el, persona, prev) {
  if (!el || !window.VaultCharacterRig) return null;
  const skin = rigSkin(persona);
  if (!skin) return prev || null;
  if (prev && prev._slot === slot && prev._persona === persona && prev.svg === el && el.querySelector("#rig-root")) return prev;
  if (prev && prev.destroy) prev.destroy();
  const rig = new VaultCharacterRig(el, skin);
  rig._slot = slot; rig._persona = persona;
  rig.mount().startIdle();
  return rig;
}
/* Vault screen keeper: same rig, its own instance (own blinking/mood timers). */
let vaultRig = null;
function ensureVaultRig() {
  const el = $("#vt-keeper");
  if (!el || el.tagName.toLowerCase() !== "svg") { vaultRig = null; return null; }
  vaultRig = mountPersonaRig("vault", el, S && S.persona, vaultRig);
  if (vaultRig) vaultRig.setMood(currentMood());
  return vaultRig;
}
/* Mood + speech for the home character stage (no-op safe if markup absent). */
function renderCharacter() {
  if (!S) return;
  applyCharacterSkins();
  const mood = currentMood();
  const quote = say(moodCtx());
  const setText = (sel, txt) => { const el = $(sel); if (el && txt) el.textContent = txt; };
  setText("#speech-text", quote);
  setText("#home-speech-text", quote);
  const bubble = $("#speech-bubble") || $("#home-speech-bubble");
  if (bubble) bubble.classList.toggle("hide", !quote);
  $$("[data-mood]").forEach((el) => el.classList.toggle("on", el.dataset.mood === mood));
}
function sayType(el, text) {
  if (!el) return;
  el.textContent = "";
  el.classList.add("tw-caret");
  let i = 0;
  const step = () => {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(step, 22);
    else setTimeout(() => el.classList.remove("tw-caret"), 900);
  };
  step();
}

const fmt = (n) => (Number(n) || 0).toLocaleString("vi-VN") + " VND";
const daysLeftInMonth = () => {
  const now = new Date();
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return Math.max(1, lastDayOfMonth - now.getDate() + 1);
};
const P_AVATAR = { wife:"wife", mom:"mom", husband:"husband", girlfriend:"girlfriend",
  boyfriend:"boyfriend", secretary:"secretary", duck:"duck" };
const PD = "/momo/assets/generated/personas/";
const pAv = (id) => {
  const vc = window.__vmCharacter;
  if (vc && vc.avatarDataUrl && (vc.id === id || !P_AVATAR[id])) return vc.avatarDataUrl;
  return PD + (P_AVATAR[id] || "girlfriend") + "_128.png";
};
const pFull = (id) => PD + (P_AVATAR[id] || "girlfriend") + ".png";

const SVG_EYE = '<svg class="ic" aria-hidden="true"><use href="#i-eye"/></svg>';
const SVG_EYE_OFF = '<svg class="ic" aria-hidden="true"><use href="#i-eye-off"/></svg>';

// This prototype stores simulated funds locally; no bank transfer is performed.
function normalizeLedger(state) {
  const n = value => Number.isFinite(Number(value)) ? Math.max(0, Math.round(Number(value))) : 0;
  state.wallet_allowance = n(state.wallet_allowance);
  state.piggyBalance = n(state.piggyBalance);
  state.piggyLastSmashAt = n(state.piggyLastSmashAt) || null;
  state.piggySmashCount = n(state.piggySmashCount);
  state.vault_locked = state.vault_locked == null
    ? Math.max(0, n(state.total_balance) - state.wallet_allowance - state.piggyBalance) : n(state.vault_locked);
  state.total_balance = state.wallet_allowance + state.vault_locked + state.piggyBalance;
  state.daily_cap = n(state.daily_cap); state.spent_today = n(state.spent_today);
  state.user = state.user || {name: state.user_name || "Bạn", phone: ""};
  state.chat = Array.isArray(state.chat) ? state.chat : [];
  state.history = Array.isArray(state.history) ? state.history : [];
  state.categories = Array.isArray(state.categories) ? state.categories : [];
  state.cat_spend = state.cat_spend || {};
  state._dayKey = state._dayKey || new Date().toDateString();
  if (state._dayKey !== new Date().toDateString()) {
    // Sang ngày mới: "đã chi hôm nay" reset, không kéo số của hôm qua sang.
    state._dayKey = new Date().toDateString();
    state.spent_today = spentTodayFromHistory(state);
  }
  return state;
}
function persistLedger() {
  if (!S || S._fresh) return;
  normalizeLedger(S);
  // Chỉ giữ lịch sử gần đây: S.chat được append ở nhiều chỗ, không giới hạn sẽ
  // đẩy localStorage tới hạn mức rồi mọi lần lưu sau im lặng thất bại (mất giao dịch).
  const capChat = Number(S.chat_cap) > 0 ? Number(S.chat_cap) : 240;
  const capHistory = Number(S.history_cap) > 0 ? Number(S.history_cap) : 500;
  if (Array.isArray(S.chat) && S.chat.length > capChat) S.chat = S.chat.slice(-capChat);
  if (Array.isArray(S.history) && S.history.length > capHistory) S.history = S.history.slice(0, capHistory);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (_) {}
  // Mọi thay đổi sổ cái đều có MỘT đường commit: S -> localStorage -> widget.
  // Không gọi syncWidgetState ở từng handler riêng lẻ nữa (tránh snapshot cũ).
  syncWidgetState();
}
/* Một cửa vào duy nhất cho mọi biến động ví/két/tổng + dòng lịch sử.
   - `mode:"external"`: tiền mới vào quỹ -> total tăng đúng amount.
   - `mode:"internal"`: Ví <-> Két -> total KHÔNG đổi, spent_today KHÔNG đổi.
   Trả `null` khi txId đã xử lý (chống double-count khi message lặp/reload). */
function commitLedgerChange({ amount, mode = "internal", bucket = "vault", payee, category = "internal", dir = "internal", txId, note, status }) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  if (!S || S._fresh || !value) return null;
  normalizeLedger(S);
  const id = txId || "tx" + Date.now() + Math.random().toString(36).slice(2, 7);
  // Chống double-count: txId đã nằm trong sổ hoặc trong danh sách đã xử lý.
  const seen = Array.isArray(S.__processedTxIds) ? S.__processedTxIds : [];
  if (seen.includes(id) || (S.history || []).some((h) => h && (h.txId === id || h.id === id))) return null;
  if (mode === "external" && dir === "in") {
    // Tiền mới từ ngoài vào: tổng quỹ tăng đúng amount, vào đúng ngăn.
    if (bucket === "wallet") S.wallet_allowance = Number(S.wallet_allowance) + value;
    else S.vault_locked = Number(S.vault_locked) + value;
    // Nạp từ ngân hàng là tiền mới của quỹ tháng, không phải khoản đã chi.
    // Giữ trần tháng đồng bộ với tổng quỹ để Home không đứng ở 1.668/1.700.
    S.month_fund = Number(S.month_fund || 0) + value;
    if (Number(S.monthly_cap) > 0) S.monthly_cap = Number(S.monthly_cap) + value;
  } else if (mode === "internal" && dir === "in") {
    S.wallet_allowance = Number(S.wallet_allowance) + value;
    S.vault_locked = Math.max(0, Number(S.vault_locked) - value);
  } else if (mode === "internal" && dir === "out") {
    S.wallet_allowance = Math.max(0, Number(S.wallet_allowance) - value);
    S.vault_locked = Number(S.vault_locked) + value;
  } else {
    return null;
  }
  S.total_balance = Number(S.wallet_allowance) + Number(S.vault_locked) + Number(S.piggyBalance || 0);
  S.__processedTxIds = [id].concat(seen).slice(0, 100);
  const entry = { id, txId: id, ts: new Date().toISOString(), payee: payee || "Điều phối nội bộ Ví ↔ Két",
    category, dir: mode === "internal" ? "internal" : dir, amount: value,
    status: status || (mode === "internal" ? "internal" : "done") };
  if (note) entry.note = note;
  S.history = Array.isArray(S.history) ? S.history : [];
  S.history.unshift(entry);
  // spent_today chỉ đọc dòng dir:"out" -> nạp Két/internal không bao giờ tính chi.
  S.spent_today = spentTodayFromHistory(S);
  persistLedger();
  renderHistory();
  renderHome();
  return entry;
}
window.commitLedgerChange = commitLedgerChange;
// Đổi tên người dùng từ iOS Settings — đồng bộ vào Momon.
function applyMomonUserName(name) {
  try {
    if (!S) return;
    S.user_name = name;
    S.user = S.user || {}; S.user.name = name;
    persistLedger();
    const el = document.querySelector("#home-name"); if (el) el.textContent = name;
  } catch (_) {}
}
window.applyMomonUserName = applyMomonUserName;

function recordLedgerTransaction(amount, payee, category, dir) {
  const tx = {id: "tx" + Date.now() + Math.random().toString(36).slice(2,7),
    amount, payee, category: category || "other", dir, status: "auto_approved", ts: new Date().toISOString()};
  S.history.unshift(tx);
  return tx;
}
/* Một nguồn sự thật cho "đã chi hôm nay": chỉ giao dịch out có ts hôm nay.
   Mọi màn (Home bar, nhân vật, widget, lịch sử) đều đọc hàm này. */
function spentTodayFromHistory(state) {
  const now = new Date().toDateString();
  return (state && Array.isArray(state.history) ? state.history : [])
    .filter((t) => t && t.dir === "out" && !t.excludeSpend && !t.pending && !t.__pending &&
      new Date(t.ts).toDateString() === now && Number(t.amount) > 0)
    .reduce((n, t) => n + Number(t.amount || 0), 0);
}
/* Commit giao dịch vào S history + spent_today + cat_spend rồi renderHome.
   moveMoney() gọi hàm này SAU khi api("/api/transfer") trả APPROVE. */
function commitSpendTransaction(tx, meta) {
  if (!S || !tx) return;
  const opts = meta || {};
  const amount = Math.max(0, Math.round(Number(tx.amount) || 0));
  if (!amount) return;
  if (!Array.isArray(S.history)) S.history = [];
  if (!S.history.some((h) => h.id === tx.id)) S.history.unshift(tx);
  S.spent_today = spentTodayFromHistory(S);
  S.cat_spend = S.cat_spend || {};
  if (!tx.excludeSpend && tx.category && tx.category !== "internal") {
    S.cat_spend[tx.category] = (S.cat_spend[tx.category] || 0) + amount;
  }
  if (opts.stk) { tx.stk = opts.stk; tx.bank = opts.bank || tx.bank; }
  if (opts.category && tx.category !== opts.category) tx.category = opts.category;
  persistLedger();
  renderHistory();
  renderHome();
}
function seedHistory() {
  const now = new Date();
  const at = (daysAgo, h, m) => { const d = new Date(now); d.setDate(d.getDate()-daysAgo); d.setHours(h,m,0,0); return d.toISOString(); };
  const rows = [
    // ---- Hôm nay ----
    // Mới reset: Ví 200.000đ, chưa chi gì hôm nay. Không seed Highlands
    // 45.000đ (từng làm Ví 200k nhưng 3 nhân vật đều báo "đã chi 45k").
    // ---- Hôm qua ----
    [1, 19, 30, "Sacombank • Chuyển vào Két", "internal", 200000, "internal"],
    [1, 12, 10, "Grab ride", "move", 32000, "out"],
    [1, 9, 5, "Nhận lương tháng 12", "income", 15500000, "in"],
    // ---- 2 ngày trước ----
    [2, 20, 45, "Co.opmart", "grocery", 268000, "out"],
    [2, 18, 0, "Phở bò", "food", 55000, "out"],
    // ---- 3 ngày trước ----
    [3, 21, 20, "Vé xem phim CGV", "fun", 120000, "out"],
    [3, 13, 40, "Mở thêm hạn mức", "internal", 100000, "internal"],
    // ---- 4 ngày trước ----
    [4, 11, 25, "Thanh toán điện", "bill", 187000, "out"],
    // ---- 5 ngày trước ----
    [5, 17, 5, "Mua sách", "study", 98000, "out"],
    // ---- 6 ngày trước ----
    [6, 10, 30, "Cà phê sữa đá", "food", 29000, "out"],
    // ---- Tuần trước ----
    [7, 19, 0, "Ăn tối cùng bạn", "food", 165000, "out"],
    [8, 8, 20, "Bánh mì sáng", "food", 25000, "out"],
    [8, 14, 0, "Grab đi học", "move", 28000, "out"],
    [9, 20, 10, "Mua sắm online", "shopping", 349000, "out"],
    [9, 7, 45, "Cà phê sữa đá", "food", 29000, "out"],
    [10, 18, 30, "Nạp điện thoại", "bill", 50000, "out"],
    [10, 12, 0, "Cơm tấm", "food", 60000, "out"],
    [11, 21, 0, "Xem phim IMAX", "fun", 180000, "out"],
    [12, 9, 10, "Tiền trọ tháng 12", "bill", 1800000, "out"],
    [12, 19, 30, "Ví Hôm Nay → Két", "internal", 150000, "internal"],
    [13, 16, 20, "Thẻ xe bus tháng", "move", 100000, "out"],
    [13, 10, 0, "Sữa chua", "grocery", 32000, "out"],
    // ---- 2 tuần trước ----
    [14, 11, 30, "Trà sữa", "food", 55000, "out"],
    [15, 20, 0, "Ăn lẩu", "food", 240000, "out"],
    [16, 13, 15, "Grab đi làm thêm", "move", 35000, "out"],
    [17, 9, 0, "Mua áo thun", "shopping", 199000, "out"],
    [18, 19, 0, "Siêu thị Winmart", "grocery", 310000, "out"],
    [18, 7, 50, "Bánh mì", "food", 25000, "out"],
    [19, 21, 30, "Két → Ví Hôm Nay", "internal", 200000, "internal"],
    [20, 8, 0, "Cà phê", "food", 35000, "out"],
    [20, 15, 30, "In tài liệu", "study", 40000, "out"],
    [21, 18, 0, "Cơm gà", "food", 55000, "out"],
    // ---- 3 tuần trước ----
    [22, 10, 0, "Vé xem concert", "fun", 450000, "out"],
    [23, 12, 30, "Grab", "move", 30000, "out"],
    [24, 20, 0, "Nhà thuốc", "grocery", 85000, "out"],
    [25, 9, 30, "Bún bò", "food", 50000, "out"],
    [26, 19, 0, "Mua tai nghe", "shopping", 290000, "out"],
    [26, 7, 45, "Cà phê sữa đá", "food", 29000, "out"],
    [27, 14, 0, "Thanh toán nước", "bill", 95000, "out"],
    [28, 20, 30, "Ăn tối gia đình", "food", 320000, "out"],
    // ---- 4 tuần trước ----
    [30, 9, 0, "Nhận lương tháng 11", "income", 14800000, "in"],
    [30, 19, 0, "Chuyển vào Két", "internal", 300000, "internal"],
    [31, 11, 0, "Mua giày", "shopping", 550000, "out"],
    [32, 18, 0, "Grab đi chơi", "move", 42000, "out"],
    [33, 20, 0, "Xem phim", "fun", 130000, "out"],
    [34, 8, 30, "Bánh mì", "food", 25000, "out"],
    [35, 12, 0, "Cơm văn phòng", "food", 65000, "out"],
  ];
  return rows.map((r, i) => ({id:"seed-"+i, ts:at(r[0],r[1],r[2]), payee:r[3], category:r[4], amount:r[5], dir:r[6], status: r[6]==="in"?"done":r[6]==="internal"?"internal":"auto_approved"}));
}
function seedCatSpend(hist) {
  const out = {};
  (hist || seedHistory()).filter(t=>t.dir==="out").forEach(t=>{ out[t.category]=(out[t.category]||0)+t.amount; });
  return out;
}
async function api(path, body = {}) {
  if (path === "/api/session") {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && saved.user && !saved._fresh) return normalizeLedger(saved);
    } catch (_) {}
    return null;
  }
  if (path === "/api/onboard") {
    const fund = Math.max(0, Math.round(Number(body.month_fund) || 0));
    const cap = Math.max(0, Math.round(Number(body.daily_cap) || 0));
    const wallet = Math.min(cap, fund);
    const seed = seedHistory();
    // Reset = hôm nay chưa chi gì. Bỏ mọi dòng seed rơi vào hôm nay và chốt
    // spent_today từ chính history còn lại (không có dòng "out" nào hôm nay).
    const todayKey = new Date().toDateString();
    const hist = seed.filter((t) => new Date(t.ts).toDateString() !== todayKey);
    const spentToday = hist.filter(t => t.dir === "out" && new Date(t.ts).toDateString() === todayKey).reduce((n, t) => n + t.amount, 0);
    return normalizeLedger({session_id: "local-" + Date.now(),
      user: {name: body.name, age: body.age, phone: body.phone},
      persona: body.persona, persona_name: body.persona_name, mode_on: true,
      month_fund: fund, daily_cap: cap, wallet_allowance: wallet, vault_locked: fund-wallet,
      spent_today: spentToday, history: hist, cat_spend: seedCatSpend(hist),
      categories: [
        {id:"food",name:"Ăn uống",color:"#F43F5E"},
        {id:"shopping",name:"Mua sắm",color:"#9B5DE5"},
        {id:"move",name:"Di chuyển",color:"#3B82F6"},
        {id:"fun",name:"Giải trí",color:"#EC4899"},
        {id:"grocery",name:"Chợ - Siêu thị",color:"#14B8A6"},
        {id:"study",name:"Học tập",color:"#4F46E5"}],
      chat: [{from:"ai",kind:"text",text:"Đã thiết lập két. Cùng bắt đầu nhé!"}]});
  }
  if (!S) throw new Error("Két chưa được thiết lập");
  normalizeLedger(S);
  if (path === "/api/transfer") {
    const amount = Math.round(Number(body.amount));
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("Số tiền không hợp lệ");
    if (amount > S.wallet_allowance) return {state: S, decision:"HOLD"};
    // Rút tiền cũng rời Ví nhưng không phải chi tiêu: không đưa vào các chỉ số/biểu đồ chi.
    const excludeSpend = body.excludeSpend === true || body.category === "withdraw";
    S.wallet_allowance -= amount;
    S.total_balance = S.wallet_allowance + S.vault_locked + (S.piggyBalance || 0);
    if (!excludeSpend) {
      S.spent_today += amount;
      S.cat_spend[body.category || "other"] = (S.cat_spend[body.category || "other"] || 0) + amount;
    }
    const tx = recordLedgerTransaction(amount, body.payee, excludeSpend ? "withdraw" : body.category, "out");
    if (excludeSpend) tx.excludeSpend = true;
    persistLedger();
    return {state:S, decision:"APPROVE"};
  }
  if (path === "/api/chat") {
    const reply = window.MomonEmotion
      ? MomonEmotion.generateLocalReply(String(body.text || ""), vmEmotionCtx())
      : {text:"Bạn có thể kiểm tra số dư hoặc trao đổi về hạn mức."};
    vmApplyEmotionReply(String(body.text || ""), reply);
    persistLedger();
    return {state:S,reply};
  }
  if (path === "/api/mode") S.mode_on = !!body.on;
  if (path === "/api/answer") {
    const tx = S.history.find(t => t.payee === body.payee);
    if (tx) tx.category = body.category || "other";
  }
  persistLedger();
  return S;
}

/* ---------------- quyền đọc dữ liệu app bên thứ ba (OAuth) ----------------
 * Momon KHÔNG được đọc dữ liệu đơn/SMS/Zalo/Facebook khi người dùng chưa cấp
 * quyền. Nguồn sự thật duy nhất là localStorage "momon_linked_apps" do màn
 * "Tôi" (momon-profile-hub.html) ghi sau khi OAuth hoàn tất. */
const LINKED_APPS_KEY = "momon_linked_apps";
function loadLinkedApps() {
  try {
    const o = JSON.parse(localStorage.getItem(LINKED_APPS_KEY) || "{}");
    return o && typeof o === "object" ? o : {};
  } catch (_) { return {}; }
}
function hasAppPermission(appId) {
  if (!appId) return false;
  return loadLinkedApps()[appId] === true;
}
window.MomonPermissions = { hasAppPermission, loadLinkedApps, key: LINKED_APPS_KEY };
window.hasAppPermission = hasAppPermission;

/* ---------------- màn "Tôi" (momon-profile-hub.html trong iframe) ---------------- */
function profileFrame() { return $("#profile-frame"); }
function openProfileHub(highlight) {
  const f = profileFrame();
  if (!f) return;
  const base = "/momo/momon-profile-hub.html?embed=1";
  const want = base + (highlight === "links" ? "&focus=links" : "");
  let current = "";
  try { current = f.getAttribute("src") || ""; } catch (_) {}
  if (current.indexOf("momon-profile-hub.html") < 0) {
    f.setAttribute("src", want);
  } else if (highlight) {
    try { f.contentWindow.postMessage({ type: "MOMON_HIGHLIGHT_LINKS" }, "*"); } catch (_) {}
  }
}
function openAppOAuth(appId) {
  const f = profileFrame();
  if (!f) return;
  try { f.contentWindow.postMessage({ type: "MOMON_OPEN_OAUTH", appId }, "*"); } catch (_) {}
}
window.MomonProfileHub = { open: openProfileHub, openOAuth: openAppOAuth, frame: profileFrame };
// Expose cho harness/bridge (app.js dùng top-level function, không phải window.*).
window.show = show;

/* ---------------- gợi ý liên kết ứng dụng sau 10,5s ở #s-home ----------------
 * Chỉ hiện MỘT lần mỗi phiên: chưa liên kết app nào + chưa tự đóng trong phiên. */
const LINK_NUDGE_FLAG = "momon_link_nudge_dismissed";
let linkNudgeTimer = null;
function anyAppLinked() {
  const o = loadLinkedApps();
  return Object.keys(o).some((k) => o[k] === true);
}
function hideLinkNudge(dismiss) {
  const box = $("#link-nudge");
  if (box) box.classList.add("hide");
  if (dismiss) { try { sessionStorage.setItem(LINK_NUDGE_FLAG, "1"); } catch (_) {} }
}
function showLinkNudge() {
  if (anyAppLinked()) return;
  try { if (sessionStorage.getItem(LINK_NUDGE_FLAG) === "1") return; } catch (_) {}
  const box = $("#link-nudge");
  if (!box) return;
  box.classList.remove("hide");
  const go = $("#ln-go"), close = $("#ln-close");
  if (go) go.onclick = () => { hideLinkNudge(false); show("s-profile"); openProfileHub("links"); };
  if (close) close.onclick = () => hideLinkNudge(true);
}
function scheduleLinkNudge() {
  clearTimeout(linkNudgeTimer);
  if (anyAppLinked()) return;
  try { if (sessionStorage.getItem(LINK_NUDGE_FLAG) === "1") return; } catch (_) {}
  linkNudgeTimer = setTimeout(showLinkNudge, 10500);
}

function setChatHeadVisible(visible) {
  const ch = $("#chathead");
  if (!ch) return;
  ch.classList.toggle("hide", !visible || !!chatIntroTimer);
  if (!visible) {
    const t = $("#ch-teaser");
    if (t) t.classList.add("hide");
  }
}

function syncMessengerLedger() {
  if (!S || parent === window) return;
  const snapshot = { type: "MOMON_STATE_SYNC", state: S };
  parent.postMessage(snapshot, location.origin);
}
function notifyShellChat(type = "MOMON_CHAT_STATE") {
  if (parent !== window) {
    parent.postMessage({type}, location.origin);
  }
}

function show(id) {
  window.__vmScreen = id;
  $$(".screen").forEach((s) => s.classList.add("hide"));
  const el = $("#" + id);
  if (!el) return;
  // Subpages are currently authored inside #s-home; hiding the ancestor would
  // collapse them to 0×0 (display:none). Un-hide any ancestor .screen so the
  // target can lay out. Each .screen is absolutely positioned & opaque, so the
  // active subpage still fully covers the home content behind it.
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p.classList && p.classList.contains("screen")) p.classList.remove("hide");
  }
  el.classList.remove("hide");
  el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
  if (id === "s-home") { syncHomeFrame("s-home"); scheduleLinkNudge(); try { enterHomeVisit(); } catch (_) {} }
  // Mọi lối vào s-qr (show trực tiếp, quick action, nav5, deep-link) đều vẽ
  // lại danh sách từ knownMerchants mới nhất — badge/icon không bị cũ.
  if (id === "s-qr") { try { knownMerchants = loadKnownMerchants(); renderQRMerchants(); } catch (_) {} }
  // Lịch sử giao dịch phải cập nhật ngay khi mở tab, không cần bấm sang tab khác rồi quay lại.
  if (id === "s-history") { try { renderHistory(); } catch (_) {} }
  // Chathead: ẩn ở onboarding/login/persona/name (chưa chọn nhân vật xong);
  // hiện từ #s-greet trở đi. Messenger mở thì luôn ẩn.
  const NO_CH = ["s-intro","s-login","s-onboard","s-deposit","s-persona","s-name","s-greet","s-profile"];
  if (id !== "s-home" && chatIntroTimer) { clearTimeout(chatIntroTimer); chatIntroTimer = null; }
  if (id !== "s-home") { clearTimeout(linkNudgeTimer); linkNudgeTimer = null; }
  if (id === "s-home") scheduleChatIntroduction();
  const safeBlocking = id === "s-safe-confirm";
  setChatHeadVisible(!chatOpen && !NO_CH.includes(id) && !CH.hidden && !safeBlocking);
  if (safeBlocking) {
    const pop = $("#msgr-popover");
    if (pop) pop.classList.add("hide");
    chatOpen = false; CH.open = false;
    notifyShellChat("MOMON_SHELL_CHAT_CLOSE");
  }
  notifyShellChat();
}

/* ---------------- onboarding ---------------- */
/* ---------------- onboarding → Sacombank nạp quỹ → persona ----------------
   Tiếp tục từ onboard: đẩy số liệu quỹ xuống iframe xác thực ngân hàng.
   Iframe có thể chưa load xong → gửi qua query params trong src. */
let depositInit = null;
let depositDoneHandled = false;
/* Mọi luồng nạp tiền (onboarding, nạp Ví, nạp Két, chuyển từ Sacombank) dùng
   CHUNG màn xác thực Sacombank (#s-deposit) thay cho các sheet cũ:
     { source: "onboarding"|"topup-wallet"|"topup-vault"|"sacombank",
       mode: "onboard"|"wallet"|"vault"|"bank",
       returnScreen, amount, dailyCap, bankTx }
   DONE mới cộng tiền; BACK không đổi sổ cái. */
function sendDepositInit() {
  const frame = $("#deposit-frame");
  if (!frame || !depositInit) return;
  const payload = { type: "MOMON_DEPOSIT_INIT", amount: depositInit.amount,
    dailyCap: depositInit.dailyCap, userName: depositInit.userName,
    source: depositInit.source || "onboarding", bankId: depositInit.bankId,
    bank: depositInit.bank, bankName: depositInit.bank.name,
    bankAccount: depositInit.bankAccount };
  try { frame.contentWindow?.postMessage(payload, "*"); } catch (_) {}
  // Alias cũ: vài bản iframe chỉ nghe MOMON_SACOMBANK_INIT.
  try {
    frame.contentWindow?.postMessage({ ...payload, type: "MOMON_SACOMBANK_INIT" }, "*");
  } catch (_) {}
}

/* Nạp tiền -> màn xác thực Sacombank dùng chung, rồi cộng đúng ngăn theo source. */
function startVerifiedDeposit(opts) {
  const o = opts || {};
  const src = o.source || "topup-wallet";
  const amount = Math.max(0, Math.round(Number(o.amount) || 0));
  if (!amount) { toast("Số tiền không hợp lệ"); return false; }
  const st = ensureState();
  const dailyCap = Math.max(0, Math.round(Number(o.dailyCap) || 0));
  depositInit = {
    source: src,
    mode: src === "onboarding" ? "onboard" : src === "topup-vault" ? "vault" : src === "sacombank" ? "bank" : "wallet",
    amount,
    dailyCap,
    userName: (o.userName || (st.user && st.user.name) || st.user_name || "").trim() || "Thiện Nhân",
    returnScreen: o.returnScreen || (src === "topup-vault" ? "s-vault" : "s-home"),
    bankId: o.bankId || "vcb",
    bank: bankById(o.bankId || "vcb"),
    bankAccount: o.bankAccount || "•••• 9920",
    bankTx: o.bankTx || null,
  };
  depositDoneHandled = false;
  const frame = $("#deposit-frame");
  if (frame) {
    // Query params: iframe có thể chưa sẵn sàng cho postMessage ở lần mở đầu.
    const srcUrl = `/momo/momon-sacombank-deposit.html?embed=1&amount=${encodeURIComponent(amount)}`
      + `&daily=${encodeURIComponent(dailyCap)}&source=${encodeURIComponent(src)}`
      + `&name=${encodeURIComponent(depositInit.userName)}&bankId=${encodeURIComponent(depositInit.bankId)}`
      + `&bankName=${encodeURIComponent(depositInit.bank.name)}&bankAccount=${encodeURIComponent(depositInit.bankAccount)}`;
    frame.addEventListener("load", sendDepositInit, { once: true });
    frame.src = srcUrl;
  }
  show("s-deposit");
  return true;
}
window.startVerifiedDeposit = startVerifiedDeposit;

/* Cộng tiền theo ngăn khi iframe xác thực xong. dedupe txId ở commitLedgerChange. */
function applyVerifiedDepositDone(d) {
  const init = depositInit || {};
  const source = d.source || init.source || "onboarding";
  const amount = Math.max(0, Math.round(Number(d.amount) || init.amount || 0));
  if (!amount) return;
  const txId = d.txId || ("vdep-" + Date.now());
  // Chuyển từ app Sacombank: GIỮ nguyên luồng commit cũ (đã test), chỉ gọi nó
  // SAU khi xác thực xong. applyBankTransfer tự dedupe theo txId.
  if (source === "sacombank") {
    const bt = init.bankTx || {};
    const payload = Object.assign({}, bt, { txId: bt.txId || txId, amount: bt.amount || amount });
    // Báo shell trừ bank 1 lần (applyDeduction đồng bộ số dư, dedupe txId).
    try { window.parent.postMessage({ type: "MOMON_BANK_TRANSFER_COMMIT",
      bank: payload.bank || "Sacombank", amount: payload.amount, note: payload.note,
      txId: payload.txId, ts: payload.ts || Date.now() }, "*"); } catch (_) {}
    // Giữ nguyên luồng commitLedgerChange cũ: pending + message vào chính app.
    applyBankTransfer(payload);
    show(init.returnScreen || "s-home");
    return;
  }
  const mode = source === "topup-vault" ? "vault" : source === "topup-wallet" ? "wallet" : "onboard";
  if (mode === "onboard") return; // onboarding tự dựng S ở listener bên dưới
  // Nạp vào Két khi đang dỗi 30 ngày: vẫn khoá (không cộng Két).
  if (mode === "vault" && getSulkingDaysLeft() > 0) {
    show(init.returnScreen || "s-vault");
    toast("Nạp tiền vào két thất bại!");
    if (S) {
      S.chat = S.chat || [];
      S.chat.push({ from: "ai", kind: "text", text: sulkingDialogue(), ts: new Date().toISOString() });
      renderChat(); persistLedger();
    }
    try { window.parent.postMessage({ type: "MOMON_VAULT_SULKING", daysLeft: getSulkingDaysLeft() }, "*"); } catch (_) {}
    return;
  }
  const entry = commitLedgerChange({ amount, mode: "external", bucket: mode === "vault" ? "vault" : "wallet",
    dir: "in", payee: mode === "vault"
      ? `Nạp vào két từ ${bankById(init.bankId).name} •••• 9920`
      : `Nạp vào ví từ ${bankById(init.bankId).name} •••• 9920`,
    category: "topup", txId, status: "done", bank: init.bankId || "vcb" });
  // Ví: nạp vượt hạn mức ngày thì nới hạn mức theo số dư ví mới (như sheet cũ).
  if (entry && mode === "wallet" && S && Number(S.daily_cap) > 0
      && Number(S.wallet_allowance) > Number(S.daily_cap)) {
    S.daily_cap = S.wallet_allowance;
    persistLedger();
  }
  if (S) S.txId = txId;
  persistLedger();
  renderHome();
  renderAllCharacterAvatars();
  show(init.returnScreen || (mode === "vault" ? "s-vault" : "s-home"));
  if (entry) toast(`+${fmt(amount)} vào ${mode === "vault" ? "Két sắt" : "Ví chi tiêu"} từ ${bankById(init.bankId).name}`);
}
$("#ob-go").onclick = () => {
  try { localStorage.removeItem("momon_coach_done"); } catch (_) {}
  const amount = moneyVal("#ob-fund", 1700000);
  const dailyCap = Math.min(amount, moneyVal("#ob-cap", 200000));
  depositInit = {
    source: "onboarding", mode: "onboard",
    amount, dailyCap,
    userName: ($("#ob-name")?.value || "").trim() || "Thiện Nhân"
  };
  depositDoneHandled = false;
  const frame = $("#deposit-frame");
  if (frame) {
    const src = `/momo/momon-sacombank-deposit.html?embed=1&amount=${encodeURIComponent(amount)}`
      + `&daily=${encodeURIComponent(dailyCap)}&name=${encodeURIComponent(depositInit.userName)}`;
    // Nạp lại iframe mỗi lần onboard (tránh state cũ của lần trước).
    frame.addEventListener("load", sendDepositInit, { once: true });
    frame.src = src;
  }
  show("s-deposit");
};

/* Nhận kết quả từ iframe nạp quỹ:
   - BACK → quay lại onboard giữ nguyên dữ liệu đã nhập.
   - DONE → khởi tạo state Momon với số tiền đã trừ thật từ Sacombank.
   - DEDUCTED → chuyển tiếp lên iOS launcher để app Sacombank đồng bộ. */
window.addEventListener("message", (e) => {
  const d = e.data;
  if (!d || typeof d !== "object") return;
  // iOS shell (index.html) yêu cầu mở màn xác thực TRƯỚC khi trừ tiền Sacombank.
  if (d.type === "MOMON_START_VERIFIED_DEPOSIT" && e.source === window.parent) {
    try {
      startVerifiedDeposit({ source: d.source || "sacombank", amount: d.amount,
        returnScreen: "s-home", bankTx: d.bankTx || null });
    } catch (_) {}
    return;
  }
  const frame = $("#deposit-frame");
  if (!frame || e.source !== frame.contentWindow) return;
  if (d.type === "MOMON_DEPOSIT_BACK") {
    // BACK: chỉ đổi màn, KHÔNG đổi tiền. Onboarding quay lại form, các luồng
    // nạp trong app quay về màn đã mở màn xác thực; luồng Sacombank thoát app
    // Momon để shell hiện lại màn hình Sacombank.
    if (depositInit && depositInit.source === "sacombank") {
      show(depositInit.returnScreen || "s-home");
      try { window.parent.postMessage({ type: "MOMON_EXIT_APP" }, "*"); } catch (_) {}
      return;
    }
    show((depositInit && depositInit.returnScreen) || "s-onboard");
    return;
  }
  if (d.type === "MOMON_SACOMBANK_DEDUCTED") {
    try { window.parent.postMessage(d, "*"); } catch (_) {}
    return;
  }
  if (d.type !== "MOMON_SACOMBANK_DEPOSIT_DONE" || depositDoneHandled) return;
  depositDoneHandled = true;
  const src = d.source || (depositInit && depositInit.source) || "onboarding";
  // Nạp Ví / nạp Két / từ app Sacombank: cộng vào ngăn hiện có, KHÔNG dựng lại
  // state onboarding (giữ persona, hạn mức, lịch sử đang có).
  if (src !== "onboarding") { applyVerifiedDepositDone(Object.assign({}, d, { source: src })); return; }
  const amount = Math.max(0, Math.round(Number(d.amount) || depositInit?.amount || 0));
  const dailyCap = Math.max(0, Math.round(Number(d.dailyCap) || depositInit?.dailyCap || 0));
  const locked = Math.max(0, Math.round(Number(d.vaultLocked) || (amount - dailyCap)));
  const hist = seedHistory().filter((t) => new Date(t.ts).toDateString() !== new Date().toDateString());
  // Reset/nạp quỹ mới: hôm nay chưa chi, dù seedHistory có dòng trong ngày.
  hist.unshift({
    id: "sb-deposit-" + (d.txId || Date.now()),
    ts: new Date().toISOString(),
    payee: "Nạp quỹ từ Sacombank •••• 9920",
    category: "income",
    amount,
    dir: "in",
    status: "done",
    txId: d.txId
  });
  const spentToday = hist.filter(t => t.dir === "out" && new Date(t.ts).toDateString() === new Date().toDateString())
    .reduce((n, t) => n + Number(t.amount || 0), 0);
  S = normalizeLedger({
    session_id: "local-" + Date.now(),
    user: {name: depositInit?.userName || "Thiện Nhân", age: Number($("#ob-age")?.value) || 20,
      phone: ($("#ob-phone")?.value || "").trim()},
    persona: null, persona_name: "", mode_on: true,
    month_fund: amount, daily_cap: dailyCap,
    wallet_allowance: Math.min(dailyCap, amount), vault_locked: locked,
    spent_today: spentToday, history: hist, cat_spend: seedCatSpend(hist), categories: [], txId: d.txId,
    __processedTxIds: d.txId ? [d.txId] : []
  });
  // The verified bank debit is the source of truth. Persist before persona
  // selection so a reload mid-picker keeps the exact funded balance.
  persistLedger();
  // start() normally owns /api/onboard; here the verified bank debit is the
  // source of truth, so fill S directly and reuse its render path.
  renderHome();
  renderAllCharacterAvatars();
  show("s-persona");
  renderPersonas();
});

  // Kết nối luồng Sacombank -> Két (iOS shell) với sổ cái: message trực tiếp
  // hoặc pending localStorage đọc lúc boot/reload. Mọi đường đi qua một commit.
  window.addEventListener("message", (e) => {
    const d = e && e.data;
    if (!d || d.type !== "MOMON_BANK_TRANSFER") return;
    // Same-origin only. A message and the pending localStorage record describe the
    // same transfer; commitLedgerChange dedupes on txId so at most one commit lands.
    if (e.origin !== location.origin) return;
    applyBankTransfer(d);
  });
  function applyBankTransfer(d) {
    const amount = Math.max(0, Math.round(Number(d.amount) || 0));
    if (!amount) return;
    const st = ensureState();
    if (!st || st._fresh) {
      // chưa onboard: GIỮ pending, mở app để user hoàn tất onboarding rồi áp.
      try { localStorage.setItem("momon_pending_bank_transfer", JSON.stringify(d)); } catch (_) {}
      try { window.parent.postMessage({ type: "MOMON_OPEN_APP" }, "*"); } catch (_) {}
      return;
    }
    const txId = d.txId || `sbxfer-${d.ts || Date.now()}-${amount}`;
    const entry = commitLedgerChange({ amount, mode: "external", dir: "in",
      payee: "Nạp từ Sacombank", category: "topup", txId,
      note: d.note || "Chuyển từ Sacombank vào Két Momon", status: "done" });
    // Xoá pending kể cả khi txId đã có trong sổ (entry null) — pending cũ còn
    // nằm lại thì mỗi lần boot sẽ lại đọc và lại bắn banner lần nữa.
    try { localStorage.removeItem("momon_pending_bank_transfer"); } catch (_) {}
    if (entry) renderAllCharacterAvatars();
    // Báo ngược lên shell để applyDeposit CHỈ đồng bộ số dư Sacombank.
    try {
      window.parent.postMessage({ type: "MOMON_SACOMBANK_DEPOSITED", amount,
        newBalance: 0, entry: {
          title: "Chuyển vào Két sắt Momon", sub: "Đưa người giữ két hộ • Vừa xong",
          amount, type: "out", txId
        }, txId, confirmed: true }, "*");
    } catch (_) {}
  }
  function consumePendingBankTransfer() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem("momon_pending_bank_transfer") || "null"); } catch (_) {}
    if (!d || d.type !== "MOMON_BANK_TRANSFER") return;
    // Xoá TRƯỚC khi apply: app.html bridge có listener ghi lại pending khi
    // nhận message; nếu xoá sau sẽ bị ghi đè bởi chính message vừa xử lý.
    try { localStorage.removeItem("momon_pending_bank_transfer"); } catch (_) {}
    applyBankTransfer(d);
  }
  // Boot chậm: state có sẵn thì áp pending ngay để banner shell nhận xác nhận.
  if (S && !S._fresh) setTimeout(consumePendingBankTransfer, 0);
  window.applyBankTransfer = applyBankTransfer;
  window.consumePendingBankTransfer = consumePendingBankTransfer;
  document.addEventListener("DOMContentLoaded", () => setTimeout(consumePendingBankTransfer, 80));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) consumePendingBankTransfer(); });
  window.addEventListener("pageshow", () => setTimeout(consumePendingBankTransfer, 80));
  window.addEventListener("storage", (e) => {
    if (e && e.key === "momon_pending_bank_transfer" && e.newValue) consumePendingBankTransfer();
  });
  // Khi boot có sẵn state, đọc pending ngay (DOMContentLoaded có thể đã chạy
  // trước khi app.js nạp xong trong iframe).
  setTimeout(consumePendingBankTransfer, 180);

function renderPersonas() {
  // The persona screen is now the character-picker iframe (#picker-frame), so
  // #persona-grid is gone. Guard instead of throwing on every onboarding tap.
  const grid = $("#persona-grid");
  if (!grid) return;
  api("/api/personas", null, "GET").then((d) => {
    grid.innerHTML = d.items.map((p) => `
      <div class="p" data-id="${p.id}">
        <img src="${pAv(p.id)}" alt="">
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

/* Money inputs are formatted as "200.000" — Number("200.000") is 200, which is
   exactly how a 200.000 VND cap became "200 VND" end to end. Always strip
   the thousand separators before parsing. */
const moneyVal = (sel, fallback) => {
  const el = $(sel);
  const digits = String((el && el.value) || "").replace(/[^\d]/g, "");
  return Number(digits) || fallback;
};
$("#ps-go").onclick = () => {
  if (!persona) { toast("Chọn người giữ két trước đã nha!"); show("s-persona"); renderPersonas(); return; }
  const nm = $("#ps-name").value.trim() || "?";
  const go = $("#ps-go"); const oldTxt = go.textContent; go.textContent = "Đang mở két…"; go.disabled = true;
  start({
    name: $("#ob-name").value.trim() || "Thiện Nhân",
    age: Number($("#ob-age").value) || 20,
    gender: "male",
    phone: $("#ob-phone").value.trim(),
    persona, persona_name: $("#ps-name").value.trim() || "?",
    daily_cap: moneyVal("#ob-cap", 200000),
    month_fund: moneyVal("#ob-fund", 1700000),
  }).finally(() => { go.textContent = oldTxt; go.disabled = false; });
};
/* --- history helpers (declared early: renderHomeRecent uses txTime/txBucket) --- */
const TX_CAT_ICO = { food: "utensils", fun: "film", shopping: "shopping-bag",
  grocery: "shopping-bag", move: "car", transfer: "send", topup: "plus",
  income: "arrow-down", save: "star" };
const txBucket = (t) => {
  const c = t.category || "";
  // Điều phối nội bộ Ví ↔ Két: không phải thu nhập, không phải chi tiêu thực.
  if (t.dir === "internal" || c === "internal" || c === "allowance" || c === "save") return "internal";
  if (t.dir === "in" || t.kind === "topup" || c === "topup" || c === "income" || Number(t.amount) < 0) return "topup";
  if (/chuyển tiền|chuyen tien|transfer|người nhận|stk|tài khoản/i.test(
        `${t.note || ""} ${t.payee || ""} ${t.channel || ""}`)) return "transfer";
  if (c === "transfer") return "transfer";
  return "pay";
};
const txTime = (ts) => {
  const d = new Date(ts);
  if (isNaN(d)) return "";
  return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
};
const LOGO_BY_BANK = { vcb: "vcb.svg", vietcombank: "vcb.svg", mbbank: "mbbank.png",
  vietinbank: "vietinbank.png", bidv: "bidv.svg", acb: "acb.svg",
  techcombank: "techcombank.png", sacombank: "sacombank.png", vpbank: "vpbank.svg",
  vietqr: "vietqr.svg", momo: "momo.svg" };
const HR_MORE = () => { show("s-history"); renderHistory(); setT2("tx"); };
function renderQuickActions() {
  const wrap = $("#quick-actions");
  if (!wrap) return;
  const acts = [
    ["chuyen", "Chuyển tiền", openTransfer],
    ["nap", "Nạp tiền", () => openMoneySheet("nap")],
    ["qr", "Quét QR", () => openQR("scan")],
    ["history", "Lịch sử", HR_MORE],
  ];
  wrap.innerHTML = acts.map(([k, label], i) =>
    `<button data-qa="${k}" type="button"><span class="qa-ico">${ico(
      { chuyen: "send", nap: "plus", qr: "qr-code", history: "receipt" }[k])}</span>${label}</button>`).join("");
  $$("#quick-actions [data-qa]").forEach((el, i) => (el.onclick = acts[i][2]));
}

function renderHomeRecent() {
  const box = $("#home-recent-list");
  if (!box) return;
  const seed = [
    { name: "Quán cơm Bình Minh", sub: "VietQR · Ẩm thực", amount: 35000, logo: "vietqr.svg", color: "#FF7A45" },
    { name: "Shop Uy Tín", sub: "MB Bank · Mua sắm", amount: 120000, logo: "mbbank.png", color: "#9B5DE5" },
    { name: "Vietcombank", sub: "Chuyển tiền · ***6602", amount: 500000, logo: "vcb.svg", color: "#006B3E" },
  ];
  // Any spend that isn't a person-to-person transfer still carries the logo of
  // the rail it went through (VietQR for QR payments, else the MoMo mark).
  const hist = (S && Array.isArray(S.history)) ? S.history : [];
  const rows = hist.length
    ? hist.slice(0, 3).map((t) => {
      const m = S.categories.find((c) => c.id === t.category);
      // Logo priority: explicit bank on the record → category rail (QR/dining) → MoMo mark.
      const bank = t.bank || (/vietqr|qr/i.test(`${t.note || ""} ${t.channel || ""}`) ? "vietqr"
        : (m && m.id === "food" ? "vietqr" : null));
      return {
        name: t.payee || t.note || "Giao dịch",
        sub: [...new Set([m?.name || (bank ? `${bank.toUpperCase()} · Chuyển tiền` : "Chuyển tiền"), txTime(t.ts)].filter(Boolean))].join(" · "),
        amount: Math.abs(Number(t.amount) || 0),
        logo: t.bank_logo || LOGO_BY_BANK[bank] || "momo.svg",
        icon: TX_CAT_ICO[t.category] || "banknote",
        color: m?.color || "#A50064",
        inflow: txBucket(t) === "topup",
      };
    })
    : (S && Array.isArray(S.history) && S.history.length === 0
      ? [{ name: "Chưa có giao dịch nào hôm nay", sub: "Giao dịch của bạn sẽ hiện ở đây", amount: 0, logo: "", icon: "receipt", color: "#98A2B3", empty: true }]
      : seed);
  box.innerHTML = rows.slice(0, 3).map((r) => r.empty ? `
    <div class="hr-row hr-empty">
      <span class="hr-ico" style="background:${r.color}1F;color:${r.color}">${ico(r.icon)}</span>
      <div class="m"><b>${r.name}</b><small>${r.sub}</small></div>
    </div>` : `
    <div class="hr-row">
      ${r.logo ? logoImg(r.logo, r.name, "", r.color) : `<span class="hr-ico" style="background:${r.color}1F;color:${r.color}">${ico(r.icon || "banknote")}</span>`}
      <div class="m"><b>${r.name}</b><small>${r.sub}</small></div>
      <div class="amt num ${r.inflow ? "pos" : ""}">${r.inflow ? "+" : "-"}${fmt(r.amount)}</div>
    </div>`).join("");
}

$$("[data-back]").forEach((b) => (b.onclick = () => {
  const target = b.dataset.back;
  // Quay lại từ Onboard: nếu đã có state (đã đăng nhập) → hỏi đăng xuất thay vì đứng hình.
  if (target === "s-login" && S && !S._fresh) {
    if (window.confirm("Bạn có muốn đăng xuất không?")) {
      try {
        [STORAGE_KEY,"momon_custom_categories","momon_coach_done","vaultmate_selected_character","vm_display_name","momon_emotion_state","momon_vault_sulking_until","momon_home_scene_cfg","momon_linked_apps","momon_user_profile","momon_sacombank_state","momon_visit_stage","momon_known_merchants","momon_piggy_bank_state_v1"].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
      } catch (_) {}
      S = null; window.__vmCharacter = null;
      location.reload();
    }
    return;
  }
  window.MomonNav.back(target);
}));

async function start(payload) {
  try { localStorage.removeItem("momon_coach_done"); } catch (_) {}
  try {
    S = await api("/api/onboard", payload);
  } catch (e) {
    toast("Không kết nối được két — thử lại nhé!");
    console.error("[onboard]", e);
    return;
  }
  renderHome();
  renderAllCharacterAvatars();
  $("#greet-name").textContent = S.persona_name;
  quoteCtx = "greeting";
  sayType($("#greet-quote"), say("greeting"));
  $("#greet-body").className = "chat-body";
  $("#greet-body").innerHTML = S.chat.filter((m) => m.from === "ai")
    .map((m) => `<div class="bub ai">${m.text}</div>`).join("");
  $("#cat-chips").innerHTML = S.categories
    .map((c) => `<button style="background:${c.color}22;color:${c.color}">${catIco(c.id)} ${c.name}</button>`)
    .join("") + `<button style="background:#F1F2F5;color:#667085" aria-label="Thêm danh mục">${ico("plus")}</button>`;
  renderGreetChat();
  show("s-greet");
}
/* ---------------- greet screen chat UI ---------------- */
const GREET_CHIPS = ["Ví còn bao nhiêu?", "Xin thêm 100k", "Hạn mức hôm nay"];
let greetBusy = false;

function greetTime(ts) {
  const d = ts ? new Date(ts) : new Date();
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}
function escText(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function greetingBubble(m) {
  const text = typeof m.text === "string" ? m.text : "";
  if (!text) return "";
  const me = m.from === "user" || m.from === "me";
  const av = me ? "" : `<img class="gm-av" src="${pAv(S && S.persona)}" alt="">`;
  return `<div class="gm-row ${me ? "out" : "in"}">${av}
    <div class="gm-stack">
      <div class="bub ${me ? "me" : "ai"}">${escText(text)}</div>
      <time class="gm-time">${greetTime(m.ts)}</time>
    </div></div>`;
}
function scrollGreet() {
  const body = $("#greet-body");
  if (body) body.scrollTop = body.scrollHeight;
}
function renderGreetChat() {
  const body = $("#greet-body");
  if (!body) return;
  body.className = "chat-body greet-body";
  body.innerHTML = (S && S.chat ? S.chat : [])
    .filter((m) => m && m.kind !== "hold" && m.kind !== "scam_block" && m.kind !== "system_card")
    .filter((m) => m.from === "ai" || m.from === "user" || m.from === "me")
    .map(greetingBubble).join("");
  renderGreetChips();
  requestAnimationFrame(scrollGreet);
}
function renderGreetChips() {
  const box = $("#greet-quick");
  if (!box) return;
  box.innerHTML = GREET_CHIPS.map((label) =>
    `<button type="button" class="gq-chip" data-gq="${escText(label)}">${escText(label)}</button>`).join("");
  $$("#greet-quick [data-gq]").forEach((b) => {
    b.onclick = () => greetSend(b.dataset.gq);
  });
}
function greetTyping(on) {
  let t = $("#greet-body .bub.typing");
  if (on && !t) {
    const row = document.createElement("div");
    row.className = "gm-row in gm-typing-row";
    row.innerHTML = `<img class="gm-av" src="${pAv(S && S.persona)}" alt="">
      <div class="gm-stack"><div class="bub typing" aria-label="Đang soạn tin"><i></i><i></i><i></i></div></div>`;
    $("#greet-body").appendChild(row);
    scrollGreet();
  } else if (!on && t) {
    const row = t.closest(".gm-typing-row") || t;
    row.remove();
  }
}
async function greetSend(text) {
  const value = String(text || "").trim();
  if (!value || greetBusy || !S) return;
  greetBusy = true;
  const body = $("#greet-body");
  body.insertAdjacentHTML("beforeend", greetingBubble({ from: "user", text: value, ts: new Date().toISOString() }));
  greetTyping(true);
  $("#chat-input").value = "";
  scrollGreet();
  try {
    const r = await api("/api/chat", { text: value });
    S = r.state || S;
  } catch (e) {
    body.insertAdjacentHTML("beforeend", greetingBubble({
      from: "ai", text: "Em chưa kết nối được, anh thử lại một chút nha.", ts: new Date().toISOString(),
    }));
  } finally {
    greetTyping(false);
    greetBusy = false;
  }
  renderGreetChat(); renderHome();
}
$("#chat-send").onclick = () => greetSend($("#chat-input").value);
$("#chat-input").onkeydown = (e) => {
  if (e.key === "Enter") { e.preventDefault(); greetSend($("#chat-input").value); }
};
$("#gr-go").onclick = () => {
  show("s-home");
  renderHome();

};

/* ---------------- home ---------------- */
function todayOutTx() {
  const day = new Date().toDateString();
  const sx = (s) => {
    const id = JSON.stringify(s);
    return /(phá két|break.?vault|rút khẩn cấp)/i.test(id + " " + (s.payee || ""));
  };
  return (S && Array.isArray(S.history) ? S.history : []).filter(
    (t) => t && t.dir === "out" && !sx(t) && new Date(t.ts).toDateString() === day
  );
}
/* Cùng nguồn S.history nhưng lọc theo tháng hiện tại (dùng cho thanh tháng
   trong iframe Home). Chỉ lấy chi thật, bỏ chuyển khoản nội bộ & scam. */
function monthOutTx() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
  return (S && Array.isArray(S.history) ? S.history : []).filter((t) => {
    if (!t || t.dir !== "out" || t.status === "blocked_scam" || t.status === "internal" ||
        t.category === "internal" || t.category === "topup") return false;
    const ts = new Date(t.ts).getTime();
    return Number.isFinite(ts) && ts >= start && ts < end && Number(t.amount) > 0;
  });
}
function todayCategoryTotals() {
  const out = {};
  todayOutTx().forEach((t) => { const k = t.category || "other"; out[k] = (out[k] || 0) + Math.abs(Number(t.amount) || 0); });
  return out;
}
function syncHomeFrame(activeNav) {
  const f = $("#home-frame");
  const nav = activeNav || window.__vmScreen || "s-home";
  // A fresh shell (pre-onboarding) has zeroed totals: never let it overwrite
  // the iframe's 200.000 VND demo default with 0/undefined -> "200 VND".
  const fresh = !S || S._fresh;
  if (f && f.contentWindow && (S || fresh)) f.contentWindow.postMessage({
    type: "VM_SYNC_STATE",
    activeNav: nav === "s-home" ? "home" : nav === "s-history" ? ((S && S._t2) === "tx" ? "lich-su" : "chi-tieu") : nav === "s-qr" ? "quet-qr" : nav === "s-profile" ? "toi" : "home",
    state: fresh ? {
      daily_cap: 200000, spent_today: 0, wallet_allowance: 200000,
      vault_locked: 1500000, piggyBalance: 0, total_balance: 1700000,
      persona: null, persona_name: null, user_name: null, characterId: null,
      history: [], categories: [],
    } : {
      daily_cap: S.daily_cap, spent_today: spentTodayFromHistory(S),
      // Hạn mức tháng: ưu tiên monthly_cap, rồi month_fund (đúng nhãn tab Chi tiêu),
      // cuối cùng mới fallback hạn mức ngày × 30.
      monthly_cap: Number(S.monthly_cap) > 0 ? Number(S.monthly_cap)
        : (Number(S.month_fund) > 0 ? Number(S.month_fund) : Math.round((Number(S.daily_cap) || 0) * 30)),
      wallet_allowance: S.wallet_allowance, vault_locked: S.vault_locked,
      piggyBalance: Number(S.piggyBalance) || 0,
      total_balance: S.total_balance, persona: S.persona,
      persona_name: S.persona_name, user_name: S.user && S.user.name,
      characterId: (window.__vmCharacter && window.__vmCharacter.characterId) || null,
      mood: currentMood(),
      // frame tự tính thanh "Hôm nay" từ history (loại income/internal, chỉ
      // lấy ts hôm nay) nên không bao giờ thấy 1.307.000/200.000 hay 1 bar ₫.
      // Riêng thanh tháng cần history CẢ THÁNG -> gửi thêm monthHistory.
      history: todayOutTx(),
      monthHistory: monthOutTx(),
      categories: S.categories || [],
    }
  }, "*");
}

/* Đẩy số dư 3 ngăn xuống iframe Heo Đất (nguồn: sổ chung của Momon). */
function syncPiggyFrame() {
  const f = $("#heo-dat-frame");
  if (!f || !f.contentWindow) return;
  const fresh = !S || S._fresh;
  f.contentWindow.postMessage({
    type: "MOMON_STATE_SYNC",
    daily: fresh ? 200000 : Number(S.wallet_allowance) || 0,
    safe: fresh ? 1500000 : Number(S.vault_locked) || 0,
    piggyBalance: fresh ? 0 : Number(S.piggyBalance) || 0,
    lastSmashAt: fresh ? null : (S.piggyLastSmashAt ?? null),
    smashCount: fresh ? 0 : Number(S.piggySmashCount) || 0,
    history: (S?.history || []).filter(tx=>tx.piggyType).slice(0,30).map(tx=>({id:tx.id,type:tx.piggyType,amount:tx.amount,title:tx.payee,ts:Date.parse(tx.ts)})),
  }, location.origin);
}
window.syncPiggyFrame = syncPiggyFrame;

function renderHome() {
  if (!S) return;
  // MỘT nguồn "đã chi tháng này": dùng monthOutTx() cho cả Home, #s-vault
  // (bản Pro tự đọc S.spent_month) và iframe Home (monthHistory).
  S.spent_month = monthOutTx().reduce((n, t) => n + Math.abs(Number(t.amount) || 0), 0);
  renderChatHUD();
  const hn = $("#h-name"); if (hn) hn.textContent = S.user.name;
  const vp = $("#v-pname"); if (vp) vp.textContent = S.persona_name;
  renderBalance();
  renderHomeRecent();
  renderVault();
  renderCharacter();
  renderAllCharacterAvatars();
  // Home is now #home-frame (/momo/home-view.html); its own engine boots
  // inside the iframe, so only the ledger state crosses the boundary.
  syncHomeFrame();
  // Widget iOS hồ sơ Tôi: ví/két/nhân vật/cảm xúc mới nhất sau mỗi render.
  syncWidgetState();
  notifyShellChat();
  if (window.__vmScreen === "s-home" && !S._fresh && S.persona && S.user?.name) {
    try {
      const selected = JSON.parse(localStorage.getItem("vaultmate_selected_character") || "null");
      if (localStorage.getItem("momon_intro_done") === "1" && selected?.characterId &&
          localStorage.getItem("momon_home_entered") !== "1") {
        localStorage.setItem("momon_onboarded", "1");
        localStorage.setItem("momon_home_entered", "1");
        if (window.parent !== window) window.parent.postMessage({type:"MOMON_CHAT_UNLOCKED"}, location.origin);
      }
    } catch (_) {}
  }
}

/* ---------- New home: mood canvas + chip + speech + budget segments ---------- */
let homeRig = null;
function homeMood() { return currentMood(); }
const MOOD_LABEL = { happy: "Trong hạn mức", warning: "Sắp hết hạn mức", angry: "Sắp vượt trần!", crying: "Đã dùng hết hạn mức" };
function renderHomeMood() {
  const m = homeMood();
  const map = { happy: "happy", warning: "careful", angry: "angry", crying: "sad" };
  ["happy", "careful", "angry", "sad"].forEach((k) => {
    const el = $("#bg-" + k);
    if (el) el.classList.toggle("on", map[m] === k);
  });
  const chip = $("#mood-chip-mini");
  if (chip) { chip.textContent = MOOD_LABEL[m]; chip.className = "mood-chip " + map[m]; }
  const rem = $("#header-remaining");
  if (rem) rem.textContent = fmt(Math.max(S.wallet_allowance, 0));
  const w = $("#wallet-balance-text");
  if (w) w.textContent = balanceHidden ? "•••••• VND" : fmt(S.wallet_allowance);
  // character mood + speech
  const svg = $("#home-character-svg");
  if (window.VaultCharacterRig && svg) {
    homeRig = mountPersonaRig("home", svg, S.persona, homeRig);
    if (homeRig) homeRig.setMood(m);
    const ctx = moodCtx();
    const q = window.personaQuote ? personaQuote(S.persona, ctx, lastQuote) : "";
    if (q) { lastQuote = q; if (homeRig && homeRig.speak) homeRig.speak($("#speech-text"), q); }
  }
  // Cảm xúc đổi (home-engine / emotion engine) -> widget cập nhật theo.
  syncWidgetState();
}
function renderBudgetSegments() {
  const cap = S.daily_cap || 1;
  const segs = $("#budget-segs");
  if (!segs) return;
  // gom chi theo danh mục hôm nay
  const today = (S.history || []).filter((h) => !h.day || h.day === S.day);
  const byCat = {};
  today.forEach((h) => { byCat[h.category] = (byCat[h.category] || 0) + (h.amount || 0); });
  const entries = Object.entries(byCat).filter(([, v]) => v > 0);
  let html = "";
  entries.forEach(([k, v], i) => {
    const meta = (S.categories || []).find((c) => c.id === k) || { color: "#98A2B3", name: "Khác" };
    const w = Math.max(Math.min((v / cap) * 100, 100), 1.2);
    html += `<div class="budget-seg" data-cat="${k}" style="width:${w}%;background:${meta.color}" role="button" tabindex="0" aria-label="${meta.name}"></div>`;
  });
  segs.innerHTML = html || `<div style="flex:1;display:flex;align-items:center;padding-left:10px;font-size:10.5px;color:var(--ink3);font-weight:600">Chưa chi gì — cứ từ từ!</div>`;
  $("#daily-cap-label").textContent = `Hạn mức ${fmt(cap)}`;
  $$("#budget-segs .budget-seg").forEach((el) => {
    el.onclick = (ev) => { ev.stopPropagation(); openSegmentPopover(el); };
  });
  const segPop = $("#segment-popover"); if (segPop) segPop.classList.remove("open");
}
function openSegmentPopover(el) {
  const k = el.dataset.cat;
  const cap = S.daily_cap || 1;
  const meta = (S.categories || []).find((c) => c.id === k) || { color: "#98A2B3", name: "Khác", icon: "banknote" };
  const today = (S.history || []).filter((h) => (h.category === k) && (!h.day || h.day === S.day));
  const amt = today.reduce((a, h) => a + (h.amount || 0), 0);
  const lastTx = today[today.length - 1] || {};
  $$("#budget-segs .budget-seg").forEach((x) => x.classList.toggle("seg-active", x === el));
  $("#pop-dot").style.background = meta.color;
  $("#pop-title").textContent = meta.name;
  $("#pop-percent").textContent = ((amt / cap) * 100).toFixed(1) + "%";
  $("#pop-amount").textContent = fmt(amt);
  $("#pop-cap-note").textContent = "/ " + fmt(cap);
  $("#pop-detail").textContent = lastTx.payee ? `Giao dịch gần nhất: ${lastTx.payee} — ${fmt(lastTx.amount)}` : "Chạm ra ngoài để đóng";
  const pop = $("#segment-popover");
  pop.classList.add("open");
  const track = $("#budget-bar-track").getBoundingClientRect();
  const seg = el.getBoundingClientRect();
  $("#popover-arrow").style.left = Math.max(24, Math.min(track.width - 24, seg.left - track.left + seg.width / 2)) + "px";
}
document.addEventListener("click", (e) => {
  const pop = $("#segment-popover");
  if (pop && pop.classList.contains("open") && !e.target.closest(".budget-seg") && !e.target.closest(".segment-popover")) {
    pop.classList.remove("open");
    $$("#budget-segs .budget-seg").forEach((x) => x.classList.remove("seg-active"));
  }
});

function renderBalance() {
  const h = balanceHidden;
  // Hidden balances keep the VND unit too, so no bare "đ" ever reaches the UI.
  const hidden = "•••••• VND";
  const my = h ? hidden : fmt(S.wallet_allowance);
  const vault = h ? hidden : fmt(S.vault_locked != null
    ? S.vault_locked
    : (Number(S.total_balance) || 0) - (Number(S.wallet_allowance) || 0));
  const total = h ? hidden : fmt(S.total_balance);
  // Markup has changed shape over time (#v-my used to be a <b>, is now a hidden
  // input; the eye toggle moved from #v-eye to #btn-toggle-eye). Write to
  // whichever nodes exist so a redesign can never blank the balances.
  const put = (sel, val) => {
    const el = $(sel);
    if (!el) return;
    if (el.tagName === "INPUT") el.value = val;
    else el.textContent = val;
  };
  put("#v-my", my);
  put("#v-vault", vault);
  put("#v-total", total);
  put("#wallet-balance-text", my);
  const eye = $("#v-eye") || $("#btn-toggle-eye");
  if (eye) {
    eye.innerHTML = h ? SVG_EYE_OFF : SVG_EYE;
    eye.style.opacity = h ? .4 : .9;
  }
}

function renderToday() {
  const total = S.daily_cap || 1;
  const left = Math.max(S.wallet_allowance, 0);
  const ratio = left / total;
  const cls = ratio > 0.5 ? "" : ratio > 0.2 ? "warn" : "crit";
  // Cùng một nguồn "đã chi tháng này" cho mọi màn: dùng monthOutTx() thay vì
  // filter riêng (trước đây #s-vault sót các khoản cùng tháng như 32k Di chuyển).
  const monthOut = monthOutTx().reduce((n, t) => n + Math.abs(Number(t.amount) || 0), 0);
  const cats = Object.entries(todayCategoryTotals());
  let html = `<div class="bar-seg bar-left ${cls}" style="width:${Math.max(Math.min(ratio * 100, 100), 0)}%"></div>`;
  cats.forEach(([k, v]) => {
    const m = S.categories.find((c) => c.id === k) || { color: "#98A2B3" };
    const w = Math.max(Math.min((v / total) * 100, 100), 0);
    if (w > 0) html += `<div class="bar-seg" style="width:${w}%;background:${m.color};opacity:.85"></div>`;
  });
  const bar = $("#bar");
  if (bar) bar.innerHTML = html;
  const amt = $("#t-amt");
  if (amt) amt.textContent = `Còn lại: ${fmt(left)}`;
  const legend = $("#legend");
  if (legend) legend.innerHTML = cats.map(([k, v]) => {
      const m = S.categories.find((c) => c.id === k) || { color: "#98A2B3", name: k };
      return `<span><i style="background:${m.color}"></i>${m.name} ${fmt(v)}</span>`;
    }).join("");
}

function renderIcons() {
  const pn = S.persona_name || "?";
  // All eight tiles use the inline Lucide sprite — no PNG/emoji shortcuts.
  const items = [
    ["nap", "Nạp vào Ví", "wallet", ""],
    ["rut", "Rút tiền", "arrow-down", "alt"],
    ["chuyen", "Chuyển tiền", "send", ""],
    ["vault", "Két sắt", "lock", "hot"],
    ["data", "Nạp Data", "smartphone", "alt"],
    ["save", "Tiết kiệm", "star", ""],
    ["sp", "Quản lý chi tiêu", "trending-up", "alt"],
    ["off", S.mode_on ? "Tạm tắt bảo vệ" : "Bật bảo vệ", S.mode_on ? "pause" : "play", "off"],
  ];
  const grid = $("#icon-grid");
  if (!grid) return;
  grid.innerHTML = items.map(([k, label, icon, cls]) =>
    `<div class="gi ${cls}" data-k="${k}" role="button" tabindex="0">
      ${ico(icon)}<span>${label}</span></div>`).join("");
  $$("#icon-grid .gi").forEach((el) => {
    el.onclick = () => {
      const k = el.dataset.k;
      if (k === "vault") return show("s-vault");
      if (k === "sp") { show("s-history"); setT2("sp"); return; }
      if (k === "off") return toggleMode();
      if (k === "chuyen") return openTransfer();
      if (k === "data") return openPhone("data");
      // invisible overlay, capture-phase vẫn nhận click trước khi handler khác kịp mở sheet.
      if (k === "nap") return openMoneySheet("nap");
      if (k === "rut" || k === "save") return openMoneySheet(k);
      openSheet(k);
    };
  });
}

function renderVault() {
  const vst = ensureState();
  const vname = activePersonaName();
  const vtn = $("#vt-name"); if (vtn) vtn.textContent = `Két sắt • ${vname}`;
  const vaultBalance = Number(vst.vault_locked != null
    ? vst.vault_locked
    : (Number(vst.total_balance) || 0) - (Number(vst.wallet_allowance) || 0));
  const put = (sel, v) => { const el = $(sel); if (el) el.textContent = v; };
  put("#vt-left", fmt(vaultBalance));
  const dl = Number(S.days_left) > 0 ? Number(S.days_left) : daysLeftInMonth();
  put("#vt-days", `còn ${dl} ngày trong tháng`);
  put("#vt-cap", fmt(vst.daily_cap));
  put("#vt-my", fmt(vst.wallet_allowance));
  // "Đã chi tháng này" phải dùng CHUNG hàm monthOutTx() với thanh tháng ở Home.
  // Dùng vst.spent_month (không bao giờ được tính) làm sót 32k Di chuyển.
  const monthOut = monthOutTx().reduce((n, t) => n + Math.abs(Number(t.amount) || 0), 0);
  put("#vt-spent", fmt(monthOut));
  // Két cạn: cho khóa lại (MODE on:true là action có thật trong momo-vault.ts).
  let relock = $("#vt-relock");
  if (vaultBalance <= 0) {
    if (!relock) {
      relock = document.createElement("button");
      relock.type = "button"; relock.id = "vt-relock"; relock.className = "btn primary";
      relock.style.cssText = "width:100%;margin-top:12px";
      relock.textContent = "Khóa két lại";
      relock.onclick = async () => {
        relock.disabled = true;
        try {
          S = await api("/api/mode", { on: true });
          toast("Đã khóa két lại");
          renderVault(); renderHome();
        } catch (e) {
          relock.disabled = false;
          toast("Không khóa két được — thử lại");
          console.error("[vt-relock]", e);
        }
      };
      const host = $("#vt-spent").closest(".card");
      if (host && host.parentNode) host.parentNode.insertBefore(relock, host.nextSibling);
      else $("#s-vault .scroll").appendChild(relock);
    }
    relock.classList.remove("hide");
  } else if (relock) relock.classList.add("hide");
  const kp = $("#vt-keeper");
  // Chỉ còn <img> (chưa có nhân vật / registry) mới cần đổi src PNG.
  if (kp && kp.tagName.toLowerCase() === "img" && !kp.classList.contains("avatar-svg") && kp.getAttribute("src") !== pFull(S.persona)) kp.src = pFull(S.persona);
  renderAllCharacterAvatars();
  quoteCtx = walletCtx();
  sayType($("#vt-quote"), say(quoteCtx));
  /* Nút Mở khóa két khẩn cấp (đỏ) — chỉ hiện khi còn tiền trong két */
  let bk = $("#vt-brk-btn");
  if (!bk) {
    bk = document.createElement("button");
    bk.id = "vt-brk-btn";
    bk.className = "btn danger-brk";
    bk.style.cssText = "margin-top:12px";
    bk.innerHTML = ico("unlock") + " Mở khóa két khẩn cấp";
    const host = $("#s-vault .scroll") || $("#s-vault");
    if (host) host.appendChild(bk);
    bk.onclick = () => openBreakVaultSheet();
  }
  bk.style.display = vaultBalance > 0 ? "" : "none";
}

async function toggleMode() {
  S = await api("/api/mode", { on: !S.mode_on });
  renderHome();
}

[$("#v-eye"), $("#btn-toggle-eye")].filter(Boolean).forEach((b) => {
  // The eye toggle moved to #btn-toggle-eye in the redesign (wired in homeChrome);
  // guard so an older cached index.html without it can't throw at load.
  { const eye = $("#v-eye"); if (eye) eye.onclick = () => { balanceHidden = !balanceHidden; renderBalance(); }; }
});

/* ---------------- chat: morph open/close ---------------- */
function headCenter() {
  const ph = $("#phone").getBoundingClientRect();
  const r = $("#chathead").getBoundingClientRect();
  return { x: r.left - ph.left + r.width / 2, y: r.top - ph.top + r.height / 2 };
}

function openChat() {
  if (document.documentElement.classList.contains("in-ios-shell") && parent !== window) {
    notifyShellChat("MOMON_OPEN_CHAT");
    return;
  }
  chOpenPopover();
}
function openChatLegacy() {
  chatOpen = true;
  const { x, y } = headCenter();
  const m = $("#msgr");
  m.style.setProperty("--cx", x + "px");
  m.style.setProperty("--cy", y + "px");
  m.classList.remove("hide", "closing");
  void m.offsetWidth;
  m.classList.add("opening");
  m.addEventListener("animationend", () => m.classList.remove("opening"), { once: true });
  setChatHeadVisible(false);
  $("#m-quick").innerHTML = [`${ico("utensils")} Ăn uống`, `${ico("shopping-bag")} Tạp hóa/Đồ bé`, `${ico("shopping-bag")} Đơn Shopee`, `${ico("car")} Di chuyển`]
    .map((q) => `<button data-q="${q}">${q}</button>`).join("");
  $$("#mp-quick button").forEach((b) => (b.onclick = () => send(b.dataset.q)));
  renderChat();
}

function closeChat() { chClosePopover(); }
{ const mc = $("#msgr-close"); if (mc) mc.onclick = closeChat; }
// #ask-open was replaced by #chat-open-pill in the home redesign (wired in
// homeChrome); guard so a cached index.html without it can't throw at load.
{ const ask = $("#ask-open"); if (ask) ask.onclick = openChat; }

function chatAtTail(body) { return !body.childElementCount || body.scrollHeight - body.clientHeight - body.scrollTop <= 32; }
function renderChat() {
  const st = ensureState();
  renderChatHUD();
  window.MomonChat?.sync();
  const html = st.chat.map((m) => {
    const widget = window.MomonChat?.render(m, S);
    if (widget) return widget;
    if (m.kind === "scam_block") {
      return `<div class="bub card-b danger">
        <div class="cb-t">${ico("x")} Chặn giao dịch — nguy cơ lừa đảo</div>
        <div class="cb-a"><span>${fmt(m.amount)}</span>${ico("arrow-up-right","arw")}<span>${m.payee}</span></div>
        <ul>${(m.reasons || []).map((r) => `<li>${r}</li>`).join("")}</ul>
        <button class="cb-act" data-act="risk">Xem chi tiết rủi ro</button></div>`;
    }
    if (m.kind === "hold") {
      return `<div class="bub card-b">
        <div class="cb-t">${ico("pause")} Chờ người giữ két duyệt</div>
        <div class="cb-a"><span>${fmt(m.amount)}</span>${ico("arrow-up-right","arw")}<span>${m.payee}</span></div>
        <div class="muted">Vượt hạn mức hôm nay (${fmt(S.wallet_allowance)}).</div>
        <button class="cb-act" data-act="ask">Xin duyệt</button></div>`;
    }
    if (m.kind === "system_card") {
      return `<div class="bub card-b ok">
        <div class="cb-t">${ico("check")} ${m.status === "auto_approved" ? "Tự động duyệt" : "Đã giải trình"}</div>
        <div class="cb-a"><span>${fmt(m.amount)}</span>${ico("arrow-up-right","arw")}<span>${m.payee}</span></div>
        <div class="muted">${m.text}</div></div>`;
    }
    return `<div class="bub ${m.from === "ai" ? "ai" : "me"}">${window.MomonChat ? MomonChat.escape(m.text) : m.text}</div>`;
  }).join("");
  ["#m-body", "#mp-body"].forEach(sel => { const b = $(sel); if (b) { const top = b.scrollTop, follow = chatAtTail(b);
    b.className = "chat-body"; b.innerHTML = html; b.scrollTop = follow ? b.scrollHeight : top; } });
  // Merchant inquiry là hỏi ĐƯƠNG SỐ, phải mở ngay phòng chat để 6 chip hiện ra
  // (nếu không chathead chỉ nháy đỏ, user không thấy gì khi đang ở #s-receipt).
  if (st.pendingMerchantInquiry && typeof CH !== "undefined" && !CH.open && !chatOpen) {
    try { openChat(); } catch (_) {}
  }
  $$("#m-body [data-act], #mp-body [data-act]").forEach((b) => {
    b.onclick = () => {
      if (b.dataset.act === "ask") send("Xin thêm 500.000 VND hạn mức");
      else openSheet("risk");
    };
  });
  window.MomonChat?.sync();
  const unread = st.chat.filter((m) => m.from !== "user").length;
  $("#ch-badge").textContent = Math.min(unread, 9);
  $("#ch-badge").classList.toggle("hide", unread === 0 || chatOpen);
  window.MomonChat?.sync();
}

function vmEmotionCtx() {
  const vc = window.__vmCharacter;
  return {
    persona: (vc && vc.characterId) || (S && S.persona) || "girlfriend",
    persona_name: (S && S.persona_name) || (vc && vc.name) || "?",
    user_name: (S && S.user && S.user.name) || "bạn",
    wallet_allowance: (S && S.wallet_allowance) || 0,
    // Without this the local reply engine cannot tell an empty vault from an
    // unknown one, and would keep promising grants it cannot honour.
    vault_locked: (S && S.vault_locked) || 0,
    daily_cap: (S && S.daily_cap) || 200000,
    spent_today: (S && S.spent_today) || 0,
    piggy_balance: (S && S.piggyBalance) || 0,
    trust: trustScoreNow(),
    linked_apps: linkedAppsSnapshot(),
    orders: linkedOrdersSnapshot(),
    today_spending: todaySpendingSnapshot()
  };
}

/* ---- Trạng thái thật gửi kèm mỗi lượt chat: chỉ đọc, chỉ dữ liệu đã được cấp quyền. */
function trustScoreNow() {
  try {
    const t = window.MomonEmotion && MomonEmotion.getState
      ? Number(MomonEmotion.getState().trustScore) : 70;
    return Number.isFinite(t) ? Math.max(0, Math.min(100, Math.round(t))) : 70;
  } catch (_) { return 70; }
}
function linkedAppsSnapshot() {
  const raw = (typeof loadLinkedApps === "function") ? loadLinkedApps() : {};
  const out = {};
  ["shopee", "tiktok", "sms", "zalo", "facebook"].forEach(id => { out[id] = raw[id] === true; });
  return out;
}
/* Đơn hàng chỉ được gửi lên khi app tương ứng đã được liên kết. */
function linkedOrdersSnapshot() {
  const perms = linkedAppsSnapshot();
  let list = [];
  try {
    if (window.IOSAppsPack && typeof window.IOSAppsPack.getOrders === "function") list = window.IOSAppsPack.getOrders() || [];
    else list = JSON.parse(localStorage.getItem("momon_real_orders") || "[]") || [];
  } catch (_) { list = []; }
  if (!Array.isArray(list)) return [];
  return list
    .filter(o => o && perms[o.platform === "tiktok" ? "tiktok" : "shopee"])
    .slice(0, 6)
    .map(o => ({
      app: o.platform === "tiktok" ? "tiktok" : "shopee",
      code: String(o.trackingCode || "").slice(0, 40),
      status: String(o.statusText || o.status || "").slice(0, 40),
      cod: Math.max(0, Math.round(Number(o.codAmount) || 0)),
      paid: (Number(o.codAmount) || 0) === 0 || o.paid === true,
      merchant: String(o.shopName || o.productName || "").slice(0, 60)
    }))
    .filter(o => o.code);
}
/* Chi tiêu hôm nay: chỉ các dòng thật sự rời ví (dir:"out"), không tính nạp Két. */
function todaySpendingSnapshot() {
  const today = new Date().toDateString();
  return ((S && S.history) || [])
    .filter(tx => tx && tx.dir === "out" && tx.ts && new Date(tx.ts).toDateString() === today)
    .slice(0, 8)
    .map(tx => ({
      payee: String(tx.payee || "").slice(0, 60),
      amount: Math.max(0, Math.round(Number(tx.amount) || 0)),
      category: String(tx.category || "").slice(0, 30)
    }));
}
function vmApplyEmotionReply(text, replyObj) {
  if (!S) S = { chat: [], history: [], wallet_allowance: 200000, vault_locked: 1500000, total_balance: 1700000, daily_cap: 200000, spent_today: 0 };
  S.chat = S.chat || [];
  const parsed = window.MomonEmotion ? window.MomonEmotion.parseMoodTag(replyObj.text) : { mood: replyObj.mood || null, cleanText: replyObj.text };
  S.chat.push({ from: "user", kind: "text", text, ts: new Date().toISOString() });
  S.chat.push({ from: "ai", kind: "text", text: parsed.cleanText, ts: new Date().toISOString() });
  if (window.MomonChat) MomonChat.decorate(text, replyObj, S);
  const targetMood = parsed.mood || replyObj.mood || currentMood();
  if (targetMood && window.MomonEmotion) {
    const em = window.MomonEmotion.getState();
    let changed = em.currentMood !== targetMood;
    if (changed) em.currentMood = targetMood;
    // Tin cậy không được đứng yên: phạt nhẹ khi lặp lý do/spam, thưởng nhẹ khi chặn lừa đảo.
    const prevTrust = Number(em.trustScore) || 70;
    let nextTrust = prevTrust;
    if (window.__momonLastExcuse && window.__momonLastExcuse.isRepeatedExcuse) nextTrust -= 4;
    if (replyObj && replyObj.isScam === true) nextTrust += 2; // dừng đúng, không chuyển tiền
    nextTrust = Math.max(0, Math.min(100, nextTrust));
    if (nextTrust !== prevTrust) { em.trustScore = nextTrust; changed = true; }
    if (changed) window.MomonEmotion.saveState(em);
  }
  const hs = $("#s-home"); if (hs && targetMood) hs.dataset.mood = targetMood;
  // Cảm xúc đổi qua chat -> đồng bộ widget.
  syncWidgetState();
  if (!chatOpen) window.VaultMateChatHead?.notify(parsed.cleanText,targetMood);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
}
function takeDraft(input) {
  if (!input) return;
  input.value = "";
  input.dispatchEvent(new input.ownerDocument.defaultView.Event("input", { bubbles:true }));
}
async function send(text, input = null) {
  // Câu trả lại tiền cho người giữ két ("a trả e 200k nhé") được chặn tại đây,
  // trước cả costReply/LLM: mở sheet xác nhận dùng chung với màn Chuyển tiền.
  if (maybeInterceptKeeperReturn(text)) { takeDraft(input); return true; }
  // Câu trả lời cho câu hỏi "chỗ lạ" được xử lý tại chỗ, không gọi LLM.
  if (S && S.pendingMerchantInquiry && answerMerchantCategory(text)) {
    takeDraft(input);
    renderChat();
    return true;
  }
  if (!text.trim() || !S) return;
  if (window.MomonChat) return MomonChat.submit(text, t => sendCore(t, input), () => takeDraft(input));
  takeDraft(input);
  return sendCore(text, input);
}
let momonSendError = null;
function renderMomonSendError() {
  $$ ('[data-chat-error]').forEach(e => e.remove());
  if (!momonSendError) return;
  const body = CH.open ? $("#mp-body") : $("#m-body");
  if (!body) return;
  const alert = document.createElement("div");
  alert.dataset.chatError = ""; alert.className = "mc-transport-error"; alert.setAttribute("role", "alert");
  const message = document.createElement("p"); message.textContent = momonSendError.message;
  const retry = document.createElement("button"); retry.type = "button"; retry.dataset.chatRetry = ""; retry.textContent = "Thử gửi lại";
  retry.onclick = () => send(momonSendError.text);
  const follow = chatAtTail(body);
  alert.append(message, retry); body.appendChild(alert); if (follow) body.scrollTop = body.scrollHeight;
}
async function sendCore(text, input = null) {
  if (!text.trim() || !S) return;
  momonSendError = null; renderMomonSendError();
  const body = (typeof CH!=="undefined" && CH.open && $("#mp-body")) ? $("#mp-body") : $("#m-body");
  const outgoing = document.createElement("div");
  outgoing.className = "bub me";
  outgoing.textContent = text;
  const pending = body.querySelector(".bub.typing") || document.createElement("div");
  if (!pending.parentNode) {
    pending.className = "bub ai typing";
    pending.setAttribute("aria-label", "Đang soạn tin");
    pending.append(...Array.from({ length: 3 }, () => document.createElement("i")));
  }
  const follow = chatAtTail(body);
  body.append(outgoing, pending);
  if (follow) body.scrollTop = body.scrollHeight;

  try {
    const reply = await requestMomonReply(text);
    // Guard duplicate_need_after_confirmed_partial: sau khi đã duyệt một phần,
    // LLM có thể vẫn trả "cần thêm/100k đổ xăng" cho cùng một lý do. Không
    // decorate thêm thẻ thương lượng mới, không phạt TrustScore oan.
    const dupNeedAfterPartial = (() => {
      const ch = (S && S.chat) || [];
      const donePartials = ch.filter((m) => m && m.kind === "negotiation" && m.done && Number(m.confirmed) > 0);
      if (!donePartials.length || !(reply && reply.approved_amount > 0)) return false;
      const need = noAccent(String(text || ""));
      return donePartials.some((m) => {
        const reason = noAccent(String(m.note || m.reason || m.requestNote || ""));
        return reason && reason.length >= 6 && need.includes(reason.slice(0, 12));
      }) || /(xin thêm|them 100k|100k đổ xăng|100k do xang|vẫn cần|van can|chưa đủ|chua du)/i.test(need);
    })();
    if (dupNeedAfterPartial) {
      // Chỉ ghi tin nhắn, KHÔNG decorate (không sinh thẻ thương lượng mới,
      // không chạy phạt/chuyển tin cậy của vmApplyEmotionReply).
      const parsed = window.MomonEmotion ? window.MomonEmotion.parseMoodTag(reply.text) : { cleanText: reply.text };
      S.chat = S.chat || [];
      S.chat.push({ from: "user", kind: "text", text, ts: new Date().toISOString() });
      S.chat.push({ from: "ai", kind: "text", text: parsed.cleanText || reply.text, ts: new Date().toISOString() });
    } else {
      vmApplyEmotionReply(text, reply);
    }
    persistLedger();
  } catch (err) {
    momonSendError = {text, message:err.message || "Không kết nối được người giữ két. Chưa có tiền nào được chuyển."};
    if (input && !input.value) input.value = text;
  } finally {
    pending.remove();
  }
  renderChat(); renderHome(); renderMomonSendError();
}
function vmActiveInput(){ return (typeof CH!=="undefined" && CH.open) ? $("#mp-input") : $("#m-input"); }
$("#m-send").onclick = () => { const i=vmActiveInput(); if(i) send(i.value, i); };
$("#m-input").onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send($("#m-input").value, $("#m-input")); } };

/* ---------------- chat preview, one geometry owner ---------------- */
function scheduleChatIntroduction() {
  if (!S || S._fresh || chatIntroTimer || (S && S.pendingMerchantInquiry)) return;
  chRest();
  if (S.chatIntroSeen) return;
  chatIntroTimer = setTimeout(() => {
    chatIntroTimer = null;
    if (!S || $("#s-home").classList.contains("hide")) return;
    S.chatIntroSeen = true;
    const teaserMap = { wife:"Nhắn với em ở bong bóng này nhé!", husband:"Nhắn với anh ở bong bóng này nhé!", mom:"Ra thưa với mẹ ở bong bóng này nhé!", dad:"Nhắn với ba ở bong bóng này nhé!", girlfriend:"Nhắn với em ở bong bóng này nhé!", boyfriend:"Nhắn với anh ở bong bóng này nhé!", secretary:"Nhắn với tôi ở bong bóng này nhé!", co_van:"Nhắn với tôi ở bong bóng này nhé!", duck:"Quạc, nhắn với tớ ở bong bóng này nhé!", meo_than_tai:"Nhắn với tớ ở bong bóng này nhé!", ba:"Nhắn với ba ở bong bóng này nhé!" };
    const text = teaserMap[(S && S.persona) || ""] || "Nhắn với người giữ két ở bong bóng này nhé!";
    S.chat.push({from:"ai",kind:"text",text,ts:new Date().toISOString()});
    persistLedger();
    setChatHeadVisible(!CH.hidden && !CH.open);
    if (!CH.open) window.VaultMateChatHead.notify(text,"happy");
  }, 4000);
}
function positionChatPreview() {
  const t = $("#ch-teaser"), head = $("#chathead"), phone = $("#phone");
  if (!t || !head || t.classList.contains("hide")) return;
  const size = head.offsetWidth || 40, pw = phone.clientWidth, ph = phone.clientHeight;
  const right = pw - CH.x - size, left = CH.x;
  const direction = left >= right ? "left" : "right";
  const room = Math.max(left,right)-18;
  t.className = "teaser " + direction;
  t.style.width = Math.min(220,Math.max(0,room)) + "px";
  const height = t.offsetHeight;
  const top = Math.max(10-CH.y,Math.min(size/2-height/2,ph-10-CH.y-height));
  t.style.top = top + "px";
  t.style.setProperty("--tail-y", Math.max(8,Math.min(height-8,size/2-top))+"px");
}
function showTeaser(text) {
  const t = $("#ch-teaser");
  if (!t || !text || CH.open) return;
  t.replaceChildren(); const label=document.createElement("span"); label.className="teaser-text"; label.textContent=text; t.appendChild(label); t.title = text;
  t.classList.remove("hide");
  positionChatPreview();
  clearTimeout(teaserTimer);
  teaserTimer = setTimeout(() => t.classList.add("hide"), 6000);
}
window.addEventListener("resize", positionChatPreview);

/* ---------------- sheet ---------------- */
function openSheet(kind) {
  const titles = {
    nap: `Nạp tiền vào ví cho ${S.persona_name}`, rut: "Rút từ ví của tôi", chuyen: "Chuyển tiền",
    data: "Nạp Data", save: "Tiết kiệm", risk: "Chi tiết rủi ro",
  };
  $("#sheet-body").innerHTML = `
    <h3 style="margin:0 0 4px;font-size:16px">${titles[kind] || "Chi tiết"}</h3>
    <p class="muted" style="margin:0 0 14px">${kind === "risk"
      ? "Các tín hiệu bất thường đã được kiểm tra bởi lá chắn an toàn Momon."
      : "Số dư chỉ trừ một lần cho mỗi giao dịch."}</p>
    ${kind === "risk"
      ? `<div class="card" style="box-shadow:none;background:#FAFBFC">
           <b style="font-size:13px">Tín hiệu đã đối chiếu</b>
           <ul class="muted" style="line-height:1.6;padding-left:18px">${
             (S.history.find((t) => t.status === "blocked_scam")?.reasons || ["Chưa có giao dịch bị chặn"])
               .map((r) => `<li>${r}</li>`).join("")}</ul></div>`
      : `<label class="fld">Số tiền (đ)<input id="sh-amt" type="number" value="50000" step="10000"></label>
         <button class="btn primary" id="sh-go">Xác nhận</button>`}
    <button class="btn ghost" id="sh-close" style="margin-top:8px">${ico("x")} Đóng</button>`;
  $("#scrim").classList.remove("hide");
  $("#sheet").classList.remove("hide");
  $("#sh-close").onclick = closeSheet;
  if ($("#sh-go")) $("#sh-go").onclick = async () => {
    const amt = Number($("#sh-amt").value) || 0;
    const r = await api("/api/transfer", { payee: "Chuyển tay", amount: amt });
    if (!r || !r.state) { toast("Chưa thể chuyển tiền, bạn thử lại nhé."); return; }
    S = r.state; closeSheet(); renderChat(); renderHome();
    if (r.decision === "HOLD") { openChat(); return; }
    const tx = S.history[0];
    if (tx) showReceipt({ title: tx.payee || "Chuyển tay", amount: Math.abs(Number(tx.amount) || amt),
      payee: tx.payee || "Chuyển tay", bank: tx.bank, stk: tx.stk, id: tx.id, ts: tx.ts, category: tx.category });
  };
}
function closeSheet() {
  $("#scrim").classList.add("hide");
  $("#sheet").classList.add("hide");
  const head = $("#chathead"); if (head) head.classList.remove("hide");
  chRest();
}
$("#scrim").onclick = closeSheet;

/* ---------------- history ---------------- */
function setT2(which) {
  $$(".t2").forEach((b) => b.classList.toggle("active", b.dataset.t2 === which));
  $("#tx-list").classList.toggle("hide", which !== "tx");
  $("#donut-card").classList.toggle("hide", which !== "sp");
  $("#s-history").classList.toggle("sp-mode", which === "sp");
  const tools = $("#tx-filter");
  if (tools) tools.closest(".tx-tools").classList.toggle("hide", which !== "tx");
  if (which === "sp") drawDonut();
}
$$(".t2").forEach((b) => (b.onclick = () => setT2(b.dataset.t2)));
$$("[data-tab]").forEach((b) => (b.onclick = () => {
  if (b.dataset.tab === "history") { show("s-history"); renderHistory(); setT2("tx"); }
}));
const tabQr = $("#tab-qr"); if (tabQr) tabQr.onclick = () => openQR("scan");
const bellBtn = $("#btn-bell"); if (bellBtn) bellBtn.onclick = () => { openSub("s-notif"); renderNotifs(); };
// Nút "ngày trước" chỉ tồn tại ở bản history cũ; bản home redesign không có nút này.
const prevDayBtn = $("#btn-prev-day");
if (prevDayBtn) prevDayBtn.onclick = () => showTeaser("Momon đang giữ nguyên lịch sử giao dịch của bạn.");

/* --- history: filter buckets + day grouping helpers (declared above) -------- */
const TX_FILTERS = [
  ["all", "Tất cả"],
  ["transfer", "Chuyển tiền"],
  ["pay", "Thanh toán"],
  ["topup", "Nạp tiền"],
];
let txFilter = "all";

const txDayKey = (ts) => {
  const d = new Date(ts);
  if (isNaN(d)) return "";
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
const txDayLabel = (ts) => {
  const d = new Date(ts);
  if (isNaN(d)) return "Không rõ ngày";
  const t = new Date();
  const midnight = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((midnight(t) - midnight(d)) / 864e5);
  if (diff === 0) return "Hôm nay";
  if (diff === 1) return "Hôm qua";
  if (diff > 1 && diff < 7) return `${diff} ngày trước`;
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
};

/* Key danh mục tiếng Anh/thô -> nhãn tiếng Việt (dùng khi S.categories
   chưa có category đó). icon theo id để giữ icon tuỳ chỉnh như "coffee". */
function catNameOf(id, fallback) {
  const map = { food: "Ăn uống", fun: "Giải trí", shopping: "Mua sắm", grocery: "Chợ - Siêu thị",
    move: "Di chuyển", study: "Học tập", bill: "Hoá đơn", transfer: "Chuyển tiền",
    topup: "Nạp tiền", income: "Thu nhập", save: "Tiết kiệm", internal: "Điều phối nội bộ",
    other: "Khác" };
  return map[id] || fallback || "Khác";
}
function inactiveCatIds() {
  try {
    const v = JSON.parse(localStorage.getItem("momon_inactive_categories") || "[]");
    return Array.isArray(v) ? v : [];
  } catch (_) { return []; }
}
/* Chỉ dùng icon có thật trong sprite — tránh ô icon trống. */
function iconExists(name) {
  if (!name) return false;
  try { return !!document.getElementById("i-" + name); } catch (_) { return false; }
}
function catMetaOf(id, tx) {
  const all = (S && Array.isArray(S.categories)) ? S.categories : [];
  const c = all.find((x) => x.id === id);
  if (c) return { color: c.color || "#98A2B3", name: catNameOf(id, c.name), icon: c.icon || id,
    inactive: inactiveCatIds().indexOf(id) >= 0 };
  return { color: "#98A2B3", name: catNameOf(id, txBucket(tx) === "transfer" ? "Chuyển tiền" : "Khác"),
    icon: id, inactive: inactiveCatIds().indexOf(id) >= 0 };
}
function txRowHTML(t) {
  const m = catMetaOf(t.category, t);
  // Badge trạng thái: mọi key tiếng Anh đều có bản tiếng Việt.
  const st = { auto_approved: ["ok", "Tự động duyệt"], approved: ["ok", "Đã duyệt"],
    persona_approved: ["hold", "Đã giải trình"], done: ["ok", "Hoàn tất"],
    pending: ["hold", "Đang chờ duyệt"], hold: ["hold", "Đang chờ duyệt"],
    blocked_scam: ["bad", "Bị chặn lừa đảo"], blocked: ["bad", "Bị từ chối"],
    failed: ["bad", "Thất bại"], cancelled: ["bad", "Đã huỷ"], internal: ["", "Điều phối nội bộ"] };
  const state = st[t.status] || ["hold", t.status];
  const [cls, label] = state;
  const catIcon = customCatIcon(t.category);
  const icon = (catIcon || (m.icon && iconExists(m.icon))) ? (catIcon || m.icon)
    : TX_CAT_ICO[t.category]
    || (txBucket(t) === "topup" ? "plus" : txBucket(t) === "transfer" ? "send" : "banknote");
  // Don't repeat the same word twice ("Chuyển tiền").
  const sub = [m.name, t.note].filter(Boolean)
    .filter((v, i, arr) => arr.findIndex((x) => noAccent(x).toLowerCase() === noAccent(v).toLowerCase()) === i)
    .join(" · ");
  const inflow = txBucket(t) === "topup";
  const isInternal = txBucket(t) === "internal";
  const amt = fmt(Math.abs(Number(t.amount) || 0));
  return `<div class="tx">
    <div class="dotc" style="background:${isInternal ? "#EEF2FF1F" : m.color + "1F"};color:${isInternal ? "#4F46E5" : m.color}">${ico(isInternal ? "lock" : icon)}</div>
    <div class="m"><b>${t.payee || t.note || "Giao dịch"}</b>
      <small>${sub || "Giao dịch Momon"}</small>
      ${isInternal ? `<span class="badge-s" style="background:#EEF2FF;color:#4338CA">Điều phối nội bộ</span>` : label ? `<span class="badge-s ${cls}">${label}</span>` : ""}</div>
    <div class="tx-r">
      <div class="a num ${inflow ? "pos" : ""}">${inflow ? "+" : "-"}${amt}</div>
      <small class="tx-t">${txTime(t.ts)}</small>
    </div></div>`;
}

function renderHistory() {
  const list = $("#tx-list");
  if (!list) return;
  const all = (S && Array.isArray(S.history)) ? S.history : [];
  const offCats = inactiveCatIds();
  const shown = all
    // Dòng 0đ (ghi chú) không phải giao dịch; danh mục đã tắt không hiện.
    .filter((t) => t && Math.abs(Number(t.amount) || 0) > 0)
    .filter((t) => offCats.indexOf(t.category) < 0)
    .filter((t) => txFilter === "all" || txBucket(t) === txFilter)
    .slice()
    .sort((a, b) => new Date(b.ts) - new Date(a.ts));

  // filter pills reflect state
  $$("#tx-filter .pill").forEach((b) => b.classList.toggle("active", b.dataset.f === txFilter));

  if (!shown.length) {
    const empty = txFilter === "all";
    list.innerHTML = `<div class="tx-empty">
      <span class="te-ico">${ico(empty ? "receipt" : "search")}</span>
      <b>${empty ? "Chưa có giao dịch nào" : "Không có giao dịch trong mục này"}</b>
      <small>${empty
        ? "Giao dịch đầu tiên của bạn sẽ hiện ở đây."
        : "Thử chọn một bộ lọc khác hoặc quét mã QR để thanh toán."}</small>
      <button class="btn primary te-cta" id="te-cta">Quét QR để thanh toán</button>
    </div>`;
    const cta = $("#te-cta");
    if (cta) cta.onclick = () => openQR("scan");
    drawDonut();
    return;
  }

  // group by calendar day, newest day first
  const groups = [];
  let cur = null;
  shown.forEach((t) => {
    const k = txDayKey(t.ts);
    if (!cur || cur.k !== k) { cur = { k, ts: t.ts, items: [] }; groups.push(cur); }
    cur.items.push(t);
  });
  list.innerHTML = groups.map((g) => `
    <div class="tx-day">
      <div class="tx-day-h"><b>${txDayLabel(g.ts)}</b><small>${g.items.length} giao dịch</small></div>
      ${g.items.map((t) => txRowHTML(t)).join("")}
    </div>`).join("");
  const rowOrder = [];
  groups.forEach((g) => g.items.forEach((t) => rowOrder.push(t)));
  $$("#tx-list .tx").forEach((row, i) => {
    row.setAttribute("role", "button");
    row.tabIndex = 0;
    const open = () => {
      const t = rowOrder[i]; if (!t) return;
      showReceipt({ title: t.payee || t.note || "Giao dịch", amount: Math.abs(Number(t.amount) || 0),
        payee: t.payee || t.note || "Người nhận", bank: t.bank, stk: t.stk, phone: t.phone,
        id: t.id, ts: t.ts, category: t.category });
    };
    row.onclick = open;
    row.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
  });
  drawDonut();
}

$$("#tx-filter .pill").forEach((b) => (b.onclick = () => {
  txFilter = b.dataset.f || "all";
  renderHistory();
}));
const hrMore = $("#hr-more"); if (hrMore) hrMore.onclick = HR_MORE;

/* SPENDING tab state */
let spOffset = 0; // 0 = this month, -1 = last month
let spCashEntries = []; // locally recorded cash expenses {cat, amount, ts, label}
function spData() {
  const cats = (S && S.categories) || [];
  // MỘT nguồn: dựng từ S.history (cùng nguồn với Lịch sử QR + chat), chỉ tính
  // chi tiêu thật (dir out) của tháng đang xem. Không đọc cat_spend tích luỹ
  // để tránh lệch số giữa 2 tab.
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth() + spOffset, 1).getTime();
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + spOffset + 1, 1).getTime();
  const agg = {};
  (S && Array.isArray(S.history) ? S.history : []).forEach((t) => {
    if (!t || t.dir !== "out" || t.excludeSpend || t.status === "blocked_scam" || t.status === "internal") return;
    const ts = new Date(t.ts).getTime();
    if (!Number.isFinite(ts) || ts < monthStart || ts >= monthEnd) return;
    const amt = Math.abs(Number(t.amount) || 0);
    if (!amt) return;
    const cid = (t.category && cats.some((c) => c.id === t.category)) ? t.category : "other";
    agg[cid] = (agg[cid] || 0) + amt;
  });
  return Object.entries(agg).filter(([, v]) => v > 0).map(([k, v]) => {
    const m = cats.find((c) => c.id === k) || { color: "#98A2B3", name: "Chi tiêu khác" };
    return { id: k, name: m.name, color: m.color, icon: m.icon, value: v };
  }).sort((a, b) => b.value - a.value);
}

let spAnim = 1, spRaf = 0, spFocus = null;
function drawDonut(reset) {
  if (reset !== false) { spAnim = 0; spFocus = null; }
  cancelAnimationFrame(spRaf);
  paintDonut();
  if (spAnim < 1) spRaf = requestAnimationFrame(() => { spAnim = Math.min(1, spAnim + 0.055); paintDonut(); });
}
function paintDonut() {
  const cv = $("#donut"); if (!cv || !S) return;
  const ctx = cv.getContext("2d");
  const W = 420, C = W / 2, R = 148, INNER = 94;
  const data = spData();
  const total = data.reduce((a, d) => a + d.value, 0);
  ctx.clearRect(0, 0, W, W);
  // faint track
  ctx.beginPath(); ctx.arc(C, C, R - 7, 0, Math.PI * 2);
  ctx.lineWidth = 14; ctx.strokeStyle = "#F1F3F7"; ctx.stroke();
  if (!total) {
    ctx.fillStyle = "#667085"; ctx.font = "600 15px 'Be Vietnam Pro',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Chưa có chi tiêu", C, C + 4);
    $("#sp-cats").innerHTML = "";
    return;
  }
  const p = spAnim;
  const ease = 1 - Math.pow(1 - p, 3);
  const gap = 0.028; // radians, white gap between slices
  let a0 = -Math.PI / 2;
  ctx.lineCap = "round";
  data.forEach((d) => {
    const sweep = (d.value / total) * Math.PI * 2;
    const a1 = a0 + sweep - gap;
    if (a1 > a0) {
      ctx.beginPath();
      ctx.arc(C, C, (R + INNER) / 2, a0 + (1 - ease) * 0.35, a1, false);
      ctx.strokeStyle = d.color; ctx.lineWidth = R - INNER - 2 + (spFocus === d.id ? 6 : 0); ctx.stroke();
    }
    a0 += sweep;
  });
  // dashed leader lines + percentage labels just outside the ring
  let la = -Math.PI / 2;
  data.forEach((d) => {
    const sweep = (d.value / total) * Math.PI * 2;
    const mid = la + sweep / 2;
    const x1 = C + Math.cos(mid) * (R + 5), y1 = C + Math.sin(mid) * (R + 5);
    const x2 = C + Math.cos(mid) * (R + 21), y2 = C + Math.sin(mid) * (R + 21);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.setLineDash([3, 3]); ctx.strokeStyle = d.color; ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]);
    const pct = Math.round((d.value / total) * 100) + "%";
    ctx.font = "800 11px 'Be Vietnam Pro',sans-serif";
    const tw = ctx.measureText(pct).width;
    const lx = Math.min(Math.max(x2 + (Math.cos(mid) > 0 ? 4 : -tw - 4), 2), W - tw - 2);
    ctx.fillStyle = d.color; ctx.textAlign = "left";
    ctx.fillText(pct, lx, y2 + 4);
    la += sweep;
  });
  // center readout
  ctx.beginPath(); ctx.arc(C, C, INNER - 6, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
  ctx.fillStyle = "#0F172A"; ctx.font = "800 25px 'Be Vietnam Pro',sans-serif"; ctx.textAlign = "center";
  ctx.fillText(fmt(total), C, C + 1);
  ctx.fillStyle = "#667085"; ctx.font = "600 12px 'Be Vietnam Pro',sans-serif";
  ctx.fillText("Tổng chi", C, C + 21);

  $("#sp-out").textContent = fmt(total);
  $("#sp-in").textContent = fmt(S.month_fund || S.total_balance || 0);
  const monthName = spOffset === 0 ? "Tháng này" : `Tháng ${new Date(new Date().getFullYear(), new Date().getMonth() + spOffset, 1).getMonth() + 1}`;
  $("#sp-month").textContent = monthName;
  const diff = Math.round(((spOffset === 0 ? 0.88 : 1.12) - 1) * 100);
  $("#sp-out-sub").textContent = `${diff > 0 ? "+" : ""}${diff}% so với tháng trước`;
  $("#sp-in-sub").textContent = "hạn mức tháng";
  $("#sp-banner-text").textContent = spOffset === 0
    ? "Chi tiêu tháng này thấp hơn tháng trước 12%. Bạn đang giữ nhịp tốt!"
    : "Xem lại tháng trước để so sánh thói quen chi tiêu của bạn.";
  renderSpCats();
}
function renderSpCats() {
  const data = spData();
  const total = data.reduce((a, d) => a + d.value, 0);
  const box = $("#sp-cats");
  if (!box) return;
  if (!total) { box.innerHTML = ""; return; }
  box.innerHTML = data.map((d) => `
    <div class="sp-cat${spFocus === d.id ? " focused" : ""}" data-cat="${d.id}" role="button" tabindex="0">
      <div class="sci" style="background:${d.color}1F">${catIco(d.id)}</div>
      <div class="scm"><b>${d.name}</b><div class="scbar"><i style="width:${Math.round(d.value / total * 100)}%;background:${d.color}"></i></div></div>
      <div class="sca"><b>${fmt(d.value)}</b><small>${Math.round(d.value / total * 100)}%</small></div>
    </div>`).join("");
  $$("#sp-cats .sp-cat").forEach((row) => {
    const pick = () => {
      const id = row.dataset.cat;
      spFocus = spFocus === id ? null : id;
      spAnim = 1;
      paintDonut();
      renderSpCats();
      if (window.MomonRealism?.sfx?.tap) window.MomonRealism.sfx.tap();
    };
    row.onclick = pick;
    row.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } };
  });
}
$("#sp-prev").onclick = () => { spOffset = -1; drawDonut(); };
$("#sp-next").onclick = () => { spOffset = 0; drawDonut(); };
$$("#sp-cats .sp-cat").forEach((row) => {
  const pick = () => {
    const id = row.dataset.cat;
    spFocus = spFocus === id ? null : id;
    spAnim = 1;
    paintDonut();
    renderSpCats();
    $$("#sp-cats .sp-cat").forEach((r) => r.classList.toggle("focused", r.dataset.cat === spFocus));
    if (window.MomonRealism?.sfx?.tap) window.MomonRealism.sfx.tap();
  };
  row.onclick = pick;
  row.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } };
});
$$("[data-sptab]").forEach((b) => (b.onclick = () => {
  $$("[data-sptab]").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  if (b.dataset.sptab === "cal" || b.dataset.sptab === "rec" || b.dataset.sptab === "util")
    showTeaser(`Momon đang tổng hợp dữ liệu cho mục "${b.textContent.trim()}".`);
}));
$("#sp-add").onclick = () => openCashExpenseSheet();

/* ---------------- chat head v2: Messenger-style popover ---------------- */
/* Scale hiện tại của #phone (1 trên mobile dọc). Ưu tiên biến do fitPhoneToViewport
   ghi; fallback đọc matrix transform nếu script head chưa chạy. */
window.__vmPhoneScale = function () {
  const explicit = window.__vmPhoneScaleValue;
  if (typeof explicit === "number" && isFinite(explicit) && explicit > 0) return explicit;
  const t = getComputedStyle(document.getElementById("phone")).transform;
  if (!t || t === "none") return 1;
  const m = t.match(/matrix\(([^)]+)\)/);
  if (m) { const a = parseFloat(m[1].split(",")[0]); if (a > 0) return a; }
  const m3 = t.match(/matrix3d\(([^)]+)\)/);
  if (m3) { const a = parseFloat(m3[1].split(",")[0]); if (a > 0) return a; }
  return 1;
};
const CH = { x: null, y: null, side: "right", unread: 0, hidden: false, open: false, restX: null, restY: null };
try {
  const saved = JSON.parse(localStorage.getItem("momon_chathead_position") || "null");
  if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
    CH.x = CH.restX = saved.x; CH.y = CH.restY = saved.y;
    CH.side = saved.side === "left" ? "left" : "right";
  }
} catch (_) {}
function chPlace(x, y, animate) {
  const el = $("#chathead"); if (!el) return;
  const ph = $("#phone").getBoundingClientRect();
  /* Frame có thể đang scale (desktop/tablet) -> khoảng kẹp phải quy về đơn vị local. */
  const sc = (window.__vmPhoneScale && window.__vmPhoneScale()) || 1;
  const w = el.offsetWidth || 40;
  const phw = ph.width / sc, phh = ph.height / sc;
  x = Math.min(Math.max(x, 0), phw - w);
  // Chừa thanh Bottom Nav 5 nút (~78px) + home indicator: bong bóng nghỉ không đè tab "Tôi".
  const bottomGuard = CH.open || el.classList.contains("dragging") ? 20 : 96;
  y = Math.min(Math.max(y, CH.open ? 58 : 64), phh - w - bottomGuard);
  y = Math.min(Math.max(y, CH.open ? 58 : 64), phh - w - 20);
  /* 3b: khi sheet/tooltip bật ở góc dưới phải, né bong bóng sang trái bằng
     translate3d thay vì chồng lên nội dung. Chỉ đổi biểu diễn, không đổi
     CH.x/CH.y gốc → đóng sheet là về đúng chỗ cũ. */
  const overlayBR = !$(".hide #sheet, #scrim.hide") &&
    (($("#sheet") && !$("#sheet").classList.contains("hide")) ||
     ($(".gc-tooltip, .mc-tooltip, [data-tooltip].on") && !CH.open));
  const avoid = !!overlayBR && x + w > phw * 0.55;
  el.classList.toggle("mc-avoid-br", avoid);
  // Bong bóng phải luôn nằm trong khung: chỉ né khi còn chỗ bên trái.
  const safeX = avoid ? Math.max(8, x - w - 16) : x;
  if (animate === false) el.style.transition = "none";
  el.style.transform = `translate3d(${safeX}px, ${y}px, 0)`;
  if (animate !== false) el.style.transition = "";
  CH.x = x; CH.y = y;
  el.dataset.x = x; el.dataset.y = y;
  CH.side = (x + w / 2) < phw / 2 ? "left" : "right";
  positionChatPreview();
  if (!CH.open) {
    CH.restX = x; CH.restY = y;
    if (!CH.dragging && !CH.springing) chSavePosition();
  }
}
function chRest() {
  const el = $("#chathead"); if (!el) return;
  /* toạ độ local: rect client đã gồm scale của frame -> chia lại cho scale. */
  const sc = (window.__vmPhoneScale && window.__vmPhoneScale()) || 1;
  const ph = $("#phone").getBoundingClientRect();
  const w = el.offsetWidth || 40;
  const phw = ph.width / sc, phh = ph.height / sc;
  chPlace(CH.restX == null ? (CH.side === "left" ? 0 : phw - w) : CH.restX, CH.restY == null ? (phh - w) / 2 : CH.restY, true);
}
function chSavePosition() {
  try { localStorage.setItem("momon_chathead_position", JSON.stringify({x:CH.restX,y:CH.restY,side:CH.side})); } catch (_) {}
}
let chStopSpring = () => {};
function chDragStart() {
  chStopSpring(); CH.springing = false; CH.dragging = true;
  const el = $("#chathead"); el.classList.add("dragging"); el.style.scale = ".94";
}
function chDragMove(x,y) { chPlace(x,y,false); $("#chathead").style.scale = "1.06"; }
function chDragEnd() {
  CH.dragging = false;
  const el = $("#chathead"); el.classList.remove("dragging"); el.style.scale = "";
}
function chDragRelease(vx=0, vy=0, refresh=()=>{}) {
  chDragEnd();
  const phone = $("#phone");
  CH.springing = true;
  chStopSpring = window.MomonChatHeadMotion.release({
    x: CH.x, y: CH.y, vx, vy, width: phone.clientWidth, height: phone.clientHeight,
    size: $("#chathead").offsetWidth || 56,
    paint(x,y) { chPlace(x,y,false); refresh(); },
    done() { CH.springing = false; chSavePosition(); }
  });
}
(function chatHeadEngine() {
  const el=$("#chathead");if(!el || document.documentElement.classList.contains("in-ios-shell"))return;
  let pointer=null,sx=0,sy=0,ox=0,oy=0,lx=0,ly=0,last=0,vx=0,vy=0,moved=false;
  el.addEventListener("pointerdown",e=>{
    if(pointer!==null||e.button!==0)return;
    pointer=e.pointerId;el.setPointerCapture(pointer);chDragStart();
    sx=lx=e.clientX;sy=ly=e.clientY;ox=CH.x;oy=CH.y;last=performance.now();vx=vy=0;moved=false;
  });
  el.addEventListener("pointermove",e=>{
    if(e.pointerId!==pointer)return;
    const sc=window.__vmPhoneScale(),dx=(e.clientX-sx)/sc,dy=(e.clientY-sy)/sc;
    if(Math.hypot(dx,dy)>6)moved=true;
    const now=performance.now(),dt=Math.max(8,now-last);
    vx=.65*vx+.35*(e.clientX-lx)/sc/dt*1000;vy=.65*vy+.35*(e.clientY-ly)/sc/dt*1000;
    lx=e.clientX;ly=e.clientY;last=now;
    if(moved)chDragMove(ox+dx,oy+dy);
  });
  function finish(e,cancelled=false){
    if(e.pointerId!==pointer)return;
    // pointerup runs first and consumes the tap; the implicit release that follows
    // fires lostpointercapture for the SAME tap and must not toggle the popover again.
    pointer=null;
    if(cancelled){chDragRelease(0,0);return;}
    if(moved){if(performance.now()-last>90)vx=vy=0;chDragRelease(vx,vy);}
    else {CH.dragging=false;el.classList.remove("dragging");el.style.scale="";}
  }
  // Activate on click, after the touch compatibility sequence has finished.
  // Opening during pointerup retargets the following click onto the new scrim.
  el.addEventListener("click", e => {
    e.preventDefault();
    if (!moved) chTogglePopover();
  });
  el.addEventListener("pointerup",e=>finish(e));
  el.addEventListener("pointercancel",e=>finish(e,true));
  el.addEventListener("lostpointercapture",e=>finish(e,true));
})();

/* popover Messenger */
function renderChatHUD() {
  const hud = $("#mp-hud");
  if (!hud || !S) return;
  const trust = window.MomonEmotion ? MomonEmotion.getState().trustScore : 70;
  hud.innerHTML = `<span>Ví hôm nay<b>${fmt(S.wallet_allowance)}</b></span><span>Két sắt<b>${fmt(S.vault_locked)}</b></span><span>Tin cậy<b>${trust}%</b></span>`;
}
function chBuildPopover() {
  if ($("#msgr-popover")) return;
  const pop = document.createElement("div");
  pop.id = "msgr-popover";
  pop.className = "msgr-pop hide";
  pop.innerHTML = `<div class="msgr-pop-scrim" id="mp-scrim"></div>
    <div class="msgr-pop beak" id="msgr-pop">
      <div class="chat-head">
        <button class="back" id="mp-close" aria-label="Đóng"><svg class="ic" aria-hidden="true"><use href="#i-chevron-down"/></svg></button>
        <span class="av-wrap"><div id="mp-emoji" class="avatar-svg"></div></span>
        <div class="who"><b id="mp-name">?</b><small>Đang hoạt động</small></div>
        <div class="ch-icons"><span><svg class="ic" aria-hidden="true"><use href="#i-phone"/></svg></span><span><svg class="ic" aria-hidden="true"><use href="#i-video"/></svg></span><span><svg class="ic" aria-hidden="true"><use href="#i-info"/></svg></span></div>
      </div>
      <div class="chat-hud" id="mp-hud" aria-live="polite"></div>
      <div class="chat-body" id="mp-body"></div>
      <div class="quick" id="mp-quick"></div>
      <div class="composer"><input id="mp-input" placeholder="Nhắn tin"><button class="like" id="mp-send" aria-label="Gửi"><svg class="ic" aria-hidden="true"><use href="#i-send"/></svg></button></div>
    </div>`;
  // The panel may live in the parent document, outside this SVG sprite.
  inlineChatIcons(pop);
  (chatHost || $("#phone")).appendChild(pop);
  window.MomonChat?.mount({
    ui: chatHost || document, state: () => S, mood: currentMood, open: () => CH.open, persist: persistLedger,
    refresh: () => { const incoming = JSON.parse(localStorage.getItem("momon_app_state") || "null"); if (incoming && window.__vmScreen === "s-home") { S = incoming; renderHome(); } renderChat(); },
    answerMerchant: (cat) => { if (answerMerchantCategory(cat)) { renderChat(); renderHome(); } },
    navigate: action => {
      // Mở màn "Tôi" + OAuth cho một app cụ thể (nút xác thực trong chat).
      if (typeof action === "string" && action.indexOf("open-oauth:") === 0) {
        const appId = action.slice("open-oauth:".length);
        chClosePopover();
        show("s-profile");
        openProfileHub("links");
        setTimeout(() => openAppOAuth(appId), 260);
        return;
      }
      // Badge provider: mở Hồ sơ Tôi (đổi provider / dán Function URL).
      if (action === "open-profile-ai") {
        chClosePopover(); show("s-profile"); openProfileHub(); return;
      }
      const screens = {open_history:"s-history",open_spending:"s-history",open_vault:"s-vault",open_qr:"s-qr"};
      const target = screens[action];
      if (!target || !document.getElementById(target)) return;
      chClosePopover();
      if (action === "open_qr") openQR("scan");
      else { show(target); if (action === "open_history" || action === "open_spending") { renderHistory(); setT2(action === "open_spending" ? "sp" : "tx"); } }
    },
    confirm: id => {
      const m = S.chat.find(x => x.id === id);
      if (!m || m.done || m.expired || !m.approved) return false;
      normalizeLedger(S);
      const value = Math.min(S.vault_locked, m.approved, Math.max(0,Math.round(m.selected || 0)));
      if (!value) return false;
      m.before = S.vault_locked; m.confirmed = value; m.after = m.before-value; m.done = true;
      // Két → Ví = điều phối nội bộ, KHÔNG đổi tổng quỹ / spent_today.
      commitLedgerChange({ amount: value, mode: "internal", dir: "in", payee: "Mở thêm hạn mức qua thương lượng",
        category: "allowance", status: "internal", note: "Điều phối nội bộ Ví ↔ Két" });
      if (S.pending_hold && Number(S.wallet_allowance) >= Number(S.pending_hold.amount)) {
        delete S.pending_hold;
        persistLedger();
      }
      const em = window.MomonEmotion?.getState();
      if (em) { em.pendingFriction = null; MomonEmotion.saveState(em); }
      renderChat(); return true;
    }
  });
  $("#mp-scrim").onclick = () => chClosePopover();
  $("#mp-close").onclick = () => chClosePopover();
  $("#mp-send").onclick = () => send($("#mp-input").value, $("#mp-input"));
  $("#mp-input").onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send($("#mp-input").value, $("#mp-input")); } };
}
function chTogglePopover() { CH.open ? chClosePopover() : chOpenPopover(); }
function inlineChatIcons(root) {
  root.querySelectorAll('use[href^="#i-"]').forEach(use => {
    const symbol = document.getElementById(use.getAttribute("href").slice(1));
    if (!symbol) return;
    use.parentElement.setAttribute("viewBox", symbol.getAttribute("viewBox"));
    use.replaceWith(...Array.from(symbol.children, node => node.cloneNode(true)));
  });
}
function chOpenPopover(host, context = "") {
  if (parent !== window && document.documentElement.classList.contains("in-ios-shell")) {
    if (!host || host !== parent.document.getElementById("messenger-chat-root")) return notifyShellChat("MOMON_OPEN_CHAT");
    chatHost = host;
  }
  clearTimeout(chatCloseTimer);
  chStopSpring(); CH.springing=false; chDragEnd();
  if (!S) { vmChatEmptyState(); return; }
  setTimeout(vmChatEmptyState, 60);
  chBuildPopover();
  if (!CH.open) { CH.restX = CH.x; CH.restY = CH.y; }
  if (document.documentElement.classList.contains("in-ios-shell") && window.parent !== window) {
    try { window.parent.postMessage({type:"MOMON_SHELL_CHAT_OPENED"}, location.origin); } catch (_) {}
  }
  clearTimeout(teaserTimer); $("#ch-teaser").classList.add("hide");
  CH.open = true; chatOpen = true;
  $("#chathead").style.pointerEvents = "none";
  CH.hidden = false; $("#chathead").classList.remove("hide");
  const pop = $("#msgr-popover"), head = $("#chathead");
  pop.classList.remove("hide", "closing");
  // bay lên đỉnh
  head.style.width = head.style.height = "52px";
  // beak chỉa vào tâm bong bóng. Frame có thể scale -> mọi số đo phải ở đơn vị local.
  const sc = (window.__vmPhoneScale && window.__vmPhoneScale()) || 1;
  const phw = $("#phone").getBoundingClientRect().width / sc;
  const popW = Math.min(phw * 0.84, 347);
  // CSS sở hữu left/width (mobile 12px hai mép, desktop 50% translateX(-50%));
  // inline left/width cũ đè !important gây lệch tâm 37px trên desktop.
  pop.style.removeProperty("left");
  pop.style.removeProperty("width");
  const headLocalX = CH.side === "left" ? 26 + 12 : phw - 26 - 12;
  chPlace(headLocalX - 26, 14, true);
  pop.style.setProperty("--beak-x", (CH.side === "left" ? 38 : popW - 38) + "px");
  pop.classList.add("open");
  const mAv = $("#mp-emoji");
  if (mAv && mAv.tagName.toLowerCase() === "img" && !mAv.classList.contains("avatar-svg")) mAv.src = pAv(S.persona);
  renderAllCharacterAvatars();
  $("#mp-name").textContent = (S && S.persona_name) || vmNameOrQuestion();
  $("#mp-quick").innerHTML = [`${ico("check")} Hạn mức hôm nay`, `${ico("plus")} Xin thêm 100k`, `${ico("receipt")} Kiểm tra giao dịch`]
    .map((q) => `<button data-q="${q.replace(/<[^>]+>/g, "")}">${q}</button>`).join("");
  $$("#mp-quick button").forEach((b) => (b.onclick = () => send(b.dataset.q)));
  if (context) {
    const chip = document.createElement("button");
    chip.textContent = context;
    chip.onclick = () => send(context);
    $("#mp-quick").prepend(chip);
  }
  inlineChatIcons($("#mp-quick"));
  renderChat();
  renderMomonSendError();
  notifyShellChat();
}
function chClosePopover(instant) {
  CH.open = false; chatOpen = false;
  $("#chathead").style.pointerEvents = "";
  const pop = $("#msgr-popover");
  if (pop) { pop.classList.add("closing"); clearTimeout(chatCloseTimer); chatCloseTimer = setTimeout(() => { if (CH.open) return; pop.classList.add("hide"); pop.classList.remove("open", "closing"); }, instant ? 0 : 380); }
  const head = $("#chathead");
  head.style.width = head.style.height = "";
  chPlace(CH.restX ?? CH.x, CH.restY ?? CH.y, true);
  setChatHeadVisible(!CH.hidden);
  notifyShellChat("MOMON_SHELL_CHAT_CLOSE");
}
window.MomonChatHeadState = {
  get() {
    const avatar = $("#ch-emoji"), badge = $("#ch-badge"), teaser = $("#ch-teaser");
    return {baseX: $("#chathead").offsetLeft, baseY: $("#chathead").offsetTop, size: $("#chathead").offsetWidth || 40, x: CH.restX ?? CH.x, y: CH.restY ?? CH.y, hidden: CH.hidden || !!chatIntroTimer || $("#chathead").classList.contains("hide"),
      screen:window.__vmScreen, dragging:!!CH.dragging, springing:!!CH.springing, open: CH.open, avatar: avatar ? avatar.innerHTML : "?",
      badge: badge && !badge.classList.contains("hide") ? badge.textContent : "",
      teaser: teaser && !teaser.classList.contains("hide") ? teaser.textContent : "",
      previewLayout: teaser ? {direction:teaser.classList.contains("left")?"left":"right",width:teaser.style.width,top:teaser.style.top,tail:teaser.style.getPropertyValue("--tail-y")} : null,
      name: S?.persona_name || "người giữ két", ready: !!S && !S._fresh && !!S.persona};
  },
  place(x, y) { if (Number.isFinite(x) && Number.isFinite(y) && !CH.open) chPlace(x, y, false); },
  dragStart: chDragStart, dragMove: chDragMove, dragEnd: chDragEnd, dragRelease: chDragRelease,
  open: (host, context) => chOpenPopover(host, context),
  close: () => chClosePopover(true)
};
window.VaultMateChatHead = {
  notify(text, mood) {
    const el = $("#chathead"); if (!el || CH.hidden) { CH.hidden = false; el.classList.remove("hide"); }
    el.classList.remove("jiggle"); void el.offsetWidth; el.classList.add("jiggle");
    CH.unread += 1;
    const b = $("#ch-badge"); b.textContent = Math.min(CH.unread, 9); b.classList.remove("hide");
    if (!CH.open) showTeaser(text);
    if (window.VaultMateFX) VaultMateFX.toast(text, "momo");
  },
  hide() { CH.hidden = true; $("#chathead").classList.add("hide"); },
  show() { CH.hidden = false; $("#chathead").classList.remove("hide"); chRest(); },
};

/* =====================================================================
   SUBPAGES MODULE — QR / transfer / bank / P2P / receipt / phone-data /
   money sheets (nap-rut-save). Every money movement funnels through
   moveMoney() so the Momon allowance + anti-scam rules apply once.
   ===================================================================== */

/* ---------- shared helpers ---------- */
const LOGO = "/momo/assets/logos/";
/* 2b: các wordmark tỉ lệ ~3–6:1 bị bóp méo trong ô tròn 40–46px → hiển thị
   asset thật trong ô chữ nhật, vẫn onerror → chữ cái nếu file không tồn tại. */
const WORDMARK_LOGOS = new Set(["vpbank.svg", "sacombank.png", "techcombank.png", "vietqr.svg"]);
const logoImg = (file, alt, cls, color) =>
  `<span class="lg ${cls || ""}${WORDMARK_LOGOS.has(file) ? " wide-logo" : ""}" data-alt="${(alt || "?").slice(0,1).toUpperCase()}" style="--bk-c:${color || "#F1F5F9"}"><img src="${LOGO + file}" alt="${alt || ""}" onerror="this.remove();this.parentNode.classList.add('lg-fb')"></span>`;
const BANKS = [
  { id: "vcb", name: "Vietcombank", short: "VCB", color: "#006B3E", file: "vcb.svg" },
  { id: "bidv", name: "BIDV", short: "BIDV", color: "#00529C", file: "bidv.svg" },
  { id: "vietinbank", name: "VietinBank", short: "CTG", color: "#005596", file: "vietinbank.png" },
  { id: "vpbank", name: "VPBank", short: "VPB", color: "#008446", file: "vpbank.svg" },
  { id: "mbbank", name: "MB Bank", short: "MB", color: "#141ED2", file: "mbbank.png" },
  { id: "techcombank", name: "Techcombank", short: "TCB", color: "#E30613", file: "techcombank.png" },
  { id: "acb", name: "ACB", short: "ACB", color: "#00529C", file: "acb.svg" },
  { id: "sacombank", name: "Sacombank", short: "STB", color: "#004B8D", file: "sacombank.png" },
];
const TELCOS = [
  { id: "mobifone", name: "MobiFone", color: "#0066B3", file: "mobifone.svg", prefixes: ["090", "089", "070", "079", "077", "076", "078"] },
  { id: "viettel", name: "Viettel", color: "#E60000", file: "viettel.svg", prefixes: ["098", "097", "096", "086", "032", "033", "034", "035", "036", "037", "038", "039"] },
  { id: "vinaphone", name: "VinaPhone", color: "#005596", file: "vinaphone.svg", prefixes: ["091", "094", "088", "081", "082", "083", "084", "085"] },
];
const bankById = (id) => BANKS.find((b) => b.id === id) || BANKS[0];
/* server sends emoji per category (api/momo-vault.ts CATEGORIES) — map to line icons */
const telcoOf = (phone) => {
  const d = (phone || "").replace(/\D/g, "");
  const p3 = d.slice(0, 3);
  return TELCOS.find((t) => t.prefixes.includes(p3)) || TELCOS[0];
};
const digitsOnly = (v) => (v || "").replace(/\D/g, "");
// Tiền (và chỉ tiền) mới được thêm dấu chấm hàng nghìn.
const groupThousand = (d) => d.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
// STK là chuỗi số, KHÔNG phải tiền: giữ nguyên 1020304050 (không thành 1.020.304.050).
const digitsSTK = (v) => digitsOnly(v).slice(0, 12);
const parseAmount = (v) => Number(digitsOnly(v)) || 0;
const noAccent = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const maskSTK = (s) => { const d = digitsOnly(s); return d.length > 4 ? "***" + d.slice(-4) : d; };

function toast(msg) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; $("#phone").appendChild(t); }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.remove("show"), 2400);
}
async function copyText(txt, label) {
  try { await navigator.clipboard.writeText(txt); } catch { /* clipboard blocked */ }
  toast(label || "Đã sao chép");
}

/* ---------- navigation stack for subpages ---------- */
let navStack = [];
function openSub(id) {
  const cur = window.__vmScreen;
  if (cur && cur !== id) navStack.push(cur);
  show(id);
}
let navBackAt = -Infinity;
function closeNavOverlay() {
  if (chatOpen) { chClosePopover(true); return true; }
  if ($("#sheet:not(.hide)")) { closeSheet(); return true; }
  const overlay = $("#s-daiary.open, #s-all-services.open");
  if (!overlay) return false;
  overlay.classList.remove("open");
  overlay.classList.add("hide");
  return true;
}
window.MomonNav = {
  back(target) {
    const now = performance.now();
    if (now - navBackAt < 250) return;
    navBackAt = now;
    if (closeNavOverlay()) return;
    if (target === "s-home") return this.goHome();
    const previous = target || navStack.pop() || "s-home";
    if (previous === "s-home") return this.goHome();
    show(previous);
  },
  goHome() {
    if (!S || S._fresh) return;
    while (closeNavOverlay()) {}
    navStack.length = 0;
    show("s-home");
    renderHome();
  }
};
$$("[data-navback]").forEach((b) => (b.onclick = () => window.MomonNav.back()));

/* ---------- QR pseudo-renderers (canvas, deterministic) ---------- */
function drawQR(cv, seed, dark) {
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const N = 25, cell = cv.width / N;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
  let h = 2166136261;
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  const s = String(seed);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  const inFinder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  ctx.fillStyle = dark ? "#111" : "#0B0B0F";
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (inFinder(x, y)) continue;
    if (rnd() > 0.52) ctx.fillRect(x * cell, y * cell, cell + .4, cell + .4);
  }
  const finder = (ox, oy) => {
    ctx.fillStyle = "#0B0B0F"; ctx.fillRect(ox * cell, oy * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = "#fff"; ctx.fillRect((ox + 1) * cell, (oy + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = "#0B0B0F"; ctx.fillRect((ox + 2) * cell, (oy + 2) * cell, 3 * cell, 3 * cell);
  };
  finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
  // clear a quiet zone in the middle for the avatar / logo
  ctx.fillStyle = "#fff";
  const m = 5 * cell;
  ctx.fillRect(cv.width / 2 - m, cv.height / 2 - m, m * 2, m * 2);
}
function drawBarcode(el) {
  if (!el || el.childElementCount) return;
  let html = "";
  let h = 7;
  for (let i = 0; i < 64; i++) { h = (h * 1103515245 + 12345) & 0x7fffffff; const w = 1 + (h % 3); html += `<i style="display:inline-block;width:${w}px;height:100%;background:#fff;margin-right:${1 + (h % 2)}px"></i>`; }
  el.innerHTML = html;
}

/* ---------- A) QR screen ---------- */
const DEMO_QR = [
  { label: "Vượt hạn mức 300k", payee: "Mua laptop cũ", amount: 300000, bank: "tpbank", stk: "5544332211", icon: ico("alert-circle"), scam: false, over: true },
  { label: "Quán cơm 35k", payee: "Quán cơm Bình Minh", amount: 35000, bank: "vcb", stk: "0123456789", icon: ico("utensils"), scam: false },
  { label: "Shop uy tín 120k", payee: "Shop Uy Tín Official", amount: 120000, bank: "mbbank", stk: "0987654321", icon: ico("shopping-bag"), scam: false },
  { label: "Tài khoản nghi lừa đảo 450k", payee: "Cong ty TNHH Vang Chanh", amount: 450000, bank: "acb", stk: "9988776655", icon: ico("alert-triangle"), raw: "xác minh để nhận thưởng", scam: true },
  { label: "Cà phê 45k", payee: "Cà phê Muối", amount: 45000, bank: "vpbank", stk: "1122334455", icon: ico("utensils"), scam: false },
  { label: "Tạp hoá 210k", payee: "Tạp hoá Cô Ba", amount: 210000, bank: "bidv", stk: "5566778899", icon: ico("shopping-bag"), scam: false },
  { label: "Grab 58k", payee: "Grab VN", amount: 58000, bank: "techcombank", stk: "3344556677", icon: ico("car"), scam: false },
];
let qrTab = "scan";
function openQR(tab) {
  openSub("s-qr");
  setQRTab(tab || "scan");
  // knownMerchants có thể đổi ở màn receipt (category picker) hoặc message
  // từ parent → reload map trước khi vẽ lại badge/icon/group.
  knownMerchants = loadKnownMerchants();
  renderQRMerchants();
}
function setQRTab(t) {
  qrTab = t;
  $$("[data-qrtab]").forEach((b) => b.classList.toggle("active", b.dataset.qrtab === t));
  $("#qr-pay-panel").classList.toggle("hide", t !== "pay");
  $("#qr-scan-panel").classList.toggle("hide", t !== "scan");
  $("#qr-recv-panel").classList.toggle("hide", t !== "recv");
  if (t === "pay") startPayCountdown();
  if (t === "recv") renderRecvQR();
}
$$("[data-qrtab]").forEach((b) => (b.onclick = () => setQRTab(b.dataset.qrtab)));

$("#qr-quick").onclick = () => {
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px">Quét thử nhanh</h3>
    <p class="muted" style="margin:0 0 14px">Chọn một mã QR mẫu để mô phỏng quét.</p>
    <label for="qr-raw">Dán nội dung QR</label>
    <textarea id="qr-raw" rows="2" maxlength="4096"></textarea>
    <button type="button" class="btn primary" id="qr-raw-review">Kiểm tra QR</button>
    <div class="mini-menu">${DEMO_QR.slice(0, 3).map((q, i) => `
      <button data-qr="${i}" class="${q.scam ? "danger" : ""}">
        <span class="mm-ico">${q.icon}</span><span>${q.label}</span><span class="mm-amt">${fmt(q.amount)}</span>
      </button>`).join("")}</div>`);
  $("#qr-raw-review").onclick = () => {
    const raw = $("#qr-raw").value.trim();
    if (!raw) return toast("Hãy dán nội dung QR trước");
    closeSheet();
    openBank();
    bkState.qr = { raw };
    $("#bk-hint").textContent = "Chưa có thông tin người nhận đã xác minh. Hãy chọn ngân hàng, nhập tài khoản và số tiền.";
  };
  $$("#sheet-body [data-qr]").forEach((b) => (b.onclick = () => {
    closeSheet(); laserFlash(() => openBankFromQR(DEMO_QR[+b.dataset.qr]));
  }));
};
$("#qr-album").onclick = () => openAlbumSheet();

/* ---------- danh mục QR đa cửa hàng (10 điểm quét) ---------- */
let qrFilter = "all", qrQuery = "";
function qrMerchantCat(m) {
  return knownCategory(m.payee, m.stk) || m.category || "other";
}
/* Icon theo danh mục đã học — "Chỗ lạ" chưa học dùng icon gốc của cửa hàng.
   Hồng trống trước đây vì icon của cửa hàng không có trong sprite app.html. */
/* Icon theo danh mục đã học. Chỉ dùng tên có trong sprite app.html — icon lạ
   ("store", "heart", "gamepad-2"…) từng cho ô hồng trống. */
const QM_CAT_ICO = { food: "utensils", grocery: "shopping-bag", shopping: "shopping-bag",
  move: "car", fun: "film", other: "banknote", study: "banknote", bill: "receipt",
  income: "arrow-down", topup: "plus" };
const QM_FALLBACK_ICO = { store: "home", home: "home", coffee: "coffee", car: "car", utensils: "utensils",
  "shopping-bag": "shopping-bag", smartphone: "smartphone", "qr-code": "qr-code",
  "alert-triangle": "alert-triangle", image: "image", banknote: "banknote",
  "gamepad-2": "gamepad-2", heart: "heart" };
function qrMerchantIcon(m) {
  const learned = knownCategory(m.payee, m.stk);
  if (learned && QM_CAT_ICO[learned]) return QM_CAT_ICO[learned];
  return QM_FALLBACK_ICO[m.icon] || "shopping-bag";
}
function renderMerchantList() {
  const box = $("#qr-merchant-list");
  if (!box) return;
  const q = noAccent(qrQuery).toLowerCase().trim();
  const rows = DEMO_MERCHANTS
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => (qrFilter === "all" || m.group === qrFilter) &&
      (!q || noAccent(m.payee + " " + (m.stk || "")).toLowerCase().includes(q)));
  const order = { familiar: 0, unknown: 1, danger: 2 };
  rows.sort((a, b) => order[a.m.group] - order[b.m.group] || a.i - b.i);
  let lastGroup = "";
  box.innerHTML = rows.length ? rows.map(({ m, i }) => {
    const groupHead = (m.group !== lastGroup)
      ? `<div class="qm-group-h">${escText(QR_GROUP_LABEL[m.group])} · ${rows.filter(r => r.m.group === m.group).length}</div>`
      : "";
    lastGroup = m.group;
    const cat = qrMerchantCat(m);
    const learned = !!knownCategory(m.payee, m.stk);
    const badge = m.group === "danger"
      ? `<span class="qm-badge danger">AI Shield · ${m.risk}/100</span>`
      : `<span class="qm-badge ${learned ? "known" : "new"}">${escText(learned ? catName(cat) : "Chưa phân loại")}</span>`;
    const bank = bankById(m.bank);
    return `${groupHead}<button type="button" class="qm-row ${m.group === "danger" ? "danger" : ""}" data-qr="${i}">
      <span class="qm-ico">${ico(qrMerchantIcon(m))}</span>
      <span class="qm-mid"><b>${escText(m.label)}</b>
        <small>${escText(bank.name)}${m.stk ? " · STK " + escText(m.stk) : ""}</small>
        <small class="qm-group">${escText(QR_GROUP_LABEL[m.group])}${m.holder ? " · " + escText(m.holder) : ""}</small></span>
      ${badge}
      <span class="qm-amt num">${fmt(m.amount)}</span>
      <svg class="ic qm-arrow" aria-hidden="true"><use href="#i-chevron-right"/></svg>
    </button>`;
  }).join("") : `<p class="muted" style="grid-column:1/-1;text-align:center;padding:12px">Không có điểm quét nào khớp.</p>`;
  const cnt = $("#qm-count");
  if (cnt) cnt.textContent = rows.length + " điểm";
  $$("#qr-merchant-list [data-qr]").forEach((el) => {
    el.onclick = () => {
      const m = DEMO_MERCHANTS[+el.dataset.qr];
      closeSheet();
      laserFlash(() => openBankFromQR({ label: m.label, payee: m.payee, holder: m.holder,
        amount: m.amount, bank: m.bank, stk: m.stk, icon: ico(m.icon || "qr-code"), scam: !!m.scam }));
    };
  });
}
function renderQRMerchants() {
  const box = $("#qr-merchant-list");
  if (!box) return;
  // loadKnownMerchants() hợp nhất mọi thay đổi đã lưu (nhớ danh mục ở receipt,
  // parent relay) vào map đang dùng — không để badge/icon/group bị cũ.
  knownMerchants = loadKnownMerchants();
  $$("#qr-filter .pill").forEach((b) => b.classList.toggle("active", b.dataset.qf === qrFilter));
  renderMerchantList();
}
/* app.html không sửa được → dựng panel điểm quét (10 cửa hàng) ngay trong app.js. */
const QR_PANEL_STYLE = `
.qm-wrap{margin-top:14px;background:#fff;border-radius:20px;padding:14px 14px 10px;box-shadow:0 8px 24px rgba(15,23,42,.06)}
.qm-head{display:flex;align-items:baseline;gap:8px;margin-bottom:2px}
.qm-head b{font-size:14px;color:var(--ink)}
.qm-head small{margin-left:auto;color:#98A2B3;font-size:11px;font-weight:600}
.qm-sub{color:#667085;font-size:11.5px;margin:0 0 10px;line-height:1.45}
.qm-filter{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:8px}
.qm-filter::-webkit-scrollbar{display:none}
.qm-filter .pill{flex:0 0 auto;padding:6px 12px;font-size:11.5px;font-weight:700}
.qm-search{display:flex;align-items:center;gap:8px;background:#F7F8FA;border-radius:12px;padding:9px 12px;margin-bottom:10px}
.qm-search svg{width:15px;height:15px;color:#98A2B3;flex:0 0 auto}
.qm-search input{border:0;background:none;outline:none;font-size:13px;width:100%;color:var(--ink);font-family:inherit}
.qm-list{display:flex;flex-direction:column;gap:7px;max-height:none;overflow-y:auto;padding-right:1px}
.qm-group-h{font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#98A2B3;margin:8px 2px 2px}
.qm-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#FAFBFC;border:1px solid #EFF1F5;border-radius:14px;padding:10px 11px;cursor:pointer;font-family:inherit;transition:background .15s,border-color .15s}
.qm-row:hover{background:#fff;border-color:#E6D8EE}
.qm-row.danger{background:#FEF3F2;border-color:#FBD5D1}
.qm-ico{width:34px;height:34px;border-radius:11px;background:#FDF0F6;color:var(--accent);display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.qm-ico svg{width:17px;height:17px}
.qm-row.danger .qm-ico{background:#FEE4E2;color:#D92D20}
.qm-mid{display:flex;flex-direction:column;min-width:0;flex:1}
.qm-mid b{font-size:12.8px;color:var(--ink);font-weight:750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qm-mid small{font-size:10.5px;color:#8A94A6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qm-mid .qm-group{color:#B0B7C3;font-weight:600}
.qm-badge{font-size:9.6px;font-weight:800;padding:3px 7px;border-radius:999px;white-space:nowrap;flex:0 0 auto}
.qm-badge.known{background:#E8F7EF;color:#067647}
.qm-badge.new{background:#F1F2F5;color:#667085}
.qm-badge.danger{background:#D92D20;color:#fff}
.qm-amt{font-size:12.5px;font-weight:800;color:var(--ink);flex:0 0 auto}
@media (min-width:700px){.qm-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}.qm-group-h{grid-column:1/-1}}
@media (max-width:540px){
  .qm-wrap{padding:12px 11px 8px;border-radius:18px}
  .qm-row{padding:8px 9px;gap:8px}
  .qm-ico{width:30px;height:30px;border-radius:10px}
  .qm-mid b{font-size:12.2px}
  .qm-mid .qm-group{display:none}
  .qm-badge{font-size:9px;padding:2px 6px}
  .qm-amt{font-size:11.8px}
  .qm-list{gap:6px}
  .qm-group-h{margin:7px 2px 1px}
}
`;
const PING_STYLE = `
@keyframes qmPingRed{0%,100%{box-shadow:0 0 0 0 rgba(217,45,32,.0)}50%{box-shadow:0 0 0 7px rgba(217,45,32,.32)}}
#chathead.merchant-ping{animation:qmPingRed 1.05s ease-in-out infinite!important;box-shadow:0 0 0 4px rgba(217,45,32,.4)!important;border-color:#D92D20!important}
.mc-cats{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
.mc-cat{flex:0 0 auto;padding:8px 12px;border-radius:999px;border:1px solid #E6E8EC;background:#fff;color:#344054;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer}
.mc-cat:hover{border-color:var(--accent);color:var(--accent)}
.mc-cat:disabled{opacity:.5;cursor:default}
/* 2b/3c: wordmark asset (VPBank/Techcombank/Sacombank/VietQR) trong ô chữ nhật;
   nếu ảnh lỗi, onerror trả về chữ cái như cũ (không tạo 404 khác). */
.lg.wide-logo{border-radius:11px;padding:3px}
.lg.wide-logo img{width:100%;height:100%;object-fit:contain;padding:0}
.lg.wide-logo.lg-fb::before{content:attr(data-alt);font-size:16px;font-weight:800;color:var(--bk-c,#334155)}
/* 3c: confetti chỉ nửa dưới, z-index 0 — không đè header biên lai. */
#vmfx-canvas{z-index:0!important;mask-image:linear-gradient(to bottom,transparent 0%,transparent 50%,#000 62%,#000 100%);-webkit-mask-image:linear-gradient(to bottom,transparent 0%,transparent 50%,#000 62%,#000 100%)}
/* 3c: count-up 320ms + thanh cubic-bezier(.22,1,.36,1) khi chưa có sẵn. */
@keyframes mc-count-in{from{opacity:.35;translate:0 5px}to{opacity:1;translate:0 0}}
#rc-amt.mc-counting{animation:mc-count-in .32s cubic-bezier(.22,1,.36,1) both}
#s-history .sp-cat .scbar i{transition:width .32s cubic-bezier(.22,1,.36,1)}
`;
function installQRMerchantPanel() {
  const panel = $("#qr-scan-panel");
  if (!panel || $("#qr-merchant-list")) return;
  if (!$("#qm-style")) {
      const st = document.createElement("style");
      st.id = "qm-style"; st.textContent = QR_PANEL_STYLE + PING_STYLE;
      document.head.appendChild(st);
  }
  const wrap = document.createElement("div");
  wrap.className = "qm-wrap";
  // Panel cuộn trong chính nó: nút quét (fab) + qrtabs ở đáy không bị 10 dòng che.
  wrap.style.maxHeight = "calc(100% - 96px)";
  wrap.style.overflowY = "auto";
  wrap.innerHTML = `<div class="qm-head"><b>Điểm quét gần bạn</b><small id="qm-count">10 điểm</small></div>
    <p class="qm-sub">Momon đọc VietQR của mọi ngân hàng. Chỗ quen thì vào đúng nhóm cũ, chỗ lạ thì Momon hỏi lại một lần rồi nhớ luôn.</p>
    <div class="qm-filter" id="qr-filter">
      <button type="button" class="pill active" data-qf="all">Tất cả</button>
      <button type="button" class="pill" data-qf="familiar">Quen thuộc</button>
      <button type="button" class="pill" data-qf="unknown">Chỗ lạ</button>
      <button type="button" class="pill" data-qf="danger">Cảnh báo</button>
    </div>
    <div class="qm-search">${ico("search")}<input id="qr-merchant-search" type="search" placeholder="Tìm cửa hàng hoặc số tài khoản" aria-label="Tìm cửa hàng hoặc số tài khoản"></div>
    <div class="qm-list" id="qr-merchant-list"></div>`;
  panel.appendChild(wrap);
  $$("#qr-filter .pill").forEach((b) => (b.onclick = () => { qrFilter = b.dataset.qf || "all"; renderQRMerchants(); }));
  const qi = $("#qr-merchant-search");
  if (qi) qi.oninput = () => { qrQuery = qi.value || ""; renderMerchantList(); };
  renderQRMerchants();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installQRMerchantPanel);
else installQRMerchantPanel();

function laserFlash(done) {
  let f = $("#flash");
  if (!f) { f = document.createElement("div"); f.id = "flash"; f.className = "flash"; f.innerHTML = `<div class="fmark">${ico("check")}</div>`; $("#s-qr").appendChild(f); }
  f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
  setTimeout(done, 600);
}

function openAlbumSheet() {
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px">Chọn ảnh QR</h3>
    <p class="muted" style="margin:0 0 14px">Chọn từ album hoặc tải ảnh từ máy.</p>
    <div class="album-grid">
      <div class="album-tile upload" id="alb-upload"><span class="up-ico">${ico("upload")}</span><span>Tải ảnh từ máy</span>
        <input type="file" accept="image/*" id="alb-file" style="display:none"></div>
      ${DEMO_QR.map((q, i) => `<div class="album-tile" data-alb="${i}"><canvas width="120" height="120" data-albcv="${i}"></canvas><span>${q.label}</span></div>`).join("")}
    </div>`);
  DEMO_QR.forEach((q, i) => {
    const cv = $(`#sheet-body [data-albcv="${i}"]`);
    if (cv) drawQR(cv, q.payee + q.amount);
  });
  $$("#sheet-body [data-alb]").forEach((el) => (el.onclick = () => {
    const q = DEMO_QR[+el.dataset.alb];
    closeSheet(); laserFlash(() => openBankFromQR(q));
  }));
  const up = $("#alb-upload"), file = $("#alb-file");
  up.onclick = () => file.click();
  file.onchange = () => {
    if (!file.files || !file.files[0]) return;
    const f = file.files[0];
    const q = { label: f.name.replace(/\.[^.]+$/, "").slice(0, 22), payee: "Người nhận từ ảnh QR", amount: 80000, bank: "vcb", stk: "0123456789", icon: ico("image"), scam: false };
    closeSheet(); laserFlash(() => openBankFromQR(q));
  };
}

let recvAmount = 0;
function renderRecvQR() {
  $("#recv-name").textContent = (S && S.user && S.user.name) || "Thiện Nhân";
  const rAv = $("#recv-av");
  if (rAv && rAv.tagName.toLowerCase() === "img" && !rAv.classList.contains("avatar-svg")) rAv.src = pAv(S ? S.persona : "girlfriend");
  mountAvatarSvg("#recv-av");
  $("#recv-acc").textContent = (S && S.user && S.user.phone) || "0900000000";
  drawQR($("#recv-qr"), "recv" + ((S && S.session_id) || "") + recvAmount);
}
$("#recv-add").onclick = () => {
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px">Thêm số tiền</h3>
    <p class="muted" style="margin:0 0 12px">Người chuyển sẽ thấy số tiền này trên mã QR.</p>
    <label class="fld">Số tiền (đ)<input id="recv-amt-in" inputmode="numeric" value="${recvAmount ? groupThousand(String(recvAmount)) : ""}" placeholder="0"></label>
    <button class="btn primary" id="recv-amt-go">Cập nhật mã QR</button>`);
  const inp = $("#recv-amt-in");
  inp.oninput = () => { const p = inp.selectionStart; inp.value = groupThousand(digitsOnly(inp.value)); };
  $("#recv-amt-go").onclick = () => { recvAmount = parseAmount(inp.value); closeSheet(); renderRecvQR(); toast(recvAmount ? "Đã thêm " + fmt(recvAmount) : "Đã xoá số tiền"); };
};
/* Sao chép STK: tick xanh xác nhận ngay tại nút (không format số bằng dấu chấm). */
$("#recv-copy").onclick = async () => {
  const btn = $("#recv-copy");
  await copyText($("#recv-acc").textContent, "Đã sao chép số tài khoản");
  if (!btn) return;
  const html = btn.innerHTML;
  btn.classList.add("copied");
  btn.innerHTML = `${ico("check")} Đã sao chép`;
  setTimeout(() => { if (!btn.isConnected) return; btn.classList.remove("copied"); btn.innerHTML = html; }, 1800);
};
$("#recv-download").onclick = () => toast("Đã lưu mã QR vào máy");
$("#recv-custom").onclick = () => toast("Tuỳ chỉnh màu & khung sẽ có ở bản sau");
$("#recv-share").onclick = () => toast("Đã mở bảng chia sẻ");
/* "Lịch sử QR": vào Lịch sử ở tab giao dịch với bộ lọc "Tất cả" (QR hoặc tất
   cả) và vẽ NGAY. Gọi openSub để nút back của #s-history biết đường về #s-qr
   (show trực tiếp làm nút back rơi về #s-home). */
function openQRHistory() {
  txFilter = "all";
  openSub("s-history");
  setT2("tx");
  renderHistory();
}
const qrHistoryBtn = $("#qr-history");
if (qrHistoryBtn) qrHistoryBtn.onclick = openQRHistory;
window.openQRHistory = openQRHistory;

let payTimer = null;
function startPayCountdown() {
  clearInterval(payTimer);
  let n = 60;
  const el = $("#pay-count");
  drawBarcode($("#qpay-barcode"));
  drawQR($("#pay-qr"), "pay" + n + ((S && S.session_id) || ""));
  if (el) el.textContent = n;
  payTimer = setInterval(() => {
    n -= 1;
    if (n <= 0) { n = 60; drawQR($("#pay-qr"), "pay" + n + Math.random()); }
    const e = $("#pay-count"); if (e) e.textContent = n;
    if ($("#s-qr").classList.contains("hide") || qrTab !== "pay") clearInterval(payTimer);
  }, 1000);
}
$("#pay-refresh").onclick = () => { startPayCountdown(); toast("Đã làm mới mã thanh toán"); };

/* ---------- money movement core (Momon rules) ---------- */
const SCAM_REASONS = [
  "Số tài khoản được 12 người dùng khác báo cáo lừa đảo trong 30 ngày.",
  "Tên chủ tài khoản không khớp với nội dung giao dịch.",
  "Mẫu giao dịch giống các vụ mạo danh thương hiệu đã bị chặn.",
];
let momonRequestBusy = false; /* merchant-anchor */
/* ---------- QR đa cửa hàng + tự học phân loại ---------- */
const MERCHANT_KEY_KEY = "momon_known_merchants";
const MERCHANT_CATS = [
  ["food", "Ăn uống", "utensils"], ["shopping", "Mua sắm", "shopping-bag"],
  ["move", "Di chuyển", "car"], ["fun", "Giải trí", "film"],
  ["grocery", "Chợ-Siêu thị", "shopping-bag"],
  ["other", "Chi tiêu khác", "banknote"],
];
const DEMO_MERCHANTS = [
  { group: "familiar", label: "Cơm Tấm Sà Bì Chưởng", payee: "Cơm Tấm Sà Bì Chưởng", amount: 38000, bank: "vcb", stk: "0123456789", category: "food", catLabel: "Ăn uống", icon: "utensils" },
  { group: "familiar", label: "Circle K Quận 7", payee: "Circle K Quận 7", amount: 24000, bank: "techcombank", stk: "3344556677", category: "grocery", catLabel: "Chợ-Siêu thị", icon: "shopping-bag" },
  { group: "familiar", label: "Trạm Xăng Petrolimex Số 14", payee: "Trạm Xăng Petrolimex Số 14", amount: 50000, bank: "bidv", stk: "5566778899", category: "move", catLabel: "Di chuyển", icon: "car" },
  { group: "unknown", label: "Tiệm Tạp Hóa Cô Ba", payee: "Tiệm Tạp Hóa Cô Ba", holder: "NGUYEN THI BA", amount: 45000, bank: "agribank", stk: "1020304050", icon: "store" },
  { group: "unknown", label: "Katinat Saigon Kafe", payee: "Katinat Saigon Kafe", amount: 65000, bank: "mbbank", stk: "1122334455", icon: "coffee" },
  { group: "unknown", label: "Nhà Thuốc Long Châu #412", payee: "Nhà Thuốc Long Châu #412", amount: 115000, bank: "vietinbank", stk: "2233445566", icon: "heart" },
  { group: "unknown", label: "Bida & Gaming Club 88", payee: "Bida & Gaming Club 88", amount: 90000, bank: "acb", stk: "4455667788", icon: "gamepad-2" },
  { group: "unknown", label: "Phụ Kiện TechZone", payee: "Phụ Kiện TechZone", amount: 145000, bank: "vpbank", stk: "6677889900", icon: "smartphone" },
  { group: "unknown", label: "Rửa Xe Minh Phát", payee: "Rửa Xe Minh Phát", amount: 30000, bank: "sacombank", stk: "7788990011", icon: "car" },
  { group: "danger", label: "Công ty TNHH Vàng Chanh", payee: "Công ty TNHH Vàng Chanh", amount: 450000, bank: "acb", stk: "9988776655", icon: "alert-triangle", scam: true, risk: 94 },
];
const QR_GROUP_LABEL = { familiar: "Quen thuộc", unknown: "Chỗ lạ", danger: "Cảnh báo" };
function normalizeMerchant(v) {
  return noAccent(String(v || "")).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function merchantKey(payee, stk) { return normalizeMerchant(payee) + "|" + (stk || ""); }
function defaultKnownMerchants() {
  const out = {};
  DEMO_MERCHANTS.filter(m => m.category).forEach(m => { out[merchantKey(m.payee, m.stk)] = m.category; });
  return out;
}
function loadKnownMerchants() {
  let map = null;
  try {
    const raw = JSON.parse(localStorage.getItem(MERCHANT_KEY_KEY) || "null");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) map = raw;
  } catch (_) {}
  // Seed đủ 3 cửa quen thuộc (Cơm Tấm Sà Bì Chưởng / Circle K Quận 7 /
  // Trạm Xăng Petrolimex Số 14) cả khi localStorage đã có map dở chỉ vài chỗ.
  const seeded = defaultKnownMerchants();
  let changed = !map;
  if (!map) map = {};
  Object.keys(seeded).forEach((k) => {
    if (!Object.prototype.hasOwnProperty.call(map, k)) { map[k] = seeded[k]; changed = true; }
  });
  if (changed) { try { localStorage.setItem(MERCHANT_KEY_KEY, JSON.stringify(map)); } catch (_) {} }
  return map;
}
function saveKnownMerchants(map) {
  try { localStorage.setItem(MERCHANT_KEY_KEY, JSON.stringify(map || {})); } catch (_) {}
}
let knownMerchants = loadKnownMerchants();
function knownCategory(payee, stk) { return knownMerchants[merchantKey(payee, stk)] || null; }
function rememberMerchant(payee, stk, category) {
  const key = merchantKey(payee, stk);
  if (!key || key === "|") return;
  knownMerchants[key] = category;
  saveKnownMerchants(knownMerchants);
}
/* Nhận diện danh mục từ câu trả lời tự do của người dùng. */
function categoryFromAnswer(text) {
  const t = noAccent(String(text || "")).toLowerCase();
  const rules = [
    ["move", /rua xe|di chuyen|xang|grab|taxi|xe om|may bay|ve xe|giu xe|phuong tien|petrol|do xang/],
    ["study", /hoc|sach|giao trinh|khoa hoc|lop hoc|dai hoc|truong/],
    ["fun", /giai tri|bida|game|karaoke|phim|cinema|concert|the thao|gym|netflix/],
    ["grocery", /tap hoa|sie thi|cho|thuoc|duoc|thuc pham|rau|gia dung|vo sinh|hang nhat|do dung/],
    ["shopping", /mua sam|quan ao|phu kien|dien tu|dien thoai|my pham|trang suc|giay|tui|laptop|noi that/],
    ["food", /an uong|an sang|an trua|an toi|ca phe|cafe|tra sua|nuoc|do an|nha hang|quan an|bun|pho|banh mi/],
  ];
  for (const [id, re] of rules) if (re.test(t)) return id;
  const hit = MERCHANT_CATS.find(c => noAccent(c[1]).toLowerCase() === t.trim());
  return hit ? hit[0] : null;
}
/* Xưng hô đúng vai nhân vật (cô/chú/em/anh…) trong câu hỏi lại merchant. */
function personaAddress() {
  const p = (window.__vmCharacter && window.__vmCharacter.characterId) || (S && S.persona) || "";
  if (/wife|husband|girlfriend|boyfriend|ban_gai|ban_trai|chong|vo\b/i.test(p)) return { self: "em", you: "anh", tail: "nha" };
  if (/mom|me\b/i.test(p)) return { self: "mẹ", you: "con", tail: "nhé" };
  if (/dad|ba\b/i.test(p)) return { self: "ba", you: "con", tail: "nha" };
  if (/secretary|thu_ky|co_van|ai_advisor/i.test(p)) return { self: "tôi", you: "bạn", tail: "nha" };
  if (/duck|meo/i.test(p)) return { self: "tớ", you: "bạn", tail: "nha" };
  return { self: "mình", you: "bạn", tail: "nha" };
}
function catName(id) {
  const fromState = ((S && S.categories) || []).find((c) => c.id === id);
  if (fromState && fromState.name) return fromState.name;
  return (MERCHANT_CATS.find(c => c[0] === id) || ["other", "Chi tiêu khác"])[1];
}
const cap = (s) => { const v = String(s || ""); return v ? v[0].toUpperCase() + v.slice(1) : v; };
let merchantInquiryTimer = null;
function askMerchantCategory(inquiry) {
  if (!S || !inquiry) return;
  const a = personaAddress();
  const card = { from: "ai", kind: "merchant_inquiry", txId: inquiry.txId, merchantKey: inquiry.merchantKey,
    payee: inquiry.payee, amount: inquiry.amount, ts: new Date().toISOString() };
  const say = (window.MomonChat && typeof window.MomonChat.say === "function") ? window.MomonChat.say : null;
  if (say) {
    say(`${cap(a.self)} thấy ${inquiry.payee} này lần đầu, vừa trừ ${fmt(inquiry.amount || 0)}. ${cap(a.you)} tiêu ở chỗ này vào nhóm nào để ${a.self} nhớ cho lần sau?`);
    say(null, card);
  } else {
    S.chat.push({ from: "ai", kind: "text", text:
      `${cap(a.self)} thấy ${inquiry.payee} này lần đầu, vừa trừ ${fmt(inquiry.amount || 0)}. ${cap(a.you)} tiêu ở chỗ này vào nhóm nào để ${a.self} nhớ cho lần sau?`,
      ts: new Date().toISOString() });
    S.chat.push(card);
  }
  persistLedger(); renderChat(); renderHome();
  try {
    window.VaultMateChatHead?.notify(`${inquiry.payee}: tiêu ở nhóm nào?`, "happy");
    setChatHeadVisible(true);
  } catch (_) {}
}
function scheduleMerchantInquiry(inquiry) {
  S.pendingMerchantInquiry = inquiry;
  try { window.parent.postMessage({ type: "MOMON_MERCHANT_INQUIRY", inquiry: inquiry }, "*"); } catch (_) {}
  clearTimeout(merchantInquiryTimer);
  merchantInquiryTimer = setTimeout(() => {
    merchantInquiryTimer = null;
    if (!S || !S.pendingMerchantInquiry || S.pendingMerchantInquiry.txId !== inquiry.txId) return;
    askMerchantCategory(S.pendingMerchantInquiry);
  }, 1100);
}
/* Trả lời chip, câu tự do, hoặc message MOMON_MERCHANT_ANSWER từ parent. */
function answerMerchantCategory(text, opts) {
  const pending = S && S.pendingMerchantInquiry;
  const forced = opts && typeof opts === "object" ? opts : null;
  if (!pending && !forced) return false;
  const raw = String(text || "").trim();
  let cat = forced && forced.category ? String(forced.category) : "";
  if (!cat) cat = MERCHANT_CATS.some(c => c[0] === raw) ? raw : categoryFromAnswer(raw);
  if (!cat) cat = "other";
  const key = forced && forced.merchantKey ? forced.merchantKey : (pending && merchantKey(pending.payee, pending.stk));
  if (key) { knownMerchants[key] = cat; saveKnownMerchants(knownMerchants); }
  else if (pending) rememberMerchant(pending.payee, pending.stk, cat);
  // Map đã đổi trong phiên này → đảm bảo image/badge QR dùng category mới.
  try { knownMerchants = loadKnownMerchants(); } catch (_) {}
  const txId = (forced && forced.txId) || (pending && pending.txId);
  const tx = (S.history || []).find(t => t.id === txId);
  if (tx) {
    // Trừ khỏi nhóm cũ (kể cả "other" của lần hỏi đầu) rồi cộng sang nhóm mới.
    if (tx.category && tx.category !== cat && S.cat_spend) {
      const prev = S.cat_spend[tx.category] || 0;
      S.cat_spend[tx.category] = Math.max(0, prev - (Number(tx.amount) || 0));
    }
    tx.category = cat;
    if (S.cat_spend) S.cat_spend[cat] = (S.cat_spend[cat] || 0) + (Number(tx.amount) || 0);
  }
  S.pendingMerchantInquiry = null;
  clearTimeout(merchantInquiryTimer);
  const label = (pending && pending.payee) || (forced && (forced.payee || forced.merchantKey)) || "chỗ này";
  const a = personaAddress();
  S.chat.push({ from: "user", kind: "text", text: raw, ts: new Date().toISOString() });
  S.chat.push({ from: "ai", kind: "text", text:
    `Rồi, ${a.you} tiêu ở ${label} ${cat === "other" ? "sẽ để riêng" : "tính vào " + catName(cat)}. ${a.self} nhớ mãi rồi, lần sau không hỏi lại ${a.tail}!`,
    ts: new Date().toISOString() });
  persistLedger(); renderChat(); renderHome();
  try { drawDonut(false); } catch (_) {}
  if ($("#s-history") && !$("#s-history").classList.contains("hide")) { try { renderHistory(); } catch (_) {} }
  showTeaser(`Đã nhớ ${label}: ${catName(cat)}`);
  return true;
}
/* Parent (iOS shell / widget) trả lời hộ: MOMON_MERCHANT_ANSWER {merchantKey, category}
   → lưu known_merchants + sửa tx + renderHome, xoá pendingMerchantInquiry. */
window.addEventListener("message", (e) => {
  const d = e.data;
  if (!d || typeof d !== "object" || d.type !== "MOMON_MERCHANT_ANSWER") return;
  const inquiry = (S && S.pendingMerchantInquiry) || null;
  const merchantKeyIn = d.merchantKey || (inquiry && inquiry.merchantKey) || "";
  const category = MERCHANT_CATS.some(c => c[0] === d.category) ? d.category : (d.category ? "other" : "");
  if (!merchantKeyIn || !category) return;
  if (answerMerchantCategory(category, {
    merchantKey: merchantKeyIn, category: category,
    txId: d.txId || (inquiry && inquiry.txId) || "",
  })) {
    try { window.parent.postMessage({ type: "MOMON_MERCHANT_LEARNED", merchantKey: merchantKeyIn, category: category }, "*"); } catch (_) {}
  }
});
let momonRequestTail = Promise.resolve();
function requestMomonReply(text, event = "") {
  // A user message waits for an in-flight situation instead of becoming a false error.
  const request = momonRequestTail.then(() => performMomonRequest(text, event));
  momonRequestTail = request.catch(() => {});
  return request;
}
async function performMomonRequest(text, event) {
  momonRequestBusy = true;
  try {
    // Bản tĩnh (local 8766) không có /api/momon-llm → server trả 501 và ghi
    // console error. Fallback local giữ nguyên luồng chat, không lỗi Console.
    if (location.protocol === "file:" || /^127\.0\.0\.1$|^localhost$/.test(location.hostname)) {
      const reply = window.MomonEmotion
        ? MomonEmotion.generateLocalReply(String(text || ""), vmEmotionCtx())
        : {text: "Mình đã ghi nhận. Bạn có thể kiểm tra số dư hoặc hạn mức trong ví nhé."};
      if (typeof reply === "string") return { text: reply };
      // Adapt the local engine's decision to the same offer contract as the API.
      const grant = Math.min(Number(S?.vault_locked) || 0, Math.max(0, Math.round(Number(reply.grantAllowance) || 0)));
      return reply.isScam || !grant ? reply : { ...reply, approved_amount: grant, requested_amount: grant };
    }
    let excuse = null;
    try { excuse = window.MomonEmotion && MomonEmotion.trackExcuse ? MomonEmotion.trackExcuse(text) : null; } catch (_) {}
    if (excuse && excuse.isRepeatedExcuse) { window.__momonLastExcuse = excuse; }
    const todayStr = new Date().toDateString();
    const unlocksToday = (S.chat || []).filter(m => m.kind === "negotiation" && m.done && m.ts && new Date(m.ts).toDateString() === todayStr);
    const response = await fetch("/api/momon-llm", {
      signal: AbortSignal.timeout(70000),
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({text, event, context: {...vmEmotionCtx(),
        vault_locked:S.vault_locked, total_balance:S.total_balance,
        repeat_excuse: !!(excuse && excuse.isRepeatedExcuse), repeat_keyword: excuse && excuse.keyword || "",
        unlocked_today_count: unlocksToday.length, unlocked_today_total: unlocksToday.reduce((n,m)=>n+(Number(m.confirmed)||Number(m.approved)||0),0),
        pending_offer:[...(S.chat || [])].reverse().find(m => m.kind === "negotiation" && !m.expired) || null,
        history:(S.history || []).slice(0,8), emotion:window.MomonEmotion?.getState(),
        local_time:new Date().toString()},
        messages:(S.chat || []).filter(m => m.kind === "text" && typeof m.text === "string")
          .slice(-12).map(m => ({role:m.from === "user" ? "user" : "assistant", content:m.text.slice(0,1200)}))})
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || typeof result?.text !== "string" || !result.text.trim()) {
      const errors = {
        upstream_error:"Máy chủ chưa kết nối được dịch vụ AI. Tin nhắn chưa được gửi thành công; chưa có tiền nào được chuyển.",
        upstream_not_configured:"Máy chủ chưa được cấu hình kết nối AI.",
        malformed_model_output:"Dịch vụ AI trả về nội dung chưa hợp lệ. Bạn có thể thử lại.",
        rate_limiter_unavailable:"Dịch vụ đang tạm gián đoạn. Bạn có thể thử lại sau.",
        minute:"Bạn đang gửi quá nhanh. Vui lòng chờ một phút.",
        daily:"Ứng dụng đã chạm giới hạn trò chuyện hôm nay."
      };
      throw new Error(errors[result?.error] || "Chưa gửi được tin nhắn. Vui lòng thử lại.");
    }
    return result;
  } finally { momonRequestBusy = false; }
}
async function momonSituation(type) {
  if (!S || S._fresh || momonRequestBusy || !["exhausted","night","spending","checkin","half","low","vault_break","limit","scam"].includes(type)) return;
  const now = Date.now(), key = "momon_situation_" + type;
  const cooldown = type === "checkin" ? 24 * 60 * 60 * 1000 : 3 * 60 * 60 * 1000;
  try { if (now - Number(localStorage.getItem(key) || 0) < cooldown) return; } catch (_) {}
  try {
    const reply = await requestMomonReply("", type);
    S.chat.push({from:"ai",kind:"text",text:reply.text,ts:new Date().toISOString()});
    const em = window.MomonEmotion?.getState();
    if (em) { em.currentMood = reply.mood; MomonEmotion.saveState(em); }
    localStorage.setItem(key,String(now)); persistLedger();
    window.VaultMateChatHead?.notify(reply.text,reply.mood);
    renderAllCharacterAvatars(); renderChat(); syncHomeFrame();
  } catch (_) { /* No scripted response pretending to be an LLM. */ }
}
setInterval(() => {
  if (document.visibilityState === "visible" && S && !S._fresh && !chatOpen && !document.querySelector("#s-home.hide")) momonSituation("checkin");
}, 15 * 60 * 1000);

/* ---------- SAFE CONFIRM: typed commitment chặn giao dịch rủi ro ----------
   Chỉ chốt bằng câu cam kết gõ tay; mọi lối thoát đều huỷ payload, không trừ tiền. */
const SAFE_CONFIRM_KEY = "momon_pending_safe_confirm";
const SAFE_LOG_KEY = "momon_safe_confirm_log";
let pendingSafeConfirm = null;
function logSafeConfirm(decision) {
  try {
    const p = pendingSafeConfirm || {};
    const logs = JSON.parse(localStorage.getItem(SAFE_LOG_KEY) || "[]");
    const arr = Array.isArray(logs) ? logs : [];
    arr.unshift({ ts: new Date().toISOString(), amount: Number(p.amount) || 0, payee: p.payee || "", decision });
    localStorage.setItem(SAFE_LOG_KEY, JSON.stringify(arr.slice(0, 20)));
  } catch (_) {}
}
function clearSafeConfirm() {
  pendingSafeConfirm = null;
  try { sessionStorage.removeItem(SAFE_CONFIRM_KEY); } catch (_) {}
}
function openSafeConfirm(payload) {
  pendingSafeConfirm = payload || null;
  try { sessionStorage.setItem(SAFE_CONFIRM_KEY, JSON.stringify(payload)); } catch (_) {}
  const reasons = $("#sc-reasons");
  reasons.replaceChildren(...(payload?.receiver?.qrRisks || SCAM_REASONS).slice(0,3).map(text => {
    const li = document.createElement("li"); li.textContent = text; return li;
  }));
  openSub("s-safe-confirm");
  return true;
}
(function bindSafeConfirm() {
  const btn = $("#sc-continue");
  if (!btn) return;
  btn.onclick = () => {
    if (btn.disabled) return;
    let payload = pendingSafeConfirm;
    try { payload = payload || JSON.parse(sessionStorage.getItem(SAFE_CONFIRM_KEY) || "null"); } catch (_) {}
    if (!payload) { toast("Phiên xác nhận đã hết hạn, thử lại nhé"); show("s-home"); return; }
    logSafeConfirm("confirmed");
    clearSafeConfirm();
    // Rời màn chốt trước khi chạy tiền: HOLD/receipt sẽ mở đè lên màn trước đó.
    const prev = navStack.pop();
    show(prev && prev !== "s-safe-confirm" ? prev : "s-home");
    // __safeConfirmed đi kèm payload vì momon-realism.js wrapper chỉ chuyển tiếp
    // tham số đầu tiên; nếu chỉ dùng opts thì cờ bị mất → mở lại màn chốt (vòng lặp).
    try { window.moveMoney(Object.assign({}, payload, { __safeConfirmed: true }), { skipSafeConfirm: true }); }
    catch (_) { show("s-home"); }
  };
  const cancel = () => { logSafeConfirm("cancelled"); clearSafeConfirm(); show("s-home"); };
  const back = $("#sc-back"); if (back) back.onclick = cancel;
  const cc = $("#sc-cancel"); if (cc) cc.onclick = cancel;
  const home = $("#sc-home"); if (home) home.onclick = cancel;
  const hotline = $("#sc-hotline"); if (hotline) hotline.onclick = () => toast("Đã kết nối tư vấn an toàn Momon");
})();

async function moveMoney({ amount, payee, kind, receiver } = {}, opts = {}) {
  // __safeConfirmed đi kèm payload (wrapper của momon-realism.js bỏ tham số thứ 2).
  opts = (opts && opts.skipSafeConfirm) || arguments[0] && arguments[0].__safeConfirmed
    ? Object.assign({}, opts, { skipSafeConfirm: true }) : opts;
  if (!amount || amount <= 0) { toast("Số tiền không hợp lệ"); return false; }
  // Guard: state có thể chưa nạp xong (boot async) — dùng ensureState() thay vì
  // để undefined/null giết luồng tiền (TypeError wallet_allowance).
  const st = ensureState();
  st.chat = st.chat || []; st.history = st.history || []; st.categories = st.categories || [];
  const info = receiver || {};
  if (!opts.skipSafeConfirm && (info.qr ? info.qrRisks?.length : info.scam || /blocked_scam/i.test(String(info.status || "")))) {
    return openSafeConfirm({ amount, payee, kind, receiver: { ...info } }) && false;
  }
  if (info.scam && !info.qr) {
    if (window.MomonEmotion) {
      const vc = window.__vmCharacter;
      window.MomonEmotion.evaluateTransaction({ type: "qr", amount, payee: info.payee || payee, category: info.category, dailyCap: S.daily_cap, charId: (vc && vc.characterId) || S.persona, scam: true });
      syncHomeFrame();
    }
    S.chat.push({ from: "system", kind: "scam_block", payee: info.payee || payee, amount, reasons: SCAM_REASONS, ts: new Date().toISOString() });
    renderChat();
    openScamSheet(info.payee || payee, amount);
    return false;
  }
  // Chỗ lạ (merchantKey chưa học) → để category "other" rồi hỏi học sau 1.1s.
  const mKey = merchantKey(info.payee || payee, info.stk);
  const learnedCat = knownCategory(info.payee || payee, info.stk);
  const spendCat = info.category || learnedCat || "other";
  // Giao dịch duyệt: /api/transfer trừ Ví + ghi S.history (ts thật) + cat_spend.
  // moveMoney KHÔNG tự tạo thêm dòng — tránh đếm đôi (45k thành 90k).
  const r = await api("/api/transfer", { payee: payee || kind, amount, category: spendCat,
    excludeSpend: opts.excludeSpend === true || spendCat === "withdraw" });
  // API có thể trả state rỗng/thiếu (mock, lỗi mạng) — không để undefined giết luồng.
  if (!r || !r.state) { toast("Két chưa trả lời được, thử lại nhé!"); return false; }
  if (r.decision === "HOLD") {
    S = r.state;
    S.pending_hold = { id: "hold-" + Date.now(), payee, amount,
      lacking: amount - S.wallet_allowance, category: spendCat, ts: Date.now() };
    persistLedger();
    openChat();
    openLimitSheet(amount - S.wallet_allowance, amount, payee);
    return false;
  }
  var _brk = S.__vaultBroken, _brkHist = (S.history || []).filter(function(h){ return /phá két/i.test(h.payee); });
  S = r.state;
  S.chat = S.chat || []; S.history = S.history || []; S.categories = S.categories || [];
  if (S.pending_hold && S.pending_hold.payee === payee && Number(S.pending_hold.amount) === Math.round(Number(amount))) {
    delete S.pending_hold;
    persistLedger();
  }
  if (typeof S.vault_locked !== "number") S.vault_locked = Math.max((S.total_balance || 0) - (S.wallet_allowance || 0), 0);
  if (_brk) {
    S.__vaultBroken = true; S.vault_locked = S.__brkVault ?? S.vault_locked;
    _brkHist.forEach(function(h){ if (!(S.history || []).some(function(x){ return x.id === h.id; })) S.history.unshift(h); });
    S.total_balance = (S.wallet_allowance || 0) + (S.vault_locked || 0) + (S.piggyBalance || 0);
  }
  // Dòng giao dịch vừa tạo: bổ sung stk/bank/note để receipt + Lịch sử QR
  // hiển thị đúng, nhưng KHÔNG thêm dòng mới (chống đếm đôi). Tìm đúng khoản
  // vừa chuyển (payee + amount + out) thay vì tin S.history[0] — phá két có
  // thể đã unshift dòng khác lên đầu.
  const wantPayee = String(info.payee || payee || kind || "");
  const tx = S.history.find((h) => h && h.dir === "out" &&
      Number(h.amount) === Math.round(Number(amount)) &&
      String(h.payee) === wantPayee) || S.history[0] || {};
  tx.bank = info.bank || tx.bank || null;
  tx.stk = info.stk || tx.stk || "";
  tx.phone = info.phone || tx.phone || "";
  tx.note = info.message || tx.note || "";
  const needLearn = !learnedCat && !info.category;
  if (needLearn) tx.category = "other";
  S.spent_today = spentTodayFromHistory(S);
  persistLedger();
  renderHistory();
  if (window.MomonEmotion) {
    const vc = window.__vmCharacter;
    const ev = window.MomonEmotion.evaluateTransaction({ type: "transfer", amount, payee: info.payee || payee || kind, category: tx.category, dailyCap: S.daily_cap, charId: (vc && vc.characterId) || S.persona });
    if (ev && ev.speech && window.VaultMateChatHead) window.VaultMateChatHead.notify(ev.speech);
  }
  closeSheet(); renderChat(); renderHome(); syncHomeFrame();
  const ratioSp = S.daily_cap ? S.spent_today / S.daily_cap : 0;
  const hour = new Date().getHours();
  if (S.wallet_allowance <= 0) momonSituation("exhausted");
  else if (hour >= 23 || hour < 4) momonSituation("night");
  else if (ratioSp >= 0.8) momonSituation("low");
  else if (ratioSp >= 0.5) momonSituation("half");
  else momonSituation("spending");
  const last = S.history[0] || {};
  showReceipt({
    title: kind, amount, payee: info.payee || payee,
    bank: info.bank, stk: info.stk, phone: info.phone,
    id: last.id, ts: last.ts, category: last.category,
  });
  // Học phân loại: merchantKey lạ → tx để "other" rồi hỏi sau 1.1s.
  // Familiar merchant (đã seed) có spendCat = category đã học nên không hỏi.
  if (!learnedCat && !info.category && last && last.id) {
    last.category = "other";
    const payeeName = info.payee || payee;
    scheduleMerchantInquiry({
      txId: last.id, merchantKey: mKey,
      payee: payeeName, stk: info.stk || "", amount,
    });
  }
  return true;
}
function openLimitSheet(lack, amount, payee) {
  const lst = ensureState();
  const pn = lst.persona_name || "người giữ két";
  openSheetHTML(`<div class="sh-warn"><b>Vượt hạn mức hôm nay!</b>
      Còn thiếu <strong>${fmt(lack)}</strong> so với hạn mức ví hôm nay (${fmt(lst.wallet_allowance)}).</div>
    <p class="muted" style="margin:0 0 12px">Giao dịch <b>${fmt(amount)}</b> tới <b>${payee}</b> đang chờ duyệt.</p>
    <button class="btn primary" id="lim-ask">Xin ${pn} mở thêm hạn mức</button>
    <button class="btn ghost" id="lim-cancel">Để sau</button>`);
  $("#lim-ask").onclick = () => {
    closeSheet();
    if (!chatOpen) openChat();
    send(`Anh ơi cho em thêm ${fmt(lack)} nữa nhé, em cần chuyển ${fmt(amount)} cho ${payee}.`);
  };
  $("#lim-cancel").onclick = closeSheet;
}
function openScamSheet(payee, amount) {
  openSheetHTML(`<div class="sh-warn"><b>${ico("x")} Tài khoản có dấu hiệu lừa đảo</b>
      Giao dịch <strong>${fmt(amount)}</strong> tới <b>${payee}</b> đã bị chặn.</div>
    <ul class="muted" style="padding-left:18px;line-height:1.6;margin:0 0 14px">${SCAM_REASONS.map((r) => `<li>${r}</li>`).join("")}</ul>
    <button class="btn primary" id="scam-ok">Tôi hiểu</button>
    <button class="btn ghost" id="scam-chat">Báo cho ${(S && S.persona_name) || "người giữ két"}</button>`);
  $("#scam-ok").onclick = () => { closeSheet(); show("s-home"); };
  $("#scam-chat").onclick = () => { closeSheet(); if (!chatOpen) openChat(); send(`Có tài khoản nghi lừa đảo ${payee} vừa bị chặn, anh xem giúp em nhé.`); };
}

/* ---------- TRẢ LẠI NHÂN VẬT GIỮ KÉT (chat + Chuyển tiền) ----------
   Tiền đi từ VÍ chi tiêu sang Két của nhân vật đang giữ két. Dùng chung
   commitLedgerChange(mode:"internal", dir:"out"): ví giảm, két tăng,
   total_balance và spent_today KHÔNG đổi, không đụng cat_spend/chi tiêu. */
const KEEPER_RETURN_KEY = "momon_keeper_return_v1";
function keeperIdentity() {
  const vc = window.__vmCharacter;
  let name = (vc && vc.name) || (S && S.persona_name) || "";
  let role = (vc && (vc.characterId || vc.id)) || (S && S.persona) || "";
  if (!name || !role) {
    try {
      const saved = JSON.parse(localStorage.getItem("vaultmate_selected_character") || "null");
      if (saved) { name = name || saved.name || ""; role = role || saved.characterId || saved.id || ""; }
    } catch (_) {}
  }
  return { id: role || "keeper", name: String(name || "người giữ két").trim() || "người giữ két" };
}
/* "a trả e 200k nhé" và biến thể: nhận diện cả chữ có dấu và không dấu. */
function parseKeeperReturn(text) {
  const raw = String(text || "");
  const t = noAccent(raw).toLowerCase().replace(/\s+/g, " ").trim();
  if (!t || !/(^|\s)(tra|hoan|pay|chuyen lai|chuyen ve)(\s|$)/.test(t)) return null;
  // Phải nhắm vào người giữ két (e/em/anh/cô/chị/bạn/Mẹ...) chứ không phải "trả tiền nhà".
  if (!/(tra|hoan|pay|chuyen lai|chuyen ve)\s+(?:(?:lai|cho|ve|ve lai|cho lai|lai cho)\s+)*(e|em|anh|chi|co|ba|me|ban|vo|chong|nguoi giu ket)\b/.test(t)) return null;
  if (/(xin|them han|mo han|vuot han|tra no|tra gop|chuyen tien|chuyen khoan)/.test(t)) return null;
  let m = t.match(/(\d+(?:[.,]\d+)?)\s*(k\b|nghin|ngan|tr\b|trieu|d\b|vnd|dong)/);
  let amount = 0;
  if (m) {
    const n = Number(String(m[1]).replace(",", "."));
    const unit = m[2];
    amount = /^tr/.test(unit) ? Math.round(n * 1000000) : /^(d|vnd|dong)/.test(unit) ? Math.round(n) : Math.round(n * 1000);
  } else {
    m = t.match(/\b(\d[\d.,]{3,})\b/);
    if (m) amount = Math.round(Number(String(m[1]).replace(/[.,]/g, "")));
  }
  if (!amount || amount <= 0) return null;
  return { amount, raw: raw.trim() };
}
/* Sổ dùng chung cho hai cửa vào; chống bấm đôi bằng txId + cờ submitting
   gắn trên chính payload (không dùng biến module dùng chung). */
const keeperReturnPending = { busy: false, data: null };
function openKeeperReturnConfirm(amount, source) {
  const st = ensureState();
  const who = keeperIdentity();
  const amt = Math.max(0, Math.round(Number(amount) || 0));
  const wallet = Number(st.wallet_allowance) || 0;
  if (!amt || st._fresh) { toast("Chưa có khoản nào để trả"); return false; }
  if (amt > wallet) {
    toast(`Ví chỉ còn ${fmt(wallet)}, chưa đủ trả ${fmt(amt)} cho ${who.name}`);
    return false;
  }
  keeperReturnPending.data = { amount: amt, who, source: source || "chat",
    txId: KEEPER_RETURN_KEY + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) };
  const p = keeperReturnPending.data;
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px;display:flex;align-items:center;gap:7px">${ico("wallet")} Trả lại ${who.name}</h3>
    <p class="muted" style="margin:0 0 12px">Chuyển từ Ví chi tiêu vào Két của ${who.name}. Đây là điều phối nội bộ: tổng quỹ không đổi, không tính chi tiêu hôm nay.</p>
    <div class="sh-bal"><span>Số tiền trả</span><b>${fmt(p.amount)}</b></div>
    <div class="sh-bal"><span>Số dư ví hiện tại</span><b>${fmt(wallet)}</b></div>
    <div class="sh-bal"><span>Ví còn lại sau trả</span><b>${fmt(Math.max(0, wallet - p.amount))}</b></div>
    <button class="btn primary" id="kr-go" style="margin-top:14px">${ico("check")} Xác nhận trả ${who.name}</button>
    <button class="btn ghost" id="kr-cancel" style="margin-top:8px">Để sau</button>`);
  const btn = $("#kr-go");
  btn.onclick = () => {
    // Double-tap guard: khoá ngay trước khi chạm sổ; tap sau bị bỏ qua.
    if (keeperReturnPending.busy || keeperReturnPending.data !== p) return;
    keeperReturnPending.busy = true;
    btn.disabled = true;
    try {
      const entry = commitLedgerChange({ amount: p.amount, mode: "internal", dir: "out",
        bucket: "vault", payee: "Trả lại " + p.who.name, category: "internal",
        txId: p.txId, note: "Trả lại tiền cho " + p.who.name + " • " + p.source });
      closeSheet(); renderChat(); renderHome(); syncHomeFrame();
      if (!entry) { toast("Khoản này đã được trả rồi"); return; }
      toast(`Đã trả ${fmt(p.amount)} cho ${p.who.name}`);
      return showReceipt({ title: "Trả lại " + p.who.name, amount: p.amount,
        payee: p.who.name, id: entry.id, ts: entry.ts, category: "internal" });
    } finally {
      keeperReturnPending.busy = false;
      keeperReturnPending.data = null;
    }
  };
  const cancel = $("#kr-cancel"); if (cancel) cancel.onclick = () => { keeperReturnPending.data = null; closeSheet(); };
  return true;
}
window.keeperReturnParse = parseKeeperReturn;
window.openKeeperReturnConfirm = openKeeperReturnConfirm;
/* Hook đặt tại app.js send(): KHÔNG sửa momon-chat.js (costReply thuộc về nó). */
function maybeInterceptKeeperReturn(text) {
  const parsed = parseKeeperReturn(text);
  if (!parsed || !S || S._fresh) return false;
  return openKeeperReturnConfirm(parsed.amount, "chat");
}
/* Cửa vào thứ hai: người nhận "Két" trong màn Chuyển tiền. */
function openKeeperReturnSheet() {
  const st = ensureState();
  const who = keeperIdentity();
  const wallet = Number(st.wallet_allowance) || 0;
  const avatar = window.getCharacterAvatarSVG
    ? (window.getCharacterAvatarSVG(who.id === "keeper" ? "ban_gai" : who.id) || "")
    : "";
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px;display:flex;align-items:center;gap:7px">${ico("lock")} Trả lại ${who.name}</h3>
    <p class="muted" style="margin:0 0 12px">Trả tiền cho người giữ két. Tiền đi từ Ví chi tiêu vào Két — nội bộ, không tính chi tiêu.</p>
    <div class="sh-bal"><span>Người nhận</span><b style="display:flex;align-items:center;gap:8px">${avatar ? `<span style="width:26px;height:26px;border-radius:50%;overflow:hidden;background:#FCE7F3;display:inline-grid;place-items:center">${avatar}</span>` : ""}Két của ${who.name}</b></div>
    <div class="sh-bal"><span>Số dư ví hiện tại</span><b>${fmt(wallet)}</b></div>
    <label class="fld">Số tiền trả (đ)<input id="krs-amt" inputmode="numeric" placeholder="0"></label>
    <div class="sh-chips">${[50000, 100000, 200000, 500000].map((a) => `<button data-krsa="${a}">${a / 1000}k</button>`).join("")}</div>
    <p class="muted" id="krs-hint" style="margin:4px 0 0">Tối đa ${fmt(wallet)} theo số dư ví.</p>
    <button class="btn primary" id="krs-go" style="margin-top:12px">${ico("arrow-right")} Tiếp tục</button>`);
  const inp = $("#krs-amt");
  const hint = $("#krs-hint");
  if (inp) inp.oninput = () => {
    inp.value = groupThousand(digitsOnly(inp.value).slice(0, 9));
    const a = parseAmount(inp.value);
    if (hint) {
      const over = a > wallet;
      hint.classList.toggle("over", over);
      hint.textContent = over
        ? `Ví chỉ còn ${fmt(wallet)} — chưa đủ ${fmt(a)}.`
        : `Tối đa ${fmt(wallet)} theo số dư ví.`;
    }
  };
  $$("#sheet-body [data-krsa]").forEach((b) => (b.onclick = () => {
    inp.value = groupThousand(b.dataset.krsa);
    inp.dispatchEvent(new Event("input"));
  }));
  const go = $("#krs-go");
  if (go) go.onclick = () => {
    if (go.disabled) return;
    const a = parseAmount(inp.value);
    if (!a) return toast("Nhập số tiền muốn trả trước nhé");
    go.disabled = true;
    // Kiểm tra số dư + xác nhận dùng chung với cửa chat.
    if (!openKeeperReturnConfirm(a, "transfer")) go.disabled = false;
  };
}
window.openKeeperReturnSheet = openKeeperReturnSheet;
function renderKeeperRecipient(q) {
  const screen = $("#s-transfer");
  if (!screen) return;
  const scroll = screen.querySelector(".scroll");
  if (!scroll) return;
  let host = scroll.querySelector("#tf-keeper");
  if (!host) {
    host = document.createElement("div");
    host.id = "tf-keeper";
    const head = scroll.querySelector(".sec-head");
    if (head) scroll.insertBefore(host, head); else scroll.appendChild(host);
  }
  const who = keeperIdentity();
  const st = ensureState();
  const needle = noAccent(String(q || "")).toLowerCase();
  const hay = noAccent(`${who.name} két keeper người giữ két`).toLowerCase();
  host.innerHTML = `
    <div class="sec-head"><h4>Người giữ két</h4><small>Trả lại tiền cho ${who.name}</small></div>
    ${!needle || hay.includes(needle) ? `
    <div class="card list" style="margin-bottom:4px">
      <div class="rc-row" data-keeper="1" role="button" tabindex="0" aria-label="Trả lại tiền cho ${who.name}">
        <span class="rr-av" style="width:38px;height:38px;border-radius:50%;background:#FCE7F3;display:grid;place-items:center">${ico("lock")}</span>
        <div class="m"><b>Két của ${who.name}</b><small>Nội bộ Momon · không phí · không tính chi tiêu</small></div>
        <div class="amt">Ví ${fmt(Number(st.wallet_allowance) || 0)}</div></div>
    </div>` : ""}`;
  const row = host.querySelector("[data-keeper]");
  if (row) {
    const open = () => openKeeperReturnSheet();
    row.onclick = open;
    row.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
  }
}

/* ---------- B) transfer list ---------- */
let tfFilter = "all";
function openTransfer() { openSub("s-transfer"); renderTransfer(); }
function renderTransfer() {
  const q = ($("#tf-search").value || "").toLowerCase();
  $("#bank-grid").innerHTML = BANKS
    .filter((b) => !q || noAccent(b.name).toLowerCase().includes(noAccent(q).toLowerCase()) || b.short.toLowerCase().includes(q))
    .map((b) => `<div class="bk" data-bank="${b.id}">
        ${logoImg(b.file, b.name, "", b.color)}<span>${b.name}</span></div>`).join("")
    || `<p class="muted" style="grid-column:1/-1;text-align:center;padding:12px">Không tìm thấy ngân hàng.</p>`;
  $$("#bank-grid [data-bank]").forEach((el) => (el.onclick = () => openBank(bankById(el.dataset.bank))));
  // Người nhận Két: nhân vật đang giữ két — cùng cửa xác nhận với chat.
  renderKeeperRecipient(q);
  $("#tf-templates").innerHTML = [
    { n: "Mẹ", s: "Vietcombank · ***6602", a: 500000, i: ico("heart") },
    { n: "Tiền nhà tháng", s: "MB Bank · ***1180", a: 3500000, i: ico("home") },
    { n: "Bạn thân", s: "Viettel Money", a: 100000, i: ico("user") },
  ].map((t, i) => `<div class="hc" data-tpl="${i}"><b>${t.i} ${t.n}</b><small>${t.s}</small><div class="hc-amt">${fmt(t.a)}</div></div>`).join("");
  $$("#tf-templates [data-tpl]").forEach((el) => (el.onclick = () => {
    const t = [{ n: "Mẹ", b: "vcb", s: "0123456602", a: 500000 }, { n: "Tiền nhà", b: "mbbank", s: "0011001180", a: 3500000 }, { n: "Bạn thân", b: "viettel", s: "0981234567", a: 100000 }][+el.dataset.tpl];
    openP2P({ name: t.n, nickname: t.n, phone: t.s, bank: t.b, stk: t.s, amount: t.a, scam: false });
  }));
  $$("#tf-filters .pill").forEach((b) => (b.onclick = () => {
    tfFilter = b.dataset.tf;
    $$("#tf-filters .pill").forEach((x) => x.classList.toggle("active", x === b));
    renderRecent();
  }));
  renderRecent();
}
function renderRecent() {
  const all = [
    { name: "Vietcombank", sub: "Chuyển tiền · ***6602", amount: 500000, cat: "Chuyển tiền", icon: ico("banknote"), color: "#006B3E", file: "vcb.svg", file: "vcb.svg", bank: "vcb", stk: "0123456602" },
    { name: "Shop Uy Tín", sub: "MB Bank · ***4321", amount: 120000, cat: "Mua sắm", icon: ico("shopping-bag"), color: "#9B5DE5", file: "mbbank.png", bank: "mbbank", stk: "0987654321" },
    { name: "Quán cơm Bình Minh", sub: "VietQR · ***6789", amount: 35000, cat: "Ăn uống", icon: ico("utensils"), color: "#FF7A45", file: "vietqr.svg", bank: "vcb", stk: "0123456789" },
    { name: "Mẹ", sub: "VietinBank · ***9010", amount: 300000, cat: "Chuyển tiền", icon: ico("heart"), color: "#00BBF9", file: "vietinbank.png", bank: "vietinbank", stk: "1122339010" },
  ];
  const list = tfFilter === "saved" ? all.slice(0, 2) : all;
  $("#tf-recent").innerHTML = list.map((r, i) => `
    <div class="rc-row" data-rec="${i}">
      ${logoImg(r.file, r.name, "", r.color)}
      <div class="m"><b>${r.name}</b><small>${r.sub}</small></div>
      <div class="amt">${fmt(r.amount)}</div></div>`).join("");
  $$("#tf-recent [data-rec]").forEach((el) => (el.onclick = () => {
    const r = list[+el.dataset.rec];
    openP2P({ name: r.name, nickname: r.name, phone: r.sub, bank: r.bank, stk: r.stk, amount: r.amount, category: r.cat, scam: false });
  }));
}
$("#tf-search").oninput = renderTransfer;
$("#tf-paste").onclick = async () => {
  let txt = "0123456789";
  try { txt = (await navigator.clipboard.readText()) || txt; } catch { /* blocked */ }
  const d = digitsOnly(txt).slice(0, 12) || "0123456789";
  toast("Đã dán STK " + maskSTK(d));
  openBank(bankById("vcb"), d);
};
$("#tf-album").onclick = () => openAlbumSheet();
$("#tf-help").onclick = () => toast("Chuyển tiền 24/7, miễn phí nội bộ Momon");

/* ---------- C) bank form ---------- */
let bkState = { bank: BANKS[0], stk: "", holder: "", amount: 0 };
function openBank(bank, stk) {
  bkState = { bank: bank || BANKS[0], stk: stk || "", holder: "", amount: 0 };
  openSub("s-bank");
  $("#bk-stk").value = bkState.stk ? digitsSTK(bkState.stk) : "";
  $("#bk-amt").value = "";
  $("#bk-msg").textContent = "chuyen tien qua Momon";
  updateMsgCount();
  $("#bk-account").classList.add("hide");
  $("#bk-lookup").classList.add("hide");
  paintBankHero();
  $("#bk-hint").textContent = `Hạn mức hôm nay: ${fmt(ensureState().wallet_allowance)}`;
  $("#bk-hint").classList.remove("over");
  if (bkState.stk) lookupHolder();
  validateBank();
}
function paintBankHero() {
  const b = bkState.bank;
  const top = $("#bk-top");
  top.style.background = b.color;
  top.style.setProperty("--bk-c", b.color);
  top.innerHTML = `<span class="bklogo">${logoImg(b.file, b.name, "", b.color)}</span>
    <b id="bk-name">${b.name}</b>
    <button id="bk-change">Đổi ngân hàng ›</button>`;
  $("#bk-change").onclick = () => {
    if (navStack[navStack.length - 1] === "s-transfer") navStack.pop();
    show("s-transfer");
    renderTransfer();
  };
}
function openBankFromQR(q) {
  openBank(bankById(q.bank), q.stk);
  bkState.qr = q;
  bkState.holder = q.payee.toUpperCase();
  $("#bk-amt").value = groupThousand(String(q.amount));
  bkState.amount = q.amount;
  $("#bk-msg").textContent = noAccent(q.payee).toLowerCase().replace(/\s+/g, " ") + " chuyen tien qua Momon";
  updateMsgCount();
  $("#bk-account").classList.remove("hide");
  $("#bk-holder").textContent = bkState.holder;
  $("#bk-bank-sub").textContent = bkState.bank.name;
  validateBank();
}
$("#bk-pick").onclick = () => {
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px">Chọn số tài khoản</h3>
    <p class="muted" style="margin:0 0 12px">Danh bạ đã lưu trên ${bkState.bank.name}.</p>
    <div class="mini-menu">${[["Nguyễn Văn A", "0123456789"], ["Trần Thị B", "0987654321"], ["Công ty TNHH ABC", "1122334455"]].map(([n, s], i) => `
      <button data-stk="${s}" data-nm="${n}"><span class="mm-ico">${ico("user")}</span><span>${n}<br><small class="muted">${maskSTK(s)}</small></span></button>`).join("")}</div>`);
  $$("#sheet-body [data-stk]").forEach((b) => (b.onclick = () => {
    closeSheet(); $("#bk-stk").value = digitsSTK(b.dataset.stk);
    bkState.stk = b.dataset.stk; lookupHolder();
  }));
};
$("#bk-stk").oninput = () => {
  const el = $("#bk-stk");
  // STK ở ngân hàng 7788990011 là chuỗi số nguyên, không format dấu chấm.
  el.value = String(digitsOnly(el.value));
  bkState.stk = digitsSTK(el.value);
  $("#bk-account").classList.add("hide");
  clearTimeout(bkState._lt);
  if (bkState.stk.length >= 6) { $("#bk-lookup").classList.remove("hide"); bkState._lt = setTimeout(lookupHolder, 300); }
  else $("#bk-lookup").classList.add("hide");
  validateBank();
};
/* Chủ tài khoản tra cứu theo CẶP (ngân hàng, STK) — không lấy theo độ dài
   STK (10 số ở 3 ngân hàng khác nhau từng trả cùng "LE VAN C").
   Khoá "*<STK>" dùng chung cho STK không phụ thuộc ngân hàng; khoá
   "<bank>|<STK>" thắng trước khi cả hai cùng tồn tại. */
const BANK_HOLDERS = {
  "vcb|1029384756": "NGUYEN VAN A",
  "bidv|1029384756": "TRAN THI B",
  "vietinbank|1029384756": "PHAM THI D",
  "vcb|0123456602": "NGUYEN VAN A",
  "vcb|0123456789": "LE VAN C",
  "mbbank|0987654321": "TRAN THI B",
  "mbbank|0011001180": "PHAM THI D",
  "vietinbank|1122339010": "HOANG THI E",
};
function lookupHolder() {
  $("#bk-lookup").classList.add("hide");
  if (bkState.stk.length < 6) return;
  const stk = digitsOnly(bkState.stk);
  const key = (bkState.bank && bkState.bank.id) + "|" + stk;
  // Ưu tiên QR (đã có tên thật), rồi STK cụ thể, rồi cặp bank+STK.
  // Không fallback theo độ dài: cùng 10 số ở các ngân hàng khác nhau là
  // những chủ tài khoản khác nhau.
  const nm = (bkState.qr && (bkState.qr.holder || bkState.qr.payee))
    ? String(bkState.qr.holder || bkState.qr.payee).toUpperCase()
    : BANK_HOLDERS["*" + stk] || BANK_HOLDERS[key] || "CHU TAO KHOAN " + maskSTK(stk);
  bkState.holder = nm;
  $("#bk-holder").textContent = nm;
  $("#bk-bank-sub").textContent = bkState.bank.name;
  $("#bk-account").classList.remove("hide");
  validateBank();
}
$("#bk-amt").oninput = () => {
  const el = $("#bk-amt");
  el.value = groupThousand(digitsOnly(el.value).slice(0, 9));
  bkState.amount = parseAmount(el.value);
  const bst = ensureState();
  const over = bkState.amount > (bst.wallet_allowance || 0);
  $("#bk-hint").classList.toggle("over", over);
  $("#bk-hint").textContent = over
    ? `Vượt hạn mức ${fmt(bkState.amount - bst.wallet_allowance)} — sẽ xin ${bst.persona_name || "người giữ két"} duyệt`
    : `Hạn mức hôm nay: ${fmt(bst.wallet_allowance)}`;
  validateBank();
};
$$("#bk-chips [data-amt]").forEach((b) => (b.onclick = () => {
  $("#bk-amt").value = groupThousand(b.dataset.amt);
  $("#bk-amt").dispatchEvent(new Event("input"));
}));
function updateMsgCount() { const t = ($("#bk-msg").textContent || "").trim(); $("#bk-count").textContent = t.length; }
$("#bk-msg").oninput = updateMsgCount;
$("#bk-msg").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); $("#bk-msg").blur(); } };
function validateBank() {
  const ok = bkState.stk.length >= 6 && bkState.holder && bkState.amount > 0;
  $("#bk-next").classList.toggle("disabled", !ok);
}
$("#bk-next").onclick = () => {
  const q = bkState.qr;
  openP2P({
    name: bkState.holder, nickname: bkState.holder, phone: `${bkState.bank.name} · ${maskSTK(bkState.stk)}`,
    bank: bkState.bank.id, stk: bkState.stk, amount: bkState.amount, scam: !!(q && q.scam), qr: q,
    payee: q?.payee || bkState.holder, message: ($("#bk-msg").textContent || "").trim(),
  });
};
$("#bk-help").onclick = () => toast("Kiểm tra kỹ tên người nhận trước khi chuyển");

/* ---------- D) P2P ---------- */
let p2p = null;
function openP2P(info) {
  p2p = { amount: 0, scam: false, message: "", ...info };
  openSub("s-p2p");
  if (p2p.qr) {
    const text = noAccent(`${p2p.qr.raw || ""} ${p2p.message}`).toLowerCase().replace(/\s+/g," ");
    p2p.qrRisks = ["nhận thưởng","trúng giải","công an","xác minh","chuyển gấp","hoàn tiền"]
      .filter(word => new RegExp(`\\b${noAccent(word)}\\b`).test(text)).slice(0,3)
      .map(word => `Nội dung có cụm từ “${word}”.`);
    p2p.scam = p2p.qrRisks.length > 0;
  }
  const scam = p2p.scam;
  $("#p2p-card").dataset.qr = p2p.qr ? "1" : "0";
  $("#p2p-next").textContent = p2p.qr ? (scam ? "Xem cảnh báo" : "Xác nhận chuyển") : "Chuyển tiền";
  $("#p2p-next").disabled = false;
  const b = p2p.bank ? bankById(p2p.bank) : null;
  $("#p2p-card").className = "card p2p-card" + (scam ? " warn" : "");
  const av = b ? logoImg(b.file, b.name, "", b.color) : ico("user");
  // Tên người nhận chỉ hiện MỘT lần; bỏ chữ "undefined" từ dữ liệu sample.
  const p2pName = String(p2p.name || p2p.nickname || p2p.payee || "Người nhận").replace(/\bundefined\b/gi, "").trim() || "Người nhận";
  const p2pNick = String(p2p.nickname || "").replace(/\bundefined\b/gi, "").trim();
  const showNick = p2pNick && p2pNick !== p2pName;
  $("#p2p-card").innerHTML = `
    <div class="pc-top">
      <div class="pc-av">${b ? av : ico("user")}</div>
      <div class="pc-id"><b>${p2pName}</b><small>${p2p.phone || ""}</small>${showNick ? `<div class="pc-nick">${p2pNick}</div>` : ""}</div>
    </div>
    <div class="pc-div"></div>
    <div class="pc-safe ${scam ? "bad" : ""}">${scam ? `${ico("x")} Tài khoản có dấu hiệu lừa đảo` : `${ico("check")} Chưa ghi nhận báo cáo lừa đảo`}
      <span class="pc-badge">${ico("sparkles")} Bảo mật bởi AI</span></div>
    ${scam ? `<ul class="pc-reasons">${(p2p.qrRisks || SCAM_REASONS).slice(0,3).map((r) => `<li>${r}</li>`).join("")}</ul>` : ""}`;
  $("#p2p-msg-chips").innerHTML = ["Ăn trưa", "Tiền nhà", "Mua đồ", "Quà tặng"].map((m) => `<button data-pm="${m}">${m}</button>`).join("");
  $$("#p2p-msg-chips [data-pm]").forEach((el) => (el.onclick = () => { p2p.message = el.dataset.pm; toast("Nội dung: " + p2p.message); }));
  $("#p2p-amt-chips").innerHTML = [50000, 100000, 200000, 500000].map((a) => `<button data-pa="${a}">${a / 1000}k</button>`).join("");
  $$("#p2p-amt-chips [data-pa]").forEach((el) => (el.onclick = () => setP2PAmount(+el.dataset.pa)));
  $("#p2p-note-text").textContent = scam
    ? (p2p.qr ? "Kiểm tra cảnh báo trước khi quyết định chuyển." : "Momon AI đã phát hiện rủi ro. Giao dịch này sẽ bị chặn để bảo vệ bạn.")
    : p2p.qr ? "Người nhận mới • Kiểm tra đúng tên trước khi chuyển"
    : "Giao dịch được Momon kiểm tra theo thời gian thực. Nếu vượt hạn mức, bạn sẽ nhắn cho người giữ két để xin duyệt.";
  setP2PAmount(p2p.amount || 0);
}
function setP2PAmount(a) {
  p2p.amount = a;
  $("#p2p-amount").textContent = fmt(a);
  $("#p2p-next").classList.toggle("disabled", !(a > 0));
  $$("#p2p-amt-chips [data-pa]").forEach((el) => el.classList.toggle("on", +el.dataset.pa === a));
}
$("#p2p-next").onclick = () => {
  const info = p2p;
  if (!(info?.amount > 0) || info.submitting) return;
  info.submitting = true;
  Promise.resolve(window.moveMoney({
    amount: info.amount, kind: "Chuyển tiền tới " + info.name,
    payee: info.payee || info.name,
    receiver: { payee: info.payee || info.name, bank: info.bank, stk: info.stk, phone: info.phone, scam: info.scam, qr: !!info.qr, qrRisks: info.qrRisks,
      category: info.category || knownCategory(info.payee || info.name, info.stk) || undefined },
  })).catch(() => toast("Không thể thực hiện giao dịch. Hãy thử lại.")).finally(() => { info.submitting = false; });
};
// Rửa Xe Minh Phát (STK 7788990011, Sacombank) và mọi merchant lạ khác:
// KHÔNG hỏi danh mục trong luồng chuyển tiền — mặc định "other" để
// pendingMerchantInquiry bật + 6 chip ngay sau khi chuyển thành công.
if (typeof window !== "undefined" && window.VaultMateApp) {
  window.VaultMateApp.openP2P = openP2P;
}
$("#p2p-shield").onclick = () => toast("Momon AI đang bảo vệ giao dịch của bạn");

/* ---------- E) receipt ---------- */
let lastReceipt = null;
/* 3c: count-up 320ms cho số tiền biên lai; tôn trọng prefers-reduced-motion.
   Không phụ thuộc GSAP — chạy được cả khi chỉ có app.js. */
function countUpAmount(el, target) {
  if (!el) return;
  const to = Math.max(0, Math.round(Number(target) || 0));
  const motionOK = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!motionOK || to <= 0) { el.textContent = fmt(to); return; }
  el.classList.remove("mc-counting"); void el.offsetWidth; el.classList.add("mc-counting");
  const t0 = performance.now(), DUR = 320;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / DUR);
    // cubic-bezier(.22,1,.36,1) ≈ ease-out mạnh: 1-(1-p)^3 là xấp xỉ đủ mượt.
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(to * e));
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = fmt(to);
  };
  requestAnimationFrame(step);
}
function showReceipt(d) {
  lastReceipt = d;
  // Biometric FaceID (momon-realism.js) có thể còn overlay nán lại sau khi
  // moveMoney resolve → đè lên biên lai. Đóng/gỡ mọi overlay xác thực trước.
  try {
    document.querySelectorAll('.mr-overlay,.mr-auth-overlay').forEach((ov) => {
      ov.classList.remove('open');
      ov.remove();
    });
  } catch (_) {}
  openSub("s-receipt");
  $("#rc-title").textContent = d.title || "Chuyển tiền";
  $("#rc-sub").textContent = "Giao dịch thành công";
  countUpAmount($("#rc-amt"), Math.abs(Number(d.amount) || 0));
  const dt = d.ts ? new Date(d.ts) : new Date();
  $("#rc-time").textContent = dt.toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
  $("#rc-id").textContent = d.id ? (d.id + "48291").slice(0, 12).padEnd(12, "0") : String(Math.floor(Math.random() * 9e11) + 1e11);
  const cat = ((S && S.categories) || []).find((c) => c.id === d.category);
  /* 2c: biên lai dùng chung icon danh mục với Lịch sử (#s-history). */
  $("#rc-cat").innerHTML = (cat ? catIco(cat.id) : "") + (cat ? cat.name : "Khác") + " " + ico("chevron-down");
  const b = d.bank ? bankById(d.bank) : null;
  const rows = [];
  rows.push(`<div class="rr-row"><span class="rr-av">${b ? logoImg(b.file, b.name, "", b.color) : (d.phone ? ico("smartphone") : ico("user"))}</span>
    <div><b>${d.payee || "Người nhận"}</b><small>${d.phone || (b ? b.name + " · " + maskSTK(d.stk || "") : "Ví Momon")}</small></div></div>`);
  if (b && d.stk) rows.push(`<div class="rr-row"><span class="rr-av">${ico("banknote")}</span><div><b>${b.name}</b><small>Số tài khoản ${maskSTK(d.stk)}</small></div></div>`);
  $("#rc-receiver").innerHTML = rows.join("");
  $("#rc-save").textContent = "Lưu";
  $("#rc-save").classList.remove("saved");
  $("#rc-save-label").textContent = "Lưu người nhận để chuyển lại lần sau";
}
$("#rc-copy").onclick = () => copyText($("#rc-id").textContent, "Đã sao chép mã giao dịch");
$("#rc-cat").onclick = () => {
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px">Chọn danh mục</h3>
    <p class="muted" style="margin:0 0 12px">Phân loại để ${S.persona_name} theo dõi chi tiêu.</p>
    <div class="mini-menu">${(S.categories || []).map((c) => `
      <button data-cat="${c.id}"><span class="mm-ico" style="background:${c.color}22">${catIco(c.id)}</span><span>${c.name}</span></button>`).join("")}
      <button data-cat=""><span class="mm-ico">${ico("banknote")}</span><span>Khác</span></button></div>`);
  $$("#sheet-body [data-cat]").forEach((b) => (b.onclick = async () => {
    const cid = b.dataset.cat;
    const c = (S.categories || []).find((x) => x.id === cid);
    // Lưu danh mục vào CHUNG S.history (cùng nguồn với Lịch sử QR / chat),
    // rồi cập nhật cat_spend. Không gọi /api/answer: API đó tìm theo payee và
    // sửa cả dòng seed cùng tên, làm lệch dữ liệu mẫu.
    const txId = lastReceipt && lastReceipt.id;
    const tx = (S.history || []).find((t) => t.id === txId);
    const payee = (lastReceipt && lastReceipt.payee) || (tx && tx.payee) || "";
    const prevCat = tx && tx.category;
    if (tx) tx.category = cid || "other";
    S.cat_spend = S.cat_spend || {};
    const amt = Math.abs(Number((tx && tx.amount) || (lastReceipt && lastReceipt.amount) || 0));
    if (prevCat && prevCat !== tx.category && S.cat_spend[prevCat]) {
      S.cat_spend[prevCat] = Math.max(0, S.cat_spend[prevCat] - amt);
    }
    if (tx && amt) S.cat_spend[tx.category] = (S.cat_spend[tx.category] || 0) + amt;
    if (payee && lastReceipt && lastReceipt.stk) {
      rememberMerchant(payee, lastReceipt.stk, cid || "other");
      // Badge/icon trên danh sách QR đổi ngay (không cần vào lại màn).
      try { knownMerchants = loadKnownMerchants(); renderQRMerchants(); } catch (_) {}
    }
    clearTimeout(merchantInquiryTimer);
    if (S.pendingMerchantInquiry && txId && S.pendingMerchantInquiry.txId === txId) {
      S.pendingMerchantInquiry = null;
    }
    closeSheet();
    persistLedger();
    $("#rc-cat").innerHTML = (c ? catIco(c.id) : "") + (c ? c.name : "Khác") + " " + ico("chevron-down");
    renderHistory();
    renderHome(); toast("Đã lưu danh mục");
  }));
};
$("#rc-save").onclick = () => {
  const b = $("#rc-save");
  b.textContent = "Đã lưu"; b.classList.add("saved");
  $("#rc-save-label").textContent = "Đã thêm vào danh bạ người nhận";
  toast("Đã lưu người nhận");
};
$("#rc-again").onclick = () => {
  if (!lastReceipt) return openTransfer();
  openP2P({ name: lastReceipt.payee, nickname: lastReceipt.payee, phone: lastReceipt.phone || "", bank: lastReceipt.bank, stk: lastReceipt.stk, amount: lastReceipt.amount, scam: false, payee: lastReceipt.payee, category: lastReceipt.category });
};
$("#rc-support").onclick = () => { if (!chatOpen) openChat(); send("Em cần hỗ trợ giao dịch vừa rồi, anh kiểm tra giúp em nhé."); };
$("#rc-share").onclick = () => toast("Đã tạo ảnh biên lai để chia sẻ");

/* ---------- F) phone / data ---------- */
let phTab = "topup";
let phDenom = 0, phAddons = [], phTelco = TELCOS[0], phDataProvider = 0, phPack = null, phCycle = 0;
const DENOMS = [10000, 20000, 30000, 50000, 100000, 200000, 300000, 500000];
const ADDONS = [{ n: "Data 4G 1GB", p: 10000, i: ico("trending-up") }, { n: "Gói phút gọi", p: 20000, i: ico("smartphone") }, { n: "Bảo hiểm tai nạn", p: 15000, i: ico("shield-check") }];
const PACKS = [
  { n: "Data 30GB", price: 70000, old: 100000, ribbon: "-30%", benefits: ["30GB tốc độ cao", "Miễn phí TikTok", "Không giới hạn truy cập Momon"], cycles: ["Ngày", "Tuần", "Tháng"] },
  { n: "Data 60GB", price: 120000, old: 180000, ribbon: "HOT", benefits: ["60GB tốc độ cao", "Miễn phí YouTube", "Gọi nội mạng free"], cycles: ["Tuần", "Tháng", "3 tháng"] },
];
function openPhone(tab) { openSub("s-phone"); setPhTab(tab || "topup"); }
function setPhTab(t) {
  phTab = t;
  $$("[data-phtab]").forEach((b) => b.classList.toggle("active", b.dataset.phtab === t));
  ["card", "fun", "topup", "data"].forEach((k) => $("#ph-" + k + "-panel").classList.toggle("hide", k !== t));
  if (t === "topup") renderDenoms();
  if (t === "data") renderPacks();
  updatePhTotal();
}
$$("[data-phtab]").forEach((b) => (b.onclick = () => setPhTab(b.dataset.phtab)));
$$("[data-gotab]").forEach((b) => (b.onclick = () => setPhTab(b.dataset.gotab)));
function renderDenoms() {
  $("#ph-denoms").innerHTML = DENOMS.map((d) => `
    <div class="denom ${phDenom === d ? "on" : ""}" data-denom="${d}"><span class="tick">${ico("check")}</span>${d / 1000}k<small>+${d >= 100000 ? "5" : "2"}%</small></div>`).join("");
  $$("#ph-denoms [data-denom]").forEach((el) => (el.onclick = () => { phDenom = +el.dataset.denom; renderDenoms(); updatePhTotal(); }));
  $("#ph-addons").innerHTML = ADDONS.map((a, i) => `
    <div class="hcard" data-addon="${i}"><b>${a.i} ${a.n}</b><small>+${fmt(a.p)}</small><div class="hc-amt" style="color:${phAddons.includes(i) ? "var(--pos)" : "var(--ink3)"}">${phAddons.includes(i) ? `${ico("check")} Đã chọn` : "Chọn"}</div></div>`).join("");
  $$("#ph-addons [data-addon]").forEach((el) => (el.onclick = () => {
    const i = +el.dataset.addon;
    phAddons = phAddons.includes(i) ? phAddons.filter((x) => x !== i) : [...phAddons, i];
    renderDenoms(); updatePhTotal();
  }));
}
function phTotal() {
  if (phTab === "data") return phPack ? PACKS[phPack].price : 0;
  if (phTab === "topup") return phDenom + phAddons.reduce((a, i) => a + ADDONS[i].p, 0);
  return 0;
}
function updatePhTotal() { $("#ph-total").textContent = fmt(phTotal()); }
function detectTelco(input, logoSel, nameSel) {
  const t = telcoOf(input.value);
  phTelco = t;
  const lg = $(logoSel);
  lg.src = LOGO + t.file;
  lg.onerror = () => { lg.style.visibility = "hidden"; };
  lg.style.visibility = "visible";
  if (nameSel) $(nameSel).textContent = `${t.name} · ${input.value || "09xxxxxxxx"}`;
}
$("#ph-phone").oninput = () => detectTelco($("#ph-phone"), "#ph-telco-logo", "#ph-telco-name");
$("#ph-data-phone").oninput = () => detectTelco($("#ph-data-phone"), "#ph-data-logo", null);
$("#ph-telco-switch").onclick = () => cycleTelco();
$("#ph-data-switch").onclick = () => cycleTelco();
function cycleTelco() {
  const i = TELCOS.findIndex((t) => t.id === phTelco.id);
  phTelco = TELCOS[(i + 1) % TELCOS.length];
  const t = phTelco;
  $("#ph-telco-logo").src = LOGO + t.file; $("#ph-data-logo").src = LOGO + t.file;
  $("#ph-telco-name").textContent = `${t.name} · ${$("#ph-phone").value || "09xxxxxxxx"}`;
  renderProviders(); toast("Đã đổi sang " + t.name);
}
$$("#ph-quick [data-phone]").forEach((b) => (b.onclick = () => {
  $("#ph-phone").value = b.dataset.phone; detectTelco($("#ph-phone"), "#ph-telco-logo", "#ph-telco-name");
}));
function renderProviders() {
  $("#ph-providers").innerHTML = [phTelco.name, "Viettel", "VinaPhone", "Khác"].map((n, i) =>
    `<button data-prov="${i}" class="${phDataProvider === i ? "active" : ""}">${n}</button>`).join("");
  $$("#ph-providers [data-prov]").forEach((b) => (b.onclick = () => { phDataProvider = +b.dataset.prov; renderProviders(); }));
}
function renderPacks() {
  $("#ph-packs").innerHTML = PACKS.map((p, i) => `
    <div class="dpack ${phPack === i ? "on" : ""}" data-pack="${i}">
      <span class="ribbon">${p.ribbon}</span><b>${p.n}</b>
      <div class="dp-amt">${fmt(p.price)}<s>${fmt(p.old)}</s></div>
      <div class="dp-benefits">${p.benefits.map((x) => `<span>${ico("check")} ${x}</span>`).join("")}</div>
      <div class="dp-cycle">${p.cycles.map((c, ci) => `<i data-cy="${ci}" class="${phCycle === ci ? "on" : ""}">${c}</i>`).join("")}</div>
    </div>`).join("");
  $$("#ph-packs [data-pack]").forEach((el) => (el.onclick = (e) => {
    if (e.target.dataset.cy !== undefined) return;
    phPack = +el.dataset.pack; renderPacks(); updatePhTotal();
  }));
  $$("#ph-packs [data-cy]").forEach((el) => (el.onclick = (e) => {
    e.stopPropagation(); phCycle = +el.dataset.cy; renderPacks();
  }));
}
$("#ph-next").onclick = () => {
  const amt = phTotal();
  if (!amt) return toast("Chọn mệnh giá hoặc gói data trước nhé");
  const phone = digitsOnly($("#ph-phone").value) || digitsOnly($("#ph-data-phone").value) || "0900000000";
  moveMoney({ amount: amt, kind: phTab === "data" ? "Nạp data " + phTelco.name : "Nạp điện thoại " + phTelco.name,
    payee: phTab === "data" ? "Nạp data " + phone : "Nạp " + phone,
    receiver: { phone, category: "fun" } });
};
$("#ph-history").onclick = () => { show("s-history"); renderHistory(); setT2("tx"); };

/* ---------- G) nap / rut / save sheets ---------- */
/* Bước chọn ngân hàng + mức tiền TRƯỚC màn xác thực Sacombank. Không đụng
   startVerifiedDeposit / iframe; chỉ chuẩn bị opts rồi gọi nó ở nút Tiếp tục. */
function openTopupPickSheet(kind, presetAmount) {
  const isVault = kind === "vault";
  const dst = ensureState();
  const pn = dst.persona_name || "người giữ két";
  const focusBal = isVault ? (Number(dst.vault_locked) || 0) : (Number(dst.wallet_allowance) || 0);
  const chips = [50000, 100000, 200000, 500000, 1000000];
  const def = chips.includes(Number(presetAmount)) ? Number(presetAmount) : 100000;
  const stkSeed = isVault ? "9009920" : "1020304050";
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px;display:flex;align-items:center;gap:7px">${ico("plus")} Nạp tiền vào ${isVault ? "Két sắt" : "Ví chi tiêu"}</h3>
    <p class="muted" style="margin:0 0 12px">Chọn ngân hàng nguồn và số tiền muốn nạp cho ${pn}</p>
    <label class="fld">Ngân hàng nguồn
      <div id="tp-banks" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:6px">
        ${BANKS.map((b) => `<button type="button" data-tpb="${b.id}" title="${b.name} · ${maskSTK(stkSeed + b.short.length)}"
          style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px;border-radius:14px;border:1.5px solid #E7E9EE;background:#FAFBFC;min-width:0">
          ${logoImg(b.file, b.short, "tp-logo", b.color)}
          <span style="font-size:10.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%">${b.short}</span></button>`).join("")}
      </div></label>
    <div class="muted" id="tp-stk" style="font-size:11.5px;margin:-4px 0 12px"></div>
    <label class="fld">Số tiền nạp (đ)<input id="ms-amt" inputmode="numeric" value="${groupThousand(String(def))}" placeholder="0"></label>
    <div class="sh-chips" id="tp-chips">${chips.map((a) => `<button type="button" data-tpa="${a}">${a >= 1000000 ? "1tr" : a / 1000 + "k"}</button>`).join("")}</div>
    <div class="sh-bal"><span>Số dư ${isVault ? "Két sắt" : "Ví chi tiêu"} hiện tại</span><b id="tp-bal">${fmt(focusBal)}</b></div>
    <div class="sh-bal"><span>Số dư sau khi nạp</span><b id="tp-after">${fmt(focusBal + def)}</b></div>
    <button class="btn primary" id="ms-go" style="margin-top:14px">${ico("arrow-right")} Tiếp tục → Xác thực</button>
    <button class="btn ghost" id="tp-cancel" style="margin-top:8px">${ico("x")} Hủy</button>`);
  let bankId = BANKS[0].id;
  const inp = $("#ms-amt");
  const syncAmount = () => {
    inp.value = groupThousand(digitsOnly(inp.value).slice(0, 9));
    const a = parseAmount(inp.value);
    $("#tp-after").textContent = fmt(focusBal + a);
    $$("#sheet-body [data-tpa]").forEach((b) => b.classList.toggle("active", Number(b.dataset.tpa) === a));
  };
  const syncBank = () => {
    $$("#sheet-body [data-tpb]").forEach((b) => {
      const on = b.dataset.tpb === bankId;
      b.style.borderColor = on ? "#A50064" : "#E7E9EE";
      b.style.background = on ? "#FDF0F6" : "#FAFBFC";
      b.classList.toggle("active", on);
    });
    const b = bankById(bankId);
    $("#tp-stk").textContent = `${b.name} · STK ${maskSTK(stkSeed + b.short.length)}`;
  };
  inp.oninput = syncAmount;
  $$("#sheet-body [data-tpa]").forEach((b) => (b.onclick = () => { inp.value = String(b.dataset.tpa); syncAmount(); }));
  $$("#sheet-body [data-tpb]").forEach((b) => (b.onclick = () => { bankId = b.dataset.tpb; syncBank(); }));
  $("#tp-cancel").onclick = closeSheet;
  syncAmount(); syncBank();
  $("#ms-go").onclick = () => {
    const a = parseAmount(inp.value);
    if (!a || a <= 0) return toast("Số tiền không hợp lệ");
    if (isVault && getSulkingDaysLeft() > 0) {
      closeSheet();
      toast("Nạp tiền vào két thất bại!");
      if (S) { S.chat = S.chat || []; S.chat.push({ from: "ai", kind: "text", text: sulkingDialogue(), ts: new Date().toISOString() }); renderChat(); persistLedger(); }
      try { window.parent.postMessage({ type: "MOMON_VAULT_SULKING", daysLeft: getSulkingDaysLeft() }, "*"); } catch (_) {}
      return;
    }
    closeSheet();
    const bankAccount = maskSTK(stkSeed + bankById(bankId).short.length);
    return startVerifiedDeposit(isVault
      ? { source: "topup-vault", amount: a, bankId, bankAccount, returnScreen: "s-vault" }
      : { source: "topup-wallet", amount: a, bankId, bankAccount,
          dailyCap: ensureState().daily_cap || 200000, returnScreen: "s-home" });
  };
}
function openMoneySheet(kind) {
  // Nạp Ví / nạp Két: chọn bank + amount trước, rồi mới vào màn xác thực dùng
  // chung (mọi lối gọi — arc menu home-engine, momon-vault-ui, quick action —
  // đều hội tụ đây).
  if (kind === "nap" || kind === "vault") {
    // Số tiền từ sheet cũ (#ms-amt) nếu đang mở, để không bị reset về mặc định.
    const sheetAmt = parseAmount(($("#ms-amt") && $("#ms-amt").value) || "");
    return openTopupPickSheet(kind, sheetAmt);
  }
  const dst = ensureState();
  const pn = dst.persona_name || "người giữ két";
  const isVault = kind === "vault"; // nút "Nạp vào két" trên #s-vault
  // Tiêu đề / nội dung / toast phải nói cùng MỘT ngăn: "nap" đi vào VÍ CHI TIÊU
  // (xem nhánh kind==="nap" bên dưới), nên không được gọi là "Momon".
  const cfg = isVault
    ? { title: `Nạp tiền vào két cho ${pn}`, hint: "Nạp thêm vào Két sắt", def: 100000 }
    : {
    nap: { title: `Nạp tiền vào ví cho ${pn}`, hint: "Nạp thêm vào Ví chi tiêu hôm nay", def: 100000 },
    rut: { title: "Rút từ ví của tôi", hint: "Chuyển từ ví tới ngân hàng liên kết", def: 50000 },
    save: { title: "Tiết kiệm", hint: "Chuyển vào quỹ tiết kiệm", def: 200000 },
  }[kind];
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px;display:flex;align-items:center;gap:7px">${ico(kind === "rut" ? "arrow-up-right" : kind === "save" ? "wallet" : "plus")} ${cfg.title}</h3>
    <p class="muted" style="margin:0 0 12px">${cfg.hint}</p>
    <label class="fld">Ngân hàng nguồn
      <select id="ms-bank" style="display:block;width:100%;margin-top:6px;padding:13px 15px;border-radius:14px;border:1px solid #E7E9EE;background:#FAFBFC;font-size:14px;font-weight:600">
        ${BANKS.map((b) => `<option value="${b.id}">${b.name} · ${maskSTK("0123456" + b.short.length)}${b.id === "vcb" ? " (mặc định)" : ""}</option>`).join("")}
      </select></label>
    <label class="fld">Số tiền (đ)<input id="ms-amt" inputmode="numeric" value="${groupThousand(String(cfg.def))}" placeholder="0"></label>
    <div class="sh-chips">${[50000, 100000, 200000, 500000].map((a) => `<button data-msa="${a}">${a / 1000}k</button>`).join("")}</div>
    ${kind === "save" ? "" : `<div class="sh-bal"><span>Số dư ${isVault ? "két sắt" : "ví hiện tại"}</span><b id="ms-bal">${fmt(isVault ? (dst.vault_locked || 0) : dst.wallet_allowance)}</b></div>`}
    <button class="btn primary" id="ms-go" style="margin-top:14px">${ico("check")} Xác nhận</button>`);
  const inp = $("#ms-amt");
  inp.oninput = () => {
    inp.value = groupThousand(digitsOnly(inp.value).slice(0, 9));
    const a = parseAmount(inp.value);
    const bal = $("#ms-bal");
    if (bal) bal.textContent = fmt(isVault ? (dst.vault_locked || 0) + a
      : kind === "nap" ? dst.wallet_allowance + a : Math.max(dst.wallet_allowance - a, 0));
  };
  $$("#sheet-body [data-msa]").forEach((b) => (b.onclick = () => { inp.value = groupThousand(b.dataset.msa); inp.dispatchEvent(new Event("input")); }));
  const bankSel = $("#ms-bank");
  $("#ms-go").onclick = async () => {
    const a = parseAmount(inp.value);
    const b = bankById(bankSel.value);
    if (isVault) {
      // Nạp vào KÉT: chỉ cộng vault_locked, ví chi tiêu đứng yên.
      if (!a || a <= 0) return toast("Số tiền không hợp lệ");
      if (getSulkingDaysLeft() > 0) {
        closeSheet();
        toast("Nạp tiền vào két thất bại!");
        if (S) { S.chat = S.chat || []; S.chat.push({ from: "ai", kind: "text", text: sulkingDialogue(), ts: new Date().toISOString() }); renderChat(); persistLedger(); }
        try { window.parent.postMessage({ type: "MOMON_VAULT_SULKING", daysLeft: getSulkingDaysLeft() }, "*"); } catch (_) {}
        return;
      }
      const live = ensureState();
      const depEntry = commitLedgerChange({ amount: a, mode: "external", bucket: "vault", dir: "in",
        payee: `Nạp vào két từ ${b.name}`, category: "topup", status: "auto_approved" });
      const depRow = (depEntry && depEntry.id) || (live.history && live.history[0] && live.history[0].id);
      closeSheet(); renderChat(); renderHome(); syncHomeFrame();
      toast(`+${fmt(a)} vào Két sắt`);
      if (!S) return;
      return showReceipt({ title: "Nạp tiền vào Két sắt", amount: a, payee: `Nạp từ ${b.name}`, bank: b.id, id: depRow, ts: (depEntry && depEntry.ts) || new Date().toISOString(), category: "topup" });
    }
    if (kind === "nap") {
      // Nạp vào VÍ CHI TIÊU: chỉ cộng wallet_allowance (+ hạn mức ngày nếu tiền
      // nạp vượt hạn mức hiện tại), không đụng két.
      if (!a || a <= 0) return toast("Số tiền không hợp lệ");
      const live = ensureState();
      const inEntry = commitLedgerChange({ amount: a, mode: "external", bucket: "wallet", dir: "in",
        payee: `Nạp vào ví từ ${b.name}`, category: "topup", status: "auto_approved" });
      if (Number(live.daily_cap) > 0 && Number(live.wallet_allowance) > Number(live.daily_cap)) {
        live.daily_cap = live.wallet_allowance;
      }
      const inRow = (inEntry && inEntry.id) || (live.history && live.history[0] && live.history[0].id);
      closeSheet(); renderChat(); renderHome(); syncHomeFrame();
      toast(`+${fmt(a)} vào Ví chi tiêu`);
      if (!S) return;
      return showReceipt({ title: "Nạp tiền vào Ví", amount: a, payee: `Nạp từ ${b.name}`, bank: b.id, id: inRow, ts: (inEntry && inEntry.ts) || new Date().toISOString(), category: "topup" });
    }
    if (kind === "save") {
      const live = ensureState();
      if (!a || a > live.wallet_allowance) return toast("Số tiền vượt số dư ví");
      // Ví → Két là điều phối nội bộ: tổng quỹ không đổi, không tính chi tiêu.
      const saveEntry = commitLedgerChange({ amount: a, mode: "internal", dir: "out",
        payee: "Chuyển vào két", category: "save", status: "internal", note: "Điều phối nội bộ Ví ↔ Két" });
      const saveRow = (saveEntry && saveEntry.id) || (live.history && live.history[0] && live.history[0].id);
      closeSheet(); renderHome(); syncHomeFrame();
      toast(`Đã chuyển ${fmt(a)} vào Két sắt`);
      return showReceipt({ title: "Chuyển vào Két sắt", amount: a, payee: "Két sắt Momon",
        id: saveRow, ts: (saveEntry && saveEntry.ts) || new Date().toISOString(), category: "save" });
    }
    moveMoney({ amount: a, kind: cfg.title, payee: kind === "rut" ? `Rút về ${b.name}` : "Tiết kiệm",
      receiver: { bank: b.id, stk: "0123456789", category: kind === "rut" ? "withdraw" : null } },
    { excludeSpend: kind === "rut" });
  };
}

/* ---------- H) cash expense (spending tab) ---------- */
function openCashExpenseSheet() {
  openSheetHTML(`<h3 style="margin:0 0 4px;font-size:16px;display:flex;align-items:center;gap:7px">${ico("receipt")} Nhập giao dịch tiền mặt</h3>
    <p class="muted" style="margin:0 0 12px">Ghi lại khoản chi bằng tiền mặt để cập nhật biểu đồ.</p>
    <label class="fld">Số tiền (đ)<input id="ce-amt" inputmode="numeric" placeholder="0"></label>
    <div class="sh-chips">${[20000, 50000, 100000, 200000].map((a) => `<button data-cea="${a}">${a / 1000}k</button>`).join("")}</div>
    <label class="fld">Danh mục<select id="ce-cat" style="display:block;width:100%;margin-top:6px;padding:13px 15px;border-radius:14px;border:1px solid #E7E9EE;background:#FAFBFC;font-size:14px;font-weight:600">
      ${(S.categories || []).map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label>
    <button class="btn primary" id="ce-go">${ico("check")} Ghi nhận</button>`);
  const inp = $("#ce-amt");
  inp.oninput = () => { inp.value = groupThousand(digitsOnly(inp.value).slice(0, 9)); };
  $$("#sheet-body [data-cea]").forEach((b) => (b.onclick = () => { inp.value = groupThousand(b.dataset.cea); }));
  $("#ce-go").onclick = () => {
    const a = parseAmount(inp.value);
    if (!a) return toast("Nhập số tiền trước nhé");
    const cat = $("#ce-cat").value;
    spCashEntries.push({ cat, amount: a, ts: new Date().toISOString() });
    closeSheet(); spOffset = 0; drawDonut();
    toast(`Đã ghi ${fmt(a)} tiền mặt`);
  };
}

/* ---------- generic sheet helper (keeps #sheet/#scrim contract) ---------- */
function openSheetHTML(html) {
  $("#sheet-body").innerHTML = html;
  $("#scrim").classList.remove("hide");
  $("#sheet").classList.remove("hide");
  // Sheet chọn mệnh giá luôn được ưu tiên hơn chathead; khôi phục khi đóng.
  const head = $("#chathead"); if (head) head.classList.add("hide");
  const c = $("#sh-close"); if (c) c.onclick = closeSheet;
}

/* ---------------- vault stage tap reactions ---------------- */
(function taps() {
  const keeper = $("#vt-keeper");
  const safe = $("#vt-img");
  if (keeper) keeper.onclick = () => {
    const warn = quoteCtx === "overspent" || quoteCtx === "warning";
    keeper.classList.remove("tap-happy", "tap-warn");
    void keeper.offsetWidth;
    keeper.classList.add(warn ? "tap-warn" : "tap-happy");
    sayType($("#vt-quote"), say(quoteCtx));
  };
  if (safe) safe.onclick = () => {
    safe.classList.remove("tap"); void safe.offsetWidth; safe.classList.add("tap");
    sayType($("#vt-quote"), say(quoteCtx));
  };
})();

/* =========================================================
   INFORMATION CENTER — notifications (#s-notif)
   ========================================================= */
const NOTIFS = [
  { id: "n1", kind: "alert", group: 0, icon: "alert-triangle",
    title: "Vượt hạn mức hằng ngày",
    body: "Khoản chi hôm nay đã vượt hạn mức cho phép của bạn.",
    time: "10 phút trước", amount: 215000, read: false },
  { id: "n2", kind: "transaction", group: 0, icon: "circle-check",
    title: "Chuyển tiền thành công",
    body: "Chuyển tới Mẹ · Vietcombank.",
    time: "35 phút trước", amount: 500000, read: false,
    receipt: { title: "Chuyển tiền ngân hàng", amount: 500000, payee: "Mẹ", bank: "vietcombank", category: "move" } },
  { id: "n3", kind: "alert", group: 0, icon: "unlock",
    title: "Keeper mở khóa két",
    body: "Người giữ két đã duyệt mở két cho khoản chi hôm nay.",
    time: "1 giờ trước", amount: 100000, read: false },
  { id: "n4", kind: "system", group: 0, icon: "wallet",
    title: "Két sắt vừa cập nhật",
    body: "Số dư két sắt của bạn vừa được cập nhật.",
    time: "2 giờ trước", amount: 1500000, read: true },
  { id: "n5", kind: "transaction", group: 1, icon: "qr-code",
    title: "QR Quán cơm Bình Minh",
    body: "Thanh toán bằng Momon QR tại Quán cơm Bình Minh.",
    time: "Hôm qua, 12:10", amount: 35000, read: true,
    receipt: { title: "Thanh toán QR", amount: 35000, payee: "Quán cơm Bình Minh", category: "food" } },
  { id: "n6", kind: "promo", group: 1, icon: "gift",
    title: "Nạp thẻ MobiFone hoàn 10%",
    body: "Ưu đãi nạp thẻ MobiFone trong khung giờ 20:00 - 22:00.",
    time: "Hôm qua, 09:00", read: true },
  { id: "n7", kind: "system", group: 2, icon: "trending-up",
    title: "Báo cáo chi tiêu tháng",
    body: "Tổng chi tiêu tháng này của bạn đã được tổng hợp.",
    time: "12/11, 20:30", amount: 785000, read: true },
  { id: "n8", kind: "transaction", group: 2, icon: "banknote",
    title: "Nhận tiền qua VietQR",
    body: "Từ Shop Uy Tín qua VietQR.",
    time: "10/11, 15:42", amount: 120000, read: true,
    receipt: { title: "Nhận tiền VietQR", amount: 120000, payee: "Shop Uy Tín", category: "shopping" } },
];
const NT_GROUPS = ["Hôm nay", "Hôm qua", "Trước đó"];
let ntTab = "all";

function ntUnread() { return NOTIFS.filter((n) => !n.read).length; }

function ntSyncDot() {
  const dot = $(".bell .reddot");
  if (dot) dot.style.visibility = ntUnread() > 0 ? "visible" : "hidden";
}

function renderNotifs() {
  const list = $("#notif-list");
  if (!list) return;
  ntSyncDot();
  $$("#nt-tabs .nt-tab").forEach((b) => b.classList.toggle("on", b.dataset.nttab === ntTab));

  const items = NOTIFS.filter((n) =>
    ntTab === "all" ? true : ntTab === "unread" ? !n.read : n.kind === ntTab);

  if (!items.length) {
    list.innerHTML = `<div class="nt-empty">
      <div class="nt-empty-ic">${ico("inbox")}</div>
      <b>Không có thông báo nào</b>
      <p>Bạn đã xem hết thông báo trong mục này. Thông báo mới sẽ xuất hiện ở đây.</p>
    </div>`;
    return;
  }

  let html = "";
  NT_GROUPS.forEach((g, gi) => {
    const rows = items.filter((n) => (n.group || 0) === gi);
    if (!rows.length) return;
    html += `<div class="nt-group"><div class="nt-group-h">${g}<span>${rows.length}</span></div>`;
    rows.forEach((n) => {
      html += `<div class="nt-row${n.read ? "" : " unread"}" data-ntid="${n.id}">
        <div class="nt-ic ${n.kind}">${ico(n.icon)}</div>
        <div class="nt-main">
          <div class="nt-top"><span class="nt-title">${n.title}</span><span class="nt-time">${n.time}</span></div>
          <div class="nt-body">${n.body}</div>
          ${n.amount ? `<div class="nt-amt">${n.amount.toLocaleString("vi-VN")} VND</div>` : ""}
        </div>
      </div>`;
    });
    html += `</div>`;
  });
  list.innerHTML = html;

  $$("#notif-list .nt-row").forEach((el) => {
    el.onclick = () => {
      const n = NOTIFS.find((x) => x.id === el.dataset.ntid);
      if (!n) return;
      n.read = true;
      renderNotifs();
      if (n.receipt) showReceipt(n.receipt);
    };
  });
}

$$("#nt-tabs .nt-tab").forEach((b) => (b.onclick = () => { ntTab = b.dataset.nttab; renderNotifs(); }));
$("#nt-markall").onclick = () => {
  NOTIFS.forEach((n) => (n.read = true));
  renderNotifs();
  toast("Đã đánh dấu tất cả là đã đọc");
};

/* ---------------- boot ---------------- */
function tickClock() {
  const d = new Date();
  $("#sb-time").textContent =
    String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
tickClock(); setInterval(tickClock, 20000);

/* ---------- New home: arc menu + bottom nav5 + eye + chat pill ---------- */
(function homeChrome(){
  const ARC_ITEMS = [
    ["Nạp tiền", "plus", () => openMoneySheet("nap")],
    ["Rút tiền", "arrow-down", () => openMoneySheet("rut")],
    ["Chuyển tiền", "send", () => openTransfer()],
    ["Gửi tiết kiệm", "star", () => openMoneySheet("save")],
    ["Nạp Data", "smartphone", () => openPhone("data")],
    ["Két sắt", "lock", () => show("s-vault")],
  ];
  // render items theo cung tròn
  const stage = $("#arc-carousel-stage");
  if (stage) {
    stage.innerHTML = ARC_ITEMS.map(([label, icon], i) =>
      `<div class="arc-item" data-ai="${i}">${ico(icon)}<small>${label}</small></div>`).join("");
    const items = Array.from(stage.querySelectorAll(".arc-item"));
    let rot = 0;
    const layout = () => {
      const n = items.length;
      items.forEach((el, i) => {
        // phân bố đều trên cung; xoay quanh tâm dưới
        const a = ((i / (n - 1)) - 0.5) * (Math.PI * 0.72) + rot;
        const R = 118, cx = 181, cy = 150;
        const x = cx + R * Math.sin(a);
        const y = cy - R * Math.cos(a) * 0.82;
        el.style.left = (x - 27) + "px";
        el.style.top = (y - 27) + "px";
        el.style.transform = `rotate(${(a * 180 / Math.PI) * 0.35}deg)`;
      });
    };
    layout();
    const step = (d) => { rot += d * 0.35; layout(); };
    $("#arc-prev").onclick = () => step(1);
    $("#arc-next").onclick = () => step(-1);
    // kéo ngang
    let sx = null;
    stage.addEventListener("pointerdown", (e) => { sx = e.clientX; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener("pointermove", (e) => { if (sx == null) return; const d = e.clientX - sx; if (Math.abs(d) > 24) { step(d > 0 ? 1 : -1); sx = e.clientX; } });
    stage.addEventListener("pointerup", () => { sx = null; });
    items.forEach((el) => { el.onclick = () => ARC_ITEMS[+el.dataset.ai][2](); });
    // toggle khi chạm nhân vật
    const hit = $("#character-hit-area");
    const arc = $("#arc-menu-wrapper");
    const hint = $("#tap-hint");
    const toggle = () => { arc.classList.toggle("open"); hint.classList.toggle("hide", arc.classList.contains("open")); if (homeRig) homeRig.tapReact(); };
    if (hit) { hit.onclick = toggle; }
  }
  // bottom nav 5
  $$(".tabbar.bnav5 [data-nav5]").forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.nav5;
      if (k === "home") return show("s-home");
      if (k === "stats") { show("s-history"); renderHistory(); setT2("sp"); return; }
      if (k === "history") { show("s-history"); renderHistory(); setT2("tx"); return; }
      if (k === "me") { show("s-vault"); renderVault(); return; }
    };
  });
  // eye toggle
  const eyeBtn = $("#btn-toggle-eye");
  if (eyeBtn) eyeBtn.onclick = () => {
    balanceHidden = !balanceHidden;
    const icon = eyeBtn.querySelector("use");
    if (icon) icon.setAttribute("href", balanceHidden ? "#i-eye-off" : "#i-eye");
    renderHomeMood();
    renderBalance();
  };
  // chat pill -> mở chat
  const cp = $("#chat-open-pill");
  if (cp) cp.onclick = () => openChat();
})();

/* ---- bottom 5-tab nav (ported design) ---- */
(function nav5(){
  document.querySelectorAll("#home-nav [data-nav5]").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#home-nav .nav-tab").forEach(x => x.classList.remove("active"));
      if (b.classList.contains("nav-tab")) b.classList.add("active");
      const k = b.dataset.nav5;
      if (k === "home") return show("s-home");
      if (k === "stats") { show("s-history"); renderHistory(); setT2("sp"); return; }
      if (k === "qr") return openQR("scan");
      if (k === "history") { show("s-history"); renderHistory(); setT2("tx"); return; }
      if (k === "me") { show("s-vault"); renderVault(); return; }
    };
  });
})();

/* ---- login iframe bridge ---- */
window.addEventListener("message", (ev) => {
  if (ev.origin !== location.origin || ev.source !== document.getElementById('login-frame')?.contentWindow || ev.data?.type !== "VAULTMATE_LOGIN_SUCCESS") return;
  if (document.getElementById('s-login').classList.contains('hide')) return;
  const name = (ev.data.username || "").trim() || "Thiện Nhân";
  try { localStorage.setItem("vm_display_name", name); localStorage.setItem("momon_onboarded", "1"); } catch (e) {}
  const hn = $("#h-name"); if (hn) hn.textContent = name;
  const login = $("#s-login");
  if (login) login.classList.add("hide");
  // Chưa chọn người giữ két thì TUYỆT ĐỐI không vào thẳng trang chính:
  // đi qua onboarding -> màn chọn nhân vật -> đặt tên -> coach.
  // Cờ momon_force_onboarding do nút auto-demo trong login.html bật lên:
  // luôn đi qua màn thiết lập hạn mức dù máy đã có state/persona cũ.
  let forceOnboard = false;
  try { forceOnboard = localStorage.getItem("momon_force_onboarding") === "1"; } catch (_) {}
  try { localStorage.removeItem("momon_force_onboarding"); } catch (_) {}
  const fresh = forceOnboard || !S || !S.persona || !localStorage.getItem("vaultmate_selected_character");
  const dest = fresh ? "s-onboard" : "s-home";
  show(dest);
  if (!fresh) renderHome();
  // Chathead: ẩn ở login/onboarding/persona/name; hiện lại TỪ #s-greet trở đi.
  setChatHeadVisible(!chatOpen && !["s-login","s-onboard","s-persona","s-name"].includes(dest));
});

document.getElementById('login-frame')?.contentWindow?.postMessage({type:'MOMON_LOGIN_RECEIVER_READY'}, location.origin);

/* ---------------- Phá két khẩn cấp ---------------- */
let breakCooldown = null;
function openBreakVaultSheet() {
  if (!S) return;
  const vaultBal = () => Math.max((S.vault_locked != null ? S.vault_locked : (S.total_balance - S.wallet_allowance)), 0);
  if (window.VaultMateFX) VaultMateFX.alertShake();
  const html = `
    <div class="brk-sheet">
      <div class="brk-head">${ico("unlock")}<b>Mở khóa két khẩn cấp</b></div>
      <div class="brk-warn">${ico("shield-check")}<span>Tuyệt đối không phá két nếu có người lạ tự xưng Công an, Ngân hàng hoặc Shipper hối thúc chuyển tiền gấp.</span></div>
      <label class="brk-opt"><input type="radio" name="brk-mode" value="part" checked><span><b>Rút khẩn cấp một phần</b><small>Nhập số tiền cần rút gấp, phần còn lại giữ trong két.</small></span></label>
      <div class="brk-amt"><input id="brk-amount" inputmode="numeric" placeholder="0"><span>VND</span></div>
      <div class="brk-avail">Khả dụng trong két: <b id="brk-avail">${fmt(vaultBal())}</b></div>
      <label class="brk-opt"><input type="radio" name="brk-mode" value="all"><span><b>Phá toàn bộ két</b><small>Chuyển toàn bộ số dư két sang ví chi tiêu.</small></span></label>
      <div class="brk-cooldown"><span id="brk-clock">03:00</span><button id="brk-fast" class="brk-fast">${ico("zap")} Bỏ qua chờ</button></div>
      <button class="btn danger-brk disabled" id="brk-confirm">Xác nhận phá két</button>
    </div>`;
  openSheetHTML(html);
  const amtEl = $("#brk-amount");
  if (amtEl) amtEl.value = String(vaultBal());
  $$('input[name="brk-mode"]').forEach((r) => (r.onchange = () => {
    const all = document.querySelector('input[name="brk-mode"]:checked').value === "all";
    if (amtEl) { amtEl.disabled = all; if (all) amtEl.value = String(vaultBal()); }
  }));
  // cooldown 3 phút
  let left = 180;
  clearInterval(breakCooldown);
  const clock = $("#brk-clock"), conf = $("#brk-confirm");
  const paint = () => {
    if (!clock) return;
    clock.textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
    if (conf) { conf.classList.toggle("disabled", left > 0); conf.disabled = left > 0; }
  };
  paint();
  breakCooldown = setInterval(() => { left = Math.max(0, left - 1); paint(); if (!left) clearInterval(breakCooldown); }, 1000);
  if ($("#brk-fast")) $("#brk-fast").onclick = () => { left = 0; paint(); clearInterval(breakCooldown); toast("Đã bỏ qua thời gian chờ"); };
  if (conf) conf.onclick = () => {
    if (left > 0) return;
    const all = document.querySelector('input[name="brk-mode"]:checked').value === "all";
    const amt = all ? vaultBal() : Math.min(Number(digitsOnly(amtEl.value)) || 0, vaultBal());
    if (amt <= 0) return toast("Số tiền không hợp lệ");
    /* Phá két = chuyển tiền từ NGĂN KÉT sang VÍ CHI TIÊU của chính mình,
       không phải chi tiêu: total_balance không đổi, allowance +amt,
       vault_locked -amt, w+v=t vẫn giữ. API hiện chỉ có TRANSFER (trừ vào
       total) và trả HOLD khi amount > wallet_allowance — đúng ca phá két,
       nên thao tác sổ được áp ngay trên S rồi render lại. */
    const before = { w: Number(S.wallet_allowance) || 0, t: Number(S.total_balance) || 0 };
    if (amt > vaultBal()) return toast("Số tiền vượt quá két");
    // Rút Két → Ví là điều phối nội bộ: dùng chung một cửa commit (txId ngẫu nhiên).
    S.total_balance = before.t;
    const brkEntry = commitLedgerChange({ amount: amt, mode: "internal", dir: "in",
      payee: "Phá két khẩn cấp", category: "internal", status: "internal",
      note: "Điều phối nội bộ Ví ↔ Két" });
    S.__vaultBroken = true; S.__brkVault = S.vault_locked;
    if (brkEntry) { brkEntry.risk_score = 0; brkEntry.reasons = []; }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
    closeSheet();
    /* Phá két = sự cố, KHÔNG ăn mừng: tắt pháo hoa/confetti + chốt trạng thái
       dỗi (uy tín 0%, mood giận, chặn nạp/khóa két) NGAY tại thời điểm xác nhận,
       trước khi render lại để không chớp sang diện vui. */
    window.__MOMON_NO_CONFETTI__ = true;
    var _brkMood = "angry";
    if (window.MomonEmotion) {
      try { window.MomonEmotion.recordVaultBreak({ isFull: all, amount: amt }); } catch (_) {}
    }
    startSulking();
    if (window.VaultBreakFX) try { VaultBreakFX.play({ amount: amt, isFull: all }); } catch (e) {}
    renderHome(); renderVault();
    if (!$("#s-history").classList.contains("hide")) renderHistory();
    /* Nhân vật phản ứng: engine rig dùng sad/angry (không phải 'crying'),
       app rig dùng crying/angry — set cả để mọi lớp đều đổi mood. */
    _brkMood = "angry";
    try {
      if (window.MomonEmotion && MomonEmotion.getState) {
        var _emSt = MomonEmotion.getState();
        _emSt.trustScore = 0; _emSt.currentMood = "angry";
        if (MomonEmotion.saveState) MomonEmotion.saveState(_emSt);
      }
    } catch (_) {}
    if (S) {
      S.chat = S.chat || [];
      S.chat.push({ from: "ai", kind: "text", text: sulkingDialogue(), ts: new Date().toISOString() });
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (_) {}
    }
    try { window.parent.postMessage({ type: "MOMON_VAULT_SULKING", daysLeft: getSulkingDaysLeft() }, "*"); } catch (_) {}
    var _hs = $("#s-home"); if (_hs) _hs.dataset.mood = _brkMood;
    try { var _hf = $("#home-frame"); if (_hf && _hf.contentWindow) _hf.contentWindow.postMessage({ type: "VM_SET_MOOD", mood: _brkMood === "crying" ? "sad" : _brkMood }, "*"); } catch (e) {}
    syncHomeFrame();
    if (window.HomeEngine && HomeEngine.rig && HomeEngine.rig.setMood) HomeEngine.rig.setMood("sad");
    if (window.charRig && charRig.setMood) charRig.setMood("sad");
    if (homeRig && homeRig.setMood) homeRig.setMood("crying");
    if (vaultRig && vaultRig.setMood) vaultRig.setMood("crying");
    if (window.__vmRig && window.__vmRig.setMood) window.__vmRig.setMood("crying");
    if (window.VaultMateFX) {
      VaultMateFX.alertShake();
      if (VaultMateFX.toast) VaultMateFX.toast("Đã chuyển " + fmt(amt) + " sang ví", "danger");
    }
    toast("Đã mở khóa két khẩn cấp");
    persistLedger();
  };
}

/* ---------- iframe bridge: home-view.html -> parent navigation ---------- */
window.addEventListener("message", (e) => {
  const f = $("#home-frame");
  if (["MOMON_PIGGY_READY", "MOMON_NAV_BACK", "MOMON_NAV_TAB", "MOMON_PIGGY_SYNC"].includes(e.data?.type)) {
    if (e.origin !== location.origin || e.source !== $("#heo-dat-frame")?.contentWindow) return;
    const d = e.data;
    if (d.type === "MOMON_PIGGY_READY") { syncPiggyFrame(); return; }
    if (window.__vmScreen !== "s-heo-dat") return;
    if (d.type === "MOMON_NAV_BACK") { MomonNav.goHome(); return; }
    if (d.type === "MOMON_NAV_TAB") {
      MomonNav.goHome();
      if (d.tab === "Két Sắt") openSub("s-vault");
      if (d.tab === "dAIary") momonOpenDaiary();
      if (d.tab === "Tôi") { openSub("s-profile"); openProfileHub(); }
      return;
    }
    if (!S || S._fresh) return;
    normalizeLedger(S);
    const before = [S.wallet_allowance, S.vault_locked, S.piggyBalance];
    const next = [d.daily, d.safe, d.piggyBalance];
    const reject = () => syncPiggyFrame();
    if (!next.every(x => Number.isSafeInteger(x) && x >= 0) || next.reduce((a,b)=>a+b,0) !== S.total_balance) return reject();
    const now = Date.now(), cooldown = 90 * 86400000;
    const locked = S.piggyLastSmashAt && now < S.piggyLastSmashAt + cooldown;
    if (d.demo === true && locked && next.every((x,i)=>x===before[i])) {
      S.piggyLastSmashAt = now - cooldown;
    } else {
      const tx = d.history?.[0];
      if (!tx || typeof tx.id !== "string" || S.history.some(h=>h.id === tx.id)) return reject();
      const delta = next.map((x,i)=>x-before[i]);
      const amount = Math.abs(delta[2]);
      const feed = tx.type === "feed" && delta[2] > 0 && delta[1] === 0;
      const smash = tx.type === "smash" && !locked && before[2] > 0 && next[2] === 0;
      if ((!feed && !smash) || amount !== tx.amount || !((delta[0] === -delta[2] && delta[1] === 0) || (delta[1] === -delta[2] && delta[0] === 0))) return reject();
      const bucket = delta[0] ? "Ví Hôm Nay" : "Két Sắt";
      const payee = feed ? `${bucket} → Heo Đất` : `Đập Heo Đất → ${bucket}`;
      [S.wallet_allowance, S.vault_locked, S.piggyBalance] = next;
      if (smash) { S.piggyLastSmashAt = now; S.piggySmashCount++; }
      S.history.unshift({id:tx.id, txId:tx.id, ts:new Date(now).toISOString(), amount, payee, category:"internal", dir:"internal", status:"internal", piggyType:tx.type});
    }
    persistLedger(); syncPiggyFrame(); syncMessengerLedger(); renderHome();
    return;
  }
  if (!f || e.source !== f.contentWindow) return;
  // Home iframe vừa boot xong -> đẩy state (history + categories + mood) sang ngay.
  if (e.data && e.data.type === "VM_HOME_READY") { syncHomeFrame(); return; }
  // Hồ sơ "Tôi" đổi không gian nền -> chuyển tiếp xuống home-frame để đổi ngay.
  if (e.data && e.data.type === "MOMON_HOME_SCENE_UPDATED") {
    try { e.source.postMessage(e.data, "*"); } catch (_) {}
    try { const hf = $("#home-frame"); if (hf && hf.contentWindow) hf.contentWindow.postMessage(e.data, "*"); } catch (_) {}
    return;
  }
  if (e.data && e.data.type === "VM_NAVIGATE") {
    const t = e.data.target;
    ({
      "thoat-app": () => { if (new URLSearchParams(location.search).get("ios_shell") === "1" && window.parent !== window) window.parent.postMessage({type: "MOMON_EXIT_APP"}, location.origin); },
      "chuyen-tien": () => openTransfer(),
      "quet-qr": () => { show("s-qr"); setQRTab("scan"); syncHomeFrame("s-qr"); },
      "chi-tieu": () => { show("s-history"); setT2("sp"); syncHomeFrame("s-history"); },
      // Phải render + chốt tab "Tất cả", nếu không lần đầu bấm sẽ thấy danh sách trống.
      "lich-su": () => { show("s-history"); renderHistory(); setT2("tx"); syncHomeFrame("s-history"); },
      "toi": () => { show("s-profile"); openProfileHub(); syncHomeFrame("s-profile"); },
      "ket-sat": () => show("s-vault"),
      "gui-tiet-kiem": () => show("s-vault"),
      "nap-tien": () => openMoneySheet("nap"),
      "rut-tien": () => openMoneySheet("rut"),
      "nap-data": () => openPhone("data"),
      "xin-tien": () => openChat(),
      "pha-ket": () => openBreakVaultSheet(),
      "home": () => show("s-home"),
      "daiary": () => momonOpenDaiary(),
      "heo-dat": () => { openSub("s-heo-dat"); syncPiggyFrame(); syncHomeFrame("s-heo-dat"); },
      "chathead-show": () => { CH.hidden = false; setChatHeadVisible(true); toast("Đã bật lại bong bóng chat"); },
      "chathead-hide": () => { CH.hidden = true; setChatHeadVisible(false); },
    })[t]?.();
    /* Quay về trang chủ: đồng bộ số dư + nhân vật ngay */
    setTimeout(() => { try { syncHomeFrame(); } catch (err) {} }, 120);
  }
});

/* ---------- Vũ trụ tiện ích: overlay trượt lên từ home arc menu ---------- */
window.addEventListener("message", (e) => {
  const d = e && e.data;
  if (!d || typeof d !== "object") return;
  const home = $("#home-frame");
  const overlay = $("#s-all-services");
  const frame = $("#all-services-frame");
  if (!overlay) return;

  if (d.type === "MOMON_OPEN_ALL_SERVICES" && home && e.source === home.contentWindow) {
    overlay.classList.remove("hide");
    requestAnimationFrame(() => overlay.classList.add("open"));
    setChatHeadVisible(false);
    if (frame) {
      const send = () => { try { frame.contentWindow.postMessage({ type: "MOMON_SERVICES_OPEN" }, "*"); } catch (_) {} };
      if (frame.contentDocument && frame.contentDocument.readyState === "complete") send();
      else frame.addEventListener("load", send, { once: true });
    }
    return;
  }
  if (d.type === "MOMON_SERVICES_CLOSE" && frame && e.source === frame.contentWindow) {
    overlay.classList.remove("open");
    overlay.classList.add("hide");
    if (!CH.hidden) setChatHeadVisible(!chatOpen);
  }
});

/* ---------- dAIary: overlay nhật ký & bộ nhớ Agent ----------
 * Mở từ #s-vault (nút góc) hoặc Hồ sơ Tôi (hàng lối tắt) -> MOMON_OPEN_DAIARY.
 * Iframe tự gửi MOMON_DAIARY_CLOSE khi bấm back/close, và
 * MOMON_DAIARY_CAUGHT_READING khi user viết ghi chú bên lề. */
function momonOpenDaiary() {
  const overlay = $("#s-daiary");
  if (!overlay) return;
  const frame = $("#daiary-frame");
  overlay.classList.remove("hide");
  requestAnimationFrame(() => overlay.classList.add("open"));
  setChatHeadVisible(false);
  if (frame) {
    const send = () => { try { frame.contentWindow.postMessage({ type: "MOMON_DAIARY_OPEN" }, "*"); } catch (_) {} };
    if (frame.contentDocument && frame.contentDocument.readyState === "complete") send();
    else frame.addEventListener("load", send, { once: true });
  }
}
function momonCloseDaiary() {
  const overlay = $("#s-daiary");
  if (!overlay) return;
  overlay.classList.remove("open");
  overlay.classList.add("hide");
  if (!CH.hidden) setChatHeadVisible(!chatOpen);
}
window.addEventListener("message", (e) => {
  const d = e && e.data;
  if (!d || typeof d !== "object") return;
  const frame = $("#daiary-frame");
  if (d.type === "MOMON_OPEN_DAIARY") { momonOpenDaiary(); return; }
  if (!frame) return;
  if (d.type === "MOMON_DAIARY_CLOSE" && e.source === frame.contentWindow) {
    momonCloseDaiary();
    return;
  }
  if (d.type === "MOMON_DAIARY_CAUGHT_READING" && e.source === frame.contentWindow) {
    // Nhân vật "bắt gặp" user đọc sổ -> mở phòng chat và trả lời như askMomon.
    const note = String(d.note || "").trim();
    const reply = String(d.replyPreview || "").trim();
    if (!note && !reply) return;
    momonCloseDaiary();
    try { chOpenPopover(); } catch (_) {}
    const text = note
      ? `Momon ơi, em vừa đọc trộm nhật ký của anh/chị và viết thêm bên lề: "${note}"`
      : "Momon ơi, em vừa đọc trộm nhật ký của anh/chị.";
    try { send(text); } catch (_) {}
    if (reply) {
      try {
        if (typeof S !== "undefined" && S) {
          S.chat = S.chat || [];
          S.chat.push({ from: "ai", kind: "text", text: reply, ts: new Date().toISOString() });
          if (typeof persistLedger === "function") persistLedger();
          if (typeof renderChat === "function") renderChat();
        }
      } catch (_) {}
    }
  }
});

/* ---------- iframe bridge: iOS widget (launcher cha) <-> app ----------
 *  - MOMON_WIDGET_DEEPLINK {target}: nhảy màn theo yêu cầu của widget.
 *  - MOMON_CHATHEAD_TOGGLE {enabled}: ẩn/hiện bong bóng chat + lưu bền.
 *  - MOMON_IOS_WIDGET_TOGGLE từ #profile-frame: relay tiếp lên launcher cha.
 *  App không sở hữu #chathead nên chỉ điều khiển qua CH + setChatHeadVisible. */
function momonHandleDeepLink(target) {
  try {
    if (target === "quet-qr") { show("s-qr"); openQR("scan"); }
    else if (target === "chi-tieu") { show("s-history"); setT2("sp"); }
    else if (target === "home") { show("s-home"); }
    else return;
  } catch (err) { try { console.warn("[widget deep-link]", err); } catch (_) {} }
  try { localStorage.removeItem("momon_pending_deeplink"); } catch (_) {}
}
function momonApplyChathead(enabled) {
  const on = !!enabled;
  CH.hidden = !on;
  setChatHeadVisible(on);
  try { localStorage.setItem("momon_chathead_enabled", on ? "1" : "0"); } catch (_) {}
  try {
    const el = $("#chathead");
    if (el) el.style.display = on ? "" : "none";
  } catch (_) {}
}
window.addEventListener("message", (e) => {
  const d = e && e.data;
  if (!d || typeof d !== "object") return;
  const pf = $("#profile-frame");
  // Widget toggle bật/tắt 2 chiều giữa #profile-frame và launcher cha.
  if (d.type === "MOMON_IOS_WIDGET_TOGGLE") {
    if (pf && e.source === pf.contentWindow) {
      try { if (window.parent && window.parent !== window) window.parent.postMessage(d, "*"); } catch (_) {}
    } else if (pf && pf.contentWindow) {
      try { pf.contentWindow.postMessage(d, "*"); } catch (_) {}
    }
    return;
  }
  if (d.type === "MOMON_WIDGET_DEEPLINK") { momonHandleDeepLink(d.target); return; }
  if (d.type === "MOMON_CHATHEAD_TOGGLE") { momonApplyChathead(d.enabled); return; }
});
/* Lệnh deep-link có thể tới trước khi app sẵn sàng -> đọc pending lúc khởi động. */
function momonFlushPendingDeepLink() {
  try {
    const raw = localStorage.getItem("momon_pending_deeplink");
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p && p.target) momonHandleDeepLink(p.target);
    else localStorage.removeItem("momon_pending_deeplink");
  } catch (_) { try { localStorage.removeItem("momon_pending_deeplink"); } catch (__) {} }
}
window.addEventListener("DOMContentLoaded", momonFlushPendingDeepLink);
/* Dự phòng: frame khác (hồ sơ Tôi / launcher) ghi localStorage -> áp ngay.
   Không phụ thuộc index.html có forward postMessage hay không. */
window.addEventListener("storage", (e) => {
  if (!e || !e.key) return;
  if (e.key === "momon_pending_deeplink" && e.newValue) momonFlushPendingDeepLink();
  if (e.key === "momon_chathead_enabled") momonApplyChathead(e.newValue !== "0");
  // Profile Hub (iframe) đổi người giữ két bằng cách ghi vaultmate_selected_character.
  // Relay qua applyPersonaChange: S.persona luôn theo nhân vật mới, trust reset
  // 70 (không giữ số cũ của nhân vật trước), history giữ nguyên.
  if (e.key === "vaultmate_selected_character" && e.newValue) {
    try {
      const vc = JSON.parse(e.newValue);
      if (vc && vc.characterId) applyPersonaChange(vc, vc.name);
    } catch (_) {}
  }
});
/* Khôi phục trạng thái bóng chat đã lưu (widget tắt -> ẩn ngay từ đầu). */
try {
  if (localStorage.getItem("momon_chathead_enabled") === "0") {
    CH.hidden = true;
    const el = $("#chathead");
    if (el) el.style.display = "none";
  }
} catch (_) {}

/* ---------- iframe bridge: profile hub ("Tôi") -> parent state ---------- */
window.addEventListener("message", (e) => {
  const f = $("#profile-frame");
  if (!f || e.source !== f.contentWindow) return;
  const d = e.data || {};
  if (d.type === "MOMON_PROFILE_BACK") { show("s-home"); syncHomeFrame("s-home"); return; }
  // Hồ sơ cá nhân vừa sửa trong hub -> đồng bộ vào state + localStorage.
  if (d.type === "MOMON_PROFILE_UPDATED" && d.profile) {
    const p = d.profile;
    if (S) {
      S.user = S.user || {};
      if (p.name) {
        S.user.name = p.name; S.user_name = p.name;
        try { localStorage.setItem("momon_user_name", p.name); } catch (_) {}
        try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: "MOMON_USER_NAME_UPDATED", name: p.name }, "*"); } catch (_) {}
      }
      if (p.phone) S.user.phone = p.phone;
      if (p.job) S.user.job = p.job;
      // keeperNickname là biệt danh user đặt; fallback keeperRole.
      const nick = String(p.keeperNickname || p.keeperRole || "").trim();
      if (nick) S.persona_name = nick;
      persistLedger();
      renderHome();
      renderChat();
    }
    const hn = $("#h-name"); if (hn && p.name) hn.textContent = p.name;
    const g = $("#greet-name"); if (g && S && S.persona_name) g.textContent = S.persona_name;
    const mp = $("#mp-name"); if (mp && S) mp.textContent = S.persona_name || vmNameOrQuestion();
    // OAuth vừa xong: dọn sạch ô nhập của Hub (không bắt user xoá tay) rồi
    // làm mới permission gate bằng localStorage mới đọc được.
    try {
      const f = profileFrame();
      const d2 = f && f.contentDocument;
      if (d2) d2.querySelectorAll("input").forEach((i) => { if (i.type !== "hidden") { i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); } });
    } catch (_) {}
    try { if (window.MomonPermissionGate) window.MomonPermissionGate.invalidateCache?.(); } catch (_) {}
    try { syncHomeFrame(); } catch (_) {}
    return;
  }
  // Hub xin mở màn chọn nhân vật (nút "Đổi người giữ két").
  if (d.type === "MOMON_OPEN_CHARACTER_PICKER") { personaReturnScreen = "s-profile"; show("s-persona"); return; }
  // Nút back của hub -> về Home.
  if (d.type === "MOMON_PROFILE_BACK" && (!pf || e.source === pf.contentWindow)) { show("s-home"); syncHomeFrame("s-home"); return; }
  // Quyền liên kết app vừa đổi -> lưu bền + tắt gợi ý mũi tên.
  if (d.type === "MOMON_PERMISSIONS_UPDATED") {
    const perms = (d.permissions && typeof d.permissions === "object") ? d.permissions : null;
    if (perms) { try { localStorage.setItem(LINKED_APPS_KEY, JSON.stringify(perms)); } catch (_) {} }
    // Đọc lại ngay trước cổng kiểm duyệt: lần đầu sau OAuth, momon-chat.js đã
    // cache loadLinkedApps() lúc boot (rỗng) nên vẫn báo "Chưa liên kết".
    try { if (window.MomonPermissionGate) window.MomonPermissionGate.invalidateCache?.(); } catch (_) {}
    try { if (window.MomonChat && typeof window.MomonChat.refreshPermissionCache === "function") window.MomonChat.refreshPermissionCache(); } catch (_) {}
    const linked = perms ? Object.keys(perms).some((k) => perms[k] === true) : anyAppLinked();
    if (linked) { hideLinkNudge(true); clearTimeout(linkNudgeTimer); linkNudgeTimer = null; }
    return;
  }
});

/* ---------- responsive: chathead re-clamp on viewport change ---------- */
let __vmResizeT = 0;
window.addEventListener("resize", () => {
  clearTimeout(__vmResizeT);
  __vmResizeT = setTimeout(() => {
    const el = $("#chathead");
    if (!el || CH.hidden || el.classList.contains("hide")) return;
    if (CH.open) return;                       // popover anchors the head itself
    const ph = $("#phone").getBoundingClientRect();
    if (!ph.width) return;
    const sc = (window.__vmPhoneScale && window.__vmPhoneScale()) || 1;
    const phw = ph.width / sc, phh = ph.height / sc;
    const w = el.offsetWidth || 40;
    chPlace(Math.min(CH.x == null ? phw - w - 10 : CH.x, phw - w - 10),
            Math.min(CH.y == null ? phh - w - 96 : CH.y, phh - w - 140), false);
  }, 120);
}, { passive: true });

/* ---------- motion: pause the GSAP global timeline while hidden ---------- */
window.__vmPauseAnimations = function (pause) {
  const g = window.gsap;
  if (!g || !g.globalTimeline) return false;
  if (pause) { g.globalTimeline.pause(); window.__vmPaused = true; }
  else { g.globalTimeline.resume(); window.__vmPaused = false; }
  return true;
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { visitHiddenAt = Date.now(); }
  else {
    try {
      if (Date.now() - visitHiddenAt > 20000) {
        var home = $("#s-home");
        if (home && !home.classList.contains("hide")) bumpVisitStage();
        visitHiddenAt = 0;
      }
    } catch (_) {}
  }
  if (!window.gsap || !window.gsap.globalTimeline) return;
  window.__vmPauseAnimations(document.hidden);
});

/* ---- character picker iframe bridge (10 linh vật) ---- */
let personaReturnScreen = null;
const PICKER_MAP = { ban_gai:"girlfriend", vo:"wife", me:"mom", chong:"husband", ban_trai:"boyfriend", thu_ky:"secretary", con_vit:"duck", ba:"ba", co_van:"co_van", meo_than_tai:"meo_than_tai" };
window.addEventListener("message", (e) => {
  const f = document.querySelector("#picker-frame");
  if (!f || e.source !== f.contentWindow) return;
  if (e.data?.type === "VAULTMATE_CHARACTER_SELECTED") {
    const cid = e.data.characterId || "ban_gai";
    const vc = { characterId: cid, id: PICKER_MAP[cid] || "girlfriend", name: e.data.name || "?", avatarDataUrl: e.data.avatarDataUrl || "", avatarSvg: e.data.avatarSvg || "", theme: e.data.theme || null };
    try { localStorage.setItem("vaultmate_selected_character", JSON.stringify(vc)); } catch (err) {}
    // applyPersonaChange: giữ history, reset trust 70, vẽ lại avatar/home/widget.
    applyPersonaChange(vc, vc.name);
    if (personaReturnScreen === "s-profile") {
      personaReturnScreen = null;
      try {
        const prof = JSON.parse(localStorage.getItem("momon_user_profile") || "{}") || {};
        prof.keeperId = cid;
        prof.keeperRole = vc.name;
        prof.keeperNickname = vc.name;
        const savedProfile = JSON.stringify(prof);
        localStorage.setItem("momon_user_profile", savedProfile);
        localStorage.setItem("momon_profile_hub_v1", savedProfile);
      } catch (_) {}
      show("s-profile");
      openProfileHub();
      const hub = profileFrame();
      if (hub) hub.setAttribute("src", "/momo/momon-profile-hub.html?embed=1");
      syncHomeFrame();
      toast("Đã đổi người giữ két: " + vc.name);
      return;
    }
    show("s-name");
  }
  if (e.data?.type === "VM_PICKER_BACK") {
    if (personaReturnScreen === "s-profile") {
      personaReturnScreen = null;
      show("s-profile");
      openProfileHub();
      return;
    }
    show("s-onboard");
  }
});
/* restore đã chọn từ phiên trước */
try {
  const saved = JSON.parse(localStorage.getItem("vaultmate_selected_character") || "null");
  if (saved && saved.characterId) window.__vmCharacter = saved;
} catch (e) {}


/* ============================================================
   OB_3D_V1 — live naming stage (append-only, không sửa handler cũ)
   Chỉ đụng #s-name + chip onboard; không đụng home/login/picker.
   ============================================================ */
(function () {
  const NICKNAMES = {
    ban_gai:      ["Nóc Nhà", "Bé Yêu", "Công Chúa", "Cục Cưng", "Thủ Quỹ Xinh", "Chủ Tịch Nhỏ"],
    con_vit:      ["Vịt Đại Ca", "Quạc Boss", "Vịt Két Sắt", "Vịt Vàng", "Tổng Tài Vịt", "Trùm Quạc"],
    thu_ky:       ["Thư Ký Riêng", "Trợ Lý VIP", "Cô Thư Ký", "Trợ Lý Minh", "Thủ Quỹ Số", "Tổng Quản"],
    vo:           ["Bà Xã", "Nóc Nhà Quyền Lực", "Vợ Yêu", "Thủ Quỹ Gia Đình", "Sếp Tổng", "Nội Tướng"],
    me:           ["Mẹ Yêu", "Mẫu Hậu", "Thủ Quỹ Tối Cao", "Mẹ Hiền", "Sếp Mẹ", "Bà Nội Trợ"],
    chong:        ["Chồng Yêu", "Ông Xã", "Trụ Cột", "Anh Nhà", "Sếp Chồng", "Bảo Kê"],
    ban_trai:     ["Anh Yêu", "Người Thương", "Vệ Sĩ Két", "Chàng Trai", "Soái Ca", "Quản Gia"],
    ba:           ["Ba Kính Yêu", "Lão Đại", "Ba Nghiêm Khắc", "Gia Trưởng", "Thầy Ba", "Cố Vấn Ba"],
    co_van:       ["Jarvis Tài Chính", "Cố Vấn Số", "Alpha Két", "AI Thủ Quỹ", "Chuyên Gia", "Két Master"],
    meo_than_tai: ["Mèo Thần Tài", "Boss Mèo", "Mèo Chiêu Lộc", "Hoàng Thượng", "Mèo Vàng", "Đại Gia Mèo"]
  };
  const ROLE_BADGES = {
    ban_gai:      "Bạn Gái • Ngọt ngào & tinh tế",
    con_vit:      "Con Vịt • Hài hước & giữ từng đồng",
    thu_ky:       "Thư Ký • Chính xác & kỷ luật",
    vo:           "Vợ • Quản gia chặt chẽ",
    me:           "Mẹ • Nghiêm khắc & thương con",
    chong:        "Chồng • Thực tế & vững vàng",
    ban_trai:     "Bạn Trai • Tâm lý & cân bằng",
    ba:           "Ba • Điềm tĩnh & sắc bén",
    co_van:       "Cố Vấn AI • Phân tích số liệu",
    meo_than_tai: "Mèo Thần Tài • Giữ lộc từng xu"
  };
  // 10 vai: mỗi vai một câu khi đã gõ tên. {name} = tên người dùng gõ.
  const ROLE_LINES = {
    ban_gai:      (n, r) => `${n} ơi, ${r} sẽ ôm két thật chặt cho anh nha!`,
    con_vit:      (n, r) => `Quạc quạc! ${r} sẽ mớm tiền vào két, không để sót một đồng!`,
    thu_ky:       (n, r) => `Đã rõ anh ${n}! ${r} ghi sổ từng đồng, két lúc nào cũng khớp.`,
    vo:           (n, r) => `${n} ơi, ${r} giữ két này kỹ hơn cả ví riêng nha!`,
    me:           (n, r) => `Con ơi, ${r} để dành từng chút cho ${n}, chi tiêu ở đâu cũng được.`,
    chong:        (n, r) => `Anh ${n} yên tâm, ${r} là trụ cột giữ két cho hai đứa mình.`,
    ban_trai:     (n, r) => `${n} thương nhất, ${r} sẵn sàng giữ két đến tận răng!`,
    ba:           (n, r) => `${n} ơi, ${r} đã kinh nghiệm giữ két mấy chục năm rồi.`,
    co_van:       (n, r) => `Chào ${n}, ${r} sẽ giúp bạn kiểm soát hạn mức và bảo vệ két.`,
    meo_than_tai: (n, r) => `Meo meo! ${r} canh két cho ${n}, ai đụng vào là gừ nha!`
  };
  const FALLBACK = (n, r) => `Chào ${n}! Từ giờ ${r} sẽ giữ két thật chặt cho anh nha!`;
  const EMPTY_LINE = "Bạn muốn gọi mình là gì nào?";

  const $nm = (s) => document.querySelector(s);
  const bubble = () => $nm("#nm-bubble");
  const inp = () => $nm("#ps-name");
  const clearBtn = () => $nm("#nm-clear");
  const avBox = () => $nm("#nm-avatar");
  const chipBox = () => $nm("#nm-chips");
  const currentRole = () => {
    const vc = window.__vmCharacter;
    return (vc && (vc.characterId || vc.id)) || "";
  };

  function mountAvatar() {
    const box = avBox();
    if (!box) return;
    const vc = window.__vmCharacter;
    const cid = vc && vc.characterId;
    const svg = cid && typeof window.getCharacterAvatarSVG === "function"
      ? window.getCharacterAvatarSVG(cid) : null;
    if (svg) box.innerHTML = svg;
    else if (vc && vc.avatarSvg && /<svg/i.test(vc.avatarSvg)) box.innerHTML = vc.avatarSvg;
    else if (window.VM_QUESTION_SVG) box.innerHTML = window.VM_QUESTION_SVG;
    else box.innerHTML = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#FCE7F3"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8" stroke="#7C3AED" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17" r="1.4" fill="#7C3AED"/></svg>';
  }

  function syncChipActive() {
    const box = chipBox();
    const input = inp();
    if (!box || !input) return;
    const val = input.value.trim().toLowerCase();
    box.querySelectorAll(".nm-chip").forEach((c) => {
      const nick = (c.getAttribute("data-nickname") || "").trim().toLowerCase();
      c.classList.toggle("on", Boolean(val) && nick === val);
    });
  }

  function renderRoleBadge() {
    const pill = $nm("#nm-role-pill");
    if (!pill) return;
    const role = currentRole();
    pill.textContent = ROLE_BADGES[role] || ROLE_BADGES.ban_gai;
  }

  function renderChips() {
    const box = chipBox();
    if (!box) return;
    const role = currentRole();
    const list = NICKNAMES[role] || NICKNAMES.ban_gai;
    box.innerHTML = list.map((n) => `<button type="button" class="nm-chip" data-nickname="${n.replace(/"/g, "")}">${n}</button>`).join("");
    syncChipActive();
  }

  function updateBubble() {
    const b = bubble();
    if (!b) return;
    const name = (inp() && inp().value.trim()) || "";
    if (!name) {
      b.textContent = EMPTY_LINE;
      if (clearBtn()) clearBtn().classList.add("hide");
      syncChipActive();
      return;
    }
    const role = name;
    const user = ($nm("#ob-name") && $nm("#ob-name").value.trim()) || "bạn";
    const fn = ROLE_LINES[currentRole()] || FALLBACK;
    b.textContent = fn(user, role);
    if (clearBtn()) clearBtn().classList.toggle("hide", false);
    syncChipActive();
  }

  function nudgeAvatar() {
    const box = avBox();
    if (!box) return;
    box.classList.remove("nm-nudge");
    void box.offsetWidth;
    box.classList.add("nm-nudge");
    setTimeout(() => box.classList.remove("nm-nudge"), 480);
  }

  function bindNameStage() {
    const input = inp();
    if (!input || input.__ob3dBound) return;
    input.__ob3dBound = true;
    input.addEventListener("input", () => {
      if (clearBtn()) clearBtn().classList.toggle("hide", !input.value);
      updateBubble();
    });
    if (clearBtn()) clearBtn().onclick = () => {
      input.value = "";
      clearBtn().classList.add("hide");
      updateBubble();
      nudgeAvatar();
      input.focus();
    };
    const shuffle = $nm("#nm-shuffle");
    if (shuffle) shuffle.onclick = () => {
      const role = currentRole();
      const list = NICKNAMES[role] || NICKNAMES.ban_gai;
      const cur = input.value.trim().toLowerCase();
      const pool = list.filter((n) => n.toLowerCase() !== cur);
      const pick = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool.length : list.length))];
      input.value = pick;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      nudgeAvatar();
    };
    if (chipBox()) chipBox().onclick = (e) => {
      const btn = e.target.closest("[data-nickname]");
      if (!btn) return;
      input.value = btn.getAttribute("data-nickname");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      nudgeAvatar();
    };
    mountAvatar();
    renderRoleBadge();
    renderChips();
    updateBubble();
    if (clearBtn()) clearBtn().classList.toggle("hide", !input.value);
  }

  function refreshNameStage() {
    const screen = document.getElementById("s-name");
    if (!screen || screen.classList.contains("hide")) return;
    bindNameStage(); mountAvatar(); renderRoleBadge(); renderChips(); updateBubble();
  }
  const nameScreen = document.getElementById("s-name");
  if (nameScreen) new MutationObserver(refreshNameStage).observe(nameScreen, {attributes:true, attributeFilter:["class"]});
  window.__vmNameStage = {mountAvatar, renderChips, updateBubble};
})();


/* ---- AUDIT FIX: no-character fallback (?) ---- */
(function(){
  function qSvg(){ return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#7C3AED" stroke-width="2" stroke-linecap="round"><path d="M9.1 9a3 3 0 1 1 4.6 2.6c-1 .7-1.7 1.3-1.7 2.4"/><circle cx="12" cy="17.5" r=".6" fill="#7C3AED"/></svg>'; }
  function fixNoChar(){
    var ch = window.__vmCharacter;
    if (ch && ch.characterId) return;
    var g = document.getElementById("greet-name"); if (g) g.textContent = "?";
    var m = document.getElementById("m-name"); if (m && !m.dataset.charSet) m.textContent = "?";
    var ce = document.getElementById("ch-emoji");
    if (ce && ce.tagName === "IMG") { var d = document.createElement("div"); d.id = "ch-emoji"; d.className = "avatar-svg"; d.style.cssText = "width:30px;height:30px;border-radius:50%;background:#FCE7F3;display:flex;align-items:center;justify-content:center"; d.innerHTML = qSvg(); ce.replaceWith(d); }
  }
  /* ---- intro bridge: first-run cinematic before login ---- */
window.addEventListener("message", (ev) => {
  if (!ev || ev.origin !== location.origin) return;
  if (ev.data && ev.data.type === "MOMON_INTRO_DONE" && window.__vmScreen === "s-intro" && ev.source === document.getElementById("intro-frame")?.contentWindow) {
    try { localStorage.setItem("momon_intro_done", "1"); } catch (_) {}
    show("s-login");
  }
  if (ev.data && ev.data.type === "MOMON_REPLAY_INTRO") {
    try { localStorage.removeItem("momon_intro_done"); } catch (_) {}
    const f = document.getElementById("intro-frame");
    if (f) f.src = "/momo/momon-intro.html?embed=1&t=" + Date.now();
    show("s-intro");
  }
});
document.addEventListener("DOMContentLoaded", () => {
  let done = null;
  try { done = localStorage.getItem("momon_intro_done"); } catch (_) {}
  if (!window.__vmScreen) show(done === '1' ? 's-login' : 's-intro');
  if (parent !== window) parent.postMessage({type:'MOMON_VIEW_READY'}, location.origin);
  if (done !== '1' || window.__vmScreen !== 's-login') return;
  api('/api/session').then(saved => {
    if (window.__vmScreen !== 's-login') return;
    const selected = JSON.parse(localStorage.getItem('vaultmate_selected_character') || 'null');
    if (!saved?.session_id || !saved.user?.name || !saved.persona || !selected?.characterId || localStorage.getItem('momon_force_onboarding') === '1') return;
    S = saved; show('s-home'); renderHome();
  }).catch(() => {});
});
document.addEventListener("DOMContentLoaded", fixNoChar);

})();

/* ---- AUDIT FIX: Reset Demo xoá sạch localStorage ---- */
(function(){
  function wipe(){
    [STORAGE_KEY,"momon_custom_categories","momon_coach_done","vaultmate_selected_character","vm_display_name","momon_emotion_state","momon_vault_sulking_until","momon_home_scene_cfg","momon_linked_apps","momon_user_profile","momon_sacombank_state","momon_visit_stage","momon_known_merchants"].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
    try { S = null; window.__vmCharacter = null; } catch(e){}
    location.reload();
  }
  document.addEventListener("click", function(ev){
    var t = ev.target && ev.target.closest ? ev.target.closest("#sim-reset-demo,#sim-reset-full") : null;
    if (t) { ev.preventDefault(); ev.stopImmediatePropagation(); wipe(); }
  }, true);
})();

/* ---- AUDIT FIX: VaultBreakFX layer tự dọn (fallback setTimeout) ---- */
(function(){
  var orig = window.VaultBreakFX && window.VaultBreakFX.play;
  if (!orig) return;
  window.VaultBreakFX.play = function(){
    var r = orig.apply(this, arguments);
    setTimeout(function(){
      document.querySelectorAll("body > svg").forEach(function(s2){
        if ((s2.getAttribute("style")||"").indexOf("9999") >= 0) s2.remove();
      });
    }, 2200);
    return r;
  };
})();


/* ---- AUDIT FIX: strip emoji runtime injected vào document.title ---- */
(function(){
  function cleanTitle(){
    var t = document.title || "";
    if (/[^\x00-\x7F\u00C0-\u024F\u1E00-\u1EFF\u2000-\u206F\u20A0-\u20CF\u2190-\u21FF\u2200-\u22FF]/.test(t.replace(/Momon|Trợ lý giữ két thông minh|—/g, ""))) {
      document.title = t.replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]+\s*/u, "");
    }
  }
  new MutationObserver(cleanTitle).observe(document.querySelector("title"), {childList:true,subtree:true,characterData:true});
  document.addEventListener("DOMContentLoaded", cleanTitle);
})();


/* ---- AUDIT FIX: chip tiền dùng fmt() ---- */
(function(){
  function fmtChip(el){
    var v = el.getAttribute("data-set-cap") || el.getAttribute("data-msa") || el.getAttribute("data-cea") || el.getAttribute("data-amt") || el.getAttribute("data-pa");
    if (v && /^\d+$/.test(v)) { var n = parseInt(v, 10); if (n >= 1000) el.textContent = groupThousand(String(n)) ; }
    else if (/^\d+k$/i.test(el.textContent.trim())) { el.textContent = groupThousand(el.textContent.trim().slice(0, -1) + "000"); }
  }
  function pass(){ document.querySelectorAll("#s-onboard [data-set-cap], #sheet-body [data-msa], #sheet-body [data-cea], #s-bank [data-amt], #s-p2p [data-amt], #s-phone [data-pa], .sh-chips button").forEach(fmtChip); }
  document.addEventListener("DOMContentLoaded", pass);
  new MutationObserver(pass).observe(document.getElementById("sheet-body"), {childList:true});
})();

document.getElementById("vt-emergency").onclick = () => openBreakVaultSheet();

/* ---- AUDIT FIX: #s-vault / #s-phone / #s-notif không có điểm chạm ---- */
/* Ba nút trên #s-vault: nối click handler tập trung (bản momon-vault-ui có
   thể chưa mount → nút chỉ focus mà không mở sheet).
   stopPropagation bắt buộc: momon-vault-ui.js gắn onclick="Nạp vào Ví" (nap)
   cho #mv-act-topup; nếu cả hai cùng chạy thì sheet Két bị mở đè bằng sheet Ví
   → cộng nhầm Ví (220k → 320k) thay vì Két. */
document.addEventListener("click", function (ev) {
  var t = ev.target && ev.target.closest ? ev.target.closest("#mv-act-topup,#mv-act-ask,#mv-act-break") : null;
  if (!t) return;
  ev.preventDefault();
  ev.stopPropagation();
  if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
  closeSheet();
  if (t.id === "mv-act-topup") openMoneySheet("vault");
  else if (t.id === "mv-act-ask") openChat();
  else openBreakVaultSheet();
}, true);

/* #s-phone và #s-notif: container rỗng → gắn UI tối thiểu + điểm chạm từ Home. */
function vmEnsurePhoneNotifUI() {
  var ph = document.getElementById("s-phone");
  if (ph && !ph.querySelector("[data-vm-phone-cta]")) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn primary"; b.setAttribute("data-vm-phone-cta", "1");
    b.style.cssText = "margin:12px;width:calc(100% - 24px)";
    b.textContent = "Nạp điện thoại / data";
    b.onclick = function () { openPhone("topup"); };
    ph.appendChild(b);
  }
  var nt = document.getElementById("s-notif");
  if (nt && !nt.querySelector("[data-vm-notif-cta]")) {
    var w = document.createElement("div");
    w.setAttribute("data-vm-notif-cta", "1");
    w.style.cssText = "padding:16px;text-align:center;color:#667085;font-size:13px";
    w.innerHTML = 'Chưa có thông báo mới <button type="button" class="btn ghost sm" style="margin-top:8px" id="vm-notif-back">Về trang chủ</button>';
    nt.appendChild(w);
    var nb = document.getElementById("vm-notif-back");
    if (nb) nb.onclick = function () { show("s-home"); renderHome(); };
  }
}
document.addEventListener("DOMContentLoaded", vmEnsurePhoneNotifUI);
vmEnsurePhoneNotifUI();

/* OAuth vừa xong (msg từ profile-frame): gate phải đọc LẠI localStorage
   ngay trước khi xét quyền, và chỉ xoá đúng ô nhập của form liên kết
   (#profile-frame) — KHÔNG đụng composer chat. */
window.addEventListener("message", function (ev) {
  const d = ev && ev.data;
  if (!d || d.type !== "MOMON_PERMISSIONS_UPDATED") return;
  try {
    const fresh = (window.MomonPermissions && typeof window.MomonPermissions.loadLinkedApps === "function")
      ? window.MomonPermissions.loadLinkedApps() : null;
    if (fresh) window.hasAppPermission = (id) => !!(id && fresh[id] === true);
  } catch (_) {}
  try {
    const f = $("#profile-frame"), d2 = f && f.contentDocument;
    if (d2) d2.querySelectorAll("input:not([type=hidden]),textarea").forEach((i) => {
      if (i.value) { i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); }
    });
  } catch (_) {}
}, false);

/* Dòng chú thích Home ("... · 200.000 VND") phải cập nhật theo S sau mỗi render. */
(function () {
  function paintHomeNote() {
    try {
      var f = document.getElementById("home-frame");
      var d = f && f.contentDocument;
      if (!d) return;
      var cap = d.getElementById("daily-cap-label");
      if (cap) cap.textContent = fmt((S && Number(S.daily_cap)) || 0);
    } catch (_) {}
  }
  var _rh = window.renderHome;
  if (typeof _rh === "function" && !_rh.__vmNote) {
    window.renderHome = function () { var r = _rh.apply(this, arguments); setTimeout(paintHomeNote, 60); return r; };
    window.renderHome.__vmNote = true;
  }
  window.addEventListener("message", function (e) {
    if (e && e.data && e.data.type === "VM_HOME_READY") setTimeout(paintHomeNote, 120);
  });
})();
