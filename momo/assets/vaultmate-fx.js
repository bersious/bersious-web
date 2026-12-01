/*!
 * Momon — High-Craft UI/UX & Motion FX Engine (vaultmate-fx.js)
 * Plug-and-play module: Zero HTML edits required, zero conflict with app.js
 */
(function () {
  if (window.__VAULTMATE_FX_LOADED__) return;
  window.__VAULTMATE_FX_LOADED__ = true;

  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HAS_GSAP = () => typeof window.gsap !== 'undefined';

  /* =========================================================================
   * 1. INJECT POLISHED FINTECH CSS (GLASS, SHIMMER, TACTILE, STAMP, DANGER)
   * ========================================================================= */
  const STYLE_ID = 'vaultmate-fx-styles';
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      /* Smooth numeric alignment & crisp rendering */
      #phone, .phone {
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      #v-my, #v-vault, #v-total, #vt-left, #vt-my, #vt-spent, #vt-cap, .num {
        font-variant-numeric: tabular-nums;
      }

      /* Elevated fintech card depth + subtle top specular edge */
      #phone .card, .phone .card {
        transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
                    box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1),
                    border-color 240ms ease;
        box-shadow: 0 6px 24px -6px rgba(15, 23, 42, 0.07),
                    0 2px 6px -1px rgba(15, 23, 42, 0.03),
                    inset 0 1px 0 rgba(255, 255, 255, 0.85);
        will-change: transform;
      }

      /* Tactile press feedback on buttons & interactive items */
      #phone button, #phone .btn, #phone .tab, #phone .t2, #phone .mini, #phone .chip {
        overflow: hidden;
        transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
                    filter 160ms ease,
                    box-shadow 180ms ease;
        -webkit-tap-highlight-color: transparent;
      }
      #phone button:active, #phone .btn:active, #phone .tab:active {
        transform: scale(0.955);
      }

      /* Primary CTA shimmer sweep */
      #phone .btn.primary::after, #phone .tab.qr::after {
        content: "";
        position: absolute;
        top: 0; left: -120%;
        width: 65%; height: 100%;
        background: linear-gradient(110deg, transparent 0%, rgba(255,255,255,0.32) 50%, transparent 100%);
        transform: skewX(-22deg);
        pointer-events: none;
        animation: vmfx-shimmer 4.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      @keyframes vmfx-shimmer {
        0%, 62% { left: -120%; }
        100%    { left: 160%; }
      }

      /* Tap ripple wave */
      .vmfx-ripple {
        position: absolute;
        border-radius: 50%;
        pointer-events: none;
        transform: scale(0);
        opacity: 0.45;
        background: radial-gradient(circle, rgba(216, 45, 139, 0.42) 0%, rgba(216, 45, 139, 0) 72%);
        animation: vmfx-ripple-anim 540ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        z-index: 5;
      }
      .vmfx-ripple.light {
        background: radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 72%);
      }
      @keyframes vmfx-ripple-anim {
        to { transform: scale(2.8); opacity: 0; }
      }

      /* Floating balance delta pill (+ / -) */
      .vmfx-delta {
        position: fixed;
        pointer-events: none;
        z-index: 9998;
        font-family: 'Be Vietnam Pro', system-ui, sans-serif;
        font-size: 12px;
        font-weight: 800;
        padding: 3px 9px;
        border-radius: 999px;
        letter-spacing: -0.01em;
        box-shadow: 0 6px 16px rgba(15, 23, 42, 0.14);
        animation: vmfx-float-up 1150ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .vmfx-delta.pos {
        background: #ECFDF5;
        color: #059669;
        border: 1px solid rgba(16, 185, 129, 0.35);
      }
      .vmfx-delta.neg {
        background: #FFF1F2;
        color: #E11D48;
        border: 1px solid rgba(244, 63, 94, 0.35);
      }
      @keyframes vmfx-float-up {
        0%   { opacity: 0; transform: translate(-50%, 6px) scale(0.85); }
        18%  { opacity: 1; transform: translate(-50%, -6px) scale(1.04); }
        80%  { opacity: 1; transform: translate(-50%, -26px) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -38px) scale(0.95); }
      }

      /* Full-phone particle canvas */
      #vmfx-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 9995;
      }

      /* Anti-scam / Emergency Break red perimeter vignette */
      .vmfx-danger-vignette {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 9994;
        box-shadow: inset 0 0 0 0 rgba(239, 68, 68, 0);
        opacity: 0;
        border-radius: inherit;
      }
      .vmfx-danger-vignette.active {
        animation: vmfx-danger-pulse 820ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes vmfx-danger-pulse {
        0%   { opacity: 0; box-shadow: inset 0 0 0 0 rgba(239, 68, 68, 0); }
        22%  { opacity: 1; box-shadow: inset 0 0 42px 8px rgba(239, 68, 68, 0.48); }
        60%  { opacity: 0.7; box-shadow: inset 0 0 28px 4px rgba(239, 68, 68, 0.25); }
        100% { opacity: 0; box-shadow: inset 0 0 0 0 rgba(239, 68, 68, 0); }
      }

      /* Phone micro-shake for scam / error / vault break */
      .vmfx-shake {
        animation: vmfx-shake-anim 420ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
      }
      @keyframes vmfx-shake-anim {
        12%, 88% { transform: translate3d(-3px, 0, 0); }
        25%, 75% { transform: translate3d(5px, 0, 0); }
        40%, 60% { transform: translate3d(-6px, 0, 0); }
        50%      { transform: translate3d(6px, 0, 0); }
      }

      /* Receipt stamp-in pop */
      .vmfx-stamp-pop {
        animation: vmfx-stamp-anim 480ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
      }
      @keyframes vmfx-stamp-anim {
        0%   { opacity: 0; transform: scale(1.65) rotate(-8deg); }
        70%  { opacity: 1; transform: scale(0.95) rotate(2deg); }
        100% { opacity: 1; transform: scale(1) rotate(0deg); }
      }

      /* Chat bubble entrance */
      .vmfx-msg-in {
        animation: vmfx-msg-pop 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes vmfx-msg-pop {
        from { opacity: 0; transform: translateY(10px) scale(0.96); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }

      /* Floating glassmorphic toast */
      .vmfx-toast {
        position: absolute;
        top: 56px;
        left: 50%;
        transform: translate(-50%, -14px) scale(0.94);
        opacity: 0;
        z-index: 9999;
        max-width: 86%;
        padding: 10px 16px;
        border-radius: 999px;
        font-family: 'Be Vietnam Pro', system-ui, sans-serif;
        font-size: 12.5px;
        font-weight: 600;
        color: #FFFFFF;
        background: rgba(15, 23, 42, 0.88);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.22);
        pointer-events: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease;
      }
      .vmfx-toast.show {
        opacity: 1;
        transform: translate(-50%, 0) scale(1);
      }
      .vmfx-toast.success { background: rgba(5, 150, 105, 0.94); }
      .vmfx-toast.danger  { background: rgba(225, 29, 72, 0.94); }
      .vmfx-toast.momo    { background: linear-gradient(135deg, rgba(165,0,100,0.95), rgba(216,45,139,0.95)); }

      /* Progress bar smooth glow */
      #bar, .bar {
        transition: all 420ms cubic-bezier(0.22, 1, 0.36, 1);
      }
    `;
    document.head.appendChild(style);
  }

  /* =========================================================================
   * 2. CANVAS CONFETTI & SPARKLE PARTICLE ENGINE
   * ========================================================================= */
  let canvas, ctx, phoneEl, vignetteEl;
  const particles = [];
  let rafId = null;

  function getPhone() {
    if (!phoneEl || !document.body.contains(phoneEl)) {
      phoneEl = document.getElementById('phone') || document.querySelector('.phone') || document.body;
    }
    return phoneEl;
  }

  function ensureOverlays() {
    const host = getPhone();
    if (!host) return;
    if (getComputedStyle(host).position === 'static') {
      host.style.position = 'relative';
    }
    if (!canvas || !host.contains(canvas)) {
      canvas = document.createElement('canvas');
      canvas.id = 'vmfx-canvas';
      host.appendChild(canvas);
      ctx = canvas.getContext('2d');
      resizeCanvas();
    }
    if (!vignetteEl || !host.contains(vignetteEl)) {
      vignetteEl = document.createElement('div');
      vignetteEl.className = 'vmfx-danger-vignette';
      host.appendChild(vignetteEl);
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    const host = getPhone();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function tickParticles() {
    if (!ctx || !canvas) { rafId = null; return; }
    const host = getPhone();
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 1;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === 'star') {
        const r = p.size;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.35), Math.sin(a + Math.PI / 4) * (r * 0.35));
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const tilt = Math.cos(p.life * 0.18 + p.phase);
        ctx.fillRect(-p.size / 2, (-p.size * 0.35 * tilt), p.size, p.size * 0.7 * Math.max(0.25, Math.abs(tilt)));
      }
      ctx.restore();

      if (p.life >= p.maxLife || p.y > h + 40) {
        particles.splice(i, 1);
      }
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tickParticles);
    } else {
      ctx.clearRect(0, 0, w, h);
      rafId = null;
    }
  }

  function startParticles() {
    if (!rafId) rafId = requestAnimationFrame(tickParticles);
  }

  /* Phá két là sự cố, không phải thành công: KHÔNG bắn pháo hoa ăn mừng. */
  function confetti(options = {}) {
    if (window.__MOMON_NO_CONFETTI__) return;
    if (REDUCED_MOTION) return;
    ensureOverlays();
    resizeCanvas();
    const host = getPhone();
    const w = host.clientWidth || 390;
    const h = host.clientHeight || 800;
    const ox = options.x ?? w * 0.5;
    const oy = options.y ?? h * 0.32;
    const count = options.count ?? 46;
    const palette = ['#D82D8B', '#A50064', '#8B5CF6', '#10B981', '#F59E0B', '#38BDF8', '#FB7185'];

    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const speed = 4.2 + Math.random() * 7.5;
      particles.push({
        x: ox + (Math.random() - 0.5) * 36,
        y: oy + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        gravity: 0.24 + Math.random() * 0.12,
        drag: 0.975,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        color: palette[i % palette.length],
        shape: Math.random() > 0.25 ? 'rect' : 'circle',
        life: 0,
        maxLife: 65 + Math.random() * 35
      });
    }
    startParticles();
  }

  function sparkle(x, y, count = 12) {
    if (REDUCED_MOTION) return;
    ensureOverlays();
    resizeCanvas();
    const palette = ['#D82D8B', '#F472B6', '#FBBF24', '#A78BFA', '#34D399'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 1.6 + Math.random() * 3.4;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        gravity: 0.05,
        drag: 0.94,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.18,
        phase: 0,
        color: palette[i % palette.length],
        shape: 'star',
        life: 0,
        maxLife: 28 + Math.random() * 18
      });
    }
    startParticles();
  }

  /* =========================================================================
   * 3. ALERT SHAKE, DANGER VIGNETTE & FLOATING TOAST
   * ========================================================================= */
  function alertShake() {
    if (REDUCED_MOTION) return;
    ensureOverlays();
    const host = getPhone();
    host.classList.remove('vmfx-shake');
    void host.offsetWidth;
    host.classList.add('vmfx-shake');
    setTimeout(() => host.classList.remove('vmfx-shake'), 460);

    if (vignetteEl) {
      vignetteEl.classList.remove('active');
      void vignetteEl.offsetWidth;
      vignetteEl.classList.add('active');
    }
    if (navigator.vibrate) {
      try { navigator.vibrate([35, 40, 55]); } catch (_) {}
    }
  }

  let toastTimer = null;
  function toast(message, variant = 'momo', duration = 2400) {
    ensureOverlays();
    const host = getPhone();
    let el = host.querySelector('.vmfx-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'vmfx-toast';
      host.appendChild(el);
    }
    el.textContent = message;
    el.className = `vmfx-toast ${variant}`;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), duration);
  }

  /* =========================================================================
   * 4. TACTILE RIPPLE + SUBTLE 3D CARD TILT
   * ========================================================================= */
  function bindPointerFX() {
    document.addEventListener('pointerdown', (e) => {
      if (REDUCED_MOTION) return;
      const target = e.target.closest('button, .btn, .tab, .t2, .mini, .chip, .card[data-clickable]');
      if (!target || !getPhone().contains(target)) return;

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const rip = document.createElement('span');
      const isDarkBtn = target.classList.contains('primary') || target.classList.contains('qr');
      rip.className = 'vmfx-ripple' + (isDarkBtn ? ' light' : '');
      rip.style.width = rip.style.height = `${size}px`;
      rip.style.left = `${e.clientX - rect.left - size / 2}px`;
      rip.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.appendChild(rip);
      setTimeout(() => rip.remove(), 580);
    }, { passive: true });

    // Gentle 3D tilt on hero financial cards (desktop / stylus / touch-move)
    document.addEventListener('pointermove', (e) => {
      if (REDUCED_MOTION || e.pointerType === 'touch') return;
      const card = e.target.closest('.card.today, .card.bal, .today-card');
      if (!card || !getPhone().contains(card)) return;
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 5).toFixed(2)}deg) translateY(-1px)`;
    }, { passive: true });

    document.addEventListener('pointerout', (e) => {
      const card = e.target.closest('.card.today, .card.bal, .today-card');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = '';
      }
    }, { passive: true });
  }

  /* =========================================================================
   * 5. SMOOTH MONEY COUNT-UP & FLOATING DELTA PILLS
   * ========================================================================= */
  const MONEY_SELECTORS = ['#v-my', '#v-vault', '#v-total', '#vt-left', '#vt-my', '#vt-spent', '#vt-cap'];
  const moneyLastVal = new WeakMap();
  const moneyAnimating = new WeakSet();

  function parseMoney(str) {
    if (!str || /[•*]/.test(str)) return null;
    const m = str.match(/(-?[\d.,]+)\s*(VND|đ)?/i);
    if (!m) return null;
    const raw = m[1].replace(/\./g, '').replace(/,/g, '');
    const num = parseInt(raw, 10);
    if (Number.isNaN(num)) return null;
    const unit = m[2] || (str.includes('VND') ? 'VND' : (str.includes('đ') ? 'đ' : ''));
    const space = unit === 'VND' ? ' ' : '';
    return { num, unit, space };
  }

  function formatNumber(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function spawnDeltaPill(el, delta, unit) {
    if (REDUCED_MOTION || !delta) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const pill = document.createElement('div');
    pill.className = 'vmfx-delta ' + (delta > 0 ? 'pos' : 'neg');
    pill.textContent = `${delta > 0 ? '+' : '-'}${formatNumber(Math.abs(delta))}${unit ? ' ' + unit : ''}`;
    pill.style.left = `${rect.left + rect.width / 2}px`;
    pill.style.top = `${rect.top}px`;
    document.body.appendChild(pill);
    setTimeout(() => pill.remove(), 1200);
  }

  function animateMoneyEl(el) {
    // Ignore the mutations this engine itself produced while counting up.
    if (el.__vmfxText === el.textContent) return;

    const parsed = parseMoney(el.textContent.trim());
    if (!parsed) return;

    // A real app render is authoritative. Cancel any tween still painting this
    // node first, then paint the fresh value synchronously — otherwise the
    // stale tween's last frame silently overwrites it (e.g. "100.000 VND" left
    // on a 1.500.000 VND vault when two renders land inside the 520ms window).
    if (moneyAnimating.has(el)) {
      el.__vmfxToken = (el.__vmfxToken || 0) + 1;
      moneyAnimating.delete(el);
    }

    const prev = moneyLastVal.get(el);
    moneyLastVal.set(el, parsed.num);
    const paint = `${formatNumber(parsed.num)}${parsed.space}${parsed.unit}`;
    el.__vmfxText = paint;
    el.textContent = paint;

    if (prev === undefined || prev === parsed.num || REDUCED_MOTION) return;

    const delta = parsed.num - prev;
    spawnDeltaPill(el, delta, parsed.unit || 'VND');

    const token = (el.__vmfxToken || 0) + 1;
    el.__vmfxToken = token;
    moneyAnimating.add(el);
    const start = performance.now();
    const duration = 520;
    const from = prev;
    const to = parsed.num;

    function step(now) {
      // A newer value (app render or a later tween) owns this node now.
      if (el.__vmfxToken !== token) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = from + (to - from) * eased;
      const txt = `${formatNumber(cur)}${parsed.space}${parsed.unit}`;
      el.__vmfxText = txt;
      el.textContent = txt;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.__vmfxText = paint;
        el.textContent = paint;
        moneyAnimating.delete(el);
      }
    }
    requestAnimationFrame(step);
  }

  function watchMoney() {
    MONEY_SELECTORS.forEach((sel) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const init = parseMoney(el.textContent.trim());
      if (init) moneyLastVal.set(el, init.num);
      el.__vmfxToken = 0;
      el.__vmfxText = el.textContent;

      const obs = new MutationObserver(() => animateMoneyEl(el));
      obs.observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  /* =========================================================================
   * 6. SCREEN TRANSITIONS, BOTTOM SHEET SPRING, RECEIPT & SCAM AUTO-HOOKS
   * ========================================================================= */
  function animateScreenIn(screenEl) {
    if (REDUCED_MOTION || !screenEl) return;
    const cards = screenEl.querySelectorAll('.card');
    if (HAS_GSAP()) {
      window.gsap.fromTo(screenEl, { opacity: 0.72, y: 12 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (cards.length) {
        window.gsap.fromTo(cards, { opacity: 0, y: 16, scale: 0.985 }, {
          opacity: 1, y: 0, scale: 1, duration: 0.36, stagger: 0.045, ease: 'power3.out', clearProps: 'transform,opacity'
        });
      }
    } else if (screenEl.animate) {
      screenEl.animate([
        { opacity: 0.75, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  }

  function animateSheetIn(sheetEl) {
    if (REDUCED_MOTION || !sheetEl) return;
    if (HAS_GSAP()) {
      window.gsap.fromTo(sheetEl, { y: 80, opacity: 0.5 }, { y: 0, opacity: 1, duration: 0.38, ease: 'back.out(1.15)', clearProps: 'transform,opacity' });
    }
  }

  function watchAppLifecycle() {
    const host = getPhone();
    if (!host) return;

    // Watch screens & sheets toggling .hide
    const classObs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        const el = m.target;
        if (!(el instanceof HTMLElement)) continue;
        const wasHidden = (m.oldValue || '').split(/\s+/).includes('hide');
        const isHidden = el.classList.contains('hide');

        if (wasHidden && !isHidden) {
          if (el.classList.contains('screen')) {
            animateScreenIn(el);
            // Auto-confetti & stamp on receipt / success screen
            if (/receipt|detail|success|done/i.test(el.id + ' ' + el.className) || el.textContent.includes('Thành công')) {
              const badge = Array.from(el.querySelectorAll('span, div, b')).find(n => n.textContent.trim() === 'Thành công');
              if (badge) {
                badge.classList.remove('vmfx-stamp-pop');
                void badge.offsetWidth;
                badge.classList.add('vmfx-stamp-pop');
              }
              confetti({ count: 38 });
            }
          } else if (el.id === 'sheet' || el.classList.contains('sheet')) {
            animateSheetIn(el);
            const txt = el.textContent || '';
            if (/lừa đảo|cảnh báo|phá két|vượt hạn mức/i.test(txt)) {
              alertShake();
            }
          }
        }
      }
    });

    classObs.observe(host, {
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ['class'],
      subtree: true
    });

    // Watch new chat messages for smooth pop-in
    ['m-body', 'greet-body'].forEach((id) => {
      const box = document.getElementById(id);
      if (!box) return;
      const msgObs = new MutationObserver((muts) => {
        muts.forEach((m) => {
          m.addedNodes.forEach((node) => {
            if (node instanceof HTMLElement) {
              node.classList.add('vmfx-msg-in');
            }
          });
        });
      });
      msgObs.observe(box, { childList: true });
    });
  }

  /* =========================================================================
   * 7. BOOTSTRAP & PUBLIC API
   * ========================================================================= */
  function init() {
    ensureOverlays();
    bindPointerFX();
    watchMoney();
    watchAppLifecycle();
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Exposed API if any button/script wants to trigger FX manually
  window.VaultMateFX = {
    confetti,
    sparkle,
    alertShake,
    toast
  };
})();
