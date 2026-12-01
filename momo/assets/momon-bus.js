/**
 * ============================================================================
 * MOMON WIDGET BUS (momon-bus.js)
 * Kênh đồng bộ trạng thái 1 chiều-nhiều giữa: momon app (iframe app.html),
 * iOS launcher (index.html), widget 4×2 và các tab khác — KHÔNG cần poll.
 *
 *   window.MomonBus.post(type, detail)   → phát 1 sự kiện cho mọi ngữ cảnh khác
 *   window.MomonBus.subscribe(fn)        → nhận mọi sự kiện, trả về hàm huỷ
 *   window.MomonBus.emit(msg)            → phát nội bộ cùng document (không vòng lặp)
 *
 * Cơ chế: BroadcastChannel("momon_widget_bus") là chính; nếu trình duyệt không
 * hỗ trợ thì rơi về localStorage tick + storage event. File này KHÔNG tự sửa
 * DOM và KHÔNG phụ thuộc script nào khác — nạp trước hay sau đều an toàn.
 * ============================================================================
 */
(function () {
  "use strict";
  if (window.MomonBus) return;

  var CHANNEL = "momon_widget_bus";
  var TICK_KEY = "momon_bus_tick";
  // Sổ cái & snapshot mà widget quan tâm: đổi là phát STATE_SYNC.
  var WATCH_KEYS = [
    "momon_app_state",
    "momon_widget_snapshot",
    "momon_widget_motion",
    "momon_ios_widget_enabled",
    "momon_chathead_enabled",
    "momon_vault_sulking_until",
    "vaultmate_selected_character"
  ];

  var subs = [];
  var bc = null;
  try { if (window.BroadcastChannel) bc = new BroadcastChannel(CHANNEL); } catch (_) { bc = null; }

  function emit(msg) {
    for (var i = 0; i < subs.length; i++) {
      try { subs[i](msg); } catch (_) {}
    }
  }

  function incoming(data) {
    if (!data || typeof data !== "object") return;
    emit(data);
  }

  if (bc) bc.onmessage = function (e) { incoming(e.data); };

  window.addEventListener("storage", function (e) {
    if (!e || WATCH_KEYS.indexOf(e.key) === -1) return;
    // Tab khác vừa ghi nguồn sự thật → báo mọi subscriber vẽ lại.
    incoming({ type: "STATE_SYNC", key: e.key, source: "storage", ts: Date.now() });
  }, { passive: true });

  window.MomonBus = {
    channel: CHANNEL,
    /** Phát 1 sự kiện cho các document/tab khác (không tự gọi subscriber nội bộ). */
    post: function (type, detail) {
      var msg = { type: type || "STATE_SYNC", ts: Date.now() };
      if (detail && typeof detail === "object") {
        for (var k in detail) if (Object.prototype.hasOwnProperty.call(detail, k)) msg[k] = detail[k];
      }
      if (bc) {
        try { bc.postMessage(msg); } catch (_) {}
      } else {
        // Fallback: ghi tick để storage event bắn sang tab khác.
        try { localStorage.setItem(TICK_KEY, String(msg.ts)); } catch (_) {}
      }
      return msg;
    },
    /** Đăng ký nhận sự kiện. Trả về hàm huỷ đăng ký. */
    subscribe: function (fn) {
      if (typeof fn !== "function") return function () {};
      subs.push(fn);
      return function () {
        var i = subs.indexOf(fn);
        if (i >= 0) subs.splice(i, 1);
      };
    },
    /** Phát nội bộ ngay trong document hiện tại (không qua kênh liên-doc). */
    emit: emit,
    /** Số subscriber hiện có — tiện cho test/đo. */
    size: function () { return subs.length; }
  };
})();
