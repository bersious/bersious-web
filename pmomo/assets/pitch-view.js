(() => {
 const shell=document.querySelector('.deck-shell'), home=shell.parentNode, dialog=document.querySelector('#deck-dialog');
 const img=shell.querySelector('img'), count=shell.querySelector('output'), progress=shell.querySelector('progress'), prev=shell.querySelector('[data-step="-1"]'), next=shell.querySelector('[data-step="1"]'), expand=shell.querySelector('.deck-grow');
 const names=['Trợ lý chi tiêu','Thói quen quản lý tài chính','Ý tưởng Momon','Giới hạn chi tiêu mỗi ngày','Người thân giữ tiền hộ','Trợ lý nhập vai có ký ức','Duyệt và gia hạn tiền','Giao diện','Thành viên','Thông điệp Momon'];let page=1;
 const englishNames=['Spending assistant','Money habits','The idea behind Momon','Daily spending limit','A family vault keeper','A companion who remembers','Allowance requests and extensions','App screens','Team','Momon’s message'];
 function setAlt(){img.alt=`${page}. ${(document.documentElement.lang==='en'?englishNames:names)[page-1]}`;}
 document.addEventListener('pmomo-language',setAlt);
 const frame=document.createElement('div'); frame.className='deck-frame'; img.before(frame); frame.append(img);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let wanted=1, turn=0, overlay=null;
 function syncButtons(){prev.disabled=wanted===1; next.disabled=wanted===names.length;}
 async function show(n){
   const target=Math.min(names.length,Math.max(1,n)); if(target===wanted)return;
   const direction=Math.sign(target-page); wanted=target; const ticket=++turn; syncButtons();
   if(target===page)return;
   const incoming=new Image(); incoming.src=`/pmomo/assets/pitch/${target}.webp`;
   try{await incoming.decode();}catch{if(ticket===turn){wanted=page;syncButtons();count.textContent=`${page} / ${names.length} · ⚠`;}return;}
   if(ticket!==turn)return;
   if(overlay){overlay.remove();overlay=null;}
   if(!reduced.matches){const old=img.cloneNode(false);old.className='deck-outgoing';old.alt='';old.setAttribute('aria-hidden','true');frame.append(old);overlay=old;
     const fx=old.animate([{opacity:1},{opacity:0}],{duration:190,easing:'ease-out',fill:'forwards'});fx.onfinish=()=>{old.remove();if(overlay===old)overlay=null;};}
   img.src=incoming.src; page=target; setAlt();count.textContent=`${page} / ${names.length}`;progress.value=page;
   const neighbor=page+direction;if(neighbor>=1&&neighbor<=names.length){const preload=new Image();preload.src=`/pmomo/assets/pitch/${neighbor}.webp`;}
 }
 function mode(open){expand.querySelector('[data-open]').hidden=open;expand.querySelector('[data-close]').hidden=!open;expand.setAttribute('aria-expanded',String(open));}
 shell.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;if(btn.dataset.step){show(wanted+Number(btn.dataset.step));return;}if(dialog.open){dialog.close();return;}dialog.append(shell);dialog.showModal();mode(true);expand.focus();});
 dialog.addEventListener('close',()=>{home.prepend(shell);mode(false);expand.focus({preventScroll:true});});
 shell.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(wanted+(e.key==='ArrowRight'?1:-1));}});
})();