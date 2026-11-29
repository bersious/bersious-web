# Sub F — UI/Motion & Multi-Screen Responsive QA

## Files changed (append-only)
- `momo/assets/subpages.css` — block `RESPONSIVE_4_VIEWPORT`:
  - `iframe, iframe#login-frame, iframe#home-frame, iframe#picker-frame` — `scrollbar-width:none`, `-ms-overflow-style:none`, `overflow:hidden`, `display:block`; `iframe::-webkit-scrollbar{display:none}`
  - `@media (hover:none)` — `button,.btn,.gi,.pill,.chip,.tab{transition:transform .12s}`; `button:active,.btn:active{transform:scale(.96)}` (desktop hover:hover unchanged)
  - `#sheet, .msgr-pop .msgr-pop` — `transition-timing-function:cubic-bezier(.34,1.35,.64,1)`
  - `@media (max-width:380px)` — `.t-remain, .t-remain b, #header-remaining, .speech-bubble p, .rc-amt{font-size:clamp(12px,3.4vw,15px)}`; reduced vertical padding/gaps for `#s-onboard .scroll`, `.ob-card`, `.ob-fields`, `.ob-quota`, `.ob-alloc`, `.today-card/.card.today`, `.character-stage`; `.arc-menu{width:min(92vw,350px)}`
  - `@media (max-width:540px)` — `html,body,.stage,.phone,.screen{height:100dvh; overflow-x:hidden}` + `-webkit-fill-available` fallback; `.island,.statusbar{display:none}`; `.tabbar,.cta-footer,.sticky-cta,.bottom2,.composer{padding-bottom:calc(12px + env(safe-area-inset-bottom))}`; `.screen,#s-home{inset:0 ... !important}` (kills the fake 52px status-band dead space)
  - `@media (min-width:541px)` — `body` radial-gradient `#FDF2F8`; `.phone{width:min(412px,92vw);height:min(860px,94dvh);border-radius:44px;box-shadow:0 32px 80px -18px rgba(45,10,68,.28),0 0 0 10px #18181b,0 0 0 12px #3f3f46}`; `iframe#login-frame,#home-frame,#picker-frame{width:100%;height:100%;border:0;scrollbar-width:none;overflow:hidden}`; `#s-home{inset:0 !important}` so the iframe rect equals phone client rect.
- `momo/home-view.html` — appended `<style id="vm-responsive-mobile">` after the existing `#vm-embed-shim`: `@media (max-width:380px){#header-remaining,#speech-text,#speech-bubble p{font-size:clamp(12px,3.4vw,15px)!important} #character-stage{padding-top:2px!important;padding-bottom:0!important;gap:2px!important} #arc-menu-wrapper{width:min(92vw,350px)!important}}`. Required because home content lives inside the iframe, unreachable from parent CSS. SVG/GSAP markup untouched.
- `momo/assets/app.js` — appended: debounced `resize` handler re-clamps chathead via `chPlace()` when visible and `CH.open === false`; `window.__vmPauseAnimations(pause)` calls `gsap.globalTimeline.pause()/resume()` only when `window.gsap` exists; `visibilitychange` wires it to `document.hidden`.

## Measurements (Playwright Chromium device metrics, mobile=true/touch on <=540px)
Local server `http://127.0.0.1:8901/momo/` with GSAP served from disk (CDN unreachable in sandbox) and mocked `/api/*`; real state hydration + all 8 screens walked per viewport.

| viewport | doc.scrollWidth / innerWidth | CTA buttons below visualViewport (6 checked, 8 screens) | worst CTA bottom / visualViewport.height | arc menu width / viewport (when open) | iframe rect == phone client rect | console errors | result |
|---|---:|---:|---:|---:|---|---|---|
| 360x740 | 360 / 360 | 0 | 728 / 740 | 278.2 / 360 (CSS 331.2px = min(92vw,350)) | 360x740 = 360x740 | 0 | PASS |
| 375x667 | 375 / 375 | 0 | 655 / 667 | 289.8 / 375 (CSS 345px) | 375x667 = 375x667 | 0 | PASS |
| 390x844 | 390 / 390 | 0 | 832 / 844 | 304.1 / 390 (CSS 362px) | 390x844 = 390x844 | 0 | PASS |
| 1280x800 | 1280 / 1280 | 0 | 750 / 800 | 304.1 / 392 (CSS 362px, phone frame 412px) | 392x732 = 392x732 | 0 | PASS |

Extra checks at every viewport: `.island`/`.statusbar` hidden on mobile and retained on desktop; hover:none tactile media active only on mobile; chathead visible on all screens, stays inside `#phone` before and after a resize (320..375 / 500..770 test sizes); `window.__vmPauseAnimations(true)` pauses `gsap.globalTimeline`, `false` resumes. No new probe/test files remain.

## Known environment note
The sandbox cannot reach cdnjs/tailwind CDNs directly; the harness routes GSAP from a local copy so the animation engine exercises normally. A separate `home-engine.js` GSAP tween error observed in an earlier probe was caused by that CDN failure, not by these changes; with GSAP present the page is error-free.

## Commit
Already present locally in commit `2d89e93` ("feat(momon): picker 10 linh vật iframe vào #s-persona + map 10 id + avatar đồng bộ + dọn probe rác (Sub C/D/E)") together with other subagents' work. No new commit created by Sub F — working tree is clean, per instruction not to push.
