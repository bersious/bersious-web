/** Momon Zalo clone — realistic VN chat tied to Momon's scam-shield story. */
(function () {
  "use strict";
  if (window.MomonZalo) return;

  const CSS = `
  .zal-win{position:absolute;inset:0;z-index:44;background:#F1F5F9;display:flex;flex-direction:column;transform:scale(.88) translateY(22px);opacity:0;pointer-events:none;transition:transform .34s cubic-bezier(.22,1,.36,1),opacity .24s;color:#0F172A;font-family:-apple-system,BlinkMacSystemFont,"Be Vietnam Pro",system-ui,sans-serif}
  .zal-win.open{transform:none;opacity:1;pointer-events:auto}
  .zal-win button{border:0;background:none;color:inherit;font-family:inherit;cursor:pointer}
  /* Header + Search tích hợp chuẩn Zalo iOS */
  .zal-hd{flex:0 0 auto;padding:50px 14px 10px;background:linear-gradient(135deg,#0068FF 0%,#0084FF 100%);color:#fff;display:flex;align-items:center;gap:10px}
  .zal-search-top{flex:1;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.18);border-radius:10px;padding:7px 11px;backdrop-filter:blur(8px)}
  .zal-search-top svg{flex:0 0 16px;opacity:.9}
  .zal-search-top input{flex:1;min-width:0;border:0;background:none;color:#fff;font-size:14px;font-weight:500;outline:none}
  .zal-search-top input::placeholder{color:rgba(255,255,255,.78)}
  .zal-hd-acts{display:flex;align-items:center;gap:6px;flex:0 0 auto}
  .zal-hd-btn{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(255,255,255,.12)}
  .zal-tabs{flex:0 0 auto;display:flex;gap:6px;padding:8px 12px;background:#fff;border-bottom:1px solid #EEF2F6}
  .zal-tab{flex:1;padding:6px 4px;border-radius:999px;font-size:12px;font-weight:700;color:#64748B;text-align:center;transition:background .15s,color .15s}
  .zal-tab.on{background:#EFF6FF;color:#0068FF}
  .zal-list{flex:1;min-height:0;overflow-y:auto;background:#fff;-webkit-overflow-scrolling:touch}
  .zal-item{width:100%;display:flex;gap:12px;align-items:center;padding:11px 14px;border-bottom:1px solid #F1F5F9;text-align:left;transition:background .12s}
  .zal-item:active{background:#F8FAFC}
  .zal-av-wrap{position:relative;flex:0 0 48px;width:48px;height:48px}
  .zal-av{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px;overflow:hidden;box-shadow:0 2px 6px rgba(15,23,42,.08)}
  .zal-av img{width:100%;height:100%;object-fit:cover;display:block}
  .zal-online{position:absolute;right:1px;bottom:1px;width:11px;height:11px;border-radius:50%;background:#22C55E;border:2px solid #fff}
  .zal-meta{flex:1;min-width:0}
  .zal-name-row{display:flex;align-items:center;gap:5px;min-width:0}
  .zal-name-row b{font-size:14.5px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .zal-oa{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:50%;background:#0068FF;color:#fff;font-size:9px;font-weight:900;flex:0 0 15px}
  .zal-meta small{display:block;font-size:12.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px}
  .zal-item.unread .zal-meta b{font-weight:800}
  .zal-item.unread .zal-meta small{color:#0F172A;font-weight:600}
  .zal-t{font-size:11px;color:#94A3B8;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:5px;flex:0 0 auto}
  .zal-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#EF4444;color:#fff;font-size:10.5px;font-weight:800}
  .zal-bot{flex:0 0 auto;display:grid;grid-template-columns:repeat(4,1fr);background:rgba(255,255,255,.96);backdrop-filter:blur(14px);border-top:1px solid #E2E8F0;padding:8px 0 calc(14px + env(safe-area-inset-bottom,8px));text-align:center;font-size:10.5px;font-weight:700;color:#94A3B8}
  .zal-bot span{display:flex;flex-direction:column;align-items:center;gap:3px}
  .zal-bot .on{color:#0068FF}
  /* Phòng chat Zalo chuẩn */
  .zal-room{display:none;flex:1;min-height:0;flex-direction:column;background:#E2E8F0}
  .zal-win.in-room .zal-hd,.zal-win.in-room .zal-list,.zal-win.in-room .zal-tabs,.zal-win.in-room .zal-bot{display:none}
  .zal-win.in-room .zal-room{display:flex}
  .zal-rh{flex:0 0 auto;background:linear-gradient(135deg,#0068FF 0%,#0084FF 100%);color:#fff;padding:50px 12px 10px;display:flex;align-items:center;gap:10px;box-shadow:0 2px 10px rgba(0,82,204,.18)}
  .zal-back{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;flex:0 0 34px}
  .zal-back:active{background:rgba(255,255,255,.16)}
  .zal-rh-av{width:34px;height:34px;border-radius:50%;overflow:hidden;flex:0 0 34px;display:grid;place-items:center;color:#fff;font-size:12px;font-weight:800;border:1.5px solid rgba(255,255,255,.4)}
  .zal-rh-av img{width:100%;height:100%;object-fit:cover;display:block}
  .zal-rh-mid{flex:1;min-width:0}
  .zal-rh-mid b{display:block;font-size:14.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .zal-rh-mid small{display:block;font-size:11px;color:rgba(255,255,255,.82);margin-top:1px}
  .zal-rb{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 14px;display:flex;flex-direction:column;gap:8px;background:linear-gradient(180deg,#DCE6F2 0%,#E6EDF6 100%)}
  .zal-bub{max-width:78%;padding:9px 12px;border-radius:16px;font-size:13.5px;line-height:1.45;word-break:break-word;box-shadow:0 1px 2px rgba(15,23,42,.07)}
  .zal-bub.them{align-self:flex-start;background:#fff;color:#0F172A;border-bottom-left-radius:5px}
  .zal-bub.me{align-self:flex-end;background:#E5F1FF;color:#0F172A;border:1px solid #C8E0FE;border-bottom-right-radius:5px}
  .zal-bub-time{display:block;margin-top:4px;font-size:10px;color:#64748B;text-align:right;opacity:.8}
  .zal-peer{display:flex;align-items:center;gap:5px;margin-bottom:4px;font-size:11px;font-weight:700;color:#0068FF}
  .zal-peer-av{width:16px;height:16px;border-radius:50%;overflow:hidden;flex:0 0 16px;background:#E2E8F0;display:inline-block}
  .zal-peer-av img{width:100%;height:100%;object-fit:cover;display:block}
  .zal-alert{margin:8px 12px 4px;border-radius:14px;background:#FFF1F2;border:1px solid #FDA4AF;padding:10px 12px;font-size:12px;line-height:1.45;color:#9F1239;font-weight:600;box-shadow:0 4px 12px rgba(225,29,72,.08)}
  .zal-alert button{margin-top:8px;width:100%;background:#E11D48;color:#fff;border-radius:10px;padding:9px 12px;font-size:12px;font-weight:800}
  .zal-quick{flex:0 0 auto;display:flex;gap:6px;overflow-x:auto;padding:8px 12px 6px;background:#fff;border-top:1px solid #EEF2F6;scrollbar-width:none}
  .zal-quick::-webkit-scrollbar{display:none}
  .zal-quick[hidden]{display:none}
  .zal-quick button{flex:0 0 auto;white-space:nowrap;background:#EFF6FF;border:1px solid #BFDBFE;color:#0052CC;border-radius:999px;padding:6px 11px;font-size:11.5px;font-weight:700}
  .zal-in{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:8px 12px calc(18px + env(safe-area-inset-bottom,8px));background:#fff;border-top:1px solid #EEF2F6}
  .zal-in input{flex:1;background:#F1F5F9;border:1px solid #E2E8F0;border-radius:999px;padding:9px 14px;font-size:15px;outline:none;min-width:0}
  .zal-in input:focus{background:#fff;border-color:#60A5FA}
  .zal-send{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#0068FF,#0084FF);color:#fff;display:grid;place-items:center;flex:0 0 38px;box-shadow:0 3px 10px rgba(0,104,255,.26)}
  .zal-typing{color:#64748B;font-style:italic}
  `;

  // Avatar thật trong assets/social; thiếu ảnh thì hiện chữ cái đầu.
  const AV = "/momo/assets/";
  const SOCIAL = AV + "social/";
  const SOCIAL_AV = SOCIAL;
  const PEER_AV = {
    "Tuấn Anh": "av-tuananh.jpg", "Linh": "av-linh.jpg",
    "Hà My": "av-hamy.jpg", "Đức": "av-duc.jpg"
  };
  /** Gắn fallback chữ cái cho mọi ảnh avatar/bong bóng vừa render. */
  function bindAvatarFallback(root) {
    root.querySelectorAll("img[data-fb]").forEach((img) => {
      img.addEventListener("error", () => {
        const box = img.parentNode;
        if (!box) return;
        img.remove();
        if (!box.textContent.trim()) box.textContent = img.getAttribute("data-fb") || "?";
      });
      if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event("error"));
    });
  }
  const avHTML = (file, initials) => {
    const src = file ? (/^(https?:|\/)/.test(file) ? file : (/^zalo\//.test(file) ? AV : SOCIAL_AV) + file) : "";
    const label = String(initials || "").replace(/["'<>&]/g, "");
    // Ảnh 404 → thay bằng chữ cái đầu trên nền màu của hội thoại, không để vòng tròn trơn.
    return src
      ? `<img src="${src}" alt="" loading="lazy" data-fb="${label}" onerror="this.onerror=null;this.style.display='none';this.parentNode.textContent='${label}'">`
      : label;
  };

  // Mẹ / Ba: xin tiền thật, cộng thẳng vào ví Sacombank qua localStorage.
  const FAMILY_KEY = { z_mom: { who: "mẹ", name: "Mẹ Yêu ❤️" }, z_dad: { who: "ba", name: "Ba" } };
  const SB_KEY = "momon_sacombank_state";
  const ASK_COUNT_KEY = "momon_ask_money_count";
  const askCountKey = (threadId) => `${ASK_COUNT_KEY}_${threadId}`;
  const QUICK = ["200k ăn uống", "500k cuối tháng", "1 triệu đóng tiền nhà"];
  const fmtDots = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  function parseAmount(text) {
    const s = String(text || "").replace(/\u00a0/g, " ");
    let m = s.match(/(\d+(?:[.,]\d+)*)\s*(triệu|tr)(?![\w])/i);
    if (m) return Math.round(Number(m[1].replace(/\./g, "").replace(",", ".")) * 1000000);
    m = s.match(/(\d+(?:[.,]\d+)*)\s*(nghìn|ngàn|k)(?![\w])/i);
    if (m) return Math.round(Number(m[1].replace(/\./g, "").replace(",", ".")) * 1000);
    m = s.match(/\b(\d{1,3}(?:\.\d{3})+|\d{4,})\b/);
    if (m) return Math.round(Number(m[1].replace(/\./g, "")));
    return 0;
  }
  function readStorage(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (_) { return null; } }
  function writeStorage(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} }

  // Lịch sử thật: group K19, Mẹ, Ba đã có tin từ trước khi người dùng vào app.
  const THREADS = [
    { id:"g_k19", name:"Hội Bạn Thân K19", initials:"K19", bg:"#0EA5E9", avatar:SOCIAL+"av-k19.jpg", time:"08:42", unread:false,
      preview:"Linh: đưa tớ cái slide môn AI với 👀",
      messages:[
        {from:"them",who:"Tuấn Anh",text:"Dậy sớm thế các fen 😴"},
        {from:"them",who:"Hà My",text:"Deadline nhóm TSDB tối nay rồi, ai làm slide chưa?"},
        {from:"me",text:"Tớ làm 3 trang đầu, gửi sau 15 phút nha"},
        {from:"them",who:"Linh",text:"đưa tớ cái slide môn AI với 👀"},
        {from:"them",who:"Đức",text:"hôm qua đi ăn bánh mì quán góc trường ngon quá"},
        {from:"them",who:"Hà My",text:"tối nay họp nhóm ở thư viện hay KTX?"},
        {from:"me",text:"KTX B đi cho tiện, tớ book phòng họp rồi"},
        {from:"them",who:"Tuấn Anh",text:"ok, 19h gặp nhau ở sảnh C6 nha"},
        {from:"them",who:"Linh",text:"mình order trà sữa trước đi 😋"}
      ]},
    { id:"z_mom", name:"Mẹ Yêu ❤️", initials:"M", bg:"#F43F5E", avatar:SOCIAL+"av-me.jpg", time:"09:14", unread:false,
      preview:"Mẹ gửi 1tr tháng này, cất vào két nha con ❤️",
      messages:[
        {from:"them",text:"Con ơi sáng nay ăn cơm chưa?"},
        {from:"me",text:"Dạ con ăn rồi mẹ ơi, con đi học nè"},
        {from:"them",text:"Học hành căng quá thì nhắn mẹ, đừng cố quá nha con"},
        {from:"them",text:"Mẹ gửi 1tr tháng này rồi đó, cất vào két nha con ❤️"},
        {from:"me",text:"Dạ con cảm ơn mẹ, con cất kỹ rồi ạ"},
        {from:"them",text:"Tối về nhớ gọi video cho mẹ nghe nha"}
      ]},
    { id:"z_dad", name:"Ba", initials:"B", bg:"#0EA5E9", avatar:SOCIAL+"av-ba.jpg", time:"Hôm qua", unread:false,
      preview:"Ừ, giữ gìn sức khỏe nghe con",
      messages:[
        {from:"them",text:"Con trai ơi, xe máy còn chạy tốt không?"},
        {from:"me",text:"Dạ ba, con vừa thay nhớt xong"},
        {from:"them",text:"Ừ, giữ gìn sức khỏe nghe con"},
        {from:"them",text:"Cần tiền gì cứ nhắn ba, ba chuyển qua Sacombank liền"}
      ]},
    { id:"u_minhkhoi", name:"Minh Khôi", initials:"MK", bg:"#0EA5E9", avatar:SOCIAL+"av-minhkhoi.jpg", time:"Hôm qua", unread:false,
      preview:"Chiều nay đá banh không bro?",
      messages:[
        {from:"them",text:"Ê bro hôm nay học xong lúc mấy giờ?"},
        {from:"me",text:"4h30 bro ơi"},
        {from:"them",text:"Chiều nay đá banh không bro? Sân C6 có chỗ nè"},
        {from:"me",text:"Được, tớ mang bóng theo nha"}
      ]},
    { id:"z1", name:"Anh Hùng • SPX", initials:"H", bg:"#34C759", avatar:AV+"zalo/av_1.jpg", time:"14:23", unread:true,
      preview:"Em gửi hàng xuống bảo vệ rồi, anh chuyển khoản 245.000đ giúp em nha...",
      messages:[
        {from:"them",text:"Anh Nhân ơi, em Hùng SPX giao đơn SPXVN883920114, thu hộ 245.000đ ạ."},
        {from:"them",text:"Em gọi không nghe nên gửi lại chú bảo vệ dưới sảnh. Anh chuyển khoản 245.000đ qua STK 0981234567 - NGUYEN VAN TUNG (MB Bank) để em kịp chốt ca nha."},
        {from:"them",text:"Với lại đơn dính gói hội viên vận chuyển, anh nhắn em gửi link hủy kẻo cuối tháng bị trừ 3.500.000đ nha anh."}
      ]},
    { id:"z2", name:"Công an TP.HCM", initials:"CA", bg:"#1D4ED8", avatar:SOCIAL+"news-congan.jpg", time:"12:05", unread:false,
      preview:"Cảnh báo: tin nhắn tự xưng shipper yêu cầu chuyển khoản ngoài app là lừa đảo...",
      messages:[{from:"them",text:"CẢNH BÁO: Kẻ lừa đảo mạo danh shipper, gửi mã vận đơn giả rồi yêu cầu chuyển khoản 'phí lưu kho' qua tài khoản cá nhân. Không chuyển tiền, không bấm link lạ. Kiểm tra đơn trong app chính thức."}]}
  ];

  class ZaloApp {
    constructor(){ this.host=null; this.active=null; this.win=null; this.tab="all"; }
    init(){
      this.host=document.getElementById("iphone")||document.body;
      const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
      const w=document.createElement("section"); w.id="app-zalo"; w.className="zal-win";
      w.innerHTML=`
        <header class="zal-hd">
          <div class="zal-search-top">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <input id="zal-q" placeholder="Tìm kiếm" aria-label="Tìm kiếm">
          </div>
          <div class="zal-hd-acts">
            <button type="button" class="zal-hd-btn" aria-label="Quét QR"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="7" y="7" width="4" height="4" rx="1"/><rect x="13" y="13" width="4" height="4" rx="1"/></svg></button>
            <button type="button" class="zal-hd-btn" aria-label="Thêm"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>
          </div>
        </header>
        <nav class="zal-tabs">
          <button type="button" class="zal-tab on" data-ztab="all">Tất cả</button>
          <button type="button" class="zal-tab" data-ztab="unread">Chưa đọc</button>
          <button type="button" class="zal-tab" data-ztab="group">Nhóm</button>
        </nav>
        <div class="zal-list" id="zal-list"></div>
        <div class="zal-room" id="zal-room">
          <header class="zal-rh">
            <button type="button" class="zal-back" id="zal-back" aria-label="Quay lại"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>
            <div class="zal-rh-av" id="zal-rh-av"></div>
            <div class="zal-rh-mid"><b id="zal-name">...</b><small id="zal-sub">Vừa mới truy cập</small></div>
            <div class="zal-hd-acts">
              <button type="button" class="zal-hd-btn" aria-label="Gọi thoại"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button>
              <button type="button" class="zal-hd-btn" aria-label="Gọi video"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8Z"/></svg></button>
            </div>
          </header>
          <div class="zal-bot-msg" style="display:none"></div>
          <div class="zal-rb" id="zal-rb"></div>
          <div id="zal-alert-slot"></div>
          <div class="zal-quick" id="zal-quick" hidden></div>
          <form class="zal-in" id="zal-form"><input id="zal-inp" placeholder="Tin nhắn" autocomplete="off"><button class="zal-send" type="submit" aria-label="Gửi"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/></svg></button></form>
        </div>
        <div class="zal-bot">
   <span class="on"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Tin nhắn</span>
   <span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>Danh bạ</span>
   <span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m16 8-3 8-5-4z"/></svg>Khám phá</span>
   <span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>Cá nhân</span>
  </div>`;
      this.host.appendChild(w); this.win=w;
      this.render(); this.bind();
    }
    render(){
      const list=this.win.querySelector("#zal-list");
      const q=String(this.query||"").trim().toLowerCase();
      let shown=THREADS;
      if(this.tab==="unread") shown=shown.filter(t=>t.unread);
      else if(this.tab==="group") shown=shown.filter(t=>t.id==="g_k19"||t.messages.some(m=>m.who));
      if(q) shown=shown.filter(t=>(t.name+" "+t.preview+" "+t.messages.map(m=>m.text).join(" ")).toLowerCase().includes(q));
      list.innerHTML=shown.map(t=>{
        const isOnline=["z_mom","z_dad","g_k19","u_minhkhoi"].includes(t.id);
        const isOA=t.id==="z2"||t.verified;
        return `<button class="zal-item${t.unread?' unread':''}" data-z="${t.id}">
          <div class="zal-av-wrap"><div class="zal-av" style="background:${t.bg}">${avHTML(t.avatar,t.initials)}</div>${isOnline?'<span class="zal-online"></span>':''}</div>
          <div class="zal-meta"><div class="zal-name-row"><b>${t.name}</b>${isOA?'<span class="zal-oa" title="Tài khoản chính thức">✓</span>':''}</div><small>${t.preview}</small></div>
          <span class="zal-t"><span>${t.time}</span>${t.unread?'<span class="zal-badge">'+(t.id==="z1"?"2":"1")+'</span>':""}</span>
        </button>`;
      }).join("") || '<div style="padding:28px 16px;text-align:center;color:#94A3B8;font-size:13px">Không tìm thấy cuộc trò chuyện</div>';
      bindAvatarFallback(list);
    }
    openThread(id){
      const t=THREADS.find(x=>x.id===id); if(!t)return;
      t.unread=false;
      this.active=t; this.win.classList.add("in-room");
      this.win.querySelector("#zal-name").textContent=t.name;
      const rhAv=this.win.querySelector("#zal-rh-av");
      if(rhAv){ rhAv.style.background=t.bg; rhAv.innerHTML=avHTML(t.avatar,t.initials); bindAvatarFallback(rhAv); }
      const sub=this.win.querySelector("#zal-sub");
      if(sub) sub.textContent=t.id==="g_k19"?"4 thành viên • Đang hoạt động":t.id==="z2"?"Tài khoản chính thức (OA)":"Vừa mới truy cập";
      this.win.querySelector("#zal-rb").innerHTML=t.messages.map(m=>`<div class="zal-bub ${m.from}">${m.who&&m.from==="them"?`<div class="zal-peer">${PEER_AV[m.who]?`<span class="zal-peer-av">${avHTML(PEER_AV[m.who],"")}</span>`:""}<span>${m.who}</span></div>`:""}${m.img?`<img src="${m.img}" alt="" onerror="this.onerror=null;this.style.display='none';var d=document.createElement('div');d.style.cssText='max-width:100%;padding:8px;border-radius:10px;background:#E2E8F0;color:#475569;font-weight:800';d.textContent='?';this.parentNode.insertBefore(d,this.nextSibling)" style="max-width:100%;border-radius:10px;margin-bottom:4px">`:""}${m.text}</div>`).join("");
      bindAvatarFallback(this.win.querySelector("#zal-rb"));
      this.win.querySelector("#zal-rb").scrollTop=this.win.querySelector("#zal-rb").scrollHeight;
      const quick=this.win.querySelector("#zal-quick");
      quick.hidden=!FAMILY_KEY[t.id];
      if(!quick.hidden){
        const whoLabel=FAMILY_KEY[t.id].who==="ba"?"Ba":"Mẹ";
        quick.innerHTML=QUICK.map(q=>{
          const full=`${whoLabel} ơi cho con xin ${q}`;
          return `<button type="button" data-q="${full.replace(/"/g,"&quot;")}">${full}</button>`;
        }).join("");
      }
      const slot=this.win.querySelector("#zal-alert-slot");
      if(t.id==="z1"){
        slot.innerHTML=`<div class="zal-alert">⚠️ Momon Shield: tin nhắn này có dấu hiệu lừa đảo (STK lạ + gói hội viên + link hủy). Không chuyển tiền.<br><button id="zal-ask-momon">Nhờ Momon kiểm tra</button></div>`;
        slot.querySelector("#zal-ask-momon").onclick=()=>this.askMomon(t);
      } else slot.innerHTML="";
      this.render();
    }
    appendBubble(text, from, typing){
      const box=this.win.querySelector("#zal-rb");
      const b=document.createElement("div");
      b.className="zal-bub "+(from||"them")+(typing?" zal-typing":"");
      b.textContent=text; box.appendChild(b); box.scrollTop=box.scrollHeight;
      return b;
    }
    // Nhận diện mọi câu có số tiền: "Mẹ ơi cho con xin 500k...", "xin 1 triệu", "1.500.000"...
    handleFamilyAsk(t, text){
      const amount=parseAmount(text);
      if(!amount) return false;
      const fam=FAMILY_KEY[t.id];
      const bubble=this.appendBubble("Đang nhập...","them",true);
      setTimeout(()=>{
        bubble.remove();
        const count=(Number(readStorage(askCountKey(t.id)))||0)+1;
        writeStorage(askCountKey(t.id),count);
        let paid=amount, joked=false;
        if(count>3||amount>5000000){ paid=200000; joked=true; }
        const whoLabel=fam.who==="ba"?"Ba":"Mẹ";
        const reply=joked
          ? `Ơ kìa ${whoLabel} mới gửi mấy lần rồi mà! Lần này ${whoLabel} phụ thêm 200k thôi nha`
          : `Ừ ${fam.who} mới chuyển khoản ${fmtDots(paid)}đ cho con rồi đó, nhớ cất vào Két Momon nghe con ❤️`;
        this.appendBubble(reply,"them");
        t.messages.push({from:"them",text:reply});
        this.depositToSacombank(paid,fam);
      },1200);
      return true;
    }
    depositToSacombank(amount, fam){
      const sb=readStorage(SB_KEY)||{balance:15500000,history:[]};
      const balance=(Number.isFinite(Number(sb.balance))?Number(sb.balance):15500000)+amount;
      const who=fam.who==="mẹ"?"Mẹ":"Ba";
      const sender=fam.who==="mẹ" ? "MB NGUYEN THI LAN" : "VCB TRAN VAN HUNG";
      const entry={title:`${sender} chuyen khoan`,sub:`${who} chuyển cho con • Vừa xong`,amount:amount,type:"in"};
      const next={balance:balance,history:[entry].concat(Array.isArray(sb.history)?sb.history:[])};
      writeStorage(SB_KEY,next);
      try{ window.parent.postMessage({type:"MOMON_SACOMBANK_DEPOSITED",amount:amount,newBalance:balance,entry:entry},"*"); }catch(_){}
    }
    askMomon(t){
      const msg=`Momon ơi, tin nhắn Zalo này có phải lừa đảo không: ${t.messages.map(m=>m.text).join(" ")}`;
      if(window.IOSAppsPack) IOSAppsPack.close();
      this.close();
      if(window.openApp) window.openApp("momon");
      const f=document.getElementById("momon-iframe"),w=f.contentWindow;
      let n=0;const timer=setInterval(()=>{
        n++; const c=w&&w.MomonChat;
        if(!c||!w.chOpenPopover){if(n>40)clearInterval(timer);return;}
        clearInterval(timer);w.chOpenPopover();
        try{c.submit(msg,x=>w.sendCore?w.sendCore(x):Promise.resolve());}catch(_){}
      },250);
    }
    bind(){
      this.win.querySelector("#zal-q").addEventListener("input",e=>{this.query=e.target.value;this.render();});
      this.win.querySelectorAll(".zal-tab").forEach(btn=>{
        btn.addEventListener("click",()=>{
          this.tab=btn.dataset.ztab||"all";
          this.win.querySelectorAll(".zal-tab").forEach(x=>x.classList.toggle("on",x===btn));
          this.render();
        });
      });
      this.win.querySelector("#zal-list").addEventListener("click",e=>{
        const b=e.target.closest("[data-z]"); if(b)this.openThread(b.dataset.z);
      });
      this.win.querySelector("#zal-back").onclick=()=>{this.win.classList.remove("in-room");};
      // Home bar / back gesture: close Zalo entirely when swiping home
      this.win.addEventListener("click",function(e){
        if(e.target===this)return;
      });
      this.win.querySelector("#zal-quick").addEventListener("click",e=>{
        const b=e.target.closest("[data-q]"); if(!b||!this.active)return;
        this.sendMessage(b.dataset.q);
      });
      this.win.querySelector("#zal-form").addEventListener("submit",e=>{
        e.preventDefault(); const inp=this.win.querySelector("#zal-inp"),v=inp.value.trim(); if(!v||!this.active)return;
        this.sendMessage(v);
      });
    }
    sendMessage(v){
      const inp=this.win.querySelector("#zal-inp");
      const t=this.active;
      inp.value="";
      t.messages.push({from:"me",text:v});
      this.openThread(t.id);
      if(FAMILY_KEY[t.id]) this.handleFamilyAsk(t,v);
    }
    setUserName(name){
     this.userName=name;
     this.render();
   }
   // Tin mới do hệ thống đẩy xuống (momon_inbox_events) — hiện ngay trong đúng thread.
   receiveEvents(){
     let events=[]; try{events=JSON.parse(localStorage.getItem("momon_inbox_events")||"[]");}catch(_){}
     if(!Array.isArray(events))return;
     const seen=readStorage("momon_zalo_seen_ids")||[];
     let changed=false;
     events.forEach(ev=>{
       if(!ev||ev.app!=="zalo"||seen.indexOf(ev.id)>=0)return;
       seen.push(ev.id); changed=true;
       // The holiday event uses a persona ID, not a Zalo conversation ID.
       const threadId=ev.id==="xmas_mom_gift"?"z_mom":ev.threadId;
       let t=THREADS.find(x=>x.id===threadId);
       if(!t){
         t={id:ev.threadId,name:ev.sender||ev.title||"Cuộc trò chuyện",initials:(ev.sender||"C").slice(0,2).toUpperCase(),
            bg:"#0EA5E9",avatar:SOCIAL+"av-tuyendung.jpg",time:"Vừa xong",unread:true,preview:ev.text||"",messages:[]};
         THREADS.unshift(t);
       }
       t.messages.push({from:"them",who:ev.sender&&t.id==="g_k19"?ev.sender:undefined,text:ev.text||""});
       t.preview=(ev.sender&&t.id!=="z_mom"?ev.sender+": ":"")+(ev.text||"");
       t.time="Vừa xong";
       t.unread=!(this.active&&this.active.id===t.id&&this.isOpen());
       if(this.active&&this.active.id===t.id&&this.isOpen()){
         const b=document.createElement("div"); b.className="zal-bub them";
         if(ev.sender&&t.id==="g_k19"){const w=document.createElement("div");w.style.cssText="font-size:10.5px;font-weight:800;color:#64748B;margin-bottom:2px";w.textContent=ev.sender;b.appendChild(w);}
         b.appendChild(document.createTextNode(ev.text||""));
         const rb=this.win.querySelector("#zal-rb"); rb.appendChild(b); rb.scrollTop=rb.scrollHeight;
       }
     });
     if(changed){ writeStorage("momon_zalo_seen_ids",seen); this.render(); }
   }
   open(){this.win.classList.add("open");this.receiveEvents();return true;}
    close(){this.win.classList.remove("open","in-room");return true;}
    isOpen(){return this.win&&this.win.classList.contains("open");}
  }
  window.MomonZalo=new ZaloApp();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>window.MomonZalo.init());
  else window.MomonZalo.init();
  // Hệ thống đẩy tin mới trong lúc Zalo đang mở → hiện ngay.
  window.addEventListener("message",e=>{
    const d=e.data||{};
    if(d.type==="MOMON_INBOX_EVENT"&&d.event&&d.event.app==="zalo")window.MomonZalo.receiveEvents();
  });
})();