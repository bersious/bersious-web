/* Momon loop-1 upgrades: screen motion, tactile feedback, aligned spending data. */
(function () {
  'use strict';
  const root = document.documentElement;
  root.classList.add('can-motion');
  function tap() {
    try { window.MomonRealism?.sfx?.tap?.(); } catch (_) {}
  }
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, [role=button], .tx, .nav-tab, .arc-btn')) tap();
  }, { passive: true });

  // Pull the spending detail into view when entering that tab.
  const watch = document.getElementById('s-history');
  if (watch) new MutationObserver(() => {
    requestAnimationFrame(() => setT2(document.querySelector('.t2.active')?.dataset.t2 || 'tx'));
  }).observe(watch, { attributes: true, attributeFilter: ['class'] });

  // Clear stale chart cash entries with the ledger, so the donut never disagrees.
  const wipe = window.wipe;
  if (typeof wipe === 'function') window.wipe = function () {
    const out = wipe.apply(this, arguments);
    spCashEntries = [];
    return out;
  };
  window.__momonLoop = { version: 1 };
})();
