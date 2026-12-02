
    /**
     * ============================================================================
     * MOMON iOS HOME WIDGET 4×2 (momon-ios-widget.js)
     * Apple iOS 18 Liquid-Glass 2-Panel Widget:
     *  - Left Panel : Daily Allowance Wallet + Progress + 3 Quick Actions
     *                 (Chat Bubble ON/OFF toggle with distinct icons, QR Scan, Spending)
     *  - Right Panel: Cozy Arched Window Portrait synced with selected app character
     *                 & live mood (GSAP 60fps). Tap -> cute reaction (no menu).
     *  - Default ON (chỉ ghi "0" khi user chủ động tắt trong Cài đặt / hồ sơ "Tôi").
     *  - Số liệu & mood lấy trực tiếp từ sổ cái "momon_app_state" (nguồn sự thật),
     *    đồng bộ 2 chiều tức thời qua storage event + BroadcastChannel.
     * ============================================================================
     */
    (function () {
      "use strict";
      if (window.MomonIOSWidget) return;

      const ENABLED_KEY = "momon_ios_widget_enabled"; // "1" = ON (user chủ động bật), unset/"0" = OFF (mặc định TẮT)
      const CHATHEAD_KEY = "momon_chathead_enabled";  // "0" = OFF, default ON ("1")
      const MOTION_KEY = "momon_widget_motion";       // "0" = tắt hiệu ứng động (nhẹ hơn)
      const SNAPSHOT_KEY = "momon_widget_snapshot";
      const LEDGER_KEY = "momon_app_state";           // Nguồn sự thật về ví/chi tiêu
      const SULKING_KEY = "momon_vault_sulking_until"; // Đang dỗi sau phá két

      const DEFAULT_SNAPSHOT = {
        allowance: 200000,
        dailyCap: 200000,
        vaultLocked: 1500000,
        mood: "happy",
        charId: "ban_gai",
        charName: "Bạn Gái"
      };

      const REACTION_LINES = {
        happy: [
          "Đang canh ví siêu kỹ nè!",
          "Hôm nay xài khéo quá nha!",
          "Còn dư nhiều, thưởng tim!",
          "Két sắt vẫn khóa an toàn!"
        ],
        warning: [
          "Khoan chốt đơn nha!",
          "Chú ý thanh hạn mức kìa!",
          "Còn dưới một nửa rồi đó!"
        ],
        angry: [
          "Sắp hết tiền ngày rồi!",
          "Dừng chốt đơn lại ngay!",
          "Hừm! Không mở két đâu!"
        ],
        crying: [
          "Huhu ví về 0đ rồi...",
          "Mai nhớ tiêu chậm lại nha!",
          "Đói quá... hết tiền rồi!"
        ]
      };

      const MOOD_META = {
        happy:   { label: "Vui vẻ",  dot: "#10B981", pillBg: "rgba(16,185,129,0.14)", pillText: "#047857" },
        warning: { label: "Nhắc nhở", dot: "#F59E0B", pillBg: "rgba(245,158,11,0.16)", pillText: "#B45309" },
        angry:   { label: "Giận dỗi", dot: "#F43F5E", pillBg: "rgba(244,63,94,0.16)", pillText: "#BE123C" },
        crying:  { label: "Hết ví",  dot: "#6366F1", pillBg: "rgba(99,102,241,0.16)", pillText: "#4338CA" }
      };

      /* ======================================================================
       * 1. SCOPED LIQUID-GLASS WIDGET & SETTINGS TOGGLE CSS
       * ====================================================================== */
      const WIDGET_CSS = `
        /* --- Widget Outer Container (Fits neatly inside iOS 4×2 empty space) --- */
        .miw-wrap {
          width: 100%;
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Be Vietnam Pro", system-ui, sans-serif;
          transition: opacity 0.34s ease, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .miw-wrap.is-hidden {
          display: none !important;
        }
        .miw-wrap.is-entering {
          animation: miwPopIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes miwPopIn {
          from { opacity: 0; transform: scale(0.92) translateY(10px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }

        /* --- Apple iOS 18 Liquid-Glass Card --- */
        .miw-card {
          position: relative;
          width: 100%;
          height: 162px;
          border-radius: 26px;
          padding: 10px;
          background: linear-gradient(138deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 246, 251, 0.9) 56%, rgba(246, 243, 255, 0.92) 100%);
          backdrop-filter: blur(28px) saturate(165%);
          -webkit-backdrop-filter: blur(28px) saturate(165%);
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow:
            0 18px 38px -12px rgba(15, 23, 42, 0.4),
            0 4px 12px -4px rgba(165, 0, 100, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          display: grid;
          grid-template-columns: 1.24fr 0.96fr;
          gap: 10px;
          overflow: hidden;
        }

        /* ==================== LEFT PANEL: WALLET & 3 QUICK ACTIONS ==================== */
        .miw-left {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-width: 0;
          padding: 2px 0 1px 2px;
        }

        .miw-wallet-top {
          cursor: pointer;
          border-radius: 14px;
          padding: 2px 3px 4px;
          transition: background 0.16s ease, transform 0.14s ease;
        }
        .miw-wallet-top:active {
          transform: scale(0.97);
          background: rgba(216, 45, 139, 0.06);
        }

        .miw-brand-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
        }
        .miw-wallet-id {
          display: flex;
          align-items: center;
          gap: 7px;
          min-width: 0;
        }
        .miw-wallet-ico {
          width: 28px;
          height: 28px;
          border-radius: 9px;
          background: linear-gradient(135deg, #D82D8B 0%, #A50064 62%, #7C3AED 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 5px 12px -3px rgba(165, 0, 100, 0.45);
        }
        .miw-wallet-lbl {
          font-size: 10px;
          font-weight: 800;
          color: #64748B;
          letter-spacing: 0.01em;
          line-height: 1.1;
          white-space: nowrap;
        }
        .miw-keeper-tag {
          font-size: 9.5px;
          font-weight: 800;
          color: #A50064;
          background: #FDF2F8;
          border: 1px solid rgba(216, 45, 139, 0.2);
          padding: 2px 6px;
          border-radius: 999px;
          max-width: 72px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .miw-amt-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 4px;
          margin-top: 5px;
        }
        .miw-amt {
          font-size: 20px;
          font-weight: 900;
          color: #0F172A;
          letter-spacing: -0.03em;
          line-height: 1.08;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .miw-amt.is-low { color: #E11D48; }
        .miw-cap-pct {
          font-size: 9.5px;
          font-weight: 800;
          color: #64748B;
          font-variant-numeric: tabular-nums;
        }

        /* Slim Modern Allowance Progress Bar */
        .miw-bar-track {
          margin-top: 5px;
          width: 100%;
          height: 5px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.08);
          overflow: hidden;
        }
        .miw-bar-fill {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #F59E0B 0%, #D82D8B 65%, #7C3AED 100%);
          transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1), background 0.3s ease;
        }
        .miw-bar-fill.is-warn { background: linear-gradient(90deg, #F59E0B, #F97316); }
        .miw-bar-fill.is-danger { background: linear-gradient(90deg, #F43F5E, #BE123C); }

        /* 3 Tactile MoMo-Style Quick Action Buttons */
        .miw-actions {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
        }
        .miw-act {
          border: 1px solid rgba(15, 23, 42, 0.06);
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.92);
          padding: 6px 2px 5px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          cursor: pointer;
          font-family: inherit;
          box-shadow: 0 3px 8px -3px rgba(15, 23, 42, 0.08);
          transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease, border-color 0.2s ease;
        }
        .miw-act:active { transform: scale(0.91); }

        .miw-act-ico {
          width: 26px;
          height: 26px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.22s ease;
        }
        .miw-act span {
          font-size: 9px;
          font-weight: 800;
          color: #334155;
          line-height: 1.05;
          white-space: nowrap;
        }

        /* Distinct ON vs OFF states for Chat Bubble Button */
        .miw-act.chat-on {
          background: linear-gradient(180deg, #FFF5FA 0%, #FCE7F3 100%);
          border-color: rgba(216, 45, 139, 0.28);
        }
        .miw-act.chat-on .miw-act-ico {
          background: linear-gradient(135deg, #D82D8B, #A50064);
          color: #FFFFFF;
          box-shadow: 0 4px 10px -2px rgba(216, 45, 139, 0.45);
        }
        .miw-act.chat-on span { color: #A50064; }

        .miw-act.chat-off {
          background: #F1F5F9;
          border-color: rgba(148, 163, 184, 0.35);
        }
        .miw-act.chat-off .miw-act-ico {
          background: #CBD5E1;
          color: #475569;
        }
        .miw-act.chat-off span { color: #64748B; }

        .miw-act.qr .miw-act-ico {
          background: linear-gradient(135deg, #FCE7F3, #EDE9FE);
          color: #A50064;
        }
        .miw-act.spend .miw-act-ico {
          background: linear-gradient(135deg, #E0E7FF, #DBEAFE);
          color: #4338CA;
        }

        /* ==================== RIGHT PANEL: COZY ARCHED CHARACTER WINDOW ==================== */
        .miw-win-outer {
          position: relative;
          height: 100%;
          border-radius: 20px;
          padding: 4px;
          background: linear-gradient(160deg, #FFFFFF 0%, #F5ECF6 100%);
          box-shadow:
            inset 0 2px 5px rgba(15, 23, 42, 0.08),
            0 4px 14px -6px rgba(165, 0, 100, 0.22);
          cursor: pointer;
          overflow: hidden;
          transition: transform 0.16s ease;
        }
        .miw-win-outer:active { transform: scale(0.975); }

        .miw-win-pane {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 16px;
          overflow: hidden;
          background: linear-gradient(180deg, #C7E8FF 0%, #FDECF5 68%, #FFF7FA 100%);
          box-shadow: inset 0 5px 14px rgba(15, 23, 42, 0.08);
          transition: background 0.55s ease;
        }
        .miw-win-pane[data-mood="warning"] {
          background: linear-gradient(180deg, #FDE68A 0%, #FEF3C7 55%, #FFFBEB 100%);
        }
        .miw-win-pane[data-mood="angry"] {
          background: linear-gradient(180deg, #FDA4AF 0%, #FFE4E6 58%, #FFF1F2 100%);
        }
        .miw-win-pane[data-mood="crying"] {
          background: linear-gradient(180deg, #A5B4FC 0%, #DDD6FE 58%, #EEF2FF 100%);
        }

        /* Subtle Sunlit Arch Rim & Top Valance Curtain Feel */
        .miw-win-arch {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 4;
          border-radius: 16px;
          border: 2.5px solid rgba(255, 255, 255, 0.85);
          box-shadow: inset 0 0 0 1px rgba(165, 0, 100, 0.06);
        }
        .miw-curtain-l, .miw-curtain-r {
          position: absolute;
          top: -2px;
          width: 24px;
          height: 62px;
          z-index: 4;
          pointer-events: none;
          background: rgba(255, 255, 255, 0.55);
          backdrop-filter: blur(4px);
        }
        .miw-curtain-l {
          left: -2px;
          border-radius: 0 0 22px 0;
        }
        .miw-curtain-r {
          right: -2px;
          border-radius: 0 0 0 22px;
        }

        /* Ambient Sky Glow Behind Character */
        .miw-sky-glow {
          position: absolute;
          left: 50%;
          top: 38%;
          transform: translate(-50%, -50%);
          width: 96px;
          height: 96px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0) 72%);
          pointer-events: none;
          z-index: 1;
        }

        /* Mood Status Micro-Pill (Top Center Inside Window) */
        .miw-mood-pill {
          position: absolute;
          top: 6px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 7;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(8px);
          font-size: 9px;
          font-weight: 800;
          color: #0F172A;
          white-space: nowrap;
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.1);
          pointer-events: none;
        }
        .miw-mood-dot {
          width: 5.5px;
          height: 5.5px;
          border-radius: 50%;
          background: #10B981;
        }

        /* Character Portrait Stage (Peeking Over the Sill!) */
        .miw-char-stage {
          position: absolute;
          left: 50%;
          bottom: 4px;
          transform: translateX(-50%);
          width: 128px;
          height: 122px;
          z-index: 3;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          pointer-events: none;
        }
        .miw-char-stage svg {
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }
        .miw-char-stage.css-idle {
          animation: miwIdleBob 2.4s ease-in-out infinite;
        }
        @keyframes miwIdleBob {
          0%, 100% { transform: translateX(-50%) translateY(0px); }
          50%      { transform: translateX(-50%) translateY(-4px); }
        }

        /* Cozy Rounded Windowsill Ledge at Bottom */
        .miw-sill {
          position: absolute;
          left: -2px;
          right: -2px;
          bottom: 0;
          height: 16px;
          z-index: 6;
          background: linear-gradient(180deg, #FFFFFF 0%, #F1E8F2 100%);
          border-top: 2px solid #FFFFFF;
          box-shadow: 0 -4px 10px rgba(15, 23, 42, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }
        .miw-sill-lbl {
          font-size: 8.5px;
          font-weight: 800;
          color: #64748B;
          letter-spacing: 0.01em;
        }

        /* Mini Floating Reaction Speech Pill on Tap */
        .miw-react-bub {
          position: absolute;
          left: 6px;
          right: 6px;
          top: 24px;
          z-index: 12;
          padding: 5px 7px;
          border-radius: 12px;
          background: rgba(15, 23, 42, 0.9);
          backdrop-filter: blur(8px);
          color: #FFFFFF;
          font-size: 9.5px;
          font-weight: 700;
          text-align: center;
          line-height: 1.28;
          box-shadow: 0 8px 18px rgba(15, 23, 42, 0.28);
          opacity: 0;
          transform: translateY(6px) scale(0.9);
          pointer-events: none;
          transition: opacity 0.2s ease, transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .miw-react-bub.show {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        /* Floating Tap Burst Particles */
        .miw-burst-layer {
          position: absolute;
          inset: 0;
          z-index: 10;
          pointer-events: none;
          overflow: hidden;
        }
        .miw-burst-p {
          position: absolute;
          left: 50%;
          top: 55%;
          font-size: 13px;
          animation: miwBurstFloat 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes miwBurstFloat {
          0%   { transform: translate(-50%, 0) scale(0.5); opacity: 1; }
          100% { transform: translate(calc(-50% + var(--bx)), var(--by)) scale(1.15); opacity: 0; }
        }

        /* ==================== PROFILE / SETTINGS TOGGLE CARD ==================== */
        .miw-set-card {
          background: #FFFFFF;
          border-radius: 20px;
          padding: 13px 14px;
          border: 1px solid rgba(15, 23, 42, 0.08);
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          font-family: -apple-system, BlinkMacSystemFont, "Be Vietnam Pro", system-ui, sans-serif;
        }
        .miw-set-l {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .miw-set-ico {
          width: 36px;
          height: 36px;
          border-radius: 11px;
          background: linear-gradient(135deg, #D82D8B, #7C3AED);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .miw-set-title {
          font-size: 13px;
          font-weight: 800;
          color: #0F172A;
          line-height: 1.25;
        }
        .miw-set-sub {
          font-size: 11px;
          font-weight: 500;
          color: #64748B;
          margin-top: 2px;
          line-height: 1.3;
        }
        .miw-switch {
          position: relative;
          width: 48px;
          height: 28px;
          border-radius: 999px;
          border: 0;
          background: #E2E8F0;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.24s ease;
        }
        .miw-switch.on { background: #34C759; }
        .miw-switch::after {
          content: "";
          position: absolute;
          top: 2px;
          left: 2px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #FFFFFF;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22);
          transition: transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .miw-switch.on::after { transform: translateX(20px); }
      `;

      const ICONS = {
        wallet: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="2.5" y="6" width="18" height="13" rx="3.5" fill="#FFFFFF"/><rect x="14.5" y="10.2" width="7" height="4.6" rx="1.8" fill="#FCE7F3" stroke="#A50064" stroke-width="1.3"/><circle cx="17.5" cy="12.5" r="1.1" fill="#D82D8B"/></svg>',
        chatOn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.5 1.3 4.8 3.4 6.3L4 21l4.4-1.5c1.1.3 2.3.5 3.6.5 5.5 0 10-3.8 10-8.5S17.5 3 12 3z"/></svg>',
        chatOff: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H9"/><path d="m2 2 20 20"/><path d="M8.5 4.2A9.8 9.8 0 0 1 12 3.5c5 0 9 3.6 9 8 0 1.4-.4 2.7-1.1 3.8"/><path d="M5.6 5.6C3.9 7 3 9.1 3 11.5c0 2.2 1.1 4.2 2.9 5.5L4.5 20.5l4-1.4"/></svg>',
        qr: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M15 15h3v3h-3zM20 20h.01M15 20h.01M20 15h.01"/></svg>',
        spend: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>',
        widget: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="4"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="6" y1="9" x2="9" y2="9"/><line x1="6" y1="13" x2="9" y2="13"/></svg>'
      };

      function ensureCSS() {
        if (document.getElementById("momon-ios-widget-css")) return;
        const st = document.createElement("style");
        st.id = "momon-ios-widget-css";
        st.textContent = WIDGET_CSS;
        document.head.appendChild(st);
      }

      const fmtShortVND = (n) => Math.max(0, Math.round(Number(n) || 0)).toLocaleString("vi-VN") + "đ";

      /* ======================================================================
       * 2. SHARED STATE & CROSS-FRAME SYNC
       * ====================================================================== */
      function isEnabled() {
        // Công tắc do người dùng chủ động bật ("1"). Không chặn theo persona ở đây
        // để cả Cài đặt iOS lẫn Hồ sơ Tôi đều bật/tắt được; widget tự ẩn khi chưa
        // có persona ở lớp mount.
        try { return localStorage.getItem(ENABLED_KEY) === "1"; } catch (_) { return false; }
      }

      function isChatheadOn() {
        try { return localStorage.getItem(CHATHEAD_KEY) !== "0"; } catch (_) { return true; }
      }

      // Khi tắt hiệu ứng: bỏ blur nền (tốn GPU nhất), dừng animation và transition.
      function applyMotionPreference() {
        const on = isMotionOn();
        let st = document.getElementById("momon-widget-lite-css");
        if (!on) {
          if (!st) { st = document.createElement("style"); st.id = "momon-widget-lite-css"; document.head.appendChild(st); }
          st.textContent = ".miw-char-stage.css-idle{animation:none!important}"
            + ".miw-root,.miw-root *{transition:none!important;animation:none!important;"
            + "backdrop-filter:none!important;-webkit-backdrop-filter:none!important;will-change:auto!important}";
        } else if (st) st.remove();
        document.documentElement.classList.toggle("momon-widget-lite", !on);
      }

      function isMotionOn() {
        try { return localStorage.getItem(MOTION_KEY) !== "0"; } catch (_) { return true; }
      }

      function setMotion(on) {
        try { localStorage.setItem(MOTION_KEY, on ? "1" : "0"); } catch (_) {}
        applyMotionPreference();
        notifyAll();
        return !!on;
      }

      // Đọc sổ cái "momon_app_state" (nguồn sự thật do iframe app.js ghi).
      function readLedger() {
        try {
          const raw = JSON.parse(localStorage.getItem(LEDGER_KEY) || "null");
          if (raw && typeof raw === "object" && !raw._fresh) return raw;
        } catch (_) {}
        return null;
      }

      function sulkingActive() {
        try {
          const until = Number(localStorage.getItem(SULKING_KEY) || 0);
          return until > Date.now();
        } catch (_) { return false; }
      }

      // Mood suy ra từ ledger: r = spent_today / daily_cap.
      // "Hết ví" (crying) CHỈ khi cap > 0 VÀ spent >= cap VÀ ví thực tế đã cạn.
      function moodFromLedger(led, currentMood) {
        const cap = Number(led.daily_cap) || 0;
        const spent = Number(led.spent_today) || 0;
        const allowance = Number(led.wallet_allowance) || 0;
        if (sulkingActive()) return "angry";
        if (cap <= 0) return allowance > 0 ? "happy" : "warning";
        const r = spent / cap;
        // Chỉ "crying" khi vừa vượt hạn mức VÀ ví thực đã hết tiền — tránh
        // mâu thuẫn "còn 1.350.000đ nhưng Hết ví" do mood cũ trong snapshot.
        if (r >= 1 && allowance <= 0) return "crying";
        if (r >= 0.85 && allowance <= 0) return "crying";
        if (r > 0.8) return "angry";
        if (r > 0.5) return "warning";
        // Cuối cùng, tôn trọng mood nhân vật (emotion-engine) nếu nó không
        // mâu thuẫn với ví còn tiền.
        if (currentMood && MOOD_META[currentMood] && currentMood !== "crying") return currentMood;
        return "happy";
      }

      function getSnapshot() {
        const snap = Object.assign({}, DEFAULT_SNAPSHOT);
        try {
          const saved = JSON.parse(localStorage.getItem(SNAPSHOT_KEY) || "null");
          if (saved && typeof saved === "object") Object.assign(snap, saved);
        } catch (_) {}
        // Ưu tiên TUYỆT ĐỐI số liệu từ sổ cái nếu có (không để snapshot cũ
        // đè ví thật). Snapshot chỉ là bộ nhớ đệm khi app chưa từng chạy.
        const led = readLedger();
        if (led) {
          if (led.wallet_allowance != null) snap.allowance = Number(led.wallet_allowance) || 0;
          if (led.daily_cap != null) snap.dailyCap = Number(led.daily_cap) || 0;
          if (led.vault_locked != null) snap.vaultLocked = Number(led.vault_locked) || 0;
          else if (led.total_balance != null)
            snap.vaultLocked = Math.max(0, (Number(led.total_balance) || 0) - snap.allowance);
          snap.spentToday = Number(led.spent_today) || 0;
          snap.mood = moodFromLedger(led, snap.mood);
        } else {
          snap.spentToday = Number(snap.spentToday) || 0;
        }
        try {
          const vc = JSON.parse(localStorage.getItem("vaultmate_selected_character") || "null");
          if (vc && vc.characterId) {
            snap.charId = vc.characterId;
            if (vc.name) snap.charName = vc.name;
          }
        } catch (_) {}
        return snap;
      }

      const listeners = new Set();
      function notifyAll() {
        listeners.forEach((fn) => { try { fn(); } catch (_) {} });
      }

      function setEnabled(on) {
        const flag = !!on;
        try { localStorage.setItem(ENABLED_KEY, flag ? "1" : "0"); } catch (_) {}
        notifyAll();
        try { window.dispatchEvent(new CustomEvent("momon-widget-toggle", { detail: { enabled: flag } })); } catch (_) {}
        const msg = { type: "MOMON_IOS_WIDGET_TOGGLE", enabled: flag };
        try { if (window.parent && window.parent !== window) window.parent.postMessage(msg, "*"); } catch (_) {}
        try { if (window.top && window.top !== window && window.top !== window.parent) window.top.postMessage(msg, "*"); } catch (_) {}
        try {
          if (window.MomonBus && typeof window.MomonBus.post === "function") {
            window.MomonBus.post("STATE_SYNC", { source: "widget-toggle", enabled: flag });
          } else if (bc) {
            bc.postMessage({ type: "STATE_SYNC", enabled: flag });
          }
        } catch (_) {}
        return flag;
      }

      // Nhận lệnh bật/tắt từ shell hoặc iframe khác (cùng origin localStorage
      // nhưng khác document → storage event không tới, phải dùng postMessage).
      window.addEventListener("message", (e) => {
        const d = e && e.data;
        if (!d || typeof d !== "object") return;
        if (d.type === "MOMON_IOS_WIDGET_TOGGLE") {
          const flag = !!d.enabled;
          try { localStorage.setItem(ENABLED_KEY, flag ? "1" : "0"); } catch (_) {}
          notifyAll();
          try { window.dispatchEvent(new CustomEvent("momon-widget-toggle", { detail: { enabled: flag } })); } catch (_) {}
        }
      });

      function setChathead(on) {
        const flag = !!on;
        try { localStorage.setItem(CHATHEAD_KEY, flag ? "1" : "0"); } catch (_) {}
        notifyAll();

        // Sync directly with any floating chat head inside iOS Launcher or Momon iframe
        const msg = { type: "MOMON_CHATHEAD_TOGGLE", enabled: flag };
        try { window.parent.postMessage(msg, "*"); } catch (_) {}
        try {
          const frame = document.getElementById("momon-iframe");
          if (frame && frame.contentWindow) frame.contentWindow.postMessage(msg, "*");
        } catch (_) {}
        document.querySelectorAll("#chathead, .ios-chathead, #ios-momon-bubble").forEach((el) => {
          el.style.display = flag ? "" : "none";
        });
        window.dispatchEvent(new CustomEvent("momon-chathead-toggle", { detail: { enabled: flag } }));
        return flag;
      }

      function broadcastState() {
        try {
          if (window.MomonBus && typeof window.MomonBus.post === "function") {
            window.MomonBus.post("STATE_SYNC", { source: "widget" });
            return;
          }
          if (bc) bc.postMessage({ type: "STATE_SYNC", ts: Date.now() });
        } catch (_) {}
      }

      function updateSnapshot(partial) {
        const next = Object.assign(getSnapshot(), partial || {});
        // Nếu sổ cái có mặt, KHÔNG bao giờ để snapshot cũ ghi đè ví thật.
        const led = readLedger();
        if (led && partial && typeof partial === "object") {
          if (led.wallet_allowance != null) next.allowance = Number(led.wallet_allowance) || 0;
          if (led.daily_cap != null) next.dailyCap = Number(led.daily_cap) || 0;
          if (led.spent_today != null) next.spentToday = Number(led.spent_today) || 0;
          next.mood = moodFromLedger(led, partial.mood);
        }
        try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(next)); } catch (_) {}
        notifyAll();
        broadcastState();
        return next;
      }

      function triggerDeepLink(target) {
        const payload = { type: "MOMON_WIDGET_DEEPLINK", target };
        try { localStorage.setItem("momon_pending_deeplink", JSON.stringify({ target, ts: Date.now() })); } catch (_) {}

        // If inside iOS Launcher, open Momon app window and forward deep-link into #momon-iframe
        if (typeof window.openApp === "function") {
          window.openApp("momon");
        } else {
          const momonIcon = document.querySelector('[data-open="momon"]');
          if (momonIcon) momonIcon.click();
        }
        setTimeout(() => {
          try {
            const frame = document.getElementById("momon-iframe");
            if (frame && frame.contentWindow) frame.contentWindow.postMessage(payload, "*");
          } catch (_) {}
        }, 280);

        window.dispatchEvent(new CustomEvent("momon-widget-deeplink", { detail: { target } }));
      }

      /* ======================================================================
       * 3. FALLBACK SVG (Used only if character-registry.js hasn't loaded yet)
       * ====================================================================== */
      function buildFallbackSVG(mood) {
        const eyes = mood === "happy"
          ? `<path d="M 79 108 C 82 94 100 94 103 108" fill="none" stroke="#3B0764" stroke-width="3.6" stroke-linecap="round"/><path d="M 117 108 C 120 94 138 94 141 108" fill="none" stroke="#3B0764" stroke-width="3.6" stroke-linecap="round"/>`
          : `<circle cx="91" cy="105" r="10" fill="#FFFFFF"/><circle cx="129" cy="105" r="10" fill="#FFFFFF"/><circle cx="91" cy="105" r="5.5" fill="#3B0764"/><circle cx="129" cy="105" r="5.5" fill="#3B0764"/>`;
        return `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="28 18 164 156" class="w-full h-full overflow-visible">
            <rect x="78" y="142" width="64" height="36" rx="12" fill="#7C3AED"/>
            <path d="M 54 78 C 54 48 74 38 110 38 C 146 38 166 48 166 78 L 166 134 C 166 144 156 148 144 148 L 76 148 C 64 148 54 144 54 134 Z" fill="#EC4899"/>
            <rect x="66" y="64" width="88" height="76" rx="22" fill="#F9B4B4"/>
            ${eyes}
            <path d="M 101 124 Q 110 132 119 124" fill="none" stroke="#3B0764" stroke-width="3" stroke-linecap="round"/>
          </svg>
        `;
      }

      /* ======================================================================
       * 4. MOUNT 4×2 WIDGET INTO iOS HOME SCREEN SLOT
       * ====================================================================== */
      function mountWidget(slotEl) {
        ensureCSS();
        const host = slotEl || document.getElementById("momon-ios-widget-slot");
        if (!host) return null;

        let wrap = host.querySelector("#momon-ios-widget");
        if (!wrap) {
          wrap = document.createElement("div");
          wrap.id = "momon-ios-widget";
          wrap.className = "miw-wrap";
          wrap.innerHTML = `
            <div class="miw-card">
              <!-- LEFT HALF: DAILY WALLET + PROGRESS + 3 QUICK ACTIONS -->
              <div class="miw-left">
                <div class="miw-wallet-top" id="miw-wallet-btn" role="button" tabindex="0" title="Mở Ví Momon">
                  <div class="miw-brand-row">
                    <div class="miw-wallet-id">
                      <div class="miw-wallet-ico">${ICONS.wallet}</div>
                      <span class="miw-wallet-lbl">Ví hôm nay</span>
                    </div>
                    <span class="miw-keeper-tag" id="miw-keeper-tag">Bạn Gái</span>
                  </div>
                  <div class="miw-amt-row">
                    <div class="miw-amt" id="miw-amt">200.000đ</div>
                    <span class="miw-cap-pct" id="miw-pct">100%</span>
                  </div>
                  <div class="miw-bar-track"><div class="miw-bar-fill" id="miw-bar" style="width:100%"></div></div>
                </div>

                <div class="miw-actions">
                  <button type="button" class="miw-act chat-on" id="miw-btn-chat" aria-label="Bật tắt bóng chat">
                    <div class="miw-act-ico" id="miw-chat-ico">${ICONS.chatOn}</div>
                    <span id="miw-chat-lbl">Bóng chat</span>
                  </button>
                  <button type="button" class="miw-act qr" id="miw-btn-qr" aria-label="Quét QR">
                    <div class="miw-act-ico">${ICONS.qr}</div>
                    <span>Quét QR</span>
                  </button>
                  <button type="button" class="miw-act spend" id="miw-btn-spend" aria-label="Quản lý chi tiêu">
                    <div class="miw-act-ico">${ICONS.spend}</div>
                    <span>Chi tiêu</span>
                  </button>
                </div>
              </div>

              <!-- RIGHT HALF: COZY ARCHED CHARACTER WINDOW -->
              <div class="miw-win-outer" id="miw-win-tap" role="button" tabindex="0" aria-label="Chạm nhân vật để tương tác">
                <div class="miw-win-pane" id="miw-win-pane" data-mood="happy">
                  <div class="miw-sky-glow"></div>
                  <div class="miw-curtain-l"></div>
                  <div class="miw-curtain-r"></div>
                  <div class="miw-win-arch"></div>

                  <div class="miw-mood-pill" id="miw-mood-pill">
                    <span class="miw-mood-dot" id="miw-mood-dot"></span>
                    <span id="miw-mood-txt">Vui vẻ</span>
                  </div>

                  <div class="miw-react-bub" id="miw-react-bub">Đang canh ví siêu kỹ nè!</div>
                  <div class="miw-burst-layer" id="miw-burst"></div>

                  <div class="miw-char-stage" id="miw-char-stage"></div>

                  <div class="miw-sill">
                    <span class="miw-sill-lbl">Chạm để tương tác</span>
                  </div>
                </div>
              </div>
            </div>
          `;
          host.innerHTML = "";
          host.appendChild(wrap);
        }

        const els = {
          amt: wrap.querySelector("#miw-amt"),
          pct: wrap.querySelector("#miw-pct"),
          bar: wrap.querySelector("#miw-bar"),
          keeperTag: wrap.querySelector("#miw-keeper-tag"),
          btnChat: wrap.querySelector("#miw-btn-chat"),
          chatIco: wrap.querySelector("#miw-chat-ico"),
          chatLbl: wrap.querySelector("#miw-chat-lbl"),
          winPane: wrap.querySelector("#miw-win-pane"),
          moodDot: wrap.querySelector("#miw-mood-dot"),
          moodTxt: wrap.querySelector("#miw-mood-txt"),
          charStage: wrap.querySelector("#miw-char-stage"),
          reactBub: wrap.querySelector("#miw-react-bub"),
          burst: wrap.querySelector("#miw-burst")
        };

        let rig = null;
        let lastCharId = null;
        let lastMood = null;
        let reactTimer = null;
        let lineIdx = 0;

        function ensureCharacterRegistry() {
          if (window.VaultMateCharacters || document.getElementById("miw-char-reg-loader")) return;
          const sc = document.createElement("script");
          sc.id = "miw-char-reg-loader";
          sc.src = "/momo/assets/character-registry.js?v=20261201anim";
          sc.onload = () => {
            lastCharId = null;
            render();
          };
          document.head.appendChild(sc);
        }

        function mountPortrait(charId, mood) {
          ensureCharacterRegistry();
          const reg = window.VaultMateCharacters;
          const RigClass = window.MomonCharacterRig || window.VaultPickerRig;

          if (lastCharId !== charId || !els.charStage.querySelector("svg")) {
            if (rig && rig.destroy) rig.destroy();
            rig = null;
            lastCharId = charId;

            if (reg && typeof reg.renderSVG === "function") {
              els.charStage.innerHTML = reg.renderSVG(charId, { instanceKey: "ios-widget", mood });
              const svg = els.charStage.querySelector("svg");
              if (svg) {
                // Frame cleanly as upper-body portrait peeking over windowsill
                svg.setAttribute("viewBox", "24 16 172 158");
                if (RigClass && window.gsap) {
                  els.charStage.classList.remove("css-idle");
                  rig = new RigClass(svg);
                  rig.setMood(mood);
                } else {
                  els.charStage.classList.add("css-idle");
                }
              }
            } else {
              els.charStage.innerHTML = buildFallbackSVG(mood);
              els.charStage.classList.add("css-idle");
            }
          } else if (lastMood !== mood) {
            if (rig && typeof rig.setMood === "function") {
              rig.setMood(mood);
            } else if (!reg) {
              els.charStage.innerHTML = buildFallbackSVG(mood);
            }
          }
          lastMood = mood;
        }

        function spawnBurst(mood) {
          const glyphs = mood === "happy" ? ["✦", "♥", "★"] : mood === "crying" ? ["💧", "•", "💧"] : mood === "angry" ? ["💢", "!", "✦"] : ["?", "✦", "•"];
          const colors = mood === "happy" ? ["#EC4899", "#F59E0B", "#8B5CF6"] : mood === "crying" ? ["#38BDF8", "#818CF8", "#60A5FA"] : ["#F43F5E", "#F59E0B", "#FB7185"];
          els.burst.innerHTML = "";
          for (let i = 0; i < 6; i++) {
            const p = document.createElement("span");
            p.className = "miw-burst-p";
            p.textContent = glyphs[i % glyphs.length];
            p.style.color = colors[i % colors.length];
            p.style.setProperty("--bx", ((i - 2.5) * 20 + (Math.random() - 0.5) * 14).toFixed(0) + "px");
            p.style.setProperty("--by", (-36 - Math.random() * 44).toFixed(0) + "px");
            els.burst.appendChild(p);
          }
        }

        function reactInWindow() {
          const snap = getSnapshot();
          const mood = MOOD_META[snap.mood] ? snap.mood : "happy";

          // Animate character bounce (strictly NO menu popup!)
          if (rig && typeof rig.tapReaction === "function") {
            rig.tapReaction();
          } else if (window.gsap) {
            gsap.fromTo(els.charStage, { scaleY: 0.88, scaleX: 1.12 }, { scaleY: 1, scaleX: 1, duration: 0.45, ease: "elastic.out(1.2, 0.45)" });
          }

          spawnBurst(mood);

          const lines = REACTION_LINES[mood] || REACTION_LINES.happy;
          lineIdx = (lineIdx + 1) % lines.length;
          els.reactBub.textContent = lines[lineIdx];
          els.reactBub.classList.add("show");
          clearTimeout(reactTimer);
          reactTimer = setTimeout(() => els.reactBub.classList.remove("show"), 2000);

          window.dispatchEvent(new CustomEvent("momon-widget-react", { detail: { charId: snap.charId, mood, line: lines[lineIdx] } }));
        }

        function render() {
          const on = isEnabled();
          const wasHidden = wrap.classList.contains("is-hidden");
          wrap.classList.toggle("is-hidden", !on);
          if (!on) return;
          if (wasHidden) {
            wrap.classList.remove("is-entering");
            void wrap.offsetWidth;
            wrap.classList.add("is-entering");
          }

          const snap = getSnapshot();
          // Tỷ lệ ví còn lại trên hạn mức ngày — tính từ số liệu thật trong
          // sổ cái (spent_today + wallet_allowance), KHÔNG hardcode 100%.
          const capRaw = Number(snap.dailyCap) || 0;
          const cap = Math.max(1, capRaw);
          const amt = Math.max(0, Number(snap.allowance) || 0);
          const spent = Math.max(0, Number(snap.spentToday) || 0);
          // Nếu ledger có spent_today, dùng cap - spent để phản ánh đúng mức
          // đã chi; nếu không, dùng trực tiếp allowance. Luôn kẹp [0, 100].
          const remain = capRaw > 0 && spent > 0
            ? Math.min(amt, Math.max(0, cap - spent))
            : amt;
          const pct = Math.max(0, Math.min(100, Math.round((remain / cap) * 100)));
          const mood = MOOD_META[snap.mood] ? snap.mood : "happy";
          const mInfo = MOOD_META[mood];

          // Left panel updates
          els.amt.textContent = fmtShortVND(amt);
          els.amt.classList.toggle("is-low", pct <= 25);
          els.pct.textContent = pct + "%";
          els.keeperTag.textContent = snap.charName || "Momon";
          els.bar.style.width = pct + "%";
          els.bar.className = "miw-bar-fill" + (pct <= 25 ? " is-danger" : pct <= 55 ? " is-warn" : "");

          // Chathead Toggle Button (Distinct Icon + Color for ON vs OFF)
          const chOn = isChatheadOn();
          els.btnChat.className = "miw-act " + (chOn ? "chat-on" : "chat-off");
          els.chatIco.innerHTML = chOn ? ICONS.chatOn : ICONS.chatOff;
          els.chatLbl.textContent = chOn ? "Bóng chat" : "Đang tắt";

          // Right panel window mood & portrait
          els.winPane.setAttribute("data-mood", mood);
          els.moodDot.style.background = mInfo.dot;
          els.moodTxt.textContent = mInfo.label;

          mountPortrait(snap.charId || "ban_gai", mood);
        }

        // Bind Actions
        wrap.querySelector("#miw-wallet-btn").onclick = () => triggerDeepLink("home");
        wrap.querySelector("#miw-btn-qr").onclick = () => triggerDeepLink("quet-qr");
        wrap.querySelector("#miw-btn-spend").onclick = () => triggerDeepLink("chi-tieu");
        els.btnChat.onclick = () => setChathead(!isChatheadOn());
        wrap.querySelector("#miw-win-tap").onclick = reactInWindow;

        listeners.add(render);
        render();
        return { refresh: render };
      }

      /* ======================================================================
       * 5. MOUNT SETTINGS TOGGLE CARD (FOR PROFILE "TÔI" & iOS SETTINGS)
       * ====================================================================== */
      function mountSettingsToggle(containerEl) {
        ensureCSS();
        if (!containerEl) return null;

        const card = document.createElement("div");
        card.id = "momon-ios-widget-toggle-card";
        card.className = "miw-set-card";
        card.innerHTML = `
          <div class="miw-set-l">
            <div class="miw-set-ico">${ICONS.widget}</div>
            <div style="min-width:0">
              <div class="miw-set-title">Widget Momon màn hình chính iOS</div>
              <div class="miw-set-sub" id="miw-set-sub">Hiện ví hôm nay, lối tắt &amp; cửa sổ nhân vật</div>
            </div>
          </div>
          <button type="button" class="miw-switch" id="miw-set-sw" aria-label="Bật tắt Widget Momon"></button>
        `;
        containerEl.innerHTML = "";
        containerEl.appendChild(card);

        const sw = card.querySelector("#miw-set-sw");
        const sub = card.querySelector("#miw-set-sub");

        function sync() {
          const on = isEnabled();
          sw.classList.toggle("on", on);
          sub.textContent = on
            ? "Đang hiển thị ở khoảng trống đáy màn hình chính"
            : "Đang tắt • Bật để ghim ví nhanh & cửa sổ nhân vật";
        }

        sw.onclick = () => setEnabled(!isEnabled());
        listeners.add(sync);
        sync();
        return { refresh: sync };
      }

      /* ======================================================================
       * 6. GLOBAL LISTENERS & AUTO-MOUNT
       * ====================================================================== */
      // Kênh đồng bộ 2 chiều tức thời với iframe app.js / tab khác (không cần poll).
      // Ưu tiên momon-bus.js (nếu trang có nạp); nếu không, tự mở BroadcastChannel.
      let bc = null;
      if (window.MomonBus && typeof window.MomonBus.subscribe === "function") {
        window.MomonBus.subscribe(() => notifyAll());
      } else {
        try { if (window.BroadcastChannel) bc = new BroadcastChannel("momon_widget_bus"); } catch (_) {}
      }

      window.addEventListener("storage", (e) => {
        if ([ENABLED_KEY, CHATHEAD_KEY, SNAPSHOT_KEY, LEDGER_KEY, SULKING_KEY, MOTION_KEY, "vaultmate_selected_character"].includes(e.key)) {
          notifyAll();
        }
      });

      // App / tab khác vừa ghi sổ cái -> phát STATE_SYNC để mọi widget tự vẽ lại.
      if (bc) bc.onmessage = () => notifyAll();

      // Nguồn sự thật đổi (mở khoá / phá két / chi tiêu) ngay trong trang này.
      window.addEventListener("momon-widget-sync-state", () => notifyAll());

      window.addEventListener("message", (e) => {
        const d = e && e.data;
        if (!d || typeof d !== "object") return;
        if (d.type === "MOMON_WIDGET_SYNC_STATE" && d.snapshot) {
          updateSnapshot(d.snapshot);
          broadcastState();
        } else if (d.type === "MOMON_CHATHEAD_TOGGLE") {
          try { localStorage.setItem(CHATHEAD_KEY, d.enabled ? "1" : "0"); } catch (_) {}
          notifyAll();
        }
      });

      window.MomonIOSWidget = {
        isEnabled,
        setEnabled,
        isChatheadOn,
        setChathead,
        isMotionOn,
        setMotion,
        getSnapshot,
        updateSnapshot,
        mountWidget,
        mountSettingsToggle
      };

      function autoInit() {
        const slot = document.getElementById("momon-ios-widget-slot");
        if (slot) mountWidget(slot);

        const profileScroll = document.getElementById("profile-scroll");
        if (profileScroll && !document.getElementById("momon-ios-widget-toggle-card")) {
          const holder = document.createElement("div");
          holder.id = "miw-profile-holder";
          const linkedSec = document.getElementById("linked-apps-section");
          if (linkedSec && linkedSec.parentNode === profileScroll) {
            profileScroll.insertBefore(holder, linkedSec);
          } else {
            profileScroll.appendChild(holder);
          }
          mountSettingsToggle(holder);
        }
      }

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", autoInit);
      } else {
        autoInit();
      }
    })();
  