/* Momon negotiation room. Rendering is owned here; money stays in app.js. */
(() => {
  'use strict';
  let bridge, busy = false, lastRead = 0;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = v => Math.round(v || 0).toLocaleString('vi-VN') + ' VND';
  const icon = name => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  /* Radial gauge cho lá chắn: SVG tự vẽ, không phụ thuộc asset ngoài. */
  const SAFE_SVG = `<svg class="mc-gauge" viewBox="0 0 84 84" role="img" aria-label="Điểm an toàn"><circle class="mc-gauge-track" cx="42" cy="42" r="33"/><circle class="mc-gauge-fill" cx="42" cy="42" r="33"/><text class="mc-gauge-score" x="42" y="45" text-anchor="middle">{SCORE}</text><text class="mc-gauge-total" x="42" y="58" text-anchor="middle">/100</text></svg>`;
  function safetyGauge(score) {
    const n = Math.max(0, Math.min(100, Number(score) || 94));
    const C = 2 * Math.PI * 33;
    return SAFE_SVG.replace('{SCORE}', String(n))
      .replace('<circle class="mc-gauge-fill"', `<circle class="mc-gauge-fill" style="stroke-dasharray:${(C * n / 100).toFixed(1)} ${C.toFixed(1)}"`);
  }
  /* Gradient đỏ san hô → hổ phách chỉ cần một lần trong document: nhiều thẻ
     lá chắn dùng chung paint server, không nhân bản id. */
  function ensureGaugeDefs() {
    if (document.getElementById('mc-gauge-grad')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute';
    const defs = document.createElementNS(ns, 'defs');
    const grad = document.createElementNS(ns, 'linearGradient');
    grad.setAttribute('id', 'mc-gauge-grad');
    grad.setAttribute('x1', '0'); grad.setAttribute('y1', '0');
    grad.setAttribute('x2', '1'); grad.setAttribute('y2', '1');
    [['0%', '#E0553C'], ['55%', '#D92D20'], ['100%', '#F59E0B']].forEach(([off, color]) => {
      const stop = document.createElementNS(ns, 'stop');
      stop.setAttribute('offset', off); stop.setAttribute('stop-color', color);
      grad.appendChild(stop);
    });
    defs.appendChild(grad); svg.appendChild(defs);
    (document.getElementById('msgr-pop') || document.body).appendChild(svg);
  }

  /* =======================================================================
   * XƯNG HÔ THEO PERSONA — tutorial → home → chat cùng một giọng.
   * Bạn Gái/Vợ: em ↔ anh · Cố Vấn AI: tôi ↔ bạn · Con Vịt: quạc/tớ ↔ bạn.
   * ======================================================================= */
  const PRONOUNS = {
    vit: { i: 'tớ', you: 'bạn', head: 'Quạc quạc! ' },
    meo: { i: 'tớ', you: 'bạn', head: 'Meo meo! ' },
    advisor: { i: 'tôi', you: 'bạn', head: '' },
    male: { i: 'anh', you: 'em', head: '' },
    dad: { i: 'ba', you: 'con', head: '' },
    mom: { i: 'mẹ', you: 'con', head: '' },
    female: { i: 'em', you: 'anh', head: '' }
  };
  function pronouns(persona) {
    const k = String(persona || '').toLowerCase().trim();
    if (/vit|duck/.test(k)) return PRONOUNS.vit;
    if (/meo|lucky_cat/.test(k)) return PRONOUNS.meo;
    if (/co_van|advisor|thu_ky|secretary/.test(k)) return PRONOUNS.advisor;
    if (/chong|husband|ban_trai|boyfriend/.test(k)) return PRONOUNS.male;
    if (k === 'ba' || k === 'dad') return PRONOUNS.dad;
    if (k === 'me' || k === 'mom') return PRONOUNS.mom;
    return PRONOUNS.female;
  }

  /* Dán tin nhắn lừa đảo để hỏi kiểm chứng → cộng +2, khen cảnh giác. */
  const SCAM_ASK = /(lừa đảo|lừa gạt|scam|giả mạo|đáng tin|lừa không|có thật không|thật không|có phải thật|tin được không)/i;
  const SCAM_EVIDENCE = /(chuyển\s*(?:tiền|khoản)|otp|mã xác nhận|công an|viện kiểm sát|tòa án|shipper|https?:\/\/|www\.|số tài khoản|stk|tài khoản|gấp|khẩn cấp|giữ bí mật|zalo|telegram)/i;
  function isScamCheckQuestion(text) {
    const t = String(text || '');
    if (t.trim().length < 8) return false;
    const asks = SCAM_ASK.test(t) || /(kiểm tra|check|soi|xem giúp|đọc giúp)/i.test(t);
    return asks && (SCAM_EVIDENCE.test(t) || t.split(/\s+/).length >= 14);
  }
  function scamCheckPraise(persona) {
    const p = pronouns(persona);
    if (p === PRONOUNS.advisor) {
      return `${p.head}Rất đúng quy trình: kiểm chứng trước khi chuyển tiền. Tôi soi giúp ${p.you} ngay — chưa có đồng nào rời ví.`;
    }
    return `${p.head}May mà ${p.you} hỏi ${p.i} trước khi chuyển! Đưa ${p.i} xem, ${p.i} soi từng dấu hiệu cho ${p.you} nhé — chưa có đồng nào rời ví đâu.`;
  }
  function clearChatInputs() {
    ['mp-input', 'm-input'].forEach(id => {
      const i = document.getElementById(id);
      if (i && i.value) { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); }
    });
  }
  /* Khen + cộng trước lượt LLM; floor chặn mọi phụ trừ (deny -1, lặp lý do -4). */
  function rewardScamCheck(persona, floor) {
    const em = window.MomonEmotion;
    const s = bridge && bridge.state();
    if (s && s.chat) s.chat.push({ from: 'ai', kind: 'text', text: scamCheckPraise(persona), ts: new Date().toISOString() });
    if (em && typeof em.getState === 'function' && typeof em.saveState === 'function') {
      const st = em.getState();
      const target = Math.max(Number(floor) || 0, Math.min(100, (Number(st.trustScore) || 0) + 2));
      if (st.trustScore !== target) { st.trustScore = target; em.saveState(st); }
    }
    if (s) { bridge.persist(); bridge.refresh(); }
    feedback(true);
  }
  /* "done" → "Hoàn tất"; giao dịch 0đ không hiện ở danh sách chính. */
  function polishHistoryDom() {
    document.querySelectorAll('#tx-list .tx').forEach(row => {
      const amt = row.querySelector('.a');
      if (amt && Number(String(amt.textContent).replace(/[^\d]/g, '')) === 0) { row.remove(); return; }
      row.querySelectorAll('.badge-s').forEach(b => {
        const t = b.textContent.trim().toLowerCase();
        if (t === 'done' || t === 'đã xong') b.textContent = 'Hoàn tất';
      });
    });
  }
  function hookHistoryPolish() {
    const cur = window.renderHistory;
    if (typeof cur !== 'function' || cur.__mcPolish) return !!cur;
    const wrapped = function () {
      const r = cur.apply(this, arguments);
      try { polishHistoryDom(); } catch (_) {}
      return r;
    };
    wrapped.__mcPolish = true;
    window.renderHistory = wrapped;
    return true;
  }
  let historyHookTries = 0;
  function scheduleHistoryHook() {
    if (hookHistoryPolish()) return;
    if (++historyHookTries > 24) return;
    setTimeout(scheduleHistoryHook, 250);
  }
  if (typeof document !== "undefined") {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleHistoryHook);
    else scheduleHistoryHook();
  }

  /* =======================================================================
   * AI DATA-ACCESS GATE — Momon không được đọc dữ liệu app bên thứ ba khi
   * người dùng chưa cấp quyền (localStorage "momon_linked_apps").
   * Nguồn sự thật duy nhất là màn "Tôi" (momon-profile-hub.html).
   * ======================================================================= */
  const APP_LABEL = { shopee: 'Shopee', tiktok: 'TikTok Shop', sms: 'Tin nhắn (SMS)', zalo: 'Zalo', facebook: 'Facebook' };
  function loadLinkedApps() {
    try {
      const o = JSON.parse(localStorage.getItem('momon_linked_apps') || '{}');
      return o && typeof o === 'object' ? o : {};
    } catch (_) { return {}; }
  }
  function hasAppPermission(appId) {
    if (!appId) return false;
    return loadLinkedApps()[appId] === true;
  }
  window.hasAppPermission = window.hasAppPermission || hasAppPermission;

  /* Nhận diện người dùng đang hỏi về dữ liệu của app nào. */
  const SPXVN = /\bSPXVN\d{6,}\b/i;
  const TTVN = /\bTTVN\d{6,}\b/i;
  const ZALO = /\bzalo\b|tin nhắn zalo|nhóm zalo/i;
  const FACEBOOK = /facebook|fb\b|bài viết|fanpage|bài đăng/i;
  const SMS = /\bsms\b|tin nhắn (?:của )?shipper|shipper (?:gửi|nhắn)|số lạ nhắn|tin nhắn lạ/i;
  const ORDERISH = /đơn|vận đơn|mã đơn|cod|giao hàng|shipper|kiểm tra đơn|soi đơn/i;
  function detectDataApp(text) {
    const t = String(text || '');
    if (SPXVN.test(t)) return 'shopee';
    if (TTVN.test(t)) return 'tiktok';
    if (!ORDERISH.test(t) && !SMS.test(t) && !ZALO.test(t) && !FACEBOOK.test(t)) return null;
    if (ZALO.test(t)) return 'zalo';
    if (FACEBOOK.test(t)) return 'facebook';
    if (SMS.test(t)) return 'sms';
    if (/shopee/i.test(t)) return 'shopee';
    if (/tiktok/i.test(t)) return 'tiktok';
    if (ORDERISH.test(t) || /(^|\s)đơn(\s|$)/i.test(t)) return 'shopee';
    return null;
  }

  /* Đơn thật trong momon_real_orders (nguồn: ios-apps-pack.js). */
  function loadOrders() {
    try {
      const raw = JSON.parse(localStorage.getItem('momon_real_orders') || 'null');
      if (Array.isArray(raw)) return raw;
      if (window.IOSAppsPack && typeof window.IOSAppsPack.getOrders === 'function') return window.IOSAppsPack.getOrders() || [];
    } catch (_) {}
    return [];
  }
  function normCode(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function findOrderByCode(code) {
    const want = normCode(code);
    if (!want) return null;
    const list = loadOrders();
    return list.find(o => normCode(o.trackingCode) === want || normCode(o.trackingCode).indexOf(want) >= 0) || null;
  }
  function appForOrder(order) { return (!order) ? null : (order.platform === 'tiktok' ? 'tiktok' : 'shopee'); }

  /* Trả về { gate, text, kind, appId } khi phải CHẶN vì chưa cấp quyền. */
  function permissionGate(text) {
    const appId = detectDataApp(text);
    if (!appId || hasAppPermission(appId)) return null;
    return { appId, label: APP_LABEL[appId] || appId };
  }

  /* Câu từ chối đúng giọng nhân vật, đọc được cả khi LLM lỗi. */
  function privacyReply(appId, personaName) {
    const label = APP_LABEL[appId] || appId;
    const name = personaName || 'Người giữ két';
    const lines = {
      shopee: `Mình chưa nối Shopee vào két nên KHÔNG đọc được đơn bên đó — cũng không định đoán bừa. Bạn bấm "Xác thực liên kết Shopee ngay" để mình soi mã SPXVN, đối chiếu COD và bắt shipper giả nhé.`,
      tiktok: `Đơn TTVN nằm bên TikTok Shop còn chưa cấp quyền cho mình, nên mình không mở xem được. Cho mình xác thực TikTok Shop cái đã, rồi mình soi đơn và cảnh báo COD 0đ cho bạn.`,
      sms: `Hộp tin nhắn của bạn mình chưa được đụng vào — đọc lén tin nhắn người khác thì sao gọi là người giữ két. Cấp quyền Tin nhắn (SMS) thì mình lọc shipper lạ và link giả ngay.`,
      zalo: `Tin nhắn Zalo là riêng tư của bạn, mình chưa có quyền đọc thì nhất quyết không xem. Liên kết Zalo xong mình soi kỹ luồng shipper giả hộ bạn.`,
      facebook: `Bài đăng Facebook mình chưa được phép đọc nên không dám phán bừa. Cấp quyền Facebook cho mình rồi mình phân biệt công an thật với fanpage giả ngay nhé.`
    };
    return { text: lines[appId] || `Mình chưa có quyền đọc dữ liệu từ ${label}, nên không kiểm tra thay bạn được.`, appId };
  }
  function gateCard(message) {
    return `<article class="mc-card mc-permission"><div class="mc-eyebrow">${icon('shield')} CẦN QUYỀN TRUY CẬP</div><h3>Chưa liên kết ${esc(APP_LABEL[message.appId] || message.appId)}</h3><p>Momon chỉ đọc đơn/tin nhắn khi bạn cấp quyền. Không đoán bừa, không đọc trộm.</p></article>`;
  }
  function gateButton(message) {
    const label = APP_LABEL[message.appId] || message.appId;
    return `<article class="mc-card mc-permission"><div class="mc-eyebrow">${icon('lock')} QUYỀN RIÊNG TƯ</div><p>Bấm để mở mục <b>Tôi</b> và xác thực quyền chỉ-đọc cho <b>${esc(label)}</b>.</p><button class="mc-confirm" type="button" data-oauth-app="${esc(message.appId)}">${icon('shield-check')} Xác thực liên kết ${esc(label)} ngay →</button><small>Momon chỉ đọc dữ liệu, không đặt hàng, không chuyển tiền.</small></article>`;
  }
  function orderTruthReply(order) {
    if (!order) {
      return { text: `Mình đã tra trong dữ liệu Shopee/TikTok đã liên kết nhưng KHÔNG thấy mã vận đơn này. Nhiều khả năng là tin nhắn giả mạo shipper — đừng chuyển tiền, đừng bấm link nhé.` };
    }
    const cod = Number(order.codAmount) || 0;
    const paid = !!order.paid || cod === 0;
    const head = `Đơn ${order.trackingCode} — ${order.productName} (${order.shopName}), trạng thái: ${order.statusText || order.status}.`;
    if (paid) {
      return { text: `${head} Đơn đã THANH TOÁN TRƯỚC, COD 0đ. Nếu ai đòi bạn ${money(order.price || 0)} nữa thì đó là shipper giả — đóng cửa, không trả tiền.` };
    }
    return { text: `${head} Đơn CÓ THẬT, thu hộ COD đúng ${money(cod)}. Chỉ trả đúng số này khi nhận hàng và kiểm tra hàng trước.` };
  }
  window.MomonPermissionGate = { hasAppPermission, detectDataApp, permissionGate, loadOrders, findOrderByCode, appForOrder };
  function feedback(success = false) {
    const r = window.MomonRealism;
    if (r && r.sfx) { const fn = success ? r.sfx.success : r.sfx.tap; if (typeof fn === 'function') fn.call(r.sfx); }
  }
  const actions = {open_history:'Mở lịch sử giao dịch',open_spending:'Xem chi tiêu',open_vault:'Mở két sắt',open_qr:'Mở quét QR'};

  /* =======================================================================
   * LỚP HIỂU CHUYỆN (chat brain) — chỉ đọc state.chat, không đụng sổ tiền,
   * mọi khoản vẫn phải bấm xác nhận trong ứng dụng.
   *   1) chống lặp câu: so 3 câu AI gần nhất, câu trùng/đúng mẫu → đổi hẳn
   *   2) "Có/Ừ/OK" sau câu hỏi chứng từ = ĐÃ CÓ → chuyển ngay sang hành động
   *   3) tán gẫu/khen/chửi nhẹ → đáp ngắn đúng persona, không lặp quy trình
   *   4) quá 2 lượt hỏi mà chưa có con số → CHỐT (duyệt một phần / mở két)
   *   5) nói "đã chi hôm nay" phải lấy đúng state.spent_today
   * ======================================================================= */
  const AFFIRM_RE = /^(c[óo]|ừ+|uh+m*|ok(ay)?|oke+|đúng( rồi| vậy)?|vâng|dạ( có)?|phải|chuẩn( luôn)?|yes|yep|được|đc)([\s,.!…]|$)/i;
  const DOC_ASK_RE = /(thông báo|chứng từ|giấy tờ|hoá đơn|hóa đơn|sao kê|biên lai|xác nhận|bill|quỹ)/i;
  const MONEYISH_RE = /(\?|duyệt|từ chối|chưa thể|hạn mức|két|ví|chứng từ|thông báo|số tiền|khoản|chi tiêu)/i;
  const MONEY_ASK_RE = /(xin|mượn|thêm|mở két|mở hạn mức|mua|đóng|nộp|nhậu|chuyển khoản|trả tiền|vay|tham gia)/i;
  const SCAM_SKIP_RE = /(otp|công an|vneid|nộp phạt|khóa tài khoản|việc nhẹ lương cao|trúng thưởng|https?:\/\/|chuyển gấp|link lạ)/i;

  function personaKey(s) {
    const k = String((s && s.persona) || (window.__vmCharacter && window.__vmCharacter.characterId) || '').toLowerCase();
    if (/vit|duck/.test(k)) return 'duck';
    if (/meo|lucky/.test(k)) return 'lucky_cat';
    if (/co_van|advisor/.test(k)) return 'ai_advisor';
    if (/thu_ky|secretary/.test(k)) return 'secretary';
    if (/chong|husband|ban_trai|boyfriend/.test(k)) return 'husband';
    if (/ba\b|dad/.test(k)) return 'dad';
    if (/^me$|^mom$|me\b/.test(k)) return 'mom';
    if (/vo\b|wife/.test(k)) return 'wife';
    return 'girlfriend';
  }
  function normSentence(t) {
    return String(t || '').toLowerCase()
      .replace(/\[mood:[^\]]*\]/gi, ' ')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function wordSet(t) {
    const out = new Set();
    normSentence(t).split(' ').forEach(w => { if (w.length > 1) out.add(w); });
    return out;
  }
  /* >70% giống (Jaccard) hoặc 4 từ đầu trùng → coi là lặp. */
  function tooSimilar(a, b) {
    const A = wordSet(a), B = wordSet(b);
    if (!A.size || !B.size) return false;
    if (normSentence(a).slice(0, 40) === normSentence(b).slice(0, 40)) return true;
    let inter = 0;
    A.forEach(w => { if (B.has(w)) inter++; });
    const uni = A.size + B.size - inter;
    return uni > 0 && inter / uni >= 0.7;
  }
  function templateOverused(text, prior) {
    const t = normSentence(text);
    const count = re => prior.filter(p => re.test(String(p))).length;
    if (/^(tôi|mình|em|anh|ba|mẹ|tớ|con)\s+(đã\s+)?ghi nhận/.test(t) && count(/^(tôi|mình|em|anh|ba|mẹ|tớ|con)\s+(đã\s+)?ghi nhận/i) >= 1) return true;
    if (/^bạn có thể/.test(t) && count(/^bạn có thể/i) >= 2) return true;
    if (/bạn có (thông báo|chứng từ|giấy tờ)/.test(t) && count(/bạn có (thông báo|chứng từ|giấy tờ)/i) >= 1) return true;
    return false;
  }
  function parseAmount(t) {
    const s = String(t || '').toLowerCase();
    let m = s.match(/(\d+(?:[.,]\d+)?)\s*(k|nghìn|ngàn)\b/);
    if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * 1000);
    m = s.match(/(\d+(?:[.,]\d+)?)\s*(tr|triệu)\b/);
    if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * 1000000);
    m = s.match(/(\d{4,})\s*(đ|vnd|vnđ)?/);
    if (m) return Number(m[1]);
    return 0;
  }
  function aiTurns(s) { return ((s && s.chat) || []).filter(m => m.from === 'ai' && m.kind === 'text').length; }
  function lastAiText(s) {
    const list = ((s && s.chat) || []).filter(m => m.from === 'ai' && m.kind === 'text' && typeof m.text === 'string' && m.text.trim());
    return list.length ? list[list.length - 1].text : '';
  }
  function isAffirmative(t) {
    const v = String(t || '').trim();
    return v.length > 0 && v.length <= 24 && AFFIRM_RE.test(v);
  }
  function awaitsDocConfirm(s) {
    const last = lastAiText(s);
    if (!last) return false;
    return /\?/.test(last) && DOC_ASK_RE.test(last);
  }
  function pendingOffer(s) {
    return ((s && s.chat) || []).some(m => m.kind === 'negotiation' && !m.done && !m.expired && Number(m.approved) > 0);
  }
  /* Số lượt AI đã nói về tiền mà chưa tạo được đề xuất nào. */
  function stallTurns(s) {
    const c = (s && s.chat) || [];
    let n = 0;
    for (let i = c.length - 1; i >= 0; i--) {
      const m = c[i];
      if (!m) continue;
      if (m.kind === 'negotiation' && Number(m.approved) > 0) return 0;
      if (m.kind === 'action') return 0;
      if (m.from === 'ai' && m.kind === 'text' && typeof m.text === 'string' && MONEYISH_RE.test(m.text)) n++;
      if (n >= 6) break;
    }
    return n;
  }
  function isClarifyLike(t) {
    const x = String(t || '');
    return /\?/.test(x) && /(số tiền|bao nhiêu|mục đích|để làm gì|chứng từ|giấy tờ|thông báo|khi nào|khoản này|cho mình biết|cho tôi biết|xác nhận|như thế nào)/i.test(x);
  }
  /* Câu "chưa chi đồng nào" trong khi đã chi → thay bằng số thật. */
  function fixFacts(text, s) {
    let t = String(text || '');
    const spent = Math.max(0, Number(s && s.spent_today) || 0);
    if (!spent) return t;
    t = t.replace(/(?:chưa|không)\s+(?:chi|tiêu|đụng|phát sinh chi|có khoản chi)[^.,;!?]{0,40}/gi, `đã chi ${money(spent)} hôm nay`);
    return t;
  }
  function lastMoneyAsk(s) {
    const c = (s && s.chat) || [];
    const from = Math.max(0, c.length - 10);
    for (let i = c.length - 1; i >= from; i--) {
      const m = c[i];
      if (!m || m.from !== 'user' || typeof m.text !== 'string') continue;
      if (SCAM_SKIP_RE.test(m.text)) return { amount: 0, text: m.text, scam: true };
      const amount = parseAmount(m.text);
      if (amount > 0 || MONEY_ASK_RE.test(m.text)) return { amount, text: m.text, scam: false };
    }
    return { amount: 0, text: '', scam: false };
  }
  /* Thẻ thương lượng — cùng dạng decorate() tạo, nên app.js vẫn xác nhận được. */
  function pushOffer(s, requested, approved) {
    const grant = Math.max(0, Math.round(approved));
    if (!(grant > 0) || !(Number(s.vault_locked) > 0)) return false;
    (s.chat || []).filter(m => m.kind === 'negotiation' && !m.done && !m.expired).forEach(m => {
      m.expired = true;
      m.frozenBefore = s.vault_locked;
      m.frozenSelected = Math.min(Number(m.selected) || 0, Number(m.approved) || 0);
      m.frozenAfter = Math.max(0, s.vault_locked - m.frozenSelected);
    });
    const req = Math.max(grant, Math.round(requested || grant));
    s.chat.push({from:'ai',kind:'negotiation',id:'offer-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),requested:req,approved:grant,selected:Math.min(grant,s.vault_locked),done:false,ts:new Date().toISOString()});
    return true;
  }
  const DECIDE_HEAD = {
    ai_advisor: 'Chốt luôn cho khỏi vòng vo:',
    girlfriend: 'Em chốt luôn cho anh khỏi nghĩ nha:',
    duck: 'Quạc! Vịt chốt luôn nè:',
    lucky_cat: 'Meo! Mèo chốt luôn:',
    mom: 'Mẹ chốt luôn cho nhanh:',
    dad: 'Ba nói thẳng:',
    wife: 'Em chốt luôn:',
    husband: 'Anh chốt gọn:',
    secretary: 'Báo cáo và chốt:'
  };
  function factsLine(s) {
    const wallet = Math.max(0, Number(s.wallet_allowance) || 0);
    const spent = Math.max(0, Number(s.spent_today) || 0);
    const cap = Math.max(0, Number(s.daily_cap) || 0);
    return `ví còn ${money(wallet)}, hôm nay đã chi ${money(spent)}${cap ? '/' + money(cap) : ''}`;
  }
  /* Chọn câu chưa xuất hiện gần đây — hết pool thì lấy câu cuối (đã khác mẫu). */
  function priorAi(s, n) {
    return ((s && s.chat) || [])
      .filter(m => m.from === 'ai' && m.kind === 'text' && typeof m.text === 'string' && m.text.trim())
      .map(m => m.text).slice(-(n || 8));
  }
  function pickFresh(pool, prior) {
    for (let i = 0; i < pool.length; i++) {
      const line = pool[i];
      if (!prior.some(p => tooSimilar(line, p))) return line;
    }
    return pool[pool.length - 1];
  }
  const HOLD_LINES = [
    'Thẻ đề xuất vẫn nằm ngay trên màn hình — bấm "Xác nhận mở khóa" là xong, mình không mở thêm lần nữa.',
    'Mình giữ nguyên đề xuất cũ. Nói thêm cũng không đổi số, chỉ cần bấm nút.',
    'Hết phần thương lượng: đề xuất trên màn hình là mức cuối, phần còn lại để dành cho việc khác.',
    'Mình dừng ở đây. Con số trên thẻ là mức mình duyệt, không nới thêm trong hôm nay.'
  ];
  function holdLine(s) {
    return pickFresh(HOLD_LINES.map(x => x), priorAi(s, 3));
  }
  /* Chốt: duyệt một phần từ két, hoặc khẳng định ví đã đủ, hoặc nói rõ vì sao dừng. */
  function closeTurn(s) {
    const P = personaKey(s);
    const head = DECIDE_HEAD[P] || 'Chốt luôn:';
    const wallet = Math.max(0, Number(s.wallet_allowance) || 0);
    const vault = Math.max(0, Number(s.vault_locked) || 0);
    const need = Math.max(0, Math.round(lastMoneyAsk(s).amount || 0));
    const facts = factsLine(s);
    const prior = priorAi(s, 3);
    if (need > 0) {
      const gap = Math.max(0, need - wallet);
      const step = Math.min(gap, vault, 200000);
      const approved = step >= 1000 ? Math.floor(step / 1000) * 1000 : 0;
      if (approved > 0 && pushOffer(s, Math.max(gap, approved), approved)) {
        const left = Math.max(0, need - wallet - approved);
        return { text: `${head} ${facts}. Mình duyệt mở thêm ${money(approved)} từ két cho khoản ${money(need)} — bạn bấm "Xác nhận mở khóa" mới chạy${left > 0 ? `; phần ${money(left)} còn lại thì cân lại` : ', không thiếu đồng nào'}.` };
      }
      if (gap <= 0) {
        return { text: pickFresh([
          `${head} ${facts}. Ví đã đủ ${money(need)} rồi — chi thẳng, khỏi đụng két.`,
          `${head} ${facts}. ${money(need)} vẫn nằm trong ví, không cần mở két lần này.`,
          `${head} ${facts}. Không thiếu đồng nào cho khoản ${money(need)}, cứ chi trong hạn mức.`
        ], prior) };
      }
      return { text: pickFresh([
        `${head} ${facts}. Két đang khóa ${money(vault)} nhưng lượt này mình không mở thêm; hôm nay chỉ tiêu trong ${money(wallet)}.`,
        `${head} ${facts}. Thiếu ${money(gap)} nhưng mình giữ nguyên két — phần còn lại để dành cho việc bắt buộc hơn.`,
        `${head} ${facts}. Khoản ${money(need)} vượt ví ${money(gap)}; mình không phá két, bạn cân lại quy mô.`
      ], prior) };
    }
    if (pendingOffer(s)) return { text: holdLine(s) };
    return { text: pickFresh([
      `${head} ${facts}. Mình không hỏi thêm nữa: phần còn lại ${money(wallet)} bạn dùng được ngay, muốn xem phần đang khóa thì bấm nút bên dưới.`,
      `${head} ${facts}. Két còn ${money(vault)} đang khóa; hôm nay bạn tiêu trong ${money(wallet)}, muốn mở thêm thì bấm nút.`
    ], prior), action: vault > 0 ? 'open_vault' : null };
  }
  const AFFIRM_CARD_LINES = [
    'Rồi, mình tính là bạn đã xác nhận. Thẻ đề xuất đang ngay trên màn hình — bấm "Xác nhận mở khóa" là tiền sang ví.',
    'Ok, không hỏi lại nữa. Chỉ còn một bước: bấm nút trên thẻ đề xuất.',
    'Chốt vậy nhé. Phần mình làm đã xong, phần bạn bấm xác nhận thì tiền mới chạy.'
  ];
  /* "Có" sau câu hỏi chứng từ = đã có giấy tờ → duyệt một phần ngay. */
  function confirmTurn(s) {
    const P = personaKey(s);
    const open = {
      ai_advisor: 'Được, chốt thế này:', girlfriend: 'Dạ em tin anh rồi, chốt nha:',
      duck: 'Quạc! Có giấy rồi thì vịt mở két:', lucky_cat: 'Meo! Có giấy là mèo mở lộc:',
      mom: 'Mẹ tin con, chốt luôn:', dad: 'Được, ba chốt:', wife: 'Ừ, em chốt:',
      husband: 'Ok em, anh chốt:', secretary: 'Xác nhận rồi, chốt:'
    }[P] || 'Ok, chốt:';
    const wallet = Math.max(0, Number(s.wallet_allowance) || 0);
    const vault = Math.max(0, Number(s.vault_locked) || 0);
    const need = Math.max(0, Math.round((lastMoneyAsk(s).amount) || 0));
    const gap = Math.max(0, need - wallet);
    const step = Math.min(gap, vault, 200000);
    const approved = step >= 1000 ? Math.floor(step / 1000) * 1000 : 0;
    const prior = priorAi(s, 3);
    if (approved > 0 && pushOffer(s, Math.max(gap, approved), approved)) {
      const left = Math.max(0, need - wallet - approved);
      return { text: `${open} không hỏi lại chứng từ nữa. Ví còn ${money(wallet)} dùng được ngay, thiếu ${money(gap)} nên mình duyệt mở thêm ${money(approved)} từ két — bấm "Xác nhận mở khóa" là xong${left > 0 ? `, phần ${money(left)} bạn cân lại` : ''}.` };
    }
    if (need > 0 && gap <= 0) return { text: pickFresh([
      `${open} ví còn đủ ${money(need)}, khỏi mở két. Chi trong hạn mức rồi báo mình một câu là được.`,
      `${open} ${money(need)} nằm gọn trong ví, không phải đụng két lần này.`
    ], prior) };
    if (vault <= 0) return { text: pickFresh([
      `${open} két đang 0đ nên mình chỉ duyệt trong ${money(wallet)} còn lại của ví.`,
      `${open} két hết chỗ rồi, hôm nay chỉ còn ${money(wallet)} trong ví.`
    ], prior) };
    return { text: `${open} mình không hỏi chứng từ nữa, nhưng cần con số: khoản này bao nhiêu và cho việc gì?` };
  }
  function offerLine(s) {
    const offer = [...((s && s.chat) || [])].reverse().find(m => m.kind === 'negotiation' && !m.expired && !m.done && Number(m.approved) > 0);
    if (!offer) return null;
    const head = DECIDE_HEAD[personaKey(s)] || 'Chốt luôn:';
    return `${head} mình duyệt ${money(Number(offer.approved))} từ két, ví còn ${money(Number(s.wallet_allowance) || 0)}. Bấm "Xác nhận mở khóa" là xong — không cần giải trình thêm.`;
  }
  /* "Có/Ừ/OK" → hiểu là ĐÃ XÁC NHẬN, không hỏi lại. */
  function affirmTurn(s) {
    if (pendingOffer(s)) return { text: pickFresh(AFFIRM_CARD_LINES, priorAi(s, 3)) };
    const ask = lastMoneyAsk(s);
    if (ask.amount > 0 && /\?/.test(lastAiText(s))) return confirmTurn(s);
    return null;
  }

  /* ---- Tán gẫu: nhận diện đùa/khen/chửi nhẹ, đáp 1 câu đúng chất ---- */
  const BANTER_RULES = [
    ['tease', /(thả con tép|bắt con tôm|tép với tôm|con tôm con tép|tép .{0,12}tôm|tép.{0,40}tôm)/i],
    ['curse', /(địt|đ[tụ]m|đéo|mẹ m(à|a|ầ|â)y|má m(à|a)y|khốn|thằng chó|\bngu\b|\bvãi\b|\bvl\b|\bxàm\b|\bchửi\b)/i],
    ['sweet', /(em iu|em yêu|yêu em|thương em|iu em|cưng|baby|vợ iu|vợ yêu|anh iu|iu quá|oke em iu)/i],
    ['praise', /(hay (đấy|thế|ghê|quá)|giỏi (đấy|thế|thật|ghê)|ngon (đấy|thế)|pro (đấy|thế)|xịn (đấy|thế)|chuẩn (đấy|thế))/i],
    ['laugh', /(haha|hihi|hehe|kaka|kkk|😂|🤣)/i],
    ['joke', /(đùa|giỡn|xạo|chém gió|trêu thôi|nói đùa)/i],
    ['thanks', /(cảm ơn|cám ơn|thanks|thank you|tks)/i]
  ];
  function banterKind(t) {
    const v = String(t || '').trim();
    if (!v || v.length > 120) return null;
    if (/\d/.test(v)) return null;                                   // có số tiền → luồng tiền lo
    // Câu đùa có chữ "thêm/nhậu" vẫn là đùa, không phải yêu cầu tiền.
    if (/(thả con tép|bắt con tôm|tép.{0,40}tôm)/i.test(v)) return 'tease';
    if (MONEY_ASK_RE.test(v.replace(/(cảm ơn|cám ơn|thanks)/ig, ''))) return null;
    for (const [kind, re] of BANTER_RULES) if (re.test(v)) return kind;
    return null;
  }
  const BANTER_LINES = {
    default: {
      tease: ['Câu đó hay đấy, nhưng két không cười được đâu — đưa mình con số thực đi.', 'Tép với tôm thì mình không tính được, chỉ tính được tiền thôi.'],
      curse: ['Mình không giận, két cũng không giận. Nhưng két vẫn khóa — nói con số đi.', 'Xả xong rồi thì vào việc: cần bao nhiêu, cho việc gì?'],
      sweet: ['Ngọt thế này thường kèm một cái bill. Mình vẫn phải xem số.', 'Cảm ơn, nhưng két chỉ đọc số liệu. Hôm nay cần gì?'],
      praise: ['Cảm ơn. Khen không làm hạn mức tăng, nhưng mình ghi nhận thiện chí.', 'Được khen là tốt; giữ luôn cái đầu lạnh thì tốt hơn.'],
      laugh: ['Cười được, nhưng con số vẫn đứng im ở đó.', 'Vui rồi thì vào việc — hạn mức hôm nay vẫn đang đếm.'],
      joke: ['Đùa được, miễn là đừng đùa với hạn mức.', 'Câu này mình cho qua. Còn khoản nào cần chốt không?'],
      thanks: ['Không có gì. Còn khoản nào cần chốt thì nói luôn.', 'Ừ. Mình vẫn ở đây khi bạn cần con số.']
    },
    ai_advisor: {
      tease: ['Câu đó hay đấy, nhưng két không cười được đâu — đưa mình con số thực đi.', 'Tép với tôm thì ngoài mô hình của mình. Bao nhiêu tiền?'],
      curse: ['Ghi nhận cảm xúc. Két không đổi trạng thái vì lời chửi — nói con số đi.', 'Mình không giận. Nhưng để duyệt thì cần số tiền và mục đích.'],
      sweet: ['Nghe ngọt đấy, nhưng két chỉ đọc số, không đọc tình cảm. Bao nhiêu?', 'Cảm ơn. Thiện chí ghi nhận, hạn mức thì vẫn giữ nguyên.'],
      praise: ['Cảm ơn. Khen không làm hạn mức tăng đâu — nhưng ghi nhận thiện chí.', 'Lời khen đã ghi. Giờ đến phần số liệu.'],
      laugh: ['Cười được, nhưng số liệu vẫn đứng đó.', 'Vui rồi thì vào việc: còn khoản nào cần chốt?'],
      joke: ['Đùa được, miễn đừng đùa với hạn mức.', 'Câu này mình cho qua. Cần gì cứ nói thẳng.'],
      thanks: ['Không có gì. Khoản nào cần chốt thì nói luôn.', 'Ừ. Mình vẫn ở đây khi bạn cần con số.']
    },
    girlfriend: {
      tease: ['Trời ơi câu đó… em cười một cái rồi vẫn giữ két nha anh. Số tiền đâu?', 'Tép với tôm hả anh, em nghe mà cười xỉu. Nhưng ví em vẫn giữ đó nha~'],
      curse: ['Anh nói năng gì kỳ vậy… em vẫn ngồi đây giữ két nè. Nói lại tử tế em nghe.', 'Hứ, em dỗi một phút thôi rồi vẫn thương anh. Nhưng cần gì thì nói rõ nha.'],
      sweet: ['Em iu anh nhất luôn, mà ví thì em vẫn giữ nha. Cần gì anh nói em nghe~', 'Ngọt vậy chắc có ý đồ gì rồi. Nói đi anh, em nghe nè.'],
      praise: ['Anh khen em hả, em vui nè! Mà hạn mức vẫn y nguyên nha.', 'Khen thì em nhận, còn tiền thì em vẫn giữ đó~'],
      laugh: ['Anh cười gì đó, em cũng cười nè. Rồi kể em nghe đi.', 'Hihi, vui ghê. Mà anh cần gì chưa?'],
      joke: ['Anh đùa hay thật đó? Em lo nha.', 'Nghe xạo quá à, mà em vẫn thương. Nói thật đi anh.'],
      thanks: ['Không có gì đâu anh, em giữ két cho anh mà.', 'Dạ, anh cần gì cứ nói em nghe.']
    },
    duck: {
      tease: ['Quạc! Tép với tôm gì cũng phải có số tiền chứ!', 'Quạc quạc! Vịt không ăn tép, vịt ăn số liệu!'],
      curse: ['Quạc quạc! Chửi vịt là vịt dỗi, vịt ôm két đi ngủ đó nha!', 'Quạc… vịt buồn một chút nhưng vẫn ôm két. Nói tử tế đi!'],
      sweet: ['Quạc~ nói ngọt vậy chắc muốn mượn két chứ gì! Số tiền đâu?', 'Quạc! Vịt nghe mà rung cánh, nhưng két thì vẫn khóa nha.'],
      praise: ['Quạc! Khen vịt thì vịt vui, mà két không nới đâu nha.', 'Quạc quạc! Vịt dễ thương sẵn rồi, khỏi khen~'],
      laugh: ['Quạc hihi! Vịt cũng cười nè, mà bụng vịt vẫn đói nha.', 'Quạc quạc! Vui thì vui, đừng quên phần ăn của vịt.'],
      joke: ['Quạc! Đùa gì thì đùa, đừng đùa chuyện két nha.', 'Quạc quạc! Vịt không hiểu, vịt chỉ hiểu số tiền.'],
      thanks: ['Quạc! Không có gì, nhớ cho vịt ăn là được.', 'Quạc quạc~ vịt vẫn canh két đây.']
    },
    mom: {
      tease: ['Con nói gì mẹ cũng nghe, mà tiền thì phải có đầu có đuôi.', 'Mẹ cười đấy, rồi con nói thật đi: cần bao nhiêu?'],
      curse: ['Con ăn nói vậy là không được rồi. Mẹ vẫn ngồi đây, nói lại đi.', 'Mẹ không giận, mẹ chỉ buồn. Nói tử tế mẹ nghe.'],
      sweet: ['Con nói ngọt thế, mẹ nghi lắm nha. Cần gì nói thật mẹ nghe.', 'Thương con nhất luôn, nhưng tiền thì mẹ vẫn phải hỏi cho rõ.'],
      praise: ['Mẹ nghe vậy là vui rồi, mà chi tiêu phải gọn gàng nha con.', 'Khen mẹ thì mẹ nhận, tiền vẫn phải tính.'],
      laugh: ['Con cười vậy mẹ cũng vui, mà chuyện tiền bạc đừng quên nha.', 'Vui quá ha, mà con có cần gì không?'],
      joke: ['Con đùa mẹ hả, mẹ già rồi không hiểu đâu.', 'Nói thật đi con, đừng đùa chuyện tiền.'],
      thanks: ['Ừ, con ngoan. Cần gì cứ nói mẹ.', 'Không có gì đâu con.']
    },
    dad: {
      tease: ['Câu đó để lúc khác. Ba hỏi thẳng: bao nhiêu, cho việc gì?', 'Ba cười một cái. Rồi vào chuyện chính đi con.'],
      curse: ['Ba bỏ qua lần này. Nhưng nói năng phải có đầu có đuôi.', 'Ba không thích cách nói đó. Nói lại.'],
      sweet: ['Nói ngọt không mua được kỷ luật đâu con.', 'Ba nghe rồi. Cần gì cứ nói thẳng.'],
      praise: ['Ừ. Khen thì ba nhận, còn chi tiêu phải có lý.', 'Được. Giờ nói con số.'],
      laugh: ['Vui thì tốt, nhưng đừng quên hạn mức.', 'Ừ, cười đã. Rồi sao?'],
      joke: ['Đùa thì ba nghe, nhưng chuyện tiền đừng đùa.', 'Câu đó ba cho qua. Còn gì nữa không?'],
      thanks: ['Ừ. Làm việc đi con.', 'Không cần cảm ơn. Nhớ giữ kỷ luật.']
    }
  };
  function banterReply(s, kind) {
    const P = personaKey(s);
    const own = BANTER_LINES[P] && BANTER_LINES[P][kind];
    const pool = own || BANTER_LINES.default[kind] || BANTER_LINES.default.joke;
    const last = lastAiText(s);
    for (let k = 0; k < pool.length; k++) {
      const pick = pool[(Math.floor(Math.random() * pool.length) + k) % pool.length];
      if (!tooSimilar(pick, last)) return pick;
    }
    return pool[0];
  }

  function typingHint(role) {
    return /me|ba|mom|dad/.test(role || '') ? 'Cân nhắc thật kỹ cho bạn…'
      : /vit|duck/.test(role || '') ? 'Đang tính từng đồng…' : 'Đang xem lại kế hoạch của bạn…';
  }
  /* 3b: trạng thái 'đang nghĩ' là một bubble .bub.typing nằm trong luồng
     #mp-body (không phải ::after trôi ngoài). Hint chữ nằm ở aria-label. */
  const THINK_BUB = '<div class="bub ai typing" data-typing aria-label="Đang soạn tin"><i></i><i></i><i></i></div>';
  function showThinking(hint) {
    const body = document.getElementById('mp-body');
    if (!body) return;
    let b = body.querySelector('.bub.typing');
    if (!b) { body.insertAdjacentHTML('beforeend', THINK_BUB); b = body.querySelector('.bub.typing'); }
    if (b && hint) b.setAttribute('aria-label', hint);
    body.scrollTop = body.scrollHeight;
  }
  function clearThinking() {
    const body = document.getElementById('mp-body');
    if (body) body.querySelectorAll('.bub.typing').forEach(el => el.remove());
  }
  /* Trả lời tại chỗ (không gọi LLM) nhưng giữ đúng nhịp typing + render. */
  async function localTurn(text, build) {
    const s = bridge && bridge.state();
    if (!s) return false;
    const b = document.getElementById('mp-send'); if (b) b.disabled = true;
    const p = document.getElementById('msgr-pop');
    if (p) { p.classList.add('mc-thinking'); p.dataset.typing = typingHint(s.persona); }
    showThinking(typingHint(s.persona));
    busy = true; feedback();
    try {
      await new Promise(r => setTimeout(r, 340));
      s.chat.push({ from: 'user', kind: 'text', text, ts: new Date().toISOString() });
      const out = (build ? build(s) : null) || {};
      if (out.text) s.chat.push({ from: 'ai', kind: 'text', text: out.text, ts: new Date().toISOString() });
      if (out.action && Object.hasOwn(actions, out.action)) s.chat.push({ from: 'ai', kind: 'action', action: out.action, ts: new Date().toISOString() });
      bridge.persist(); bridge.refresh();
    } finally {
      busy = false; if (b) b.disabled = false; p?.classList.remove('mc-thinking'); clearThinking(); sync();
    }
    return true;
  }
  /* Chặn trước khi gọi LLM: xác nhận "Có", tán gẫu, hoặc chốt sau 2 lượt hỏi. */
  async function preTurn(text) {
    const s = bridge && bridge.state();
    if (!s) return false;
    const t = String(text || '').trim();
    if (!t || SCAM_SKIP_RE.test(t)) return false;          // để lá chắn lừa đảo lo
    // Đùa/khen/chửi nhẹ luôn được ưu tiên: "Oke em iu" là tán gẫu, không phải "OK" duyệt tiền.
    const kind = banterKind(t);
    if (kind) return localTurn(text, st => ({ text: banterReply(st, kind) }));
    // "Có/Ừ/OK" = đã xác nhận → không hỏi lại lần hai, chuyển sang hành động.
    if (isAffirmative(t)) {
      const out = affirmTurn(s);
      if (out) return localTurn(text, st => out);
    }
    if (awaitsDocConfirm(s)) return localTurn(text, st => confirmTurn(st));
    // Đã hỏi làm rõ 2 lượt mà vẫn không có đề xuất → chốt bằng đề xuất cụ thể.
    if (stallTurns(s) >= 2 && !pendingOffer(s)) return localTurn(text, st => closeTurn(st));
    // Đã có thẻ đề xuất rồi mà vẫn vòng vo → giữ nguyên thẻ, không hỏi thêm.
    if (pendingOffer(s) && stallTurns(s) >= 1 && MONEYISH_RE.test(lastAiText(s))) {
      return localTurn(text, st => ({ text: holdLine(st) }));
    }
    return false;
  }
  /* Sau khi LLM trả lời: sửa số liệu sai, phá câu lặp, và chốt nếu vẫn vòng vo. */
  function smartenReply(before, userText) {
    const s = bridge && bridge.state();
    if (!s) return;
    if (SCAM_SKIP_RE.test(String(userText || ''))) return;
    const chat = s.chat || [];
    if (chat.slice(before).some(m => m.kind === 'security' || m.kind === 'scam_block')) return;
    let idx = -1;
    for (let i = chat.length - 1; i >= Math.max(0, before); i--) {
      const m = chat[i];
      if (m && m.from === 'ai' && m.kind === 'text' && typeof m.text === 'string' && m.text.trim()) { idx = i; break; }
    }
    if (idx < 0) return;
    const m = chat[idx];
    const prior = priorAi({ chat: chat.filter(x => x !== m) }, 3);
    const text = fixFacts(m.text, s);
    const repeated = prior.some(p => tooSimilar(text, p)) || templateOverused(text, prior);
    const stalling = isClarifyLike(text) && stallTurns(s) >= 2;
    if (!repeated && !stalling) {
      if (text !== m.text) { m.text = text; bridge.persist(); bridge.refresh(); }
      return;
    }
    const approvedNow = chat.slice(idx).some(x => x.kind === 'negotiation' && Number(x.approved) > 0);
    const fresh = approvedNow ? offerLine(s) : null;
    if (fresh) {
      m.text = pickFresh([fresh, holdLine(s)], prior);
    } else {
      // Chốt bằng một câu mới, KHÔNG viết lại đúng câu chốt đã dùng ở lượt trước.
      const closed = closeTurn(s, {});
      m.text = pickFresh([closed.text, holdLine(s), ...HOLD_LINES], prior) || text;
      if (closed.action && Object.hasOwn(actions, closed.action) && !chat.slice(idx).some(x => x.kind === 'action')) {
        chat.push({ from: 'ai', kind: 'action', action: closed.action, ts: new Date().toISOString() });
      }
    }
    bridge.persist(); bridge.refresh();
  }

  function decorate(text, reply, state) {
    const scam = reply.isScam;
    if (scam) {
      const reasons = (reply.risk_reasons && reply.risk_reasons.length)
        ? reply.risk_reasons.filter(r => !/scam_language/i.test(String(r)))
        : ['Dấu hiệu mạo danh hoặc yêu cầu cung cấp thông tin nhạy cảm.','Không chia sẻ OTP, mật khẩu hoặc chuyển tiền theo hướng dẫn chưa xác minh.'];
      state.chat.push({from:'ai',kind:'security',score:94,reasons,ts:new Date().toISOString()});
      return;
    }
    if (Object.hasOwn(actions, reply.action)) {
      state.chat.push({from:'ai',kind:'action',action:reply.action,ts:new Date().toISOString()});
    }
    const grant = Math.max(0, Math.round(reply.approved_amount || 0));
    // mc-offer CHỈ hiện khi đã duyệt > 0đ. 'clarify' / 0đ → ẩn hoàn toàn.
    if (grant > 0) {
      // A newer proposal supersedes old ones; an old card cannot unlock again.
      state.chat.filter(m => m.kind === 'negotiation' && !m.done && !m.expired).forEach(m => {
        m.expired = true;
        // Freeze the ledger at the moment the offer is superseded; never read
        // S.vault_locked for an expired card (it changes on later unlocks).
        m.frozenBefore = state.vault_locked;
        m.frozenSelected = Math.min(Number(m.selected) || 0, Number(m.approved) || 0);
        m.frozenAfter = Math.max(0, state.vault_locked - m.frozenSelected);
      });
      const requested = reply.requested_amount || grant;
      state.chat.push({from:'ai',kind:'negotiation',id:'offer-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),requested,approved:grant,selected:Math.min(grant || requested,state.vault_locked),done:false,ts:new Date().toISOString()});
    } else if (reply.show_balance) {
      state.chat.push({from:'ai',kind:'balance_summary',wallet:state.wallet_allowance,vault:state.vault_locked,spent:state.spent_today,cap:state.daily_cap});
    }
  }
  function render(m, s) {
    // Nhãn nguồn cho câu trả lời từ đám mây: giữ nguyên bong bóng, chỉ chèn nhãn.
    if (m.kind === 'text' && m.from === 'ai' && m.source === 'bedrock' && typeof m.text === 'string' && m.text.trim()) {
      return `<div class="bub ai mc-cloud-bub"><span class="mc-cloud-tag">AWS Bedrock</span>${esc(m.text)}</div>`;
    }
    if (m.kind === 'action' && Object.hasOwn(actions, m.action)) {
      return `<article class="mc-card"><div class="mc-eyebrow">${icon('arrow-right')} THAO TÁC TRONG ỨNG DỤNG</div><button class="mc-confirm" type="button" data-persona-action="${m.action}">${esc(actions[m.action])}</button><small>Chạm để xem nhanh — không phát sinh giao dịch</small></article>`;
    }
    if (m.kind === 'negotiation') {
      // Không bao giờ vẽ thẻ 0đ / thẻ của lượt hỏi lại (clarify).
      if (!(Number(m.approved) > 0)) return null;
      const ceiling = Math.max(0, Math.min(s.vault_locked, m.approved || 0));
      const selected = Math.min(ceiling, Math.max(0,m.selected || 0));
      const locked = m.done || m.expired || !ceiling;
      // Expired cards show their frozen snapshot; done cards use before/after
      // written by bridge.confirm; live cards still preview from vault_locked.
      const shownBefore = m.done ? m.before : (m.expired && m.frozenBefore != null) ? m.frozenBefore : s.vault_locked;
      const shownAfter = m.done ? m.after : (m.expired && m.frozenAfter != null) ? m.frozenAfter : Math.max(0, s.vault_locked - selected);
      return `<article class="mc-card mc-offer" data-offer="${esc(m.id)}"><div class="mc-eyebrow">${icon('lock')} THƯƠNG LƯỢNG KÉT SẮT</div><h3>${m.done ? 'Đã mở thêm hạn mức' : m.expired ? 'Đề xuất đã được thay thế' : 'Một khoản linh hoạt, có kiểm soát'}</h3><p>${m.done ? 'Tiền đã chuyển nội bộ từ két sang ví. Tổng quỹ không đổi.' : m.approved ? 'Người giữ két đã duyệt. Bạn chọn số tiền muốn mở.' : 'Chưa được duyệt. Hãy giải thích mục đích chi tiêu trước khi mở khóa.'}</p><strong class="mc-amount" data-value>${money(m.done ? m.confirmed : m.expired ? m.frozenSelected : selected)}</strong>${!locked ? `<input class="mc-range" type="range" min="0" max="${ceiling}" step="1000" value="${selected}" aria-label="Số tiền xin mở thêm"><div class="mc-presets">${[30000,50000,100000].map(v=>`<button type="button" data-amount="${v}" ${v>ceiling?'disabled':''}>${v/1000}k</button>`).join('')}</div>` : ''}<div class="mc-ledger"><span>Két trước<b data-before>${money(shownBefore)}</b></span>${icon('arrow-right')}<span>Két sau<b data-after>${money(shownAfter)}</b></span></div><button class="mc-confirm" type="button" ${m.done || m.expired || (m.approved && !ceiling)?'disabled':''} data-confirm>${icon(m.done?'check':'lock')} ${m.done?'Đã chuyển vào ví':m.expired?'Đề xuất cũ':m.approved?'Xác nhận mở khóa':'Bổ sung lý do chi tiêu'}</button><small>Điều phối nội bộ Ví ↔ Két, không phải giao dịch ngân hàng.</small>${!locked ? '<button class="mc-dismiss" type="button" data-dismiss>Đóng đề xuất</button>' : ''}</article>`;
    }
    if (m.kind === 'security' || m.kind === 'scam_block') {
      return `<article class="mc-card mc-security"><div class="mc-eyebrow">${icon('shield')} LÁ CHẮN AN TOÀN</div><div class="mc-risk">${safetyGauge(m.score || 94)}<h3>Dừng lại để bảo vệ tiền của bạn</h3></div><p>Mức cảnh báo theo quy tắc mô phỏng; không phải kết quả xác minh từ ngân hàng.</p><ol>${(m.reasons || ['Yêu cầu chuyển tiền có dấu hiệu bất thường.']).map(r=>`<li>${esc(r)}</li>`).join('')}</ol><div class="mc-security-actions"><button class="mc-safe-primary" data-safe="stop">${icon('lock')} Không chuyển tiền</button><button class="mc-safe-ghost" data-safe="verify">Cách xác minh</button></div></article>`;
    }
    if (m.kind === 'balance_summary') {
      const percent = Math.min(100, Math.round((m.spent || 0) / Math.max(1,m.cap) * 100));
      return `<article class="mc-card mc-summary"><div class="mc-eyebrow">${icon('wallet')} NHỊP CHI TIÊU HÔM NAY</div><h3>${money(m.wallet)}</h3><p>Ví có thể chi tại thời điểm hỏi</p><div class="mc-meter"><i style="width:${percent}%"></i></div><div class="mc-ledger"><span>Đã chi<b>${money(m.spent)}</b></span><span>Được bảo vệ trong két<b>${money(m.vault)}</b></span></div></article>`;
    }
    if (m.kind === 'merchant_inquiry') {
      const cats = (window.VaultMateApp && window.VaultMateApp.merchantCats) ? window.VaultMateApp.merchantCats() : [];
      const pending = !!(s && s.pendingMerchantInquiry);
      const list = cats.filter(c => c.id !== 'other');
      return `<article class="mc-card mc-merchant" data-merchant="1"><div class="mc-eyebrow">${icon('sparkles')} HỌC PHÂN LOẠI</div><h3>${esc(m.payee)}</h3><p>${pending ? 'Chỗ này lần đầu mình thấy. Chọn một nhóm để mình nhớ cho lần sau:' : 'Đã phân loại xong — cảm ơn bạn!'}</p><strong class="mc-amount">${money(m.amount)}</strong><div class="mc-cats">${list.map(c => `<button type="button" class="mc-cat" data-merchant-cat="${esc(c.id)}" ${pending ? '' : 'disabled'}>${esc(c.label)}</button>`).join('')}<button type="button" class="mc-cat" data-merchant-cat="other" ${pending ? '' : 'disabled'}>Chi tiêu khác</button></div><small>Mình lưu vào máy bạn — lần sau không hỏi lại.</small></article>`;
    }
    if (m.kind === 'permission') {
      const label = APP_LABEL[m.appId] || m.appId;
      return `<article class="mc-card mc-permission"><div class="mc-eyebrow">${icon('shield')} QUYỀN RIÊNG TƯ</div><h3>Chưa liên kết ${esc(label)}</h3><p>Momon chỉ đọc dữ liệu đơn/tin nhắn sau khi bạn cấp quyền chỉ-đọc. Không đoán bừa, không đọc trộm.</p><button class="mc-confirm" type="button" data-oauth-app="${esc(m.appId)}">${icon('shield-check')} Xác thực liên kết ${esc(label)} ngay →</button><small>Chỉ đọc dữ liệu. Không đặt hàng, không chuyển tiền, không lấy OTP.</small></article>`;
    }
    return null;
  }
  function sync() {
    // mount() chỉ chạy khi popover được dựng lần đầu; trước đó vẫn phải đọc được
    // trạng thái để nháy đỏ bong bóng chat khi có merchant chờ phân loại.
    const s = (bridge && bridge.state()) || (window.VaultMateApp?.debugState ? window.VaultMateApp.debugState() : null);
    if (!s) return;
    const isOpen = bridge ? bridge.open() : !!(typeof CH !== 'undefined' && CH.open);
    const head=document.getElementById('chathead');
    if(head) {
      head.classList.toggle('merchant-ping', !!s.pendingMerchantInquiry && !isOpen);
      if (s.pendingMerchantInquiry && !isOpen) { head.classList.remove('jiggle'); void head.offsetWidth; head.classList.add('jiggle'); }
    }
    const panel = document.getElementById('msgr-pop'); if (!panel) return;
    const trust = Math.max(0,Math.min(100,window.MomonEmotion?.getState().trustScore ?? 70));
    const emotion = window.MomonEmotion?.getState();
    const mood = emotion?.currentMood || bridge.mood();
    if (panel.dataset.mood !== mood) { panel.dataset.mood = mood; window.renderAllCharacterAvatars?.(); }
    panel.style.setProperty('--mc-glow', String(.08 + (100-trust)/500));
    panel.style.setProperty('--mc-trust',trust+'%');
    const labels={happy:'Cùng giữ nhịp chi tiêu',warning:'Chậm một nhịp, cân nhắc kỹ',angry:'Đang bảo vệ hạn mức',crying:'Cần thời gian để bình tâm'};
    panel.querySelector('.who small').textContent = labels[mood] || labels.happy;
    syncProviderBadge();
    panel.setAttribute('aria-label','Phòng thương lượng với '+(s.persona_name || 'người giữ két'));
    const aiCount=s.chat.filter(m=>m.from!=='user').length;
    if (bridge.open()) lastRead=aiCount;
    const badge=document.getElementById('ch-badge');
    if(badge){badge.textContent=Math.min(9,Math.max(0,aiCount-lastRead));badge.classList.toggle('hide',bridge.open()||aiCount<=lastRead);}
  }
  function updateOffer(card, value) {
    const s=bridge.state(), m=s.chat.find(x=>x.id===card.dataset.offer); if(!m || m.done || m.expired)return;
    m.selected=Math.min(s.vault_locked,m.approved||m.requested,Math.max(0,Math.round(value/1000)*1000));
    card.querySelector('[data-value]').textContent=money(m.selected);
    card.querySelector('[data-after]').textContent=money(s.vault_locked-m.selected);
    const range=card.querySelector('input');if(range)range.value=m.selected;
    bridge.persist();
  }
  /* =======================================================================
   * CLOUD BADGE — "Momon Core" (local) / "AWS Bedrock" (đám mây).
   * Bấm badge → mở Hồ sơ Tôi để chọn provider + dán Function URL.
   * ======================================================================= */
  function providerNow() {
    try {
      const b = window.MomonAIBridge;
      return b && typeof b.getProvider === 'function' ? b.getProvider() : 'local';
    } catch (_) { return 'local'; }
  }
  function badgeLabel() {
    return providerNow() === 'bedrock' ? '☁️ AWS Bedrock' : '⚡ Momon Core';
  }
  function mountProviderBadge() {
    const head = document.querySelector('#msgr-pop .chat-head');
    if (!head || document.getElementById('mc-provider-badge')) return;
    const badge = document.createElement('button');
    badge.type = 'button'; badge.id = 'mc-provider-badge'; badge.className = 'mc-provider';
    const paint = () => { badge.textContent = badgeLabel(); badge.dataset.provider = providerNow(); };
    paint();
    badge.addEventListener('click', () => {
      try { if (bridge && typeof bridge.navigate === 'function') bridge.navigate('open-profile-ai'); } catch (_) {}
    });
    head.insertBefore(badge, head.querySelector('.mc-export') || head.firstChild);
    badge.__paint = paint;
  }
  function syncProviderBadge() {
    const badge = document.getElementById('mc-provider-badge');
    if (badge && typeof badge.__paint === 'function') badge.__paint();
  }
  /* Đổi provider ở iframe Hồ sơ Tôi → badge cập nhật ngay khi quay lại chat. */
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('storage', e => {
      if (!e || e.key === 'momon_ai_provider' || e.key === 'momon_bedrock_endpoint' || e.key === null) syncProviderBadge();
    });
  }
  function mount(adapter) {
    bridge=adapter;
    document.getElementById('msgr-pop').setAttribute('role','dialog');
    mountProviderBadge();
    ensureGaugeDefs();
    const exportButton=document.createElement('button');
    exportButton.type='button'; exportButton.className='mc-export';
    exportButton.setAttribute('aria-label','Tải lịch sử trò chuyện dạng Markdown');
    exportButton.title='Tải lịch sử .md'; exportButton.innerHTML=icon('receipt');
    exportButton.addEventListener('click',()=>{
      const s=bridge.state();
      const lines=['# Hội thoại Momon', '', 'Nhân vật: '+s.persona_name, '',
        ...s.chat.filter(m=>m.kind==='text'&&m.text).flatMap(m=>[
          '## '+(m.from==='user'?'Bạn':s.persona_name)+' · '+(m.ts||''),'',m.text,''])];
      const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download='momon-hoi-thoai-'+new Date().toISOString().slice(0,10)+'.md';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
    document.querySelector('#msgr-pop .chat-head').appendChild(exportButton);

    // Nút nhỏ xoá lịch sử chat (chỉ xoá hội thoại, không đụng sổ tiền).
    const clearButton=document.createElement('button');
    clearButton.type='button'; clearButton.className='mc-clear';
    clearButton.setAttribute('aria-label','Xoá lịch sử trò chuyện');
    clearButton.title='Xoá lịch sử chat';
    clearButton.innerHTML=icon('trash-2')+'<span>Xoá</span>';
    clearButton.addEventListener('click',()=>{
      const s=bridge.state();
      if(!s || !s.chat) return;
      if(!window.confirm('Xoá toàn bộ lịch sử trò chuyện? Sổ tiền và giao dịch vẫn được giữ nguyên.')) return;
      s.chat=[];
      bridge.persist();
      document.getElementById('mp-body').innerHTML='<div class="bub ai">Đã xoá lịch sử trò chuyện. Sổ tiền và giao dịch vẫn giữ nguyên nha.</div>';
      bridge.refresh();
      sync();
    });
    document.querySelector('#msgr-pop .chat-head').appendChild(clearButton);
    document.getElementById('mp-body').setAttribute('aria-label','Cuộc trò chuyện');
    document.getElementById('mp-input').setAttribute('aria-label','Tin nhắn gửi người giữ két');
    const root=document.getElementById('msgr-popover');
    root.addEventListener('input',e=>{if(e.target.matches('.mc-range'))updateOffer(e.target.closest('[data-offer]'),Number(e.target.value));});
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if (b.dataset.oauthApp) {
        const appId = b.dataset.oauthApp;
        bridge.navigate('open-oauth:' + appId);
        feedback();
        return;
      }
      if (b.dataset.merchantCat !== undefined) {
        const s = bridge.state();
        if (!s || !s.pendingMerchantInquiry) return;
        if (typeof bridge.answerMerchant === 'function') bridge.answerMerchant(b.dataset.merchantCat);
        feedback(true);
        return;
      }
      if (Object.hasOwn(actions, b.dataset.personaAction)) { bridge.navigate(b.dataset.personaAction); feedback(); return; }
      const card=b.closest('[data-offer]');
      if(card && b.hasAttribute('data-amount')){updateOffer(card,Number(b.dataset.amount));feedback();}
      if(card && b.hasAttribute('data-dismiss')){
        const m=bridge.state().chat.find(x=>x.id===card.dataset.offer);
        if(m && !m.done){
          m.expired=true;
          const s=bridge.state();
          m.frozenBefore=s.vault_locked;
          m.frozenSelected=Math.min(Number(m.selected)||0,Number(m.approved)||0);
          m.frozenAfter=Math.max(0,s.vault_locked-m.frozenSelected);
          bridge.persist();bridge.refresh();feedback();
        }
        return;
      }
      if(card && b.hasAttribute('data-confirm')){
        const m=bridge.state().chat.find(x=>x.id===card.dataset.offer);if(!m||m.done||m.expired)return;
        if(!m.approved){const i=document.getElementById('mp-input');i.value='Khoản này cần thiết vì ';i.focus();return;}
        // Confirming an AI-approved offer is the compliant path: clear any
        // pending repeated-excuse flag so the unrelated next turn keeps trust.
        window.__momonLastExcuse = null;
        if (window.MomonEmotion) {
          const em0 = window.MomonEmotion.getState();
          if (em0) {
            em0.recentExcuses = [];
            window.MomonEmotion.saveState(em0);
          }
        }
        if(bridge.confirm(m.id)){feedback(true);document.getElementById('mp-body').querySelector(`[data-offer="${m.id}"]`)?.classList.add('mc-unlocked');}
      }
      if(b.dataset.safe==='stop'){bridge.state().chat.push({from:'ai',kind:'text',text:'Đã dừng yêu cầu này. Không có tiền nào được chuyển.'});bridge.refresh();feedback();}
      if(b.dataset.safe==='verify'){bridge.state().chat.push({from:'ai',kind:'text',text:'Tự mở ứng dụng hoặc gọi số tổng đài trên website chính thức. Không dùng liên kết hay số điện thoại do người đang yêu cầu chuyển tiền cung cấp. Không tiết lộ OTP.'});bridge.refresh();}
    });
    sync();
  }
  async function submit(text, run) {
    if(busy || !text.trim())return;
    const scamCheck = isScamCheckQuestion(text);
    const scamFloor = (window.MomonEmotion?.getState().trustScore ?? 70);
    // Chặn TRƯỚC khi gọi LLM / đọc bất kỳ dữ liệu đơn nào.
    const gate = permissionGate(text);
    if (gate) {
      const s = bridge && bridge.state();
      const priv = privacyReply(gate.appId, s && s.persona_name);
      // Bị gate → xoá sạch ô nhập ngay (không bắt người dùng xoá tay).
      clearChatInputs();
      if (s) {
        s.chat.push({from:'user',kind:'text',text,ts:new Date().toISOString()});
        s.chat.push({from:'ai',kind:'text',text:priv.text,ts:new Date().toISOString()});
        s.chat.push({from:'ai',kind:'permission',appId:gate.appId,ts:new Date().toISOString()});
        bridge.persist(); bridge.refresh();
      }
      // Hỏi kiểm chứng lừa đảo vẫn được cộng +2 dù vướng gate.
      if (scamCheck) rewardScamCheck(s && s.persona, scamFloor + 2);
      feedback();
      return;
    }
    // Đã có quyền: đối chiếu đơn thật từ momon_real_orders trước khi nhờ LLM.
    const code = (String(text).match(SPXVN) || String(text).match(TTVN) || [])[0];
    if (code) {
      const appId = appForOrder(findOrderByCode(code));
      if (appId && hasAppPermission(appId)) {
        const s = bridge && bridge.state();
        if (s) {
          const ans = orderTruthReply(findOrderByCode(code));
          s.chat.push({from:'user',kind:'text',text,ts:new Date().toISOString()});
          s.chat.push({from:'ai',kind:'text',text:ans.text,ts:new Date().toISOString()});
          bridge.persist(); bridge.refresh();
        }
        feedback(true);
        return;
      }
    }
    busy=true; const b=document.getElementById('mp-send');if(b)b.disabled=true;
    const p=document.getElementById('msgr-pop');
    if(p){p.classList.add('mc-thinking');const role=bridge?.state()?.persona; p.dataset.typing=typingHint(role);}
    showThinking(typingHint(bridge?.state()?.persona));
    feedback();
    try {
      await new Promise(r=>setTimeout(r,420));
      // Lượt mà lớp hiểu chuyện xử lý được (xác nhận "Có", tán gẫu, chốt sau 2
      // lượt hỏi) thì trả lời tại chỗ — không phí lượt LLM và không lặp câu mẫu.
      busy=false; if(b)b.disabled=false; p?.classList.remove('mc-thinking'); clearThinking();
      if (await preTurn(text)) { if (scamCheck) rewardScamCheck(bridge?.state()?.persona, scamFloor + 2); return; }
      busy=true; if(b)b.disabled=true;
      if(p){p.classList.add('mc-thinking');const role=bridge?.state()?.persona; p.dataset.typing=typingHint(role);}
      showThinking(typingHint(bridge?.state()?.persona));
      const before=(bridge?.state()?.chat||[]).length;
      // Cloud provider (chọn trong Hồ sơ Tôi): thử Bedrock trước. Null/lỗi →
      // chạy hàm mặc định `run` (Momon Core) y hệt luồng cũ, kể cả pendingMerchant.
      let usedCloud = false;
      if (providerNow() === 'bedrock' && window.MomonAIBridge && typeof window.MomonAIBridge.askCloud === 'function') {
        if (p) { p.dataset.typing = 'Đang hỏi AWS Bedrock…'; showThinking('Đang hỏi AWS Bedrock…'); }
        let cloud = null;
        try {
          cloud = await window.MomonAIBridge.askCloud({
            userMessage: scamCheck ? `${text} [HỎI KIỂM CHỨNG lừa đảo, KHÔNG phải yêu cầu chuyển tiền]` : text,
            charId: bridge.state().persona, charName: bridge.state().persona_name,
            walletAllowance: bridge.state().wallet_allowance, dailyCap: bridge.state().daily_cap,
            vaultLocked: bridge.state().vault_locked, totalBalance: bridge.state().total_balance,
            recentHistory: (bridge.state().chat || []).slice(-6),
            pendingMerchant: bridge.state().pendingMerchantInquiry || null
          });
        } catch (_) { cloud = null; }
        if (cloud && typeof cloud.text === 'string' && cloud.text.trim()) {
          const s = bridge.state();
          s.chat.push({from:'user',kind:'text',text,ts:new Date().toISOString()});
          s.chat.push({from:'ai',kind:'text',text:cloud.text.trim(),source:'bedrock',ts:new Date().toISOString()});
          bridge.persist(); bridge.refresh();
          usedCloud = true;
        }
      }
      if (!usedCloud) await run(scamCheck ? `${text} [HỎI KIỂM CHỨNG lừa đảo, KHÔNG phải yêu cầu chuyển tiền; decision=clarify, approved_amount=0, không trừ tin cậy]` : text);
      // Sửa số liệu sai + phá câu lặp + chốt nếu LLM vẫn vòng vo (chỉ local).
      if (!usedCloud) smartenReply(before, text);
      // Hỏi kiểm chứng → thưởng +2, đồng thời triệt tiêu mọi phụ trừ của LLM.
      if (scamCheck) rewardScamCheck(bridge?.state()?.persona, scamFloor + 2);
    } catch (err) {
      // LLM lỗi vẫn phải giữ lời khen +2 cho người dùng cảnh giác.
      if (scamCheck) rewardScamCheck(bridge?.state()?.persona, scamFloor + 2);
      throw err;
    }
    finally{busy=false;if(b)b.disabled=false;p?.classList.remove('mc-thinking');clearThinking();sync();}
  }
  window.MomonChat={mount,render,decorate,sync,submit,escape:esc};
})();
