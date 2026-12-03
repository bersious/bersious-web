/* Phone-local motion shared by the launcher and the app. */
window.MomonChatHeadMotion = (() => {
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const bounds = (width, height, size, dragging) => ({
    right: Math.max(0, width - size), bottom: Math.max(64, height - size - (dragging ? 20 : 96))
  });
  function release({ x, y, vx, vy, width, height, size, paint, done }) {
    const { right, bottom } = bounds(width, height, size, false);
    const tx = x + clamp(vx * .16, -140, 140) + size / 2 < width / 2 ? 0 : right;
    const ty = clamp(y + clamp(vy * .10, -70, 70), 64, bottom);
    const finish = () => { paint(tx, ty); done(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return () => {}; }
    let frame, previous = performance.now();
    const start = previous;
    vx = clamp(vx, -1800, 1800); vy = clamp(vy, -1800, 1800);
    function step(now) {
      const dt = clamp((now - previous) / 1000, 0, .025);
      previous = now;
      vx += ((tx - x) * 240 - vx * 25) * dt;
      vy += ((ty - y) * 240 - vy * 25) * dt;
      x = clamp(x + vx * dt, 0, right); y = clamp(y + vy * dt, 64, bottom);
      if (now - start < 1200 && (Math.hypot(tx - x, ty - y) > .3 || Math.hypot(vx, vy) > 3)) {
        paint(x, y); frame = requestAnimationFrame(step);
      } else finish();
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }
  return { release, bounds };
})();
