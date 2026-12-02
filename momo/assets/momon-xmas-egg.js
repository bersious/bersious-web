
    /**
     * ============================================================================
     * MOMON CHRISTMAS EASTER EGG ENGINE v2 (momon-xmas-egg.js)
     * - Perfect full-bleed aspect ratio fix (xMidYMax slice for Home Cabin,
     *   xMidYMid slice + ResizeObserver 60fps snowfall for iOS Launcher)
     * - 2-Stage Seamless Soundtrack:
     *     Stage 1: YouTube "F074LkX6zr4" starting at climax 1:00 (60s) ->
     *              smooth 10s end fade-out ->
     *     Stage 2: Pure Web Audio Jingle Bells Music Box loop
     * - Conditional Floating Mute/Unmute Pill & Conditional iOS Settings Reset
     *   (BOTH completely hidden until unlocked!)
     * Exposes: window.MomonXmasEgg
     * ============================================================================
     */
    (function () {
      "use strict";
      if (window.MomonXmasEgg) return;

      /* ==================== 1. STORAGE KEYS & STATE ==================== */
      const K_UNLOCKED = "momon_xmas_unlocked";
      const K_ENABLED  = "momon_xmas_enabled";
      const K_MUTED    = "momon_xmas_muted";
      const K_ZALO     = "momon_xmas_zalo_stage";

      const YT_VIDEO_ID = "F074LkX6zr4";
      const YT_START_SEC = 60;          // 1:00 Climax
      const YT_FALLBACK_DUR = 231;      // ~3:51 fallback duration
      const YT_BASE_VOL = 85;
      const YT_FADE_WINDOW = 10;        // Last 10 seconds smooth fade-out

      const listeners = new Set();

      function readBool(key, fallback) {
        try {
          const v = localStorage.getItem(key);
          if (v === null) return fallback;
          return v === "1" || v === "true";
        } catch (_) {
          return fallback;
        }
      }

      function writeStr(key, val) {
        try { localStorage.setItem(key, String(val)); } catch (_) {}
      }

      function isUnlocked() { return readBool(K_UNLOCKED, false); }
      function isEnabled()  { return isUnlocked() && readBool(K_ENABLED, false); }
      function isMuted()    { return readBool(K_MUTED, false); }

      function getStatePayload() {
        return {
          type: "MOMON_XMAS_STATE",
          unlocked: isUnlocked(),
          enabled: isEnabled(),
          muted: isMuted(),
          audio: AudioDirector.getStatus()
        };
      }

      function broadcastState() {
        const msg = getStatePayload();
        listeners.forEach((cb) => { try { cb(msg); } catch (_) {} });
        try {
          if (window.parent && window.parent !== window) window.parent.postMessage(msg, "*");
        } catch (_) {}
        try {
          if (window.top && window.top !== window && window.top !== window.parent) window.top.postMessage(msg, "*");
        } catch (_) {}
        try {
          document.querySelectorAll("iframe").forEach((fr) => {
            try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, "*"); } catch (_) {}
          });
        } catch (_) {}
      }

      function unlock() {
        writeStr(K_UNLOCKED, "1");
        writeStr(K_ENABLED, "1");
        if (!isMuted()) {
          AudioDirector.startStage1YouTube();
        }
        broadcastState();
        return getStatePayload();
      }

      function setEnabled(flag) {
        const on = !!flag;
        if (on && !isUnlocked()) writeStr(K_UNLOCKED, "1");
        writeStr(K_ENABLED, on ? "1" : "0");
        if (!on) {
          AudioDirector.stopAll();
        } else if (!isMuted()) {
          AudioDirector.resumeOrStart();
        }
        broadcastState();
        return on;
      }

      function toggleEnabled() { return setEnabled(!isEnabled()); }

      function setMuted(flag) {
        const muted = !!flag;
        writeStr(K_MUTED, muted ? "1" : "0");
        AudioDirector.applyMute(muted);
        broadcastState();
        return muted;
      }

      function toggleMute() { return setMuted(!isMuted()); }

      function reset() {
        try {
          localStorage.removeItem(K_UNLOCKED);
          localStorage.removeItem(K_ENABLED);
          localStorage.removeItem(K_MUTED);
          localStorage.removeItem(K_ZALO);
        } catch (_) {}
        AudioDirector.stopAll();
        broadcastState();
      }

      function onChange(cb) {
        if (typeof cb !== "function") return () => {};
        listeners.add(cb);
        return () => listeners.delete(cb);
      }

      window.addEventListener("storage", (e) => {
        if ([K_UNLOCKED, K_ENABLED, K_MUTED, K_ZALO].includes(e.key)) {
          if (!isEnabled()) AudioDirector.stopAll();
          else AudioDirector.applyMute(isMuted());
          const msg = getStatePayload();
          listeners.forEach((cb) => { try { cb(msg); } catch (_) {} });
        }
      });

      window.addEventListener("message", (e) => {
        const d = e && e.data;
        if (!d || typeof d !== "object" || d.type !== "MOMON_XMAS_STATE") return;
        writeStr(K_UNLOCKED, d.unlocked ? "1" : "0");
        writeStr(K_ENABLED, d.enabled ? "1" : "0");
        writeStr(K_MUTED, d.muted ? "1" : "0");
        if (!d.enabled) AudioDirector.stopAll();
        else AudioDirector.applyMute(!!d.muted);
        const msg = getStatePayload();
        listeners.forEach((cb) => { try { cb(msg); } catch (_) {} });
      });

      /* ==================== 2. WEB AUDIO MUSIC BOX + 2-STAGE YOUTUBE DIRECTOR ==================== */
      const NOTE_FREQ = {
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
        C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
        C6: 1046.50
      };

      const JINGLE_BELLS_SEQ = [
        ["E5", 1, "C4"], ["E5", 1], ["E5", 2, "G4"],
        ["E5", 1, "C4"], ["E5", 1], ["E5", 2, "G4"],
        ["E5", 1, "C4"], ["G5", 1], ["C5", 1.5, "E4"], ["D5", 0.5],
        ["E5", 4, "C4"],
        ["F5", 1, "F4"], ["F5", 1], ["F5", 1.5, "A4"], ["F5", 0.5],
        ["F5", 1, "C4"], ["E5", 1], ["E5", 1, "G4"], ["E5", 0.5], ["E5", 0.5],
        ["E5", 1, "D4"], ["D5", 1], ["D5", 1, "A4"], ["E5", 1],
        ["D5", 2, "G4"], ["G5", 2, "B4"],
        ["E5", 1, "C4"], ["E5", 1], ["E5", 2, "G4"],
        ["E5", 1, "C4"], ["E5", 1], ["E5", 2, "G4"],
        ["E5", 1, "C4"], ["G5", 1], ["C5", 1.5, "E4"], ["D5", 0.5],
        ["E5", 4, "C4"],
        ["F5", 1, "F4"], ["F5", 1], ["F5", 1.5, "A4"], ["F5", 0.5],
        ["F5", 1, "C4"], ["E5", 1], ["E5", 1, "G4"], ["E5", 0.5], ["E5", 0.5],
        ["G5", 1, "G4"], ["G5", 1], ["F5", 1, "B4"], ["D5", 1],
        ["C5", 4, "C4"]
      ];

      const MusicBox = (function () {
        let ctx = null, master = null, playing = false, loopTimer = null, stepIdx = 0;

        function ensureCtx() {
          try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            if (!ctx) {
              ctx = new AC();
              master = ctx.createGain();
              master.gain.value = isMuted() ? 0.0001 : 0.13;
              master.connect(ctx.destination);
            }
            if (ctx.state === "suspended") ctx.resume().catch(() => {});
            return ctx;
          } catch (_) { return null; }
        }

        function playCelestaNote(freq, startTime, durSec, vel) {
          if (!ctx || !master || !freq) return;
          const v = vel || 1;
          const osc1 = ctx.createOscillator(), g1 = ctx.createGain();
          osc1.type = "triangle"; osc1.frequency.setValueAtTime(freq, startTime);
          const osc2 = ctx.createOscillator(), g2 = ctx.createGain();
          osc2.type = "sine"; osc2.frequency.setValueAtTime(freq * 2, startTime);

          const release = Math.max(0.45, durSec * 1.4);
          g1.gain.setValueAtTime(0.0001, startTime);
          g1.gain.linearRampToValueAtTime(0.65 * v, startTime + 0.014);
          g1.gain.exponentialRampToValueAtTime(0.0008, startTime + release);

          g2.gain.setValueAtTime(0.0001, startTime);
          g2.gain.linearRampToValueAtTime(0.26 * v, startTime + 0.01);
          g2.gain.exponentialRampToValueAtTime(0.0005, startTime + release * 0.72);

          osc1.connect(g1); g1.connect(master);
          osc2.connect(g2); g2.connect(master);
          osc1.start(startTime); osc1.stop(startTime + release + 0.05);
          osc2.start(startTime); osc2.stop(startTime + release + 0.05);
        }

        function scheduleNext() {
          if (!playing) return;
          const ac = ensureCtx();
          if (!ac) return;
          const beatSec = 0.28;
          if (stepIdx >= JINGLE_BELLS_SEQ.length) {
            stepIdx = 0;
            loopTimer = setTimeout(scheduleNext, 1400);
            return;
          }
          const item = JINGLE_BELLS_SEQ[stepIdx++];
          const now = ac.currentTime + 0.02;
          const dur = item[1] * beatSec;
          if (!isMuted()) {
            playCelestaNote(NOTE_FREQ[item[0]], now, dur, 0.95);
            if (item[2] && NOTE_FREQ[item[2]]) playCelestaNote(NOTE_FREQ[item[2]], now, dur * 1.4, 0.42);
          }
          loopTimer = setTimeout(scheduleNext, Math.round(dur * 1000));
        }

        function play(withFadeIn) {
          const ac = ensureCtx();
          if (!ac) return;
          if (master) {
            master.gain.cancelScheduledValues(ac.currentTime);
            if (isMuted()) {
              master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.04);
            } else if (withFadeIn) {
              master.gain.setValueAtTime(0.001, ac.currentTime);
              master.gain.linearRampToValueAtTime(0.13, ac.currentTime + 1.6);
            } else {
              master.gain.setTargetAtTime(0.13, ac.currentTime, 0.06);
            }
          }
          if (playing) return;
          playing = true;
          stepIdx = 0;
          scheduleNext();
        }

        function stop() {
          playing = false;
          if (loopTimer) { clearTimeout(loopTimer); loopTimer = null; }
        }

        function setMutedState(muted) {
          if (ctx && master) {
            master.gain.cancelScheduledValues(ctx.currentTime);
            master.gain.setTargetAtTime(muted ? 0.0001 : 0.13, ctx.currentTime, 0.05);
          }
        }

        function sfxCrack(stage) {
          const ac = ensureCtx();
          if (!ac) return;
          const now = ac.currentTime + 0.01;
          if (master && !isMuted()) master.gain.setTargetAtTime(0.15, now, 0.01);
          const wood = ac.createOscillator(), wg = ac.createGain();
          wood.type = "triangle";
          wood.frequency.setValueAtTime(stage === 2 ? 320 : 480, now);
          wood.frequency.exponentialRampToValueAtTime(stage === 2 ? 120 : 185, now + 0.08);
          wg.gain.setValueAtTime(0.0001, now);
          wg.gain.linearRampToValueAtTime(0.9, now + 0.005);
          wg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          wood.connect(wg); wg.connect(master);
          wood.start(now); wood.stop(now + 0.11);
          if (stage === 1) playCelestaNote(1174.66, now + 0.015, 0.25, 0.7);
          else {
            playCelestaNote(523.25, now + 0.01, 0.45, 0.72);
            playCelestaNote(783.99, now + 0.05, 0.52, 0.78);
            playCelestaNote(1046.50, now + 0.09, 0.58, 0.72);
          }
        }

        function sfxUnlock() {
          const ac = ensureCtx();
          if (!ac) return;
          const now = ac.currentTime + 0.02;
          if (master && !isMuted()) master.gain.setTargetAtTime(0.14, now, 0.02);
          [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98].forEach((f, i) => {
            playCelestaNote(f, now + i * 0.06, 0.8, 0.7);
          });
        }

        return { play, stop, setMuted: setMutedState, sfxCrack, sfxUnlock, isPlaying: () => playing };
      })();

      const AudioDirector = (function () {
        let stage = "idle"; // "idle" | "youtube" | "musicbox"
        let ytPlayer = null;
        let ytReady = false;
        let ytLoading = false;
        let fadeTimer = null;
        let fallbackTimer = null;
        let lastVol = YT_BASE_VOL;
        let lastTime = YT_START_SEC;
        let lastDur = YT_FALLBACK_DUR;

        function clearTimers() {
          if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
          if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
        }

        function ensureYTHost() {
          let host = document.getElementById("momon-xmas-yt-host");
          if (!host) {
            host = document.createElement("div");
            host.id = "momon-xmas-yt-host";
            host.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0.001;pointer-events:none;overflow:hidden;";
            const inner = document.createElement("div");
            inner.id = "momon-xmas-yt-player";
            host.appendChild(inner);
            document.body.appendChild(host);
          }
          return host;
        }

        function startStage2MusicBox() {
          clearTimers();
          try { if (ytPlayer && ytPlayer.stopVideo) ytPlayer.stopVideo(); } catch (_) {}
          stage = "musicbox";
          MusicBox.play(true);
          broadcastState();
        }

        function startFadeWatcher() {
          if (fadeTimer) clearInterval(fadeTimer);
          fadeTimer = setInterval(() => {
            if (stage !== "youtube" || !ytPlayer || typeof ytPlayer.getCurrentTime !== "function") return;
            try {
              const cur = Number(ytPlayer.getCurrentTime()) || 0;
              const dur = Number(ytPlayer.getDuration()) || YT_FALLBACK_DUR;
              lastTime = cur;
              lastDur = dur > 10 ? dur : YT_FALLBACK_DUR;
              const remaining = lastDur - cur;

              if (remaining <= 0.35) {
                startStage2MusicBox();
                return;
              }
              if (remaining <= YT_FADE_WINDOW && !isMuted()) {
                const vol = Math.max(0, Math.round(YT_BASE_VOL * (remaining / YT_FADE_WINDOW)));
                lastVol = vol;
                if (ytPlayer.setVolume) ytPlayer.setVolume(vol);
              } else if (!isMuted()) {
                lastVol = YT_BASE_VOL;
              }
              listeners.forEach((cb) => { try { cb(getStatePayload()); } catch (_) {} });
            } catch (_) {}
          }, 300);
        }

        function createYTPlayer() {
          ensureYTHost();
          if (ytPlayer && ytReady) {
            try {
              ytPlayer.loadVideoById({ videoId: YT_VIDEO_ID, startSeconds: YT_START_SEC });
              if (isMuted()) ytPlayer.mute();
              else { ytPlayer.unMute(); ytPlayer.setVolume(YT_BASE_VOL); }
              lastVol = YT_BASE_VOL;
              lastTime = YT_START_SEC;
              startFadeWatcher();
            } catch (_) {
              startStage2MusicBox();
            }
            return;
          }

          try {
            ytPlayer = new window.YT.Player("momon-xmas-yt-player", {
              width: "1",
              height: "1",
              videoId: YT_VIDEO_ID,
              playerVars: {
                autoplay: 1,
                controls: 0,
                start: YT_START_SEC,
                playsinline: 1,
                rel: 0,
                modestbranding: 1
              },
              events: {
                onReady: function (ev) {
                  ytReady = true;
                  try {
                    const iframe = ev.target.getIframe && ev.target.getIframe();
                    if (iframe) iframe.setAttribute("allow", "autoplay; encrypted-media");
                    if (isMuted()) ev.target.mute();
                    else { ev.target.unMute(); ev.target.setVolume(YT_BASE_VOL); }
                    ev.target.seekTo(YT_START_SEC, true);
                    ev.target.playVideo();
                    startFadeWatcher();
                  } catch (_) {
                    startStage2MusicBox();
                  }
                },
                onStateChange: function (ev) {
                  const YTState = window.YT && window.YT.PlayerState;
                  if (!YTState) return;
                  if (ev.data === YTState.PLAYING) {
                    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
                    stage = "youtube";
                    broadcastState();
                  } else if (ev.data === YTState.ENDED) {
                    startStage2MusicBox();
                  }
                },
                onError: function () {
                  startStage2MusicBox();
                }
              }
            });
          } catch (_) {
            startStage2MusicBox();
          }
        }

        function startStage1YouTube() {
          clearTimers();
          MusicBox.stop();
          stage = "youtube";
          lastVol = YT_BASE_VOL;
          lastTime = YT_START_SEC;

          // Safety fallback: if YouTube fails to load/autoplay within 5.5s, seamlessly start Music Box
          fallbackTimer = setTimeout(() => {
            if (stage === "youtube" && !ytReady) {
              startStage2MusicBox();
            }
          }, 5500);

          if (window.YT && window.YT.Player) {
            createYTPlayer();
          } else {
            if (!ytLoading) {
              ytLoading = true;
              const prevReady = window.onYouTubeIframeAPIReady;
              window.onYouTubeIframeAPIReady = function () {
                if (typeof prevReady === "function") { try { prevReady(); } catch (_) {} }
                if (stage === "youtube") createYTPlayer();
              };
              const sc = document.createElement("script");
              sc.src = "https://www.youtube.com/iframe_api";
              sc.async = true;
              sc.onerror = () => startStage2MusicBox();
              document.head.appendChild(sc);
            }
          }
          broadcastState();
        }

        function seekNearEndForDemo() {
          if (!isUnlocked()) unlock();
          if (stage === "youtube" && ytPlayer && ytReady && typeof ytPlayer.seekTo === "function") {
            try {
              const dur = Number(ytPlayer.getDuration()) || YT_FALLBACK_DUR;
              const target = Math.max(YT_START_SEC, (dur > 20 ? dur : YT_FALLBACK_DUR) - 12);
              ytPlayer.seekTo(target, true);
              ytPlayer.playVideo();
              lastTime = target;
              broadcastState();
              return true;
            } catch (_) {}
          }
          // If YouTube not active, jump straight to Music Box preview
          startStage2MusicBox();
          return false;
        }

        function applyMute(muted) {
          MusicBox.setMuted(muted);
          try {
            if (ytPlayer && ytReady) {
              if (muted) ytPlayer.mute();
              else { ytPlayer.unMute(); ytPlayer.setVolume(lastVol); }
            }
          } catch (_) {}
        }

        function resumeOrStart() {
          if (stage === "musicbox") MusicBox.play(true);
          else startStage1YouTube();
        }

        function stopAll() {
          clearTimers();
          stage = "idle";
          MusicBox.stop();
          try { if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo(); } catch (_) {}
        }

        function getStatus() {
          return {
            stage,
            muted: isMuted(),
            volume: isMuted() ? 0 : lastVol,
            currentTime: Math.floor(lastTime),
            duration: Math.floor(lastDur)
          };
        }

        return {
          startStage1YouTube,
          startStage2MusicBox,
          seekNearEndForDemo,
          applyMute,
          resumeOrStart,
          stopAll,
          getStatus,
          sfxCrack: MusicBox.sfxCrack,
          sfxUnlock: MusicBox.sfxUnlock
        };
      })();

      /* ==================== 3. SCOPED MODULE CSS ==================== */
      const MODULE_CSS = `
        /* --- Wikipedia 3-Tap Egg Card --- */
        .mxe-card {
          position: relative;
          overflow: hidden;
          border-radius: 22px;
          padding: 18px 16px 16px;
          background: linear-gradient(155deg, rgba(255, 250, 245, 0.96) 0%, rgba(254, 242, 242, 0.94) 52%, rgba(245, 243, 255, 0.96) 100%);
          border: 1px solid rgba(217, 119, 6, 0.24);
          box-shadow: 0 12px 30px -12px rgba(127, 29, 29, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.95);
          text-align: center;
          font-family: "Be Vietnam Pro", -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
          color: #1E1145;
          user-select: none;
        }
        .mxe-stage {
          position: relative;
          width: 142px;
          height: 152px;
          margin: 2px auto 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          touch-action: manipulation;
        }
        .mxe-egg-svg {
          width: 128px;
          height: 146px;
          overflow: visible;
          transform-origin: 50% 82%;
          filter: drop-shadow(0 12px 18px rgba(153, 27, 27, 0.26));
        }
        .mxe-egg-svg.is-idle { animation: mxeEggWobble 3.4s ease-in-out infinite; }
        @keyframes mxeEggWobble {
          0%, 62%, 100% { transform: rotate(0deg) scale(1); }
          68% { transform: rotate(-6deg) scale(1.02, 0.98); }
          75% { transform: rotate(6deg) scale(0.99, 1.02); }
          82% { transform: rotate(-3.5deg); }
          89% { transform: rotate(2.2deg); }
          95% { transform: rotate(0deg); }
        }
        .mxe-egg-svg.is-shake-1 { animation: mxeShake1 0.44s cubic-bezier(0.36, 0.07, 0.19, 0.97); }
        @keyframes mxeShake1 {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          20% { transform: translateX(-5px) rotate(-8deg); }
          45% { transform: translateX(6px) rotate(8deg); }
          70% { transform: translateX(-3px) rotate(-4deg); }
        }
        .mxe-egg-svg.is-shake-2 { animation: mxeShake2 0.52s cubic-bezier(0.36, 0.07, 0.19, 0.97); }
        @keyframes mxeShake2 {
          0%, 100% { transform: translateX(0) rotate(0deg) scale(1); }
          15% { transform: translateX(-8px) rotate(-12deg) scale(1.05, 0.94); }
          35% { transform: translateX(9px) rotate(12deg) scale(0.96, 1.06); }
          55% { transform: translateX(-7px) rotate(-9deg) scale(1.04, 0.96); }
          78% { transform: translateX(5px) rotate(6deg); }
        }
        .mxe-egg-top, .mxe-egg-bot {
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease;
          transform-origin: 70px 90px;
        }
        .mxe-card.is-hatched .mxe-egg-top { transform: translate(-18px, -34px) rotate(-26deg); opacity: 0; }
        .mxe-card.is-hatched .mxe-egg-bot { transform: translate(12px, 16px) rotate(14deg); opacity: 0; }
        .mxe-spark-layer { position: absolute; inset: -24px; pointer-events: none; overflow: visible; }
        .mxe-spark {
          position: absolute; left: 50%; top: 50%; pointer-events: none;
          animation: mxeSparkBurst var(--dur, 0.78s) cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes mxeSparkBurst {
          0%   { transform: translate(-50%, -50%) scale(0.4) rotate(0deg); opacity: 1; }
          100% { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.1) rotate(var(--rot, 120deg)); opacity: 0; }
        }
        .mxe-caption { font-size: 12px; font-weight: 700; color: #7C2D12; line-height: 1.45; min-height: 18px; }
        .mxe-taps-bar { display: inline-flex; align-items: center; gap: 6px; margin-top: 8px; }
        .mxe-tap-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(180, 83, 9, 0.22); transition: all 0.25s ease; }
        .mxe-tap-dot.on { background: linear-gradient(135deg, #F59E0B, #DC2626); transform: scale(1.25); box-shadow: 0 0 8px rgba(245, 158, 11, 0.65); }
        .mxe-unlocked-box { display: none; flex-direction: column; align-items: center; gap: 10px; padding: 8px 4px 2px; }
        .mxe-card.is-hatched .mxe-unlocked-box { display: flex; }
        .mxe-unlock-music {
          border: 1px solid rgba(190, 24, 93, 0.28);
          background: #FFF1F5;
          color: #BE185D;
          font-family: inherit;
          font-size: 12px;
          font-weight: 800;
          padding: 8px 14px;
          border-radius: 999px;
          cursor: pointer;
        }
        .mxe-unlock-music.is-muted { background: #F1F5F9; border-color: #CBD5E1; color: #475569; }
        .mxe-card.is-hatched .mxe-pre-box { display: none; }
        .mxe-celebrate-pill {
          display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 999px;
          background: linear-gradient(135deg, #B91C1C 0%, #DC2626 52%, #D97706 100%);
          color: #FFFFFF; font-size: 12px; font-weight: 800; box-shadow: 0 10px 22px -6px rgba(185, 28, 28, 0.5);
        }

        /* --- Full-Bleed iOS Launcher Festive Overlay (Zero Letterboxing!) --- */
        .mxe-ios-sky {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          pointer-events: none;
          overflow: hidden;
          background: radial-gradient(ellipse at 50% 100%, #364b65 0%, transparent 55%), linear-gradient(172deg, #0b1426 0%, #172940 60%, #26394e 100%);
          transition: opacity 0.6s ease;
        }
        .mxe-ios-sky svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
        }
        .mxe-ios-aurora {
          position: absolute;
          inset: -20%;
          background:
            radial-gradient(ellipse 72% 40% at 24% 24%, rgba(86, 160, 150, 0.16) 0%, transparent 72%),
            radial-gradient(ellipse 70% 36% at 78% 32%, rgba(118, 153, 204, 0.15) 0%, transparent 70%);
          animation: mxeAuroraWave 11s ease-in-out infinite alternate;
        }
        @keyframes mxeAuroraWave {
          0%   { transform: translate(-3%, -2%) scale(1); }
          100% { transform: translate(4%, 3%) scale(1.08); }
        }
        @keyframes mxeShoot {
          0%, 72% { transform: translate(0, 0) scale(0.6); opacity: 0; }
          76%     { opacity: 1; }
          88%     { transform: translate(-170px, 110px) scale(1); opacity: 0; }
          100%    { opacity: 0; }
        }
        .mxe-shooting-star { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .mxe-ios-aurora, .mxe-ios-sky circle, .mxe-ios-tree * { animation: none !important; }
        }
        .mxe-ios-snow-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 15;
          pointer-events: none;
          display: block;
          transition: opacity 0.5s ease;
        }
        .mxe-ios-tree {
          position: absolute;
          bottom: 108px;
          width: clamp(40px, 13%, 58px);
          aspect-ratio: 84 / 124;
          z-index: 14;
          pointer-events: none;
          transition: opacity 0.5s ease;
          filter: drop-shadow(0 6px 12px rgba(3, 10, 24, 0.45));
        }
        .mxe-ios-tree.left  { left: 4px; }
        .mxe-ios-tree.right { right: 4px; transform: scaleX(-1); }

        /* Conditional Floating Mute/Unmute Pill (ONLY visible when isUnlocked() === true!) */
        .mxe-mute-pill {
          position: absolute;
          top: 52px;
          right: 12px;
          z-index: 40;
          pointer-events: auto;
          border: 1px solid rgba(255, 255, 255, 0.28);
          background: rgba(10, 20, 38, 0.68);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          color: #FFFFFF;
          border-radius: 999px;
          padding: 5px 11px;
          font-family: "Be Vietnam Pro", -apple-system, sans-serif;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          display: none;
          align-items: center;
          gap: 5px;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
          transition: transform 0.14s ease, background 0.18s ease;
        }
        .mxe-mute-pill:active { transform: scale(0.93); }
        .mxe-mute-pill.is-muted {
          background: rgba(51, 65, 85, 0.72);
          color: #CBD5E1;
        }

        /* --- Full-Bleed Home Cabin Backdrop (xMidYMax slice -> Zero Gaps!) --- */
        .mxe-home-backdrop {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
          pointer-events: none;
          overflow: hidden;
          transition: opacity 0.6s ease;
        }
        .mxe-home-backdrop svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
        }
        @keyframes mxeFlameFlicker {
          0%, 100% { transform: scaleY(1) scaleX(1) skewX(0deg); opacity: 0.94; }
          33%      { transform: scaleY(1.09) scaleX(0.95) skewX(2.2deg); opacity: 1; }
          66%      { transform: scaleY(0.93) scaleX(1.04) skewX(-2deg); opacity: 0.88; }
        }
        @keyframes mxeTwinkleA { 0%, 100% { opacity: 0.35; transform: scale(0.88); } 50% { opacity: 1; transform: scale(1.14); } }
        @keyframes mxeTwinkleB { 0%, 100% { opacity: 1; transform: scale(1.1); } 50% { opacity: 0.3; transform: scale(0.86); } }
        @keyframes mxeTwinkleC { 0%, 100% { opacity: 0.65; } 35% { opacity: 0.22; } 70% { opacity: 1; } }
        @keyframes mxeGlowBreath { 0%, 100% { opacity: 0.58; } 50% { opacity: 0.92; } }
        @keyframes mxeWinSnow {
          0%   { transform: translateY(-18px) translateX(0); opacity: 0; }
          15%  { opacity: 0.9; }
          85%  { opacity: 0.85; }
          100% { transform: translateY(180px) translateX(-10px); opacity: 0; }
        }
        @keyframes mxeFloatEmber {
          0%   { transform: translateY(0) translateX(0) scale(1); opacity: 0; }
          20%  { opacity: 0.85; }
          80%  { opacity: 0.6; }
          100% { transform: translateY(-95px) translateX(12px) scale(0.35); opacity: 0; }
        }
        .mxe-flame-main { transform-origin: 54px 548px; animation: mxeFlameFlicker 1.35s ease-in-out infinite; }
        .mxe-flame-core { transform-origin: 54px 552px; animation: mxeFlameFlicker 0.95s ease-in-out infinite reverse; }
        .mxe-twinkle-a  { transform-box: fill-box; transform-origin: center; animation: mxeTwinkleA 1.8s ease-in-out infinite; }
        .mxe-twinkle-b  { transform-box: fill-box; transform-origin: center; animation: mxeTwinkleB 2.2s ease-in-out infinite; }
        .mxe-twinkle-c  { transform-box: fill-box; transform-origin: center; animation: mxeTwinkleC 2.6s ease-in-out infinite; }
        .mxe-hearth-glow { animation: mxeGlowBreath 2.4s ease-in-out infinite; }
        .mxe-win-snow-1 { animation: mxeWinSnow 5.5s linear infinite; }
        .mxe-win-snow-2 { animation: mxeWinSnow 7.2s linear -2.8s infinite; }
        .mxe-ember-1    { animation: mxeFloatEmber 3.4s ease-out infinite; }
        .mxe-ember-2    { animation: mxeFloatEmber 4.1s ease-out -1.5s infinite; }
        .mxe-ember-3    { animation: mxeFloatEmber 3.8s ease-out -2.6s infinite; }

        /* --- Rig-Safe Santa Hat --- */
        @keyframes mxePomSway { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
        .momon-xmas-hat .xmas-hat-tail {
          transform-box: fill-box;
          transform-origin: 18% 18%;
          animation: mxePomSway 2.35s ease-in-out infinite;
        }
        @keyframes mxeHatSpring {
          0%   { transform: translateY(0) scale(1, 1); }
          25%  { transform: translateY(-7px) scale(0.94, 1.09); }
          55%  { transform: translateY(2px) scale(1.06, 0.94); }
          100% { transform: translateY(0) scale(1, 1); }
        }
        .momon-xmas-hat.is-bouncing .xmas-hat-inner {
          transform-box: fill-box;
          transform-origin: 50% 85%;
          animation: mxeHatSpring 0.56s cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* --- Conditional iOS Settings Section --- */
        .mxe-set-group {
          background: #FFFFFF;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
          font-family: -apple-system, BlinkMacSystemFont, "Be Vietnam Pro", system-ui, sans-serif;
        }
        .mxe-set-row {
          padding: 12px 15px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          border-bottom: 1px solid #E5E5EA;
          font-size: 13.5px;
          font-weight: 600;
          color: #1C1C1E;
        }
        .mxe-set-row:last-child { border-bottom: 0; }
        .mxe-set-reset {
          width: 100%;
          border: 0;
          background: transparent;
          padding: 13px 15px;
          text-align: left;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 700;
          color: #FF3B30;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .mxe-set-reset:active { background: #FFF1F2; }
        .mxe-ios-sw {
          position: relative;
          width: 46px;
          height: 27px;
          border-radius: 999px;
          border: 0;
          background: #E2E8F0;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.22s ease;
        }
        .mxe-ios-sw.on { background: #34C759; }
        .mxe-ios-sw::after {
          content: "";
          position: absolute;
          top: 2px;
          left: 2px;
          width: 23px;
          height: 23px;
          border-radius: 50%;
          background: #FFFFFF;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
          transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .mxe-ios-sw.on::after { transform: translateX(19px); }
      `;

      function ensureCSS() {
        if (document.getElementById("momon-xmas-egg-css")) return;
        const st = document.createElement("style");
        st.id = "momon-xmas-egg-css";
        st.textContent = MODULE_CSS;
        document.head.appendChild(st);
      }

      /* ==================== 4. ARTWORK ASSETS ==================== */
      function buildEggSVG(uid) {
        return `
          <svg class="mxe-egg-svg is-idle" viewBox="0 0 140 162" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <radialGradient id="${uid}-halo" cx="50%" cy="54%" r="50%">
                <stop offset="0%" stop-color="#FDE047" stop-opacity="0.55"/>
                <stop offset="55%" stop-color="#F59E0B" stop-opacity="0.16"/>
                <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="${uid}-shell" cx="36%" cy="32%" r="68%">
                <stop offset="0%" stop-color="#F43F5E"/>
                <stop offset="38%" stop-color="#C81E3A"/>
                <stop offset="78%" stop-color="#881337"/>
                <stop offset="100%" stop-color="#4C0519"/>
              </radialGradient>
              <linearGradient id="${uid}-band" x1="0" y1="0" x2="1" y2="0.2">
                <stop offset="0%" stop-color="#B45309"/>
                <stop offset="28%" stop-color="#FDE68A"/>
                <stop offset="55%" stop-color="#F59E0B"/>
                <stop offset="82%" stop-color="#FEF3C7"/>
                <stop offset="100%" stop-color="#92400E"/>
              </linearGradient>
              <clipPath id="${uid}-clip-top"><path d="M 0 0 H 140 V 88 L 108 78 L 86 92 L 66 79 L 44 92 L 0 82 Z"/></clipPath>
              <clipPath id="${uid}-clip-bot"><path d="M 0 82 L 44 92 L 66 79 L 86 92 L 108 78 L 140 88 V 162 H 0 Z"/></clipPath>
              <clipPath id="${uid}-egg-shape"><path d="M 70 18 C 36 18 22 66 22 102 C 22 132 42 146 70 146 C 98 146 118 132 118 102 C 118 66 104 18 70 18 Z"/></clipPath>
            </defs>
            <circle cx="70" cy="86" r="64" fill="url(#${uid}-halo)"/>
            <ellipse cx="70" cy="149" rx="34" ry="7" fill="#7F1D1D" opacity="0.22"/>
            <ellipse class="mxe-inner-glow" cx="70" cy="88" rx="42" ry="50" fill="#FEF08A" opacity="0" style="transition:opacity 0.3s ease"/>

            <g class="mxe-egg-top" clip-path="url(#${uid}-clip-top)">
              <g clip-path="url(#${uid}-egg-shape)">
                <path d="M 70 18 C 36 18 22 66 22 102 C 22 132 42 146 70 146 C 98 146 118 132 118 102 C 118 66 104 18 70 18 Z" fill="url(#${uid}-shell)"/>
                <rect x="18" y="76" width="104" height="22" fill="url(#${uid}-band)"/>
                <g stroke="#FDE68A" stroke-width="1.4" stroke-linecap="round" opacity="0.78">
                  <path d="M 70 40 V 58 M 62 44.5 L 78 53.5 M 78 44.5 L 62 53.5"/>
                  <circle cx="70" cy="49" r="2.2" fill="#FFFBEB" stroke="none"/>
                </g>
              </g>
            </g>

            <g class="mxe-egg-bot" clip-path="url(#${uid}-clip-bot)">
              <g clip-path="url(#${uid}-egg-shape)">
                <path d="M 70 18 C 36 18 22 66 22 102 C 22 132 42 146 70 146 C 98 146 118 132 118 102 C 118 66 104 18 70 18 Z" fill="url(#${uid}-shell)"/>
                <rect x="18" y="76" width="104" height="22" fill="url(#${uid}-band)"/>
                <circle cx="70" cy="87" r="7.5" fill="#FFFBEB" stroke="#B45309" stroke-width="1.5"/>
                <path d="M 70 82 L 71.4 85.6 L 75 87 L 71.4 88.4 L 70 92 L 68.6 88.4 L 65 87 L 68.6 85.6 Z" fill="#D97706"/>
                <path d="M 28 114 Q 42 124 56 114 Q 70 124 84 114 Q 98 124 112 114" fill="none" stroke="#FDE68A" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
              </g>
            </g>

            <g class="mxe-crack-1" opacity="0" style="transition:opacity 0.2s ease">
              <path d="M 52 84 L 66 77 L 79 88 L 93 80" stroke="#FEF08A" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
              <path d="M 52 84 L 66 77 L 79 88 L 93 80" stroke="#FFFBEB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
            <g class="mxe-crack-2" opacity="0" style="transition:opacity 0.2s ease">
              <path d="M 26 83 L 44 91 L 66 77 L 86 92 L 108 78 L 116 86 M 66 77 L 60 56 L 72 44 M 86 92 L 94 114 L 82 128"
                    stroke="#FDE047" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.58"/>
              <path d="M 26 83 L 44 91 L 66 77 L 86 92 L 108 78 L 116 86 M 66 77 L 60 56 L 72 44 M 86 92 L 94 114 L 82 128"
                    stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
          </svg>
        `;
      }

      function buildCornerPineSVG(uid) {
        return `
          <svg viewBox="0 0 84 124" fill="none" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" aria-hidden="true">
            <defs>
              <linearGradient id="${uid}-pine" x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stop-color="#1E6F5C"/><stop offset="55%" stop-color="#114B3E"/><stop offset="100%" stop-color="#092E27"/>
              </linearGradient>
            </defs>
            <ellipse cx="42" cy="116" rx="34" ry="8" fill="#E0F2FE" opacity="0.88"/>
            <rect x="37" y="96" width="10" height="19" rx="3" fill="#5C3A21"/>
            <path d="M 42 46 L 10 99 Q 42 106 74 99 Z" fill="url(#${uid}-pine)"/>
            <path d="M 42 29 L 15 74 Q 42 80 69 74 Z" fill="url(#${uid}-pine)"/>
            <path d="M 42 13 L 22 49 Q 42 54 62 49 Z" fill="url(#${uid}-pine)"/>
            <path d="M 22 48 Q 32 44 42 49 Q 52 44 62 48 L 57 39 Q 42 44 27 39 Z" fill="#F0F9FF" opacity="0.88"/>
            <path d="M 16 73 Q 29 68 42 74 Q 55 68 68 73 L 62 63 Q 42 69 22 63 Z" fill="#F0F9FF" opacity="0.82"/>
            <path d="M 42 4 L 44.2 8.8 L 49.4 9.4 L 45.4 12.8 L 46.5 18 L 42 15.3 L 37.5 18 L 38.6 12.8 L 34.6 9.4 L 39.8 8.8 Z" fill="#FDE047"/>
            <circle class="mxe-twinkle-a" cx="36" cy="36" r="2.6" fill="#FDE047"/>
            <circle class="mxe-twinkle-b" cx="48" cy="43" r="2.4" fill="#FB7185"/>
            <circle class="mxe-twinkle-b" cx="29" cy="62" r="2.7" fill="#FBBF24"/>
            <circle class="mxe-twinkle-a" cx="46" cy="60" r="2.6" fill="#F43F5E"/>
            <circle class="mxe-twinkle-b" cx="25" cy="86" r="2.8" fill="#FB7185"/>
            <circle class="mxe-twinkle-a" cx="41" cy="83" r="2.9" fill="#FDE047"/>
          </svg>
        `;
      }

      function getSnowCapSVG() {
        return `
          <svg viewBox="0 0 220 22" preserveAspectRatio="none" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M 2 9 C 16 1 36 2 52 8 C 66 13 78 2 98 6 C 118 10 132 1 154 7 C 174 12 194 2 218 8 C 219 12 214 16 205 14 C 194 12 186 19 172 15 C 158 11 146 18 130 14 C 114 10 100 18 82 14 C 66 11 52 19 36 14 C 22 10 10 16 2 12 Z"
                  fill="#FFFFFF" fill-opacity="0.94"/>
          </svg>
        `;
      }

      /* Full-Bleed Cozy Christmas Cabin (preserveAspectRatio="xMidYMax slice" -> Anchored to Bottom!) */
      function getCozyHomeSceneSVG(uid) {
        const id = uid || ("mxe-cabin-" + Math.random().toString(36).slice(2, 7));
        return `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <defs>
              <linearGradient id="${id}-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#3E2017"/><stop offset="36%" stop-color="#5D3020"/><stop offset="76%" stop-color="#763F29"/><stop offset="100%" stop-color="#582D1E"/>
              </linearGradient>
              <linearGradient id="${id}-topvig" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1E0D14" stop-opacity="0.5"/><stop offset="28%" stop-color="#1E0D14" stop-opacity="0.12"/><stop offset="52%" stop-color="#1E0D14" stop-opacity="0"/>
              </linearGradient>
              <linearGradient id="${id}-night" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0A1931"/><stop offset="56%" stop-color="#1B3A63"/><stop offset="100%" stop-color="#3B5E8C"/>
              </linearGradient>
              <radialGradient id="${id}-hearth" cx="22%" cy="68%" r="62%">
                <stop offset="0%" stop-color="#FDBA74" stop-opacity="0.46"/><stop offset="48%" stop-color="#F59E0B" stop-opacity="0.16"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="${id}-centerglow" cx="50%" cy="56%" r="36%">
                <stop offset="0%" stop-color="#FFF7ED" stop-opacity="0.28"/><stop offset="65%" stop-color="#FDE68A" stop-opacity="0.08"/><stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="${id}-floor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#784228"/><stop offset="50%" stop-color="#61331E"/><stop offset="100%" stop-color="#432113"/>
              </linearGradient>
              <linearGradient id="${id}-tree" x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stop-color="#1E7458"/><stop offset="55%" stop-color="#114C3A"/><stop offset="100%" stop-color="#092E24"/>
              </linearGradient>
              <linearGradient id="${id}-brick" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#A63A2B"/><stop offset="100%" stop-color="#7C261D"/>
              </linearGradient>
              <clipPath id="${id}-winclip"><path d="M 118 296 C 118 216 272 216 272 296 V 454 H 118 Z"/></clipPath>
            </defs>

            <!-- Wall -->
            <rect width="390" height="590" fill="url(#${id}-wall)"/>
            <g stroke="#3F1E14" stroke-width="1.4" opacity="0.34">
              <line x1="0" y1="208" x2="390" y2="208"/><line x1="0" y1="260" x2="390" y2="260"/>
              <line x1="0" y1="312" x2="390" y2="312"/><line x1="0" y1="364" x2="390" y2="364"/>
              <line x1="0" y1="416" x2="390" y2="416"/><line x1="0" y1="468" x2="390" y2="468"/>
            </g>

            <!-- Ceiling Pine Garland & Multi-Color Fairy Lights -->
            <path d="M -8 194 Q 68 232 136 198 Q 204 236 276 198 Q 338 230 398 194" fill="none" stroke="#14532D" stroke-width="11" stroke-linecap="round" opacity="0.92"/>
            <path d="M -8 194 Q 68 232 136 198 Q 204 236 276 198 Q 338 230 398 194" fill="none" stroke="#166534" stroke-width="6" stroke-dasharray="10 6"/>
            <path d="M -8 202 Q 68 242 136 208 Q 204 246 276 208 Q 338 240 398 202" fill="none" stroke="#361A10" stroke-width="1.6"/>
            <g>
              <circle class="mxe-twinkle-a" cx="38" cy="218" r="7" fill="#FDE047" opacity="0.22"/><circle class="mxe-twinkle-a" cx="38" cy="218" r="3.4" fill="#FFFBEB"/>
              <circle class="mxe-twinkle-b" cx="84" cy="224" r="7" fill="#FB7185" opacity="0.22"/><circle class="mxe-twinkle-b" cx="84" cy="224" r="3.4" fill="#FB7185"/>
              <circle class="mxe-twinkle-c" cx="128" cy="210" r="7" fill="#34D399" opacity="0.22"/><circle class="mxe-twinkle-c" cx="128" cy="210" r="3.2" fill="#6EE7B7"/>
              <circle class="mxe-twinkle-a" cx="170" cy="222" r="7" fill="#FDE047" opacity="0.22"/><circle class="mxe-twinkle-a" cx="170" cy="222" r="3.4" fill="#FEF08A"/>
              <circle class="mxe-twinkle-b" cx="222" cy="226" r="7" fill="#38BDF8" opacity="0.22"/><circle class="mxe-twinkle-b" cx="222" cy="226" r="3.4" fill="#7DD3FC"/>
              <circle class="mxe-twinkle-c" cx="268" cy="210" r="7" fill="#FB7185" opacity="0.22"/><circle class="mxe-twinkle-c" cx="268" cy="210" r="3.2" fill="#FDA4AF"/>
              <circle class="mxe-twinkle-a" cx="310" cy="220" r="7" fill="#FDE047" opacity="0.22"/><circle class="mxe-twinkle-a" cx="310" cy="220" r="3.4" fill="#FFFBEB"/>
              <circle class="mxe-twinkle-b" cx="356" cy="218" r="7" fill="#34D399" opacity="0.22"/><circle class="mxe-twinkle-b" cx="356" cy="218" r="3.4" fill="#6EE7B7"/>
            </g>

            <!-- Arched Window with Aurora & Falling Snow -->
            <path d="M 110 294 C 110 206 280 206 280 294 V 462 H 110 Z" fill="#4B2518"/>
            <g clip-path="url(#${id}-winclip)">
              <rect x="116" y="210" width="160" height="248" fill="url(#${id}-night)"/>
              <ellipse cx="188" cy="274" rx="74" ry="26" fill="#34D399" opacity="0.16"/>
              <ellipse cx="222" cy="296" rx="64" ry="22" fill="#A78BFA" opacity="0.14"/>
              <circle cx="232" cy="274" r="28" fill="#FEF08A" opacity="0.22"/>
              <path d="M 230 260 A 13 13 0 1 0 245 278 A 10 10 0 1 1 230 260 Z" fill="#FFFBEB"/>
              <path d="M 116 416 Q 170 384 224 408 Q 254 392 276 412 V 456 H 116 Z" fill="#E0F2FE" opacity="0.86"/>
              <path d="M 142 374 L 126 420 H 158 Z" fill="#173854"/>
              <path d="M 244 368 L 226 422 H 262 Z" fill="#12304A"/>
              <g class="mxe-win-snow-1" fill="#FFFFFF">
                <circle cx="136" cy="242" r="2.2"/><circle cx="164" cy="264" r="1.8"/><circle cx="204" cy="248" r="2.4"/>
                <circle cx="242" cy="284" r="1.9"/><circle cx="152" cy="318" r="2.1"/><circle cx="220" cy="336" r="2.0"/>
              </g>
              <g class="mxe-win-snow-2" fill="#E0F2FE">
                <circle cx="148" cy="228" r="1.7"/><circle cx="186" cy="276" r="2.3"/><circle cx="256" cy="256" r="1.8"/>
                <circle cx="172" cy="340" r="2.2"/><circle cx="234" cy="312" r="1.6"/>
              </g>
            </g>
            <path d="M 118 296 C 118 216 272 216 272 296 V 454 H 118 Z" fill="none" stroke="#6E3925" stroke-width="6"/>
            <line x1="195" y1="234" x2="195" y2="454" stroke="#6E3925" stroke-width="4.2"/>
            <line x1="118" y1="348" x2="272" y2="348" stroke="#6E3925" stroke-width="4.2"/>
            <rect x="106" y="452" width="178" height="12" rx="5" fill="#7D432C"/>

            <!-- Floor -->
            <rect x="0" y="582" width="390" height="262" fill="url(#${id}-floor)"/>
            <rect x="0" y="572" width="390" height="12" fill="#492316"/>
            <g stroke="#3A1B10" stroke-width="1.3" opacity="0.45">
              <line x1="0" y1="616" x2="390" y2="616"/><line x1="0" y1="660" x2="390" y2="660"/>
              <line x1="0" y1="712" x2="390" y2="712"/><line x1="0" y1="772" x2="390" y2="772"/>
              <line x1="96" y1="584" x2="32" y2="844"/><line x1="294" y1="584" x2="358" y2="844"/>
            </g>

            <rect class="mxe-hearth-glow" width="390" height="844" fill="url(#${id}-hearth)"/>
            <rect width="390" height="844" fill="url(#${id}-centerglow)"/>

            <!-- Left Fireplace & Wreath -->
            <g>
              <g transform="translate(52, 382)">
                <circle r="28" fill="none" stroke="#14532D" stroke-width="11"/>
                <circle r="28" fill="none" stroke="#166534" stroke-width="6" stroke-dasharray="9 5"/>
                <circle cx="-16" cy="-16" r="2.8" fill="#EF4444"/><circle cx="18" cy="-14" r="2.8" fill="#EF4444"/>
                <circle cx="0" cy="24" r="4.5" fill="#EF4444"/>
              </g>
              <rect x="-8" y="454" width="114" height="148" rx="6" fill="url(#${id}-brick)"/>
              <rect x="-10" y="442" width="124" height="16" rx="6" fill="#522618"/>
              <g transform="translate(18, 456)">
                <rect x="0" y="0" width="16" height="7" rx="3" fill="#FFFBEB"/>
                <path d="M 2 7 H 14 V 24 C 14 30 22 30 22 36 C 22 41 14 42 8 39 C 3 37 2 31 2 24 Z" fill="#DC2626"/>
              </g>
              <g transform="translate(66, 456)">
                <rect x="0" y="0" width="16" height="7" rx="3" fill="#FFFBEB"/>
                <path d="M 2 7 H 14 V 24 C 14 30 22 30 22 36 C 22 41 14 42 8 39 C 3 37 2 31 2 24 Z" fill="#15803D"/>
              </g>
              <path d="M 14 598 V 534 C 14 504 86 504 86 534 V 598 Z" fill="#1F0D09"/>
              <path class="mxe-flame-main" d="M 50 520 C 64 538 72 554 68 574 C 64 584 36 584 32 574 C 28 554 36 538 50 520 Z" fill="#F97316"/>
              <path class="mxe-flame-core" d="M 50 536 C 59 548 63 560 60 574 C 57 581 43 581 40 574 C 37 560 41 548 50 536 Z" fill="#FDE047"/>
              <circle class="mxe-ember-1" cx="42" cy="542" r="2.2" fill="#FDE047"/>
              <circle class="mxe-ember-2" cx="58" cy="548" r="1.8" fill="#FB923C"/>
              <circle class="mxe-ember-3" cx="50" cy="536" r="2.0" fill="#FEF08A"/>
              <rect x="-10" y="594" width="126" height="12" rx="5" fill="#A89082"/>
            </g>

            <!-- Right Decorated Christmas Tree & Gifts -->
            <g transform="translate(274, 336)">
              <ellipse cx="66" cy="272" rx="54" ry="12" fill="#2A1109" opacity="0.4"/>
              <rect x="57" y="232" width="18" height="36" rx="4" fill="#4F2817"/>
              <path d="M 66 98 L 4 244 Q 66 260 128 244 Z" fill="url(#${id}-tree)"/>
              <path d="M 66 56 L 16 184 Q 66 198 116 184 Z" fill="url(#${id}-tree)"/>
              <path d="M 66 20 L 28 124 Q 66 135 104 124 Z" fill="url(#${id}-tree)"/>
              <circle class="mxe-twinkle-a" cx="66" cy="18" r="20" fill="#FDE047" opacity="0.24"/>
              <path d="M 66 4 L 70 13.5 L 80 14.5 L 72.5 21 L 74.5 31 L 66 25.8 L 57.5 31 L 59.5 21 L 52 14.5 L 62 13.5 Z" fill="#FDE047"/>
              <path d="M 38 110 Q 66 128 96 108" fill="none" stroke="#FDE68A" stroke-width="2" opacity="0.72"/>
              <path d="M 24 166 Q 66 190 108 164" fill="none" stroke="#FDE68A" stroke-width="2.2" opacity="0.72"/>
              <path d="M 12 224 Q 66 252 120 222" fill="none" stroke="#FDE68A" stroke-width="2.4" opacity="0.72"/>
              <circle cx="52" cy="86" r="5" fill="#EF4444"/><circle cx="78" cy="96" r="4.5" fill="#FBBF24"/>
              <circle cx="44" cy="144" r="5.5" fill="#FDE047"/><circle cx="92" cy="164" r="5" fill="#EF4444"/>
              <circle cx="34" cy="206" r="5" fill="#38BDF8"/><circle cx="82" cy="212" r="5.2" fill="#F472B6"/>
              <circle class="mxe-twinkle-a" cx="62" cy="64" r="3.4" fill="#FFFBEB"/>
              <circle class="mxe-twinkle-b" cx="84" cy="126" r="3.4" fill="#FEF08A"/>
              <circle class="mxe-twinkle-c" cx="46" cy="176" r="3.6" fill="#7DD3FC"/>
              <circle class="mxe-twinkle-b" cx="68" cy="196" r="3.4" fill="#FDA4AF"/>
              <circle class="mxe-twinkle-a" cx="98" cy="218" r="3.4" fill="#FEF08A"/>
              <g transform="translate(8, 240)">
                <rect x="0" y="6" width="36" height="28" rx="5" fill="#F472B6"/>
                <rect x="15" y="6" width="6" height="28" fill="#FEF08A"/>
                <rect x="0" y="17" width="36" height="5" fill="#FEF08A"/>
              </g>
              <g transform="translate(50, 246)">
                <rect x="0" y="4" width="32" height="24" rx="5" fill="#FBBF24"/>
                <rect x="13" y="4" width="6" height="24" fill="#DC2626"/>
              </g>
            </g>

            <!-- Center Rug Anchored Under Character -->
            <g transform="translate(195, 650)">
              <ellipse cx="0" cy="6" rx="132" ry="40" fill="#2A1109" opacity="0.35"/>
              <ellipse cx="0" cy="0" rx="128" ry="38" fill="#B91C1C"/>
              <ellipse cx="0" cy="0" rx="116" ry="33" fill="none" stroke="#FFFBEB" stroke-width="3.5" stroke-dasharray="10 6"/>
              <ellipse cx="0" cy="0" rx="96" ry="26" fill="#991B1B" stroke="#FDE68A" stroke-width="1.6"/>
            </g>

            <rect width="390" height="844" fill="url(#${id}-topvig)"/>
          </svg>
        `;
      }

      /* ==================== 5. MOUNT 3-TAP CHRISTMAS EGG ==================== */
      function mountEgg(containerEl, opts) {
        ensureCSS();
        if (!containerEl) return null;
        const options = opts || {};
        const uid = "mxe-egg-" + Math.random().toString(36).slice(2, 7);

        let taps = isUnlocked() ? 3 : 0;

        const card = document.createElement("div");
        card.className = "mxe-card" + (taps >= 3 ? " is-hatched" : "");
        card.innerHTML = `
          <div class="mxe-pre-box">
            <div style="font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#B45309;margin-bottom:2px">
              ✦ Vật thể bí ẩn cuối trang ✦
            </div>
            <div class="mxe-stage" role="button" tabindex="0" aria-label="Quả trứng Giáng sinh bí ẩn">
              <div class="mxe-spark-layer"></div>
              ${buildEggSVG(uid)}
            </div>
            <div class="mxe-caption">Chạm mạnh 3 lần vào quả trứng đang rung thử xem...</div>
            <div class="mxe-taps-bar">
              <span class="mxe-tap-dot"></span><span class="mxe-tap-dot"></span><span class="mxe-tap-dot"></span>
            </div>
          </div>

          <div class="mxe-unlocked-box">
            <div class="mxe-celebrate-pill">🎄 Đã mở khóa Mùa Giáng Sinh Momon!</div>
            <button type="button" class="mxe-unlock-music" id="mxe-unlock-music" aria-label="Tắt nhạc Giáng Sinh">🔊 Tắt nhạc</button>
          </div>
        `;

        containerEl.innerHTML = "";
        containerEl.appendChild(card);

        const stageEl    = card.querySelector(".mxe-stage");
        const eggSvg     = card.querySelector(".mxe-egg-svg");
        const sparkLayer = card.querySelector(".mxe-spark-layer");
        const crack1     = card.querySelector(".mxe-crack-1");
        const crack2     = card.querySelector(".mxe-crack-2");
        const innerGlow  = card.querySelector(".mxe-inner-glow");
        const caption    = card.querySelector(".mxe-caption");
        const dots       = card.querySelectorAll(".mxe-tap-dot");

        function spawnSparks(count, celebrate) {
          const glyphs = celebrate ? ["❄️", "✦", "★", "✨", "🎄"] : ["✦", "★", "✨"];
          const colors = celebrate ? ["#FFFFFF", "#FDE047", "#F43F5E", "#38BDF8"] : ["#FDE047", "#F59E0B"];
          for (let i = 0; i < count; i++) {
            const sp = document.createElement("span");
            sp.className = "mxe-spark";
            sp.textContent = glyphs[i % glyphs.length];
            sp.style.color = colors[i % colors.length];
            sp.style.fontSize = (celebrate ? 12 + Math.random() * 10 : 10 + Math.random() * 6) + "px";
            const angle = (Math.PI * 2 * i) / count;
            const dist = (celebrate ? 56 : 36) + Math.random() * (celebrate ? 64 : 30);
            sp.style.setProperty("--dx", Math.round(Math.cos(angle) * dist) + "px");
            sp.style.setProperty("--dy", Math.round(Math.sin(angle) * dist - 14) + "px");
            sp.style.setProperty("--dur", (celebrate ? 0.95 : 0.65) + "s");
            sparkLayer.appendChild(sp);
            setTimeout(() => sp.remove(), 1200);
          }
        }

        function handleTap() {
          if (taps >= 3) return;
          taps += 1;
          dots.forEach((d, idx) => d.classList.toggle("on", idx < taps));
          eggSvg.classList.remove("is-idle", "is-shake-1", "is-shake-2");
          void eggSvg.offsetWidth;

          if (taps === 1) {
            crack1.setAttribute("opacity", "1");
            eggSvg.classList.add("is-shake-1");
            caption.textContent = "Ơ... bên trong hình như có gì đó đang rung?";
            AudioDirector.sfxCrack(1);
            spawnSparks(10, false);
          } else if (taps === 2) {
            crack1.setAttribute("opacity", "1");
            crack2.setAttribute("opacity", "1");
            innerGlow.setAttribute("opacity", "0.52");
            eggSvg.classList.add("is-shake-2");
            caption.textContent = "Sắp vỡ rồi! Chạm mạnh thêm 1 nhịp nữa!";
            AudioDirector.sfxCrack(2);
            spawnSparks(18, false);
          } else if (taps === 3) {
            crack2.setAttribute("opacity", "1");
            innerGlow.setAttribute("opacity", "0.95");
            AudioDirector.sfxUnlock();
            spawnSparks(28, true);
            setTimeout(() => {
              card.classList.add("is-hatched");
              unlock();
              if (typeof options.onUnlock === "function") { try { options.onUnlock(); } catch (_) {} }
            }, 340);
          }
        }

        stageEl.addEventListener("click", handleTap);

        // Nút Tắt/Mở nhạc ngay trong thẻ sau khi mở trứng.
        const musicBtn = card.querySelector("#mxe-unlock-music");
        function syncMusicBtn() {
          if (!musicBtn) return;
          const muted = isMuted();
          musicBtn.classList.toggle("is-muted", muted);
          musicBtn.textContent = muted ? "🔇 Mở nhạc" : "🔊 Tắt nhạc";
          musicBtn.setAttribute("aria-label", muted ? "Mở nhạc Giáng Sinh" : "Tắt nhạc Giáng Sinh");
        }
        if (musicBtn) musicBtn.addEventListener("click", () => { toggleMute(); syncMusicBtn(); });
        syncMusicBtn();
        onChange(syncMusicBtn);

        function resetEggUI() {
          taps = 0;
          card.classList.remove("is-hatched");
          crack1.setAttribute("opacity", "0");
          crack2.setAttribute("opacity", "0");
          innerGlow.setAttribute("opacity", "0");
          eggSvg.classList.remove("is-shake-1", "is-shake-2");
          eggSvg.classList.add("is-idle");
          caption.textContent = "Chạm mạnh 3 lần vào quả trứng đang rung thử xem...";
          dots.forEach((d) => d.classList.remove("on"));
        }

        const unsub = onChange(() => {
          if (!isUnlocked() && taps >= 3) resetEggUI();
        });

        return { resetEgg: resetEggUI, destroy: () => { unsub(); card.remove(); } };
      }

      /* ==================== 6. FULL-BLEED iOS OVERLAY + CONDITIONAL MUTE PILL ==================== */
      function mountIOSOverlay(containerEl, opts) {
        ensureCSS();
        if (!containerEl) return null;
        const options = opts || {};
        const forceTheme = !!options.forceTheme;

        containerEl.querySelectorAll(".mxe-ios-sky, .mxe-ios-snow-canvas, .mxe-ios-tree, .mxe-mute-pill").forEach((n) => n.remove());

        const sky = document.createElement("div");
        sky.className = "mxe-ios-sky";
        sky.innerHTML = `<div class="mxe-ios-aurora"></div>`;

        const starsSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        starsSvg.setAttribute("viewBox", "0 0 390 844");
        starsSvg.setAttribute("preserveAspectRatio", "xMidYMid slice");
        const starCoords = [
          [42, 86, 1.8], [116, 134, 1.4], [288, 96, 2.0], [344, 162, 1.5],
          [78, 240, 1.6], [218, 198, 1.7], [312, 278, 1.4], [156, 310, 1.3],
          [52, 392, 1.5], [336, 412, 1.8], [194, 108, 1.4], [262, 348, 1.5],
          [92, 178, 1.7], [326, 212, 1.6]
        ];
        const sparkleStars = [
          `<circle cx="318" cy="128" r="32" fill="#FEF08A" opacity="0.14"/>`,
          `<path d="M 316 112 A 15 15 0 1 0 333 132 A 11.5 11.5 0 1 1 316 112 Z" fill="#FEF9C3" opacity="0.92"/>`,
          `<g class="mxe-shooting-star"><line x1="330" y1="84" x2="365" y2="62" stroke="#FEF08A" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/><circle cx="330" cy="84" r="2.4" fill="#FFFFFF"/></g>`,
          `<path class="mxe-twinkle-a" d="M 64 116 L 66 122 L 72 124 L 66 126 L 64 132 L 62 126 L 56 124 L 62 122 Z" fill="#FEF08A"/>`,
          `<path class="mxe-twinkle-b" d="M 248 152 L 250 157 L 255 159 L 250 161 L 248 166 L 246 161 L 241 159 L 246 157 Z" fill="#E0F2FE"/>`
        ].join("");
        starsSvg.innerHTML = sparkleStars + starCoords.map((p, idx) =>
          `<circle class="${idx % 3 === 0 ? "mxe-twinkle-a" : idx % 3 === 1 ? "mxe-twinkle-b" : "mxe-twinkle-c"}" cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#FFFFFF" opacity="0.82"/>`
        ).join("");
        sky.appendChild(starsSvg);

        const canvas = document.createElement("canvas");
        canvas.className = "mxe-ios-snow-canvas";

        const treeL = document.createElement("div");
        treeL.className = "mxe-ios-tree left";
        treeL.innerHTML = buildCornerPineSVG("mxe-pl-" + Math.random().toString(36).slice(2, 6));

        const treeR = document.createElement("div");
        treeR.className = "mxe-ios-tree right";
        treeR.innerHTML = buildCornerPineSVG("mxe-pr-" + Math.random().toString(36).slice(2, 6));

        // Floating Mute/Unmute Pill (ONLY visible when isUnlocked() === true!)
        const mutePill = document.createElement("button");
        mutePill.type = "button";
        mutePill.className = "mxe-mute-pill";
        mutePill.addEventListener("click", () => {
          toggleMute();
          syncOverlay();
        });

        containerEl.prepend(sky);
        containerEl.appendChild(treeL);
        containerEl.appendChild(treeR);
        containerEl.appendChild(canvas);
        containerEl.appendChild(mutePill);

        const c2d = canvas.getContext("2d");
        let rafId = null, flakes = [], w = 0, h = 0;

        function initFlakes() {
          flakes = [];
          for (let i = 0; i < 26; i++) {
            const depth = Math.random();
            flakes.push({
              x: Math.random() * (w || 390),
              y: Math.random() * (h || 844),
              r: 1.4 + depth * 3.1,
              speedY: 0.45 + depth * 1.15,
              driftAmp: 0.25 + depth * 0.55,
              phase: Math.random() * Math.PI * 2,
              alpha: 0.28 + depth * 0.58
            });
          }
        }

        function resizeCanvas() {
          const rect = containerEl.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          w = Math.max(1, Math.round(rect.width || 390));
          h = Math.max(1, Math.round(rect.height || 844));
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          if (c2d) c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
          if (!flakes.length) initFlakes();
        }

        let lastSnowMs = 0;
        function tickSnow(now) {
          if (!c2d) return;
          rafId = requestAnimationFrame(tickSnow);
          const elapsed = now - lastSnowMs;
          lastSnowMs = now;
          if (document.hidden || containerEl.querySelector(".app-window.open, .fb-win.open, .zl-win.open, .iap-win.open")) return;
          const step = Math.min(32, Math.max(0, elapsed)) / 16.67;
          c2d.clearRect(0, 0, w, h);
          c2d.fillStyle = "#FFFFFF";
          for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.phase += 0.016 * step;
            f.y += f.speedY * 0.8 * step;
            f.x += Math.sin(f.phase) * f.driftAmp * 0.65 * step;
            if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
            if (f.x > w + 8) f.x = -8;
            if (f.x < -8) f.x = w + 8;

            c2d.globalAlpha = f.alpha;
            c2d.beginPath();
            c2d.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            c2d.fill();
          }
          c2d.globalAlpha = 1;
        }

        function startSnow() { resizeCanvas(); if (!rafId) rafId = requestAnimationFrame(tickSnow); }
        function stopSnow() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }

        let ro = null;
        if (typeof ResizeObserver !== "undefined") {
          ro = new ResizeObserver(() => resizeCanvas());
          ro.observe(containerEl);
        }

        function syncOverlay() {
          const unlocked = isUnlocked();
          const active = forceTheme || isEnabled();
          const muted = isMuted();

          sky.style.opacity = active ? "1" : "0";
          canvas.style.opacity = active ? "1" : "0";
          treeL.style.opacity = active ? "1" : "0";
          treeR.style.opacity = active ? "1" : "0";

          // CRITICAL: Floating Mute Pill ONLY visible when isUnlocked() === true!
          mutePill.style.display = unlocked ? "inline-flex" : "none";
          mutePill.classList.toggle("is-muted", muted);
          mutePill.textContent = muted ? "🔇 Bật nhạc" : "🔊 Tắt nhạc";

          if (active && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) startSnow();
          else stopSnow();
        }

        const unsub = onChange(syncOverlay);
        syncOverlay();

        return {
          refresh: syncOverlay,
          resize: resizeCanvas,
          destroy: () => { unsub(); stopSnow(); if (ro) ro.disconnect(); sky.remove(); canvas.remove(); treeL.remove(); treeR.remove(); mutePill.remove(); }
        };
      }

      /* ==================== 7. FULL-BLEED HOME CABIN SCENE ==================== */
      function mountHomeScene(shellEl, opts) {
        ensureCSS();
        const host = shellEl || document.getElementById("home-shell");
        if (!host) return null;
        const forceVisible = !!(opts && opts.forceVisible);

        let layer = host.querySelector("#momon-xmas-home-backdrop");
        if (!layer) {
          layer = document.createElement("div");
          layer.id = "momon-xmas-home-backdrop";
          layer.className = "mxe-home-backdrop";
          layer.innerHTML = getCozyHomeSceneSVG();
          const fg = host.querySelector(".top-ribbon, .home-stage, .home-ui-overlay, main");
          if (fg) host.insertBefore(layer, fg);
          else host.prepend(layer);
        }

        function sync() {
          const active = forceVisible || isEnabled();
          layer.style.opacity = active ? "1" : "0";
          layer.style.display = active ? "block" : "none";
        }

        const unsub = onChange(sync);
        sync();
        return { refresh: sync, destroy: () => { unsub(); layer.remove(); } };
      }

      /* ==================== 8. CONDITIONAL iOS SETTINGS SECTION (HIDDEN WHEN LOCKED!) ==================== */
      function mountSettingsSection(containerEl) {
        ensureCSS();
        if (!containerEl) return null;

        const wrap = document.createElement("div");
        wrap.className = "mxe-set-group";
        containerEl.innerHTML = "";
        containerEl.appendChild(wrap);

        function render() {
          if (!isUnlocked()) {
            wrap.style.display = "none";
            wrap.innerHTML = "";
            return;
          }
          wrap.style.display = "block";
          const on = isEnabled();
          const musicOn = !isMuted();
          wrap.innerHTML = `
            <div class="mxe-set-row">
              <span>Chế độ Giáng Sinh Momon 🎄</span>
              <button type="button" class="mxe-ios-sw ${on ? "on" : ""}" data-mxe-sw="theme" aria-label="Bật tắt Giáng Sinh"></button>
            </div>
            <div class="mxe-set-row">
              <span>Nhạc Giáng Sinh (MIN → Hộp nhạc) 🎵</span>
              <button type="button" class="mxe-ios-sw ${musicOn ? "on" : ""}" data-mxe-sw="music" aria-label="Bật tắt nhạc Giáng Sinh"></button>
            </div>
            <div class="mxe-set-row" style="padding:0">
              <button type="button" class="mxe-set-reset" data-mxe-reset="1">Đặt lại Easter Egg Giáng Sinh</button>
            </div>
          `;
        }

        wrap.addEventListener("click", (e) => {
          const sw = e.target.closest("[data-mxe-sw]");
          if (sw) {
            if (sw.dataset.mxeSw === "theme") toggleEnabled();
            else if (sw.dataset.mxeSw === "music") toggleMute();
            return;
          }
          if (e.target.closest("[data-mxe-reset]")) {
            reset();
          }
        });

        const unsub = onChange(render);
        render();
        return { refresh: render, destroy: () => { unsub(); wrap.remove(); } };
      }

      /* ==================== 9. RIG-SAFE SANTA HAT (10 ROLES + ENGLISH ALIASES) ==================== */
      const HAT_OFFSETS = {
        vo: { x: 0, y: -4, scale: 1.02, rotate: -4 },
        chong: { x: 0, y: -5, scale: 1.00, rotate: 3 },
        me: { x: 0, y: -8, scale: 0.98, rotate: -3 },
        ba: { x: 0, y: -4, scale: 1.00, rotate: 2 },
        ban_gai: { x: -7, y: -4, scale: 0.95, rotate: -11 },
        ban_trai: { x: 2, y: -6, scale: 1.02, rotate: 5 },
        thu_ky: { x: 0, y: -4, scale: 0.99, rotate: -4 },
        con_vit: { x: -6, y: 11, scale: 0.92, rotate: -9 },
        co_van: { x: 0, y: -5, scale: 1.00, rotate: 2 },
        meo_than_tai: { x: 0, y: 12, scale: 0.84, rotate: 0 }
      };
      const ROLE_ALIAS = {
        wife: "vo", husband: "chong", mom: "me", dad: "ba",
        girlfriend: "ban_gai", boyfriend: "ban_trai", secretary: "thu_ky",
        duck: "con_vit", advisor: "co_van", cat: "meo_than_tai", bestie: "ban_gai"
      };
      const FESTIVE_QUOTES = {
        vo: "Giáng sinh ấm áp nha chồng! Nhưng thấy sale Noel thì nhớ hỏi vợ trước khi quẹt thẻ đấy nhé 🎄",
        chong: "Noel vui vẻ nha vợ yêu! Cứ yên tâm diện đồ đi chơi, két tiết kiệm anh vẫn canh kỹ 100% 🎅",
        me: "Giáng sinh an lành nha con! Cuối năm nhiều cám dỗ lắm, nhớ giữ kỷ luật ví nha ❄️",
        ba: "Chúc con mùa Giáng sinh bình an! Chi tiêu có chừng mực mới là bản lĩnh 🎄",
        ban_gai: "Giáng sinh này đi ngắm đèn với em nha! Đừng để nhạc Noel làm mềm lòng phá két đó hihi ✨",
        ban_trai: "Merry Christmas! Hôm nay anh canh ví siêu chặt, tối mình đi dạo phố không lo cháy túi nha 🎅",
        thu_ky: "Kính chúc sếp mùa lễ an lành! Chi tiêu tháng 12 thường tăng +34%, tôi đã bật lá chắn tối đa ❄️",
        con_vit: "Quạc quạc! Tuyết rơi rồi nè! Nhớ giữ chuỗi ngày xanh để Noel năm nay ví vẫn mập ú nha 🎄",
        co_van: "Chế độ bảo vệ lễ hội đang kích hoạt: 0 rủi ro lừa đảo mùa sale, hạn mức ngày tối ưu ✨",
        meo_than_tai: "Meow~ Giáng sinh phát tài! Giữ chắc két sắt để năm mới rước lộc đầy nhà nha chủ nhân 🧧🎄"
      };

      function resolveRole(id) { return HAT_OFFSETS[id] ? id : (ROLE_ALIAS[id] || "ban_gai"); }

      function removeSantaHat(svgRoot) {
        if (!svgRoot) return;
        svgRoot.querySelectorAll(".momon-xmas-hat").forEach((n) => n.remove());
      }

      function attachSantaHat(svgRoot, charId) {
        ensureCSS();
        if (!svgRoot) return null;
        removeSantaHat(svgRoot);
        const headGroup = svgRoot.querySelector(".rig-head");
        if (!headGroup) return null;

        const key = resolveRole(charId);
        const cfg = HAT_OFFSETS[key] || { x: 0, y: -4, scale: 1, rotate: -3 };
        const uid = "mxe-hat-" + Math.random().toString(36).slice(2, 7);
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("class", "momon-xmas-hat");
        g.setAttribute("transform", `translate(${110 + cfg.x}, ${44 + cfg.y}) rotate(${cfg.rotate}) scale(${cfg.scale}) translate(-110, -44)`);
        g.innerHTML = `
          <defs>
            <linearGradient id="${uid}-velvet" x1="0.15" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stop-color="#F43F5E"/><stop offset="48%" stop-color="#DC2626"/><stop offset="100%" stop-color="#991B1B"/>
            </linearGradient>
            <linearGradient id="${uid}-fur" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#E2E8F0"/>
            </linearGradient>
          </defs>
          <g class="xmas-hat-inner">
            <g class="xmas-hat-tail">
              <path d="M 122 10 C 146 8 158 22 157 42 C 150 40 144 35 138 34 C 138 24 130 18 118 16 Z" fill="#B91C1C" stroke="#7F1D1D" stroke-width="1"/>
              <circle cx="155" cy="44" r="9.5" fill="url(#${uid}-fur)" stroke="#CBD5E1" stroke-width="1"/>
            </g>
            <path d="M 70 43 C 73 16 96 4 123 10 C 138 13 145 27 146 43 Z" fill="url(#${uid}-velvet)"/>
            <g fill="url(#${uid}-fur)" stroke="#CBD5E1" stroke-width="1.1">
              <rect x="65" y="38" width="90" height="15" rx="7.5"/>
              <circle cx="72" cy="46" r="7.5" stroke="none"/><circle cx="88" cy="47" r="8" stroke="none"/>
              <circle cx="108" cy="47.5" r="8.2" stroke="none"/><circle cx="128" cy="47" r="8" stroke="none"/><circle cx="147" cy="46" r="7.5" stroke="none"/>
            </g>
          </g>
        `;
        headGroup.appendChild(g);
        return g;
      }

      function bounceHat(svgRoot) {
        if (!svgRoot) return;
        const hat = svgRoot.querySelector(".momon-xmas-hat");
        if (!hat) return;
        hat.classList.remove("is-bouncing");
        void hat.offsetWidth;
        hat.classList.add("is-bouncing");
        setTimeout(() => hat.classList.remove("is-bouncing"), 620);
      }

      function getFestiveQuote(charId) { return FESTIVE_QUOTES[resolveRole(charId)] || FESTIVE_QUOTES.ban_gai; }

      const ZALO_EVENTS = [
        {
          id: "xmas_mom_gift",
          delayMs: 120000,
          senderId: "me",
          senderName: "Mẹ Yêu ❤️",
          pushTitle: "Zalo • Mẹ Yêu ❤️",
          pushBody: "Giáng sinh vui vẻ nha con! Mẹ gửi lì xì Noel +300.000đ 🎄",
          message: "Giáng sinh vui vẻ nha con! Cuối năm lạnh rồi, mẹ gửi chút lì xì Noel để tối đi ăn ấm bụng nhé 🎄❤️",
          luckyMoney: { amount: 300000, label: "Lì xì Noel từ Mẹ Yêu", sacombankNote: "Me Yeu gui li xi Giang Sinh Noel", claimed: false }
        },
        {
          id: "xmas_colleague_invite",
          delayMs: 360000,
          senderId: "dong_nghiep",
          senderName: "Hoàng Minh (Đồng nghiệp)",
          pushTitle: "Zalo • Hoàng Minh",
          pushBody: "Tối nay phố đi bộ lên đèn đẹp lắm, đi cà phê Noel không?",
          message: "Ê tối nay phố đi bộ lên đèn Giáng sinh lung linh lắm, team mình rủ nhau ra làm ly cà phê chụp ảnh nè, đi chung không? ☕🎄"
        }
      ];

      window.MomonXmasEgg = {
        KEYS: { UNLOCKED: K_UNLOCKED, ENABLED: K_ENABLED, MUTED: K_MUTED, ZALO: K_ZALO },
        HAT_OFFSETS,
        FESTIVE_QUOTES,
        ZALO_EVENTS,
        isUnlocked,
        isEnabled,
        isMuted,
        unlock,
        setEnabled,
        toggleEnabled,
        setMuted,
        toggleMute,
        reset,
        onChange,
        audio: AudioDirector,
        seekNearEndForDemo: AudioDirector.seekNearEndForDemo,
        mountEgg,
        mountIOSOverlay,
        mountHomeScene,
        mountSettingsSection,
        getSnowCapSVG,
        getCozyHomeSceneSVG,
        attachSantaHat,
        removeSantaHat,
        bounceHat,
        getFestiveQuote
      };
    })();
  