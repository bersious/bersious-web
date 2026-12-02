/** Momon Facebook feed clone — real-looking posts, scam story tied to Momon. */
(function () {
  "use strict";
  if (window.MomonFacebook) return;
  const SOCIAL = "/momo/assets/social/";
  const CSS = `
  .fb-win{position:absolute;inset:0;z-index:44;background:#C9CCD1;display:flex;flex-direction:column;border-radius:42px;overflow:hidden;transform:scale(.86) translateY(24px);opacity:0;pointer-events:none;transition:transform .34s cubic-bezier(.22,1,.36,1),opacity .24s,border-radius .34s;color:#050505;font-family:-apple-system,BlinkMacSystemFont,"Be Vietnam Pro",system-ui,sans-serif}
  .fb-win.open{transform:none;opacity:1;pointer-events:auto;border-radius:0}
  .fb-win button{border:0;background:none;color:inherit;font-family:inherit;cursor:pointer}
  .fb-hd{flex:0 0 auto;padding:50px 14px 8px;background:#fff;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid #E4E6EB;box-sizing:border-box}
  .fb-hd-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .fb-hd b{font-size:25px;font-weight:800;color:#1877F2;letter-spacing:-1.2px;line-height:1}
  .fb-hd-acts{display:flex;align-items:center;gap:8px}
  .fb-hd-btn{width:34px;height:34px;border-radius:50%;background:#E4E6EB;color:#050505;display:flex;align-items:center;justify-content:center;position:relative;flex:0 0 34px}
  .fb-hd-btn svg{width:18px;height:18px}
  .fb-hd-btn .fb-msgr-dot{position:absolute;top:-2px;right:-2px;min-width:15px;height:15px;line-height:15px;border-radius:99px;background:#E41E3F;color:#fff;font-size:9px;font-weight:800;text-align:center;border:1.5px solid #fff;padding:0 3px}
  .fb-search{display:none;align-items:center;gap:6px;background:#F0F2F5;border-radius:999px;padding:7px 12px;color:#65676B;font-size:12.5px}
  .fb-search.show{display:flex}
  .fb-search svg{width:15px;height:15px;flex:0 0 15px}
  .fb-search input{flex:1;min-width:0;border:0;background:none;outline:none;font-size:12.5px;color:#050505;font-family:inherit}
  .fb-scroll{flex:1;min-height:0;overflow-y:auto;padding:0 0 24px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .fb-scroll::-webkit-scrollbar{display:none}
  .fb-composer{display:flex;align-items:center;gap:10px;background:#fff;margin:0 0 6px;padding:10px 14px 12px}
  .fb-composer .fb-ph{height:36px;border-radius:999px;border:1px solid #CED0D4;background:#fff;color:#65676B;font-size:13px;display:flex;align-items:center;padding:0 14px;flex:1}
  .fb-story{display:flex;gap:7px;padding:10px 12px;overflow-x:auto;background:#fff;margin-bottom:6px;scrollbar-width:none}
  .fb-story::-webkit-scrollbar{display:none}
  .fb-story-card{flex:0 0 88px;height:146px;border-radius:12px;position:relative;overflow:hidden;background:#1C1E21;text-align:left;box-shadow:0 1px 3px rgba(0,0,0,.12)}
  .fb-story-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
  .fb-story-grad{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.2) 0%,transparent 42%,rgba(0,0,0,.68) 100%)}
  .fb-story-av{position:absolute;top:8px;left:8px;width:32px;height:32px;border-radius:50%;border:2.5px solid #1877F2;background:#1877F2;color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;overflow:hidden;z-index:2}
  .fb-story-av img{width:100%;height:100%;object-fit:cover;display:block}
  .fb-story-name{position:absolute;left:7px;right:7px;bottom:7px;z-index:2;color:#fff;font-size:11px;font-weight:700;line-height:1.2;text-shadow:0 1px 2px rgba(0,0,0,.6);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .fb-story-create{background:#fff;border:1px solid #E4E6EB}
  .fb-story-create .fb-story-top{position:absolute;top:0;left:0;right:0;height:96px;overflow:hidden;background:#E4E6EB}
  .fb-story-create .fb-story-plus{position:absolute;top:81px;left:50%;transform:translateX(-50%);width:30px;height:30px;border-radius:50%;background:#1877F2;color:#fff;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:700;line-height:1;z-index:3}
  .fb-story-create .fb-story-name{color:#050505;text-shadow:none;text-align:center;bottom:8px;font-weight:700}
  .fb-post{background:#fff;margin-bottom:6px;padding:12px 0 6px;min-width:0;box-sizing:border-box;overflow-wrap:break-word}
  .fb-post-hd{padding:0 14px}
  .fb-post .fb-auth{min-width:0}
  .fb-post .fb-auth>div:last-child{min-width:0;flex:1}
  .fb-post .fb-auth b{display:flex;align-items:center;gap:4px;white-space:normal;overflow-wrap:break-word;font-size:13.5px;font-weight:700;color:#050505}
  .fb-post .fb-auth small{display:block;white-space:normal;font-size:11.5px;color:#65676B;margin-top:1px}
  .fb-auth{display:flex;gap:9px;align-items:center}
  .fb-av{width:40px;height:40px;border-radius:50%;background:#1D4ED8;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex:0 0 40px;overflow:hidden}
  .fb-av.fake{background:#64748B}
  .fb-av img{width:100%;height:100%;object-fit:cover;display:block}
  .fb-tick{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;background:#1877F2;color:#fff;flex:0 0 14px}
  .fb-tick svg{width:9px;height:9px}
  .fb-post p{font-size:13.5px;line-height:1.45;margin:9px 14px 10px;color:#050505}
  .fb-media{width:100%;max-height:245px;object-fit:cover;background:#E4E6EB;display:block}
  .fb-warn{background:#FFF1F2;border:1px solid #FECDD3;border-radius:10px;padding:9px 11px;font-size:12px;color:#9F1239;font-weight:600;margin:8px 14px 0}
  .fb-fake{background:#FEF3C7;border:1px solid #FCD34D;border-radius:10px;padding:9px 11px;font-size:12px;color:#92400E;font-weight:600;margin:8px 14px 0}
  .fb-stats{display:flex;align-items:center;justify-content:space-between;padding:8px 14px 6px;font-size:11.5px;color:#65676B}
  .fb-stats-l{display:flex;align-items:center;gap:5px}
  .fb-react-dot{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;background:#1877F2;color:#fff;font-size:9px}
  .fb-actions{display:grid;grid-template-columns:repeat(3,1fr);margin:0 14px;padding:4px 0;border-top:1px solid #E4E6EB;color:#65676B;font-size:12px;font-weight:600}
  .fb-act-btn{display:flex;align-items:center;justify-content:center;gap:5px;padding:7px 4px;border-radius:6px;color:#65676B;font-weight:600;font-size:12px}
  .fb-act-btn:active{background:#F0F2F5}
  .fb-act-btn.liked{color:#1877F2;font-weight:700}
  .fb-act-btn svg{width:16px;height:16px}
  .fb-win .fb-ask-row{display:flex;align-items:center;gap:8px;padding:6px 14px 6px}
  .fb-win .fb-ask{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;background:#E7F3FF;color:#1877F2;border:none;border-radius:8px;padding:8px 10px;font-size:12px;font-weight:700}
  .fb-win .fb-ask:active{background:#DBEAFE}
  .fb-ad{display:flex;align-items:center;justify-content:space-between;font-size:10.5px;font-weight:700;color:#65676B;padding:0 14px 6px}
  .fb-ad span:last-child{color:#65676B;letter-spacing:.08em}
  .fb-bot{flex:0 0 auto;display:grid;grid-template-columns:repeat(5,1fr);background:#fff;border-top:1px solid #E4E6EB;padding:6px 0 24px;text-align:center;font-size:10px;font-weight:600;color:#65676B}
  .fb-bot span{display:flex;flex-direction:column;align-items:center;gap:2px;position:relative;cursor:pointer;padding-top:3px}
  .fb-bot svg{width:22px;height:22px}
  .fb-bot .on{color:#1877F2;font-weight:700}
  .fb-bot .on::before{content:"";position:absolute;top:-6px;left:16%;right:16%;height:2.5px;border-radius:99px;background:#1877F2}
  .fb-bot .fb-notif-dot{position:absolute;top:0;left:calc(50% + 5px);min-width:15px;height:15px;line-height:15px;border-radius:8px;background:#E41E3F;color:#fff;font-size:9px;font-weight:800;text-align:center;border:1.5px solid #fff;padding:0 3px}`;

  function readMomonUserName(){
    try{
      const direct=localStorage.getItem("momon_user_name");
      if(direct&&direct.trim())return direct.trim();
      const st=JSON.parse(localStorage.getItem("momon_app_state")||"null");
      if(st&&st.user&&st.user.name&&String(st.user.name).trim())return String(st.user.name).trim();
    }catch(_){}
    return "Thiện Nhân";
  }
  function calcInitials(name){
    const parts=String(name||"").trim().split(/\s+/).filter(Boolean);
    if(!parts.length)return "TN";
    return (parts[0][0]+(parts.length>1?parts[parts.length-1][0]:"")).toUpperCase();
  }
  const INIT_NAME=readMomonUserName();
  // Thứ tự: bài bạn bè → bài báo → quảng cáo → bài trang (lặp lại).
  const POSTS=[
   {id:"f1",kind:"friend",isSelf:true,name:INIT_NAME,time:"14 phút trước",avatar:"",initials:calcInitials(INIT_NAME),img:"post-cafe.jpg",
    text:"Vừa được Momon nhắc: đúng là đơn Shopee đang giao thật, shipper chỉ cần COD khi nhận hàng. Không cần chuyển khoản trước. Giữ tiền trong két yên tâm hơn.",likes:"36"},
   {id:"n1",kind:"news",source:"Công an TP. Hồ Chí Minh · 2026",name:"Báo Lao Động",avatar:"av-laodong.jpg",initials:"LĐ",img:"news-laodong.jpg",time:"1 giờ trước",
    text:"Người dân suýt mất tiền vì kẻ giả shipper biết rõ đơn hàng. Công an khuyến cáo chỉ kiểm tra đơn trong app chính thức, không bấm link lạ, không cung cấp OTP.",likes:"12.4K",
    url:"https://laodong.vn/phap-luat/nguoi-dan-suyt-mat-tien-vi-ke-gia-shipper-biet-ro-don-hang-1753377.ldo"},
   {id:"a1",kind:"ad",name:"Shopee",time:"Quảng cáo · Gợi ý cho bạn",avatar:"av-shopee.jpg",initials:"SP",img:"post-sale.jpg",
    text:"Tai nghe giảm 65% — chốt đơn trong app, thanh toán khi nhận hàng. Đơn lạ yêu cầu chuyển khoản phí hủy là lừa đảo.",likes:"2.1K"},
   {id:"p1",kind:"page",name:"Công an TP. Hồ Chí Minh",tick:true,time:"2 giờ trước",avatar:"av-uit.jpg",initials:"CA",img:"news-congan.jpg",
    text:"CẢNH BÁO: Tin nhắn tự xưng shipper giao hàng thất bại, yêu cầu chuyển khoản 'phí lưu kho' qua tài khoản cá nhân hoặc gửi link hủy hội viên là lừa đảo. Không bấm link lạ, không cung cấp OTP.",
    note:"warn",likes:"12.4K"},
   {id:"f2",kind:"friend",name:"Hà My",time:"3 giờ trước",avatar:"av-hamy.jpg",initials:"HM",img:"post-buffet.jpg",
    text:"Mọi người ơi, mình vừa bị lừa 3 triệu vì tin nhắn shipper giả. Nó gửi ảnh đơn hàng y chang Shopee luôn. May có Momon cảnh báo kịp, mọi người cẩn thận nha!",likes:"128"},
   {id:"n2",kind:"news",source:"CafeBiz · 2026",name:"CafeBiz",avatar:"av-cafebiz.jpg",initials:"CB",img:"news-cafebiz.jpg",time:"4 giờ trước",
    text:"66% Gen Z Việt chủ động tiết kiệm và đầu tư sớm. Mua có tính toán, kiểm tra kỹ đơn trước khi trả tiền — đúng tinh thần giữ két Momon.",likes:"4.8K",
    url:"https://cafebiz.vn/66-gen-z-viet-nam-chu-dong-tiet-kiem-va-dau-tu-som-176250906134602147.chn"},
   {id:"a2",kind:"ad",name:"UIT Coffee",time:"Quảng cáo · Gợi ý cho bạn",avatar:"av-uit.jpg",initials:"UT",img:"post-trasua.jpg",
    text:"Trà sữa sau giờ học — mua tại quán, không bấm link lạ. Xem kỹ mã đơn trước khi chuyển khoản.",likes:"912"},
   {id:"p2",kind:"page",name:"Bộ Tài chính",time:"1 giờ trước",avatar:"av-tuyendung.jpg",initials:"BT",img:"post-bida.jpg",fake:true,
    text:"🎁 HỖ TRỢ THU HỒI TIỀN LỪA ĐẢO! Chỉ cần chuyển 245.000đ phí xác nhận để nhận lại 15.000.000đ. Liên hệ ngay để được hỗ trợ gấp trong hôm nay!",likes:"847"},
   {id:"f3",kind:"friend",name:"Minh Khôi",time:"6 giờ trước",avatar:"av-minhkhoi.jpg",initials:"MK",img:"post-uit.jpg",
    text:"Chiều nay đá banh không bro? Sân C6 có chỗ nè. Nhớ mang theo nước, đừng quên khóa két trước khi ra sân 😄",likes:"54"},
   {id:"n3",kind:"news",source:"CafeF · 2026",name:"CafeF",avatar:"news-cafef.jpg",initials:"CF",img:"news-cafef.jpg",time:"Hôm nay",
    text:"Quy tắc 50/30/20 cho thu nhập: 50% thiết yếu, 30% mong muốn, 20% tiết kiệm. Soi dòng tiền cũ trước khi đặt kế hoạch mới.",likes:"3.2K",
    url:"https://cafef.vn/thu-nhap-15-trieu-thang-that-chat-chi-tieu-ma-cuoi-thang-van-can-tui-hay-thu-ap-dung-quy-tac-50-30-20-188250912112724088.chn"},
   {id:"a3",kind:"ad",name:"Sneaker Store",time:"Quảng cáo · Gợi ý cho bạn",avatar:"av-colan.jpg",initials:"SS",img:"post-sneaker.jpg",
    text:"Sneaker bản mới — COD khi nhận, không chuyển khoản phí trước. Shop chính thức chỉ bán trong app.",likes:"1.4K"},
   {id:"p3",kind:"page",name:"Cục An toàn thông tin",tick:true,time:"5 giờ trước",avatar:"av-genk.jpg",initials:"AT",img:"news-genk.jpg",
    text:"Hàng loạt người dân nhận tin nhắn giả mạo ngân hàng: 'Tài khoản của bạn bị khóa, nhấn link xác thực'. Tuyệt đối không bấm link trong tin nhắn. Ngân hàng không bao giờ yêu cầu OTP qua SMS.",
    note:"warn",likes:"8.2K"}
  ];
  const STORIES=[
    {name:"Tạo tin",img:"",initials:"+",create:true},
    {name:INIT_NAME,img:"",initials:calcInitials(INIT_NAME),isSelf:true},
    {name:"Tuấn Anh",img:"av-tuananh.jpg",initials:"TA",bg:"post-sale.jpg"},
    {name:"Linh",img:"av-linh.jpg",initials:"L",bg:"post-uit.jpg"},
    {name:"Hà My",img:"av-hamy.jpg",initials:"HM",bg:"post-buffet.jpg"},
    {name:"Minh Khôi",img:"av-minhkhoi.jpg",initials:"MK",bg:"post-sneaker.jpg"},
    {name:"Công an",img:"av-uit.jpg",initials:"CA",bg:"news-congan.jpg"}
  ];
  const ico=(d)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const TABS=[
    {t:"Trang chủ",on:true,d:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'},
    {t:"Bạn bè",d:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>'},
    {t:"Video",d:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/>'},
    {t:"Marketplace",d:'<path d="M3 9h18l-1.5 11h-15z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>'},
    {t:"Menu",d:'<circle cx="12" cy="12" r="10"/><path d="M4 9h16M4 15h16"/>'}
  ];
  const esc=(s)=>String(s).replace(/'/g,"");
  const avatar=(file,initials,cls)=>{
    const src=file?SOCIAL+file:"";
    return `<div class="fb-av ${cls||''}">${src
      ?'<img src="'+src+'" alt="" loading="lazy" onerror="this.style.display=\'none\';this.parentNode.textContent=\''+esc(initials)+'\'">'
      :esc(initials)}</div>`;
  };
  const imgTag=(p)=>{
    let src=p.img||"";
    if(src && !/^https?:|^\//.test(src)) src=SOCIAL+src;
    // Ảnh hỏng → khối chữ cái thay thế, không để trắng.
    return src?`<img class="fb-media" src="${src}" alt="" loading="lazy" onerror="this.onerror=null;this.style.display='none';var d=document.createElement('div');d.className='fb-media';d.style.cssText='display:flex;align-items:center;justify-content:center;background:#E4E6EB;color:#65676B;font-weight:900;font-size:22px';d.textContent=${JSON.stringify(esc((p.name||'?').trim()[0]||'?'))};this.parentNode.insertBefore(d,this.nextSibling)">`:"";
  };
  class FBApp{
   constructor(){this.host=null;this.win=null;this.tab="Trang chủ";this.query="";}
   init(){
    this.host=document.getElementById("iphone")||document.body;
    const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    this.liked=new Set();
    const w=document.createElement("section");w.id="app-facebook";w.className="fb-win";
    w.innerHTML=`<header class="fb-hd">
        <div class="fb-hd-top">
          <b>facebook</b>
          <div class="fb-hd-acts">
            <button type="button" class="fb-hd-btn" aria-label="Tạo bài viết">${ico('<path d="M12 5v14M5 12h14"/>')}</button>
            <button type="button" class="fb-hd-btn" id="fb-search-tog" aria-label="Tìm kiếm">${ico('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}</button>
            <button type="button" class="fb-hd-btn" title="Messenger" aria-label="Messenger">${ico('<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>')}<i class="fb-msgr-dot">2</i></button>
          </div>
        </div>
        <label class="fb-search" id="fb-search-bar">${ico('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}<input id="fb-q" placeholder="Tìm kiếm trên Facebook" aria-label="Tìm kiếm Facebook"></label>
      </header>
      <div class="fb-scroll">
        <div class="fb-composer" id="fb-composer">${avatar("",calcInitials(readMomonUserName()))}<div class="fb-ph">Bạn đang nghĩ gì?</div></div>
        <div class="fb-story" id="fb-story">${STORIES.map((s,i)=>{
          const bgImg=s.img?`<img class="fb-story-bg" src="${SOCIAL+s.img}" alt="" loading="lazy" onerror="this.style.display='none'">`:"";
          if(s.create)return `<button type="button" class="fb-story-card fb-story-create"><div class="fb-story-top" style="background:linear-gradient(135deg,#E2E8F0,#F8FAFC);display:flex;align-items:center;justify-content:center;color:#475569;font-size:26px;font-weight:800">${esc(calcInitials(readMomonUserName()))}</div><span class="fb-story-plus">+</span><span class="fb-story-name">Tạo tin</span></button>`;
          const cardBg=s.isSelf?"":(s.bg||POSTS[i%POSTS.length]?.img||s.img);
          return `<button type="button" class="fb-story-card">${cardBg?`<img class="fb-story-bg" src="${SOCIAL+cardBg}" alt="" loading="lazy" onerror="this.style.display='none'">`:""}<span class="fb-story-grad"></span><span class="fb-story-av">${bgImg?`<img src="${SOCIAL+s.img}" alt="" loading="lazy" onerror="this.style.display='none'">`:esc(s.initials)}</span><span class="fb-story-name">${esc(s.name)}</span></button>`;
        }).join("")}</div>
        <div id="fb-posts"></div></div>
      <nav class="fb-bot">${TABS.map(t=>`<span class="${t.on?'on':''}" data-tab="${t.t}">${ico(t.d)}${t.t}${t.t==="Menu"?'<i class="fb-notif-dot">3</i>':''}</span>`).join("")}</nav>`;
    this.host.appendChild(w);this.win=w;
    this.win.querySelector("#fb-search-tog").addEventListener("click",()=>{
      const bar=this.win.querySelector("#fb-search-bar");
      bar.classList.toggle("show");
      if(bar.classList.contains("show"))this.win.querySelector("#fb-q").focus();
      else{this.query="";this.win.querySelector("#fb-q").value="";this.render();}
    });
    this.win.querySelector("#fb-q").addEventListener("input",e=>{this.query=e.target.value.trim().toLowerCase();this.render();});
    this.win.querySelectorAll("[data-tab]").forEach(el=>el.onclick=()=>{
      this.tab=el.dataset.tab;this.win.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("on",x===el));
      this.render();
      const sc=this.win.querySelector(".fb-scroll");if(sc)sc.scrollTop=0;
    });
    this.render();
   }
   render(){
    const tabMap={"Trang chủ":null,"Bạn bè":"friend","Video":"page","Marketplace":"ad"};
    const kindFilter=tabMap[this.tab]||null;
    const composer=this.win.querySelector(".fb-composer");
    const stories=this.win.querySelector(".fb-story");
    if(composer)composer.style.display=this.tab==="Trang chủ"?"flex":"none";
    if(stories)stories.style.display=this.tab==="Trang chủ"?"flex":"none";
    if(this.tab==="Menu"){
      this.win.querySelector("#fb-posts").innerHTML=`<div class="fb-post"><b>Trung tâm An toàn Facebook</b><p>Mọi bài viết có dấu hiệu giả mạo ngân hàng, cơ quan nhà nước hoặc yêu cầu chuyển phí trước đều có thể gửi sang Momon AI phân tích.</p></div>`;
      return;
    }
    const list=POSTS.filter(p=>{
      if(kindFilter && p.kind!==kindFilter)return false;
      return !this.query||(p.name+p.text+(p.source||"")).toLowerCase().includes(this.query);
    });
    this.win.querySelector("#fb-posts").innerHTML=list.map(p=>{
      const kind=p.kind==="ad"?'<div class="fb-ad"><span>Được tài trợ</span><span>•••</span></div>':"";
      const source=p.source?`<div class="fb-ad"><span>${p.source}</span><span>Bài báo</span></div>`:"";
      const tickSvg='<span class="fb-tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>';
      const isLiked=this.liked&&this.liked.has(p.id);
      return `<article class="fb-post" data-p="${p.id}">${kind}${source}
       <div class="fb-post-hd"><div class="fb-auth">${avatar(p.avatar,p.initials,p.fake?'fake':'')}
        <div><b>${p.name} ${p.tick?tickSvg:''}</b><small>${p.time} · 🌐</small></div></div></div>
       <p>${p.text}</p>${imgTag(p)}
       ${p.note==='warn'?'<div class="fb-warn">✅ Trang chính thức đã xác thực — nguồn: '+(p.source||p.name)+'</div>':''}
       ${p.fake?'<div class="fb-fake">⚠️ Dấu hiệu giả mạo: hứa hoàn tiền quá dễ, yêu cầu chuyển phí trước, tài khoản không xác thực.</div>':''}
       <div class="fb-stats"><span class="fb-stats-l"><span class="fb-react-dot">👍</span> ${p.likes}${isLiked?' + bạn':''}</span><span>${p.url?`<a href="${p.url}" target="_blank" rel="noopener noreferrer" style="color:#1877F2;font-weight:700;text-decoration:none">Đọc bài gốc ↗</a>`:'24 bình luận'}</span></div>
       <div class="fb-actions">
         <button type="button" class="fb-act-btn ${isLiked?'liked':''}" data-like="${p.id}">${ico('<path d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>')}<span>${isLiked?'Đã thích':'Thích'}</span></button>
         <button type="button" class="fb-act-btn">${ico('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>')}<span>Bình luận</span></button>
         <button type="button" class="fb-act-btn">${ico('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>')}<span>Chia sẻ</span></button>
       </div>
       <div class="fb-ask-row"><button type="button" class="fb-ask" data-ask="${p.id}">🛡️ Nhờ Momon kiểm tra độ tin cậy</button></div></article>`;
    }).join("");
    this.win.querySelectorAll("[data-ask]").forEach(b=>b.onclick=()=>this.ask(b.dataset.ask));
    this.win.querySelectorAll("[data-like]").forEach(b=>b.onclick=()=>{
      const id=b.dataset.like;
      if(this.liked.has(id))this.liked.delete(id);else this.liked.add(id);
      this.render();
    });
   }
   ask(id){
    const p=POSTS.find(x=>x.id===id);if(!p)return;
    const msg=`Momon ơi, bài Facebook này có đáng tin không: "${p.text}" (trang ${p.name}${p.tick?' có tick xanh':' không tick'})`;
    if(window.IOSAppsPack)IOSAppsPack.close();
    if(window.MomonZalo)MomonZalo.close();
    this.close();
    if(window.openApp)openApp("momon");
    const f=document.getElementById("momon-iframe"),w=f.contentWindow;
    let n=0;const t=setInterval(()=>{n++;const c=w&&w.MomonChat;if(!c||!w.chOpenPopover){if(n>40)clearInterval(t);return;}
      clearInterval(t);w.chOpenPopover();try{c.submit(msg,x=>w.sendCore?w.sendCore(x):Promise.resolve());}catch(_){}}
      ,250);
   }
   setUserName(name){
     const clean=String(name||"").trim()||"Thiện Nhân";
     this.userName=clean;
     const ini=calcInitials(clean);
     const me=POSTS.find(x=>x.id==="f1");
     if(me){me.name=clean;me.initials=ini;me.avatar="";}
     const s=STORIES.find(x=>x.isSelf);if(s){s.name=clean;s.initials=ini;s.img="";}
     if(this.win){
       const compAv=this.win.querySelector("#fb-composer .fb-av");
       if(compAv)compAv.textContent=ini;
       const createTop=this.win.querySelector(".fb-story-create .fb-story-top");
       if(createTop)createTop.textContent=ini;
       const selfStName=this.win.querySelectorAll("#fb-story .fb-story-card:not(.fb-story-create)")[0];
       if(selfStName){
         const av=selfStName.querySelector(".fb-story-av");if(av)av.textContent=ini;
         const nm=selfStName.querySelector(".fb-story-name");if(nm)nm.textContent=clean;
       }
     }
     this.render();
   }
   open(){
     this.setUserName(readMomonUserName());
     this.win.classList.add("open");
     const hs=document.getElementById("homescreen")||document.querySelector(".homescreen");
     const wp=document.getElementById("wallpaper")||document.querySelector(".wallpaper");
     const sb=document.getElementById("ios-statusbar")||document.querySelector(".ios-statusbar");
     const hb=document.getElementById("home-bar-zone")||document.querySelector(".home-bar-zone");
     if(hs)hs.classList.add("hidden-behind");
     if(wp)wp.classList.add("app-active");
     if(sb)sb.classList.add("dark");
     if(hb)hb.classList.add("dark");
     return true;
   }
   close(){
     this.win.classList.remove("open");
     const hs=document.getElementById("homescreen")||document.querySelector(".homescreen");
     const wp=document.getElementById("wallpaper")||document.querySelector(".wallpaper");
     const sb=document.getElementById("ios-statusbar")||document.querySelector(".ios-statusbar");
     const hb=document.getElementById("home-bar-zone")||document.querySelector(".home-bar-zone");
     if(hs)hs.classList.remove("hidden-behind");
     if(wp)wp.classList.remove("app-active");
     if(sb)sb.classList.remove("dark");
     if(hb)hb.classList.remove("dark");
     return true;
   }
   isOpen(){return this.win&&this.win.classList.contains("open");}
  }
  window.MomonFacebook=new FBApp();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>MomonFacebook.init());
  else MomonFacebook.init();
})();
