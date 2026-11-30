/* Momon — VaultBreakFX: rung chấn + ổ khóa bật mở + mảnh vỡ + xu vàng bắn tung (2026-11-30) */
(function () {
  if (window.VaultBreakFX) return;
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function quake() {
    const phone = document.getElementById('phone') || document.querySelector('.phone');
    if (!phone || !window.gsap) return;
    gsap.fromTo(phone, { x: 0 }, { x: 10, duration: 0.05, repeat: 5, yoyo: true, ease: 'power1.inOut', clearProps: 'transform', onComplete: () => { if (window.fitPhoneToViewport) window.fitPhoneToViewport(); } });
  }
  function lockBurst(layer) {
    if (!window.gsap) return;
    const g = el('g', {}, layer);
    // ổ khóa thép
    const body = el('rect', { x: -22, y: -6, width: 44, height: 36, rx: 8, fill: '#94A3B8', stroke: '#475569', 'stroke-width': 2 }, g);
    const shackle = el('path', { d: 'M -14 -6 v -10 a 14 14 0 0 1 28 0 v 10', fill: 'none', stroke: '#CBD5E1', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
    gsap.set(g, { x: innerWidth / 2, y: innerHeight / 2 - 60 });
    // sóng xung kích đỏ
    const ring = el('circle', { cx: 0, cy: 0, r: 10, fill: 'none', stroke: '#EF4444', 'stroke-width': 5, opacity: 0.9 }, g);
    gsap.to(ring, { r: 130, opacity: 0, duration: 0.7, ease: 'power2.out' });
    gsap.to(shackle, { rotation: -38, svgOrigin: '0 -6', y: -16, duration: 0.45, ease: 'back.out(2)' });
    gsap.to(body, { scale: 1.15, duration: 0.2, yoyo: true, repeat: 1 });
    // mảnh vỡ kim loại
    for (let i = 0; i < 14; i++) {
      const s = el('rect', { x: -4, y: -4, width: 8, height: 8, fill: i % 2 ? '#CBD5E1' : '#94A3B8', rx: 1 }, layer);
      gsap.set(s, { x: innerWidth / 2, y: innerHeight / 2 - 60 });
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 140;
      gsap.to(s, { x: innerWidth / 2 + Math.cos(a) * d, y: innerHeight / 2 - 60 + Math.sin(a) * d + 120, rotation: Math.random() * 720, opacity: 0, duration: 0.9 + Math.random() * 0.4, ease: 'power1.out', onComplete: () => s.remove() });
    }
    // xu vàng
    for (let i = 0; i < 12; i++) {
      const c = el('circle', { cx: 0, cy: 0, r: 7, fill: '#FBBF24', stroke: '#D97706', 'stroke-width': 2 }, layer);
      gsap.set(c, { x: innerWidth / 2, y: innerHeight / 2 - 60 });
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, d = 80 + Math.random() * 160;
      gsap.to(c, { x: innerWidth / 2 + Math.cos(a) * d, y: innerHeight / 2 - 60 + Math.sin(a) * d + 200, rotation: 540, opacity: 0, duration: 1.1 + Math.random() * 0.5, ease: 'power1.in', onComplete: () => c.remove() });
    }
    gsap.to(g, { opacity: 0, delay: 1.2, duration: 0.4, onComplete: () => { if (layer && layer.parentNode) layer.remove(); } });
  }
  window.VaultBreakFX = {
    play(opts) {
      quake();
      const layer = el('svg', { style: 'position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none' }, document.body);
      lockBurst(layer);
      if (opts && opts.amount) {
        const amtTxt = (opts.isFull ? 'Đã phá két ' : 'Đã mở két ') + Number(opts.amount).toLocaleString('vi-VN') + ' VND';
        const lbl = el('div', { style: 'position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:10000;background:rgba(190,24,93,.94);color:#fff;font-weight:800;font-size:15px;padding:10px 18px;border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.3);pointer-events:none' }, document.body);
        lbl.textContent = amtTxt;
        setTimeout(() => lbl.remove(), 2200);
      }
      if (window.VaultMateFX && VaultMateFX.confetti) try { VaultMateFX.confetti(); } catch (e) {}
      if (opts && opts.onDone) setTimeout(opts.onDone, 500);
    }
  };
})();

/* AUDIT FIX: hard cleanup — layer FX không bao giờ tồn tại quá 3s */
(function(){
  setInterval(function(){
    try{
      document.querySelectorAll("body > svg").forEach(function(s2){
        if ((s2.getAttribute("style")||"").indexOf("9999") >= 0 && s2.childElementCount <= 40) s2.remove();
      });
    }catch(e){}
  }, 1000);
})();
