/** Momon Facebook feed clone — real-looking posts, scam story tied to Momon. */
(function () {
  "use strict";
  if (window.MomonFacebook) return;
  const CSS=`
  .fb-win{position:absolute;inset:0;z-index:44;background:#F0F2F5;display:flex;flex-direction:column;transform:scale(.86) translateY(24px);opacity:0;pointer-events:none;transition:transform .34s cubic-bezier(.22,1,.36,1),opacity .24s;color:#050505;font-family:-apple-system,BlinkMacSystemFont,"Be Vietnam Pro",system-ui,sans-serif}
  .fb-win.open{transform:none;opacity:1;pointer-events:auto}
  .fb-win button{border:0;background:none;color:inherit;font-family:inherit;cursor:pointer}
  .fb-hd{flex:0 0 auto;padding:52px 14px 10px;background:#fff;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #DDD}
  .fb-hd b{font-size:20px;color:#1877F2;letter-spacing:-.5px}
  .fb-scroll{flex:1;min-height:0;overflow-y:auto;padding:10px 0 24px}
  .fb-story{display:flex;gap:8px;padding:8px 12px;overflow-x:auto;background:#fff}
  .fb-story button{flex:0 0 auto;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#1877F2,#D82D8B);color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}
  .fb-post{background:#fff;margin-bottom:9px;padding:12px 14px}
  .fb-auth{display:flex;gap:9px;align-items:center}
  .fb-av{width:40px;height:40px;border-radius:50%;background:#1D4ED8;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;flex:0 0 40px}
  .fb-av.fake{background:#64748B}
  .fb-auth b{font-size:13px}
  .fb-auth small{display:block;font-size:11px;color:#65676B;margin-top:1px}
  .fb-tick{color:#1877F2;font-size:12px}
  .fb-post p{font-size:13px;line-height:1.5;margin:10px 0}
  .fb-warn{background:#FFF1F2;border:1px solid #FDA4AF;border-radius:12px;padding:10px;font-size:12px;color:#9F1239;font-weight:600}
  .fb-fake{background:#FEF3C7;border:1px solid #F59E0B;border-radius:12px;padding:10px;font-size:12px;color:#92400E;font-weight:600}
  .fb-actions{display:flex;justify-content:space-between;margin-top:10px;padding-top:9px;border-top:1px solid #E4E6EB;color:#65676B;font-size:12px;font-weight:700}
  .fb-ask{display:block;width:100%;margin-top:9px;background:#1877F2;color:#fff;border-radius:10px;padding:9px;font-size:12px;font-weight:800}
  .fb-bot{flex:0 0 auto;display:grid;grid-template-columns:repeat(5,1fr);background:#fff;border-top:1px solid #DDD;padding:8px 0 22px;text-align:center;font-size:10px;font-weight:700;color:#65676B}
  .fb-bot .on{color:#1877F2}`;
  const POSTS=[
   {id:"p1",name:"Công an TP. Hồ Chí Minh",tick:true,time:"2 giờ trước",bg:"#1D4ED8",initials:"CA",
    text:"CẢNH BÁO: Tin nhắn tự xưng shipper giao hàng thất bại, yêu cầu chuyển khoản 'phí lưu kho' qua tài khoản cá nhân hoặc gửi link hủy hội viên là lừa đảo. Không bấm link lạ, không cung cấp OTP. Kiểm tra đơn trong app chính thức.",
    kind:"warn", likes:"12.4K"},
   {id:"p2",name:"Bộ Tài chính",tick:false,time:"1 giờ trước",bg:"#64748B",initials:"BT",fake:true,
    text:"🎁 HỖ TRỢ THU HỒI TIỀN LỪA ĐẢO! Chỉ cần chuyển 245.000đ phí xác nhận để nhận lại 15.000.000đ. Liên hệ ngay để được hỗ trợ gấp trong hôm nay!",
    kind:"fake", likes:"847"},
   {id:"p3",name:"Nhân",tick:false,time:"Hôm qua",bg:"#D82D8B",initials:"N",
    text:"Vừa được Momon nhắc: đúng là đơn Shopee đang giao thật, shipper chỉ cần COD khi nhận hàng. Không cần chuyển khoản trước. Giữ tiền trong két yên tâm hơn.",
    kind:"normal", likes:"36"}
  ];
  class FBApp{
   constructor(){this.host=null;this.win=null;}
   init(){
    this.host=document.getElementById("iphone")||document.body;
    const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    const w=document.createElement("section");w.id="app-facebook";w.className="fb-win";
    w.innerHTML=`<header class="fb-hd"><b>facebook</b><span>⌕</span></header>
      <div class="fb-scroll"><div class="fb-story">${["N","MTC","CA","SB","Zalo"].map(x=>`<button>${x}</button>`).join("")}</div><div id="fb-posts"></div></div>
      <div class="fb-bot"><span class="on">Trang chủ</span><span>Video</span><span>Marketplace</span><span>Thông báo</span><span>Menu</span></div>`;
    this.host.appendChild(w);this.win=w;this.render();
   }
   render(){
    this.win.querySelector("#fb-posts").innerHTML=POSTS.map(p=>`
      <article class="fb-post" data-p="${p.id}">
       <div class="fb-auth"><div class="fb-av ${p.fake?'fake':''}" style="background:${p.bg}">${p.initials}</div>
        <div><b>${p.name} ${p.tick?'<span class="fb-tick">✔</span>':''}</b><small>${p.time} · ${p.likes} lượt thích</small></div></div>
       <p>${p.text}</p>
       ${p.kind==='warn'?'<div class="fb-warn">✅ Bài từ trang xác thực — nguồn: Công an TP.HCM</div>':''}
       ${p.kind==='fake'?'<div class="fb-fake">⚠️ Dấu hiệu giả mạo: hứa hoàn tiền quá dễ, yêu cầu chuyển phí trước, tài khoản không xác thực.</div>':''}
       <button class="fb-ask" data-ask="${p.id}">Nhờ Momon phân tích bài này</button>
       <div class="fb-actions"><span>👍 Thích</span><span>💬 Bình luận</span><span>↗ Chia sẻ</span></div>
      </article>`).join("");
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
   open(){this.win.classList.add("open");return true;}
   close(){this.win.classList.remove("open");return true;}
   isOpen(){return this.win&&this.win.classList.contains("open");}
  }
  window.MomonFacebook=new FBApp();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>MomonFacebook.init());
  else MomonFacebook.init();
})();