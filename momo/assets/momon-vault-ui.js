/**
 * ============================================================================
 * MOMON VAULT UI PRO (momon-vault-ui.js)
 * Drop-in redesign for #s-vault — cohesive 2D vector vault + 60fps character
 * rig, fintech dark-glass hero card, 3 quick vault actions, unified ledger
 * metrics & 7-day discipline streak card.
 *
 * Self-contained CSS + JS. Hooks seamlessly into window.renderVault & app.js.
 * ============================================================================
 */
(function () {
  "use strict";
  if (window.MomonVaultUI) return;

  const VAULT_CSS = `
    /* ==================== MOMON VAULT PRO (#s-vault) ==================== */
    #s-vault.mv-pro {
      background:
        radial-gradient(circle at 82% 8%, rgba(216, 45, 139, 0.14) 0%, transparent 45%),
        radial-gradient(circle at 12% 38%, rgba(124, 58, 237, 0.1) 0%, transparent 48%),
        #F6F4FA !important;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* Ẩn thẻ streak cũ của momon-realism nếu đã chèn để tránh trùng 2 thẻ */
    #s-vault.mv-pro #mr-streak-card,
    #s-vault.mv-pro .vault-stage,
    #s-vault.mv-pro #vt-relock {
      display: none !important;
    }

    /* Header gọn gàng, đồng bộ */
    #s-vault.mv-pro .mv-hdr {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: calc(10px + env(safe-area-inset-top, 0px)) 16px 10px;
      background: rgba(255, 255, 255, 0.78);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom: 1px solid rgba(15, 23, 42, 0.05);
      z-index: 5;
    }

    .mv-back {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #FFFFFF;
      border: 1px solid rgba(15, 23, 42, 0.07);
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
      color: #A50064;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform 0.14s ease;
    }
    .mv-back:active { transform: scale(0.9); }

    .mv-hdr-mid {
      flex: 1;
      min-width: 0;
    }
    .mv-hdr-mid h2 {
      font-size: 15px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.02em;
      line-height: 1.25;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .mv-hdr-mid small {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: #64748B;
    }

    .mv-dir-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 7px 11px;
      border-radius: 999px;
      background: #FDF2F8;
      border: 1px solid rgba(216, 45, 139, 0.22);
      color: #A50064;
      font-size: 11.5px;
      font-weight: 800;
      flex-shrink: 0;
      transition: transform 0.14s ease;
    }
    .mv-dir-pill:active { transform: scale(0.94); }

    /* Scroll Area */
    .mv-scroll {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      padding: 12px 15px calc(26px + env(safe-area-inset-bottom, 10px));
      display: flex;
      flex-direction: column;
      gap: 12px;
      scrollbar-width: none;
    }
    .mv-scroll::-webkit-scrollbar { width: 0; }

    /* ==================== 1. HERO VAULT CARD (DARK PLUM GLASS) ==================== */
    .mv-hero {
      position: relative;
      border-radius: 26px;
      padding: 16px 16px 14px;
      background: linear-gradient(150deg, #1E1138 0%, #3B1254 52%, #7E1257 100%);
      color: #FFFFFF;
      box-shadow:
        0 20px 40px -14px rgba(76, 29, 149, 0.45),
        inset 0 1px 0 rgba(255, 255, 255, 0.2);
      overflow: hidden;
    }
    .mv-hero::before {
      content: "";
      position: absolute;
      width: 210px;
      height: 210px;
      border-radius: 50%;
      top: -70px;
      right: -60px;
      background: radial-gradient(circle, rgba(244, 114, 182, 0.34) 0%, transparent 70%);
      pointer-events: none;
    }
    .mv-hero::after {
      content: "";
      position: absolute;
      width: 180px;
      height: 180px;
      border-radius: 50%;
      bottom: -80px;
      left: -50px;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.32) 0%, transparent 70%);
      pointer-events: none;
    }

    .mv-hero-top {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .mv-lock-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.18);
      border: 1px solid rgba(52, 211, 153, 0.4);
      color: #6EE7B7;
      font-size: 10.5px;
      font-weight: 800;
    }
    .mv-lock-pill.unlocked {
      background: rgba(244, 63, 94, 0.22);
      border-color: rgba(251, 113, 133, 0.48);
      color: #FDA4AF;
    }
    .mv-lock-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      box-shadow: 0 0 8px currentColor;
    }

    .mv-days-badge {
      font-size: 11px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.78);
      background: rgba(255, 255, 255, 0.1);
      padding: 4px 9px;
      border-radius: 999px;
      white-space: nowrap;
    }

    .mv-balance-block {
      position: relative;
      z-index: 2;
      margin-top: 10px;
    }
    .mv-balance-lbl {
      font-size: 11px;
      font-weight: 600;
      color: rgba(251, 207, 232, 0.85);
    }
    .mv-balance-val {
      margin-top: 2px;
      font-size: 28px;
      font-weight: 900;
      letter-spacing: -0.03em;
      line-height: 1.12;
      color: #FFFFFF;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* Vault protection progress bar */
    .mv-prog-wrap {
      position: relative;
      z-index: 2;
      margin-top: 10px;
    }
    .mv-prog-track {
      width: 100%;
      height: 6px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.14);
      overflow: hidden;
    }
    .mv-prog-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #34D399 0%, #38BDF8 55%, #F472B6 100%);
      transition: width 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mv-prog-meta {
      margin-top: 5px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10.5px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.72);
    }

    /* ==================== 2. UNIFIED 2D VECTOR STAGE (SAFE + CHARACTER) ==================== */
    .mv-stage-card {
      position: relative;
      border-radius: 24px;
      padding: 14px 14px 12px;
      background: linear-gradient(180deg, #FFFFFF 0%, #FDF4FA 100%);
      border: 1px solid rgba(216, 45, 139, 0.12);
      box-shadow: 0 12px 28px -12px rgba(45, 10, 68, 0.12);
      overflow: hidden;
    }

    .mv-speech {
      position: relative;
      background: #FFFFFF;
      border: 1.5px solid rgba(216, 45, 139, 0.16);
      border-radius: 16px;
      padding: 9px 13px;
      text-align: center;
      font-size: 12.5px;
      font-weight: 700;
      color: #1E293B;
      line-height: 1.42;
      box-shadow: 0 6px 16px -8px rgba(165, 0, 100, 0.18);
      margin-bottom: 6px;
    }
    .mv-speech::after {
      content: "";
      position: absolute;
      right: 26%;
      bottom: -6px;
      width: 11px;
      height: 11px;
      background: #FFFFFF;
      transform: rotate(45deg);
      border-right: 1.5px solid rgba(216, 45, 139, 0.16);
      border-bottom: 1.5px solid rgba(216, 45, 139, 0.16);
    }

    .mv-scene {
      position: relative;
      height: 158px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      gap: 6px;
      padding-bottom: 4px;
    }
    .mv-floor-glow {
      position: absolute;
      left: 50%;
      bottom: 4px;
      transform: translateX(-50%);
      width: 82%;
      height: 18px;
      border-radius: 50%;
      background: radial-gradient(ellipse at center, rgba(165, 0, 100, 0.15) 0%, transparent 72%);
      pointer-events: none;
    }

    .mv-safe-wrap {
      position: relative;
      z-index: 2;
      width: 132px;
      height: 132px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .mv-safe-wrap:active { transform: scale(0.94); }
    .mv-safe-wrap svg {
      width: 100%;
      height: 100%;
      display: block;
      overflow: visible;
    }

    .mv-char-wrap {
      position: relative;
      z-index: 3;
      width: 156px;
      height: 156px;
      margin-left: -14px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      cursor: pointer;
    }
    .mv-char-wrap svg {
      width: 100%;
      height: 100%;
      display: block;
      overflow: visible;
    }

    /* ==================== 3. THREE QUICK VAULT ACTIONS ==================== */
    .mv-actions {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 9px;
    }
    .mv-act-btn {
      background: #FFFFFF;
      border: 1px solid rgba(15, 23, 42, 0.06);
      border-radius: 18px;
      padding: 11px 6px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      box-shadow: 0 6px 16px -8px rgba(15, 23, 42, 0.1);
      transition: transform 0.14s ease, border-color 0.18s ease, background 0.18s ease;
    }
    .mv-act-btn:active { transform: scale(0.95); }
    .mv-act-ico {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .mv-act-btn.topup .mv-act-ico  { background: #ECFDF5; color: #059669; }
    .mv-act-btn.ask .mv-act-ico    { background: #F5F3FF; color: #7C3AED; }
    .mv-act-btn.danger .mv-act-ico { background: #FFF1F2; color: #E11D48; }
    .mv-act-btn.relock .mv-act-ico { background: #FDF2F8; color: #A50064; }
    .mv-act-btn span {
      font-size: 11px;
      font-weight: 800;
      color: #1E293B;
      white-space: nowrap;
    }
    .mv-act-btn.danger {
      border-color: rgba(244, 63, 94, 0.22);
      background: linear-gradient(180deg, #FFFFFF 0%, #FFF5F6 100%);
    }
    .mv-act-btn.danger span { color: #BE123C; }

    /* ==================== 4. UNIFIED 3-METRIC LEDGER CARD ==================== */
    .mv-metrics {
      background: #FFFFFF;
      border-radius: 20px;
      padding: 13px 10px;
      border: 1px solid rgba(15, 23, 42, 0.05);
      box-shadow: 0 6px 18px -10px rgba(15, 23, 42, 0.1);
      display: grid;
      grid-template-columns: repeat(3, 1fr);
    }
    .mv-metric {
      text-align: center;
      padding: 0 4px;
      border-right: 1px solid #F1F5F9;
      min-width: 0;
    }
    .mv-metric:last-child { border-right: 0; }
    .mv-metric small {
      display: block;
      font-size: 10px;
      font-weight: 700;
      color: #64748B;
      margin-bottom: 4px;
      white-space: nowrap;
    }
    .mv-metric b {
      display: block;
      font-size: 12px;
      font-weight: 800;
      color: #0F172A;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .mv-metric.accent b { color: #A50064; }

    /* ==================== 5. 7-DAY DISCIPLINE STREAK & TRUST CARD ==================== */
    .mv-streak {
      background: #FFFFFF;
      border-radius: 22px;
      padding: 14px 15px;
      border: 1px solid rgba(15, 23, 42, 0.05);
      box-shadow: 0 8px 20px -10px rgba(15, 23, 42, 0.1);
    }
    .mv-streak-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 11px;
    }
    .mv-streak-top b {
      display: block;
      font-size: 13px;
      font-weight: 800;
      color: #0F172A;
    }
    .mv-streak-top small {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: #64748B;
      margin-top: 1px;
    }
    .mv-trust-badge {
      padding: 5px 10px;
      border-radius: 999px;
      background: linear-gradient(135deg, #FDF2F8, #F5F3FF);
      border: 1px solid rgba(124, 58, 237, 0.18);
      color: #6D28D9;
      font-size: 11.5px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .mv-week {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 6px;
    }
    .mv-day {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .mv-day-dot {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #F1F5F9;
      color: #94A3B8;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 800;
    }
    .mv-day.done .mv-day-dot {
      background: linear-gradient(135deg, #10B981, #059669);
      color: #FFFFFF;
      box-shadow: 0 4px 10px -2px rgba(16, 185, 129, 0.45);
    }
    .mv-day.today .mv-day-dot {
      background: #FDF2F8;
      border: 2px solid #D82D8B;
      color: #A50064;
    }
    .mv-day.broken .mv-day-dot {
      background: #FFE4E6;
      border: 2px solid #F43F5E;
      color: #BE123C;
    }
    .mv-day span {
      font-size: 10px;
      font-weight: 700;
      color: #64748B;
    }
  `;

  const ICONS = {
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    spark: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    chat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    unlock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',
    lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    x: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  /* 2D Vector Safe Illustration matching the exact Duolingo flat-shaded style */
  function buildVectorSafeSVG(isLocked) {
    const statusColor = isLocked ? "#10B981" : "#F43F5E";
    return `
      <svg viewBox="0 0 160 156" xmlns="http://www.w3.org/2000/svg" aria-label="Két sắt Momon">
        <defs>
          <linearGradient id="mv-safe-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#8B5CF6"/>
            <stop offset="55%" stop-color="#6D28D9"/>
            <stop offset="100%" stop-color="#4C1D95"/>
          </linearGradient>
          <linearGradient id="mv-safe-door" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A78BFA"/>
            <stop offset="100%" stop-color="#7C3AED"/>
          </linearGradient>
          <linearGradient id="mv-safe-dial" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <!-- Soft Ground Shadow -->
        <ellipse cx="80" cy="144" rx="52" ry="7" fill="#3B0764" opacity="0.16"/>
        <!-- Feet -->
        <rect x="36" y="130" width="18" height="12" rx="5" fill="#3B0764"/>
        <rect x="106" y="130" width="18" height="12" rx="5" fill="#3B0764"/>
        <!-- Safe Outer Chassis -->
        <rect x="20" y="24" width="120" height="112" rx="24" fill="url(#mv-safe-body)"/>
        <!-- Top Gloss Highlight -->
        <path d="M 38 30 L 122 30" stroke="#DDD6FE" stroke-width="3.5" stroke-linecap="round" opacity="0.4"/>
        <!-- Safe Inner Door -->
        <rect x="33" y="37" width="94" height="86" rx="16" fill="url(#mv-safe-door)" stroke="#DDD6FE" stroke-width="2" stroke-opacity="0.45"/>
        <!-- Door Hinges -->
        <rect x="26" y="50" width="9" height="18" rx="4" fill="#F472B6"/>
        <rect x="26" y="92" width="9" height="18" rx="4" fill="#F472B6"/>
        <!-- Status LED -->
        <circle cx="80" cy="49" r="4.5" fill="${statusColor}" stroke="#FFFFFF" stroke-width="1.6"/>
        <!-- Rotating Combination Dial -->
        <g class="mv-safe-dial">
          <circle cx="80" cy="83" r="24" fill="#3B0764" stroke="#FBCFE8" stroke-width="2.4"/>
          <circle cx="80" cy="83" r="16" fill="url(#mv-safe-dial)"/>
          <circle cx="80" cy="83" r="6" fill="#78350F"/>
          <line x1="80" y1="64" x2="80" y2="73" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
          <line x1="80" y1="93" x2="80" y2="102" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
          <line x1="61" y1="83" x2="70" y2="83" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
          <line x1="90" y1="83" x2="99" y2="83" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
        </g>
        <!-- Decorative Gold Coin Peeking Top -->
        <g class="mv-safe-coin">
          <circle cx="122" cy="24" r="11" fill="#FACC15" stroke="#D97706" stroke-width="2"/>
          <text x="122" y="28.5" text-anchor="middle" fill="#92400E" font-size="11.5" font-weight="900" font-family="system-ui">$</text>
        </g>
      </svg>
    `;
  }

  const fmtVND = (n) => Math.max(0, Math.round(Number(n) || 0)).toLocaleString("vi-VN") + " VND";
  const getS = () => { try { return typeof S !== "undefined" && S ? S : null; } catch (_) { return null; } };

  class MomonVaultController {
    constructor() {
      this.mounted = false;
      this.rig = null;
      this.lastCharId = null;
      this.quoteIdx = 0;
      this.el = {};
    }

    init() {
      if (!document.getElementById("momon-vault-ui-style")) {
        const st = document.createElement("style");
        st.id = "momon-vault-ui-style";
        st.textContent = VAULT_CSS;
        document.head.appendChild(st);
      }

      const screen = document.getElementById("s-vault");
      if (!screen) return;

      this._buildUI(screen);
      this._hookRenderVault();
      this.render();
    }

    _buildUI(screen) {
      if (this.mounted) return;
      this.mounted = true;
      screen.classList.add("mv-pro");

      // Giữ sạch nội dung cũ bên trong #s-vault và thay bằng giao diện Pro đồng nhất
      screen.innerHTML = `
        <header class="mv-hdr">
          <button type="button" class="mv-back" id="mv-btn-back" aria-label="Quay lại">${ICONS.back}</button>
          <div class="mv-hdr-mid">
            <h2 id="vt-name">Két sắt bảo vệ</h2>
            <small id="mv-role-sub">Quỹ dự phòng được khóa an toàn</small>
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <button type="button" class="mv-dir-pill" id="mv-btn-swap" aria-label="Đổi người giữ két">${ICONS.spark}<span>Đổi vai</span></button>
            <button type="button" class="mv-dir-pill" id="mv-btn-director" aria-label="Kịch bản">${ICONS.spark}<span>Kịch bản</span></button>
          </div>
        </header>

        <div class="mv-scroll">
          <!-- 1. Dark-Glass Hero Balance Card -->
          <section class="mv-hero">
            <div class="mv-hero-top">
              <span class="mv-lock-pill" id="mv-lock-pill">
                <i class="mv-lock-dot"></i>
                <span id="mv-lock-text">Đang khóa bảo vệ</span>
              </span>
              <span class="mv-days-badge" id="vt-days">Còn 30 ngày</span>
            </div>
            <div class="mv-balance-block">
              <div class="mv-balance-lbl">Số dư trong két sắt</div>
              <div class="mv-balance-val" id="vt-left">1.500.000 VND</div>
            </div>
            <div class="mv-prog-wrap">
              <div class="mv-prog-track"><div class="mv-prog-fill" id="mv-prog-fill" style="width:88%"></div></div>
              <div class="mv-prog-meta">
                <span id="mv-prog-pct">88% tổng quỹ đang được giữ an toàn</span>
                <span id="mv-total-ref">Tổng: 1.700.000 VND</span>
              </div>
            </div>
          </section>

          <!-- 2. Cohesive 2D Vector Vault + 60fps Character Stage -->
          <section class="mv-stage-card">
            <div class="mv-speech" id="vt-quote">Tiền vẫn nằm im trong két, cứ thế phát huy nhé!</div>
            <div class="mv-scene">
              <div class="mv-floor-glow"></div>
              <div class="mv-safe-wrap" id="mv-safe-slot" role="button" aria-label="Chạm két sắt"></div>
              <div class="mv-char-wrap" id="mv-char-slot" role="button" aria-label="Chạm nhân vật giữ két"></div>
            </div>
          </section>

          <!-- 3. Quick Actions Row -->
          <section class="mv-actions">
            <button type="button" class="mv-act-btn topup" id="mv-act-topup">
              <div class="mv-act-ico">${ICONS.plus}</div>
              <span>Nạp vào két</span>
            </button>
            <button type="button" class="mv-act-btn ask" id="mv-act-ask">
              <div class="mv-act-ico">${ICONS.chat}</div>
              <span>Xin hạn mức</span>
            </button>
            <button type="button" class="mv-act-btn danger" id="mv-act-break">
              <div class="mv-act-ico" id="mv-break-ico">${ICONS.unlock}</div>
              <span id="mv-break-lbl">Mở khẩn cấp</span>
            </button>
          </section>

          <!-- 4. Unified 3-Column Metrics -->
          <section class="mv-metrics">
            <div class="mv-metric">
              <small>Hạn mức ngày</small>
              <b id="vt-cap">200.000 VND</b>
            </div>
            <div class="mv-metric accent">
              <small>Ví chi tiêu</small>
              <b id="vt-my">200.000 VND</b>
            </div>
            <div class="mv-metric">
              <small>Đã chi tháng</small>
              <b id="vt-spent">0 VND</b>
            </div>
          </section>

          <!-- 5. Clean 7-Day Discipline Streak Card -->
          <section class="mv-streak">
            <div class="mv-streak-top">
              <div>
                <b id="mv-streak-title">Chuỗi kỷ luật 3 ngày xanh</b>
                <small id="mv-streak-sub">Giữ vững hạn mức để tăng độ tin cậy</small>
              </div>
              <span class="mv-trust-badge" id="mv-trust-badge">Tin cậy 70%</span>
            </div>
            <div class="mv-week" id="mv-week"></div>
          </section>
        </div>
      `;

      this.el = {
        name: screen.querySelector("#vt-name"),
        roleSub: screen.querySelector("#mv-role-sub"),
        lockPill: screen.querySelector("#mv-lock-pill"),
        lockText: screen.querySelector("#mv-lock-text"),
        days: screen.querySelector("#vt-days"),
        left: screen.querySelector("#vt-left"),
        progFill: screen.querySelector("#mv-prog-fill"),
        progPct: screen.querySelector("#mv-prog-pct"),
        totalRef: screen.querySelector("#mv-total-ref"),
        quote: screen.querySelector("#vt-quote"),
        safeSlot: screen.querySelector("#mv-safe-slot"),
        charSlot: screen.querySelector("#mv-char-slot"),
        actTopup: screen.querySelector("#mv-act-topup"),
        actAsk: screen.querySelector("#mv-act-ask"),
        actBreak: screen.querySelector("#mv-act-break"),
        breakIco: screen.querySelector("#mv-break-ico"),
        breakLbl: screen.querySelector("#mv-break-lbl"),
        cap: screen.querySelector("#vt-cap"),
        my: screen.querySelector("#vt-my"),
        spent: screen.querySelector("#vt-spent"),
        streakTitle: screen.querySelector("#mv-streak-title"),
        streakSub: screen.querySelector("#mv-streak-sub"),
        trustBadge: screen.querySelector("#mv-trust-badge"),
        week: screen.querySelector("#mv-week")
      };

      // Wire buttons
      screen.querySelector("#mv-btn-back").onclick = () => {
        if (typeof window.show === "function") window.show("s-home");
      };

      const swapBtn = screen.querySelector("#mv-btn-swap");
      if (swapBtn) swapBtn.onclick = () => {
        try { localStorage.removeItem("vaultmate_selected_character"); } catch (_) {}
        if (typeof window.show === "function") window.show("s-persona");
        if (typeof window.toast === "function") window.toast("Chọn người giữ két mới nhé");
      };

      screen.querySelector("#mv-btn-director").onclick = () => {
        if (window.MomonRealism && typeof window.MomonRealism.openDirector === "function") {
          window.MomonRealism.openDirector();
        } else if (typeof window.toast === "function") {
          window.toast("Kịch bản thuyết trình đã sẵn sàng");
        }
      };

      this.el.actTopup.onclick = () => {
        if (typeof window.openMoneySheet === "function") window.openMoneySheet("nap");
        else if (window.VaultMateApp && window.VaultMateApp.openMoneySheet) window.VaultMateApp.openMoneySheet("nap");
      };

      this.el.actAsk.onclick = () => {
        if (typeof window.openChat === "function") window.openChat();
      };

      this.el.actBreak.onclick = () => this._handleBreakOrRelock();

      // Interactive safe dial spin + character poke
      this.el.safeSlot.onclick = () => {
        const dial = this.el.safeSlot.querySelector(".mv-safe-dial");
        if (dial && window.gsap) {
          gsap.fromTo(dial, { rotation: 0, svgOrigin: "80 83" }, { rotation: 180, svgOrigin: "80 83", duration: 0.65, ease: "back.out(1.6)" });
        }
        this._cycleQuote();
      };

      this.el.charSlot.onclick = () => {
        if (this.rig && typeof this.rig.tapReaction === "function") this.rig.tapReaction();
        this._cycleQuote();
      };
    }

    _getActiveCharId() {
      const vc = window.__vmCharacter;
      if (vc && vc.characterId) return vc.characterId;
      const s = getS();
      const map = { girlfriend: "ban_gai", wife: "vo", mom: "me", husband: "chong", boyfriend: "ban_trai", secretary: "thu_ky", duck: "con_vit", ba: "ba", co_van: "co_van", meo_than_tai: "meo_than_tai" };
      return (s && map[s.persona]) || "ban_gai";
    }

    _getMood() {
      if (typeof window.currentMood === "function") return window.currentMood();
      return "happy";
    }

    _cycleQuote() {
      const reg = window.VaultMateCharacters;
      const cid = this._getActiveCharId();
      const mood = this._getMood();
      const meta = reg && reg.byId ? reg.byId(cid) : null;
      const lines = (meta && meta.dialogues && meta.dialogues[mood]) || [
        "Tiền vẫn nằm yên trong két, cứ thế phát huy nhé!"
      ];
      this.quoteIdx = (this.quoteIdx + 1) % lines.length;
      this.el.quote.textContent = lines[this.quoteIdx];
      if (window.gsap) {
        gsap.fromTo(this.el.quote, { scale: 0.94, y: 3 }, { scale: 1, y: 0, duration: 0.24, ease: "back.out(2)" });
      }
    }

    async _handleBreakOrRelock() {
      const s = getS();
      const vaultBal = s
        ? Math.max(0, Number(s.vault_locked != null ? s.vault_locked : (s.total_balance || 0) - (s.wallet_allowance || 0)))
        : 0;

      if (vaultBal > 0) {
        if (typeof window.openBreakVaultSheet === "function") window.openBreakVaultSheet();
        return;
      }

      // Két đang trống -> cho phép khóa lại (chuyển phần dư ví > daily_cap về két)
      if (s) {
        const cap = Number(s.daily_cap) || 200000;
        const total = Number(s.total_balance) || 0;
        if (total > cap) {
          s.wallet_allowance = cap;
          s.vault_locked = total - cap;
          s.__vaultBroken = false;
        }
        try {
          if (typeof window.api === "function") await window.api("/api/mode", { on: true });
          if (typeof window.persistLedger === "function") window.persistLedger();
        } catch (_) {}
        if (typeof window.toast === "function") window.toast("Đã khóa két bảo vệ trở lại!");
        if (typeof window.renderHome === "function") window.renderHome();
        this.render();
      }
    }

    render() {
      if (!this.mounted) return;
      const s = getS() || {
        persona_name: "Bạn Gái",
        daily_cap: 200000,
        wallet_allowance: 200000,
        vault_locked: 1500000,
        total_balance: 1700000,
        spent_month: 0
      };

      const cid = this._getActiveCharId();
      const reg = window.VaultMateCharacters;
      const meta = reg && reg.byId ? reg.byId(cid) : null;
      const mood = this._getMood();

      const keeperName = (s.persona_name && s.persona_name !== "?") ? s.persona_name : ((meta && meta.name) || "Momon");
      const wallet = Math.max(0, Number(s.wallet_allowance) || 0);
      const vault = Math.max(0, Number(s.vault_locked != null ? s.vault_locked : (Number(s.total_balance) || 0) - wallet));
      const total = Math.max(wallet + vault, Number(s.total_balance) || 0);
      const cap = Math.max(0, Number(s.daily_cap) || 200000);
      const spentMonth = Math.max(0, Number(s.spent_month) || Number(s.spent_today) || 0);
      const locked = vault > 0 && !s.__vaultBroken;

      const now = new Date();
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const daysLeft = Number(s.days_left) > 0 ? Number(s.days_left) : Math.max(1, lastDay - now.getDate() + 1);
      const pct = total > 0 ? Math.round((vault / total) * 100) : 0;

      // 1. Header & Hero Card
      this.el.name.textContent = "Két do " + keeperName + " giữ";
      this.el.roleSub.textContent = (meta && meta.role) ? meta.role : "Quỹ dự phòng được khóa an toàn";
      this.el.lockPill.classList.toggle("unlocked", !locked);
      this.el.lockText.textContent = locked ? "Đang khóa bảo vệ" : (vault > 0 ? "Vừa mở khẩn cấp" : "Két đang trống");
      this.el.days.textContent = "Còn " + daysLeft + " ngày";
      this.el.left.textContent = fmtVND(vault);
      this.el.progFill.style.width = pct + "%";
      this.el.progPct.textContent = pct + "% tổng quỹ đang nằm trong két";
      this.el.totalRef.textContent = "Tổng: " + fmtVND(total);

      // 2. Vector Safe + Full-body 60fps Rigged Character (NO oval crop!)
      this.el.safeSlot.innerHTML = buildVectorSafeSVG(locked);

      const RigClass = window.MomonCharacterRig || window.VaultPickerRig;
      if (reg && typeof reg.renderSVG === "function") {
        if (this.lastCharId !== cid || !this.el.charSlot.querySelector("svg")) {
          if (this.rig && this.rig.destroy) this.rig.destroy();
          this.rig = null;
          this.lastCharId = cid;
          this.el.charSlot.innerHTML = reg.renderSVG(cid, { instanceKey: "vault-stage", mood });
          const svg = this.el.charSlot.querySelector("svg");
          if (svg && RigClass) {
            this.rig = new RigClass(svg);
            this.rig.setMood(mood);
            if (this.rig.playEntrancePop) this.rig.playEntrancePop();
          }
        } else if (this.rig) {
          this.rig.setMood(mood);
        }
      }

      const lines = (meta && meta.dialogues && meta.dialogues[mood]) || ["Tiền vẫn nằm yên trong két, cứ thế phát huy nhé!"];
      this.el.quote.textContent = lines[0];

      // 3. Break / Relock Toggle Button
      if (vault > 0) {
        this.el.actBreak.className = "mv-act-btn danger";
        this.el.breakIco.innerHTML = ICONS.unlock;
        this.el.breakLbl.textContent = "Mở khẩn cấp";
      } else {
        this.el.actBreak.className = "mv-act-btn relock";
        this.el.breakIco.innerHTML = ICONS.lock;
        this.el.breakLbl.textContent = "Khóa két lại";
      }

      // 4. Unified 3-Column Metrics
      this.el.cap.textContent = fmtVND(cap);
      this.el.my.textContent = fmtVND(wallet);
      this.el.spent.textContent = fmtVND(spentMonth);

      // 5. 7-Day Discipline Streak & Trust Score
      const em = window.MomonEmotion && window.MomonEmotion.getState ? window.MomonEmotion.getState() : null;
      const trust = Math.round((em && em.trustScore != null) ? em.trustScore : 70);
      this.el.trustBadge.textContent = "Tin cậy " + trust + "%";

      const streakDays = Math.max(0, Number(em && em.disciplineStreak) || 0);
      if (s.__vaultBroken || streakDays === 0) {
        this.el.streakTitle.textContent = s.__vaultBroken ? "Chuỗi kỷ luật tạm gián đoạn" : "Bắt đầu chuỗi kỷ luật hôm nay";
        this.el.streakSub.textContent = "Giữ vững hạn mức ngày mai để chuỗi dài hơn";
      } else {
        this.el.streakTitle.textContent = "Chuỗi kỷ luật " + streakDays + " ngày xanh";
        this.el.streakSub.textContent = "Không tiêu lố • Đang duy trì nhịp tài chính rất tốt";
      }

      const dayLabels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
      this.el.week.innerHTML = dayLabels
        .map((lbl, idx) => {
          let cls = "";
          let inner = String(idx + 1);
          if (idx < streakDays) {
            cls = "done";
            inner = ICONS.check;
          } else if (idx === Math.min(streakDays, 6)) {
            cls = s.__vaultBroken ? "broken" : "today";
            inner = s.__vaultBroken ? ICONS.x : "Nay";
          }
          return `<div class="mv-day ${cls}"><div class="mv-day-dot">${inner}</div><span>${lbl}</span></div>`;
        })
        .join("");
    }

    _hookRenderVault() {
      const self = this;
      const origRenderVault = window.renderVault;
      window.renderVault = function () {
        if (typeof origRenderVault === "function") {
          try { origRenderVault.apply(this, arguments); } catch (_) {}
        }
        self.render();
      };

      const origShow = window.show;
      if (typeof origShow === "function" && !origShow.__mvWrapped) {
        const wrapped = function (id) {
          const r = origShow.apply(this, arguments);
          if (id === "s-vault") self.render();
          return r;
        };
        wrapped.__mvWrapped = true;
        window.show = wrapped;
      }
    }
  }

  window.MomonVaultUI = new MomonVaultController();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.MomonVaultUI.init());
  } else {
    window.MomonVaultUI.init();
  }
})();