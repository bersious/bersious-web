/* Momon negotiation room. Rendering is owned here; money stays in app.js. */
(() => {
  'use strict';
  let bridge, busy = false, lastRead = 0;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = v => Math.round(v || 0).toLocaleString('vi-VN') + ' VND';
  const icon = name => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;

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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleHistoryHook);
  else scheduleHistoryHook();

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
      return `<article class="mc-card mc-security"><div class="mc-eyebrow">${icon('shield')} LÁ CHẮN AN TOÀN</div><div class="mc-risk"><h3>Dừng lại để bảo vệ tiền của bạn</h3><strong>${Math.max(0,Math.min(100,m.score || 94))}<small>/100</small></strong></div><p>Mức cảnh báo theo quy tắc mô phỏng; không phải kết quả xác minh từ ngân hàng.</p><ol>${(m.reasons || ['Yêu cầu chuyển tiền có dấu hiệu bất thường.']).map(r=>`<li>${esc(r)}</li>`).join('')}</ol><div class="mc-security-actions"><button data-safe="stop">${icon('lock')} Không chuyển tiền</button><button data-safe="verify">Cách xác minh</button></div></article>`;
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
  function mount(adapter) {
    bridge=adapter;
    document.getElementById('msgr-pop').setAttribute('role','dialog');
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
    if(p){p.classList.add('mc-thinking');const role=bridge?.state()?.persona; p.dataset.typing=/me|ba|mom|dad/.test(role||'')?'Cân nhắc thật kỹ cho bạn…':/vit|duck/.test(role||'')?'Đang tính từng đồng…':'Đang xem lại kế hoạch của bạn…';}
    feedback();
    try {
      await new Promise(r=>setTimeout(r,420));
      await run(scamCheck ? `${text} [HỎI KIỂM CHỨNG lừa đảo, KHÔNG phải yêu cầu chuyển tiền; decision=clarify, approved_amount=0, không trừ tin cậy]` : text);
      // Hỏi kiểm chứng → thưởng +2, đồng thời triệt tiêu mọi phụ trừ của LLM.
      if (scamCheck) rewardScamCheck(bridge?.state()?.persona, scamFloor + 2);
    } catch (err) {
      // LLM lỗi vẫn phải giữ lời khen +2 cho người dùng cảnh giác.
      if (scamCheck) rewardScamCheck(bridge?.state()?.persona, scamFloor + 2);
      throw err;
    }
    finally{busy=false;if(b)b.disabled=false;p?.classList.remove('mc-thinking');sync();}
  }
  window.MomonChat={mount,render,decorate,sync,submit,escape:esc};
})();
