(() => {
 const shell=document.querySelector('.deck-shell'), home=shell.parentNode, dialog=document.querySelector('#deck-dialog');
 const img=shell.querySelector('img'), count=shell.querySelector('output'), progress=shell.querySelector('progress'), prev=shell.querySelector('[data-step="-1"]'), next=shell.querySelector('[data-step="1"]'), expand=shell.querySelector('.deck-grow');
 const names=['Trợ lý chi tiêu','Thói quen quản lý tài chính','Ý tưởng Momon','Giới hạn chi tiêu mỗi ngày','Người thân giữ tiền hộ','Trợ lý nhập vai có ký ức','Duyệt và gia hạn tiền','Giao diện','Thành viên','Thông điệp Momon'];let page=1;
 function show(n){page=Math.min(names.length,Math.max(1,n));img.src=`/pmomo/assets/pitch/${page}.webp`;img.alt=`${page}. ${names[page-1]}`;count.textContent=`${page} / ${names.length}`;progress.value=page;prev.disabled=page===1;next.disabled=page===names.length;}
 function mode(open){expand.querySelector('[data-open]').hidden=open;expand.querySelector('[data-close]').hidden=!open;expand.setAttribute('aria-expanded',String(open));}
 shell.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;if(btn.dataset.step){show(page+Number(btn.dataset.step));return;}if(dialog.open){dialog.close();return;}dialog.append(shell);dialog.showModal();mode(true);expand.focus();});
 dialog.addEventListener('close',()=>{home.prepend(shell);mode(false);expand.focus({preventScroll:true});});
 shell.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(page+(e.key==='ArrowRight'?1:-1));}});
})();