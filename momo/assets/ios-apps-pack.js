/**
 * ============================================================================
 * IOS LAUNCHER APPS PACK — PURE UI/UX EDITION (ios-apps-pack.js)
 * Authentic mobile UI/UX for Momon iOS Shell (393x852):
 *  1. Shopee ("Đơn mua" — 5 status tabs + slide-over "Thông tin vận chuyển")
 *  2. TikTok Shop ("Đơn hàng của bạn" — 4 tabs + tracking detail view)
 *  3. Tin nhắn / iOS Messages (Native iOS 18 inbox, search, SMS threads & live reply)
 *
 * Clean data hooks preserved in background for future features:
 *  - localStorage key: "momon_real_orders"
 *  - window.IOSAppsPack: { open(id), close(), isOpen(), getOrders(), getThreads() }
 * ============================================================================
 */
(function () {
  "use strict";
  if (window.IOSAppsPack) return;

  const ORDERS_KEY = "momon_real_orders";
  const VISIT_STAGE_KEY = "momon_visit_stage";
  const WALLET_KEY = "momon_widget_snapshot";
  const LEDGER_KEY = "momon_app_state";

  function getVisitStage() {
    try {
      var n = parseInt(localStorage.getItem(VISIT_STAGE_KEY) || "1", 10);
      if (!Number.isFinite(n) || n < 1) n = 1;
      return n > 10 ? 10 : n;
    } catch (_) { return 1; }
  }

  /* ---- Ví hôm nay (snapshot widget do app.js ghi) -------------------------
     ios-apps-pack chạy trong shell iOS: chỉ đọc/ghi localStorage + postMessage,
     không gọi thẳng vào app.js. Thiếu snapshot -> coi như 0đ (chặn mua ví). */
  function readWallet() {
    var snap = { allowance: 0, dailyCap: 200000, mood: "happy", charId: "ban_gai", charName: "Bạn Gái" };
    try {
      var saved = JSON.parse(localStorage.getItem(WALLET_KEY) || "null");
      if (saved && typeof saved === "object") {
        snap.allowance = Math.max(0, Math.round(Number(saved.allowance) || 0));
        snap.dailyCap = Math.max(0, Math.round(Number(saved.dailyCap) || 0)) || 200000;
        if (saved.mood) snap.mood = String(saved.mood);
        if (saved.charId) snap.charId = String(saved.charId);
        if (saved.charName) snap.charName = String(saved.charName);
        if (saved.vaultLocked != null) snap.vaultLocked = Number(saved.vaultLocked) || 0;
      }
    } catch (_) {}
    return snap;
  }

  /** Ngưỡng cảm xúc giống app.js: r = đã tiêu / hạn mức ngày. */
  function moodFromSpentRatio(r) {
    if (!Number.isFinite(r)) r = 0;
    return r >= 1 ? "crying" : r > 0.8 ? "angry" : r > 0.5 ? "warning" : "happy";
  }

  /** Trừ ví hôm nay + đổi cảm xúc nhân vật, đồng bộ widget & (best effort) sổ cái. */
  function spendWallet(amount, note) {
    var snap = readWallet();
    var price = Math.max(0, Math.round(Number(amount) || 0));
    if (price <= 0 || price > snap.allowance) return { ok: false, snap: snap, lack: price - snap.allowance };
    snap.allowance -= price;
    var ratio = 1 - snap.allowance / snap.dailyCap;
    snap.mood = moodFromSpentRatio(ratio);
    try { localStorage.setItem(WALLET_KEY, JSON.stringify(snap)); } catch (_) {}
    // Sổ cái Momon (nếu đã onboard): ví giảm, két giữ nguyên, thêm dòng chi.
    try {
      var led = JSON.parse(localStorage.getItem(LEDGER_KEY) || "null");
      if (led && typeof led === "object" && !led._fresh) {
        if ((Number(led.wallet_allowance) || 0) >= price) {
          led.wallet_allowance = (Number(led.wallet_allowance) || 0) - price;
          led.spent_today = (Number(led.spent_today) || 0) + price;
          led.vault_locked = Number(led.vault_locked) || 0;
          led.total_balance = led.wallet_allowance + led.vault_locked;
          led.cat_spend = led.cat_spend || {};
          led.cat_spend.shopping = (Number(led.cat_spend.shopping) || 0) + price;
          led.history = Array.isArray(led.history) ? led.history : [];
          led.history.unshift({
            id: "iap-" + Date.now(), ts: new Date().toISOString(),
            payee: note || "Mua online", category: "shopping",
            amount: price, dir: "out", status: "done"
          });
          localStorage.setItem(LEDGER_KEY, JSON.stringify(led));
        }
      }
    } catch (_) {}
    // Widget màn hình chính + shell cùng cập nhật (không có thì bỏ qua).
    try {
      if (window.MomonIOSWidget && window.MomonIOSWidget.updateSnapshot) window.MomonIOSWidget.updateSnapshot(snap);
      window.postMessage({ type: "MOMON_WIDGET_SYNC_STATE", snapshot: snap }, location.origin);
      window.dispatchEvent(new CustomEvent("momon-widget-sync-state", { detail: { snapshot: snap } }));
    } catch (_) {}
    return { ok: true, snap: snap, lack: 0 };
  }

  /** "Nhắn tin xin người giữ két": mở chat Momon ngay trong shell rồi gửi lời xin. */
  function askKeeper(text) {
    try {
      if (typeof window.openApp === "function") window.openApp("momon");
      else if (window.IOSAppsPack) window.IOSAppsPack.close();
    } catch (_) {}
    try { window.parent && window.parent !== window && window.parent.postMessage({ type: "MOMON_ASK_KEEPER", text: text }, "*"); } catch (_) {}
    try {
      var f = document.getElementById("momon-iframe");
      var w = f && f.contentWindow;
      if (w && w.MomonChat && typeof w.chOpenPopover === "function") {
        w.chOpenPopover();
        w.MomonChat.submit(text, function (t) { return w.sendCore ? w.sendCore(t) : Promise.resolve(); });
        return true;
      }
      if (w) {
        var tries = 0;
        var timer = setInterval(function () {
          w = f && f.contentWindow;
          tries++;
          if (!w || !w.MomonChat || typeof w.chOpenPopover !== "function") { if (tries > 40) clearInterval(timer); return; }
          clearInterval(timer);
          try { w.chOpenPopover(); } catch (_) {}
          try { w.MomonChat.submit(text, function (t) { return w.sendCore ? w.sendCore(t) : Promise.resolve(); }); } catch (_) {}
        }, 250);
        return true;
      }
    } catch (_) {}
    return false;
  }

  /* Danh mục sản phẩm thật cho tab Mua hàng của Shopee & TikTok Shop. */
  const SUGGESTIONS = {
    shopee: [
      { id: "sp_sug_1", shopName: "Baseus Official Store", shopBadge: "Mall", category: "tech",
        productName: "Sạc nhanh Baseus 65W GaN 2C+1A kèm cáp Type-C 100W", variant: "Đen • Bảo hành 12T",
        price: 329000, originalPrice: 599000, rating: "4.9", sold: "4,2k", freeship: true,
        thumbImg: "/momo/assets/ios-products/prod_charger.jpg",
        thumbBg: "#FFF7ED", thumbColor: "#EA580C", thumbIcon: "charger" },
      { id: "sp_sug_2", shopName: "Akko Official Store", shopBadge: "Mall", category: "tech",
        productName: "Bàn phím cơ không dây 75% Akko 3075B Plus 3 Mode", variant: "Cream Coral • Linear",
        price: 890000, originalPrice: 1390000, rating: "4.9", sold: "1,8k", freeship: true,
        thumbImg: "/momo/assets/ios-products/prod_keyboard.jpg",
        thumbBg: "#FFF1F2", thumbColor: "#EE4D2D", thumbIcon: "keyboard" },
      { id: "sp_sug_3", shopName: "Bange Flagship VN", shopBadge: "Yêu thích", category: "fashion",
        productName: "Balo Laptop Chống Nước Tối Giản Ngăn 15.6 inch Siêu Nhẹ", variant: "Đen Nhám • 22L",
        price: 259000, originalPrice: 420000, rating: "4.8", sold: "3,1k", freeship: true,
        thumbImg: "/momo/assets/ios-products/prod_backpack.jpg",
        thumbBg: "#F1F5F9", thumbColor: "#0F172A", thumbIcon: "bag" },
      { id: "sp_sug_4", shopName: "Baseus Official Store", shopBadge: "Mall", category: "tech",
        productName: "Tai nghe Bluetooth Baseus Bowie E16 Chống ồn ENC Pin 30H", variant: "Trắng Kem • Bảo hành 12T",
        price: 189000, originalPrice: 299000, rating: "4.9", sold: "6,5k", freeship: true,
        thumbImg: "/momo/assets/ios-products/ord_sp_1.png",
        thumbBg: "#FFF1F2", thumbColor: "#EE4D2D", thumbIcon: "headphones" },
      { id: "sp_sug_5", shopName: "Coolmate Official", shopBadge: "Mall", category: "fashion",
        productName: "Combo 3 Áo Thun Nam Coolmate Cotton Compact Thoáng Mát", variant: "Size L • Đen / Xám / Trắng",
        price: 319000, originalPrice: 447000, rating: "4.9", sold: "9,8k", freeship: true,
        thumbImg: "/momo/assets/ios-products/ord_sp_2.png",
        thumbBg: "#EFF6FF", thumbColor: "#2563EB", thumbIcon: "shirt" },
      { id: "sp_sug_6", shopName: "LocknLock Official Store", shopBadge: "Mall", category: "life",
        productName: "Bình giữ nhiệt Inox 316 LocknLock Metro Two-Way 750ml", variant: "Xanh Navy • Kèm quai",
        price: 189000, originalPrice: 320000, rating: "5.0", sold: "5,4k", freeship: true,
        thumbImg: "/momo/assets/ios-products/ord_sp_3.png",
        thumbBg: "#ECFDF5", thumbColor: "#059669", thumbIcon: "bottle" }
    ],
    tiktok: [
      { id: "tt_sug_1", shopName: "DirtyCoins Studio VN", shopBadge: "Mall", category: "fashion",
        productName: "Áo Khoác Bomber Dù 2 Lớp Form Boxy Unisex Chống Gió", variant: "Đen Tuyền, L",
        price: 269000, originalPrice: 450000, rating: "4.9", sold: "2,9k", freeship: true,
        thumbImg: "/momo/assets/ios-products/ord_tt_1.png",
        thumbBg: "#F1F5F9", thumbColor: "#0F172A", thumbIcon: "jacket" },
      { id: "tt_sug_2", shopName: "Anessa Official VN", shopBadge: "Mall", category: "beauty",
        productName: "Kem Chống Nắng Anessa Perfect UV Skincare Milk SPF50+ 60ml", variant: "Bản Vàng • Kiềm dầu",
        price: 385000, originalPrice: 580000, rating: "4.9", sold: "7,1k", freeship: true,
        thumbImg: "/momo/assets/ios-products/prod_sunscreen.jpg",
        thumbBg: "#FEFCE8", thumbColor: "#CA8A04", thumbIcon: "cosmetic" },
      { id: "tt_sug_3", shopName: "Biti's Hunter Official", shopBadge: "Mall", category: "fashion",
        productName: "Giày Sneaker Thể Thao Chạy Bộ Đế Êm Ultralight Nam Nữ", variant: "Trắng Xám • Size 41",
        price: 349000, originalPrice: 620000, rating: "4.8", sold: "4,4k", freeship: true,
        thumbImg: "/momo/assets/social/post-sneaker.jpg",
        thumbBg: "#F8FAFC", thumbColor: "#0F172A", thumbIcon: "shoe" },
      { id: "tt_sug_4", shopName: "Cocoon Vietnam Official", shopBadge: "Mall", category: "beauty",
        productName: "Tinh Chất Nghệ Hưng Yên Cocoon Sáng Da Mờ Thâm 30ml", variant: "30ml • Thuần chay",
        price: 219000, originalPrice: 350000, rating: "4.9", sold: "5,6k", freeship: true,
        thumbImg: "/momo/assets/ios-products/ord_tt_2.png",
        thumbBg: "#FEFCE8", thumbColor: "#CA8A04", thumbIcon: "bottle" },
      { id: "tt_sug_5", shopName: "Anker Flagship VN", shopBadge: "Mall", category: "tech",
        productName: "Cáp sạc nhanh Anker PowerLine III USB-C to C 60W 1.8m", variant: "Đen • Siêu bền",
        price: 119000, originalPrice: 180000, rating: "4.9", sold: "3,8k", freeship: true,
        thumbImg: "/momo/assets/ios-products/ord_tt_3.png",
        thumbBg: "#F8FAFC", thumbColor: "#334155", thumbIcon: "cable" },
      { id: "tt_sug_6", shopName: "Akko Flagship Store", shopBadge: "Flash Sale", category: "tech",
        productName: "Bàn phím cơ Mini 75% Keycap Cream Coral Hot-swap RGB", variant: "Không dây 3 Mode",
        price: 790000, originalPrice: 1250000, rating: "4.9", sold: "1,4k", freeship: true,
        thumbImg: "/momo/assets/ios-products/prod_keyboard.jpg",
        thumbBg: "#FFF1F2", thumbColor: "#FE2C55", thumbIcon: "keyboard" }
    ]
  };

  /* ==========================================================================
   * 1. REALISTIC SEED DATA (SHOPEE, TIKTOK SHOP & NATIVE SMS INBOX)
   * ========================================================================== */
  const DEFAULT_ORDERS = [
    {
      id: "ord_sp_1",
      platform: "shopee",
      shopName: "Baseus Official Store",
      shopBadge: "Mall",
      productName: "Tai nghe Bluetooth Baseus Bowie E16 Chống ồn ENC Pin 30H",
      variant: "Trắng Kem • Bảo hành 12T",
      qty: 1,
      originalPrice: 299000,
      price: 189000,
      codAmount: 189000,
      paid: false,
      status: "shipping", // confirm | pickup | shipping | delivered | cancelled
      statusText: "Đang giao",
      trackingCode: "SPXVN048291042",
      carrier: "SPX Express",
      shipperName: "Nguyễn Văn Hùng",
      shipperPhone: "0903 441 829",
      eta: "Dự kiến nhận hôm nay, 15:00 - 17:00",
      thumbImg: "/momo/assets/ios-products/ord_sp_1.png",
      thumbBg: "#FFF1F2",
      thumbColor: "#EE4D2D",
      thumbIcon: "headphones",
      timeline: [
        { time: "14:10 • 01/12", title: "Đang giao hàng", desc: "Tài xế Nguyễn Văn Hùng (0903 441 829) đang giao đơn hàng đến bạn", active: true },
        { time: "08:25 • 01/12", title: "Đã đến bưu cục phát", desc: "Đơn hàng đã đến bưu cục Quận 7 - TP. Hồ Chí Minh" },
        { time: "21:40 • 30/11", title: "Rời kho phân loại", desc: "Đơn hàng đã rời trung tâm phân loại Bình Dương SOC" },
        { time: "16:15 • 30/11", title: "Đã bàn giao vận chuyển", desc: "Người bán đã giao kiện hàng cho SPX Express" },
        { time: "13:02 • 30/11", title: "Đặt hàng thành công", desc: "Đơn hàng đã được xác nhận • Thanh toán khi nhận hàng (COD)" }
      ]
    },
    {
      id: "ord_sp_2",
      platform: "shopee",
      shopName: "Coolmate Official",
      shopBadge: "Mall",
      productName: "Combo 3 Áo Thun Nam Cotton Compact Thoáng Mát Co Giãn",
      variant: "Size L • Đen / Xám / Trắng",
      qty: 1,
      originalPrice: 447000,
      price: 349000,
      codAmount: 0,
      paid: true,
      status: "pickup",
      statusText: "Chờ lấy hàng",
      trackingCode: "SPXVN048299715",
      carrier: "SPX Express",
      shipperName: "Đang sắp xếp tài xế",
      shipperPhone: "",
      eta: "Dự kiến nhận 03/12 - 04/12",
      thumbImg: "/momo/assets/ios-products/ord_sp_2.png",
      thumbBg: "#EFF6FF",
      thumbColor: "#2563EB",
      thumbIcon: "shirt",
      timeline: [
        { time: "11:20 • 01/12", title: "Người bán đang chuẩn bị hàng", desc: "Shop đang đóng gói kiện hàng và chuẩn bị bàn giao cho SPX", active: true },
        { time: "10:05 • 01/12", title: "Đặt hàng thành công", desc: "Đã thanh toán trước 349.000đ" }
      ]
    },
    {
      id: "ord_sp_3",
      platform: "shopee",
      shopName: "LocknLock Official Store",
      shopBadge: "Mall",
      productName: "Bình giữ nhiệt Inox 316 LocknLock Metro Two-Way 750ml",
      variant: "Xanh Navy • Kèm quai xách",
      qty: 1,
      originalPrice: 320000,
      price: 215000,
      codAmount: 0,
      paid: true,
      status: "delivered",
      statusText: "Hoàn thành",
      trackingCode: "SPXVN047110208",
      carrier: "SPX Express",
      shipperName: "Trần Quốc Bảo",
      shipperPhone: "0912 308 774",
      eta: "Đã giao lúc 15:42 • 28/11",
      thumbImg: "/momo/assets/ios-products/ord_sp_3.png",
      thumbBg: "#ECFDF5",
      thumbColor: "#059669",
      thumbIcon: "bottle",
      timeline: [
        { time: "15:42 • 28/11", title: "Giao hàng thành công", desc: "Người nhận: Thiện Nhân (Đã ký nhận)", active: true },
        { time: "09:10 • 28/11", title: "Đang giao hàng", desc: "Tài xế Trần Quốc Bảo đang giao đơn hàng đến bạn" },
        { time: "18:30 • 27/11", title: "Đã bàn giao vận chuyển", desc: "Đơn vị vận chuyển đã lấy hàng thành công" }
      ]
    },
    {
      id: "ord_tt_1",
      platform: "tiktok",
      shopName: "DirtyCoins Studio VN",
      shopBadge: "Mall",
      productName: "Áo Khoác Bomber Dù 2 Lớp Form Boxy Unisex Chống Gió",
      variant: "Đen Tuyền, L",
      qty: 1,
      originalPrice: 450000,
      price: 320000,
      codAmount: 0,
      paid: true,
      status: "shipping",
      statusText: "Đang vận chuyển",
      trackingCode: "TTVN99210482",
      carrier: "J&T Express",
      shipperName: "Lê Minh Khoa",
      shipperPhone: "0938 772 190",
      eta: "Giao dự kiến hôm nay",
      thumbImg: "/momo/assets/ios-products/ord_tt_1.png",
      thumbBg: "#F1F5F9",
      thumbColor: "#0F172A",
      thumbIcon: "jacket",
      timeline: [
        { time: "13:30 • 01/12", title: "Đang trên đường giao", desc: "Bưu tá Lê Minh Khoa (J&T Express) đang giao kiện hàng. Đơn đã thanh toán trước.", active: true },
        { time: "07:15 • 01/12", title: "Đã đến trạm giao hàng", desc: "Kiện hàng đã đến bưu cục Quận 7, TP.HCM" },
        { time: "19:00 • 30/11", title: "Đang trung chuyển", desc: "Kiện hàng đã rời kho trung tâm Củ Chi" }
      ]
    },
    {
      id: "ord_tt_2",
      platform: "tiktok",
      shopName: "Cocoon Vietnam Official",
      shopBadge: "Mall",
      productName: "Nước tẩy trang Bí Đao Cocoon làm sạch sâu giảm dầu 500ml",
      variant: "Chai 500ml",
      qty: 1,
      originalPrice: 245000,
      price: 165000,
      codAmount: 165000,
      paid: false,
      status: "shipping",
      statusText: "Đang vận chuyển",
      trackingCode: "TTVN99215509",
      carrier: "Giao Hàng Nhanh",
      shipperName: "Phạm Tấn Phát",
      shipperPhone: "0974 512 608",
      eta: "Giao dự kiến hôm nay",
      thumbImg: "/momo/assets/ios-products/ord_tt_2.png",
      thumbBg: "#FEFCE8",
      thumbColor: "#CA8A04",
      thumbIcon: "cosmetic",
      timeline: [
        { time: "13:55 • 01/12", title: "Nhân viên đang giao hàng", desc: "Shipper Phạm Tấn Phát đang giao (Thu hộ COD: 165.000đ)", active: true },
        { time: "06:40 • 01/12", title: "Đã đến kho giao", desc: "Đơn hàng đã về bưu cục giao Quận 7" }
      ]
    },
    {
      id: "ord_tt_3",
      platform: "tiktok",
      shopName: "Anker Flagship VN",
      shopBadge: "Mall",
      productName: "Cáp sạc nhanh Anker PowerLine III USB-C to C 60W 1.8m",
      variant: "Đen • 1.8m",
      qty: 1,
      originalPrice: 180000,
      price: 129000,
      codAmount: 0,
      paid: true,
      status: "delivered",
      statusText: "Đã giao",
      trackingCode: "TTVN98104421",
      carrier: "J&T Express",
      shipperName: "Võ Thành Đạt",
      shipperPhone: "0908 661 230",
      eta: "Đã nhận lúc 10:15 • 27/11",
      thumbImg: "/momo/assets/ios-products/ord_tt_3.png",
      thumbBg: "#F8FAFC",
      thumbColor: "#334155",
      thumbIcon: "cable",
      timeline: [
        { time: "10:15 • 27/11", title: "Đã giao thành công", desc: "Kiện hàng đã được giao đến người nhận", active: true }
      ]
    }
  ];

  // Raw, completely natural iOS SMS threads (no artificial "scam" spoilers)
  const DEFAULT_SMS_THREADS = [
    {
      id: "sms_1",
      sender: "0867 992 411",
      displayName: "+84 867 992 411",
      avatarText: "",
      avatarBg: "#8E8E93",
      unread: true,
      time: "14:23",
      preview: "Alo anh ơi có đơn Shopee mã SPXVN883920114 245k em gửi chú bảo vệ rồi, anh CK giúp em...",
      messages: [
        { from: "them", time: "14:21", text: "Alo anh Nhân ơi, em bên giao hàng SPX giao đơn Shopee mã SPXVN883920114 thu hộ 245.000đ nhé." },
        { from: "them", time: "14:22", text: "Em gọi không thấy anh nghe máy nên gửi lại chú bảo vệ dưới sảnh rồi. Anh chuyển khoản 245.000đ qua STK: 0981234567 - NGUYEN VAN TUNG (MB Bank) để em kịp chốt ca ạ." },
        { from: "them", time: "14:23", text: "Với lại đơn này dính gói hội viên vận chuyển, anh nhắn em gửi link hủy kẻo cuối tháng bị trừ 3.500.000đ nha anh." }
      ]
    },
    {
      id: "sms_2",
      sender: "0903 441 829",
      displayName: "Anh Hùng SPX",
      avatarText: "H",
      avatarBg: "#34C759",
      unread: true,
      time: "14:16",
      preview: "Chào anh, em Hùng SPX giao đơn Tai nghe Baseus mã SPXVN048291042 thu hộ 189.000đ...",
      messages: [
        { from: "them", time: "14:15", text: "Chào anh Nhân, em Hùng giao hàng SPX Express. Em đang tới cổng giao đơn mã SPXVN048291042 (Tai nghe Baseus) thu hộ COD 189.000đ ạ." },
        { from: "them", time: "14:16", text: "Anh ra nhận trực tiếp, kiểm tra đúng đơn rồi thanh toán tiền mặt hoặc quét mã VietQR công ty giúp em nhé." }
      ]
    },
    {
      id: "sms_3",
      sender: "0358 119 742",
      displayName: "+84 358 119 742",
      avatarText: "",
      avatarBg: "#8E8E93",
      unread: true,
      time: "14:05",
      preview: "Anh ơi đơn TikTok Shop mã TTVN99210482 bên kho báo lỗi chưa nhận được tiền 320.000đ...",
      messages: [
        { from: "them", time: "14:04", text: "Anh ơi đơn TikTok Shop mã TTVN99210482 (Áo Khoác Bomber DirtyCoins) bên kho báo lỗi thanh toán chưa nhận được 320.000đ." },
        { from: "them", time: "14:05", text: "Anh chuyển khoản lại 320.000đ vào STK: 1903884211 - TRAN MINH DUC (Techcombank) để em giao trong chiều nay nha." }
      ]
    },
    {
      id: "sms_4",
      sender: "Sacombank",
      displayName: "Sacombank",
      avatarText: "SB",
      avatarBg: "#0054A6",
      unread: false,
      time: "Hôm qua",
      preview: "Sacombank: TK 0602***9920 +15,500,000 VND luc 09:12. SD: 15,500,000 VND. ND: Luong thang 12.",
      messages: [
        { from: "them", time: "09:12 Hôm qua", text: "Sacombank: TK 0602***9920 +15,500,000 VND luc 09:12 30/11. So du kha dung: 15,500,000 VND. ND: Thanh toan luong thang 12." }
      ]
    },
    {
      id: "sms_5",
      sender: "SPX Express",
      displayName: "SPX Express",
      avatarText: "SPX",
      avatarBg: "#EE4D2D",
      unread: false,
      time: "28/11",
      preview: "Don hang SPXVN047110208 da duoc giao thanh cong. Cam on quy khach da su dung SPX Express.",
      messages: [
        { from: "them", time: "15:43 28/11", text: "Don hang SPXVN047110208 da duoc giao thanh cong luc 15:42. Cam on quy khach da su dung dich vu cua SPX Express." }
      ]
    }
  ];

  function loadOrders() {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(DEFAULT_ORDERS)); } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_ORDERS));
  }

  /* ==========================================================================
   * 2. AUTHENTIC MOBILE CSS FOR SHOPEE, TIKTOK SHOP & IOS 18 MESSAGES
   * ========================================================================== */
  const PACK_CSS = `
    .iap-win {
      position: absolute;
      inset: 0;
      z-index: 44;
      background: #F5F5F5;
      border-radius: 42px;
      overflow: hidden;
      transform: scale(0.86) translateY(24px);
      opacity: 0;
      pointer-events: none;
      transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, border-radius 0.34s ease;
      display: flex;
      flex-direction: column;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Be Vietnam Pro", system-ui, sans-serif;
      color: #0F172A;
    }
    .iap-win.open {
      transform: scale(1) translateY(0);
      opacity: 1;
      border-radius: 0;
      pointer-events: auto;
    }
    .iap-win button {
      font-family: inherit;
      border: 0;
      background: none;
      color: inherit;
      cursor: pointer;
    }
    .iap-num { font-variant-numeric: tabular-nums; }

    /* Flash Sale / Gợi ý (mở từ lượt truy cập 3) + chọn thanh toán */
    .iap-sug { padding: 10px 12px 4px; background:#FFFFFF; border-bottom:1px solid #ECECEC; }
    .iap-sug-hd { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; }
    .iap-sug-hd b { font-size:15px; font-weight:900; letter-spacing:-.02em; }
    .iap-sug-hd small { color:#EE4D2D; font-weight:700; font-size:10.5px; }
    #app-tiktok .iap-sug-hd small { color:#FE2C55; }
    .iap-sug-list { display:flex; gap:9px; overflow-x:auto; scrollbar-width:none; }
    .iap-sug-list::-webkit-scrollbar { display:none; }
    .iap-sug-card { flex:0 0 150px; background:#FFFFFF; border:1px solid #EEE; border-radius:10px; overflow:hidden; }
    .iap-sug-thumb { width:100%; height:84px; display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden; }
    .iap-sug-thumb svg { width:52px; height:52px; }
    /* Ảnh thật phủ lên nền gradient; ảnh lỗi thì tự ẩn để lộ chữ cái. */
    .iap-thumb-img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; background:#FFFFFF; display:block; z-index:1; }
    .iap-thumb-fb { display:flex; align-items:center; justify-content:center; width:100%; height:100%; position:absolute; inset:0; }
    .iap-thumb-img-wrap { position:absolute; inset:0; display:block; }
    .iap-thumb-letter { font-size:26px; font-weight:900; opacity:.55; line-height:1; }
    .iap-sug-body { padding:7px 8px 9px; }
    .iap-sug-title { font-size:11px; line-height:1.3; font-weight:700; height:29px; overflow:hidden; }
    .iap-sug-price { font-size:13px; font-weight:900; color:#EE4D2D; margin-top:4px; }
    #app-tiktok .iap-sug-price { color:#FE2C55; }
    .iap-sug-old { font-size:10px; color:#94A3B8; text-decoration:line-through; margin-left:4px; }
    .iap-sug-buy { margin-top:7px; width:100%; padding:6px 8px; border-radius:6px; font-size:11px; font-weight:800; color:#FFFFFF; background:#EE4D2D; }
    #app-tiktok .iap-sug-buy { background:#FE2C55; border-radius:8px; }
    .iap-pay { position:absolute; inset:0; z-index:80; background:rgba(15,23,42,.45); display:none; align-items:flex-end; }
    .iap-pay.open { display:flex; }
    .iap-pay-sheet { width:100%; background:#FFFFFF; border-radius:18px 18px 0 0; padding:16px 16px 26px; }
    .iap-pay-sheet h3 { font-size:15px; font-weight:900; margin-bottom:4px; }
    .iap-pay-sheet .iap-pay-sub { font-size:11.5px; color:#64748B; margin-bottom:12px; }
    .iap-pay-opt { display:flex; align-items:center; gap:10px; width:100%; padding:12px; border:1px solid #E2E8F0; border-radius:12px; margin-bottom:8px; text-align:left; }
    .iap-pay-opt b { display:block; font-size:13px; }
    .iap-pay-opt small { display:block; font-size:11px; color:#64748B; margin-top:2px; }
    .iap-pay-opt .iap-pay-ico { width:32px; height:32px; border-radius:10px; display:flex; align-items:center; justify-content:center; color:#FFFFFF; font-weight:900; font-size:12px; flex:0 0 32px; }
    .iap-pay-close { width:100%; margin-top:6px; padding:10px; border-radius:10px; background:#F1F5F9; font-size:12px; font-weight:700; color:#475569; }
    .iap-pay-opt[hidden] { display:none; }
    .iap-pay-opt.is-blocked { opacity:.58; background:#FFF7ED; border-color:#FED7AA; }
    .iap-pay-opt.is-blocked b { color:#9A3412; }
    .iap-pay-ask { background:#FFFBEB; border-color:#FDE68A; }
    .iap-pay-ask b { color:#92400E; }
    .iap-scroll {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      padding-bottom: 32px;
    }
    .iap-scroll::-webkit-scrollbar { width: 0; }

    /* Toast */
    .iap-toast {
      position: absolute;
      left: 50%;
      bottom: 42px;
      transform: translateX(-50%) translateY(14px);
      z-index: 95;
      background: rgba(15, 23, 42, 0.9);
      color: #FFFFFF;
      padding: 8px 14px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 700;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: all 0.22s ease;
    }
    .iap-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

    /* Slide-over Tracking Detail Drawer (Shared by Shopee & TikTok Shop) */
    .iap-detail {
      position: absolute;
      inset: 0;
      z-index: 60;
      background: #F5F5F5;
      display: flex;
      flex-direction: column;
      transform: translateX(100%);
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .iap-detail.open { transform: translateX(0); }

    .iap-det-hdr {
      flex: 0 0 auto;
      padding: 52px 14px 12px;
      background: #FFFFFF;
      border-bottom: 1px solid #EFEFEF;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .iap-det-back {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #0F172A;
    }
    .iap-det-back:active { background: #F1F5F9; }
    .iap-det-hdr h3 {
      font-size: 16px;
      font-weight: 800;
      color: #0F172A;
    }

    .iap-det-hero {
      padding: 15px 16px;
      color: #FFFFFF;
      background: linear-gradient(135deg, #009688 0%, #26A69A 100%);
    }
    .iap-det-hero.tt {
      background: linear-gradient(135deg, #161823 0%, #2E3247 100%);
    }
    .iap-det-hero b {
      display: block;
      font-size: 15px;
      font-weight: 800;
    }
    .iap-det-hero small {
      display: block;
      font-size: 11.5px;
      opacity: 0.9;
      margin-top: 3px;
    }

    .iap-det-card {
      background: #FFFFFF;
      margin: 10px 12px 0;
      border-radius: 14px;
      padding: 13px 14px;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    }
    .iap-det-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
    }
    .iap-det-code {
      font-size: 13px;
      font-weight: 800;
      color: #0F172A;
      margin-top: 2px;
    }
    .iap-copy-pill {
      padding: 5px 10px;
      border-radius: 8px;
      border: 1px solid #CBD5E1;
      background: #F8FAFC;
      font-size: 11px;
      font-weight: 700;
      color: #0F172A;
    }
    .iap-copy-pill:active { transform: scale(0.94); }

    .iap-tl-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-top: 6px;
      position: relative;
    }
    .iap-tl-row {
      display: flex;
      gap: 11px;
      position: relative;
    }
    .iap-tl-row:not(:last-child)::before {
      content: "";
      position: absolute;
      left: 5px;
      top: 15px;
      bottom: -17px;
      width: 1.5px;
      background: #E2E8F0;
    }
    .iap-tl-dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: #CBD5E1;
      margin-top: 3px;
      flex-shrink: 0;
      position: relative;
      z-index: 1;
    }
    .iap-tl-row.active .iap-tl-dot {
      background: #00A88F;
      box-shadow: 0 0 0 4px rgba(0, 168, 143, 0.2);
    }
    .iap-tl-body b {
      display: block;
      font-size: 12.5px;
      font-weight: 800;
      color: #0F172A;
    }
    .iap-tl-row.active .iap-tl-body b { color: #00897B; }
    .iap-tl-body p {
      font-size: 11.5px;
      color: #475569;
      margin-top: 2px;
      line-height: 1.4;
    }
    .iap-tl-body small {
      display: block;
      font-size: 10.5px;
      color: #94A3B8;
      margin-top: 2px;
    }

    /* ==================== 1. SHOPEE APP ("Đơn mua") ==================== */
    #app-shopee { background: #F5F5F5; }
    .sp-hdr {
      flex: 0 0 auto;
      background: #FFFFFF;
      padding: 52px 14px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #F1F5F9;
    }
    .sp-hdr-l {
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .sp-brand-dot {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      background: linear-gradient(180deg, #FF6533, #EE4D2D);
      color: #FFFFFF;
      font-size: 14px;
      font-weight: 900;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .sp-hdr h1 {
      font-size: 17px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.02em;
    }
    .sp-hdr-r {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #EE4D2D;
    }

    .sp-tabs {
      flex: 0 0 auto;
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      overflow-x: visible;
      scrollbar-width: none;
      background: #FFFFFF;
      border-bottom: 1px solid #ECECEC;
      padding: 0 4px;
    }
    .sp-tabs[hidden] { display: none; }
    .sp-tabs::-webkit-scrollbar { display: none; }
    .sp-tab {
      min-width: 0;
      padding: 10px 2px;
      font-size: 10.5px;
      font-weight: 600;
      color: #64748B;
      position: relative;
      text-align: center;
      white-space: nowrap;
    }
    .sp-tab.on {
      color: #EE4D2D;
      font-weight: 800;
    }
    .sp-tab.on::after {
      content: "";
      position: absolute;
      left: 8px;
      right: 8px;
      bottom: 0;
      height: 2.5px;
      border-radius: 99px;
      background: #EE4D2D;
    }

    .sp-list {
      padding: 9px 10px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .ord-card {
      background: #FFFFFF;
      border-radius: 12px;
      padding: 12px;
      box-shadow: 0 1px 6px rgba(15, 23, 42, 0.04);
    }
    .ord-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 10px;
    }
    .ord-shop {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }
    .ord-badge {
      padding: 2px 5px;
      border-radius: 3px;
      font-size: 9.5px;
      font-weight: 800;
      background: #D0011B;
      color: #FFFFFF;
      flex-shrink: 0;
    }
    .ord-badge.tt { background: #161823; }
    .ord-shop-name {
      font-size: 12.5px;
      font-weight: 800;
      color: #0F172A;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ord-status {
      font-size: 11.5px;
      font-weight: 700;
      color: #EE4D2D;
      white-space: nowrap;
    }
    .ord-status.tt { color: #FE2C55; }
    .ord-status.done { color: #00897B; }

    .ord-prod-row {
      display: flex;
      gap: 10px;
      cursor: pointer;
    }
    .ord-thumb {
      width: 68px;
      height: 68px;
      border-radius: 8px;
      flex: 0 0 68px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(15, 23, 42, 0.05);
      position: relative;
      overflow: hidden;
    }
    .ord-info { flex: 1; min-width: 0; }
    .ord-title {
      font-size: 12.5px;
      font-weight: 600;
      color: #0F172A;
      line-height: 1.32;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .ord-sub-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 4px;
      font-size: 11px;
      color: #64748B;
    }
    .ord-prices {
      display: flex;
      align-items: baseline;
      justify-content: flex-end;
      gap: 6px;
      margin-top: 5px;
    }
    .ord-old {
      font-size: 11px;
      color: #94A3B8;
      text-decoration: line-through;
    }
    .ord-now {
      font-size: 13px;
      font-weight: 700;
      color: #EE4D2D;
    }
    .ord-now.tt { color: #0F172A; font-weight: 800; }

    /* Delivery Status Strip */
    .ord-ship-strip {
      margin-top: 10px;
      padding: 8px 10px;
      border-radius: 8px;
      background: #F0FAF8;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
    }
    .ord-ship-strip.tt { background: #F8FAFC; border: 1px solid #EEF2F6; }
    .ord-ship-l {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      color: #00897B;
      font-size: 11px;
      font-weight: 700;
    }
    .ord-ship-strip.tt .ord-ship-l { color: #1E293B; }
    .ord-ship-l span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ord-total-row {
      margin-top: 9px;
      padding-top: 8px;
      border-top: 1px solid #F1F5F9;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
    }
    .ord-pay-tag {
      font-size: 10.5px;
      font-weight: 600;
      color: #64748B;
    }
    .ord-total-val b {
      font-size: 13.5px;
      font-weight: 800;
      color: #EE4D2D;
    }
    .ord-total-val.tt b { color: #0F172A; }

    .ord-actions {
      margin-top: 9px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .ord-btn {
      padding: 7px 12px;
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 700;
      border: 1px solid #CBD5E1;
      color: #334155;
      background: #FFFFFF;
    }
    .ord-btn:active { transform: scale(0.96); }
    .ord-btn.sp {
      background: #EE4D2D;
      border-color: #EE4D2D;
      color: #FFFFFF;
    }
    .ord-btn.tt {
      background: #FE2C55;
      border-color: #FE2C55;
      color: #FFFFFF;
      border-radius: 8px;
    }

    /* Shopee Bottom Nav — 5 mục, icon stroke mảnh, nhãn 9-10px */
    .iap-bnav {
      flex: 0 0 auto;
      height: 68px;
      padding: 6px 4px 20px;
      background: #FFFFFF;
      border-top: 1px solid #ECECEC;
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      align-items: stretch;
    }
    .iap-bnav-it {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      font-size: 9.5px;
      font-weight: 600;
      color: #757575;
      padding: 2px 0;
    }
    .iap-bnav-it svg { width: 22px; height: 22px; stroke-width: 1.6; }
    .iap-bnav-it.on { color: #EE4D2D; font-weight: 800; }
    #app-tiktok .iap-bnav-it.on { color: #FE2C55; }
    .iap-bnav-ico { position: relative; display: flex; }
    .iap-bnav-dot {
      position: absolute;
      top: -4px;
      right: -8px;
      min-width: 15px;
      height: 15px;
      padding: 0 3px;
      border-radius: 99px;
      background: #EE4D2D;
      color: #FFFFFF;
      font-size: 9px;
      font-weight: 800;
      line-height: 15px;
      text-align: center;
      border: 1.5px solid #FFFFFF;
    }
    #app-tiktok .iap-bnav-dot { background: #FE2C55; border-color: #FFFFFF; }

    /* Nội dung riêng của từng tab dưới (Trang chủ / Khám phá / Giỏ / TB / Tôi) */
    .iap-pane { padding: 12px; display: flex; flex-direction: column; gap: 10px; }
    .iap-pane-hd { font-size: 16px; font-weight: 900; letter-spacing: -.02em; }
    .iap-pane-sub { font-size: 11.5px; color: #64748B; margin-top: -6px; }
    .iap-pane-card {
      background: #FFFFFF;
      border-radius: 12px;
      padding: 12px;
      box-shadow: 0 1px 6px rgba(15, 23, 42, .04);
      font-size: 12px;
      color: #475569;
      line-height: 1.5;
    }
    .iap-pane-card b { color: #0F172A; }
    .iap-pane-hero {
      border-radius: 12px;
      padding: 16px;
      color: #FFFFFF;
      background: linear-gradient(135deg, #FF6533, #EE4D2D);
    }
    #app-tiktok .iap-pane-hero { background: linear-gradient(135deg, #161823, #FE2C55); }
    .iap-pane-hero b { display: block; font-size: 16px; font-weight: 900; }
    .iap-pane-hero small { display: block; font-size: 11px; opacity: .9; margin-top: 4px; }
    .iap-notif {
      background: #FFFFFF;
      border-radius: 12px;
      padding: 12px;
      display: flex;
      gap: 10px;
      align-items: flex-start;
      box-shadow: 0 1px 6px rgba(15, 23, 42, .04);
    }
    .iap-notif-av {
      width: 34px; height: 34px; border-radius: 10px; flex: 0 0 34px;
      display: flex; align-items: center; justify-content: center;
      color: #FFFFFF; font-weight: 900; font-size: 13px;
    }
    .iap-notif b { font-size: 12px; color: #0F172A; }
    .iap-notif p { font-size: 11.5px; color: #475569; margin-top: 2px; line-height: 1.4; }
    .iap-notif small { font-size: 10px; color: #94A3B8; display: block; margin-top: 3px; }
    .iap-cart-row {
      display: flex; gap: 10px; align-items: center;
      background: #FFFFFF; border-radius: 10px; padding: 8px;
      box-shadow: 0 1px 6px rgba(15, 23, 42, .04);
    }
    .iap-cart-row .ord-thumb { width: 52px; height: 52px; flex-basis: 52px; }
    .iap-cart-row b { font-size: 11.5px; color: #0F172A; display: block; line-height: 1.3; }
    .iap-cart-row small { font-size: 11px; color: #EE4D2D; font-weight: 800; }
    .iap-profile-av {
      width: 54px; height: 54px; border-radius: 50%; object-fit: cover;
      background: #E2E8F0; flex: 0 0 54px;
    }
    .iap-profile-row { display: flex; align-items: center; gap: 12px; }
    .iap-empty { text-align: center; color: #94A3B8; font-size: 12.5px; padding: 30px 12px; }
    .iap-shop-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
    }
    .iap-shop-search {
      display: flex;
      align-items: center;
      gap: 7px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      height: 36px;
      padding: 0 10px;
      color: #94A3B8;
    }
    #app-shopee .iap-shop-search { border-color: rgba(238, 77, 45, .35); }
    .iap-shop-search input {
      border: 0;
      outline: none;
      background: transparent;
      width: 100%;
      font-family: inherit;
      font-size: 12px;
      color: #0F172A;
    }
    .iap-cats {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 2px 0;
    }
    .iap-cats::-webkit-scrollbar { display: none; }
    .iap-cat {
      flex: 0 0 auto;
      padding: 6px 11px;
      border-radius: 99px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      font-size: 11px;
      font-weight: 600;
      color: #475569;
    }
    .iap-cat.on {
      background: #FFF1EE;
      border-color: #EE4D2D;
      color: #EE4D2D;
      font-weight: 800;
    }
    #app-tiktok .iap-cat.on {
      background: #FFF0F3;
      border-color: #FE2C55;
      color: #FE2C55;
    }
    .iap-flash-hd {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .iap-flash-clock {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 10.5px;
      font-weight: 800;
    }
    .iap-flash-clock span {
      background: rgba(15, 23, 42, .85);
      color: #FFFFFF;
      padding: 2px 5px;
      border-radius: 4px;
      font-variant-numeric: tabular-nums;
    }
    .iap-shop-card {
      background: #FFFFFF;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 1px 6px rgba(15, 23, 42, .06);
      display: flex;
      flex-direction: column;
    }
    .iap-shop-thumb {
      width: 100%;
      height: 132px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      background: #F8FAFC;
    }
    .iap-shop-tag-l {
      position: absolute;
      top: 6px;
      left: 6px;
      z-index: 2;
      font-size: 9px;
      font-weight: 800;
      padding: 2px 5px;
      border-radius: 4px;
      background: #D0011B;
      color: #FFFFFF;
      letter-spacing: .01em;
    }
    .iap-shop-tag-l.fav { background: #EE4D2D; }
    #app-tiktok .iap-shop-tag-l { background: #161823; color: #FDE68A; }
    #app-tiktok .iap-shop-tag-l.flash { background: #FE2C55; color: #FFFFFF; }
    .iap-shop-tag-r {
      position: absolute;
      top: 6px;
      right: 6px;
      z-index: 2;
      font-size: 9.5px;
      font-weight: 900;
      padding: 2px 5px;
      border-radius: 4px;
      background: #FFE97A;
      color: #EE4D2D;
    }
    #app-tiktok .iap-shop-tag-r {
      background: rgba(254, 44, 85, .92);
      color: #FFFFFF;
    }
    .iap-shop-body {
      padding: 8px 8px 9px;
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
    }
    .iap-shop-title {
      font-size: 11.5px;
      font-weight: 600;
      color: #0F172A;
      line-height: 1.32;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 30px;
    }
    .iap-shop-free {
      display: inline-block;
      align-self: flex-start;
      margin-top: 5px;
      font-size: 8.5px;
      font-weight: 800;
      padding: 1px 5px;
      border-radius: 3px;
      border: 1px solid #00BFA5;
      color: #00897B;
      background: #F0FDFA;
    }
    .iap-shop-price {
      font-size: 14px;
      font-weight: 900;
      color: #EE4D2D;
      margin-top: 5px;
    }
    #app-tiktok .iap-shop-price { color: #FE2C55; }
    .iap-shop-old {
      font-size: 10px;
      color: #94A3B8;
      text-decoration: line-through;
      margin-left: 4px;
      font-weight: 500;
    }
    .iap-shop-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 9.5px;
      color: #64748B;
      margin-top: 4px;
    }
    .iap-shop-star { color: #F59E0B; font-weight: 800; }
    .iap-shop-buy {
      margin-top: auto;
      padding-top: 7px;
    }
    .iap-shop-buy button {
      width: 100%;
      padding: 7px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 800;
      color: #FFFFFF;
      background: #EE4D2D;
    }
    #app-tiktok .iap-shop-buy button { background: #FE2C55; border-radius: 8px; }

    /* ==================== 2. TIKTOK SHOP APP ==================== */
    #app-tiktok { background: #F4F5F7; }
    .tt-hdr {
      flex: 0 0 auto;
      background: #FFFFFF;
      padding: 52px 14px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .tt-hdr h1 {
      font-size: 17px;
      font-weight: 800;
      color: #161823;
      letter-spacing: -0.02em;
    }
    .tt-tabs {
      flex: 0 0 auto;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      background: #FFFFFF;
      border-bottom: 1px solid #ECEEF2;
      padding: 0 4px;
    }
    .tt-tabs[hidden] { display: none; }
    .tt-tab {
      min-width: 0;
      padding: 10px 2px;
      font-size: 11px;
      font-weight: 600;
      color: #64748B;
      position: relative;
      text-align: center;
      white-space: nowrap;
    }
    .tt-tab.on { color: #161823; font-weight: 800; }
    .tt-tab.on::after {
      content: "";
      position: absolute;
      left: 20%;
      right: 20%;
      bottom: 0;
      height: 2.5px;
      border-radius: 99px;
      background: #161823;
    }

    /* SMS: chấm chưa đọc sát avatar + đường kẻ rõ hơn */
    .sms-unread{width:9px;height:9px;border-radius:50%;background:#007AFF;flex:0 0 9px}
    .sms-item{border-bottom:.5px solid #D1D1D6}

    /* TikTok: chừa đáy để CTA cuối không bị home indicator cắt */
    #app-tiktok .iap-scroll{padding-bottom:96px}
    #app-tiktok .ord-actions{flex-wrap:wrap;padding-bottom:6px}
    #app-tiktok .ord-btn{max-width:100%}

    /* ==================== 3. NATIVE IOS 18 MESSAGES (SMS) ==================== */
    #app-sms { background: #FFFFFF; }
    .sms-inbox-view,
    .sms-thread-view {
      display: flex;
      flex-direction: column;
      flex: 1 1 auto;
      min-height: 0;
      height: 100%;
    }
    .sms-thread-view { display: none; }
    #app-sms.in-thread .sms-inbox-view { display: none; }
    #app-sms.in-thread .sms-thread-view { display: flex; }

    .sms-hdr {
      flex: 0 0 auto;
      padding: 50px 16px 10px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(18px);
    }
    .sms-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4px;
    }
    .sms-topbar-btn {
      font-size: 15px;
      font-weight: 500;
      color: #007AFF;
    }
    .sms-hdr h1 {
      font-size: 30px;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #000000;
      margin-bottom: 8px;
    }
    .sms-search {
      display: flex;
      align-items: center;
      gap: 7px;
      height: 36px;
      border-radius: 10px;
      background: #EEEEF0;
      padding: 0 10px;
      color: #8E8E93;
    }
    .sms-search input {
      border: 0;
      background: transparent;
      outline: none;
      width: 100%;
      font-family: inherit;
      font-size: 14px;
      color: #000000;
    }

    .sms-item {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 16px 10px 8px;
      border-bottom: 0.5px solid #E5E5EA;
      text-align: left;
    }
    .sms-item:active { background: #F2F2F7; }
    .sms-unread {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #007AFF;
      flex-shrink: 0;
    }
    .sms-unread.read { background: transparent; }
    .sms-av {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      color: #FFFFFF;
      font-size: 16px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .sms-meta { flex: 1; min-width: 0; }
    .sms-meta-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .sms-name {
      font-size: 14.5px;
      font-weight: 700;
      color: #000000;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sms-time {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      font-size: 12px;
      color: #8E8E93;
      white-space: nowrap;
    }
    .sms-prev {
      font-size: 13px;
      color: #8E8E93;
      margin-top: 2px;
      line-height: 1.32;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* SMS Thread Detail View */
    .sms-th-hdr {
      flex: 0 0 auto;
      padding: 50px 12px 10px;
      background: rgba(249, 249, 251, 0.94);
      backdrop-filter: blur(20px);
      border-bottom: 0.5px solid #D1D1D6;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .sms-back {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      color: #007AFF;
      font-size: 15px;
      font-weight: 500;
      min-width: 68px;
    }
    .sms-th-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      min-width: 0;
    }
    .sms-th-av {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      color: #FFFFFF;
      font-size: 13px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .sms-th-name {
      font-size: 11.5px;
      font-weight: 700;
      color: #000000;
      max-width: 170px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sms-th-right {
      min-width: 68px;
      display: flex;
      justify-content: flex-end;
      color: #007AFF;
    }

    .sms-bubbles {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      padding: 14px 14px 12px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      scrollbar-width: none;
    }
    .sms-bubbles::-webkit-scrollbar { width: 0; }
    .sms-date-sep {
      text-align: center;
      font-size: 10.5px;
      font-weight: 600;
      color: #8E8E93;
      margin: 4px 0 8px;
    }
    .sms-bub {
      max-width: 78%;
      padding: 9px 13px;
      border-radius: 18px;
      font-size: 14px;
      line-height: 1.38;
      user-select: text;
      -webkit-user-select: text;
      word-break: break-word;
    }
    .sms-bub.them {
      align-self: flex-start;
      background: #E9E9EB;
      color: #000000;
      border-bottom-left-radius: 4px;
    }
    .sms-bub.me {
      align-self: flex-end;
      background: #34C759;
      color: #FFFFFF;
      border-bottom-right-radius: 4px;
    }

    /* Native iOS SMS Input Composer */
    .sms-composer {
      flex: 0 0 auto;
      padding: 8px 12px 30px;
      background: rgba(255, 255, 255, 0.96);
      border-top: 0.5px solid #E5E5EA;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .sms-plus {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: #E9E9EB;
      color: #636366;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .sms-inp-pill {
      flex: 1;
      display: flex;
      align-items: center;
      border: 1px solid #C7C7CC;
      border-radius: 999px;
      padding: 3px 4px 3px 13px;
      background: #FFFFFF;
      min-height: 36px;
    }
    .sms-inp-pill input {
      flex: 1;
      border: 0;
      outline: none;
      background: transparent;
      font-family: inherit;
      font-size: 14px;
      color: #000000;
      min-width: 0;
    }
    .sms-send-btn {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #34C759;
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform 0.14s ease, opacity 0.16s ease;
    }
    .sms-send-btn:active { transform: scale(0.9); }
  `;

  /* ==========================================================================
   * 3. CLEAN VECTOR ICONS
   * ========================================================================== */
  const THUMB_SVGS = {
    headphones: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>',
    shirt: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
    bottle: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="8" y="6" width="8" height="15" rx="2"/><path d="M10 6V3h4v3"/></svg>',
    jacket: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h3l2 5-3 2v11H6V10L3 8l2-5h3l4 3 4-3z"/><path d="M12 6v15"/></svg>',
    cosmetic: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="7" y="8" width="10" height="13" rx="3"/><path d="M10 8V4h4v4M9 13h6"/></svg>',
    cable: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 9a2 2 0 0 1 2-2h2v6H6a2 2 0 0 1-2-2V9zm12 0h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2V9zM8 10h8"/></svg>'
  };

  const ICONS = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    chevR: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    truck: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>',
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    chat: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    cart: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>',
    compose: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    phone: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    user: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12zm0 2c-4.2 0-7.5 2.2-7.5 5v1h15v-1c0-2.8-3.3-5-7.5-5z"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    arrowUp: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>'
  };

  /* Icon thanh dưới: stroke mảnh, cùng phong cách Shopee / TikTok Shop. */
  const NAV_ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/></svg>',
    orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    discover: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h2.2l2.3 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.6L20 7H5.5"/><circle cx="9" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>'
  };

  const fmtVND = (n) => Math.max(0, Math.round(Number(n) || 0)).toLocaleString("vi-VN") + "đ";
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function copyText(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    } catch (_) {}
  }

  /* ==========================================================================
   * 4. PURE UI/UX LAUNCHER PACK CONTROLLER
   * ========================================================================== */
  class IOSAppsPackController {
    constructor() {
      this.host = null;
      this.activeId = null;
      this.shopeeTab = "all";
      this.tiktokTab = "all";
      this.shopeeNav = "home";
      this.tiktokNav = "home";
      this.shopeeCat = "all";
      this.tiktokCat = "all";
      this.shopeeQuery = "";
      this.tiktokQuery = "";
      this.flashSec = 5820;
      this.smsQuery = "";
      this.smsThreads = JSON.parse(JSON.stringify(DEFAULT_SMS_THREADS));
      this.activeThreadId = null;
      this.toastTimer = null;
      this.win = {};
    }

    init() {
      this.host =
        document.getElementById("iphone") ||
        document.querySelector(".iphone") ||
        document.querySelector(".ios-phone") ||
        document.querySelector("#phone") ||
        document.body;

      if (!this.host) return;
      if (!document.getElementById("ios-apps-pack-style")) {
        const st = document.createElement("style");
        st.id = "ios-apps-pack-style";
        st.textContent = PACK_CSS;
        document.head.appendChild(st);
      }

      loadOrders();
      this._buildWindows();
      this._autoHookLauncherIcons();
      this._hookHomeExit();
      this.renderShopee();
      this.renderTikTok();
      this.renderSMSInbox();
      this._bindPaySheet();
      this._setBottomNav("shopee", "home");
      this._setBottomNav("tiktok", "home");
      // Fallback ảnh cho MỌI <img> trong 2 cửa sổ (kể cả ảnh do script cũ trong
      // index.html chèn vào .ord-thumb): ẩn ảnh lỗi, giữ nền gradient + chữ cái.
      document.addEventListener("error", (ev) => {
        const img = ev.target;
        if (!img || img.tagName !== "IMG") return;
        const holder = img.closest("#app-shopee, #app-tiktok");
        if (!holder) return;
        img.onerror = () => { img.style.display = "none"; };
        img.style.display = "none";
        if (img.closest(".ord-thumb") && !img.closest(".iap-thumb-img-wrap")) {
          const letter = esc(String(img.alt || "S").trim().slice(0, 1).toUpperCase() || "S");
          img.insertAdjacentHTML("afterend",
            `<span class="iap-thumb-fb" style="background:linear-gradient(135deg,#F1F5F9,#E2E8F0)">` +
            `<span class="iap-thumb-letter">${letter}</span></span>`);
        }
      }, true);
      window.addEventListener("message", (e) => {
        const d = e.data || {};
        if (d.type === "MOMON_VISIT_STAGE") { this.refresh(); this.receiveEvents(); return; }
        if (d.type === "MOMON_INBOX_EVENT") {
          this.receiveEvents();
          this._renderNavPanes("shopee");
          this._renderNavPanes("tiktok");
          this._setBottomNav("shopee", this.shopeeNav || "home");
          this._setBottomNav("tiktok", this.tiktokNav || "home");
        }
      });
      this.receiveEvents();
      setInterval(() => {
        this.flashSec = this.flashSec > 0 ? this.flashSec - 1 : 5820;
        const h = String(Math.floor(this.flashSec / 3600)).padStart(2, "0");
        const m = String(Math.floor((this.flashSec % 3600) / 60)).padStart(2, "0");
        const s = String(this.flashSec % 60).padStart(2, "0");
        document.querySelectorAll(".iap-flash-clock").forEach((el) => {
          el.innerHTML = `<span>${h}</span>:<span>${m}</span>:<span>${s}</span>`;
        });
      }, 1000);
    }

    getOrders() { return loadOrders(); }
    getThreads() { return this.smsThreads; }

    /* Tin mới từ hệ thống (momon_inbox_events) → hiện trong đúng app, không chỉ banner. */
    receiveEvents() {
      let events = [];
      try { events = JSON.parse(localStorage.getItem("momon_inbox_events") || "[]"); } catch (_) {}
      if (!Array.isArray(events)) return;
      let seen = [];
      try { seen = JSON.parse(localStorage.getItem("momon_iap_seen_ids") || "[]"); } catch (_) {}
      if (!Array.isArray(seen)) seen = [];
      let changedSms = false;
      events.forEach((ev) => {
        if (!ev || seen.indexOf(ev.id) >= 0) return;
        seen.push(ev.id);
        if (ev.app === "sms") {
          let th = this.smsThreads.find((t) => t.id === ev.threadId || t.displayName === ev.sender);
          if (!th) {
            th = { id: ev.threadId || ("sms_" + ev.id), sender: ev.sender || "Tin nhắn", displayName: ev.sender || "Tin nhắn",
                   avatarText: (ev.sender || "?").slice(0, 2).toUpperCase(), avatarBg: "#8E8E93",
                   unread: true, time: "Bây giờ", preview: ev.text, messages: [] };
            this.smsThreads.unshift(th);
          }
          th.messages.push({ from: "them", time: "Bây giờ", text: ev.text });
          th.preview = ev.text; th.time = "Bây giờ";
          th.unread = this.activeThreadId !== th.id;
          changedSms = true;
          if (this.activeThreadId === th.id) this._renderBubbles();
        }
      });
      try { localStorage.setItem("momon_iap_seen_ids", JSON.stringify(seen)); } catch (_) {}
      if (changedSms) this.renderSMSInbox();
    }

    _toast(msg) {
      let t = this.host.querySelector("#iap-toast");
      if (!t) {
        t = document.createElement("div");
        t.id = "iap-toast";
        t.className = "iap-toast";
        this.host.appendChild(t);
      }
      t.textContent = msg;
      t.classList.add("show");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => t.classList.remove("show"), 1900);
    }

    _buildWindows() {
      // 1. SHOPEE WINDOW
      const sp = document.createElement("section");
      sp.id = "app-shopee";
      sp.className = "iap-win";
      sp.setAttribute("aria-label", "Shopee");
      sp.innerHTML = `
        <header class="sp-hdr">
          <div class="sp-hdr-l">
            <span class="sp-brand-dot">S</span>
            <h1 id="sp-hdr-title">Đơn mua</h1>
          </div>
          <div class="sp-hdr-r">
            ${ICONS.search}
            ${ICONS.chat}
          </div>
        </header>
        <nav class="sp-tabs" id="sp-tabs">
          <button type="button" class="sp-tab on" data-tab="all">Tất cả</button>
          <button type="button" class="sp-tab" data-tab="pickup">Chờ lấy</button>
          <button type="button" class="sp-tab" data-tab="shipping">Đang giao</button>
          <button type="button" class="sp-tab" data-tab="delivered">Đã giao</button>
          <button type="button" class="sp-tab" data-tab="cancelled">Đã hủy</button>
        </nav>
        <div class="iap-scroll" id="sp-scroll">
          <div id="sp-home"><div class="sp-list" id="sp-list"></div></div>
          <div id="sp-discover" hidden></div>
          <div id="sp-cart" hidden></div>
          <div id="sp-notif" hidden></div>
          <div id="sp-me" hidden></div>
        </div>
        <footer class="iap-bnav" id="sp-bnav">
          <button type="button" class="iap-bnav-it" data-nav="discover"><span class="iap-bnav-ico">${NAV_ICONS.home}</span><span>Mua hàng</span></button>
          <button type="button" class="iap-bnav-it on" data-nav="home"><span class="iap-bnav-ico">${NAV_ICONS.orders}</span><span>Đơn hàng</span></button>
          <button type="button" class="iap-bnav-it" data-nav="cart"><span class="iap-bnav-ico">${NAV_ICONS.cart}<span class="iap-bnav-dot" id="sp-cart-badge" hidden>0</span></span><span>Giỏ hàng</span></button>
          <button type="button" class="iap-bnav-it" data-nav="notif"><span class="iap-bnav-ico">${NAV_ICONS.bell}<span class="iap-bnav-dot" id="sp-notif-badge" hidden>0</span></span><span>Thông báo</span></button>
          <button type="button" class="iap-bnav-it" data-nav="me"><span class="iap-bnav-ico">${NAV_ICONS.user}</span><span>Tôi</span></button>
        </footer>
        <div class="iap-detail" id="sp-detail"></div>
      `;

      // 2. TIKTOK SHOP WINDOW
      const tt = document.createElement("section");
      tt.id = "app-tiktok";
      tt.className = "iap-win";
      tt.setAttribute("aria-label", "TikTok Shop");
      tt.innerHTML = `
        <header class="tt-hdr">
          <h1 id="tt-hdr-title">Đơn hàng của bạn</h1>
          <div style="display:flex;gap:14px;color:#161823">${ICONS.search}<span data-go-cart style="cursor:pointer;display:inline-flex">${ICONS.cart}</span></div>
        </header>
        <nav class="tt-tabs" id="tt-tabs">
          <button type="button" class="tt-tab on" data-tab="all">Tất cả</button>
          <button type="button" class="tt-tab" data-tab="pickup">Chờ giao</button>
          <button type="button" class="tt-tab" data-tab="shipping">Đang giao</button>
          <button type="button" class="tt-tab" data-tab="delivered">Đã nhận</button>
        </nav>
        <div class="iap-scroll" id="tt-scroll">
          <div id="tt-home"><div class="sp-list" id="tt-list"></div></div>
          <div id="tt-discover" hidden></div>
          <div id="tt-cart" hidden></div>
          <div id="tt-notif" hidden></div>
          <div id="tt-me" hidden></div>
        </div>
        <footer class="iap-bnav" id="tt-bnav">
          <button type="button" class="iap-bnav-it" data-nav="discover"><span class="iap-bnav-ico">${NAV_ICONS.home}</span><span>Mua hàng</span></button>
          <button type="button" class="iap-bnav-it on" data-nav="home"><span class="iap-bnav-ico">${NAV_ICONS.orders}</span><span>Đơn hàng</span></button>
          <button type="button" class="iap-bnav-it" data-nav="cart"><span class="iap-bnav-ico">${NAV_ICONS.cart}<span class="iap-bnav-dot" id="tt-cart-badge" hidden>0</span></span><span>Giỏ hàng</span></button>
          <button type="button" class="iap-bnav-it" data-nav="notif"><span class="iap-bnav-ico">${NAV_ICONS.bell}<span class="iap-bnav-dot" id="tt-notif-badge" hidden>0</span></span><span>Thông báo</span></button>
          <button type="button" class="iap-bnav-it" data-nav="me"><span class="iap-bnav-ico">${NAV_ICONS.user}</span><span>Tôi</span></button>
        </footer>
        <div class="iap-detail" id="tt-detail"></div>
      `;

      // 2b. PAY SHEET — host-level (dùng chung Shopee + TikTok, không bị cửa sổ ẩn chặn click)
      const pay = document.createElement("div");
      pay.className = "iap-pay";
      pay.id = "iap-pay";
      pay.setAttribute("role", "dialog");
      pay.setAttribute("aria-label", "Chọn phương thức thanh toán");
      pay.innerHTML = `
          <div class="iap-pay-sheet">
            <h3 id="iap-pay-title">Chọn phương thức thanh toán</h3>
            <div class="iap-pay-sub" id="iap-pay-sub"></div>
            <button type="button" class="iap-pay-opt" id="iap-pay-wallet">
              <span class="iap-pay-ico" style="background:#7f3eb0">M</span>
              <span><b>Ví Momon</b><small id="iap-pay-wallet-sub">Trừ trong số dư khả dụng của Ví Hôm Nay</small></span>
            </button>
            <button type="button" class="iap-pay-opt" id="iap-pay-cod">
              <span class="iap-pay-ico" style="background:#EE4D2D">COD</span>
              <span><b>Thanh toán khi nhận hàng (COD)</b><small>Trả tiền mặt cho shipper khi nhận</small></span>
            </button>
            <button type="button" class="iap-pay-opt iap-pay-ask" id="iap-pay-ask" hidden>
              <span class="iap-pay-ico" style="background:#F59E0B">?</span>
              <span><b>Nhắn tin xin người giữ két</b><small id="iap-pay-ask-sub">Ví hôm nay không đủ — xin mở hạn mức</small></span>
            </button>
            <div class="iap-pay-sub" id="iap-pay-wallet-bal" style="margin:-2px 0 10px"></div>
            <button type="button" class="iap-pay-close" id="iap-pay-close">Để sau</button>
          </div>
      `;

      // 3. NATIVE IOS MESSAGES (SMS) WINDOW
      const sms = document.createElement("section");
      sms.id = "app-sms";
      sms.className = "iap-win";
      sms.setAttribute("aria-label", "Tin nhắn");
      sms.innerHTML = `
        <div class="sms-inbox-view">
          <header class="sms-hdr">
            <div class="sms-topbar">
              <span class="sms-topbar-btn">Sửa</span>
              <span class="sms-topbar-btn">${ICONS.compose}</span>
            </div>
            <h1>Tin nhắn</h1>
            <div class="sms-search">
              ${ICONS.search}
              <input id="sms-search-inp" type="text" placeholder="Tìm kiếm" />
            </div>
          </header>
          <div class="iap-scroll" id="sms-list"></div>
        </div>

        <div class="sms-thread-view">
          <header class="sms-th-hdr">
            <button type="button" class="sms-back" id="sms-back">${ICONS.back}<span>Tin nhắn</span></button>
            <div class="sms-th-center">
              <div class="sms-th-av" id="sms-th-av">H</div>
              <div class="sms-th-name" id="sms-th-name">Shipper</div>
            </div>
            <div class="sms-th-right">${ICONS.phone}</div>
          </header>
          <div class="sms-bubbles" id="sms-bubbles"></div>
          <form class="sms-composer" id="sms-form">
            <button type="button" class="sms-plus" aria-label="Thêm">${ICONS.plus}</button>
            <div class="sms-inp-pill">
              <input id="sms-reply-inp" type="text" placeholder="Tin nhắn văn bản • SMS" autocomplete="off" />
              <button type="submit" class="sms-send-btn" aria-label="Gửi">${ICONS.arrowUp}</button>
            </div>
          </form>
        </div>
      `;

      this.host.appendChild(sp);
      this.host.appendChild(tt);
      this.host.appendChild(pay);
      this.host.appendChild(sms);
      this.win = { shopee: sp, tiktok: tt, sms };

      this._bindShopeeEvents(sp);
      this._bindTikTokEvents(tt);
      this._bindSMSEvents(sms);
    }

    /* ---------------- ORDER CARD & TRACKING DETAIL VIEW ---------------- */
    /* Ảnh sản phẩm có onerror: tự ẩn để lộ nền gradient + chữ cái (không vỡ ảnh).
       Ảnh nằm trong .iap-thumb-img-wrap để script vẽ ảnh cũ trong index.html
       (ghi đè innerHTML của .ord-thumb) không xoá mất lớp dự phòng. */
    _thumbHTML(item) {
      const bg = item.thumbBg || "#F1F5F9";
      const color = item.thumbColor || "#0F172A";
      const letter = esc(String(item.productName || "S").trim().slice(0, 1).toUpperCase() || "S");
      const fb = `<span class="iap-thumb-fb" style="background:linear-gradient(135deg,${bg} 0%,${bg} 55%,${color}22 100%)">` +
        `<span class="iap-thumb-letter" style="color:${color}">${letter}</span></span>`;
      if (!item.thumbImg) return fb;
      const img = `<img class="iap-thumb-img" src="${esc(item.thumbImg)}" alt="${esc(item.productName || "Sản phẩm")}" loading="lazy" onerror="this.style.display='none'">`;
      return `<span class="iap-thumb-img-wrap">${fb}${img}</span>`;
    }

    _renderOrderCard(o) {
      const isTT = o.platform === "tiktok";
      const thumb = this._thumbHTML(o);
      const latest = (o.timeline && o.timeline[0]) || { desc: o.statusText };

      return `
        <article class="ord-card" data-ord-id="${esc(o.id)}">
          <div class="ord-top">
            <div class="ord-shop">
              <span class="ord-badge ${isTT ? "tt" : ""}">${esc(o.shopBadge || "Shop")}</span>
              <span class="ord-shop-name">${esc(o.shopName)}</span>
            </div>
            <span class="ord-status ${isTT ? "tt" : ""} ${o.status === "delivered" ? "done" : ""}">${esc(o.statusText)}</span>
          </div>

          <div class="ord-prod-row" data-open-detail="${esc(o.id)}">
            <div class="ord-thumb" style="background:${o.thumbBg};color:${o.thumbColor}">${thumb}</div>
            <div class="ord-info">
              <div class="ord-title">${esc(o.productName)}</div>
              <div class="ord-sub-row">
                <span>${esc(o.variant)}</span>
                <span>x${o.qty || 1}</span>
              </div>
              <div class="ord-prices iap-num">
                ${o.originalPrice ? `<span class="ord-old">${fmtVND(o.originalPrice)}</span>` : ""}
                <span class="ord-now ${isTT ? "tt" : ""}">${fmtVND(o.price)}</span>
              </div>
            </div>
          </div>

          <div class="ord-ship-strip ${isTT ? "tt" : ""}" data-open-detail="${esc(o.id)}">
            <div class="ord-ship-l">
              ${ICONS.truck}
              <span>${esc(latest.desc || latest.title)}</span>
            </div>
            <span style="color:#94A3B8;display:flex">${ICONS.chevR}</span>
          </div>

          <div class="ord-total-row">
            <span class="ord-pay-tag">${o.paid ? "Đã thanh toán" : "Thu hộ COD: " + fmtVND(o.codAmount)}</span>
            <span class="ord-total-val iap-num ${isTT ? "tt" : ""}">Thành tiền: <b>${fmtVND(o.price)}</b></span>
          </div>

          <div class="ord-actions">
            <button type="button" class="ord-btn" data-copy-code="${esc(o.trackingCode)}">Chép mã vận đơn</button>
            <button type="button" class="ord-btn ${isTT ? "tt" : "sp"}" data-open-detail="${esc(o.id)}">
              ${o.status === "delivered" ? "Mua lại" : "Theo dõi đơn"}
            </button>
          </div>
        </article>
      `;
    }

    _openOrderDetail(platform, orderId) {
      const ord = loadOrders().find((o) => o.id === orderId);
      const panel = this.win[platform]?.querySelector(platform === "shopee" ? "#sp-detail" : "#tt-detail");
      if (!ord || !panel) return;
      const isTT = platform === "tiktok";

      panel.innerHTML = `
        <header class="iap-det-hdr">
          <button type="button" class="iap-det-back" data-close-detail>${ICONS.back}</button>
          <h3>Thông tin vận chuyển</h3>
        </header>
        <div class="iap-scroll">
          <div class="iap-det-hero ${isTT ? "tt" : ""}">
            <b>${esc(ord.statusText)}</b>
            <small>${esc(ord.eta || "")}</small>
          </div>

          <div class="iap-det-card">
            <div class="iap-det-row">
              <div>
                <div style="font-size:11px;color:#64748B;font-weight:600">Đơn vị vận chuyển: <b style="color:#0F172A">${esc(ord.carrier)}</b></div>
                <div class="iap-det-code iap-num">Mã vận đơn: ${esc(ord.trackingCode)}</div>
                ${ord.shipperName ? `<div style="font-size:11.5px;color:#475569;margin-top:4px">Tài xế: <b>${esc(ord.shipperName)}</b> ${ord.shipperPhone ? "• " + esc(ord.shipperPhone) : ""}</div>` : ""}
              </div>
              <button type="button" class="iap-copy-pill" data-copy-code="${esc(ord.trackingCode)}">Sao chép</button>
            </div>
          </div>

          <div class="iap-det-card">
            <div style="font-size:12px;font-weight:800;color:#0F172A;margin-bottom:8px">Chi tiết thanh toán</div>
            <div class="iap-det-row" style="margin-bottom:5px">
              <span style="color:#64748B">Sản phẩm</span>
              <span style="font-weight:700;text-align:right;max-width:65%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ord.productName)}</span>
            </div>
            <div class="iap-det-row" style="margin-bottom:5px">
              <span style="color:#64748B">Trạng thái thanh toán</span>
              <span style="font-weight:800;color:${ord.paid ? "#059669" : "#D97706"}">${ord.paid ? "Đã thanh toán (0đ COD)" : "Thanh toán khi nhận hàng"}</span>
            </div>
            <div class="iap-det-row">
              <span style="color:#64748B">Số tiền cần trả shipper</span>
              <span class="iap-num" style="font-size:14px;font-weight:900;color:${ord.paid ? "#059669" : "#EE4D2D"}">${fmtVND(ord.codAmount)}</span>
            </div>
          </div>

          <div class="iap-det-card">
            <div style="font-size:12px;font-weight:800;color:#0F172A;margin-bottom:10px">Hành trình đơn hàng</div>
            <div class="iap-tl-list">
              ${(ord.timeline || []).map((t) => `
                <div class="iap-tl-row ${t.active ? "active" : ""}">
                  <span class="iap-tl-dot"></span>
                  <div class="iap-tl-body">
                    <b>${esc(t.title)}</b>
                    <p>${esc(t.desc || "")}</p>
                    <small>${esc(t.time)}</small>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;

      panel.querySelector("[data-close-detail]").onclick = () => panel.classList.remove("open");
      panel.querySelectorAll("[data-copy-code]").forEach((b) => {
        b.onclick = () => {
          copyText(b.dataset.copyCode);
          this._toast("Đã sao chép mã " + b.dataset.copyCode);
        };
      });
      requestAnimationFrame(() => panel.classList.add("open"));
    }

    /* ---------------- FLASH SALE / GỢI Ý + MUA NGAY ---------------- */
    _renderSuggestions(platform) {
      const isTT = platform === "tiktok";
      const box = this.win[platform].querySelector(isTT ? "#tt-suggest" : "#sp-suggest");
      if (!box) return;
      const stage = getVisitStage();
      if (stage < 3) { box.hidden = true; box.innerHTML = ""; return; }
      box.hidden = false;
      const items = SUGGESTIONS[platform];
      box.innerHTML = `
        <div class="iap-sug-hd">
          <b>${isTT ? "Flash Sale" : "Gợi ý cho bạn"}</b>
          <small>🔥 Lượt ${stage}/10 • Giảm đến 55%</small>
        </div>
        <div class="iap-sug-list">
          ${items.map((p) => {
            return `
            <div class="iap-sug-card" data-sug-id="${esc(p.id)}">
              <div class="iap-sug-thumb" style="background:${p.thumbBg}">${this._thumbHTML(p)}</div>
              <div class="iap-sug-body">
                <div class="iap-sug-title">${esc(p.productName)}</div>
                <div class="iap-sug-price iap-num">${fmtVND(p.price)}<span class="iap-sug-old">${fmtVND(p.originalPrice)}</span></div>
                <button type="button" class="iap-sug-buy" data-buy="${esc(p.id)}">Mua ngay</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
      box.querySelectorAll("[data-buy]").forEach((b) => {
        b.onclick = () => this._openPaySheet(platform, b.dataset.buy);
      });
    }

    _openPaySheet(platform, suggestId) {
      const p = (SUGGESTIONS[platform] || []).find((x) => x.id === suggestId);
      const sheet = document.getElementById("iap-pay");
      if (!p || !sheet) return;
      this.payPlatform = platform;
      this.paySuggestion = p;
      const wallet = readWallet();
      const enough = wallet.allowance >= p.price;
      sheet.querySelector("#iap-pay-title").textContent = "Xác nhận mua hàng";
      sheet.querySelector("#iap-pay-sub").textContent =
        `${p.productName} • ${fmtVND(p.price)} — chọn cách thanh toán`;
      const walOpt = sheet.querySelector("#iap-pay-wallet");
      walOpt.classList.toggle("is-blocked", !enough);
      walOpt.disabled = !enough;
      sheet.querySelector("#iap-pay-wallet-sub").textContent = enough
        ? `Khả dụng ${fmtVND(wallet.allowance)} • trừ ngay khi xác nhận`
        : `Chỉ còn ${fmtVND(wallet.allowance)} — thiếu ${fmtVND(p.price - wallet.allowance)}`;
      const ask = sheet.querySelector("#iap-pay-ask");
      ask.hidden = enough;
      sheet.querySelector("#iap-pay-ask-sub").textContent =
        `Ví hôm nay thiếu ${fmtVND(p.price - wallet.allowance)} — xin mở hạn mức`;
      sheet.querySelector("#iap-pay-wallet-bal").textContent =
        `Ví hôm nay: ${fmtVND(wallet.allowance)} / hạn mức ${fmtVND(wallet.dailyCap)} • Nhân vật: ${wallet.charName || "người giữ két"}`;
      sheet.classList.add("open");
    }

    _closePaySheet() {
      const sheet = document.getElementById("iap-pay");
      if (sheet) sheet.classList.remove("open");
      this.paySuggestion = null;
    }

    /** Ghi đơn mới vào momon_real_orders. Trả về đơn vừa tạo. */
    placeOrder(platform, method) {
      const p = this.paySuggestion;
      if (!p) return null;
      const isTT = platform === "tiktok";
      const now = new Date();
      const stamp = String(now.getTime()).slice(-6);
      const seq = Math.floor(Math.random() * 900) + 100;
      const code = (isTT ? "TTVN" : "SPXVN") + stamp + seq;
      const paid = method === "wallet";
      // Ví Momon: chặn khi không đủ số dư hôm nay + mời "xin người giữ két".
      if (paid) {
        const res = spendWallet(p.price, (isTT ? "TikTok Shop • " : "Shopee • ") + p.productName);
        if (!res.ok) {
          const sheet = document.getElementById("iap-pay");
          const ask = sheet && sheet.querySelector("#iap-pay-ask");
          if (ask) ask.hidden = false;
          this._toast("Ví hôm nay thiếu " + fmtVND(Math.max(0, res.lack)) + " — xin người giữ két");
          return null;
        }
      }
      // Sheet đóng cả khi method không phải ví (COD), tránh chặn thao tác sau này.
      this._closePaySheet();
      const time = now.toTimeString().slice(0, 5);
      const date = String(now.getDate()).padStart(2, "0") + "/" + String(now.getMonth() + 1).padStart(2, "0");
      const order = {
        id: "ord_" + (isTT ? "tt" : "sp") + "_" + Date.now(),
        platform: platform,
        shopName: p.shopName,
        shopBadge: p.shopBadge || "Shop",
        productName: p.productName,
        variant: p.variant,
        qty: 1,
        originalPrice: p.originalPrice,
        price: p.price,
        codAmount: paid ? 0 : p.price,
        paid: paid,
        paymentMethod: method,
        status: "confirm",
        statusText: "Đang chuẩn bị",
        trackingCode: code,
        carrier: isTT ? "J&T Express" : "SPX Express",
        shipperName: "Đang sắp xếp tài xế",
        shipperPhone: "",
        eta: "Dự kiến giao trong 2 - 3 ngày",
        thumbImg: p.thumbImg || "",
        thumbBg: p.thumbBg,
        thumbColor: p.thumbColor,
        thumbIcon: p.thumbIcon,
        timeline: [
          { time: `${time} • ${date}`, title: "Đặt hàng thành công",
            desc: paid ? "Đã thanh toán qua Ví Momon" : "Thanh toán khi nhận hàng (COD)", active: true }
        ]
      };
      const orders = loadOrders();
      orders.unshift(order);
      try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch (_) {}
      this._toast("Đặt hàng thành công • " + code);
      if (isTT) this.tiktokTab = "all"; else this.shopeeTab = "all";
      const tabsEl = this.win[platform]?.querySelector(isTT ? "#tt-tabs" : "#sp-tabs");
      if (tabsEl) {
        tabsEl.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("on", x.dataset.tab === "all"));
      }
      this._setBottomNav(platform, "home");
      this.renderShopee();
      this.renderTikTok();
      // Báo shipper ngay khi bấm COD (đơn mới được tạo trong momon_real_orders).
      if (method === "cod") this._notifyShipper(order);
      // Sau 8s: shipper báo đã lấy đơn + nhắc Momon nếu đã cấp quyền OAuth.
      setTimeout(() => this._notifyShipper(order), 8000);
      // Đẩy cho iOS shell (banner + chat Momon) qua postMessage, không đụng app.js.
      try {
        window.postMessage({ type: "MOMON_NEW_ORDER", order: order, method: method }, location.origin);
      } catch (_) {}
      return order;
    }

    _notifyShipper(order) {
      const isTT = order.platform === "tiktok";
      const label = isTT ? "TikTok Shop" : "Shopee";
      const msg = `Shipper ${order.carrier} đã lấy đơn ${order.trackingCode} (${label}) — ${order.productName}. ` +
        (order.paid ? "Đã thanh toán qua Ví Momon, không thu thêm tiền." :
          `COD ${fmtVND(order.codAmount)}: chỉ trả cho shipper khi nhận hàng, không chuyển khoản trước.`);
      // Hợp đồng với iOS shell: {type:'MOMON_SHIPPER_NOTICE', order}.
      // pack nằm ngay trong index.html (window.parent === window) -> vẫn phải bắn,
      // message quay lại chính window để listener của shell bắt được.
      try {
        window.parent.postMessage({ type: "MOMON_SHIPPER_NOTICE", order: order, text: msg }, "*");
      } catch (_) {}
      try {
        window.postMessage({ type: "MOMON_SHIPPER_UPDATE", order: order, text: msg }, location.origin);
      } catch (_) {}
      let linked = {};
      try { linked = JSON.parse(localStorage.getItem("momon_linked_apps") || "{}") || {}; } catch (_) {}
      if (linked[order.platform] === true) {
        try {
          window.postMessage({
            type: "MOMON_ORDER_OAUTH_REMINDER",
            platform: order.platform,
            text: `Momon (đã liên kết ${label}): đơn ${order.trackingCode} đang giao. ` +
              (order.paid ? "Đơn đã trả bằng ví, không cần trả shipper." :
                `Chỉ trả ${fmtVND(order.codAmount)} COD khi nhận, tuyệt đối không bấm link lạ.`)
          }, location.origin);
        } catch (_) {}
      }
      this._toast("Shipper đã lấy đơn " + order.trackingCode);
    }

    /** Gọi lại khi stage thay đổi từ Cài đặt để mở/đóng Flash Sale ngay. */
    refresh() {
      // Không tự phát lại MOMON_VISIT_STAGE: listener của chính pack này gọi
      // refresh() khi nhận message đó, phát lại sẽ tạo vòng lặp vô hạn.
      this.renderShopee();
      this.renderTikTok();
      this._renderNavPanes("shopee");
      this._renderNavPanes("tiktok");
    }

    renderShopee() {
      const all = loadOrders().filter((o) => o.platform === "shopee");
      const box = this.win.shopee.querySelector("#sp-list");
      const list = this.shopeeTab === "all" ? all
        : this.shopeeTab === "pickup" ? all.filter((o) => o.status === "pickup" || o.status === "confirm")
        : all.filter((o) => o.status === this.shopeeTab);
      box.innerHTML = list.length
        ? list.map((o) => this._renderOrderCard(o)).join("")
        : '<div class="ord-card" style="text-align:center;color:#94A3B8;font-size:12.5px;padding:34px 16px">Chưa có đơn hàng nào</div>';
    }

    renderTikTok() {
      const all = loadOrders().filter((o) => o.platform === "tiktok");
      const box = this.win.tiktok.querySelector("#tt-list");
      const list = this.tiktokTab === "all" ? all
        : this.tiktokTab === "pickup" ? all.filter((o) => o.status === "pickup" || o.status === "confirm")
        : all.filter((o) => o.status === this.tiktokTab);
      box.innerHTML = list.length
        ? list.map((o) => this._renderOrderCard(o)).join("")
        : '<div class="ord-card" style="text-align:center;color:#94A3B8;font-size:12.5px;padding:34px 16px">Chưa có đơn hàng nào</div>';
    }

    /* ---------------- BOTTOM NAV (5 mục) ---------------- */
    _inboxEvents(platform) {
      let events = [];
      try { events = JSON.parse(localStorage.getItem("momon_inbox_events") || "[]"); } catch (_) {}
      if (!Array.isArray(events)) return [];
      const apps = platform === "tiktok" ? ["tiktok", "shopee"] : ["shopee"];
      return events.filter((e) => e && apps.indexOf(e.app) >= 0).slice().reverse();
    }

    _navThumb(p) {
      return `<span class="ord-thumb" style="background:${p.thumbBg || "#F1F5F9"}">${this._thumbHTML(p)}</span>`;
    }

    _renderNavPanes(platform) {
      const isTT = platform === "tiktok";
      const root = this.win[platform];
      if (!root) return;
      const items = SUGGESTIONS[platform] || [];
      const orders = loadOrders().filter((o) => o.platform === platform);

      const stage = getVisitStage();
      const cat = isTT ? this.tiktokCat : this.shopeeCat;
      const q = (isTT ? this.tiktokQuery : this.shopeeQuery).trim().toLowerCase();
      const cats = isTT
        ? [["all", "Tất cả"], ["fashion", "Thời trang"], ["beauty", "Làm đẹp"], ["tech", "Công nghệ"]]
        : [["all", "Tất cả"], ["tech", "Công nghệ"], ["fashion", "Thời trang"], ["life", "Đời sống"]];
      const filtered = items.filter((p) => {
        if (cat !== "all" && p.category !== cat) return false;
        if (q && !(p.productName + " " + p.shopName).toLowerCase().includes(q)) return false;
        return true;
      });
      const h = String(Math.floor(this.flashSec / 3600)).padStart(2, "0");
      const m = String(Math.floor((this.flashSec % 3600) / 60)).padStart(2, "0");
      const s = String(this.flashSec % 60).padStart(2, "0");
      const discover = root.querySelector("#" + (isTT ? "tt" : "sp") + "-discover");
      if (discover) discover.innerHTML = `
        <div class="iap-pane">
          <div class="iap-shop-search">
            ${ICONS.search}
            <input type="text" data-shop-search="${platform}" value="${esc(isTT ? this.tiktokQuery : this.shopeeQuery)}" placeholder="${isTT ? "Tìm kiếm trên TikTok Shop..." : "Tìm deal hot, Freeship Xtra..."}" autocomplete="off" />
          </div>
          <div class="iap-pane-hero">
            <div class="iap-flash-hd">
              <b>${isTT ? "⚡ TikTok LIVE Deal" : "⚡ F⚡ASH SALE"}</b>
              <div class="iap-flash-clock"><span>${h}</span>:<span>${m}</span>:<span>${s}</span></div>
            </div>
            <small>${stage >= 3 ? `Lượt ${stage}/10 • Giảm đến 55% • Freeship 0đ` : "Săn deal chính hãng • Thanh toán Ví Momon hoặc COD"}</small>
          </div>
          <div class="iap-cats">
            ${cats.map(([id, label]) => `<button type="button" class="iap-cat ${cat === id ? "on" : ""}" data-shop-cat="${id}">${label}</button>`).join("")}
          </div>
          <div class="iap-shop-grid">
            ${filtered.length ? filtered.map((p) => {
              const disc = p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
              const badgeCls = p.shopBadge === "Yêu thích" ? "fav" : p.shopBadge === "Flash Sale" ? "flash" : "";
              return `
              <article class="iap-shop-card" data-sug-id="${esc(p.id)}">
                <div class="iap-shop-thumb" style="background:${p.thumbBg}">
                  <span class="iap-shop-tag-l ${badgeCls}">${esc(p.shopBadge || "Mall")}</span>
                  ${disc ? `<span class="iap-shop-tag-r">-${disc}%</span>` : ""}
                  ${this._thumbHTML(p)}
                </div>
                <div class="iap-shop-body">
                  <div class="iap-shop-title">${esc(p.productName)}</div>
                  ${p.freeship ? `<span class="iap-shop-free">${isTT ? "Freeship" : "Freeship Xtra"}</span>` : ""}
                  <div class="iap-shop-price iap-num">${fmtVND(p.price)}${p.originalPrice ? `<span class="iap-shop-old">${fmtVND(p.originalPrice)}</span>` : ""}</div>
                  <div class="iap-shop-meta">
                    <span class="iap-shop-star">★ ${esc(p.rating || "4.9")}</span>
                    <span>Đã bán ${esc(p.sold || "1,2k")}</span>
                  </div>
                  <div class="iap-shop-buy">
                    <button type="button" data-buy="${esc(p.id)}">Mua ngay</button>
                  </div>
                </div>
              </article>`;
            }).join("") : '<div class="iap-empty" style="grid-column:1/-1">Không tìm thấy sản phẩm phù hợp</div>'}
          </div>
        </div>`;

      const cart = root.querySelector("#" + (isTT ? "tt" : "sp") + "-cart");
      if (cart) cart.innerHTML = `
        <div class="iap-pane">
          <div class="iap-pane-hd">Giỏ hàng</div>
          <div class="iap-pane-sub">${items.length} sản phẩm • chốt đơn nhanh trong hôm nay</div>
          ${items.length ? items.map((p) => `
            <div class="iap-cart-row">
              ${this._navThumb(p)}
              <div style="flex:1;min-width:0"><b>${esc(p.productName)}</b><small>${fmtVND(p.price)}</small></div>
              <button type="button" class="ord-btn ${isTT ? "tt" : "sp"}" data-buy="${esc(p.id)}">Mua</button>
            </div>`).join("") : '<div class="iap-empty">Giỏ hàng trống</div>'}
          <div class="iap-pane-card">Tổng cộng: <b>${fmtVND(items.reduce((s, p) => s + p.price, 0))}</b> • Thanh toán COD hoặc Ví Momon</div>
        </div>`;

      const evs = this._inboxEvents(platform);
      const notif = root.querySelector("#" + (isTT ? "tt" : "sp") + "-notif");
      if (notif) notif.innerHTML = `
        <div class="iap-pane">
          <div class="iap-pane-hd">Thông báo</div>
          <div class="iap-pane-sub">${evs.length ? evs.length + " tin mới" : "Chưa có tin mới"}</div>
          ${evs.length ? evs.map((ev) => {
            const sender = String(ev.sender || (isTT ? "TikTok Shop" : "Shopee"));
            const color = isTT ? "#FE2C55" : "#EE4D2D";
            const time = ev.ts ? new Date(ev.ts).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "Bây giờ";
            return `<div class="iap-notif">
              <span class="iap-notif-av" style="background:${color}">${esc(sender.slice(0, 1).toUpperCase())}</span>
              <div><b>${esc(sender)}</b><p>${esc(ev.text || "")}</p><small>${esc(time)}</small></div>
            </div>`;
          }).join("") : '<div class="iap-empty">Chưa có thông báo mới</div>'}
        </div>`;

      const me = root.querySelector("#" + (isTT ? "tt" : "sp") + "-me");
      if (me) me.innerHTML = `
        <div class="iap-pane">
          <div class="iap-profile-row">
            <img class="iap-profile-av" src="/momo/assets/social/av-user.jpg" alt="Ảnh đại diện" onerror="this.style.visibility='hidden'">
            <div><div class="iap-pane-hd">Thiện Nhân</div><div class="iap-pane-sub">${isTT ? "TikTok Shop" : "Shopee"} • Tài khoản của bạn</div></div>
          </div>
          <div class="iap-pane-card">Đơn hàng của bạn: <b>${orders.length}</b> đơn • Đã giao: <b>${orders.filter((o) => o.status === "delivered").length}</b> đơn</div>
          <div class="iap-pane-card">Ví Momon, COD và mã vận đơn đều được lưu trong ứng dụng • Nhấn vào đơn để xem hành trình giao hàng.</div>
        </div>`;

      // Nút "Mua ngay", lọc danh mục & tìm kiếm sản phẩm trong tab Mua hàng.
      const scroller = root.querySelector("#" + (isTT ? "tt" : "sp") + "-scroll");
      if (scroller && !scroller.dataset.buyBound) {
        scroller.dataset.buyBound = "1";
        scroller.addEventListener("click", (e) => {
          const b = e.target.closest("[data-buy]");
          if (b) { this._openPaySheet(platform, b.dataset.buy); return; }
          const c = e.target.closest("[data-shop-cat]");
          if (c) {
            if (isTT) this.tiktokCat = c.dataset.shopCat; else this.shopeeCat = c.dataset.shopCat;
            this._renderNavPanes(platform);
          }
        });
        scroller.addEventListener("input", (e) => {
          const inp = e.target.closest("[data-shop-search]");
          if (!inp) return;
          if (isTT) this.tiktokQuery = inp.value; else this.shopeeQuery = inp.value;
          const pos = inp.selectionStart;
          this._renderNavPanes(platform);
          const nextInp = root.querySelector("[data-shop-search]");
          if (nextInp) {
            nextInp.focus();
            try { nextInp.setSelectionRange(pos, pos); } catch (_) {}
          }
        });
      }
    }

    _setBottomNav(platform, key) {
      const isTT = platform === "tiktok";
      const root = this.win[platform];
      if (!root) return;
      if (isTT) this.tiktokNav = key; else this.shopeeNav = key;
      const pre = isTT ? "tt" : "sp";
      root.querySelectorAll(".iap-bnav-it").forEach((b) => b.classList.toggle("on", b.dataset.nav === key));
      ["home", "discover", "cart", "notif", "me"].forEach((k) => {
        const pane = root.querySelector("#" + pre + "-" + k);
        if (pane) pane.hidden = k !== key;
      });
      // Chỉ hiện thanh lọc trạng thái đơn hàng khi đang ở tab "Đơn hàng" (home).
      const tabs = root.querySelector("#" + pre + "-tabs");
      if (tabs) tabs.hidden = key !== "home";
      const titleEl = root.querySelector("#" + pre + "-hdr-title");
      if (titleEl) {
        const titles = {
          home: isTT ? "Đơn hàng của bạn" : "Đơn mua",
          discover: isTT ? "TikTok Shop" : "Mua sắm",
          cart: "Giỏ hàng",
          notif: "Thông báo",
          me: "Tài khoản"
        };
        titleEl.textContent = titles[key] || titles.home;
      }
      if (key === "home") {
        if (isTT) this.renderTikTok(); else this.renderShopee();
      } else this._renderNavPanes(platform);
      const badge = root.querySelector("#" + pre + "-notif-badge");
      if (badge) {
        const n = this._inboxEvents(platform).length;
        badge.textContent = String(Math.min(99, n));
        badge.hidden = n === 0 || key === "notif";
      }
      const cb = root.querySelector("#" + pre + "-cart-badge");
      if (cb) {
        const n = (SUGGESTIONS[platform] || []).length;
        cb.textContent = String(n);
        cb.hidden = n === 0 || key === "cart";
      }
      const scroll = root.querySelector("#" + pre + "-scroll");
      if (scroll) scroll.scrollTop = 0;
    }

    _bindShopeeEvents(sp) {
      sp.querySelector("#sp-tabs").addEventListener("click", (e) => {
        const t = e.target.closest("[data-tab]");
        if (!t) return;
        this.shopeeTab = t.dataset.tab;
        sp.querySelectorAll(".sp-tab").forEach((x) => x.classList.toggle("on", x === t));
        // Bấm tab nào cũng quay về Trang chủ; _setBottomNav('home') render đúng tab này.
        this._setBottomNav("shopee", "home");
      });

      sp.querySelector("#sp-bnav").addEventListener("click", (e) => {
        const b = e.target.closest("[data-nav]");
        if (b) this._setBottomNav("shopee", b.dataset.nav);
      });

      sp.querySelector("#sp-list").addEventListener("click", (e) => {
        const cp = e.target.closest("[data-copy-code]");
        if (cp) {
          copyText(cp.dataset.copyCode);
          this._toast("Đã sao chép mã " + cp.dataset.copyCode);
          return;
        }
        const det = e.target.closest("[data-open-detail]");
        if (det) this._openOrderDetail("shopee", det.dataset.openDetail);
      });
    }

    _bindTikTokEvents(tt) {
      tt.querySelector("#tt-tabs").addEventListener("click", (e) => {
        const t = e.target.closest("[data-tab]");
        if (!t) return;
        this.tiktokTab = t.dataset.tab;
        tt.querySelectorAll(".tt-tab").forEach((x) => x.classList.toggle("on", x === t));
        this._setBottomNav("tiktok", "home");
      });

      tt.querySelector("#tt-bnav").addEventListener("click", (e) => {
        const b = e.target.closest("[data-nav]");
        if (b) this._setBottomNav("tiktok", b.dataset.nav);
      });

      const goCart = tt.querySelector("[data-go-cart]");
      if (goCart) goCart.addEventListener("click", () => this._setBottomNav("tiktok", "cart"));

      tt.querySelector("#tt-list").addEventListener("click", (e) => {
        const cp = e.target.closest("[data-copy-code]");
        if (cp) {
          copyText(cp.dataset.copyCode);
          this._toast("Đã sao chép mã " + cp.dataset.copyCode);
          return;
        }
        const det = e.target.closest("[data-open-detail]");
        if (det) this._openOrderDetail("tiktok", det.dataset.openDetail);
      });
    }

    /* ---------------- NATIVE IOS MESSAGES (SMS) ---------------- */
    renderSMSInbox() {
      const q = this.smsQuery.trim().toLowerCase();
      const filtered = q
        ? this.smsThreads.filter((t) => (t.displayName + " " + t.sender + " " + t.preview).toLowerCase().includes(q))
        : this.smsThreads;

      const box = this.win.sms.querySelector("#sms-list");
      box.innerHTML = filtered
        .map((th) => `
          <button type="button" class="sms-item" data-thread="${esc(th.id)}">
            <span class="sms-unread ${th.unread ? "" : "read"}"></span>
            <div class="sms-av" style="background:${th.avatarBg}">
              ${th.avatarText ? esc(th.avatarText) : ICONS.user}
            </div>
            <div class="sms-meta">
              <div class="sms-meta-top">
                <span class="sms-name">${esc(th.displayName)}</span>
                <span class="sms-time">${esc(th.time)} ${ICONS.chevR}</span>
              </div>
              <div class="sms-prev">${esc(th.preview)}</div>
            </div>
          </button>
        `)
        .join("");
    }

    openSMSThread(id) {
      const th = this.smsThreads.find((t) => t.id === id);
      if (!th) return;
      th.unread = false;
      this.activeThreadId = id;
      this.win.sms.classList.add("in-thread");

      const av = this.win.sms.querySelector("#sms-th-av");
      av.style.background = th.avatarBg;
      av.innerHTML = th.avatarText ? esc(th.avatarText) : ICONS.user;
      this.win.sms.querySelector("#sms-th-name").textContent = th.displayName;

      this.renderSMSInbox();
      this._renderBubbles();
    }

    _renderBubbles() {
      const th = this.smsThreads.find((t) => t.id === this.activeThreadId);
      if (!th) return;
      const box = this.win.sms.querySelector("#sms-bubbles");
      const firstTime = (th.messages[0] && th.messages[0].time) || "Hôm nay";
      box.innerHTML =
        `<div class="sms-date-sep">Tin nhắn văn bản • SMS<br/>${esc(firstTime)}</div>` +
        th.messages.map((m) => `<div class="sms-bub ${m.from}">${esc(m.text)}</div>`).join("");
      box.scrollTop = box.scrollHeight;
    }

    _bindSMSEvents(sms) {
      sms.querySelector("#sms-search-inp").addEventListener("input", (e) => {
        this.smsQuery = e.target.value || "";
        this.renderSMSInbox();
      });

      sms.querySelector("#sms-list").addEventListener("click", (e) => {
        const it = e.target.closest("[data-thread]");
        if (it) this.openSMSThread(it.dataset.thread);
      });

      sms.querySelector("#sms-back").addEventListener("click", () => {
        sms.classList.remove("in-thread");
        this.activeThreadId = null;
      });

      sms.querySelector("#sms-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = sms.querySelector("#sms-reply-inp");
        const txt = (inp.value || "").trim();
        const th = this.smsThreads.find((t) => t.id === this.activeThreadId);
        if (!txt || !th) return;

        const now = new Date().toTimeString().slice(0, 5);
        th.messages.push({ from: "me", time: now, text: txt });
        th.preview = "Bạn: " + txt;
        th.time = now;
        inp.value = "";
        this._renderBubbles();
        this.renderSMSInbox();
      });
    }

    /* ---------------- LAUNCHER OPEN / CLOSE / HOME HOOKS ---------------- */
    _bindPaySheet() {
      const sheet = document.getElementById("iap-pay");
      if (!sheet || sheet.dataset.bound) return;
      sheet.dataset.bound = "1";
      sheet.querySelector("#iap-pay-wallet").addEventListener("click", () => {
        if (this.paySuggestion) this.placeOrder(this.payPlatform || "shopee", "wallet");
      });
      sheet.querySelector("#iap-pay-cod").addEventListener("click", () => {
        if (this.paySuggestion) this.placeOrder(this.payPlatform || "shopee", "cod");
      });
      sheet.querySelector("#iap-pay-ask").addEventListener("click", () => {
        const p = this.paySuggestion;
        if (!p) return;
        const wallet = readWallet();
        const lack = Math.max(0, p.price - wallet.allowance);
        this._closePaySheet();
        askKeeper(
          `Momon ơi, ví hôm nay mình chỉ còn ${fmtVND(wallet.allowance)}. ` +
          `Mình muốn mua "${p.productName}" giá ${fmtVND(p.price)}, thiếu ${fmtVND(lack)}. ` +
          `Xin người giữ két cho mình xin thêm hạn mức / mở két để thanh toán nha.`
        );
        this._toast("Đã nhắn tin xin người giữ két");
      });
      sheet.querySelector("#iap-pay-close").addEventListener("click", () => this._closePaySheet());
      sheet.addEventListener("click", (e) => { if (e.target === sheet) this._closePaySheet(); });
    }

    open(appId) {
      if (!this.win[appId]) return false;
      this._closePaySheet();
      this.activeId = appId;
      Object.entries(this.win).forEach(([k, w]) => w.classList.toggle("open", k === appId));

      const hs = document.getElementById("homescreen") || document.querySelector(".homescreen");
      const wp = document.getElementById("wallpaper") || document.querySelector(".wallpaper");
      const sb = document.getElementById("ios-statusbar") || document.querySelector(".ios-statusbar");
      const hb = document.getElementById("home-bar-zone") || document.querySelector(".home-bar-zone");
      if (hs) hs.classList.add("hidden-behind");
      if (wp) wp.classList.add("app-active");
      if (sb) sb.classList.add("dark");
      if (hb) hb.classList.add("dark");

      if (appId === "shopee") {
        this.renderShopee();
        this._setBottomNav("shopee", this.shopeeNav || "home");
      }
      if (appId === "tiktok") {
        this.renderTikTok();
        this._setBottomNav("tiktok", this.tiktokNav || "home");
      }
      if (appId === "sms") this.renderSMSInbox();
      return true;
    }

    close() {
      if (!this.activeId) return false;
      this.activeId = null;
      Object.values(this.win).forEach((w) => {
        w.classList.remove("open");
        w.querySelectorAll(".iap-detail.open").forEach((d) => d.classList.remove("open"));
      });
      this.win.sms?.classList.remove("in-thread");

      const hs = document.getElementById("homescreen") || document.querySelector(".homescreen");
      const wp = document.getElementById("wallpaper") || document.querySelector(".wallpaper");
      const sb = document.getElementById("ios-statusbar") || document.querySelector(".ios-statusbar");
      const hb = document.getElementById("home-bar-zone") || document.querySelector(".home-bar-zone");
      if (hs) hs.classList.remove("hidden-behind");
      if (wp) wp.classList.remove("app-active");
      if (sb) sb.classList.remove("dark");
      if (hb) hb.classList.remove("dark");
      return true;
    }

    isOpen() { return !!this.activeId; }

    _autoHookLauncherIcons() {
      const nodes = document.querySelectorAll(".app-item, [data-app], [data-open], .ios-dock > *");
      nodes.forEach((node) => {
        const txt = (node.textContent || "").toLowerCase();
        const attr = ((node.getAttribute("data-open") || "") + " " + (node.getAttribute("data-app") || "")).toLowerCase();
        const imgSrc = (node.querySelector("img") && node.querySelector("img").getAttribute("src")) || "";
        const combined = txt + " " + attr + " " + imgSrc.toLowerCase();

        let target = null;
        if (combined.includes("shopee")) target = "shopee";
        else if (combined.includes("tiktok")) target = "tiktok";
        else if (combined.includes("tin nhắn") || combined.includes("messages") || combined.includes("sms")) target = "sms";

        if (target && !node.dataset.iapBound) {
          node.dataset.iapBound = target;
          node.classList.remove("decorative");
          node.classList.add("interactive");
          node.style.cursor = "pointer";
          node.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.open(target);
          });
        }
      });
    }

    _hookHomeExit() {
      document.addEventListener("click", (e) => {
        if (!this.activeId) return;
        if (e.target.closest("#home-bar-zone, .home-bar-zone, #ios-home-btn, .ios-home-btn, [data-ios-home]")) {
          this.close();
        }
      }, true);

      let startY = null;
      document.addEventListener("pointerdown", (e) => {
        if (this.activeId && e.target.closest("#home-bar-zone, .home-bar-zone")) startY = e.clientY;
      }, true);
      document.addEventListener("pointermove", (e) => {
        if (startY !== null && this.activeId && startY - e.clientY > 26) {
          startY = null;
          this.close();
        }
      }, true);
      document.addEventListener("pointerup", () => { startY = null; }, true);
    }
  }

  window.IOSAppsPack = new IOSAppsPackController();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.IOSAppsPack.init());
  } else {
    window.IOSAppsPack.init();
  }
})();