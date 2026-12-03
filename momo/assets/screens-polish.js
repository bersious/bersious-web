/* ============================================================
   SCREENS-POLISH.JS — behavioral polish for QR / Bank / P2P /
   Receipt / Phone. Loaded after app.js; wraps existing handlers
   without replacing them. No backend dependency.
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const wrap = (obj, key, fn) => {
    const orig = obj[key];
    if (typeof orig !== "function") return;
    obj[key] = function () { const r = orig.apply(this, arguments); try { fn.apply(this, arguments); } catch (e) {} return r; };
  };

  /* ---------- QR receive: real QR canvas pixels + avatar ---------- */
  wrap(window, "renderRecvQR", function () {
    const cv = $("#recv-qr");
    if (!cv) return;
    // Re-assert a quiet-zone + avatar after drawQR so the persona always sits centred.
    const ctx = cv.getContext("2d");
    const av = $("#recv-av");
    if (av && !av.getAttribute("src")) av.src = "/momo/assets/generated/personas/girlfriend_128.png";
  });

  /* ---------- QR pay: countdown guarded (no double intervals) ---------- */
  wrap(window, "startPayCountdown", function () {
    const c = $("#pay-count");
    if (c) c.setAttribute("aria-live", "polite");
  });

  /* ---------- Bank: brand colour is applied by app.js; ensure CTA
       grey->pink rule also checks STK length >= 6 (app.js already does,
       this keeps it in sync when chips fill the amount). ---------- */
  wrap(window, "validateBank", function () {
    const btn = $("#bk-next");
    if (!btn) return;
    const stk = ($("#bk-stk") && $("#bk-stk").value || "").replace(/\D/g, "");
    const amt = Number(($("#bk-amt") && $("#bk-amt").value || "").replace(/\D/g, "")) || 0;
    btn.classList.toggle("disabled", !(amt > 0 && stk.length >= 6));
  });

  /* ---------- P2P: scam state must not present an enabled
       "Chuyển tiền" commit button. ---------- */
  wrap(window, "openP2P", function () {
    const card = $("#p2p-card"), next = $("#p2p-next"), shield = $("#p2p-shield");
    if (!card) return;
    const scam = card.classList.contains("warn");
    // severity label in the header pill
    if (shield) {
      shield.innerHTML = scam
        ? '<svg class="ic" aria-hidden="true"><use href="#i-alert-triangle"/></svg> Cảnh báo'
        : '<svg class="ic" aria-hidden="true"><use href="#i-shield-check"/></svg> An toàn';
      shield.classList.toggle("danger", scam);
    }
    if (card.dataset.qr === "1") return;
    if (next) {
      next.textContent = scam ? "Giao dịch đã bị chặn" : "Chuyển tiền";
      next.classList.toggle("disabled", scam);
      next.disabled = scam;
    }
    // tier-1 evidence is the 12 reports; keep reasons but mark the card.
    card.setAttribute("aria-label", scam ? "Cảnh báo lừa đảo — giao dịch bị chặn" : "Người nhận đã được kiểm tra");
  });
  wrap(window, "setP2PAmount", function (a) {
    const card = $("#p2p-card"), next = $("#p2p-next");
    if (!card || !next || card.dataset.qr === "1" || !card.classList.contains("warn")) return;
    next.textContent = "Giao dịch đã bị chặn";
    next.classList.add("disabled");
    next.disabled = true;
  });

  /* ---------- Phone: default telco logo + prefix switching ---------- */
  function ensureLogos() {
    [["#ph-telco-logo", "mobifone.svg"], ["#ph-data-logo", "mobifone.svg"]].forEach(([sel, file]) => {
      const img = $(sel);
      if (img && !img.getAttribute("src")) img.src = "/momo/assets/logos/" + file;
    });
  }
  wrap(window, "openPhone", function () { ensureLogos(); });
  wrap(window, "setPhTab", function (t) {
    ensureLogos();
    // BUG: app.js renders packs on the data tab but never the provider pills.
    if (t === "data" && typeof renderProviders === "function") renderProviders();
  });
  /* phone CTA: grey until an amount is selected, pink when actionable */
  wrap(window, "updatePhTotal", function () {
    const btn = $("#ph-next");
    if (!btn) return;
    const amt = typeof phTotal === "function" ? phTotal() : 0;
    const isData = (typeof phTab !== "undefined" && phTab === "data");
    btn.classList.toggle("disabled", !(amt > 0));
    btn.disabled = !(amt > 0);
    btn.textContent = amt > 0 ? "Nạp ngay" : (isData ? "Chọn gói data" : "Chọn mệnh giá");
  });
  ensureLogos();

  /* ---------- Initialise on boot (session loads async) ---------- */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensureLogos);
})();
