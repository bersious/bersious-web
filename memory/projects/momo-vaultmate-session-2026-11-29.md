# MoMo VaultMate — trạng thái TẠM DỪNG 29/11/2026 ~21:15
(User rời quán cafe, quay lại fix tiếp. Hân đọc file này để resume.)

## Vị trí
- Repo: `~/bersious-web/` — live **bersious.io.vn/momo**, deploy từ git main, chờ ~55s sau push.
- App: `momo/` — index.html + assets/ (app.js, app.css, subpages.css, home-origin.css, home-redesign.css, home-engine.js, login.css, login.js, character-rig.js, character-skins.js, persona-dialogues.js).
- File gốc tham chiếu trên Desktop: `momo_vaultmate_interactive_redesigned_home.html` (home), `momo_vaultmate_animated_login_screen.html` (login).

## Đã xong & ĐÃ VERIFY trên live
1. **Trang chủ port nguyên bản Desktop**: home-engine.js (mood 4 lớp crossfade + particles + CharacterRig GSAP + OrbitalArcMenu 6 nút + budget bar đa sắc tooltip) + home-origin.css (Tailwind→CSS, đã fix bug font-size rem / alpha 10.0 / padding px). `renderHome()` gọi `HomeEngine.boot()`.
2. **Fix nút Xác nhận đơ**: 2 lỗi TDZ — `ico` chèn vào giữa comment header (không được khai báo) + `catIco` ở dòng 1104. Cả 2 đã đưa lên đầu app.js.
3. **Fix UI lòi ngoài phone**: markup s-home thừa 8 `</div>` → cân bằng 230/230, thêm lại nav 5 tab `#home-nav` + handler.
4. character-skins.js (8 role × 40 câu), login.css/login.js đã tạo trong assets (port nguyên văn + bridge: đăng nhập thành công → ẩn s-login → s-onboard, lưu tên localStorage `vm_display_name`).
5. VND toàn app, notif #s-notif, greet chat bubbles, chathead + Messenger anim.

## 5 SUBAGENT đang chạy (kết quả về khi mở lại)
- `delegate_task action=list` để xem còn sống sub nào (Sonnet 5 từng 402 lúc 19:57 — fail thì tự làm thay).
1. sa-0-d8eba722: gắn #s-login vào index.html (chèn trước s-onboard ở dòng ~34, s-onboard thêm hide), nối login.css/js, fix .screen conflict + boot, verify eye-track/che-mắt/peek/demo-tự-động/lỗi/thành công.
2. sa-0-2f277f48 (đã steer): fix nút đơ s-home — pointer-events/z-index. Nghi phạm chính: **arc-menu-wrapper quên pointer-events:none khi đóng → nuốt click vùng 362×142**. KHÔNG đụng animation.
3. sa-0-34126bcd: audit 5 màn phụ QR/Bank/P2P/Receipt/Phone.
4. sa-1-f217b6cf: chathead mọi màn, không đè control.
5. sa-2-407d49ac: QA logic tiền E2E (invariant ví+két=tổng, overspend, rollover, curl API thật).

## Cấm (đã dọn 2 lần vì subagent tự ý khôi phục)
- Không khôi phục: nút `#ob-demo`, file `_test_stub.js`, bảng Test/sim-panel.

## Việc tiếp theo khi quay lại
1. `delegate_task action=list` → gom kết quả sub còn sống.
2. Kiểm chốt live: browser 1440x960, luồng ob-go→persona→ps-go→gr-go→home→chạm nhân vật (arc menu)→transfer 50k→về home (segments sụt, mood đổi).
3. Vision_analyze đang 403 quota — dùng DOM asserts thay soi ảnh.
4. Sub "7 persona rigged skins" đã fail 402 — nếu user muốn, tự nâng 7 role từ stub lên skin màu (bảng màu đã ghi ở deleg_9f424b0b).
