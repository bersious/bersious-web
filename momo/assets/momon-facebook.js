/** Momon Facebook feed clone — real-looking posts, scam story tied to Momon. */
(function () {
  "use strict";
  if (window.MomonFacebook) return;
  const SOCIAL = "/momo/assets/social/";
  const CSS = `
  .fb-win{position:absolute;inset:0;z-index:44;background:#F0F2F5;display:flex;flex-direction:column;border-radius:42px;overflow:hidden;transform:scale(.86) translateY(24px);opacity:0;pointer-events:none;transition:transform .34s cubic-bezier(.22,1,.36,1),opacity .24s;color:#050505;font-family:-apple-system,BlinkMacSystemFont,"Be Vietnam Pro",system-ui,sans-serif}
  .fb-win.open{transform:none;opacity:1;pointer-events:auto}
  .fb-win button{border:0;background:none;color:inherit;font-family:inherit;cursor:pointer}
  .fb-hd{flex:0 0 auto;height:72px;padding:28px 12px 6px;background:#fff;display:flex;align-items:center;gap:8px;border-bottom:1px solid #DDD;box-sizing:border-box}
  .fb-hd b{font-size:24px;color:#1877F2;letter-spacing:-1.4px;line-height:1}
  .fb-hd .fb-search{flex:1;min-width:0;display:flex;align-items:center;gap:5px;background:#F0F2F5;border-radius:999px;padding:7px 10px;color:#65676B;font-size:12px}
  .fb-hd .fb-search input{flex:1;min-width:0;border:0;background:none;outline:none;font-size:12px;color:#050505;font-family:inherit}
  .fb-win .fb-hd .fb-msgr{width:30px;height:30px;border-radius:50%;background:#1877F2;color:#fff;font-size:14px;font-weight:900;display:flex;align-items:center;justify-content:center;flex:0 0 30px;border:none}
  .fb-scroll{flex:1;min-height:0;overflow-y:auto;padding:10px 0 24px}
  .fb-composer{display:flex;align-items:center;gap:9px;background:#fff;margin:0 0 9px;padding:11px 14px 9px}
  .fb-composer .fb-ph{height:36px;border-radius:999px;background:#F0F2F5;color:#65676B;font-size:13px;display:flex;align-items:center;padding:0 12px;flex:1}
  .fb-story{display:flex;gap:10px;padding:8px 12px 10px;overflow-x:auto;background:#fff;margin-bottom:9px;scrollbar-width:none}
  .fb-story::-webkit-scrollbar{display:none}
  .fb-story-item{flex:0 0 auto;width:60px;text-align:center;color:#050505;font-size:10px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .fb-story-ring{display:block;width:58px;height:58px;border-radius:50%;padding:2.5px;background:linear-gradient(135deg,#1877F2,#D82D8B);box-sizing:border-box;margin:0 auto 4px}
  .fb-story-ring .fb-story-face{width:100%;height:100%;border-radius:50%;border:2px solid #fff;background:#1877F2;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;overflow:hidden;box-sizing:border-box}
  .fb-story-face img{width:100%;height:100%;object-fit:cover;display:block}
  .fb-story-create .fb-story-face{font-size:30px;line-height:1}
  .fb-post{background:#fff;margin-bottom:9px;padding:12px 14px;min-width:0;box-sizing:border-box;overflow-wrap:break-word}
  .fb-post .fb-auth{min-width:0}
  .fb-post .fb-auth>div{min-width:0;flex:1}
  .fb-post .fb-auth b{display:block;white-space:normal;overflow-wrap:break-word}
  .fb-post .fb-auth small{display:block;white-space:normal}
  .fb-auth{display:flex;gap:9px;align-items:center}
  .fb-av{width:40px;height:40px;border-radius:50%;background:#1D4ED8;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;flex:0 0 40px;overflow:hidden}
  .fb-av.fake{background:#64748B}
  .fb-av img{width:100%;height:100%;object-fit:cover;display:block}
  .fb-auth b{font-size:13px}
  .fb-auth small{display:block;font-size:11px;color:#65676B;margin-top:1px}
  .fb-tick{color:#1877F2;font-size:12px}
  .fb-post p{font-size:13px;line-height:1.5;margin:10px 0}
  .fb-media{width:100%;border-radius:10px;margin:6px 0;max-height:220px;object-fit:cover;background:#E4E6EB;display:block}
  .fb-warn{background:#FFF1F2;border:1px solid #FDA4AF;border-radius:12px;padding:10px;font-size:12px;color:#9F1239;font-weight:600}
  .fb-fake{background:#FEF3C7;border:1px solid #F59E0B;border-radius:12px;padding:10px;font-size:12px;color:#92400E;font-weight:600}
  .fb-actions{display:flex;justify-content:space-between;margin-top:10px;padding-top:9px;border-top:1px solid #E4E6EB;color:#65676B;font-size:12px;font-weight:700}
  .fb-win .fb-ask{display:block;width:100%;margin-top:9px;background:#1877F2;color:#fff;border:none;border-radius:10px;padding:9px;font-size:12px;font-weight:800}
  .fb-ad{display:flex;align-items:center;justify-content:space-between;font-size:10px;font-weight:800;color:#65676B;text-transform:uppercase;letter-spacing:.04em}
  .fb-ad span:last-child{border:1px solid #DDD;border-radius:4px;padding:2px 5px}
  .fb-bot{flex:0 0 auto;display:grid;grid-template-columns:repeat(5,1fr);background:#fff;border-top:1px solid #DDD;padding:7px 0 22px;text-align:center;font-size:10px;font-weight:700;color:#65676B}
  .fb-bot span{display:flex;flex-direction:column;align-items:center;gap:3px;position:relative}
  .fb-bot svg{width:21px;height:21px}
  .fb-bot .on{color:#1877F2}
  .fb-bot .fb-notif-dot{position:absolute;top:-3px;left:calc(50% + 5px);min-width:15px;height:15px;line-height:15px;border-radius:8px;background:#E41E3F;color:#fff;font-size:9px;font-weight:900;text-align:center;border:1.5px solid #fff;padding:0 2px}`;

  // Thứ tự: bài bạn bè → bài báo → quảng cáo → bài trang (lặp lại).
  const POSTS=[
   {id:"f1",kind:"friend",name:"Nhân",time:"14 phút trước",avatar:"av-user.jpg",initials:"N",img:"post-cafe.jpg",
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
    {name:"Nhân",img:"av-user.jpg",initials:"N"},
    {name:"Tuấn Anh",img:"av-tuananh.jpg",initials:"TA"},
    {name:"Linh",img:"av-linh.jpg",initials:"L"},
    {name:"Hà My",img:"av-hamy.jpg",initials:"HM"},
    {name:"Minh Khôi",img:"av-minhkhoi.jpg",initials:"MK"},
    {name:"Công an",img:"av-uit.jpg",initials:"CA"}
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
    const w=document.createElement("section");w.id="app-facebook";w.className="fb-win";
    w.innerHTML=`<header class="fb-hd"><b>facebook</b>
        <label class="fb-search"><span>⌕</span><input id="fb-q" placeholder="Tìm kiếm Facebook" aria-label="Tìm kiếm Facebook"></label>
        <button class="fb-msgr" title="Messenger" aria-label="Messenger">✆</button></header>
      <div class="fb-scroll">
        <div class="fb-composer">${avatar("av-user.jpg","N")}<div class="fb-ph">Bạn đang nghĩ gì?</div></div>
        <div class="fb-story">${STORIES.map(s=>`<button class="fb-story-item ${s.create?'fb-story-create':''}">
          <span class="fb-story-ring"><span class="fb-story-face">${s.img?`<img src="${SOCIAL+s.img}" alt="" loading="lazy" onerror="this.style.display='none';this.parentNode.textContent='${esc(s.initials)}'">`:esc(s.initials)}</span></span>
          <span>${s.name}</span></button>`).join("")}</div>
        <div id="fb-posts"></div></div>
      <nav class="fb-bot">${TABS.map(t=>`<span class="${t.on?'on':''}" data-tab="${t.t}">${ico(t.d)}${t.t}${t.t==="Menu"?'<i class="fb-notif-dot">3</i>':''}</span>`).join("")}</nav>`;
    this.host.appendChild(w);this.win=w;
    this.win.querySelector("#fb-q").addEventListener("input",e=>{this.query=e.target.value.trim().toLowerCase();this.render();});
    this.win.querySelectorAll("[data-tab]").forEach(el=>el.onclick=()=>{
      this.tab=el.dataset.tab;this.win.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("on",x===el));
    });
    this.render();
   }
   render(){
    const list=POSTS.filter(p=>!this.query||(p.name+p.text+(p.source||"")).toLowerCase().includes(this.query));
    this.win.querySelector("#fb-posts").innerHTML=list.map(p=>{
      const kind=p.kind==="ad"?'<div class="fb-ad"><span>Quảng cáo</span><span>•••</span></div>':"";
      const source=p.source?`<div class="fb-ad"><span>${p.source}</span><span>Bài báo</span></div>`:"";
      return `<article class="fb-post" data-p="${p.id}">${kind}${source}
       <div class="fb-auth">${avatar(p.avatar,p.initials,p.fake?'fake':'')}
        <div><b>${p.name} ${p.tick?'<span class="fb-tick">✔</span>':''}</b><small>${p.time} · ${p.likes} lượt thích</small></div></div>
       <p>${p.text}</p>${imgTag(p)}
       ${p.note==='warn'?'<div class="fb-warn">✅ Bài từ trang xác thực — nguồn: '+(p.source||p.name)+'</div>':''}
       ${p.fake?'<div class="fb-fake">⚠️ Dấu hiệu giả mạo: hứa hoàn tiền quá dễ, yêu cầu chuyển phí trước, tài khoản không xác thực.</div>':''}
       <button class="fb-ask" data-ask="${p.id}">Nhờ Momon phân tích bài này</button>${p.url?`<a href="${p.url}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:7px;color:#1877F2;font-size:11px;font-weight:800">Đọc bài báo gốc ↗</a>`:''}
       <div class="fb-actions"><span>👍 Thích</span><span>💬 Bình luận</span><span>↗ Chia sẻ</span></div></article>`;
    }).join("");
    this.win.querySelectorAll("[data-ask]").forEach(b=>b.onclick=()=>this.ask(b.dataset.ask));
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
     this.userName=name;
     const me=POSTS.find(x=>x.id==="f1");
     if(me){me.name=name;me.initials=name.split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();}
     const s=STORIES.find(x=>x.name==="Nhân");if(s)s.name=name;
     this.render();
   }
   open(){this.win.classList.add("open");return true;}
   close(){this.win.classList.remove("open");return true;}
   isOpen(){return this.win&&this.win.classList.contains("open");}
  }
  window.MomonFacebook=new FBApp();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>MomonFacebook.init());
  else MomonFacebook.init();
})();
