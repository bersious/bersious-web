/* Momon negotiation room. Rendering is owned here; money stays in app.js. */
(() => {
  'use strict';
  let bridge, busy = false, lastRead = 0;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = v => Math.round(v || 0).toLocaleString('vi-VN') + ' VND';
  const icon = name => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;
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
    // Khi từ chối thẳng: không vẽ thẻ kéo tiền 0 VND.
    const asking = ["approve","partial","clarify"].includes(reply.decision) && reply.requested_amount > 0;
    if (grant || asking) {
      // A newer proposal supersedes old ones; an old card cannot unlock again.
      state.chat.filter(m => m.kind === 'negotiation' && !m.done).forEach(m => { m.expired = true; });
      const requested = reply.requested_amount || grant;
      state.chat.push({from:'ai',kind:'negotiation',id:'offer-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),requested,approved:grant,selected:Math.min(grant || requested,state.vault_locked),done:false});
    } else if (reply.show_balance) {
      state.chat.push({from:'ai',kind:'balance_summary',wallet:state.wallet_allowance,vault:state.vault_locked,spent:state.spent_today,cap:state.daily_cap});
    }
  }
  function render(m, s) {
    if (m.kind === 'action' && Object.hasOwn(actions, m.action)) {
      return `<article class="mc-card"><div class="mc-eyebrow">${icon('arrow-right')} THAO TÁC TRONG ỨNG DỤNG</div><button class="mc-confirm" type="button" data-persona-action="${m.action}">${esc(actions[m.action])}</button><small>Chỉ mở màn hình, không chuyển tiền.</small></article>`;
    }
    if (m.kind === 'negotiation') {
      const ceiling = Math.max(0, Math.min(s.vault_locked, m.approved || 0));
      const selected = Math.min(ceiling, Math.max(0,m.selected || 0));
      const locked = m.done || m.expired || !ceiling;
      return `<article class="mc-card mc-offer" data-offer="${esc(m.id)}"><div class="mc-eyebrow">${icon('lock')} THƯƠNG LƯỢNG KÉT SẮT</div><h3>${m.done ? 'Đã mở thêm hạn mức' : m.expired ? 'Đề xuất đã được thay thế' : 'Một khoản linh hoạt, có kiểm soát'}</h3><p>${m.done ? 'Tiền đã chuyển nội bộ từ két sang ví. Tổng quỹ không đổi.' : m.approved ? 'Người giữ két đã duyệt. Bạn chọn số tiền muốn mở.' : 'Chưa được duyệt. Hãy giải thích mục đích chi tiêu trước khi mở khóa.'}</p><strong class="mc-amount" data-value>${money(m.done ? m.confirmed : selected)}</strong>${!locked ? `<input class="mc-range" type="range" min="0" max="${ceiling}" step="1000" value="${selected}" aria-label="Số tiền xin mở thêm"><div class="mc-presets">${[30000,50000,100000].map(v=>`<button type="button" data-amount="${v}" ${v>ceiling?'disabled':''}>${v/1000}k</button>`).join('')}</div>` : ''}<div class="mc-ledger"><span>Két trước<b data-before>${money(m.done ? m.before : s.vault_locked)}</b></span>${icon('arrow-right')}<span>Két sau<b data-after>${money(m.done ? m.after : s.vault_locked-selected)}</b></span></div><button class="mc-confirm" type="button" ${m.done || m.expired || (m.approved && !ceiling)?'disabled':''} data-confirm>${icon(m.done?'check':'lock')} ${m.done?'Đã chuyển vào ví':m.expired?'Đề xuất cũ':m.approved?'Xác nhận mở khóa':'Bổ sung lý do chi tiêu'}</button><small>Điều phối nội bộ Ví ↔ Két, không phải giao dịch ngân hàng.</small>${!locked ? '<button class="mc-dismiss" type="button" data-dismiss>Đóng đề xuất</button>' : ''}</article>`;
    }
    if (m.kind === 'security' || m.kind === 'scam_block') {
      return `<article class="mc-card mc-security"><div class="mc-eyebrow">${icon('shield')} LÁ CHẮN AN TOÀN</div><div class="mc-risk"><h3>Dừng lại để bảo vệ tiền của bạn</h3><strong>${Math.max(0,Math.min(100,m.score || 94))}<small>/100</small></strong></div><p>Mức cảnh báo theo quy tắc mô phỏng; không phải kết quả xác minh từ ngân hàng.</p><ol>${(m.reasons || ['Yêu cầu chuyển tiền có dấu hiệu bất thường.']).map(r=>`<li>${esc(r)}</li>`).join('')}</ol><div class="mc-security-actions"><button data-safe="stop">${icon('lock')} Không chuyển tiền</button><button data-safe="verify">Cách xác minh</button></div></article>`;
    }
    if (m.kind === 'balance_summary') {
      const percent = Math.min(100, Math.round((m.spent || 0) / Math.max(1,m.cap) * 100));
      return `<article class="mc-card mc-summary"><div class="mc-eyebrow">${icon('wallet')} NHỊP CHI TIÊU HÔM NAY</div><h3>${money(m.wallet)}</h3><p>Ví có thể chi tại thời điểm hỏi</p><div class="mc-meter"><i style="width:${percent}%"></i></div><div class="mc-ledger"><span>Đã chi<b>${money(m.spent)}</b></span><span>Được bảo vệ trong két<b>${money(m.vault)}</b></span></div></article>`;
    }
    return null;
  }
  function sync() {
    const s = bridge?.state(); if (!s) return;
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
      if (Object.hasOwn(actions, b.dataset.personaAction)) { bridge.navigate(b.dataset.personaAction); feedback(); return; }
      const card=b.closest('[data-offer]');
      if(card && b.hasAttribute('data-amount')){updateOffer(card,Number(b.dataset.amount));feedback();}
      if(card && b.hasAttribute('data-dismiss')){
        const m=bridge.state().chat.find(x=>x.id===card.dataset.offer);
        if(m && !m.done){m.expired=true;bridge.persist();bridge.refresh();feedback();}
        return;
      }
      if(card && b.hasAttribute('data-confirm')){
        const m=bridge.state().chat.find(x=>x.id===card.dataset.offer);if(!m||m.done||m.expired)return;
        if(!m.approved){const i=document.getElementById('mp-input');i.value='Khoản này cần thiết vì ';i.focus();return;}
        if(bridge.confirm(m.id)){feedback(true);document.getElementById('mp-body').querySelector(`[data-offer="${m.id}"]`)?.classList.add('mc-unlocked');}
      }
      if(b.dataset.safe==='stop'){bridge.state().chat.push({from:'ai',kind:'text',text:'Đã dừng yêu cầu này. Không có tiền nào được chuyển.'});bridge.refresh();feedback();}
      if(b.dataset.safe==='verify'){bridge.state().chat.push({from:'ai',kind:'text',text:'Tự mở ứng dụng hoặc gọi số tổng đài trên website chính thức. Không dùng liên kết hay số điện thoại do người đang yêu cầu chuyển tiền cung cấp. Không tiết lộ OTP.'});bridge.refresh();}
    });
    sync();
  }
  async function submit(text, run) {
    if(busy || !text.trim())return;
    busy=true; const b=document.getElementById('mp-send');if(b)b.disabled=true;
    const p=document.getElementById('msgr-pop');
    if(p){p.classList.add('mc-thinking');const role=bridge?.state()?.persona; p.dataset.typing=/me|ba|mom|dad/.test(role||'')?'Cân nhắc thật kỹ cho bạn…':/vit|duck/.test(role||'')?'Đang tính từng đồng…':'Đang xem lại kế hoạch của bạn…';}
    feedback();
    try { await new Promise(r=>setTimeout(r,420));await run(text); }
    finally{busy=false;if(b)b.disabled=false;p?.classList.remove('mc-thinking');sync();}
  }
  window.MomonChat={mount,render,decorate,sync,submit,escape:esc};
})();
