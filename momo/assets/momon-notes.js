/** Momon Notes clone — iOS Notes style, tied to Momon's coaching. */
(function(){
 "use strict";
 if(window.MomonNotes)return;
 const CSS=`
 .nt-win{position:absolute;inset:0;z-index:44;background:#fff;display:flex;flex-direction:column;transform:scale(.86) translateY(24px);opacity:0;pointer-events:none;transition:transform .34s cubic-bezier(.22,1,.36,1),opacity .24s;color:#0F172A;font-family:-apple-system,BlinkMacSystemFont,"Be Vietnam Pro",system-ui,sans-serif}
 .nt-win.open{transform:none;opacity:1;pointer-events:auto}
 .nt-hd{flex:0 0 auto;padding:52px 16px 8px;background:rgba(255,255,255,.94);backdrop-filter:blur(18px);display:flex;align-items:center;justify-content:space-between}
 .nt-hd h1{font-size:28px;font-weight:800;letter-spacing:-.5px}
 .nt-search{margin:0 14px 8px;background:#E9E9EE;border-radius:10px;padding:8px 11px;font-size:13px;color:#8E8E93}
 .nt-list{flex:1;min-height:0;overflow-y:auto}
 .nt-day{padding:8px 16px;font-size:11px;font-weight:800;color:#8E8E93;text-transform:uppercase;letter-spacing:.4px}
 .nt-item{padding:10px 16px;border-bottom:.5px solid #E5E5EA}
 .nt-item b{display:block;font-size:14px}
 .nt-item small{display:block;font-size:12px;color:#8E8E93;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .nt-item .pin{color:#F59E0B;font-size:11px;font-weight:800}
 .nt-ask{display:block;width:calc(100% - 32px);margin:9px 16px 22px;background:#F59E0B;color:#fff;border-radius:11px;padding:10px;font-size:12px;font-weight:800}
 .nt-bot{flex:0 0 auto;padding:8px 0 22px;text-align:center;font-size:11px;color:#8E8E93;border-top:.5px solid #E5E5EA}`;
 const NOTES=[
  {id:"n1",title:"Kịch bản chi tiêu tháng 12",pin:true,day:"HÔM NAY",sub:"Hạn mức ngày 200k · Két 1.5tr · Mục tiêu: không chạm trần 3 ngày liên tiếp"},
  {id:"n2",title:"Checklist mục tiêu tiết kiệm",pin:false,day:"HÔM NAY",sub:"☐ Không chốt đơn bốc đồng · ☐ Kiểm tra đơn trước khi chuyển · ☐ Giữ két ≥ 1.5tr"},
  {id:"n3",title:"Số tài khoản an toàn",pin:false,day:"HÔM QUA",sub:"Chỉ dùng STK chính chủ trong app Momon. Không chuyển theo tin nhắn lạ."}
 ];
 class NotesApp{
  constructor(){this.host=null;this.win=null;}
  init(){
   this.host=document.getElementById("iphone")||document.body;
   const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
   const w=document.createElement("section");w.id="app-notes";w.className="nt-win";
   w.innerHTML=`<header class="nt-hd"><h1>Ghi chú</h1><span style="color:#F59E0B;font-size:22px">✎</span></header>
    <div class="nt-search">Tìm kiếm</div>
    <div class="nt-list" id="nt-list"></div>
    <button class="nt-ask" id="nt-ask">Nhờ Momon đọc checklist này</button>
    <div class="nt-bot">iCloud · 3 ghi chú</div>`;
   this.host.appendChild(w);this.win=w;this.render();
   this.win.querySelector("#nt-ask").onclick=()=>this.ask();
  }
  render(){
   this.win.querySelector("#nt-list").innerHTML=NOTES.map(n=>`
    <div class="nt-item" data-n="${n.id}">
     ${n.pin?'<span class="pin">📌 Ghim</span>':''}
     <b>${n.title}</b><small>${n.sub}</small>
     <span style="font-size:10px;color:#B0B0B5">${n.day}</span>
    </div>`).join("");
  }
  ask(){
   const msg=`Momon ơi, đọc giúp mình checklist này: ${NOTES.map(n=>n.title+" — "+n.sub).join(" | ")}. Theo em thì hôm nay mình nên làm gì?`;
   if(window.IOSAppsPack)IOSAppsPack.close();
   if(window.MomonZalo)MomonZalo.close();
   if(window.MomonFacebook)MomonFacebook.close();
   this.close();
   if(window.openApp)openApp("momon");
   const f=document.getElementById("momon-iframe"),w=f.contentWindow;
   let n=0;const t=setInterval(()=>{n++;const c=w&&w.MomonChat;if(!c||!w.chOpenPopover){if(n>40)clearInterval(t);return;}
    clearInterval(t);w.chOpenPopover();try{c.submit(msg,x=>w.sendCore?w.sendCore(x):Promise.resolve());}catch(_){}},250);
  }
  setUserName(name){this.userName=name;}
  open(){this.win.classList.add("open");return true;}
  close(){this.win.classList.remove("open");return true;}
  isOpen(){return this.win&&this.win.classList.contains("open");}
 }
 window.MomonNotes=new NotesApp();
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>MomonNotes.init());
 else MomonNotes.init();
})();