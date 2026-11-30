/* ============================================================
   HomeEngine — port y nguyên từ bản Desktop gốc
   MoodThemeConfig + particles + CharacterRig + OrbitalArcMenu +
   budget bar, nối vào state thật của app (S).
   ============================================================ */
(function () {
  if (!window.gsap) { console.warn("[HomeEngine] GSAP chưa tải"); return; }
  const $id = (i) => document.getElementById(i);
  const fmtVND = (n) => (Number(n) || 0).toLocaleString("vi-VN") + " VND";

  // danh mục app thật -> stripe màu + icon
  // UI marks are inline Lucide sprite symbols, never keyboard emoji.
  const CAT_META = {
    food: { name: "Ăn uống", stripe: "stripe-food", color: "#F43F5E", icon: "utensils" },
    drinks: { name: "Đồ uống", stripe: "stripe-drinks", color: "#8B5CF6", icon: "coffee" },
    move: { name: "Di chuyển", stripe: "stripe-transport", color: "#3B82F6", icon: "car" },
    grocery: { name: "Chợ/Siêu thị", stripe: "stripe-drinks", color: "#0EA5E9", icon: "shopping-cart" },
    shopping: { name: "Mua sắm", stripe: "stripe-shopping", color: "#F97316", icon: "shopping-bag" },
    fun: { name: "Giải trí", stripe: "stripe-shopping", color: "#F59E0B", icon: "film" },
    remaining: { name: "Còn lại", stripe: "stripe-yellow", color: "#FACC15", icon: "wallet" },
    other: { name: "Khác", stripe: "stripe-transport", color: "#64748B", icon: "banknote" },
  };
  const metaOf = (id) => CAT_META[id] || { name: "Khác", stripe: "stripe-shopping", color: "#98A2B3", icon: "banknote" };
  const segIcon = (icon) => `<svg class="ic" aria-hidden="true"><use href="#i-${icon}"/></svg>`;
  const AppState = {
    get dailyCap() { return (window.S && S.daily_cap) || 200000; },
    get hideBalance() { return !!window.balanceHidden; },
    get transactions() { return (window.S && S.history || []).map(h => ({
      type: Number(h.amount) < 0 ? "topup" : "spend",
      cat: h.category || "other", amount: Math.abs(Number(h.amount) || 0), note: h.payee || h.note || "",
    })); },
    activeSegmentId: null,
  };
  function getRemainingWallet() { return Math.max((window.S && S.wallet_allowance) || 0, 0); }
  function getTotalSpent() { return (window.S && S.spent_today) || 0; }
  function getCategoryTotals() {
    // Ưu tiên cat_spend thật của app (mọi category id), fallback history
    if (window.S && S.cat_spend && Object.keys(S.cat_spend).length) return { ...S.cat_spend };
    const t = {};
    AppState.transactions.filter(x => x.type === "spend").forEach(x => { t[x.cat] = (t[x.cat] || 0) + x.amount; });
    return t;
  }
  const formatVND = fmtVND;

const MoodThemeConfig = {
      happy: {
        label: 'Tiết kiệm tốt',
        chipClass: 'bg-pink-50 text-momo-dark border-pink-200/80',
        bubbleBorder: 'border-pink-200/90',
        aura: 'radial-gradient(circle, rgba(236,72,153,0.28) 0%, rgba(255,255,255,0) 72%)',
        ribbon: 'linear-gradient(135deg, #A50064 0%, #D82D8B 100%)',
      },
      careful: {
        label: 'Chú ý chi tiêu',
        chipClass: 'bg-amber-50 text-amber-800 border-amber-200',
        bubbleBorder: 'border-amber-300/90',
        aura: 'radial-gradient(circle, rgba(245,158,11,0.26) 0%, rgba(255,255,255,0) 72%)',
        ribbon: 'linear-gradient(135deg, #B45309 0%, #F59E0B 100%)',
      },
      angry: {
        label: 'Sắp hết hạn mức!',
        chipClass: 'bg-red-50 text-red-700 border-red-200',
        bubbleBorder: 'border-rose-300/90',
        aura: 'radial-gradient(circle, rgba(244,63,94,0.32) 0%, rgba(255,255,255,0) 72%)',
        ribbon: 'linear-gradient(135deg, #9F1239 0%, #F43F5E 100%)',
      },
      sad: {
        label: 'Hết sạch hôm nay',
        chipClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        bubbleBorder: 'border-indigo-300/90',
        aura: 'radial-gradient(circle, rgba(124,58,237,0.24) 0%, rgba(255,255,255,0) 72%)',
        ribbon: 'linear-gradient(135deg, #4338CA 0%, #7C3AED 100%)',
      }
    };

    let activeParticleTweens = [];

    function applyMoodBackground(mood) {
      ['happy', 'careful', 'angry', 'sad'].forEach(m => {
        const layer = document.getElementById(`bg-layer-${m}`);
        gsap.to(layer, { opacity: m === mood ? 1 : 0, duration: 0.8, ease: 'power2.inOut', overwrite: 'auto' });
      });

      const cfg = MoodThemeConfig[mood] || MoodThemeConfig.happy;
      document.getElementById('ambient-aura').style.background = cfg.aura;
      document.getElementById('top-brand-ribbon').style.background = cfg.ribbon;

      const chip = document.getElementById('mood-chip-mini');
      chip.textContent = cfg.label;
      chip.className = `px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors duration-300 ${cfg.chipClass}`;

      const bubble = document.getElementById('speech-bubble');
      const tail = document.getElementById('speech-tail');
      ['border-pink-200/90', 'border-amber-300/90', 'border-rose-300/90', 'border-indigo-300/90'].forEach(c => {
        bubble.classList.remove(c);
        tail.classList.remove(c);
      });
      bubble.classList.add(cfg.bubbleBorder);
      tail.classList.add(cfg.bubbleBorder);

      spawnAmbientParticles(mood);
    }

    function spawnAmbientParticles(mood) {
      activeParticleTweens.forEach(t => t.kill());
      activeParticleTweens = [];
      const container = document.getElementById('ambient-particles');
      container.innerHTML = '';

      const count = mood === 'sad' ? 14 : 9;
      for (let i = 0; i < count; i++) {
        const el = document.createElement('div');
        el.className = 'absolute pointer-events-none';
        const leftPct = 8 + Math.random() * 84;

        if (mood === 'happy') {
          el.innerHTML = `<svg width="14" height="14" viewBox="0 0 20 20" fill="${i % 2 === 0 ? '#F472B6' : '#FBBF24'}"><path d="M10 0 Q10 10 20 10 Q10 10 10 20 Q10 10 0 10 Q10 10 10 0Z"/></svg>`;
          el.style.left = `${leftPct}%`;
          el.style.top = `${28 + Math.random() * 52}%`;
          container.appendChild(el);
          activeParticleTweens.push(
            gsap.fromTo(el,
              { opacity: 0, scale: 0.3, y: 12 },
              { opacity: 0.75, scale: 1.05, y: -22, duration: 2.2 + Math.random() * 1.5, delay: Math.random() * 2, repeat: -1, yoyo: true, ease: 'sine.inOut' }
            )
          );
        } else if (mood === 'careful') {
          el.style.width = '7px';
          el.style.height = '7px';
          el.style.borderRadius = '999px';
          el.style.background = '#F59E0B';
          el.style.left = `${leftPct}%`;
          el.style.top = `${30 + Math.random() * 50}%`;
          container.appendChild(el);
          activeParticleTweens.push(
            gsap.fromTo(el,
              { opacity: 0.12, y: 0 },
              { opacity: 0.45, y: -18, duration: 2.4 + Math.random(), delay: Math.random() * 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut' }
            )
          );
        } else if (mood === 'angry') {
          el.style.width = '10px';
          el.style.height = '10px';
          el.style.borderRadius = '999px';
          el.style.background = 'radial-gradient(circle, #F43F5E 0%, transparent 75%)';
          el.style.left = `${leftPct}%`;
          el.style.top = `${65 + Math.random() * 20}%`;
          container.appendChild(el);
          activeParticleTweens.push(
            gsap.fromTo(el,
              { opacity: 0.7, y: 0, scale: 0.6 },
              { opacity: 0, y: -110 - Math.random() * 60, scale: 1.6, duration: 1.4 + Math.random(), delay: Math.random() * 1.2, repeat: -1, ease: 'power1.out' }
            )
          );
        } else if (mood === 'sad') {
          el.style.width = '2.5px';
          el.style.height = `${14 + Math.random() * 12}px`;
          el.style.borderRadius = '999px';
          el.style.background = 'linear-gradient(180deg, rgba(99,102,241,0) 0%, rgba(99,102,241,0.5) 100%)';
          el.style.left = `${leftPct}%`;
          el.style.top = `15%`;
          container.appendChild(el);
          activeParticleTweens.push(
            gsap.fromTo(el,
              { y: -20, opacity: 0 },
              { y: 520, opacity: 0.75, duration: 1.4 + Math.random() * 0.9, delay: Math.random() * 1.5, repeat: -1, ease: 'none' }
            )
          );
        }
      }
    }


    /**
     * =========================================================================
     * 3. DUOLINGO-STYLE RIGGED VECTOR CHARACTER ENGINE (GSAP 3 + LIP-SYNC)
     * =========================================================================
     */
    class CharacterRig {
      constructor() {
        this.mood = 'happy';
        this.loops = [];
        this.blinkTimer = null;
        this.talkTimer = null;
        this.typeTimer = null;
        this.isTalking = false;

        this.el = {
          svg: document.getElementById('vault-character-svg'),
          shadow: document.getElementById('char-shadow'),
          root: document.getElementById('rig-root'),
          head: document.getElementById('rig-head'),
          bow: document.getElementById('hair-bow'),
          strandL: document.getElementById('strand-l'),
          armL: document.getElementById('rig-arm-left'),
          armR: document.getElementById('rig-arm-right'),
          armLOpen: document.getElementById('arm-l-open'),
          armROpen: document.getElementById('arm-r-open'),
          armLAkimbo: document.getElementById('arm-l-akimbo'),
          armRAkimbo: document.getElementById('arm-r-akimbo'),
          legsStand: document.getElementById('legs-stand'),
          legsKick: document.getElementById('legs-kick'),
          blush: document.getElementById('face-blush'),
          angryFlush: document.getElementById('face-angry-flush'),
          eyesNormal: document.getElementById('eyes-normal'),
          eyesHappy: document.getElementById('eyes-happy'),
          eyesSad: document.getElementById('eyes-sad'),
          browsCareful: document.getElementById('brows-careful'),
          browsAngry: document.getElementById('brows-angry'),
          sunglasses: document.getElementById('char-sunglasses'),
          pupilL: document.getElementById('pupil-left'),
          pupilR: document.getElementById('pupil-right'),
          eyelidL: document.getElementById('eyelid-left'),
          eyelidR: document.getElementById('eyelid-right'),
          mouths: {
            smile: document.getElementById('m-smile'),
            laugh: document.getElementById('m-laugh'),
            careful: document.getElementById('m-careful'),
            shout: document.getElementById('m-shout'),
            talk1: document.getElementById('m-talk1'),
            talk2: document.getElementById('m-talk2'),
          },
          fx: {
            happy: document.getElementById('fx-happy'),
            sweat: document.getElementById('fx-sweat'),
            anger: document.getElementById('fx-anger'),
          },
          bubble: document.getElementById('speech-bubble'),
          speechText: document.getElementById('speech-text'),
        };

        gsap.set([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, transformOrigin: 'top center' });
        gsap.set(this.el.sunglasses, { y: -45, opacity: 0 });
        this.scheduleBlink();
      }

      clearLoops() {
        this.loops.forEach(t => t && t.kill());
        this.loops = [];
        gsap.killTweensOf([
          this.el.root, this.el.head, this.el.bow, this.el.shadow,
          this.el.armL, this.el.armR, this.el.strandL,
          this.el.fx.happy, this.el.fx.sweat, this.el.fx.anger,
          '.fx-star', '.fx-steam', '.char-tear-1', '.char-tear-2'
        ]);
      }

      setMouth(key) {
        Object.entries(this.el.mouths).forEach(([k, node]) => {
          gsap.set(node, { opacity: k === key ? 1 : 0 });
        });
      }

      getRestingMouth(mood = this.mood) {
        if (mood === 'happy') return 'laugh';
        if (mood === 'careful') return 'careful';
        if (mood === 'angry' || mood === 'sad') return 'shout';
        return 'smile';
      }

      setArms(mode) {
        const akimbo = mode === 'akimbo';
        gsap.set([this.el.armLOpen, this.el.armROpen], { opacity: akimbo ? 0 : 1 });
        gsap.set([this.el.armLAkimbo, this.el.armRAkimbo], { opacity: akimbo ? 1 : 0 });
      }

      setLegs(mode) {
        const kick = mode === 'kick';
        gsap.set(this.el.legsStand, { opacity: kick ? 0 : 1 });
        gsap.set(this.el.legsKick, { opacity: kick ? 1 : 0 });
      }

      scheduleBlink() {
        clearTimeout(this.blinkTimer);
        const delay = 2500 + Math.random() * 2000;
        this.blinkTimer = setTimeout(() => {
          if (['careful', 'angry'].includes(this.mood)) {
            this.blinkOnce();
          }
          this.scheduleBlink();
        }, delay);
      }

      blinkOnce() {
        const tl = gsap.timeline();
        tl.to([this.el.eyelidL, this.el.eyelidR], { scaleY: 1, duration: 0.06, ease: 'power2.in' })
          .to([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, duration: 0.085, ease: 'power2.out' });
      }

      lookAt(dx, dy) {
        if (!['careful', 'angry'].includes(this.mood)) return;
        const cx = Math.max(-5.2, Math.min(5.2, dx));
        const cy = Math.max(-4.2, Math.min(4.2, dy));
        gsap.to([this.el.pupilL, this.el.pupilR], { x: cx, y: cy, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
      }

      setMood(mood, { sunglasses = false } = {}) {
        this.mood = mood;
        this.clearLoops();

        // Smooth reset of base transforms
        gsap.to(this.el.root, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, svgOrigin: '160 274', duration: 0.22 });
        gsap.to(this.el.head, { x: 0, y: 0, rotation: 0, svgOrigin: '160 214', duration: 0.22 });
        gsap.to(this.el.bow, { rotation: 0, y: 0, svgOrigin: '160 68', duration: 0.22 });
        gsap.to(this.el.shadow, { scaleX: 1, opacity: 0.18, svgOrigin: '160 278', duration: 0.22 });
        gsap.to(this.el.armL, { rotation: 0, svgOrigin: '126 224', duration: 0.22 });
        gsap.to(this.el.armR, { rotation: 0, svgOrigin: '194 224', duration: 0.22 });
        gsap.to(this.el.angryFlush, { opacity: 0, duration: 0.22 });
        gsap.to(this.el.strandL, { opacity: 0, duration: 0.2 });
        gsap.to([this.el.fx.happy, this.el.fx.sweat, this.el.fx.anger], { opacity: 0, duration: 0.18 });
        gsap.set([this.el.eyesNormal, this.el.eyesHappy, this.el.eyesSad, this.el.browsCareful, this.el.browsAngry], { opacity: 0 });
        this.setArms('open');
        this.setLegs('stand');

        if (sunglasses) {
          gsap.fromTo(this.el.sunglasses, { y: -48, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'bounce.out' });
        } else {
          gsap.to(this.el.sunglasses, { y: -45, opacity: 0, duration: 0.2 });
        }

        if (!this.isTalking) {
          this.setMouth(this.getRestingMouth(mood));
        }

        if (mood === 'happy') this.enterHappy();
        else if (mood === 'careful') this.enterCareful();
        else if (mood === 'angry') this.enterAngry();
        else if (mood === 'sad') this.enterSad();
      }

      enterHappy() {
        gsap.set(this.el.eyesHappy, { opacity: 1 });
        gsap.to(this.el.blush, { opacity: 0.55, duration: 0.25 });

        // Joyful bouncy breathing & hops
        const tl = gsap.timeline({ repeat: -1 });
        tl.to(this.el.root, { y: -12, scaleY: 1.045, scaleX: 0.965, svgOrigin: '160 274', duration: 0.34, ease: 'power2.out' })
          .to(this.el.root, { y: 2, scaleY: 0.95, scaleX: 1.05, svgOrigin: '160 274', duration: 0.26, ease: 'power2.in' })
          .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: '160 274', duration: 0.24, ease: 'elastic.out(1, 0.5)' })
          .to({}, { duration: 0.45 });
        this.loops.push(tl);

        // Shadow tracks hop
        const stl = gsap.timeline({ repeat: -1 });
        stl.to(this.el.shadow, { scaleX: 0.8, opacity: 0.11, svgOrigin: '160 278', duration: 0.34 })
           .to(this.el.shadow, { scaleX: 1.06, opacity: 0.22, svgOrigin: '160 278', duration: 0.26 })
           .to(this.el.shadow, { scaleX: 1, opacity: 0.18, svgOrigin: '160 278', duration: 0.69 });
        this.loops.push(stl);

        // Raised happy arms waving!
        this.loops.push(
          gsap.fromTo(this.el.armL, { rotation: 22, svgOrigin: '126 224' }, { rotation: 46, svgOrigin: '126 224', duration: 0.38, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
          gsap.fromTo(this.el.armR, { rotation: -22, svgOrigin: '194 224' }, { rotation: -46, svgOrigin: '194 224', duration: 0.38, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        );

        // Cheerful head sway + secondary bow lag
        this.loops.push(
          gsap.fromTo(this.el.head, { rotation: -3.5, svgOrigin: '160 214' }, { rotation: 3.5, svgOrigin: '160 214', duration: 0.76, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
          gsap.fromTo(this.el.bow, { rotation: -8, svgOrigin: '160 68' }, { rotation: 8, svgOrigin: '160 68', duration: 0.76, delay: 0.16, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        );

        // Joy rays & stars
        gsap.set(this.el.fx.happy, { opacity: 1 });
        this.loops.push(
          gsap.fromTo(this.el.fx.happy, { scale: 0.88, svgOrigin: '160 120' }, { scale: 1.07, svgOrigin: '160 120', duration: 0.45, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        );
      }

      enterCareful() {
        gsap.set([this.el.eyesNormal, this.el.browsCareful], { opacity: 1 });
        this.setArms('akimbo');
        gsap.to(this.el.blush, { opacity: 0.25, duration: 0.25 });
        gsap.to([this.el.pupilL, this.el.pupilR], { x: 3.2, y: -1.5, duration: 0.3 });

        // Cautious breathing + slight curious head tilt
        this.loops.push(
          gsap.to(this.el.root, { scaleY: 1.02, y: -1.5, svgOrigin: '160 274', duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
          gsap.to(this.el.head, { rotation: 5.5, svgOrigin: '160 214', duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
          gsap.to(this.el.bow, { rotation: -6, svgOrigin: '160 68', duration: 1.4, delay: 0.2, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        );

        // Sliding sweat drop
        const sw = gsap.timeline({ repeat: -1 });
        sw.fromTo(this.el.fx.sweat, { y: -8, opacity: 0, scale: 0.7, svgOrigin: '228 128' }, { y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(2)' })
          .to(this.el.fx.sweat, { y: 18, opacity: 0, duration: 0.9, ease: 'power1.in' })
          .to({}, { duration: 0.5 });
        this.loops.push(sw);
      }

      enterAngry() {
        gsap.set([this.el.eyesNormal, this.el.browsAngry], { opacity: 1 });
        this.setArms('akimbo');
        gsap.to(this.el.angryFlush, { opacity: 1, duration: 0.25 });
        gsap.to(this.el.strandL, { opacity: 1, duration: 0.2 });
        gsap.to([this.el.pupilL, this.el.pupilR], { x: 0, y: 0, duration: 0.15 });

        // Angry stomping & tense vibrate
        const st = gsap.timeline({ repeat: -1 });
        st.to(this.el.root, { y: -7, scaleY: 1.04, svgOrigin: '160 274', duration: 0.15, ease: 'power2.out' })
          .to(this.el.root, { y: 2, scaleY: 0.93, scaleX: 1.05, svgOrigin: '160 274', duration: 0.11, ease: 'power3.in' })
          .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: '160 274', duration: 0.16 })
          .to({}, { duration: 0.38 });
        this.loops.push(st);

        this.loops.push(
          gsap.to(this.el.head, { x: 1.8, duration: 0.08, repeat: -1, yoyo: true, ease: 'none' })
        );

        // Pulsing anger vein + rising steam
        gsap.set(this.el.fx.anger, { opacity: 1 });
        this.loops.push(
          gsap.fromTo(this.el.fx.anger, { scale: 0.85, svgOrigin: '226 98' }, { scale: 1.15, svgOrigin: '226 98', duration: 0.25, repeat: -1, yoyo: true }),
          gsap.fromTo('.fx-steam', { y: 6, scale: 0.5, opacity: 0.9, transformOrigin: 'center center' }, { y: -18, scale: 1.3, opacity: 0, duration: 0.65, stagger: 0.2, repeat: -1, ease: 'power1.out' })
        );
      }

      enterSad() {
        gsap.set(this.el.eyesSad, { opacity: 1 });
        gsap.to(this.el.blush, { opacity: 0.45, duration: 0.25 });

        // Drooping head + sobbing shoulders
        gsap.to(this.el.head, { y: 7, rotation: -3.5, svgOrigin: '160 214', duration: 0.35 });
        this.loops.push(
          gsap.to(this.el.root, { y: 3, scaleY: 0.97, svgOrigin: '160 274', duration: 0.24, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        );

        // Arms raised wiping tears
        gsap.to(this.el.armL, { rotation: 64, svgOrigin: '126 224', duration: 0.35, ease: 'back.out(1.4)' });
        gsap.to(this.el.armR, { rotation: -64, svgOrigin: '194 224', duration: 0.35, ease: 'back.out(1.4)' });
        this.loops.push(
          gsap.to(this.el.armL, { rotation: 72, svgOrigin: '126 224', duration: 0.22, delay: 0.35, repeat: -1, yoyo: true }),
          gsap.to(this.el.armR, { rotation: -72, svgOrigin: '194 224', duration: 0.22, delay: 0.35, repeat: -1, yoyo: true })
        );

        // Continuous falling vector tears
        this.loops.push(
          gsap.fromTo('.char-tear-1', { y: 0, opacity: 1 }, { y: 36, opacity: 0, duration: 0.55, repeat: -1, ease: 'power1.in' }),
          gsap.fromTo('.char-tear-2', { y: -14, opacity: 0.9 }, { y: 24, opacity: 0, duration: 0.55, delay: 0.27, repeat: -1, ease: 'power1.in' })
        );
      }

      // Spring bounce pop when user clicks the character to toggle Arc Menu
      tapPop() {
        gsap.fromTo(this.el.root,
          { scaleX: 1.12, scaleY: 0.88, svgOrigin: '160 274' },
          { scaleX: 1, scaleY: 1, svgOrigin: '160 274', duration: 0.48, ease: 'elastic.out(1.1, 0.45)' }
        );
        gsap.fromTo(this.el.bow,
          { rotation: -20, svgOrigin: '160 68' },
          { rotation: 0, svgOrigin: '160 68', duration: 0.6, ease: 'elastic.out(1.2, 0.35)' }
        );
      }

      // Typewriter speech bubble + real-time Lip-Sync
      speak(text) {
        clearInterval(this.typeTimer);
        clearInterval(this.talkTimer);

        gsap.fromTo(this.el.bubble, { scale: 0.92, y: 4 }, { scale: 1, y: 0, duration: 0.28, ease: 'back.out(2)' });

        this.isTalking = true;
        this.el.speechText.textContent = '';

        const frames = ['talk1', 'talk2', 'smile', 'talk1'];
        let f = 0;
        this.talkTimer = setInterval(() => {
          this.setMouth(frames[f % frames.length]);
          f++;
        }, 90);

        let i = 0;
        this.typeTimer = setInterval(() => {
          i++;
          this.el.speechText.textContent = text.slice(0, i);
          if (i >= text.length) {
            clearInterval(this.typeTimer);
            clearInterval(this.talkTimer);
            this.isTalking = false;
            this.setMouth(this.getRestingMouth(this.mood));
          }
        }, 25);
      }
    }


    /**
     * =========================================================================
     * 4. PURPLE CURVED ORBITAL ARC CAROUSEL MENU (Circular Equation + Inertia)
     * =========================================================================
     */
    const ARC_MENU_ITEMS = [
      {
        id: 'topup', label: 'Nạp tiền',
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>`,
        bg: 'from-pink-400 to-rose-500'
      },
      {
        id: 'withdraw', label: 'Rút tiền',
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M12 10v4m-2-2h4"/></svg>`,
        bg: 'from-violet-400 to-purple-600'
      },
      {
        id: 'transfer', label: 'Chuyển tiền',
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
        bg: 'from-fuchsia-400 to-pink-600'
      },
      {
        id: 'savings', label: 'Gửi tiết kiệm',
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 11c0-3.3-3.1-6-7-6S5 7.7 5 11c0 2.3 1.4 4.3 3.5 5.3V19h2v-1.5h3V19h2v-2.7c1.6-.8 2.8-2.1 3.3-3.6H21v-2h-2Z"/><circle cx="9.5" cy="10" r="1" fill="currentColor"/></svg>`,
        bg: 'from-amber-400 to-orange-500'
      },
      {
        id: 'data', label: 'Nạp Data',
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="19.5" r="1.2" fill="currentColor"/></svg>`,
        bg: 'from-sky-400 to-blue-600'
      },
      {
        id: 'break', label: 'Phá két',
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2.5"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/><path d="M12 15v3"/></svg>`,
        bg: 'break-danger'
      },
      {
        id: 'ask', label: 'Xin thêm tiền',
        icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 8v4m0 2h.01"/></svg>`,
        bg: 'from-emerald-400 to-teal-600'
      }
    ];

    class OrbitalArcMenu {
      constructor(onSelectAction) {
        this.isOpen = false;
        this.onSelectAction = onSelectAction;
        this.wrapper = document.getElementById('arc-menu-wrapper');
        this.stage = document.getElementById('arc-carousel-stage');
        this.hint = document.getElementById('tap-hint');

        // Continuous orbital scroll index (starts at 1.5 so items 0,1,2,3 are evenly framed!)
        this.state = { scroll: 1.5 };
        this.itemNodes = [];
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartScroll = 1.5;
        this.lastPointerX = 0;
        this.velocity = 0;
        this.dragDistance = 0;

        this.buildItems();
        this.bindEvents();
        this.layoutOrbit();
      }

      buildItems() {
        this.stage.innerHTML = '';
        ARC_MENU_ITEMS.forEach((item, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'absolute top-0 left-0 flex flex-col items-center justify-center w-[74px] select-none focus:outline-none group' + (item.id === 'break' ? ' arc-break' : '');
          btn.innerHTML = `
            <div class="w-[46px] h-[46px] rounded-full bg-gradient-to-br ${item.bg} text-white flex items-center justify-center shadow-[0_6px_16px_rgba(15,23,42,0.38)] ring-2 ring-white/30 group-active:scale-90 transition-transform">
              ${item.icon}
            </div>
            <span class="mt-1 text-[10px] font-bold text-purple-50 whitespace-nowrap drop-shadow-xs">${item.label}</span>
          `;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.dragDistance > 7) return; // Ignore click if user was swiping
            gsap.fromTo(btn, { scale: 0.85 }, { scale: 1.05, duration: 0.25, ease: 'back.out(3)' });
            this.onSelectAction(item);
          });
          this.stage.appendChild(btn);
          this.itemNodes.push(btn);
        });
      }

      /**
       * Exact Circular Arc Orbit Equation:
       * Circle center sits above the menu at (cx = 181, cy = -175), Radius R = 266px.
       * Bottom arc sweeps gracefully upward at both left and right edges!
       */
      layoutOrbit() {
        const count = ARC_MENU_ITEMS.length;
        const cx = 181;
        const cy = -175;
        const R = 266;
        const stepRad = 0.275; // ~15.8 deg per slot

        this.itemNodes.forEach((node, i) => {
          // Wrap shortest signed distance around the circular loop [-count/2, count/2]
          let d = ((i - this.state.scroll) % count + count) % count;
          if (d > count / 2) d -= count;

          const theta = d * stepRad;
          const x = cx + R * Math.sin(theta);
          const y = cy + R * Math.cos(theta);
          const tiltDeg = -theta * (180 / Math.PI) * 0.65;

          const absD = Math.abs(d);
          const scale = Math.max(0.55, 1.04 - absD * 0.14);
          const opacity = absD > 2.25 ? 0 : Math.max(0, 1 - Math.max(0, absD - 1.35) * 1.15);

          gsap.set(node, {
            x: x - 37,  // Center 74px button horizontally
            y: y - 34,  // Center vertically on arc curve
            rotation: tiltDeg,
            scale,
            opacity,
            zIndex: Math.round(20 - absD * 5),
            pointerEvents: opacity > 0.3 ? 'auto' : 'none'
          });
        });
      }

      spinBy(delta) {
        gsap.killTweensOf(this.state);
        const target = Math.round((this.state.scroll + delta) * 2) / 2;
        gsap.to(this.state, {
          scroll: target,
          duration: 0.48,
          ease: 'back.out(1.4)',
          onUpdate: () => this.layoutOrbit()
        });
      }

      toggle(forceState = null) {
        const next = forceState !== null ? forceState : !this.isOpen;
        this.isOpen = next;

        gsap.killTweensOf(this.wrapper);
        if (this.isOpen) {
          this.wrapper.style.pointerEvents = 'auto';
          gsap.to(this.hint, { opacity: 0, y: 8, duration: 0.2 });
          gsap.fromTo(this.wrapper,
            { opacity: 0, y: 46, scale: 0.82 },
            { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: 'back.out(1.45)' }
          );
          // Slight celebratory spin reveal
          gsap.fromTo(this.state,
            { scroll: this.state.scroll - 0.55 },
            { scroll: this.state.scroll, duration: 0.55, ease: 'power3.out', onUpdate: () => this.layoutOrbit() }
          );
        } else {
          this.wrapper.style.pointerEvents = 'none';
          gsap.to(this.hint, { opacity: 1, y: 0, duration: 0.3, delay: 0.15 });
          gsap.to(this.wrapper, { opacity: 0, y: 38, scale: 0.82, duration: 0.28, ease: 'power2.in' });
        }
      }

      bindEvents() {
        const onDown = (clientX) => {
          this.isDragging = true;
          this.dragStartX = clientX;
          this.lastPointerX = clientX;
          this.dragStartScroll = this.state.scroll;
          this.velocity = 0;
          this.dragDistance = 0;
          gsap.killTweensOf(this.state);
        };

        const onMove = (clientX) => {
          if (!this.isDragging) return;
          const dx = clientX - this.dragStartX;
          this.dragDistance = Math.max(this.dragDistance, Math.abs(dx));
          this.velocity = clientX - this.lastPointerX;
          this.lastPointerX = clientX;
          // Dragging right rotates carousel items right (decreases scroll index)
          this.state.scroll = this.dragStartScroll - dx / 76;
          this.layoutOrbit();
        };

        const onUp = () => {
          if (!this.isDragging) return;
          this.isDragging = false;
          // Apply inertia + smooth snap to nearest half-slot so 4 items sit balanced
          const inertia = -this.velocity * 0.045;
          const snapped = Math.round((this.state.scroll + inertia) * 2) / 2;
          gsap.to(this.state, {
            scroll: snapped,
            duration: 0.48,
            ease: 'back.out(1.35)',
            onUpdate: () => this.layoutOrbit()
          });
        };

        // Mouse Events
        this.stage.addEventListener('mousedown', (e) => onDown(e.clientX));
        window.addEventListener('mousemove', (e) => onMove(e.clientX));
        window.addEventListener('mouseup', onUp);

        // Touch Events
        this.stage.addEventListener('touchstart', (e) => {
          if (e.touches[0]) onDown(e.touches[0].clientX);
        }, { passive: true });
        this.stage.addEventListener('touchmove', (e) => {
          if (e.touches[0]) onMove(e.touches[0].clientX);
        }, { passive: true });
        this.stage.addEventListener('touchend', onUp);

        // Arrow buttons
        document.getElementById('arc-prev').addEventListener('click', (e) => {
          e.stopPropagation();
          this.spinBy(-1);
        });
        document.getElementById('arc-next').addEventListener('click', (e) => {
          e.stopPropagation();
          this.spinBy(1);
        });
      }
    }


    /**
     * =========================================================================
     * 5. BUDGET BAR, TOOLTIP POPOVER & SUB-SCREENS RENDERER
     * =========================================================================
     */
    const charRig = null;   // rig thật do VaultCharacterRig đảm nhiệm; engine cũ chạy trên
                            // markup Desktop không tồn tại trong iframe -> gsap.set(null) throw.
    let arcMenu = null;
    let displayedRemaining = 125000;

    function closeSegmentPopover() {
      AppState.activeSegmentId = null;
      const sp = document.getElementById('segment-popover');
      if (sp) sp.classList.add('hidden');
      document.querySelectorAll('.budget-seg').forEach(el => el.classList.remove('seg-active'));
    }

    function openSegmentPopover(catId, amount, segElement) {
      const popover = document.getElementById('segment-popover');
      if (AppState.activeSegmentId === catId && !popover.classList.contains('hidden')) {
        closeSegmentPopover();
        return;
      }

      AppState.activeSegmentId = catId;
      document.querySelectorAll('.budget-seg').forEach(el => {
        el.classList.toggle('seg-active', el.dataset.segId === catId);
      });

      const meta = CATEGORIES[catId];
      const pct = AppState.dailyCap > 0 ? Math.min(100, (amount / AppState.dailyCap) * 100).toFixed(1) : '0.0';

      document.getElementById('pop-dot').style.backgroundColor = meta.color;
      document.getElementById('pop-title').innerHTML = `${segIcon(meta.icon)}<span>${meta.name}</span>`;
      document.getElementById('pop-percent').textContent = `${pct}%`;
      document.getElementById('pop-amount').textContent = formatVND(amount);
      document.getElementById('pop-cap-note').textContent = `/ ${formatVND(AppState.dailyCap)}`;

      if (catId === 'remaining') {
        document.getElementById('pop-detail').textContent = amount > 0
          ? `Số tiền bạn còn được phép tiêu an toàn trong hôm nay.`
          : `Hạn mức hôm nay đã hết sạch! Bạn có thể xin thêm tiền ở menu tím.`;
      } else {
        const items = AppState.transactions.filter(t => t.type === 'spend' && t.cat === catId);
        const latest = items.slice(-2).reverse().map(t => `${t.note} (${formatVND(t.amount)})`).join(' • ');
        document.getElementById('pop-detail').textContent = latest ? `Gần nhất: ${latest}` : 'Chưa có chi tiết.';
      }

      popover.classList.remove('hidden');

      // Position arrow accurately beneath clicked segment
      const trackRect = document.getElementById('budget-bar-track').getBoundingClientRect();
      const segRect = segElement.getBoundingClientRect();
      const centerOffset = segRect.left - trackRect.left + segRect.width / 2;
      const clampedLeft = Math.max(20, Math.min(trackRect.width - 20, centerOffset));
      document.getElementById('popover-arrow').style.left = `${clampedLeft}px`;

      gsap.fromTo(popover, { opacity: 0, y: -6, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'back.out(2)' });
    }

    function renderBudgetBar() {
      const track = document.getElementById('budget-bar-track');
      const remaining = getRemainingWallet();
      const totals = getCategoryTotals();
      const totalBarDenom = Math.max(AppState.dailyCap, getTotalSpent());

      // Build ordered segments: Remaining on LEFT, Spent categories on RIGHT (consuming right-to-left)
      const segments = [];
      if (remaining > 0) {
        segments.push({ id: 'remaining', amount: remaining });
      }
      // Không có chi danh mục nhưng có chi hôm nay (vd chuyển tiền) -> 1 segment trung tính
      if (!Object.keys(totals).length && getTotalSpent() > 0) {
        segments.push({ id: 'other', amount: getTotalSpent() });
      }
      // Order spent categories from left-to-right on the right side
      Object.keys(totals).forEach(catId => {
        if (totals[catId] > 0) {
          segments.push({ id: catId, amount: totals[catId] });
        }
      });

      track.innerHTML = '';
      segments.forEach((seg, idx) => {
        const meta = CATEGORIES[seg.id];
        const widthPct = totalBarDenom > 0 ? (seg.amount / totalBarDenom) * 100 : 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.segId = seg.id;
        btn.className = `budget-seg relative h-full ${meta.stripe} flex items-center justify-center cursor-pointer focus:outline-none border-r border-white/50 last:border-r-0 ${
          idx === 0 ? 'rounded-l-[9px]' : ''
        } ${idx === segments.length - 1 ? 'rounded-r-[9px]' : ''}`;
        btn.style.width = `${widthPct}%`;

        // Show crisp '$' badge inside sunny yellow Remaining segment if wide enough
        if (seg.id === 'remaining' && widthPct >= 14) {
          btn.innerHTML = `<span class="text-[12px] font-black text-amber-950/85 drop-shadow-2xs">$</span>`;
        } else if (seg.id !== 'remaining' && widthPct >= 14) {
          btn.innerHTML = `<span class="text-[11px] drop-shadow-2xs">${segIcon(meta.icon)}</span>`;
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openSegmentPopover(seg.id, seg.amount, btn);
        });

        track.appendChild(btn);
      });

      // Animate remaining money numbers smoothly (kill tween cũ để không đua)
      if (window.__remTween) { try { window.__remTween.kill(); } catch (e) {} }
      const numObj = { val: displayedRemaining };
      const paint = () => {
        const cur = Math.round(numObj.val);
        const hr = document.getElementById('header-remaining');
        const wb = document.getElementById('wallet-balance-text');
        if (hr) hr.textContent = formatVND(cur);
        if (wb) wb.textContent = AppState.hideBalance ? '•••••• VND' : formatVND(cur);
      };
      window.__remTween = gsap.to(numObj, {
        val: remaining, duration: 0.5, ease: 'power2.out',
        onUpdate: paint,
        onComplete: () => { displayedRemaining = remaining; paint(); }
      });
      paint();

      document.getElementById('daily-cap-label').textContent = formatVND(AppState.dailyCap);
    }

    
  // ===== export cho app =====
  window.HomeEngine = {
    rig: null, arcMenu: null,
    refresh() {
      renderBudgetBar();
      const cap = AppState.dailyCap, spent = getTotalSpent();
      const mood = spent >= cap ? "sad" : spent > cap * 0.8 ? "angry" : spent > cap * 0.5 ? "careful" : "happy";
      applyMoodBackground(mood);
      if (window.charRig) charRig.setMood(mood);
      const map = { happy: "good", careful: "warning", angry: "overspent", sad: "overspent" };
      const q = window.personaQuote ? personaQuote((window.S && S.persona) || "girlfriend", map[mood], window.lastQuote || "") : "";
      if (q) { window.lastQuote = q; if (charRig) charRig.speak(q); }
    },
    toggleArc() { if (arcMenu) { arcMenu.toggle(); if (charRig) charRig.tapPop(); } },
    boot() {
      if (this._booted) return; this._booted = true;
      window.charRig = null;
      arcMenu = new OrbitalArcMenu((item) => {
        const a = item.id;
        if (a === "topup") openMoneySheet("nap");
        else if (a === "withdraw") openMoneySheet("rut");
        else if (a === "transfer") openTransfer();
        else if (a === "savings") show("s-vault");
        else if (a === "data") openPhone("data");
        else if (a === "ask") openChat();
        else if (a === "break") openBreakVaultSheet();
        arcMenu.toggle(false);
      });
      const hit = $id("character-hit-area");
      if (hit) hit.addEventListener("click", () => { arcMenu.toggle(); if (charRig) charRig.tapPop(); });
      this.refresh();
    },
  };
})();
