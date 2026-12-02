/* ============================================================
   GUIDED ONBOARDING COACH (#s-greet) — behavioral module, append-only.
   Loaded AFTER app.js. Keeps every legacy id untouched.
   No emoji icons, no <img>: all UI icons are <svg><use href="#i-*">.
   ============================================================ */
(function () {
  "use strict";
  if (window.__momonCoachLoaded) return;
  window.__momonCoachLoaded = true;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DONE_KEY = "momon_coach_done";
  var CAT_KEY = "momon_custom_categories";
  var INACTIVE_KEY = "momon_inactive_categories";

  var PAL = ["#EC4899", "#8B5CF6", "#14B8A6", "#3B82F6", "#F59E0B", "#F43F5E", "#22C55E", "#4F46E5"];
  var PAL_NAME = ["Hồng", "Tím", "Xanh ngọc", "Xanh dương", "Vàng cam", "Đỏ san hô", "Xanh lá", "Chàm"];
  var ICONS = ["coffee", "shopping-cart", "car", "gamepad-2", "book", "heart", "gift", "receipt",
    "utensils", "film", "shopping-bag", "wallet"];
  var IS = {}; ICONS.forEach(function (n) { IS[n] = true; });
  /* Book icon is not in the legacy sprite — add it once, vector stroke-width=2. */
  function ensureBookIcon() {
    var sprite = $("#i-coffee") && $("#i-coffee").parentNode;
    if (!sprite || $("#i-book")) return;
    var s = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
    s.setAttribute("id", "i-book");
    s.setAttribute("viewBox", "0 0 24 24");
    s.innerHTML = '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></g>';
    sprite.appendChild(s);
  }
  function ico(name) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function getJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function putJSON(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  function readFlag() { try { return localStorage.getItem(DONE_KEY) === "1"; } catch (e) { return false; } }

  function st() { return window.AppState || null; }
  function userS() { try { return (typeof S !== "undefined" && S) || null; } catch (e) { return null; } }
  function money(n) { n = Number(n) || 0; return n.toLocaleString("vi-VN") + " VND"; }
  var PERSONAS = {
    ban_gai: { name: "Bạn Gái", i: "em", you: "anh" }, me: { name: "Mẹ", i: "mẹ", you: "con" },
    ba: { name: "Ba", i: "ba", you: "con" }, vo: { name: "Vợ", i: "vợ", you: "chồng" },
    chong: { name: "Chồng", i: "anh", you: "em" }, con_vit: { name: "Con Vịt", i: "tớ", you: "bạn", head: "Quạc quạc! " },
    co_van: { name: "Cố vấn AI", i: "tôi", you: "bạn" }, thu_ky: { name: "Thư Ký", i: "tôi", you: "bạn" },
    ban_trai: { name: "Bạn Trai", i: "anh", you: "em" }, meo_than_tai: { name: "Mèo Thần Tài", i: "tớ", you: "bạn", head: "Meo meo! " }
  };
  var PERSONA_ALIASES = { girlfriend: "ban_gai", mom: "me", dad: "ba", wife: "vo", husband: "chong", duck: "con_vit", vit: "con_vit", ai_advisor: "co_van", advisor: "co_van", secretary: "thu_ky", boyfriend: "ban_trai", lucky_cat: "meo_than_tai", meo: "meo_than_tai" };
  function selectedCharacter() {
    var vc = window.__vmCharacter;
    if (vc && (vc.characterId || vc.id || vc.name)) return vc;
    try { var saved = JSON.parse(localStorage.getItem("vaultmate_selected_character") || "null"); if (saved) return saved; } catch (e) {}
    var s = userS();
    return s && s.persona ? { characterId: s.persona, name: s.persona_name } : {};
  }
  function personaProfile() {
    var vc = selectedCharacter();
    var raw = String(vc.characterId || vc.id || (userS() && userS().persona) || "ban_gai").toLowerCase();
    var id = PERSONA_ALIASES[raw] || raw;
    var base = PERSONAS[id] || PERSONAS.ban_gai;
    return { id: id, name: vc.name || base.name, i: base.i, you: base.you, head: base.head || "" };
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function keeperName() { return personaProfile().name; }
  function userName() {
    var s = userS();
    return (s && s.user && s.user.name) || (typeof localStorage !== "undefined" && localStorage.getItem("vm_display_name")) || "bạn";
  }
  function avatarSVG() {
    try {
      var p = personaProfile();
      if (p.id && typeof window.getCharacterAvatarSVG === "function") {
        var svg = window.getCharacterAvatarSVG(p.id);
        if (svg) return svg;
      }
    } catch (e) {}
    return window.VM_QUESTION_SVG || '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#FCE7F3"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8" stroke="#7C3AED" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17" r="1.4" fill="#7C3AED"/></svg>';
  }
  function clock() {
    return new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  }

  /* ---- state ---------------------------------------------------------- */
  var step = 1;
  var typeTimers = [];
  var undoTimer = null;
  var undoEntry = null;
  var quickBusy = false;
  var catCache = null;
  var inactive = getJSON(INACTIVE_KEY, []);
  if (!Array.isArray(inactive)) inactive = [];

  function baseCats() {
    return [
      { id: "food", name: "Ăn uống", color: "#F43F5E", icon: "utensils" },
      { id: "shopping", name: "Mua sắm", color: "#9B5DE5", icon: "shopping-bag" },
      { id: "move", name: "Di chuyển", color: "#3B82F6", icon: "car" },
      { id: "fun", name: "Giải trí", color: "#EC4899", icon: "film" },
      { id: "grocery", name: "Chợ - Siêu thị", color: "#14B8A6", icon: "shopping-cart" },
      { id: "study", name: "Học tập", color: "#4F46E5", icon: "book" },
    ];
  }
  function customCats() {
    if (!catCache) {
      var saved = getJSON(CAT_KEY, []);
      catCache = Array.isArray(saved) ? saved.filter(function (c) { return c && c.id && c.name; }) : [];
    }
    return catCache;
  }
  function allCats() {
    return baseCats().concat(customCats().map(function (c) {
      return { id: c.id, name: c.name, color: c.color || PAL[0], icon: IS[c.icon] ? c.icon : "wallet", custom: true };
    }));
  }
  /* AppState/{S}.categories là nguồn màu duy nhất cho Trang chủ/Chi tiêu/Lịch sử. */
  function syncCategoriesToApp(list) {
    var out = list.map(function (c) { return { id: c.id, name: c.name, color: c.color, icon: c.icon }; });
    try { if (typeof S !== "undefined" && S) S.categories = out; } catch (e) {}
    try {
      if (st() && st().categories !== undefined) {
        st().categories = out;
      }
    } catch (e) {}
    /* home iframe draws its budget bar from its own palette; forward colors. */
    try {
      var f = $("#home-frame");
      if (f && f.contentWindow) f.contentWindow.postMessage({ type: "VM_SYNC_CATEGORIES", categories: out }, "*");
    } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("momon:categories", { detail: out })); } catch (e) {}
  }
  function activeCats() {
    var all = allCats();
    return all.filter(function (c) {
      return inactive.indexOf(c.id) < 0 && (typeof deleted === "undefined" || !deleted || deleted.indexOf(c.id) < 0);
    });
  }

  /* ---- markup --------------------------------------------------------- */
  function ensureRoot() {
    var screen = $("#s-greet");
    if (!screen || $(".gc-root", screen)) return screen;
    var root = document.createElement("div");
    root.className = "gc-root";
        root.innerHTML =
          '<div class="gc-head">' +
            '<div class="gc-head-top">' +
              '<button type="button" class="gc-back" aria-label="Quay lại">' + ico("arrow-left") + '</button>' +
              '<span class="av-wrap"><span id="greet-emoji-coach"></span></span>' +
              '<div class="gc-who"><b id="greet-name-coach">?</b><small id="greet-role-coach">Đang hướng dẫn bạn</small></div>' +
              '<div class="gc-head-icons"><span>' + ico("phone") + '</span><span>' + ico("video") + '</span></div>' +
            '</div>' +
            '<div class="gc-steps">' +
              '<button type="button" class="gc-step-dot" data-step="1" aria-label="Bước 1">1</button><span class="gc-step-line"><i></i></span>' +
              '<button type="button" class="gc-step-dot" data-step="2" aria-label="Bước 2">2</button><span class="gc-step-line"><i></i></span>' +
              '<button type="button" class="gc-step-dot" data-step="3" aria-label="Bước 3">3</button>' +
              '<span class="gc-step-label">Bước 1/3</span>' +
            '</div>' +
          '</div>' +
          '<div class="gc-scroll" id="gc-scroll">' +
            '<section class="gc-panel" id="gc-p1">' +
              '<h3 class="gc-kicker">' + ico("sparkles") + 'Làm quen với người giữ két</h3>' +
              '<div id="gc-p1-chat"></div>' +
              '<p class="gc-sub">3 lớp bảo vệ luôn hoạt động âm thầm cho bạn:</p>' +
              '<div class="gc-rules">' +
                rule(1, "lock", "Khóa chặt quỹ dự phòng", "Tự động giữ an toàn số dư trong két.") +
                rule(2, "alert-triangle", "Cảnh báo vượt hạn mức ngày", "Muốn chi thêm? Phải thương lượng với người giữ két.") +
                rule(3, "shield-check", "Lá chắn AI Anti-Scam", "Chặn mã QR & tài khoản lừa đảo.") +
              '</div>' +
            '</section>' +
            '<section class="gc-panel" id="gc-p2">' +
              '<h3 class="gc-kicker">' + ico("grid") + 'Danh mục chi tiêu của bạn</h3>' +
              '<div id="gc-p2-chat"></div>' +
              '<p class="gc-sub">Chạm để Bật/Tắt · chạm × để Xóa · có Hoàn tác 3 giây.</p>' +
              '<div class="gc-grid" id="gc-cat-grid"></div>' +
              '<button type="button" class="gc-add" id="gc-add-cat">' + ico("plus") + 'Thêm danh mục mới</button>' +
              '<div class="gc-undo hide" id="gc-undo"><span id="gc-undo-label">Đã xóa danh mục</span><button type="button" id="gc-undo-btn">Hoàn tác</button></div>' +
              '<div class="gc-creator hide" id="gc-creator">' +
                '<h4>' + ico("plus") + 'Tạo danh mục mới</h4>' +
                '<input class="gc-input" id="gc-cat-name" maxlength="24" placeholder="Tên danh mục (vd: Cà phê)" aria-label="Tên danh mục">' +
                '<span class="gc-field-label">Màu nhận diện</span><div class="gc-swatches" id="gc-swatches"></div>' +
                '<span class="gc-field-label">Icon SVG</span><div class="gc-icons" id="gc-icons"></div>' +
                '<button type="button" class="gc-save" id="gc-save-cat">Lưu danh mục</button>' +
              '</div>' +
              '<p class="gc-hintline">' + ico("info") + 'Màu được dùng chung trên thanh hạn mức Trang chủ &amp; Chi tiêu.</p>' +
            '</section>' +
            '<section class="gc-panel" id="gc-p3">' +
              '<h3 class="gc-kicker">' + ico("zap") + 'Thử thương lượng nhanh</h3>' +
              '<div id="gc-p3-chat"></div>' +
              '<div class="gc-quick3" id="gc-quick3"></div>' +
              '<p class="gc-done-note">' + ico("circle-check") + 'Sẵn sàng! Mọi cài đặt đã được lưu.</p>' +
            '</section>' +
          '</div>' +
          '<div class="gc-foot" id="gc-foot">' +
            '<div class="gc-nav">' +
              '<button type="button" class="gc-prev" id="gc-prev">' + ico("arrow-left") + 'Quay lại</button>' +
              '<button type="button" class="gc-next" id="gc-next"><span>Tiếp theo</span>' + ico("chevron-right") + '</button>' +
            '</div>' +
            '<button type="button" class="gc-final" id="gc-finish">' + ico("arrow-up-right") + '<span>ĐỒNG Ý &amp; VÀO TRANG CHỦ</span></button>' +
          '</div>';
    screen.appendChild(root);
    /* Giữ id cũ #gr-go: ẩn nút legacy thay vì xóa, rồi chuyển handler sang nút coach. */
    var legacy = $("#gr-go");
    if (legacy) legacy.style.display = "none";
    screen.classList.add("gc-on");
    ensureBookIcon();
    bind();
    return screen;
  }

  function rule(n, icon, title, sub) {
    return '<div class="gc-rule"><span class="gc-rule-n">' + n + '</span><span class="gc-rule-ico">' + ico(icon) +
      '</span><span class="gc-rule-text"><b>' + title + '</b><small>' + sub + '</small></span></div>';
  }

  function msgRow(text, me, html) {
    return '<div class="gc-msg ' + (me ? "me" : "") + '">' +
      (me ? "" : '<span class="gc-av">' + avatarSVG() + '</span>') +
      '<div><div class="gc-bub">' + (html ? text : esc(text)) + '</div><span class="gc-time">' + clock() + '</span></div></div>';
  }
  function typingRow() {
    return '<div class="gc-msg" data-typing><span class="gc-av">' + avatarSVG() +
      '</span><div><div class="gc-bub gc-typing"><i></i><i></i><i></i></div></div></div>';
  }
  function clearTimers() { typeTimers.forEach(clearTimeout); typeTimers = []; }
  /* Hai bong bóng typing lần lượt, mỗi bóng hiện indicator rồi mới hiện chữ. */
  function playIntro() {
    clearTimers();
    var box = $("#gc-p1-chat");
    if (!box) return;
    var p = personaProfile();
    var fund = money((userS() && userS().month_fund) || 1700000);
    var daily = money((userS() && userS().daily_cap) || 200000);
    var lines = [
      p.head + 'Chào ' + esc(userName()) + ', từ hôm nay ' + p.i + ' sẽ giữ chặt <b>' + fund + '</b> trong Két giúp ' + p.you + ' nhé.',
      'Mỗi ngày ' + p.you + ' có <b>' + daily + '</b> để chi tiêu. Nếu vượt hạn mức hoặc gặp giao dịch lạ, ' + p.i + ' sẽ cùng ' + p.you + ' xem lại ngay.'
    ];
    box.innerHTML = typingRow();
    lines.forEach(function (line, i) {
      typeTimers.push(setTimeout(function () {
        var t = $("[data-typing]", box);
        if (!t) return;
        t.outerHTML = msgRow(line, false, true);
        if (i < lines.length - 1) box.insertAdjacentHTML("beforeend", typingRow());
      }, 650 + i * 1350));
    });
    var p2 = $("#gc-p2-chat"), p3 = $("#gc-p3-chat"), p2Title = $("#gc-p2 .gc-kicker");
    if (p2Title) p2Title.innerHTML = ico("grid") + 'Danh mục chi tiêu của ' + p.you;
    if (p2) p2.innerHTML = msgRow(p.head + cap(p.you) + ' thường chi tiền vào những khoản nào nhất? Chọn, thêm hoặc xóa danh mục để ' + p.i + ' theo dõi và tô màu thanh hạn mức cho ' + p.you + ' nhé!', false);
    if (p3) p3.innerHTML = msgRow(p.head + 'Bấm thử một câu bên dưới để xem ' + p.i + ' phản hồi thế nào trước khi vào app nhé, ' + p.you + '.', false);
  }

  /* ---- stepper -------------------------------------------------------- */
  function goStep(n) {
    step = Math.min(3, Math.max(1, n));
    var sc = $("#gc-scroll");
    $$(".gc-panel").forEach(function (p) { p.classList.toggle("on", p.id === "gc-p" + step); });
    $$(".gc-step-dot").forEach(function (d) {
      var k = Number(d.dataset.step);
      d.classList.toggle("on", k === step);
      d.classList.toggle("done", k < step);
      d.innerHTML = k < step ? ico("check") : String(k);
    });
    $$(".gc-step-line i").forEach(function (line, i) { line.style.width = (step > i + 1 ? 100 : 0) + "%"; });
    $(".gc-step-label").textContent = "Bước " + step + "/3";
    $("#gc-prev").style.display = step === 1 ? "none" : "inline-flex";
    $("#gc-next span").textContent = step === 2 ? "Tiếp theo" : "Tiếp theo";
    $("#gc-foot").classList.toggle("final", step === 3);
    if (sc) sc.scrollTop = 0;
    if (step === 1) playIntro();
    if (step === 2) renderCats();
    if (step === 3) renderQuick();
  }

  /* ---- categories ----------------------------------------------------- */
  var draftColor = PAL[0], draftIcon = "coffee";
  var deleted = [];
  function visibleCats() {
    return allCats().filter(function (c) { return deleted.indexOf(c.id) < 0; });
  }
  function renderCats() {
    var grid = $("#gc-cat-grid");
    if (!grid) return;
    var list = visibleCats();
    grid.innerHTML = list.map(function (c) {
      var off = inactive.indexOf(c.id) >= 0;
      return '<button type="button" class="gc-cat' + (off ? " off" : "") + '" data-cat="' + esc(c.id) + '" aria-pressed="' + (!off) + '">' +
        '<span class="gc-cat-ico" style="background:' + c.color + '1F;color:' + c.color + '">' + ico(c.icon) + '</span>' +
        '<span class="gc-cat-n">' + esc(c.name) + '</span><span class="gc-cat-dot" style="background:' + c.color + '"></span>' +
        '<span class="gc-cat-x" role="button" aria-label="Xóa ' + esc(c.name) + '" data-del="' + esc(c.id) + '">' + ico("x") + '</span></button>';
    }).join("");
    $$(".gc-cat", grid).forEach(function (b) {
      b.onclick = function (e) {
        var del = e.target.closest("[data-del]");
        if (del) { e.stopPropagation(); removeCat(del.dataset.del); return; }
        toggleCat(b.dataset.cat);
      };
    });
    syncCategoriesToApp(list.filter(function (c) { return inactive.indexOf(c.id) < 0; }));
  }
  function toggleCat(id) {
    var i = inactive.indexOf(id);
    if (i < 0) inactive.push(id); else inactive.splice(i, 1);
    putJSON(INACTIVE_KEY, inactive);
    renderCats();
  }
  function removeCat(id) {
    var found = allCats().filter(function (c) { return c.id === id; })[0];
    if (!found) return;
    var el = $('.gc-cat[data-cat="' + id + '"]');
    if (el) el.classList.add("removing");
    clearTimeout(undoTimer);
    if (undoEntry) commitRemoval();
    undoEntry = { cat: found, wasInactive: inactive.indexOf(id) >= 0 };
    deleted.push(id);
    setTimeout(renderCats, 190);
    var i = $("#gc-undo"), label = $("#gc-undo-label");
    if (i && label) { label.textContent = 'Đã xóa "' + found.name + '"'; i.classList.remove("hide"); }
    undoTimer = setTimeout(function () { commitRemoval(); undoEntry = null; hideUndo(); }, 3000);
  }
  /* Sau 3 giây không Hoàn tác: danh mục tự tạo bị xóa hẳn khỏi localStorage. */
  function commitRemoval() {
    if (!undoEntry || !undoEntry.cat.custom) return;
    var rest = customCats().filter(function (c) { return c.id !== undoEntry.cat.id; });
    catCache = rest; putJSON(CAT_KEY, rest);
    renderCats();
  }
  function restoreRemoval() {
    if (!undoEntry) return;
    var id = undoEntry.cat.id;
    deleted = deleted.filter(function (x) { return x !== id; });
    if (undoEntry.wasInactive && inactive.indexOf(id) < 0) { inactive.push(id); putJSON(INACTIVE_KEY, inactive); }
    undoEntry = null; clearTimeout(undoTimer); hideUndo(); renderCats();
  }
  function hideUndo() { var u = $("#gc-undo"); if (u) u.classList.add("hide"); }

  function renderCreator() {
    var sw = $("#gc-swatches"), ic = $("#gc-icons");
    if (sw) sw.innerHTML = PAL.map(function (c, i) {
      return '<button type="button" class="gc-swatch' + (c === draftColor ? " on" : "") + '" data-color="' + c + '" title="' + PAL_NAME[i] + '" aria-label="' + PAL_NAME[i] + '" style="background:' + c + '"></button>';
    }).join("");
    if (ic) ic.innerHTML = ICONS.map(function (n) {
      return '<button type="button" class="gc-icon-btn' + (n === draftIcon ? " on" : "") + '" data-icon="' + n + '" aria-label="' + n + '">' + ico(n) + '</button>';
    }).join("");
    if (sw) $$(".gc-swatch", sw).forEach(function (b) {
      b.onclick = function () { draftColor = b.dataset.color; renderCreator(); };
    });
    if (ic) $$(".gc-icon-btn", ic).forEach(function (b) {
      b.onclick = function () { draftIcon = b.dataset.icon; renderCreator(); };
    });
  }
  function saveCat() {
    var input = $("#gc-cat-name");
    var name = input ? input.value.trim() : "";
    if (!name) { if (input) input.focus(); return; }
    var id = "c_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var list = customCats().slice();
    list.push({ id: id, name: name.slice(0, 24), color: draftColor, icon: IS[draftIcon] ? draftIcon : "wallet" });
    catCache = list; putJSON(CAT_KEY, list);
    if (inactive.indexOf(id) >= 0) inactive = inactive.filter(function (x) { return x !== id; });
    putJSON(INACTIVE_KEY, inactive);
    input.value = "";
    $("#gc-creator").classList.add("hide");
    syncCategoriesToApp(activeCats());
    renderCats();
    try { if (window.VaultMateFX && window.VaultMateFX.toast) window.VaultMateFX.toast("Đã thêm danh mục " + name); } catch (e) {}
  }

  /* ---- quick test chat ------------------------------------------------ */
  var QUICK = [
    { label: "Ví còn bao nhiêu?", icon: "wallet" },
    { label: "Xin thêm 100k", icon: "banknote" },
    { label: "Hạn mức hôm nay", icon: "receipt" },
  ];
  function replyFor(q) {
    var s = userS() || {};
    var p = personaProfile();
    var cap = Number(s.daily_cap) || 200000;
    var spent = Number(s.spent_today) || 0;
    var wallet = Number(s.wallet_allowance);
    if (!isFinite(wallet)) wallet = cap;
    var left = Math.max(0, wallet);
    var leftDaily = Math.max(0, cap - spent);
    if (/ví|bao nhiêu|số dư/i.test(q)) return p.head + cap(p.i) + ' đang giữ <b>' + money(left) + '</b> trong ví cho ' + p.you + ' hôm nay. ' + p.you + ' cứ chi trong hạn mức nhé!';
    if (/xin thêm|100k|tăng|thương lượng/i.test(q)) return p.head + cap(p.i) + ' đang giữ <b>' + money(left) + '</b> dự phòng. ' + cap(p.you) + ' muốn chi thêm <b>100.000 VND</b> cho khoản nào?';
    return p.head + 'Hạn mức hôm nay là <b>' + money(cap) + '</b>, ' + p.you + ' đã dùng <b>' + money(spent) + '</b>. Còn <b>' + money(leftDaily) + '</b> để chi tiếp!';
  }
  function renderQuick() {
    var box = $("#gc-quick3");
    if (!box) return;
    box.innerHTML = QUICK.map(function (q, i) {
      return '<button type="button" class="gc-qbtn" data-q="' + i + '"><span class="gc-q-ico">' + ico(q.icon) +
        '</span><span>' + esc(q.label) + '</span><span class="gc-q-arrow">' + ico("chevron-right") + '</span></button>';
    }).join("");
    $$(".gc-qbtn", box).forEach(function (b) { b.onclick = function () { quickSend(QUICK[Number(b.dataset.q)].label); }; });
  }
  function quickSend(q) {
    if (quickBusy) return;
    quickBusy = true;
    var log = $("#gc-p3-chat");
    /* Chèn row rồi giữ NODE typing (không phải chuỗi HTML) để thay đúng chỗ. */
    log.insertAdjacentHTML("beforeend", msgRow(q, true) + typingRow());
    var typing = log.querySelector("[data-typing]");
    log.scrollTop = log.scrollHeight;
    setTimeout(function () {
      if (typing && typing.parentNode) typing.outerHTML = msgRow(replyFor(q), false, true);
      log.scrollTop = log.scrollHeight;
      quickBusy = false;
    }, 900);
  }

  /* ---- navigation / completion --------------------------------------- */
  function finish() {
    try { localStorage.setItem(DONE_KEY, "1"); } catch (e) {}
    syncCategoriesToApp(activeCats());
    var screen = $("#s-greet");
    if (screen) {
      /* Cờ đã bật: ẩn hẳn layer coach để màn greet cũ hiện đúng (không lặp). */
      screen.classList.remove("gc-on");
      var root = $(".gc-root", screen);
      if (root) root.style.display = "none";
      var legacy = $("#gr-go");
      if (legacy) legacy.style.display = "";
    }
    if (typeof window.show === "function") window.show("s-home");
    else if (typeof show === "function") show("s-home");
    try { if (typeof window.renderHome === "function") window.renderHome(); } catch (e) {}
    try {
      if (typeof window.positionHead === "function") window.positionHead("right", 548);
      else if (typeof chPlace === "function") {
        var ph = $("#phone").getBoundingClientRect();
        chPlace(ph.width - 66, Math.min(548, ph.height - 76), false);
      }
    } catch (e) {}
  }

  function bind() {
    var screen = $("#s-greet");
    if (!screen || screen.dataset.gcBound) return;
    screen.dataset.gcBound = "1";
    $$(".gc-step-dot", screen).forEach(function (d) { d.onclick = function () { goStep(Number(d.dataset.step)); }; });
    $("#gc-prev").onclick = function () { goStep(step - 1); };
    $("#gc-next").onclick = function () { goStep(step + 1); };
    $("#gc-finish").onclick = finish;
    /* Legacy id #gr-go vẫn sống: nếu ai đó bấm (script khác focus/kích hoạt) thì đi qua coach. */
    var legacy = $("#gr-go");
    if (legacy) legacy.onclick = finish;
    $("#gc-add-cat").onclick = function () {
      var c = $("#gc-creator");
      c.classList.toggle("hide");
      if (!c.classList.contains("hide")) { renderCreator(); $("#gc-cat-name").focus(); }
    };
    $("#gc-save-cat").onclick = saveCat;
    $("#gc-cat-name").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); saveCat(); } };
    $("#gc-undo-btn").onclick = restoreRemoval;
    $(".gc-back").onclick = function () { if (typeof show === "function") show("s-name"); };
    /* legacy back button inside the old chat-head (unchanged markup) */
    var back = $(".chat-head [data-back]", screen);
    if (back) back.onclick = function () { if (typeof show === "function") show(back.dataset.back); };
  }

  /* Move chathead to the header gutter (top ~4px) while this screen is active,
     so it never covers the quick-reply chips nor the 3-step stepper row. */

  function refreshHeader() {
    var p = personaProfile();
    var av = $("#greet-emoji-coach");
    if (av) av.innerHTML = avatarSVG();
    var nm = $("#greet-name-coach");
    if (nm) { nm.textContent = p.name; nm.classList.remove("hint"); }
    var role = $("#greet-role-coach");
    if (role) role.textContent = p.i + " đang hướng dẫn " + p.you;
  }

  /* Boot: if coach already completed, leave the original greet untouched. */
  function boot() {
    if (readFlag()) return;
    ensureRoot();
    refreshHeader();
    renderCreator();
    syncCategoriesToApp(activeCats());
    goStep(1);

  }
  /* wrap show() so entering #s-greet re-places the head and replays step 1 */
  var origShow = (typeof window.show === "function") ? window.show : null;
  if (origShow) {
    window.show = function (id) {
      var r = origShow.apply(this, arguments);
      try {
        if (id === "s-greet" && !readFlag()) {
          if (!$(".gc-root")) boot();
          else {
            ensureRoot();
            var screen = $("#s-greet");
            screen.classList.add("gc-on");
            $(".gc-root", screen).style.display = "flex";
            refreshHeader();
            goStep(1);
          }
        }
      } catch (e) {}
      return r;
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.__momonCoach = { goStep: goStep, renderCats: renderCats, getStep: function () { return step; }, finish: finish };
})();
