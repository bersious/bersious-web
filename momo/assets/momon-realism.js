/* ==========================================================================
   MOMON REALISM ENGINE (momon-realism.js)
   Self-contained fintech-grade upgrade module (CSS + JS in 1 file).
   Includes:
   1. Web Audio API Micro-SFX & Haptics (zero external MP3 dependencies)
   2. AI Anti-Scam 3-Step Threat Radar (real-time visual risk scoring)
   3. Biometric FaceID + 6-Digit PIN Verification Bottom Sheet
   4. iOS-style Bank Push Notification Banner (Biến động số dư)
   5. Real High-DPI Canvas PNG Exporter (Biên lai & VietQR) + QR Themes
   6. Vault Discipline Streak Card + Hidden Presenter Demo Director
   ========================================================================== */
(function () {
  "use strict";
  if (window.MomonRealism) return;

  const SFX_MUTE_KEY = "momon_sfx_muted";

  /* ==================== 1. SCOPED FINTECH STYLESHEET ==================== */
  const REALISM_CSS = `
    /* --- iOS Bank Push Notification Banner (đồng bộ chuẩn spring iOS 18 với shell) --- */
    .mr-push-banner {
      position: absolute;
      left: 10px;
      right: 10px;
      top: 52px;
      z-index: 96;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(24px) saturate(180%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.92);
      border-radius: 22px;
      padding: 11px 12px;
      box-shadow: 0 18px 42px -12px rgba(15, 23, 42, 0.30), 0 0 0 1px rgba(15, 23, 42, 0.05);
      display: flex;
      align-items: center;
      gap: 11px;
      transform: translate3d(0, -135%, 0) scale(0.94);
      opacity: 0;
      pointer-events: none;
      transition: transform 0.46s cubic-bezier(0.22, 1.12, 0.36, 1), opacity 0.24s ease;
      font-family: "Be Vietnam Pro", system-ui, -apple-system, sans-serif;
      cursor: pointer;
      will-change: transform, opacity;
    }
    .mr-push-banner.show {
      transform: translate3d(0, 0, 0) scale(1);
      opacity: 1;
      pointer-events: auto;
    }
    body.is-mobile-portrait .mr-push-banner {
      top: calc(10px + env(safe-area-inset-top, 0px));
    }
    @media (max-width: 540px) and (orientation: portrait) {
      .mr-push-banner {
        top: calc(10px + env(safe-area-inset-top, 0px));
      }
    }
    .mr-push-ico {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      flex: 0 0 38px;
      background: linear-gradient(135deg, #A50064 0%, #D82D8B 55%, #7C3AED 100%);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 6px 14px -4px rgba(165, 0, 100, 0.45);
    }
    .mr-push-banner.tone-danger .mr-push-ico {
      background: linear-gradient(135deg, #E11D48 0%, #9F1239 100%);
    }
    .mr-push-banner.tone-success .mr-push-ico {
      background: linear-gradient(135deg, #059669 0%, #10B981 100%);
    }
    .mr-push-body {
      flex: 1;
      min-width: 0;
    }
    .mr-push-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 2px;
    }
    .mr-push-app {
      font-size: 11px;
      font-weight: 800;
      color: #A50064;
      letter-spacing: 0.01em;
    }
    .mr-push-banner.tone-danger .mr-push-app { color: #BE123C; }
    .mr-push-banner.tone-success .mr-push-app { color: #047857; }
    .mr-push-time {
      font-size: 10px;
      font-weight: 600;
      color: #94A3B8;
    }
    .mr-push-title {
      font-size: 13px;
      font-weight: 800;
      color: #0F172A;
      line-height: 1.3;
      font-variant-numeric: tabular-nums;
    }
    .mr-push-desc {
      font-size: 11.5px;
      font-weight: 500;
      color: #475569;
      line-height: 1.35;
      margin-top: 2px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* --- Overlay Scrim for Radar / Auth / Director --- */
    .mr-overlay {
      position: absolute;
      inset: 0;
      z-index: 92;
      background: rgba(15, 23, 42, 0.56);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.24s ease;
      font-family: "Be Vietnam Pro", system-ui, -apple-system, sans-serif;
    }
    .mr-overlay.open {
      opacity: 1;
      pointer-events: auto;
    }
    .mr-overlay.align-bottom {
      align-items: flex-end;
      padding: 0;
    }

    /* --- AI Anti-Scam Threat Radar Card --- */
    .mr-radar-card {
      width: 100%;
      max-width: 336px;
      background: linear-gradient(165deg, #16102B 0%, #0F172A 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 26px;
      padding: 20px 18px 18px;
      color: #FFFFFF;
      box-shadow: 0 28px 60px -12px rgba(0, 0, 0, 0.65);
      transform: scale(0.92) translateY(10px);
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mr-overlay.open .mr-radar-card {
      transform: scale(1) translateY(0);
    }
    .mr-radar-ring {
      position: relative;
      width: 72px;
      height: 72px;
      margin: 0 auto 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .mr-radar-pulse {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 2px solid rgba(216, 45, 139, 0.55);
      animation: mrRadarPing 1.3s ease-out infinite;
    }
    .mr-radar-spin {
      position: absolute;
      inset: 4px;
      border-radius: 50%;
      border: 2.5px solid transparent;
      border-top-color: #EC4899;
      border-right-color: #8B5CF6;
      animation: mrSpin 0.85s linear infinite;
    }
    .mr-radar-card.is-safe .mr-radar-spin {
      border-color: #10B981;
      animation: none;
    }
    .mr-radar-card.is-safe .mr-radar-pulse {
      border-color: rgba(16, 185, 129, 0.5);
    }
    .mr-radar-card.is-danger .mr-radar-spin {
      border-color: #F43F5E;
      animation: none;
    }
    .mr-radar-card.is-danger .mr-radar-pulse {
      border-color: rgba(244, 63, 94, 0.7);
    }
    .mr-radar-core {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #F472B6;
      transition: background 0.25s ease, color 0.25s ease;
    }
    .mr-radar-card.is-safe .mr-radar-core {
      background: rgba(16, 185, 129, 0.2);
      color: #34D399;
    }
    .mr-radar-card.is-danger .mr-radar-core {
      background: rgba(244, 63, 94, 0.24);
      color: #FB7185;
    }
    @keyframes mrRadarPing {
      0% { transform: scale(0.85); opacity: 0.9; }
      100% { transform: scale(1.38); opacity: 0; }
    }
    @keyframes mrSpin {
      to { transform: rotate(360deg); }
    }
    .mr-radar-title {
      text-align: center;
      font-size: 15px;
      font-weight: 800;
      letter-spacing: -0.01em;
    }
    .mr-radar-sub {
      text-align: center;
      font-size: 11.5px;
      color: #94A3B8;
      margin: 3px 0 14px;
    }
    .mr-radar-steps {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .mr-rstep {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 11px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.06);
      font-size: 12px;
      font-weight: 600;
      color: #CBD5E1;
      transition: all 0.24s ease;
    }
    .mr-rstep-dot {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      flex: 0 0 20px;
      background: rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #94A3B8;
    }
    .mr-rstep.scanning {
      border-color: rgba(236, 72, 153, 0.45);
      background: rgba(236, 72, 153, 0.12);
      color: #FFFFFF;
    }
    .mr-rstep.pass {
      border-color: rgba(16, 185, 129, 0.35);
      background: rgba(16, 185, 129, 0.12);
      color: #ECFDF5;
    }
    .mr-rstep.pass .mr-rstep-dot {
      background: #10B981;
      color: #FFFFFF;
    }
    .mr-rstep.fail {
      border-color: rgba(244, 63, 94, 0.55);
      background: rgba(244, 63, 94, 0.18);
      color: #FFE4E6;
    }
    .mr-rstep.fail .mr-rstep-dot {
      background: #F43F5E;
      color: #FFFFFF;
    }
    .mr-radar-score {
      margin-top: 13px;
      padding: 9px 12px;
      border-radius: 13px;
      background: rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      font-weight: 700;
      color: #CBD5E1;
    }
    .mr-score-pill {
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      background: rgba(148, 163, 184, 0.2);
      color: #E2E8F0;
    }
    .mr-radar-card.is-safe .mr-score-pill {
      background: rgba(16, 185, 129, 0.22);
      color: #6EE7B7;
    }
    .mr-radar-card.is-danger .mr-score-pill {
      background: rgba(244, 63, 94, 0.28);
      color: #FDA4AF;
    }

    /* --- Biometric FaceID + 6-Digit PIN Bottom Sheet --- */
    .mr-auth-sheet {
      width: 100%;
      background: #FFFFFF;
      border-radius: 28px 28px 0 0;
      padding: 12px 18px calc(18px + env(safe-area-inset-bottom, 8px));
      box-shadow: 0 -18px 46px rgba(15, 23, 42, 0.3);
      transform: translateY(100%);
      transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mr-overlay.open .mr-auth-sheet {
      transform: translateY(0);
    }
    .mr-grabber {
      width: 42px;
      height: 4px;
      border-radius: 999px;
      background: #E2E8F0;
      margin: 0 auto 12px;
    }
    .mr-auth-hdr {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .mr-auth-hdr-l {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      font-weight: 800;
      color: #0F172A;
    }
    .mr-auth-hdr-l span {
      width: 28px;
      height: 28px;
      border-radius: 9px;
      background: #FDF2F8;
      color: #D82D8B;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .mr-close-x {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 0;
      background: #F1F5F9;
      color: #475569;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .mr-tx-summary {
      background: linear-gradient(135deg, #FDF2F8 0%, #F5F3FF 100%);
      border: 1px solid rgba(216, 45, 139, 0.14);
      border-radius: 18px;
      padding: 12px 14px;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .mr-tx-sum-l {
      min-width: 0;
    }
    .mr-tx-sum-l small {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: #64748B;
    }
    .mr-tx-sum-l b {
      display: block;
      font-size: 13.5px;
      font-weight: 800;
      color: #0F172A;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .mr-tx-sum-amt {
      font-size: 16.5px;
      font-weight: 900;
      color: #A50064;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .mr-auth-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      background: #F1F5F9;
      border-radius: 14px;
      padding: 4px;
      margin-bottom: 14px;
    }
    .mr-auth-tab {
      border: 0;
      border-radius: 11px;
      padding: 8px;
      font-size: 12px;
      font-weight: 700;
      color: #64748B;
      background: transparent;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .mr-auth-tab.on {
      background: #FFFFFF;
      color: #0F172A;
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
    }

    /* FaceID Scanner Visual */
    .mr-faceid-box {
      padding: 10px 0 8px;
      text-align: center;
    }
    .mr-faceid-ring {
      position: relative;
      width: 92px;
      height: 92px;
      margin: 0 auto 12px;
      border-radius: 28px;
      background: linear-gradient(145deg, #FDF2F8, #EEF2FF);
      border: 2px solid rgba(216, 45, 139, 0.22);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #A50064;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.28s ease;
    }
    .mr-faceid-ring.scanning::after {
      content: "";
      position: absolute;
      left: 8px;
      right: 8px;
      top: 10px;
      height: 3px;
      border-radius: 99px;
      background: linear-gradient(90deg, transparent, #D82D8B, #7C3AED, transparent);
      box-shadow: 0 0 12px rgba(216, 45, 139, 0.8);
      animation: mrFaceSweep 0.85s ease-in-out infinite alternate;
    }
    .mr-faceid-ring.verified {
      background: #ECFDF5;
      border-color: #10B981;
      color: #059669;
      transform: scale(1.06);
      box-shadow: 0 10px 28px -6px rgba(16, 185, 129, 0.45);
    }
    @keyframes mrFaceSweep {
      from { transform: translateY(0); }
      to { transform: translateY(68px); }
    }
    .mr-faceid-status {
      font-size: 13px;
      font-weight: 700;
      color: #334155;
      margin-bottom: 10px;
    }
    .mr-faceid-ring.verified + .mr-faceid-status {
      color: #059669;
    }
    .mr-primary-btn {
      width: 100%;
      height: 48px;
      border: 0;
      border-radius: 16px;
      background: linear-gradient(115deg, #A50064 0%, #D82D8B 52%, #7C3AED 100%);
      color: #FFFFFF;
      font-size: 13.5px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 10px 22px -6px rgba(165, 0, 100, 0.45);
      transition: transform 0.14s ease;
    }
    .mr-primary-btn:active {
      transform: scale(0.97);
    }

    /* 6-Digit PIN Pad */
    .mr-pin-dots {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin: 4px 0 14px;
    }
    .mr-pin-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 2px solid #CBD5E1;
      background: transparent;
      transition: all 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .mr-pin-dot.filled {
      border-color: #D82D8B;
      background: #D82D8B;
      transform: scale(1.14);
    }
    .mr-pin-dot.ok {
      border-color: #10B981;
      background: #10B981;
    }
    .mr-keypad {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .mr-key {
      height: 46px;
      border: 1px solid #E2E8F0;
      border-radius: 14px;
      background: #F8FAFC;
      color: #0F172A;
      font-size: 18px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.1s ease, background 0.15s ease;
    }
    .mr-key:active {
      transform: scale(0.92);
      background: #FDF2F8;
      border-color: #F472B6;
    }
    .mr-key.sub {
      font-size: 12px;
      font-weight: 700;
      color: #64748B;
      background: #FFFFFF;
    }

    /* --- Vault Discipline Streak Card --- */
    .mr-streak-card {
      background: linear-gradient(135deg, #1E1B4B 0%, #4C1D95 58%, #A50064 100%);
      color: #FFFFFF;
      border-radius: 20px;
      padding: 14px 16px;
      margin-bottom: 12px;
      box-shadow: 0 12px 26px -10px rgba(76, 29, 149, 0.5);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .mr-streak-l small {
      display: block;
      font-size: 10.5px;
      font-weight: 700;
      color: #FBCFE8;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .mr-streak-l b {
      display: block;
      font-size: 15.5px;
      font-weight: 800;
      margin-top: 2px;
    }
    .mr-streak-dots {
      display: flex;
      gap: 5px;
      margin-top: 7px;
    }
    .mr-streak-dots i {
      width: 18px;
      height: 5px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.22);
      display: block;
    }
    .mr-streak-dots i.on {
      background: #34D399;
      box-shadow: 0 0 8px rgba(52, 211, 153, 0.7);
    }
    .mr-streak-btn {
      flex: 0 0 auto;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: rgba(255, 255, 255, 0.14);
      color: #FFFFFF;
      border-radius: 12px;
      padding: 8px 11px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }

    /* --- Presenter Demo Director Sheet --- */
    .mr-dir-sheet {
      width: 100%;
      background: #0F172A;
      color: #FFFFFF;
      border-radius: 28px 28px 0 0;
      padding: 12px 16px calc(18px + env(safe-area-inset-bottom, 8px));
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      transform: translateY(100%);
      transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mr-overlay.open .mr-dir-sheet {
      transform: translateY(0);
    }
    .mr-dir-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .mr-dir-head b {
      font-size: 14.5px;
      font-weight: 800;
    }
    .mr-dir-head small {
      display: block;
      font-size: 11px;
      color: #94A3B8;
    }
    .mr-dir-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .mr-dir-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 11px 13px;
      border-radius: 15px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.06);
      color: #FFFFFF;
      text-align: left;
      cursor: pointer;
      transition: background 0.18s ease, transform 0.12s ease;
    }
    .mr-dir-btn:active {
      transform: scale(0.98);
      background: rgba(216, 45, 139, 0.25);
    }
    .mr-dir-btn b {
      display: block;
      font-size: 12.5px;
      font-weight: 800;
    }
    .mr-dir-btn small {
      display: block;
      font-size: 10.5px;
      color: #94A3B8;
      margin-top: 1px;
    }
    .mr-dir-tag {
      font-size: 10px;
      font-weight: 800;
      padding: 4px 8px;
      border-radius: 999px;
      white-space: nowrap;
      background: rgba(16, 185, 129, 0.2);
      color: #6EE7B7;
    }
    .mr-dir-tag.warn { background: rgba(245, 158, 11, 0.22); color: #FCD34D; }
    .mr-dir-tag.danger { background: rgba(244, 63, 94, 0.24); color: #FDA4AF; }
    .mr-dir-foot {
      margin-top: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 10px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 12px;
      font-weight: 700;
      color: #CBD5E1;
    }
    .mr-toggle {
      padding: 6px 12px;
      border-radius: 999px;
      border: 0;
      background: #10B981;
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }
    .mr-toggle.off {
      background: #475569;
    }
  `;

  function injectStyle() {
    if (document.getElementById("momon-realism-style")) return;
    const st = document.createElement("style");
    st.id = "momon-realism-style";
    st.textContent = REALISM_CSS;
    document.head.appendChild(st);
  }

  /* ==================== 2. WEB AUDIO API SFX & HAPTICS ==================== */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      try {
        this.muted = localStorage.getItem(SFX_MUTE_KEY) === "1";
      } catch (_) {}
    }

    _ensureCtx() {
      if (this.muted) return null;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          this.ctx = new AC();
        }
        if (this.ctx.state === "suspended") this.ctx.resume();
        return this.ctx;
      } catch (_) {
        return null;
      }
    }

    vibrate(pattern) {
      try {
        if (navigator.vibrate) navigator.vibrate(pattern);
      } catch (_) {}
    }

    toggleMute() {
      this.muted = !this.muted;
      try { localStorage.setItem(SFX_MUTE_KEY, this.muted ? "1" : "0"); } catch (_) {}
      if (!this.muted) this.tap();
      return !this.muted;
    }

    _tone(freq, startOffset, duration, type = "sine", gainPeak = 0.06, endFreq = null) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {}
    }

    tap() {
      this._tone(680, 0, 0.045, "triangle", 0.032, 420);
      this.vibrate(8);
    }

    scan() {
      this._tone(1046.5, 0, 0.07, "sine", 0.05);
      this._tone(1396.9, 0.07, 0.09, "sine", 0.045);
      this.vibrate(15);
    }

    faceid() {
      this._tone(784, 0, 0.11, "sine", 0.055);
      this._tone(1046.5, 0.08, 0.16, "sine", 0.065);
      this.vibrate([12, 35, 18]);
    }

    success() {
      this._tone(659.25, 0, 0.14, "sine", 0.06);
      this._tone(880, 0.09, 0.16, "sine", 0.065);
      this._tone(1318.5, 0.18, 0.28, "sine", 0.07);
      this.vibrate([15, 40, 22]);
    }

    alert() {
      this._tone(240, 0, 0.18, "sawtooth", 0.05, 175);
      this._tone(210, 0.2, 0.24, "sawtooth", 0.055, 140);
      this.vibrate([45, 45, 75]);
    }
  }

  /* ==================== 3. HELPERS & SVG ICONS ==================== */
  const ICONS = {
    shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
    alert: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4m0 4h.01"/></svg>',
    checkSm: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    xSm: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    xBtn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    faceid: '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01M12 9v3h-1"/></svg>',
    checkLg: '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    lockSm: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><path d="m18 9-6 6M12 9l6 6"/></svg>',
    bell: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.268 21a2 2 0 0 0 3.464 0m-10.47-5.674A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/></svg>'
  };

  const fmtVND = (n) => Math.max(0, Math.round(Number(n) || 0)).toLocaleString("vi-VN") + " VND";
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function getPhoneHost() {
    return document.getElementById("phone") || document.body;
  }

  function getLedgerState() {
    try {
      return typeof S !== "undefined" && S ? S : null;
    } catch (_) {
      return null;
    }
  }

  function copySafe(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      ta.remove();
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ==================== 4. MAIN REALISM CONTROLLER ==================== */
  class MomonRealismEngine {
    constructor() {
      this.sfx = new SoundEngine();
      this.bannerTimer = null;
      this.bannerEl = null;
      this.qrThemeIdx = 0;
    }

    init() {
      injectStyle();
      this._buildBanner();
      this._bindGlobalMicroTaps();
      this._hookMoveMoney();
      this._hookReceiptAndQR();
      this._mountVaultStreak();
      this._bindDirectorTriggers();
    }

    /* --- 4A. iOS Bank Push Banner --- */
    _buildBanner() {
      const host = getPhoneHost();
      if (!host || document.getElementById("mr-push-banner")) return;
      const b = document.createElement("div");
      b.id = "mr-push-banner";
      b.className = "mr-push-banner";
      b.innerHTML =
        '<div class="mr-push-ico" id="mr-pb-ico">' + ICONS.bell + '</div>' +
        '<div class="mr-push-body">' +
          '<div class="mr-push-top"><span class="mr-push-app" id="mr-pb-app">Momon • Biến động số dư</span><span class="mr-push-time">Vừa xong</span></div>' +
          '<div class="mr-push-title" id="mr-pb-title"></div>' +
          '<div class="mr-push-desc" id="mr-pb-desc"></div>' +
        '</div>';
      b.addEventListener("click", () => this.hideBanner());
      host.appendChild(b);
      this.bannerEl = b;
    }

    pushBanner({ app = "Momon • Biến động số dư", title = "", desc = "", tone = "default", duration = 4200 } = {}) {
      if (!this.bannerEl) this._buildBanner();
      if (!this.bannerEl) return;
      this.bannerEl.className = "mr-push-banner" + (tone !== "default" ? " tone-" + tone : "");
      this.bannerEl.querySelector("#mr-pb-app").textContent = app;
      this.bannerEl.querySelector("#mr-pb-title").textContent = title;
      this.bannerEl.querySelector("#mr-pb-desc").textContent = desc;
      this.bannerEl.querySelector("#mr-pb-ico").innerHTML = tone === "danger" ? ICONS.alert : ICONS.shield;

      clearTimeout(this.bannerTimer);
      requestAnimationFrame(() => this.bannerEl.classList.add("show"));
      this.bannerTimer = setTimeout(() => this.hideBanner(), duration);
    }

    hideBanner() {
      clearTimeout(this.bannerTimer);
      if (this.bannerEl) this.bannerEl.classList.remove("show");
    }

    /* --- 4B. AI Anti-Scam 3-Step Threat Radar --- */
    scanRisk({ amount = 0, payee = "", receiver = {} } = {}) {
      return new Promise((resolve) => {
        const host = getPhoneHost();
        const isScam = !!(receiver && receiver.scam) ||
          /vang chanh|vneid|cong an|lừa đảo|cục thuế|link lạ/i.test(payee || "");

        const ov = document.createElement("div");
        ov.className = "mr-overlay";
        ov.innerHTML =
          '<div class="mr-radar-card" id="mr-radar-card">' +
            '<div class="mr-radar-ring">' +
              '<div class="mr-radar-pulse"></div>' +
              '<div class="mr-radar-spin"></div>' +
              '<div class="mr-radar-core" id="mr-radar-ico">' + ICONS.shield + '</div>' +
            '</div>' +
            '<div class="mr-radar-title" id="mr-radar-title">Momon AI Shield đang kiểm định</div>' +
            '<div class="mr-radar-sub">' + esc(payee || "Tài khoản nhận") + ' • ' + fmtVND(amount) + '</div>' +
            '<div class="mr-radar-steps">' +
              '<div class="mr-rstep" data-rs="0"><span class="mr-rstep-dot">1</span><span>Đối chiếu dữ liệu Anti-Scam &amp; CIC</span></div>' +
              '<div class="mr-rstep" data-rs="1"><span class="mr-rstep-dot">2</span><span>Phân tích bất thường hành vi &amp; khung giờ</span></div>' +
              '<div class="mr-rstep" data-rs="2"><span class="mr-rstep-dot">3</span><span>Xác thực chủ tài khoản &amp; nội dung chuyển</span></div>' +
            '</div>' +
            '<div class="mr-radar-score"><span>Đánh giá rủi ro AI</span><span class="mr-score-pill" id="mr-score-pill">Đang quét...</span></div>' +
          '</div>';

        host.appendChild(ov);
        requestAnimationFrame(() => ov.classList.add("open"));

        const card = ov.querySelector("#mr-radar-card");
        const title = ov.querySelector("#mr-radar-title");
        const ico = ov.querySelector("#mr-radar-ico");
        const pill = ov.querySelector("#mr-score-pill");
        const steps = [0, 1, 2].map((i) => ov.querySelector('[data-rs="' + i + '"]'));

        const setStep = (idx, state) => {
          const el = steps[idx];
          if (!el) return;
          el.classList.remove("scanning", "pass", "fail");
          el.classList.add(state);
          const dot = el.querySelector(".mr-rstep-dot");
          if (state === "pass") dot.innerHTML = ICONS.checkSm;
          else if (state === "fail") dot.innerHTML = ICONS.xSm;
        };

        this.sfx.scan();
        setStep(0, "scanning");

        setTimeout(() => {
          setStep(0, isScam ? "fail" : "pass");
          setStep(1, "scanning");
        }, 280);

        setTimeout(() => {
          setStep(1, "pass");
          setStep(2, "scanning");
        }, 560);

        setTimeout(() => {
          setStep(2, isScam ? "fail" : "pass");
          if (isScam) {
            card.classList.add("is-danger");
            ico.innerHTML = ICONS.alert;
            title.textContent = "Phát hiện dấu hiệu lừa đảo!";
            pill.textContent = "94/100 • Nguy hiểm";
            this.sfx.alert();
          } else {
            card.classList.add("is-safe");
            title.textContent = "Giao dịch an toàn";
            pill.textContent = "06/100 • Tin cậy";
            this.sfx.tap();
          }

          setTimeout(() => {
            ov.classList.remove("open");
            setTimeout(() => {
              ov.remove();
              resolve({ safe: !isScam, score: isScam ? 94 : 6 });
            }, 240);
          }, isScam ? 950 : 480);
        }, 840);
      });
    }

    /* --- 4C. Biometric FaceID + 6-Digit PIN Verification Sheet --- */
    verifyAuth({ amount = 0, payee = "Thanh toán" } = {}) {
      return new Promise((resolve) => {
        const host = getPhoneHost();
        const ov = document.createElement("div");
        ov.className = "mr-overlay align-bottom";
        ov.innerHTML =
          '<div class="mr-auth-sheet">' +
            '<div class="mr-grabber"></div>' +
            '<div class="mr-auth-hdr">' +
              '<div class="mr-auth-hdr-l"><span>' + ICONS.lockSm + '</span><b>Xác thực giao dịch</b></div>' +
              '<button type="button" class="mr-close-x" id="mr-auth-cancel" aria-label="Hủy">' + ICONS.xBtn + '</button>' +
            '</div>' +
            '<div class="mr-tx-summary">' +
              '<div class="mr-tx-sum-l"><small>Người nhận • Ví hôm nay (Miễn phí)</small><b>' + esc(payee) + '</b></div>' +
              '<div class="mr-tx-sum-amt">' + fmtVND(amount) + '</div>' +
            '</div>' +
            '<div class="mr-auth-tabs">' +
              '<button type="button" class="mr-auth-tab on" data-mode="face">FaceID Sinh trắc</button>' +
              '<button type="button" class="mr-auth-tab" data-mode="pin">Mã PIN 6 số</button>' +
            '</div>' +
            '<div id="mr-panel-face" class="mr-faceid-box">' +
              '<div class="mr-faceid-ring scanning" id="mr-face-ring">' + ICONS.faceid + '</div>' +
              '<div class="mr-faceid-status" id="mr-face-status">Đang nhận diện khuôn mặt...</div>' +
              '<button type="button" class="mr-primary-btn" id="mr-face-now">Xác thực ngay bằng FaceID</button>' +
            '</div>' +
            '<div id="mr-panel-pin" style="display:none">' +
              '<div class="mr-pin-dots" id="mr-pin-dots">' +
                '<i class="mr-pin-dot"></i><i class="mr-pin-dot"></i><i class="mr-pin-dot"></i>' +
                '<i class="mr-pin-dot"></i><i class="mr-pin-dot"></i><i class="mr-pin-dot"></i>' +
              '</div>' +
              '<div class="mr-keypad" id="mr-keypad">' +
                [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<button type="button" class="mr-key" data-k="' + n + '">' + n + '</button>').join("") +
                '<button type="button" class="mr-key sub" data-k="face">FaceID</button>' +
                '<button type="button" class="mr-key" data-k="0">0</button>' +
                '<button type="button" class="mr-key sub" data-k="del">' + ICONS.back + '</button>' +
              '</div>' +
            '</div>' +
          '</div>';

        host.appendChild(ov);
        requestAnimationFrame(() => ov.classList.add("open"));

        let settled = false;
        let autoTimer = null;
        let pin = "";

        const done = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(autoTimer);
          ov.classList.remove("open");
          setTimeout(() => {
            ov.remove();
            resolve(ok);
          }, 260);
        };

        const faceRing = ov.querySelector("#mr-face-ring");
        const faceStatus = ov.querySelector("#mr-face-status");
        const panelFace = ov.querySelector("#mr-panel-face");
        const panelPin = ov.querySelector("#mr-panel-pin");
        const tabs = ov.querySelectorAll(".mr-auth-tab");
        const dots = ov.querySelectorAll(".mr-pin-dot");

        const completeFaceID = () => {
          if (settled) return;
          clearTimeout(autoTimer);
          faceRing.classList.remove("scanning");
          faceRing.classList.add("verified");
          faceRing.innerHTML = ICONS.checkLg;
          faceStatus.textContent = "Đã xác thực FaceID thành công";
          this.sfx.faceid();
          setTimeout(() => done(true), 420);
        };

        const switchMode = (mode) => {
          this.sfx.tap();
          clearTimeout(autoTimer);
          tabs.forEach((t) => t.classList.toggle("on", t.dataset.mode === mode));
          panelFace.style.display = mode === "face" ? "block" : "none";
          panelPin.style.display = mode === "pin" ? "block" : "none";
          if (mode === "face" && !settled) {
            faceRing.classList.add("scanning");
            autoTimer = setTimeout(completeFaceID, 950);
          }
        };

        tabs.forEach((t) => (t.onclick = () => switchMode(t.dataset.mode)));
        ov.querySelector("#mr-auth-cancel").onclick = () => done(false);
        ov.addEventListener("click", (e) => { if (e.target === ov) done(false); });
        faceRing.onclick = completeFaceID;
        ov.querySelector("#mr-face-now").onclick = completeFaceID;

        // Auto biometric scan completes smoothly like Apple Pay / MoMo FaceID
        autoTimer = setTimeout(completeFaceID, 1050);

        // Keypad Logic
        ov.querySelector("#mr-keypad").addEventListener("click", (e) => {
          const btn = e.target.closest("[data-k]");
          if (!btn || settled) return;
          const k = btn.dataset.k;
          if (k === "face") return switchMode("face");
          this.sfx.tap();
          if (k === "del") {
            pin = pin.slice(0, -1);
          } else if (pin.length < 6) {
            pin += k;
          }
          dots.forEach((d, idx) => d.classList.toggle("filled", idx < pin.length));
          if (pin.length === 6) {
            dots.forEach((d) => d.classList.add("ok"));
            this.sfx.faceid();
            setTimeout(() => done(true), 320);
          }
        });
      });
    }

    /* --- 4D. Intercept moveMoney() for AI Shield -> FaceID -> Real Bank Banner --- */
    _hookMoveMoney() {
      const orig = window.moveMoney;
      if (typeof orig !== "function" || orig.__mrWrapped) return;

      const self = this;
      const wrapped = async function (params = {}) {
        const { amount = 0, payee = "", kind = "", receiver = {} } = params;
        if (!amount || amount <= 0) return orig.call(this, params);

        // 1. Run visual AI Anti-Scam Threat Radar
        const scan = receiver.qr ? { safe: true } : await self.scanRisk({ amount, payee: (receiver && receiver.payee) || payee, receiver });
        if (!scan.safe) {
          self.pushBanner({
            app: "Momon AI Shield • Cảnh báo khẩn",
            title: "Đã chặn giao dịch " + fmtVND(amount),
            desc: "Tài khoản nhận có điểm rủi ro 94/100. Két sắt đã tự động khóa giao dịch.",
            tone: "danger",
            duration: 5000
          });
          // Let original moveMoney handle the scam card + emotion engine + chat log
          return orig.call(this, { ...params, receiver: { ...receiver, scam: true } });
        }

        // 2. If over daily allowance, skip FaceID and go straight to Keeper Negotiation
        const st = getLedgerState();
        const allowance = st ? Number(st.wallet_allowance || 0) : 200000;
        if (amount > allowance) {
          self.sfx.alert();
          return orig.call(this, params);
        }

        // 3. Require Biometric FaceID / 6-Digit PIN before money leaves wallet
        const verified = await self.verifyAuth({
          amount,
          payee: (receiver && receiver.payee) || payee || kind || "Thanh toán Momon"
        });
        if (!verified) {
          if (typeof window.toast === "function") window.toast("Đã hủy xác thực giao dịch");
          return false;
        }

        // 4. Execute real transfer
        const ok = await orig.call(this, params);
        if (ok) {
          self.sfx.success();
          const after = getLedgerState();
          const rem = after ? fmtVND(after.wallet_allowance) : "";
          self.pushBanner({
            app: "Momon • Biến động số dư",
            title: "-" + fmtVND(amount) + " • " + ((receiver && receiver.payee) || payee || "Thanh toán"),
            desc: rem ? "Thanh toán thành công. Số dư ví hôm nay còn lại: " + rem : "Giao dịch hoàn tất an toàn.",
            tone: "success"
          });
        }
        return ok;
      };
      wrapped.__mrWrapped = true;
      window.moveMoney = wrapped;
    }

    /* --- 4E. Real Canvas PNG Receipt & Receive QR Export (Zero "(bản demo)") --- */
    exportReceiptPNG() {
      try {
        const title = (document.getElementById("rc-title")?.textContent || "Chuyển tiền Momon").trim();
        const amt = (document.getElementById("rc-amt")?.textContent || "0 VND").trim();
        const time = (document.getElementById("rc-time")?.textContent || "").trim();
        const txId = (document.getElementById("rc-id")?.textContent || "000000000000").trim();
        const recvEl = document.getElementById("rc-receiver");
        const payee = (recvEl?.querySelector("b")?.textContent || "Người nhận").trim();
        const sub = (recvEl?.querySelector("small")?.textContent || "Momon Wallet").trim();

        const cv = document.createElement("canvas");
        cv.width = 750;
        cv.height = 1040;
        const ctx = cv.getContext("2d");

        // Background gradient
        const bg = ctx.createLinearGradient(0, 0, 750, 1040);
        bg.addColorStop(0, "#FDF2F8");
        bg.addColorStop(1, "#EEF2FF");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 750, 1040);

        // Top magenta brand banner
        const hdr = ctx.createLinearGradient(0, 0, 750, 220);
        hdr.addColorStop(0, "#A50064");
        hdr.addColorStop(1, "#D82D8B");
        ctx.fillStyle = hdr;
        ctx.fillRect(0, 0, 750, 220);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "800 34px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("MOMON", 375, 86);
        ctx.font = "600 20px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.86)";
        ctx.fillText("BIÊN LAI GIAO DỊCH ĐIỆN TỬ", 375, 124);

        // White receipt card
        ctx.fillStyle = "#FFFFFF";
        this._roundRect(ctx, 48, 160, 654, 790, 34);
        ctx.fill();

        // Checkmark badge
        ctx.beginPath();
        ctx.arc(375, 232, 38, 0, Math.PI * 2);
        ctx.fillStyle = "#ECFDF5";
        ctx.fill();
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(358, 232);
        ctx.lineTo(370, 245);
        ctx.lineTo(394, 219);
        ctx.stroke();

        // Title & Amount
        ctx.fillStyle = "#047857";
        ctx.font = "800 22px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillText("Giao dịch thành công", 375, 304);

        ctx.fillStyle = "#A50064";
        ctx.font = "900 50px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillText(amt, 375, 372);

        ctx.fillStyle = "#64748B";
        ctx.font = "600 21px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillText(title, 375, 412);

        // Dashed divider
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(86, 452);
        ctx.lineTo(664, 452);
        ctx.stroke();
        ctx.setLineDash([]);

        // Table rows
        const rows = [
          ["Người nhận", payee],
          ["Tài khoản nhận", sub],
          ["Thời gian", time || new Date().toLocaleString("vi-VN")],
          ["Mã giao dịch", txId],
          ["Nguồn tiền", "Ví chi tiêu Momon"],
          ["Phí giao dịch", "Miễn phí"],
          ["Kiểm định bảo mật", "Momon AI Shield • An toàn"]
        ];
        let y = 512;
        rows.forEach(([k, v]) => {
          ctx.textAlign = "left";
          ctx.fillStyle = "#64748B";
          ctx.font = "600 21px 'Be Vietnam Pro', system-ui, sans-serif";
          ctx.fillText(k, 86, y);

          ctx.textAlign = "right";
          ctx.fillStyle = k === "Phí giao dịch" || k === "Kiểm định bảo mật" ? "#047857" : "#0F172A";
          ctx.font = "700 21px 'Be Vietnam Pro', system-ui, sans-serif";
          ctx.fillText(v.slice(0, 30), 664, y);
          y += 58;
        });

        // Footer watermark
        ctx.textAlign = "center";
        ctx.fillStyle = "#94A3B8";
        ctx.font = "600 17px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillText("Bảo vệ bởi Momon — Trợ lý giữ két thông minh", 375, 996);

        const url = cv.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = url;
        a.download = "momon-bien-lai-" + txId.slice(-6) + ".png";
        document.body.appendChild(a);
        a.click();
        a.remove();

        this.sfx.success();
        this.pushBanner({
          app: "Momon • Biên lai điện tử",
          title: "Đã xuất ảnh biên lai PNG sắc nét",
          desc: "Tệp momon-bien-lai-" + txId.slice(-6) + ".png đã sẵn sàng để chia sẻ.",
          tone: "success"
        });
      } catch (_) {}
    }

    exportQRPNG() {
      try {
        const src = document.getElementById("recv-qr");
        if (!src) return;
        const name = (document.getElementById("recv-name")?.textContent || "Thiện Nhân").trim();
        const acc = (document.getElementById("recv-acc")?.textContent || "0900000000").trim();

        const cv = document.createElement("canvas");
        cv.width = 720;
        cv.height = 920;
        const ctx = cv.getContext("2d");

        const grad = ctx.createLinearGradient(0, 0, 720, 920);
        grad.addColorStop(0, "#A50064");
        grad.addColorStop(0.6, "#D82D8B");
        grad.addColorStop(1, "#7C3AED");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 720, 920);

        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.font = "800 36px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillText("Momon • VietQR 24/7", 360, 92);

        this._roundRect(ctx, 70, 140, 580, 680, 36);
        ctx.fill();

        ctx.drawImage(src, 140, 195, 440, 440);

        ctx.fillStyle = "#0F172A";
        ctx.font = "800 32px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillText(name, 360, 696);

        ctx.fillStyle = "#A50064";
        ctx.font = "700 26px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillText("STK Momon: " + acc, 360, 742);

        ctx.fillStyle = "#64748B";
        ctx.font = "600 18px 'Be Vietnam Pro', system-ui, sans-serif";
        ctx.fillText("Quét từ mọi ứng dụng Ngân hàng & Ví điện tử", 360, 786);

        const a = document.createElement("a");
        a.href = cv.toDataURL("image/png");
        a.download = "momon-vietqr-" + acc.slice(-4) + ".png";
        document.body.appendChild(a);
        a.click();
        a.remove();

        this.sfx.success();
        this.pushBanner({
          app: "Momon • VietQR",
          title: "Đã tải thẻ mã QR nhận tiền",
          desc: "Ảnh PNG chuẩn độ phân giải cao đã lưu về thiết bị của bạn.",
          tone: "success"
        });
      } catch (_) {}
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    _hookReceiptAndQR() {
      const rcShare = document.getElementById("rc-share");
      if (rcShare) rcShare.onclick = () => this.exportReceiptPNG();

      const recvDl = document.getElementById("recv-download");
      if (recvDl) recvDl.onclick = () => this.exportQRPNG();

      const recvShare = document.getElementById("recv-share");
      if (recvShare) {
        recvShare.onclick = () => {
          const name = document.getElementById("recv-name")?.textContent || "Momon";
          const acc = document.getElementById("recv-acc")?.textContent || "0900000000";
          copySafe("Chuyển tiền cho " + name + " qua Momon VietQR — STK: " + acc);
          this.sfx.tap();
          this.pushBanner({
            app: "Momon • Chia sẻ nhanh",
            title: "Đã sao chép thông tin VietQR",
            desc: name + " • STK: " + acc + " — Dán trực tiếp vào Zalo/Messenger.",
            tone: "default"
          });
        };
      }

      const recvCustom = document.getElementById("recv-custom");
      const recvWrap = document.querySelector(".recv-wrap");
      const qrThemes = [
        "linear-gradient(160deg, #E8138C, #FF6DB4)",
        "linear-gradient(160deg, #4F46E5, #9333EA)",
        "linear-gradient(160deg, #0F766E, #10B981)"
      ];
      if (recvCustom && recvWrap) {
        recvCustom.onclick = () => {
          this.qrThemeIdx = (this.qrThemeIdx + 1) % qrThemes.length;
          recvWrap.style.background = qrThemes[this.qrThemeIdx];
          this.sfx.tap();
          if (typeof window.toast === "function") window.toast("Đã đổi giao diện thẻ VietQR");
        };
      }

      // Hook topup / showReceipt so topups also emit iOS Bank Banner + chime
      const origShowReceipt = window.showReceipt;
      if (typeof origShowReceipt === "function" && !origShowReceipt.__mrWrapped) {
        const self = this;
        const wrappedReceipt = function (d) {
          if (d && /nạp tiền/i.test(d.title || "")) {
            self.sfx.success();
            self.pushBanner({
              app: "Momon • Nạp tiền thành công",
              title: "+" + fmtVND(d.amount) + " vào Ví chi tiêu",
              desc: "Nguồn: " + (d.payee || "Ngân hàng liên kết") + ". Số dư đã cập nhật tức thì.",
              tone: "success"
            });
          }
          return origShowReceipt.apply(this, arguments);
        };
        wrappedReceipt.__mrWrapped = true;
        window.showReceipt = wrappedReceipt;
      }
    }

    /* --- 4F. Vault Discipline Streak Card --- */
    _mountVaultStreak() {
      const vaultScroll = document.querySelector("#s-vault .scroll");
      if (!vaultScroll || document.getElementById("mr-streak-card")) return;

      const card = document.createElement("div");
      card.id = "mr-streak-card";
      card.className = "mr-streak-card";
      card.innerHTML =
        '<div class="mr-streak-l">' +
          '<small>Chuỗi kỷ luật tài chính</small>' +
          '<b id="mr-streak-title">3 ngày giữ vững hạn mức</b>' +
          '<div class="mr-streak-dots" id="mr-streak-dots">' +
            '<i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="mr-streak-btn" id="mr-open-director">Kịch bản</button>';

      const firstCard = vaultScroll.querySelector(".card");
      if (firstCard) vaultScroll.insertBefore(card, firstCard);
      else vaultScroll.appendChild(card);

      card.querySelector("#mr-open-director").onclick = () => this.openDirector();

      // Update trust/streak dynamically when renderVault runs
      const origRenderVault = window.renderVault;
      if (typeof origRenderVault === "function" && !origRenderVault.__mrWrapped) {
        const wrapped = function () {
          const r = origRenderVault.apply(this, arguments);
          try {
            const em = window.MomonEmotion && window.MomonEmotion.getState ? window.MomonEmotion.getState() : null;
            const trust = em ? Math.round(em.trustScore ?? 70) : 70;
            const broken = !!(getLedgerState() && getLedgerState().__vaultBroken);
            const title = document.getElementById("mr-streak-title");
            if (title) {
              title.textContent = broken
                ? "Chuỗi tạm gián đoạn • Tin cậy " + trust + "%"
                : "3 ngày xanh liên tiếp • Tin cậy " + trust + "%";
            }
          } catch (_) {}
          return r;
        };
        wrapped.__mrWrapped = true;
        window.renderVault = wrapped;
      }
    }

    /* --- 4G. Subtle Micro-SFX on All Interactive Buttons --- */
    _bindGlobalMicroTaps() {
      document.addEventListener("pointerdown", (e) => {
        const target = e.target && e.target.closest
          ? e.target.closest("button, .gi, .bk, .denom, .dpack, .mch-chip")
          : null;
        if (!target || target.classList.contains("mr-key")) return;
        this.sfx.tap();
      }, { passive: true });
    }

    /* --- 4H. Presenter / Judge Demo Director Sheet --- */
    _bindDirectorTriggers() {
      // 1. Long-press (800ms) or triple-click status bar clock #sb-time
      const clock = document.getElementById("sb-time");
      if (clock) {
        let lpTimer = null;
        clock.style.cursor = "pointer";
        clock.addEventListener("pointerdown", () => {
          lpTimer = setTimeout(() => this.openDirector(), 750);
        });
        const clearLp = () => clearTimeout(lpTimer);
        clock.addEventListener("pointerup", clearLp);
        clock.addEventListener("pointerleave", clearLp);
        clock.addEventListener("dblclick", () => this.openDirector());
      }

      // 2. Keyboard shortcut Ctrl+Shift+D for desktop live demos
      window.addEventListener("keydown", (e) => {
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "d") {
          e.preventDefault();
          this.openDirector();
        }
      });
    }

    openDirector() {
      const host = getPhoneHost();
      const existing = document.getElementById("mr-director-ov");
      if (existing) existing.remove();

      const ov = document.createElement("div");
      ov.id = "mr-director-ov";
      ov.className = "mr-overlay align-bottom";
      ov.innerHTML =
        '<div class="mr-dir-sheet">' +
          '<div class="mr-grabber" style="background:rgba(255,255,255,0.2)"></div>' +
          '<div class="mr-dir-head">' +
            '<div><b>Momon Demo Director</b><small>Chạy nhanh 4 kịch bản thực tế cho buổi thuyết trình</small></div>' +
            '<button type="button" class="mr-close-x" id="mr-dir-close" style="background:rgba(255,255,255,0.12);color:#fff">' + ICONS.xBtn + '</button>' +
          '</div>' +
          '<div class="mr-dir-list">' +
            '<button type="button" class="mr-dir-btn" data-sc="normal">' +
              '<div><b>1. Thanh toán QR hợp lệ (35.000 VND)</b><small>AI Shield xanh → FaceID → Biên lai PNG &amp; Push Banner</small></div>' +
              '<span class="mr-dir-tag">An toàn</span>' +
            '</button>' +
            '<button type="button" class="mr-dir-btn" data-sc="over">' +
              '<div><b>2. Chuyển vượt hạn mức (350.000 VND)</b><small>Khóa chi tiêu vượt trần → Mở Chat thương lượng</small></div>' +
              '<span class="mr-dir-tag warn">Vượt trần</span>' +
            '</button>' +
            '<button type="button" class="mr-dir-btn" data-sc="scam">' +
              '<div><b>3. Quét QR mạo danh / Lừa đảo (450.000 VND)</b><small>Radar AI báo đỏ 94/100 → Chặn cứng &amp; báo động</small></div>' +
              '<span class="mr-dir-tag danger">Anti-Scam</span>' +
            '</button>' +
            '<button type="button" class="mr-dir-btn" data-sc="break">' +
              '<div><b>4. Phá két sắt khẩn cấp</b><small>Hạ nhiệt 3 phút → Hiệu ứng vỡ két → Nhân vật mang dư chấn</small></div>' +
              '<span class="mr-dir-tag danger">Khẩn cấp</span>' +
            '</button>' +
          '</div>' +
          '<div class="mr-dir-foot">' +
            '<span>Âm thanh vi mô &amp; Haptics</span>' +
            '<button type="button" class="mr-toggle' + (this.sfx.muted ? " off" : "") + '" id="mr-sfx-toggle">' +
              (this.sfx.muted ? "Đang tắt" : "Đang bật") +
            '</button>' +
          '</div>' +
        '</div>';

      host.appendChild(ov);
      requestAnimationFrame(() => ov.classList.add("open"));

      const close = () => {
        ov.classList.remove("open");
        setTimeout(() => ov.remove(), 260);
      };

      ov.querySelector("#mr-dir-close").onclick = close;
      ov.addEventListener("click", (e) => { if (e.target === ov) close(); });

      const sfxBtn = ov.querySelector("#mr-sfx-toggle");
      sfxBtn.onclick = () => {
        const on = this.sfx.toggleMute();
        sfxBtn.textContent = on ? "Đang bật" : "Đang tắt";
        sfxBtn.classList.toggle("off", !on);
      };

      ov.querySelectorAll("[data-sc]").forEach((btn) => {
        btn.onclick = () => {
          const sc = btn.dataset.sc;
          close();
          setTimeout(() => {
            if (sc === "normal" && typeof window.moveMoney === "function") {
              window.moveMoney({
                amount: 35000,
                kind: "Thanh toán VietQR",
                payee: "Quán cơm Bình Minh",
                receiver: { payee: "Quán cơm Bình Minh", bank: "vcb", stk: "0123456789", category: "food", scam: false }
              });
            } else if (sc === "over" && typeof window.moveMoney === "function") {
              window.moveMoney({
                amount: 350000,
                kind: "Chuyển tiền mua sắm",
                payee: "Shop Công Nghệ 24h",
                receiver: { payee: "Shop Công Nghệ 24h", bank: "mbbank", stk: "0987654321", category: "shopping", scam: false }
              });
            } else if (sc === "scam" && typeof window.moveMoney === "function") {
              window.moveMoney({
                amount: 450000,
                kind: "Thanh toán VietQR",
                payee: "Cong ty TNHH Vang Chanh",
                receiver: { payee: "Cong ty TNHH Vang Chanh", bank: "acb", stk: "9988776655", category: "other", scam: true }
              });
            } else if (sc === "break" && typeof window.openBreakVaultSheet === "function") {
              window.openBreakVaultSheet();
            }
          }, 260);
        };
      });
    }
  }

  window.MomonRealism = new MomonRealismEngine();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.MomonRealism.init());
  } else {
    window.MomonRealism.init();
  }
})();