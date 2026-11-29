/* ============================================================
   VaultCharacterRig — Skeletal SVG character engine (GSAP 3)
   Duolingo-grade: breathing, blinking, eye-tracking, lip-sync,
   4 mood states (happy | warning | angry | crying).
   Requires: window.gsap (3.12+). All methods no-op without it.
   Skin data: window.CHARACTER_SKINS[skinId] — if absent, uses
   the built-in rig markup already present in the host SVG.
   ============================================================ */
(function () {
  "use strict";
  const G = () => window.gsap;
  const has = (el) => !!el;
  const show = (el, on) => { if (has(el)) G().to(el, { opacity: on ? 1 : 0, duration: 0.28, ease: "power2.out", overwrite: "auto" }); };

  class VaultCharacterRig {
    constructor(svgEl, skin) {
      this.svg = svgEl || null;
      this.skin = skin || null;
      this.mood = "happy";
      this._timers = [];
      this._drag = null;
      if (!G()) { console.warn("[Rig] GSAP chưa tải — rig tắt, app vẫn chạy."); return; }
      if (this.svg) this._collect();
    }

    _collect() {
      const q = (id) => this.svg.querySelector("#" + id) || this.svg.querySelector("." + id);
      this.el = {
        root: q("rig-root"), head: q("rig-head"), torso: q("rig-torso"),
        hairBow: q("hair-bow"), strands: q("hair-strands"),
        pupils: [q("pupil-left"), q("pupil-right")],
        eyelids: [q("eyelid-left"), q("eyelid-right")],
        eyesNormal: q("eyes-normal"), eyesHappy: q("eyes-happy"), eyesSad: q("eyes-sad"),
        browsCareful: q("brows-careful"), browsAngry: q("brows-angry"),
        mouthSmile: q("m-smile"), mouthLaugh: q("m-laugh"),
        mouthCareful: q("m-careful"), mouthShout: q("m-shout"),
        mTalk1: q("m-talk1"), mTalk2: q("m-talk2"),
        legsStand: q("legs-stand"), legsKick: q("legs-kick"),
        armLOpen: q("arm-l-open"), armLAkimbo: q("arm-l-akimbo"),
        armROpen: q("arm-r-open"), armRAkimbo: q("arm-r-akimbo"),
        fxHappy: q("fx-happy"), fxSweat: q("fx-sweat"), fxAnger: q("fx-anger"),
        tears: this.svg.querySelectorAll(".char-tear-1, .char-tear-2"),
        blush: q("face-blush"), flush: q("face-angry-flush"),
      };
      // transform-origin cho khớp xương
      G().set(this.el.head, { transformOrigin: "160px 214px" });
      [this.el.armLOpen, this.el.armLAkimbo].forEach((a) => a && G().set(a, { transformOrigin: "126px 224px", y: 0 }));
      [this.el.armROpen, this.el.armRAkimbo].forEach((a) => a && G().set(a, { transformOrigin: "194px 224px", y: 0 }));
      if (this.el.hairBow) G().set(this.el.hairBow, { transformOrigin: "160px 68px" });
    }

    mount() {
      if (!G() || !this.svg) return this;
      // Nếu skin có svgLayers và svg đang trống -> inject
      if (this.skin && this.skin.svgLayers && !this.svg.querySelector("#rig-root")) {
        const L = this.skin.svgLayers;
        const defs = this.svg.querySelector("defs") || this.svg;
        // defs mặc định của rig pinkgirl (gradients + clips) nếu skin không tự kèm
        this._injectDefs(defs);
        const order = ["hairBack", "bodyOutfit", "headBase", "faceFeatures", "hairFront", "accessory", "armLeft", "armRight"];
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.id = "rig-root";
        order.forEach((k) => { if (L[k]) g.insertAdjacentHTML("beforeend", L[k]); });
        this.svg.appendChild(g);
        this._collect();
      }
      return this;
    }

    _injectDefs(defsEl) {
      const id = (s) => this.svg.id ? this.svg.id + "-" + s : s;
      // unique-ify per instance bằng suffix
      const u = "r" + Math.random().toString(36).slice(2, 6);
      defsEl.insertAdjacentHTML("beforeend", `
        <clipPath id="clip-eye-l${u}"><circle cx="133" cy="164" r="19.5"/></clipPath>
        <clipPath id="clip-eye-r${u}"><circle cx="187" cy="164" r="19.5"/></clipPath>
        <clipPath id="clip-face-box${u}"><rect x="96" y="106" width="128" height="108" rx="22"/></clipPath>
        <linearGradient id="grad-angry-flush${u}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#EF4444" stop-opacity="0.52"/>
          <stop offset="68%" stop-color="#FDA4AF" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="grad-pink-hair${u}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#EC4899"/><stop offset="100%" stop-color="#BE185D"/>
        </linearGradient>
        <linearGradient id="grad-purple-overalls${u}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8B5CF6"/><stop offset="100%" stop-color="#6D28D9"/>
        </linearGradient>`.replace(/grad-pink-hair(?! )/g, `grad-pink-hair${u}`).replace(/grad-purple-overalls(?! )/g, `grad-purple-overalls${u}`));
    }

    /* ---------------- Idle micro-life (60fps) ---------------- */
    startIdle() {
      if (!G() || !this.el) return this;
      const g = G();
      // 1. Nhịp thở: nhẹ nhàng y + scaleY
      g.to(this.el.root, { y: 2.2, scaleY: 0.994, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1, transformOrigin: "50% 100%" });
      // 2. Chớp mắt tự nhiên 3–5s
      this._blinkLoop();
      // 3. Secondary motion: nơ + tóc đung đưa trễ nhịp
      if (this.el.hairBow) g.to(this.el.hairBow, { rotation: 4, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      if (this.el.strands) g.to(this.el.strands, { rotation: -3, duration: 2.1, ease: "sine.inOut", yoyo: true, repeat: -1, transformOrigin: "160px 80px" });
      return this;
    }

    _blinkLoop() {
      if (!G()) return;
      const g = G();
      const blink = () => {
        if (!this.el.eyelids[0]) return;
        g.to(this.el.eyelids, { y: 22, duration: 0.09, ease: "power2.in" });
        g.to(this.el.eyelids, { y: 0, duration: 0.12, ease: "power2.out", delay: 0.09 });
        this._timers.push(setTimeout(blink, 3000 + Math.random() * 2000));
      };
      blink();
    }

    /* ---------------- Eye tracking ---------------- */
    eyeTrack(x, y) {
      if (!G() || !this.el || !this.el.pupils[0]) return;
      // x,y: điểm trong viewport -> đổi sang toạ độ svg
      const r = this.svg.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((x - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((y - r.top) / r.height) * 2 - 1));
      G().to(this.el.pupils, { x: nx * 6, y: ny * 5, duration: 0.35, ease: "power2.out" });
    }

    /* ---------------- Lip-sync speech ---------------- */
    speak(bubbleEl, text) {
      if (!G() || !bubbleEl) return;
      bubbleEl.textContent = "";
      let i = 0;
      const mouthSeq = [this.el.mTalk1, this.el.mTalk2];
      const open = () => { show(mouthSeq[0], 1); show(this.el.mouthSmile, 0); };
      const close = () => { show(mouthSeq[0], 0); };
      const step = () => {
        if (i >= text.length) { show(mouthSeq[0], 0); show(mouthSeq[1], 0); show(this.el.mouthSmile, 1); return; }
        bubbleEl.textContent = text.slice(0, ++i);
        const m = i % 2 === 0 ? 0 : 1;
        show(mouthSeq[m], 1); show(mouthSeq[1 - m], 0);
        setTimeout(step, 18);
      };
      open();
      step();
      return this;
    }

    /* ---------------- Mood state machine ---------------- */
    static moodFromRatio(spent, cap) {
      const r = cap ? spent / cap : 0;
      if (spent >= cap) return "crying";
      if (r > 0.8) return "angry";
      if (r > 0.5) return "warning";
      return "happy";
    }

    setMood(mood) {
      if (!G() || !this.el) return this;
      const E = this.el, g = G();
      this.mood = mood;
      const showIf = (el, on) => el && g.to(el, { opacity: on ? 1 : 0, duration: 0.3, ease: "power2.out", overwrite: "auto" });
      // reset all
      [E.eyesHappy, E.eyesSad, E.browsCareful, E.browsAngry, E.mouthLaugh, E.mouthCareful, E.mouthShout, E.fxHappy, E.fxSweat, E.fxAnger, E.flush].forEach((x) => showIf(x, false));
      showIf(E.eyesNormal, true);
      if (mood === "happy") {
        showIf(E.eyesHappy, true); showIf(E.eyesNormal, false); showIf(E.mouthSmile, true);
        showIf(E.legsStand, true); showIf(E.legsKick, false);
        showIf(E.armLOpen, true); showIf(E.armLAkimbo, false); showIf(E.armROpen, true); showIf(E.armRAkimbo, false);
        showIf(E.fxHappy, true); showIf(E.mouthSmile, true);
        showIf(E.mouthShout, false);
        showIf(E.mouthLaugh, false);
      } else if (mood === "warning") {
        showIf(E.browsCareful, true); showIf(E.mouthCareful, true);
        showIf(E.mouthSmile, false);
        showIf(E.fxSweat, true);
        showIf(E.armLAkimbo, true); showIf(E.armLOpen, false); showIf(E.armRAkimbo, true); showIf(E.armROpen, false);
      } else if (mood === "angry") {
        showIf(E.browsAngry, true); showIf(E.mouthShout, true); showIf(E.mouthSmile, false);
        showIf(E.flush, true); showIf(E.fxAnger, true);
        showIf(E.armLAkimbo, true); showIf(E.armLOpen, false); showIf(E.armRAkimbo, true); showIf(E.armROpen, app2ArmRAkimbo);
      } else if (mood === "crying") {
        showIf(E.eyesSad, true); showIf(E.eyesNormal, false); showIf(E.mouthShout, true); showIf(E.mouthSmile, false);
        if (E.tears) {
          E.tears.forEach((t) => g.fromTo(t, { y: 0, opacity: 1 }, { y: 26, opacity: 0, duration: 1.1, repeat: -1, ease: "power1.in", stagger: 0.4 }));
        }
        g.to(E.head, { y: 3, rotation: -2, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
      }
      return this;
    }

    /* ---------------- Tap reaction ---------------- */
    tapReact() {
      if (!G() || !this.el) return;
      G().fromTo(this.el.root, { scaleY: 0.96, scaleX: 1.03 }, { scaleY: 1, scaleX: 1, duration: 0.38, ease: "back.out(2.2)", transformOrigin: "50% 100%" });
    }

    /* ---------------- Look-at-keyboard (gõ tin nhắn) ---------------- */
    lookDown() {
      if (!G() || !this.el) return;
      G().to(this.el.pupils, { y: 5, x: 0, duration: 0.3 });
    }

    destroy() {
      this._timers.forEach(clearTimeout);
      if (G() && this.el) G().killTweensOf(this.svg.querySelectorAll("*"));
    }
  }

  // compat shim for the accidental variable above
  const app2ArmRAkimbo = false;

  window.VaultCharacterRig = VaultCharacterRig;
})();