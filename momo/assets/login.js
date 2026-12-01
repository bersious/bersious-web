/* === 4. LOGIN MODULE JS (Copy-Paste Ready for Existing Project)    === */
    /* ===================================================================== */
    (() => {
      /**
       * =====================================================================
       * VaultMascotKinematics — Mathematically Exact Rubber-Hose Arm Rig
       * Uses gsap.ticker to recompute quadratic Bezier arm paths every frame
       * from exact shoulder anchors to live hand (x, y) coordinates.
       * =====================================================================
       */
      class VaultMascotKinematics {
        constructor() {
          this.state = 'idle'; // idle | typing | cover | peek | error | success
          this.blinkTimer = null;
          this.idleLoops = [];

          // Fixed anatomical shoulder anchor coordinates in SVG viewBox (0 0 320 230)
          this.shoulders = {
            l: { x: 122, y: 194 },
            r: { x: 198, y: 194 }
          };

          // Live animated hand state objects (local origin 0,0 -> maps 1:1 to SVG coords)
          this.hands = {
            l: { x: 102, y: 208, rot: -6, scale: 1 },
            r: { x: 218, y: 208, rot: 6, scale: 1 }
          };

          // Exact verified target poses for all 5+ states
          this.POSES = {
            // Resting symmetrically on top rim of frosted glass card
            rest: {
              l: { x: 102, y: 208, rot: -6, scale: 1 },
              r: { x: 218, y: 208, rot: 6, scale: 1 }
            },
            // Centered squarely over Left Eye (133, 144) & Right Eye (187, 144)
            cover: {
              l: { x: 133, y: 144, rot: 14, scale: 1.16 },
              r: { x: 187, y: 144, rot: -14, scale: 1.16 }
            },
            // Left hand FIRMLY on left eye; Right hand drops smoothly 26px down with 10deg outward wrist
            peek: {
              l: { x: 133, y: 144, rot: 14, scale: 1.16 },
              r: { x: 193, y: 170, rot: 10, scale: 1.12 }
            },
            // Startled jump outward on validation error
            error: {
              l: { x: 84, y: 176, rot: -26, scale: 1.05 },
              r: { x: 236, y: 176, rot: 26, scale: 1.05 }
            },
            // Both arms shooting up in celebration
            success: {
              l: { x: 82, y: 112, rot: -24, scale: 1.12 },
              r: { x: 238, y: 112, rot: 24, scale: 1.12 }
            }
          };

          this.el = {
            svg: document.getElementById('vm-login-char'),
            body: document.getElementById('vm-rig-body'),
            head: document.getElementById('vm-rig-head'),
            bow: document.getElementById('vm-hair-bow'),
            curlL: document.getElementById('vm-curl-l'),
            curlR: document.getElementById('vm-curl-r'),
            blush: document.getElementById('vm-blush'),
            eyesNormal: document.getElementById('vm-eyes-normal'),
            eyesHappy: document.getElementById('vm-eyes-happy'),
            pupilL: document.getElementById('vm-pupil-l'),
            pupilR: document.getElementById('vm-pupil-r'),
            eyelidL: document.getElementById('vm-eyelid-l'),
            eyelidR: document.getElementById('vm-eyelid-r'),
            browPeekR: document.getElementById('vm-brow-peek-r'),
            browsError: document.getElementById('vm-brows-error'),
            armPathL: document.getElementById('arm-path-left'),
            armPathR: document.getElementById('arm-path-right'),
            armOutL: document.getElementById('arm-outline-left'),
            armOutR: document.getElementById('arm-outline-right'),
            handL: document.getElementById('hand-left'),
            handR: document.getElementById('hand-right'),
            mouths: {
              smile: document.getElementById('vm-mouth-smile'),
              shy: document.getElementById('vm-mouth-shy'),
              gasp: document.getElementById('vm-mouth-gasp'),
              laugh: document.getElementById('vm-mouth-laugh'),
            },
            fxSweat: document.getElementById('vm-fx-sweat'),
            fxSparkles: document.getElementById('vm-fx-sparkles'),
            statusPill: document.getElementById('vm-status-pill'),
            statusDot: document.getElementById('vm-status-dot'),
            statusText: document.getElementById('vm-status-text'),
          };

          // Retract eyelids initially
          gsap.set([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, transformOrigin: 'top center' });

          // Bind 60fps rubber-hose kinematics ticker
          this.updateArmsAndHands = this.updateArmsAndHands.bind(this);
          gsap.ticker.add(this.updateArmsAndHands);
          this.updateArmsAndHands();

          this.startIdleMicroLife();
          this.scheduleBlink();
        }

        /**
         * Recomputes exact quadratic Bezier SVG arm curves & syncs hand transforms every frame.
         * Guarantees 100% shoulder-to-hand attachment with zero detachment or skew!
         */
        updateArmsAndHands() {
          // Left Arm Bezier
          const sl = this.shoulders.l;
          const hl = this.hands.l;
          const mxl = (sl.x + hl.x) * 0.5;
          const myl = (sl.y + hl.y) * 0.5;
          const bowOutL = hl.y < 165 ? 24 : 18;
          const cxl = mxl - bowOutL;
          const cyl = myl + 14;
          const dL = `M ${sl.x} ${sl.y} Q ${cxl.toFixed(1)} ${cyl.toFixed(1)} ${hl.x.toFixed(1)} ${hl.y.toFixed(1)}`;
          this.el.armPathL.setAttribute('d', dL);
          this.el.armOutL.setAttribute('d', dL);

          // Right Arm Bezier
          const sr = this.shoulders.r;
          const hr = this.hands.r;
          const mxr = (sr.x + hr.x) * 0.5;
          const myr = (sr.y + hr.y) * 0.5;
          const bowOutR = hr.y < 165 ? 24 : 18;
          const cxr = mxr + bowOutR;
          const cyr = myr + 14;
          const dR = `M ${sr.x} ${sr.y} Q ${cxr.toFixed(1)} ${cyr.toFixed(1)} ${hr.x.toFixed(1)} ${hr.y.toFixed(1)}`;
          this.el.armPathR.setAttribute('d', dR);
          this.el.armOutR.setAttribute('d', dR);

          // Sync hand groups
          gsap.set(this.el.handL, { x: hl.x, y: hl.y, rotation: hl.rot, scale: hl.scale, transformOrigin: '0px 0px' });
          gsap.set(this.el.handR, { x: hr.x, y: hr.y, rotation: hr.rot, scale: hr.scale, transformOrigin: '0px 0px' });
        }

        /**
         * Smoothly animate both hands to a named pose
         */
        animateHandsTo(poseKey, duration = 0.44, ease = 'back.out(1.45)') {
          const target = this.POSES[poseKey];
          if (!target) return;
          gsap.killTweensOf([this.hands.l, this.hands.r]);
          gsap.to(this.hands.l, { ...target.l, duration, ease });
          gsap.to(this.hands.r, { ...target.r, duration, ease });
        }

        /**
         * Cross-fade the professional status pill below the character
         */
        setStatus(text, tone = 'default') {
          if (!this.el.statusText || this.el.statusText.textContent === text) return;

          const tones = {
            default: { pill: 'bg-purple-50/90 border-purple-200/70 text-purple-900', dot: 'bg-momo' },
            active:  { pill: 'bg-pink-50/95 border-pink-200 text-momo-dark', dot: 'bg-momo' },
            warn:    { pill: 'bg-amber-50/95 border-amber-200 text-amber-900', dot: 'bg-amber-500' },
            error:   { pill: 'bg-rose-50/95 border-rose-200 text-rose-700', dot: 'bg-rose-500' },
            success: { pill: 'bg-emerald-50/95 border-emerald-200 text-emerald-800', dot: 'bg-emerald-500' }
          };
          const cfg = tones[tone] || tones.default;

          this.el.statusPill.className = `inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold text-center transition-colors duration-300 ${cfg.pill}`;
          this.el.statusDot.className = `w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`;

          gsap.to(this.el.statusText, {
            opacity: 0,
            y: -3,
            duration: 0.14,
            onComplete: () => {
              this.el.statusText.textContent = text;
              gsap.fromTo(this.el.statusText, { opacity: 0, y: 3 }, { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' });
            }
          });
        }

        setMouth(key) {
          Object.entries(this.el.mouths).forEach(([k, node]) => {
            gsap.set(node, { opacity: k === key ? 1 : 0 });
          });
        }

        /**
         * Continuous 60fps micro-life: subtle breathing + secondary spring lag on bow & side hair curls
         */
        startIdleMicroLife() {
          this.idleLoops.forEach(t => t.kill());
          this.idleLoops = [
            gsap.to(this.el.body, { y: -2.8, duration: 1.9, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
            gsap.to(this.el.bow, { rotation: 5.5, svgOrigin: '160 50', duration: 1.9, delay: 0.24, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
            gsap.to(this.el.curlL, { y: -2, rotation: -3, svgOrigin: '80 172', duration: 1.9, delay: 0.18, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
            gsap.to(this.el.curlR, { y: -2, rotation: 3, svgOrigin: '240 172', duration: 1.9, delay: 0.18, repeat: -1, yoyo: true, ease: 'sine.inOut' })
          ];
        }

        /**
         * Randomized natural blinking (automatically paused when eyes are covered or happy)
         */
        scheduleBlink() {
          clearTimeout(this.blinkTimer);
          const delay = 2800 + Math.random() * 1900;
          this.blinkTimer = setTimeout(() => {
            if (['idle', 'typing', 'peek', 'error'].includes(this.state)) {
              const tl = gsap.timeline();
              tl.to([this.el.eyelidL, this.el.eyelidR], { scaleY: 1, duration: 0.06, ease: 'power2.in' })
                .to([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, duration: 0.09, ease: 'power2.out' });
            }
            this.scheduleBlink();
          }, delay);
        }

        /**
         * Entrance Friendly Wave Choreography
         */
        playEntranceWave() {
          const tl = gsap.timeline();
          tl.to(this.hands.r, { x: 242, y: 128, rot: 22, scale: 1.08, duration: 0.36, ease: 'back.out(1.6)' })
            .to(this.hands.r, { x: 250, y: 124, rot: 42, duration: 0.14, ease: 'sine.inOut' })
            .to(this.hands.r, { x: 236, y: 130, rot: 14, duration: 0.14, ease: 'sine.inOut' })
            .to(this.hands.r, { x: 248, y: 125, rot: 38, duration: 0.14, ease: 'sine.inOut' })
            .to(this.hands.r, { ...this.POSES.rest.r, duration: 0.42, ease: 'back.out(1.3)' });
        }

        /**
         * Pointer Eye Tracking (when idle)
         */
        lookAtPointer(dx, dy) {
          if (this.state !== 'idle') return;
          const cx = Math.max(-5, Math.min(5, dx));
          const cy = Math.max(-4, Math.min(4, dy));
          gsap.to([this.el.pupilL, this.el.pupilR], { x: cx, y: cy, duration: 0.24, ease: 'power2.out', overwrite: 'auto' });
        }

        /* ---------------- STATE 1: IDLE ---------------- */
        toIdle() {
          this.state = 'idle';
          gsap.set(this.el.eyesNormal, { opacity: 1 });
          gsap.set(this.el.eyesHappy, { opacity: 0 });
          gsap.to([this.el.browPeekR, this.el.browsError, this.el.fxSweat, this.el.fxSparkles], { opacity: 0, duration: 0.2 });
          gsap.to(this.el.blush, { opacity: 0.34, duration: 0.25 });
          gsap.to(this.el.head, { x: 0, y: 0, rotation: 0, svgOrigin: '160 186', duration: 0.36, ease: 'power2.out' });
          gsap.to([this.el.pupilL, this.el.pupilR], { x: 0, y: 0, scale: 1, duration: 0.3 });
          this.setMouth('smile');
          this.animateHandsTo('rest', 0.42);
          this.setStatus('Xác thực tài khoản để truy cập két thông minh', 'default');
        }

        /* ---------------- STATE 2: TYPING USERNAME ---------------- */
        trackUsername(length = 0) {
          if (this.state !== 'typing') {
            this.state = 'typing';
            gsap.set(this.el.eyesNormal, { opacity: 1 });
            gsap.set(this.el.eyesHappy, { opacity: 0 });
            gsap.to([this.el.browPeekR, this.el.browsError, this.el.fxSweat, this.el.fxSparkles], { opacity: 0, duration: 0.18 });
            gsap.to(this.el.blush, { opacity: 0.42, duration: 0.25 });
            this.setMouth('smile');
            this.animateHandsTo('rest', 0.34);
            this.setStatus('Đang nhập thông tin định danh...', 'active');
          }

          const progress = Math.min(length, 22) / 22;
          const gazeX = -5.5 + progress * 11;
          const tiltDeg = -4.5 + progress * 9;

          gsap.to(this.el.head, { y: 4.5, rotation: tiltDeg, svgOrigin: '160 186', duration: 0.26, ease: 'power2.out' });
          gsap.to([this.el.pupilL, this.el.pupilR], { x: gazeX, y: 5.5, scale: 1, duration: 0.15, ease: 'power2.out', overwrite: 'auto' });
        }

        /* ---------------- STATE 3: COVERING BOTH EYES (PASSWORD HIDDEN) ---------------- */
        coverEyes() {
          this.state = 'cover';
          gsap.set(this.el.eyesNormal, { opacity: 1 });
          gsap.set(this.el.eyesHappy, { opacity: 0 });
          gsap.to([this.el.browPeekR, this.el.browsError, this.el.fxSweat, this.el.fxSparkles], { opacity: 0, duration: 0.16 });
          gsap.to(this.el.blush, { opacity: 0.72, duration: 0.3 });
          gsap.to(this.el.head, { x: 0, y: 2, rotation: 0, svgOrigin: '160 186', duration: 0.34, ease: 'power2.out' });
          gsap.to([this.el.pupilL, this.el.pupilR], { x: 0, y: 0, scale: 1, duration: 0.2 });
          this.setMouth('shy');
          this.animateHandsTo('cover', 0.44, 'back.out(1.45)');
          this.setStatus('Mật khẩu được bảo vệ an toàn', 'active');
        }

        /* ---------------- STATE 4: ZERO-GLITCH ONE-EYE PEEK (PASSWORD VISIBLE) ---------------- */
        peekPassword() {
          this.state = 'peek';
          gsap.set(this.el.eyesNormal, { opacity: 1 });
          gsap.set(this.el.eyesHappy, { opacity: 0 });
          gsap.to([this.el.browsError, this.el.fxSweat, this.el.fxSparkles], { opacity: 0, duration: 0.16 });
          gsap.to(this.el.blush, { opacity: 0.56, duration: 0.25 });
          this.setMouth('shy');

          // Left hand stays squarely on left eye; right hand drops 26px cleanly with 10deg wrist angle
          this.animateHandsTo('peek', 0.4, 'back.out(1.55)');

          // Uncovered right eye tracks down toward password + playful raised right eyebrow!
          gsap.to(this.el.browPeekR, { opacity: 1, y: -2, duration: 0.26, ease: 'back.out(2)' });
          gsap.to(this.el.head, { rotation: -3.5, y: 3, svgOrigin: '160 186', duration: 0.32, ease: 'power2.out' });
          gsap.to(this.el.pupilR, { x: -1.2, y: 4.8, scale: 1.04, duration: 0.22, ease: 'power2.out' });
          gsap.to(this.el.pupilL, { x: 0, y: 0, scale: 1, duration: 0.2 });

          this.setStatus('Đang hiển thị mật khẩu — vui lòng quan sát xung quanh', 'warn');
        }

        /* ---------------- STATE 5: VALIDATION ERROR ---------------- */
        showError() {
          this.state = 'error';
          gsap.set(this.el.eyesNormal, { opacity: 1 });
          gsap.set(this.el.eyesHappy, { opacity: 0 });
          gsap.to([this.el.browPeekR, this.el.fxSparkles], { opacity: 0, duration: 0.15 });
          gsap.to(this.el.browsError, { opacity: 1, duration: 0.2 });
          gsap.to(this.el.blush, { opacity: 0.24, duration: 0.2 });
          this.setMouth('gasp');

          // Hands jump outward in startle
          this.animateHandsTo('error', 0.32, 'back.out(2)');

          // Widened startled pupils & gentle head shake
          gsap.to([this.el.pupilL, this.el.pupilR], { x: 0, y: 1, scale: 0.78, svgOrigin: 'center', duration: 0.2 });
          gsap.fromTo(this.el.head,
            { x: -7, rotation: -4, svgOrigin: '160 186' },
            { x: 0, rotation: 0, svgOrigin: '160 186', duration: 0.5, ease: 'elastic.out(1.2, 0.35)' }
          );

          // Sliding blue sweat drop
          gsap.killTweensOf(this.el.fxSweat);
          gsap.fromTo(this.el.fxSweat,
            { y: -10, opacity: 0, scale: 0.7, svgOrigin: '227 110' },
            { y: 7, opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(2)' }
          );

          this.setStatus('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu', 'error');
        }

        /* ---------------- STATE 6: LOGIN SUCCESS CELEBRATION ---------------- */
        celebrateSuccess() {
          this.state = 'success';
          gsap.set(this.el.eyesNormal, { opacity: 0 });
          gsap.set(this.el.eyesHappy, { opacity: 1 });
          gsap.to([this.el.browPeekR, this.el.browsError, this.el.fxSweat], { opacity: 0, duration: 0.15 });
          gsap.to(this.el.blush, { opacity: 0.72, duration: 0.25 });
          this.setMouth('laugh');

          // Both arms shoot upward in celebration
          this.animateHandsTo('success', 0.45, 'back.out(1.8)');

          // Joyful head bounce + secondary bow spring jiggle
          gsap.fromTo(this.el.head,
            { y: 0, rotation: 0, svgOrigin: '160 186' },
            { y: -12, rotation: 4, duration: 0.3, yoyo: true, repeat: 3, ease: 'power2.out' }
          );
          gsap.fromTo(this.el.bow,
            { rotation: -22, svgOrigin: '160 50' },
            { rotation: 0, svgOrigin: '160 50', duration: 0.75, ease: 'elastic.out(1.3, 0.32)' }
          );

          // Vector sparkles burst around character
          gsap.set(this.el.fxSparkles, { opacity: 1 });
          gsap.fromTo('.vm-char-spark',
            { scale: 0, rotation: -30, transformOrigin: 'center center' },
            { scale: 1.15, rotation: 12, duration: 0.45, stagger: 0.06, ease: 'back.out(2.4)' }
          );

          this.setStatus('Xác thực thành công — Đang mở khóa két của bạn', 'success');
        }
      }

      /**
       * Ambient Aurora Morphing + Floating Translucent Glass Particles
       */
      function initAmbientBackdrop() {
        gsap.to('#vm-blob-1', { x: 46, y: 36, scale: 1.14, duration: 7.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to('#vm-blob-2', { x: -42, y: -38, scale: 1.16, duration: 8.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to('#vm-blob-3', { x: -28, y: 42, scale: 0.92, duration: 6.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to('#vm-blob-4', { x: 34, y: -26, scale: 1.1, duration: 7.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });

        const container = document.getElementById('vm-glass-particles');
        for (let i = 0; i < 12; i++) {
          const orb = document.createElement('div');
          const size = 8 + Math.random() * 16;
          orb.className = 'absolute rounded-full pointer-events-none';
          orb.style.width = `${size}px`;
          orb.style.height = `${size}px`;
          orb.style.left = `${5 + Math.random() * 90}%`;
          orb.style.top = `${10 + Math.random() * 82}%`;
          orb.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 100%)';
          orb.style.border = '1px solid rgba(255,255,255,0.18)';
          container.appendChild(orb);

          gsap.fromTo(orb,
            { y: 14, opacity: 0.15, scale: 0.75 },
            {
              y: -26,
              opacity: 0.55,
              scale: 1.08,
              duration: 3.4 + Math.random() * 2.8,
              delay: Math.random() * 2.5,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut'
            }
          );
        }
      }

      /**
       * Shockwave Ripple + 24 Colorful Vector Confetti Particles
       */
      function playSuccessFireworks() {
        // Shockwave Ring
        gsap.fromTo('#vm-shockwave',
          { scale: 0.4, opacity: 0.9 },
          { scale: 9.5, opacity: 0, duration: 0.8, ease: 'power2.out' }
        );

        // 24 Vector Confetti Pieces
        const layer = document.getElementById('vm-confetti-layer');
        layer.innerHTML = '';
        const colors = ['#D82D8B', '#F472B6', '#34D399', '#FDE047', '#38BDF8', '#A78BFA', '#FFFFFF'];

        for (let i = 0; i < 24; i++) {
          const el = document.createElement('div');
          const color = colors[i % colors.length];
          el.className = 'absolute pointer-events-none';
          el.style.left = '50%';
          el.style.top = '48%';

          if (i % 3 === 0) {
            el.innerHTML = `<svg width="13" height="13" viewBox="0 0 20 20" fill="${color}"><path d="M10 0 Q10 10 20 10 Q10 10 10 20 Q10 10 0 10 Q10 10 10 0Z"/></svg>`;
          } else {
            el.style.width = `${6 + Math.random() * 5}px`;
            el.style.height = `${10 + Math.random() * 6}px`;
            el.style.borderRadius = '3px';
            el.style.background = color;
          }
          layer.appendChild(el);

          const angle = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
          const radius = 85 + Math.random() * 125;
          gsap.fromTo(el,
            { x: 0, y: 0, scale: 0, rotation: 0, opacity: 1 },
            {
              x: Math.cos(angle) * radius,
              y: Math.sin(angle) * radius - 35 + 85,
              scale: 1,
              rotation: (Math.random() - 0.5) * 480,
              opacity: 0,
              duration: 1.05 + Math.random() * 0.45,
              ease: 'power2.out',
              onComplete: () => el.remove()
            }
          );
        }
      }

      /**
       * Animate Vault Unlock SVG inside Success Overlay
       */
      function playVaultUnlockAnim() {
        gsap.set('#vm-vault-shackle', { y: 0, rotation: 0, svgOrigin: '16 21' });
        gsap.set('#vm-vault-dial', { rotation: 0, svgOrigin: '24 31' });

        const tl = gsap.timeline({ delay: 0.15 });
        tl.to('#vm-vault-dial', { rotation: 180, duration: 0.5, ease: 'back.out(1.6)' })
          .to('#vm-vault-shackle', { y: -5, rotation: -16, duration: 0.36, ease: 'back.out(2)' }, '-=0.15');
      }

      /**
       * Main Form Controller, Entrance Choreography & Auto-Demo
       */
      window.addEventListener('DOMContentLoaded', () => {
        const clockEl = document.getElementById('vm-clock');
        if (clockEl) clockEl.textContent = new Date().toTimeString().slice(0, 5);

        initAmbientBackdrop();
        const mascot = new VaultMascotKinematics();

        const form = document.getElementById('vm-login-form');
        const loginCard = document.getElementById('vm-login-card');
        const userInput = document.getElementById('vm-username');
        const passInput = document.getElementById('vm-password');
        const shellUser = document.getElementById('vm-shell-user');
        const shellPass = document.getElementById('vm-shell-pass');
        const togglePassBtn = document.getElementById('vm-toggle-pass');
        const eyeSvg = document.getElementById('vm-eye-svg');
        const submitBtn = document.getElementById('vm-submit-btn');
        const ctaIdle = document.getElementById('vm-cta-idle');
        const ctaLoading = document.getElementById('vm-cta-loading');
        const ctaSuccess = document.getElementById('vm-cta-success');
        const ctaCheckPath = document.getElementById('vm-cta-check-path');
        const successOverlay = document.getElementById('vm-success-overlay');
        const successCard = document.getElementById('vm-success-card');
        const welcomeName = document.getElementById('vm-welcome-name');
        const replayBtn = document.getElementById('vm-replay-btn');
        const autoDemoBtn = document.getElementById('vm-auto-demo-btn');

        let isPasswordVisible = false;
        let isSubmitting = false;
        let demoTimers = [];

        // --- Smooth Entrance Choreography ---
        const entranceTl = gsap.timeline();
        entranceTl
          .from('#vm-aurora-layer', { opacity: 0, duration: 0.65, ease: 'power2.out' })
          .from('#vm-brand-header', { y: -16, opacity: 0, duration: 0.5, ease: 'power3.out' }, '-=0.4')
          .from('#vm-login-card', { y: 36, opacity: 0, duration: 0.62, ease: 'back.out(1.25)' }, '-=0.35')
          .from('#vm-char-stage', { y: 42, opacity: 0, duration: 0.56, ease: 'back.out(1.4)' }, '-=0.36')
          .from('.vm-stagger-item', { y: 14, opacity: 0, stagger: 0.08, duration: 0.4, ease: 'power2.out' }, '-=0.32')
          .from('#vm-demo-footer', { y: 10, opacity: 0, duration: 0.35, ease: 'power2.out' }, '-=0.2')
          .add(() => mascot.playEntranceWave(), '-=0.25');

        // --- Viewport Pointer Eye Tracking ---
        // integrated app: the login section fills the app's .phone frame; fall back to the reference frame
        const phone = document.querySelector('.vm-phone-frame') || document.querySelector('#s-login') || document.body;
        const onPointerTrack = (clientX, clientY) => {
          const rect = mascot.el.svg.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height * 0.62;
          mascot.lookAtPointer(((clientX - cx) / 140) * 5, ((clientY - cy) / 160) * 4);
        };
        phone.addEventListener('mousemove', (e) => onPointerTrack(e.clientX, e.clientY));

        function clearDemoTimers() {
          demoTimers.forEach(id => clearTimeout(id));
          demoTimers = [];
        }

        function syncFieldClasses() {
          shellUser.classList.toggle('has-value', userInput.value.length > 0);
          shellPass.classList.toggle('has-value', passInput.value.length > 0);
        }

        function clearErrors() {
          shellUser.classList.remove('is-error');
          shellPass.classList.remove('is-error');
          loginCard.classList.remove('is-card-error');
        }

        function pulseField(shellEl) {
          gsap.fromTo(shellEl, { scale: 1 }, { scale: 1.008, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' });
        }

        // --- Username Field Interactions ---
        userInput.addEventListener('focus', () => {
          if (isSubmitting) return;
          clearErrors();
          shellUser.classList.add('is-focused');
          mascot.trackUsername(userInput.value.length);
        });

        userInput.addEventListener('input', () => {
          if (isSubmitting) return;
          clearErrors();
          syncFieldClasses();
          pulseField(shellUser);
          mascot.trackUsername(userInput.value.length);
        });

        userInput.addEventListener('blur', () => {
          shellUser.classList.remove('is-focused');
          syncFieldClasses();
          setTimeout(() => {
            if (!isSubmitting && document.activeElement !== passInput && document.activeElement !== togglePassBtn) {
              mascot.toIdle();
            }
          }, 120);
        });

        // --- Password Field Interactions ---
        passInput.addEventListener('focus', () => {
          if (isSubmitting) return;
          clearErrors();
          shellPass.classList.add('is-focused');
          if (isPasswordVisible) {
            mascot.peekPassword();
          } else {
            mascot.coverEyes();
          }
        });

        passInput.addEventListener('input', () => {
          if (isSubmitting) return;
          clearErrors();
          syncFieldClasses();
          pulseField(shellPass);
        });

        passInput.addEventListener('blur', () => {
          shellPass.classList.remove('is-focused');
          syncFieldClasses();
          setTimeout(() => {
            if (!isSubmitting && document.activeElement !== userInput && document.activeElement !== togglePassBtn) {
              mascot.toIdle();
            }
          }, 140);
        });

        // --- Eye Visibility Toggle (Triggers Seamless One-Eye Peek) ---
        function setPasswordVisibility(visible, triggerMascot = true) {
          isPasswordVisible = visible;
          passInput.type = visible ? 'text' : 'password';
          eyeSvg.classList.toggle('vm-eye-visible', visible);

          if (triggerMascot && !isSubmitting) {
            if (visible) {
              mascot.peekPassword();
            } else {
              mascot.coverEyes();
            }
          }
        }

        togglePassBtn.addEventListener('mousedown', (e) => e.preventDefault());
        togglePassBtn.addEventListener('click', () => {
          if (isSubmitting) return;
          setPasswordVisibility(!isPasswordVisible, true);
          passInput.focus();
        });

        // --- Button Ripple Feedback ---
        submitBtn.addEventListener('pointerdown', (e) => {
          if (isSubmitting) return;
          const rect = submitBtn.getBoundingClientRect();
          const ripple = document.createElement('span');
          const size = Math.max(rect.width, rect.height) * 0.55;
          ripple.className = 'vm-ripple';
          ripple.style.width = `${size}px`;
          ripple.style.height = `${size}px`;
          ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
          ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
          submitBtn.appendChild(ripple);
          setTimeout(() => ripple.remove(), 540);
        });

        // --- Form Submit & Morphing Verification Flow ---
        function handleLoginSubmit(e) {
          if (e) e.preventDefault();
          if (isSubmitting) return;

          clearErrors();
          const username = userInput.value.trim();
          const password = passInput.value.trim();

          let hasError = false;
          if (!username) {
            shellUser.classList.add('is-error');
            hasError = true;
          }
          if (!password) {
            shellPass.classList.add('is-error');
            hasError = true;
          }

          if (hasError) {
            loginCard.classList.add('is-card-error');
            mascot.showError();
            gsap.fromTo(loginCard, { x: -9 }, { x: 0, duration: 0.48, ease: 'elastic.out(1.6, 0.24)' });
            return;
          }

          // Begin Authentication Sequence
          isSubmitting = true;
          userInput.blur();
          passInput.blur();
          submitBtn.disabled = true;
          submitBtn.classList.add('is-busy');

          // Step 1: Loading State ("Đang xác thực...")
          ctaIdle.classList.add('hidden');
          ctaLoading.classList.remove('hidden');

          // Step 2: Emerald Success + Stroke-Drawn Checkmark + Confetti + Shockwave
          const t1 = setTimeout(() => {
            ctaLoading.classList.add('hidden');
            ctaSuccess.classList.remove('hidden');

            gsap.to(submitBtn, {
              background: 'linear-gradient(112deg, #059669 0%, #10B981 100%)',
              boxShadow: '0 14px 30px -4px rgba(16, 185, 129, 0.5)',
              duration: 0.35
            });
            gsap.fromTo(ctaCheckPath, { strokeDashoffset: 32 }, { strokeDashoffset: 0, duration: 0.42, ease: 'power2.out' });

            mascot.celebrateSuccess();
            playSuccessFireworks();

            // Step 3: Reveal Frosted Vault Unlock Overlay
            const t2 = setTimeout(() => {
              welcomeName.textContent = `Xin chào, ${username}`;
              successOverlay.classList.remove('hidden');
              gsap.fromTo(successOverlay, { opacity: 0 }, { opacity: 1, duration: 0.35 });
              gsap.fromTo(successCard, { scale: 0.88, y: 20, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.46, ease: 'back.out(1.5)' });
              playVaultUnlockAnim();
            }, 860);
            demoTimers.push(t2);
          }, 760);
          demoTimers.push(t1);
        }

        form.addEventListener('submit', handleLoginSubmit);

        // --- Reset & Replay ---
        function resetLoginScreen() {
          clearDemoTimers();
          isSubmitting = false;
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-busy');

          userInput.value = '';
          passInput.value = '';
          shellUser.classList.remove('is-focused', 'has-value', 'is-error');
          shellPass.classList.remove('is-focused', 'has-value', 'is-error');
          loginCard.classList.remove('is-card-error');
          setPasswordVisibility(false, false);

          gsap.to(successOverlay, {
            opacity: 0,
            duration: 0.22,
            onComplete: () => successOverlay.classList.add('hidden')
          });

          ctaLoading.classList.add('hidden');
          ctaSuccess.classList.add('hidden');
          ctaIdle.classList.remove('hidden');
          gsap.set(ctaCheckPath, { strokeDashoffset: 32 });
          gsap.set(submitBtn, { clearProps: 'background,boxShadow' });

          mascot.toIdle();
        }

        // #vm-replay-btn is repurposed below as the bridge into the app; resetLoginScreen is not bound here.

        // --- One-Click Automated Demo Sequence ---
        autoDemoBtn.addEventListener('click', () => {
          resetLoginScreen();

          const demoUser = 'thiennhan.momo';
          const demoPass = 'VaultMate@26';
          const schedule = (fn, ms) => demoTimers.push(setTimeout(fn, ms));

          let t = 240;
          schedule(() => {
            userInput.focus();
            shellUser.classList.add('is-focused');
            mascot.trackUsername(0);
          }, t);

          for (let i = 1; i <= demoUser.length; i++) {
            t += 68;
            const len = i;
            schedule(() => {
              userInput.value = demoUser.slice(0, len);
              syncFieldClasses();
              mascot.trackUsername(len);
            }, t);
          }

          // Focus password -> Cover both eyes cleanly
          t += 440;
          schedule(() => {
            shellUser.classList.remove('is-focused');
            passInput.focus();
            shellPass.classList.add('is-focused');
            mascot.coverEyes();
          }, t);

          for (let i = 1; i <= demoPass.length; i++) {
            t += 78;
            const len = i;
            schedule(() => {
              passInput.value = demoPass.slice(0, len);
              syncFieldClasses();
            }, t);
          }

          // Toggle peek -> Left hand stays squarely on left eye, right hand slides smoothly down
          t += 480;
          schedule(() => setPasswordVisibility(true, true), t);

          // Hide password -> Right hand glides back symmetrically over right eye
          t += 1250;
          schedule(() => setPasswordVisibility(false, true), t);

          // Submit -> Authenticate & Unlock Vault
          t += 480;
          schedule(() => handleLoginSubmit(), t);
        });

        [userInput, passInput].forEach(inp => inp.addEventListener('pointerdown', clearDemoTimers));

        // ---- Replay animation khi quay lại màn login (tránh đứng hình) ----
        window.__vmReplayLogin = function () {
          try { clearDemoTimers(); } catch (_) {}
          try { resetLoginScreen(); } catch (_) {}
          // .from() khoi tao tu opacity 0; kill tween truoc roi set ve 1 de khong dung hinh o 0.
          try { entranceTl.kill(); } catch (_) {}
          try {
            gsap.killTweensOf(['#vm-aurora-layer','#vm-brand-header','#vm-login-card','#vm-char-stage','.vm-stagger-item','#vm-demo-footer']);
            gsap.set('#vm-aurora-layer', { opacity: 1 });
            gsap.set('#vm-brand-header', { y: 0, opacity: 1 });
            gsap.set('#vm-login-card', { y: 0, opacity: 1 });
            gsap.set('#vm-char-stage', { y: 0, opacity: 1 });
            gsap.set('.vm-stagger-item', { y: 0, opacity: 1 });
            gsap.set('#vm-demo-footer', { y: 0, opacity: 1 });
          } catch (_) {}
          entranceTl.restart();
        };
        // Da san sang: shell goi replay ngay lan hien thi dau tien (tranh animation chay trong iframe an).
        window.dispatchEvent(new Event('vm-login-replay-ready'));
      });
    })();
    
/* === NỐI DUY NHẤT: sau đăng nhập thành công -> vào app chính === */
document.addEventListener("DOMContentLoaded", () => {
  const enterApp = () => {
    const u = document.querySelector("#vm-username");
    if (u && u.value.trim()) {
      try { localStorage.setItem("vm_display_name", u.value.trim()); } catch (e) {}
      const hn = document.querySelector("#h-name");
      if (hn) hn.textContent = u.value.trim();
    }
    const login = document.querySelector("#s-login");
    const onboard = document.querySelector("#s-onboard");
    if (login) login.classList.add("hide");
    if (onboard) {
      // use the app's show() when available so screen bookkeeping stays consistent
      if (typeof window.show === "function") window.show("s-onboard");
      else onboard.classList.remove("hide");
    }
  };
  const overlayBtn = document.querySelector("#vm-replay-btn");
  // nút "Quay lại" trong overlay gốc -> giờ dùng làm nút bước vào app
  if (overlayBtn) {
    overlayBtn.textContent = "Bước vào Momon";
    overlayBtn.addEventListener("click", enterApp, { once: true });
  }
  const submit = document.querySelector("#vm-submit-btn");
  if (submit) {
    submit.addEventListener("click", () => {
      setTimeout(() => {
        const ov = document.querySelector("#vm-success-overlay");
        if (ov && !ov.classList.contains("hidden")) { /* đợi bấm nút */ }
      }, 2000);
    });
  }
});
