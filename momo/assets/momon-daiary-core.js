
    /**
     * ============================================================================
     * MOMON dAIary CORE ENGINE & AUTONOMOUS AGENT CRON (momon-daiary-core.js)
     * Zero emojis. Zero external dependencies.
     * Exposes window.MomonDaiary for both /momo/index.html & /momo/momon-agent-daiary.html
     * ============================================================================
     */
    (function () {
      "use strict";
      if (window.MomonDaiary) return;

      const K_SCHED_ON    = "momon_daiary_schedule_enabled";   // '1' (default) | '0'
      const K_SCHED_TIME  = "momon_daiary_schedule_time";      // '22:00' (HH:MM)
      const K_LAST_AUTO   = "momon_daiary_last_auto_date";     // 'YYYY-MM-DD'
      const K_TELEMETRY   = "momon_agent_telemetry_enabled";   // '0' (default OFF) | '1'
      const K_SYNTH       = "momon_daiary_synthesized_entries";// JSON array
      const K_MARGIN      = "momon_daiary_margin_notes";       // JSON map { entryId: { text, time } }
      const K_SNAPSHOT    = "momon_widget_snapshot";
      const K_MERCHANTS   = "momon_known_merchants";
      const K_PROVIDER    = "momon_ai_provider";
      const K_SULKING     = "momon_vault_sulking_until";
      const K_CHAR        = "vaultmate_selected_character";
      const K_TRUST       = "momon_daiary_trust_override";

      const listeners = new Set();
      let schedulerTimer = null;

      /* -------------------- 1. PERSONA CATALOG -------------------- */
      const CHARACTERS = {
        vo: {
          id: "vo",
          name: "Vợ",
          slug: "vo",
          filename: "vo_daiary.md",
          secretText: "Thực ra vợ giữ két chặt vậy thôi, nhưng mỗi tuần chồng giữ được chuỗi kỷ luật xanh, vợ đều âm thầm trích quỹ riêng 150.000đ để cuối tháng hai đứa đi ăn một bữa thật đàng hoàng. Đừng phá két mà lỡ kế hoạch.",
          caughtReply: "Chồng vừa đọc sổ rồi ghi chú thêm ở cuối trang đúng không? Tối nay nhớ giữ đúng hạn mức đó."
        },
        ban_gai: {
          id: "ban_gai",
          name: "Bạn Gái",
          slug: "ban_gai",
          filename: "ban_gai_daiary.md",
          secretText: "Nếu hết tháng này anh giữ được Điểm Uy Tín trên 80% và không phá két lần nào, dịp lễ cuối năm em sẽ tự chuẩn bị một buổi hẹn hò do em chi trả hoàn toàn. Em đang đếm từng ngày cùng anh.",
          caughtReply: "Anh đọc trộm nhật ký của em rồi còn để lại lời nhắn bên lề nữa. Em đã ghi nhận lại rồi đó."
        },
        me: {
          id: "me",
          name: "Mẹ",
          slug: "me",
          filename: "me_daiary.md",
          secretText: "Mẹ hay nhắc chuyện chi tiêu vậy thôi, chứ thấy con biết tự chia hai ví, ăn uống đầy đủ và không mua sắm bốc đồng, mẹ ở nhà rất yên tâm. Cuối tuần về nhà mẹ nấu mấy món con thích.",
          caughtReply: "Con đọc sổ ghi chép của mẹ rồi viết thêm vào à? Nhớ ăn uống đúng bữa và giữ sức khỏe nhé."
        },
        co_van: {
          id: "co_van",
          name: "Cố vấn AI",
          slug: "co_van_ai",
          filename: "co_van_ai_daiary.md",
          secretText: "Phân tích chuỗi 7 ngày cho thấy chỉ số kháng chi tiêu bốc đồng (Impulse Resistance Index) của bạn tăng 42% so với mức cơ sở. Duy trì thêm 23 ngày sẽ đủ điều kiện giảm mức ma sát cảm xúc của Két Sắt.",
          caughtReply: "Hệ thống ghi nhận phản hồi trực tiếp của bạn trên bản ghi phản tư. Dữ liệu đã được nạp vào ngữ cảnh phiên tiếp theo."
        },
        con_vit: {
          id: "con_vit",
          name: "Con Vịt",
          slug: "con_vit",
          filename: "con_vit_daiary.md",
          secretText: "Tính nhẩm suốt 7 ngày qua, số tiền bạn giữ lại được trong két tương đương đúng 32 ly trà sữa cỡ lớn. Nếu giữ vững thêm một tuần nữa, tôi sẽ chính thức công nhận bạn là người quản lý tài chính đáng nể nhất nhà.",
          caughtReply: "Phát hiện có người lén đọc sổ kiểm kê trà sữa rồi viết thêm chú thích vào lề. Tôi đã đánh dấu lại."
        },
        ba: {
          id: "ba",
          name: "Ba",
          slug: "ba",
          filename: "ba_daiary.md",
          secretText: "Ba ít nói vậy thôi, nhưng mỗi lần thấy con giữ kỷ luật không phá két cả tuần, ba đều ghi nhận sự trưởng thành của con. Tiền bạc vững thì cuộc sống mới chủ động được.",
          caughtReply: "Ba thấy ghi chú của con ở cuối trang rồi. Cứ giữ nếp chi tiêu gọn gàng như vậy là tốt."
        },
        chong: {
          id: "chong",
          name: "Chồng",
          slug: "chong",
          filename: "chong_daiary.md",
          secretText: "Anh giữ két kỹ vậy là để hai đứa luôn có khoản dự phòng vững vàng cho những dự định lớn cuối năm. Thấy em cân đối được chi tiêu hằng ngày, anh rất tự hào.",
          caughtReply: "Em vừa đọc sổ của anh rồi ghi chú vào lề phải không? Tối nay hai đứa cùng giữ nhịp nhé."
        },
        ban_trai: {
          id: "ban_trai",
          name: "Bạn Trai",
          slug: "ban_trai",
          filename: "ban_trai_daiary.md",
          secretText: "Anh hay nhắc em giữ két vậy thôi, chứ cuối tháng mà em giữ được chuỗi xanh là anh đã đặt sẵn bàn tối cho hai đứa rồi đó.",
          caughtReply: "À ha, bắt quả tang đọc trộm nhật ký của anh còn để lại lời nhắn nha."
        },
        thu_ky: {
          id: "thu_ky",
          name: "Thư Ký",
          slug: "thu_ky",
          filename: "thu_ky_daiary.md",
          secretText: "Báo cáo nội bộ: tỷ lệ tuân thủ ngân sách của bạn trong tuần đạt mức tối ưu. Đề xuất duy trì kỷ luật thêm 14 ngày để nâng ngưỡng an toàn quỹ dự phòng.",
          caughtReply: "Tôi đã ghi nhận ghi chú phản hồi của bạn vào hồ sơ phiên kế tiếp."
        },
        meo_than_tai: {
          id: "meo_than_tai",
          name: "Mèo Thần Tài",
          slug: "meo_than_tai",
          filename: "meo_than_tai_daiary.md",
          secretText: "Meo! Giữ được két nguyên vẹn cả tuần là dấu hiệu tụ lộc rất tốt. Mèo đang ủ thêm vận may cho quỹ tiết kiệm của bạn đó.",
          caughtReply: "Meo meo! Bắt được người đọc lén sổ giữ lộc rồi nhé, mèo đã đánh dấu ghi chú lại rồi."
        }
      };

      const CHAR_ALIAS = {
        co_van_ai: "co_van",
        advisor: "co_van",
        ai_advisor: "co_van",
        wife: "vo",
        girlfriend: "ban_gai",
        mom: "me",
        duck: "con_vit",
        dad: "ba",
        husband: "chong",
        boyfriend: "ban_trai",
        secretary: "thu_ky",
        lucky_cat: "meo_than_tai"
      };

      function resolveCharId(raw) {
        if (!raw) return "vo";
        if (CHARACTERS[raw]) return raw;
        if (CHAR_ALIAS[raw]) return CHAR_ALIAS[raw];
        return "vo";
      }

      /* -------------------- 2. SIX AUTHENTIC HISTORICAL ENTRIES PER PERSONA -------------------- */
      function getHistoricalEntries(charId) {
        const cid = resolveCharId(charId);

        const PROSE = {
          vo: {
            d6: "Hôm nay là ngày thứ bảy liên tiếp chồng giữ nguyên Két Sắt mà không hề đụng vào nút mở khẩn cấp. Buổi trưa chỉ chi 38.000đ cho bữa cơm văn phòng quen thuộc, số dư Ví Hôm Nay vẫn còn rất thoáng. Nhìn thói quen tiêu dùng dần vào nề nếp như thế này, vợ thấy yên tâm hơn hẳn.",
            d5: "Buổi tối nhận được khoản lì xì Giáng sinh 300.000đ từ Mẹ gửi qua Zalo về Sacombank. Vợ nhắc chồng cứ giữ nguyên khoản này cho kế hoạch cuối năm, tránh để các chương trình giảm giá tháng 12 làm lung lay.",
            d4: "Chiều nay chồng suýt quét nhầm mã VietQR hoàn phí giả mạo Công ty TNHH Vàng Chanh trị giá 450.000đ. May mắn là Lá chắn AI chấm điểm rủi ro 94/100 và chặn giao dịch ngay lập tức. Một bài học rất rõ về việc kiểm tra kỹ nguồn nhận tiền.",
            d3: "Phát sinh một giao dịch mới 65.000đ tại Katinat Saigon Kafe. Khi vợ nhắn hỏi xác nhận, chồng trả lời là mua cà phê ngồi làm việc. Vợ đã lưu địa điểm này vào nhóm Ăn uống để các lần sau hệ thống tự động phân loại.",
            d2: "Đúng 22 giờ 30 phút, chồng nhắn xin mở két thêm 120.000đ để đặt đồ ăn đêm. Vợ từ chối thẳng vì vừa không tốt cho sức khỏe vừa phá vỡ hạn mức ngày. Hơi cứng rắn một chút nhưng sáng mai chồng sẽ thấy quyết định này hoàn toàn đúng.",
            d1: "Ngày đầu tiên hai vợ chồng lập cam kết chia đôi dòng tiền trên Momon: khóa 1.500.000đ vào Két Sắt, giữ lại 200.000đ cho Ví Hôm Nay. Để xem kỷ luật này duy trì được bao lâu."
          },
          ban_gai: {
            d6: "Tròn một tuần anh giữ chuỗi kỷ luật xanh mà không lần nào phá két. Hôm nay chi tiêu rất gọn gàng, buổi trưa ăn cơm tấm hết 38.000đ rồi thôi. Càng ngày em càng thấy anh kiểm soát tài chính chững chạc hơn nhiều.",
            d5: "Tối qua Mẹ nhắn Zalo gửi lì xì Noel sớm 300.000đ vào tài khoản Sacombank. Em nhắc nhẹ anh giữ lại khoản đó cho dịp lễ sắp tới thay vì tiêu vội vào mấy món đồ giảm giá trên mạng.",
            d4: "Hôm nay thực sự thót tim khi anh suýt chuyển 450.000đ vào mã QR giả mạo Công ty TNHH Vàng Chanh. Nhờ Lá chắn AI cảnh báo mức 94/100 và khóa thanh toán kịp thời nên không mất một đồng nào.",
            d3: "Thấy báo trừ 65.000đ ở Katinat Saigon Kafe — một quán chưa từng xuất hiện trong lịch sử. Em vừa hỏi thăm thì anh bảo mua cà phê cho tỉnh táo làm bài. Em đã lưu quán này vào mục Ăn uống rồi.",
            d2: "22:30 tối anh nhắn năn nỉ em mở két 120.000đ đặt gà rán ăn khuya. Em biết đó chỉ là cơn thèm nhất thời ban đêm nên kiên quyết không duyệt. Sáng mai dậy chắc chắn anh sẽ thấy nhẹ bụng và vui vì còn tiền.",
            d1: "Chính thức nhận nhiệm vụ giữ Két Sắt 1.500.000đ cho anh từ hôm nay. Mỗi ngày anh có đúng 200.000đ trong Ví Hôm Nay, muốn vượt hạn mức là phải qua vòng thương lượng với em trước."
          },
          me: {
            d6: "Vậy là tròn bảy ngày con giữ được nề nếp chi tiêu đều đặn, không ngày nào phải phá két giữa chừng. Trưa nay ăn uống đàng hoàng hết 38.000đ, cuối ngày vẫn còn dư. Mẹ thấy cách chia hai ví này rất hiệu quả.",
            d5: "Trời bắt đầu se lạnh nên mẹ gửi qua Zalo 300.000đ lì xì sớm vào thẻ Sacombank để con mua thêm đồ ấm hoặc ăn uống bồi bổ. Con nhớ cân đối chi tiêu cẩn thận dịp cuối năm.",
            d4: "Kẻ gian bây giờ lập mã chuyển khoản giả tinh vi quá, suýt chút nữa con mất 450.000đ cho cái tên Công ty TNHH Vàng Chanh. May ứng dụng phát hiện rủi ro 94/100 chặn lại kịp. Từ giờ cứ cẩn thận vẫn hơn.",
            d3: "Chiều thấy trừ 65.000đ ở tiệm Katinat lạ tên, mẹ hỏi thì con bảo mua nước ngồi học cùng bạn. Mẹ đã ghi lại vào mục Ăn uống trong sổ để lần sau tự động sắp xếp.",
            d2: "Hơn mười giờ rưỡi đêm con nhắn xin thêm 120.000đ đặt đồ ăn vặt. Mẹ không đồng ý đâu, ăn khuya vừa hại dạ dày vừa tốn kém. Đi ngủ sớm mai ăn sáng đàng hoàng sẽ tốt hơn nhiều.",
            d1: "Hôm nay con bắt đầu gửi 1.500.000đ vào két nhờ mẹ trông giúp, chỉ để 200.000đ tiêu trong ngày. Tập thói quen này từ sớm thì cuối tháng không bao giờ phải lo thiếu hụt."
          },
          co_van: {
            d6: "Hoàn tất chu kỳ 7 ngày liên tiếp tuân thủ hạn mức ngày và không kích hoạt giao thức Mở Két Khẩn Cấp. Giao dịch trưa nay (38.000đ) thuộc nhóm thiết yếu quen thuộc. Xu hướng tiết kiệm duy trì độ ổn định cao.",
            d5: "Ghi nhận dòng tiền vào +300.000đ từ kênh Zalo (Mẹ) đồng bộ trực tiếp vào sổ cái Sacombank. Đề xuất giữ nguyên tỷ lệ phân bổ két nhằm phòng ngừa hiệu ứng chi tiêu lễ hội tháng 12 (+34%).",
            d4: "Lá chắn AI Anti-Scam đã chặn thành công yêu cầu thanh toán VietQR 450.000đ tới Công ty TNHH Vàng Chanh với điểm rủi ro 94/100. Bảo toàn 100% số dư khả dụng.",
            d3: "Phát hiện đối tác chưa định danh: Katinat Saigon Kafe (65.000đ). Sau bước xác nhận ngữ cảnh qua hội thoại, hệ thống đã cập nhật khóa định danh vào bảng momon_known_merchants dưới danh mục Ăn uống.",
            d2: "Ghi nhận yêu cầu giải ngân ngoài hạn mức (+120.000đ) vào 22:30 cho mục đích ăn đêm. Hệ thống đánh giá đây là chi tiêu bốc đồng theo khung giờ (21:00 – 23:00) và từ chối mở két thành công.",
            d1: "Khởi tạo cấu trúc Thiết bị Cam kết Hai Ví (Dual-Wallet Commitment Device): 1.500.000đ lưu trữ tại Két Sắt, 200.000đ phân bổ vào Ví Hôm Nay. Bắt đầu thu thập dữ liệu hành vi."
          },
          con_vit: {
            d6: "Tròn 7 ngày bạn không đụng vào nút phá két. Trưa nay ăn cơm tấm hết 38.000đ — rất hợp lý, chưa tới giá một ly trà sữa cỡ lớn. Nếu cứ giữ phong độ này thì cuối tháng két sắt sẽ nặng trĩu.",
            d5: "Mẹ vừa chuyển 300.000đ lì xì Noel qua Zalo vào Sacombank, quy đổi nhanh ra được khoảng 6 ly trà sữa full topping. Khuyên thật lòng là nên để yên trong tài khoản, đừng vội đổi thành đồ ăn vặt.",
            d4: "Suýt chút nữa mất oan 450.000đ (tương đương 9 bữa ăn ngon) vào mã QR giả danh Công ty TNHH Vàng Chanh. May mà Lá chắn AI kịp báo đỏ 94/100 chặn đứng lại.",
            d3: "Hôm nay xuất hiện quán lạ Katinat Saigon Kafe trừ 65.000đ. Sau khi hỏi thăm thì biết bạn mua cà phê ngồi làm việc. Tôi đã ghi tên quán này vào sổ Ăn uống để lần sau tự nhận diện.",
            d2: "22 giờ 30 phút tối bạn nhắn đòi rút két 120.000đ mua đồ ăn đêm. Tôi từ chối ngay lập tức. Giờ đó đi ngủ là tiết kiệm được cả tiền lẫn công sức sáng mai hối hận.",
            d1: "Ngày đầu tiên tôi chính thức ngồi canh 1.500.000đ trong Két Sắt. Ví Hôm Nay có sẵn 200.000đ. Hãy xem bạn trụ được bao nhiêu ngày trước sức hấp dẫn của mấy đợt giảm giá."
          }
        };

        const p = PROSE[cid] || PROSE.vo;

        return [
          {
            id: "hist_06",
            date: "02.12.2026",
            time: "09:15",
            title: "Cột mốc bảy ngày giữ nguyên Két Sắt",
            stamp: { text: "KỶ LUẬT VÀNG", cls: "s-gold" },
            body: p.d6,
            hasSecret: true,
            clipping: {
              kind: "GIAO DỊCH QUEN THUỘC",
              title: "Cơm Tấm Sà Bì Chưởng",
              meta: "Vietcombank • Tự động phân loại: Ăn uống",
              amount: "-38.000đ"
            },
            telemetry: { trigger: "DAILY_STREAK_7D", engine: "MOMON CORE", context: "12 EVENTS", confidence: "0.97" }
          },
          {
            id: "hist_05",
            date: "01.12.2026",
            time: "21:40",
            title: "Khoản lì xì đầu tháng mười hai",
            stamp: { text: "KỶ LUẬT VÀNG", cls: "s-gold" },
            body: p.d5,
            clipping: {
              kind: "LIÊN THÔNG ZALO — SACOMBANK",
              title: "Mẹ gửi lì xì Giáng sinh",
              meta: "Cộng trực tiếp vào số dư Sacombank Pay",
              amount: "+300.000đ"
            },
            telemetry: { trigger: "CROSS_APP_SYNC", engine: "MOMON CORE", context: "9 EVENTS", confidence: "0.99" }
          },
          {
            id: "hist_04",
            date: "30.11.2026",
            time: "15:22",
            title: "Chặn đứng mã VietQR rủi ro cao",
            stamp: { text: "THOÁT BẪY SCAM", cls: "s-scam" },
            body: p.d4,
            clipping: {
              kind: "CẢNH BÁO AI ANTI-SCAM",
              title: "Công ty TNHH Vàng Chanh",
              meta: "ACB • Risk Score 94/100 • Đã chặn thanh toán",
              amount: "450.000đ"
            },
            telemetry: { trigger: "AI_SHIELD_INTERCEPT", engine: "MOMON CORE", context: "15 EVENTS", confidence: "0.99" }
          },
          {
            id: "hist_03",
            date: "29.11.2026",
            time: "16:08",
            title: "Tự học địa điểm mới: Katinat",
            stamp: { text: "TỰ ĐỘNG TỔNG HỢP", cls: "s-auto" },
            body: p.d3,
            clipping: {
              kind: "TRÍCH ĐOẠN HỘI THOẠI",
              title: "KATINAT SAIGON KAFE • -65.000đ • Tự động phân loại",
              meta: "Phản hồi của bạn: “Mua cà phê ngồi làm việc, lưu vào mục Ăn uống giúp nhé.”",
              amount: ""
            },
            telemetry: { trigger: "MERCHANT_LEARNED", engine: "MOMON CORE", context: "8 EVENTS", confidence: "0.95" }
          },
          {
            id: "hist_02",
            date: "27.11.2026",
            time: "22:36",
            title: "Cám dỗ chi tiêu khung giờ muộn",
            stamp: { text: "MỞ KÉT THÀNH CÔNG", cls: "s-warn" },
            body: p.d2,
            clipping: {
              kind: "THƯƠNG LƯỢNG MỞ KÉT",
              title: "Yêu cầu bổ sung 120.000đ lúc 22:30",
              meta: "Trạng thái: Đã từ chối để bảo vệ hạn mức ngày",
              amount: "0đ"
            },
            telemetry: { trigger: "IMPULSE_WINDOW_22H30", engine: "MOMON CORE", context: "11 EVENTS", confidence: "0.94" }
          },
          {
            id: "hist_01",
            date: "25.11.2026",
            time: "08:30",
            title: "Ngày đầu tiên thiết lập Két Sắt",
            stamp: { text: "KỶ LUẬT VÀNG", cls: "s-gold" },
            body: p.d1,
            clipping: {
              kind: "PHÂN BỔ QUỸ ĐẦU THÁNG",
              title: "Sacombank Pay → Hệ thống Hai Ví Momon",
              meta: "Ví Hôm Nay: 200.000đ • Két Sắt khóa: 1.500.000đ",
              amount: "1.700.000đ"
            },
            telemetry: { trigger: "VAULT_PACT_INIT", engine: "MOMON CORE", context: "6 EVENTS", confidence: "1.00" }
          }
        ];
      }

      /* -------------------- 3. PERSISTENT STATE GETTERS & SETTERS -------------------- */
      function getScheduleEnabled() {
        try { return localStorage.getItem(K_SCHED_ON) !== "0"; } catch (_) { return true; }
      }
      function setScheduleEnabled(on) {
        const flag = !!on;
        try { localStorage.setItem(K_SCHED_ON, flag ? "1" : "0"); } catch (_) {}
        broadcastSettings("schedule_enabled");
        return flag;
      }

      function getScheduleTime() {
        try {
          const t = localStorage.getItem(K_SCHED_TIME);
          return /^\d{2}:\d{2}$/.test(t || "") ? t : "22:00";
        } catch (_) { return "22:00"; }
      }
      function setScheduleTime(hhmm) {
        const clean = /^\d{2}:\d{2}$/.test(hhmm || "") ? hhmm : "22:00";
        try { localStorage.setItem(K_SCHED_TIME, clean); } catch (_) {}
        broadcastSettings("schedule_time");
        return clean;
      }

      function getLastAutoDate() {
        try { return localStorage.getItem(K_LAST_AUTO) || ""; } catch (_) { return ""; }
      }

      function isTelemetryOn() {
        try { return localStorage.getItem(K_TELEMETRY) === "1"; } catch (_) { return false; }
      }
      function setTelemetry(on) {
        const flag = !!on;
        try { localStorage.setItem(K_TELEMETRY, flag ? "1" : "0"); } catch (_) {}
        broadcastSettings("telemetry");
        return flag;
      }

      function getAIProvider() {
        try { return localStorage.getItem(K_PROVIDER) === "bedrock" ? "bedrock" : "local"; } catch (_) { return "local"; }
      }
      function setAIProvider(provider) {
        const val = provider === "bedrock" ? "bedrock" : "local";
        try { localStorage.setItem(K_PROVIDER, val); } catch (_) {}
        broadcastSettings("provider");
        return val;
      }

      function getActiveCharId() {
        try {
          const vc = JSON.parse(localStorage.getItem(K_CHAR) || "null");
          if (vc && vc.characterId) return resolveCharId(vc.characterId);
        } catch (_) {}
        try {
          const snap = JSON.parse(localStorage.getItem(K_SNAPSHOT) || "null");
          if (snap && snap.charId) return resolveCharId(snap.charId);
        } catch (_) {}
        return "vo";
      }
      function setActiveCharId(charId) {
        const cid = resolveCharId(charId);
        try {
          localStorage.setItem(K_CHAR, JSON.stringify({ characterId: cid, name: CHARACTERS[cid].name }));
        } catch (_) {}
        notifyAll({ reason: "char" });
        return cid;
      }

      function isSulking() {
        try { return Number(localStorage.getItem(K_SULKING) || "0") > Date.now(); } catch (_) { return false; }
      }
      function setSulkingSimulated(on) {
        try {
          if (on) {
            localStorage.setItem(K_SULKING, String(Date.now() + 30 * 24 * 60 * 60 * 1000));
            localStorage.setItem(K_TRUST, "0");
          } else {
            localStorage.removeItem(K_SULKING);
            localStorage.setItem(K_TRUST, "72");
          }
        } catch (_) {}
        notifyAll({ reason: "sulking" });
        return !!on;
      }

      function getTrustScore() {
        if (isSulking()) return 0;
        const clampTrust = (value) => {
          const score = Number(value);
          return Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : null;
        };
        try {
          const emRaw = JSON.parse(localStorage.getItem("momon_emotion_state") || "null");
          if (emRaw && typeof emRaw === "object") {
            const score = clampTrust(emRaw.trustScore != null ? emRaw.trustScore : emRaw.trust_score);
            if (score !== null) return score;
          }
        } catch (_) {}
        try {
          const emotion = window.MomonEmotion && typeof window.MomonEmotion.getState === "function"
            ? window.MomonEmotion.getState() : null;
          if (emotion) {
            const score = clampTrust(emotion.trust_score != null ? emotion.trust_score : emotion.trustScore);
            if (score !== null) return score;
          }
        } catch (_) {}
        try {
          const state = JSON.parse(localStorage.getItem("momon_app_state") || "null");
          if (state && typeof state === "object") {
            const score = clampTrust(state.trust_score != null ? state.trust_score : state.trustScore);
            if (score !== null) return score;
          }
        } catch (_) {}
        try {
          const ov = localStorage.getItem(K_TRUST);
          if (ov != null && ov !== "") {
            const score = clampTrust(ov);
            if (score !== null) return score;
          }
        } catch (_) {}
        return 70;
      }
      function setTrustScore(val) {
        const score = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
        try {
          if (score > 0 && isSulking()) localStorage.removeItem(K_SULKING);
          localStorage.setItem(K_TRUST, String(score));
        } catch (_) {}
        notifyAll({ reason: "trust" });
        return score;
      }

      function getWalletSnapshot() {
        const fallback = {
          allowance: isSulking() ? 1700000 : 200000,
          dailyCap: 200000,
          vaultLocked: isSulking() ? 0 : 1500000,
          totalBalance: 1700000,
          spentToday: 0,
          mood: isSulking() ? "crying" : "happy"
        };
        try {
          const st = JSON.parse(localStorage.getItem("momon_app_state") || "null");
          if (st && typeof st === "object" && !st._fresh) {
            const allowance = Number.isFinite(Number(st.wallet_allowance)) ? Number(st.wallet_allowance) : fallback.allowance;
            const vaultLocked = Number.isFinite(Number(st.vault_locked)) ? Number(st.vault_locked) : fallback.vaultLocked;
            const dailyCap = Number.isFinite(Number(st.daily_cap)) ? Number(st.daily_cap) : fallback.dailyCap;
            const spentToday = Number.isFinite(Number(st.spent_today)) ? Number(st.spent_today) : 0;
            return {
              allowance,
              dailyCap,
              vaultLocked,
              totalBalance: allowance + vaultLocked,
              spentToday,
              mood: fallback.mood
            };
          }
        } catch (_) {}
        try {
          const snap = JSON.parse(localStorage.getItem(K_SNAPSHOT) || "null");
          if (snap && typeof snap === "object") {
            const allowance = typeof snap.allowance === "number" ? snap.allowance : fallback.allowance;
            const vaultLocked = typeof snap.vaultLocked === "number" ? snap.vaultLocked : fallback.vaultLocked;
            return {
              allowance,
              dailyCap: typeof snap.dailyCap === "number" ? snap.dailyCap : fallback.dailyCap,
              vaultLocked,
              totalBalance: allowance + vaultLocked,
              spentToday: 0,
              mood: snap.mood || fallback.mood
            };
          }
        } catch (_) {}
        return fallback;
      }

      function getKnownMerchants() {
        const defaults = [
          { name: "Cơm Tấm Sà Bì Chưởng", category: "Ăn uống" },
          { name: "Circle K Quận 7", category: "Chợ - Siêu thị" },
          { name: "Trạm Xăng Petrolimex #14", category: "Di chuyển" },
          { name: "Katinat Saigon Kafe", category: "Ăn uống" }
        ];
        try {
          const raw = JSON.parse(localStorage.getItem(K_MERCHANTS) || "null");
          if (raw && typeof raw === "object") {
            const list = Object.keys(raw).map((k) => {
              const v = raw[k];
              const name = (typeof v === "object" && v.payee) ? v.payee : k.split("|")[0];
              const category = (typeof v === "object" && v.categoryLabel) ? v.categoryLabel : String(v);
              return { name, category };
            }).filter((x) => x.name);
            if (list.length) return list;
          }
        } catch (_) {}
        return defaults;
      }

      function getSynthesizedEntries() {
        try {
          const arr = JSON.parse(localStorage.getItem(K_SYNTH) || "[]");
          return Array.isArray(arr) ? arr : [];
        } catch (_) { return []; }
      }

      function getMarginNotesMap() {
        try {
          const obj = JSON.parse(localStorage.getItem(K_MARGIN) || "{}");
          return obj && typeof obj === "object" ? obj : {};
        } catch (_) { return {}; }
      }

      function getEntries(charId) {
        const cid = resolveCharId(charId || getActiveCharId());
        const synth = getSynthesizedEntries().filter((e) => !e.charId || e.charId === cid);
        return synth.concat(getHistoricalEntries(cid));
      }

      function getFilename(charId) {
        const cid = resolveCharId(charId || getActiveCharId());
        return CHARACTERS[cid].filename;
      }

      function getContextPayload(charId) {
        const cid = resolveCharId(charId || getActiveCharId());
        const snap = getWalletSnapshot();
        const merchants = getKnownMerchants();
        return {
          character_id: cid,
          character_name: CHARACTERS[cid].name,
          llm_engine: getAIProvider() === "bedrock" ? "AWS Bedrock Cloud" : "Momon Core",
          schedule_cron: getScheduleEnabled() ? getScheduleTime() : "DISABLED",
          wallet_allowance_vnd: snap.allowance,
          daily_cap_vnd: snap.dailyCap,
          vault_locked_vnd: snap.vaultLocked,
          trust_score_pct: getTrustScore(),
          vault_sulking_30d: isSulking(),
          learned_merchants_count: merchants.length,
          weakest_window: "21:00 - 23:00"
        };
      }

      /* -------------------- 4. MARGIN NOTES & CAUGHT READING EVENT -------------------- */
      function saveMarginNote(charId, entryId, text) {
        const clean = String(text || "").trim();
        if (!clean) return null;
        const cid = resolveCharId(charId || getActiveCharId());
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        const map = getMarginNotesMap();
        map[entryId] = { text: clean, time: timeStr, charId: cid, ts: Date.now() };
        try { localStorage.setItem(K_MARGIN, JSON.stringify(map)); } catch (_) {}

        const payload = {
          type: "MOMON_DAIARY_CAUGHT_READING",
          charId: cid,
          entryId,
          note: clean,
          replyPreview: CHARACTERS[cid].caughtReply
        };
        try { window.parent.postMessage(payload, "*"); } catch (_) {}
        try { if (window.top && window.top !== window.parent) window.top.postMessage(payload, "*"); } catch (_) {}
        notifyAll({ reason: "margin_note", payload });
        return map[entryId];
      }

      /* -------------------- 5. AUTONOMOUS AGENT SYNTHESIS & CRON SCHEDULER -------------------- */
      function perceiveContext(cid) {
        const snap = getWalletSnapshot();
        const trust = getTrustScore();
        const merchants = getKnownMerchants();
        const marginNotes = getMarginNotesMap();
        let appState = null;
        try { appState = JSON.parse(localStorage.getItem("momon_app_state") || "null"); } catch (_) {}
        const todayStr = new Date().toDateString();
        const rawHistory = (appState && Array.isArray(appState.history)) ? appState.history : [];
        const todayTx = rawHistory.filter(t => t && t.ts && new Date(t.ts).toDateString() === todayStr).slice(0, 8);
        const recentChat = (appState && Array.isArray(appState.chat))
          ? appState.chat.filter(m => m && m.kind === "text" && typeof m.text === "string").slice(-6)
              .map(m => ({ role: m.from === "user" ? "user" : "assistant", content: m.text.slice(0, 300) }))
          : [];
        const recentMargin = Object.keys(marginNotes).slice(-2).map(k => marginNotes[k] && marginNotes[k].text).filter(Boolean);
        return {
          cid,
          userName: (appState && appState.user && appState.user.name) || "bạn",
          snap,
          trust,
          merchants,
          todayTx,
          recentChat,
          recentMargin
        };
      }

      async function synthesizeNow(opts) {
        const options = opts || {};
        const trigger = options.trigger || "manual";
        const cid = resolveCharId(options.charId || getActiveCharId());
        const c = CHARACTERS[cid] || CHARACTERS.vo;
        const ctx = perceiveContext(cid);
        const snap = ctx.snap;
        const trust = ctx.trust;
        const sulking = options.forceVaultBreak ? true : isSulking();
        const merchants = ctx.merchants;
        const fmtVND = (n) => Math.max(0, Math.round(Number(n) || 0)).toLocaleString("vi-VN") + "đ";

        const now = new Date();
        const dateStr = `${String(now.getDate()).padStart(2, "0")}.${String(now.getMonth() + 1).padStart(2, "0")}.${now.getFullYear()}`;
        const isoDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

        let usedEngine = "LOCAL FALLBACK";
        let prose = "";

        // Step 2 (Reasoning): Call real /api/momon-llm with daiary_reflection event
        try {
          const marginNoteHint = ctx.recentMargin.length ? ` Ghi chú bên lề gần đây của chủ: ${ctx.recentMargin.join(" | ")}.` : "";
          const resp = await fetch("/api/momon-llm", {
            signal: AbortSignal.timeout(18000),
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: "",
              event: "daiary_reflection",
              context: {
                persona: cid,
                persona_name: c.name,
                user_name: ctx.userName,
                wallet_allowance: snap.allowance,
                vault_locked: snap.vaultLocked,
                total_balance: snap.totalBalance,
                daily_cap: snap.dailyCap,
                spent_today: snap.spentToday,
                emotion: sulking ? "crying" : trust >= 80 ? "happy" : "warning",
                local_time: now.toString(),
                history: ctx.todayTx.map(t => ({
                  payee: t.payee || "",
                  amount: Number(t.amount) || 0,
                  category: t.category || "other",
                  dir: t.dir || "out",
                  ts: t.ts || ""
                }))
              },
              messages: ctx.recentChat.concat(
                marginNoteHint ? [{ role: "user", content: marginNoteHint.slice(0, 300) }] : []
              ).slice(-12)
            })
          });
          if (resp.ok) {
            const data = await resp.json();
            if (data && typeof data.text === "string" && data.text.trim()) {
              prose = data.text.trim();
              usedEngine = "MOMON LLM (CLAUDE)";
            }
          }
        } catch (_) {}

        const isCron = trigger === "scheduled_cron";
        let stamp, title, clipping, isBroken = false, proposedAction = null;

        if (sulking) {
          isBroken = true;
          stamp = { text: "PHÁ KÉT KHẨN CẤP", cls: "s-broken" };
          title = isCron ? `Tổng kết tự động ${timeStr}: Cam kết đã bị phá vỡ` : "Ghi nhận phá két khẩn cấp";
          const brokenMap = {
            vo: `Hôm nay chồng đã chọn Mở Két Khẩn Cấp, rút toàn bộ ${fmtVND(snap.allowance)} ra ngoài. Điểm Uy Tín trở về 0%. Vợ sẽ tạm dừng việc giữ két trong 30 ngày để chồng tự cân đối lại kỷ luật chi tiêu.`,
            ban_gai: `Két Sắt hôm nay đã về 0đ sau khi anh bấm mở khẩn cấp. Điểm Uy Tín cũng trở về 0%. Em sẽ giữ đúng giao kèo không nhận giữ két trong 30 ngày tới.`,
            me: `Hôm nay con tự mở két khẩn cấp rút toàn bộ tiền ra. Mẹ không trách nhưng hơi tiếc cho chuỗi ngày kỷ luật vừa qua. Con tự quản lý trong 30 ngày tới để rút kinh nghiệm.`,
            co_van: `Ghi nhận sự kiện phá vỡ cam kết (Emergency Vault Break). Toàn bộ ${fmtVND(snap.allowance)} đã chuyển về ví tự do, Trust Score đặt về 0%. Kích hoạt chu kỳ đóng băng nhận giữ két 30 ngày.`,
            con_vit: `Bạn vừa phá két sắt khẩn cấp và rút toàn bộ ${fmtVND(snap.allowance)}. Điểm Uy Tín về 0%. Tôi tạm nghỉ việc trông két 30 ngày theo đúng thỏa thuận ban đầu.`,
            ba: `Hôm nay con tự mở két khẩn cấp rút ${fmtVND(snap.allowance)}. Ba ghi nhận sự cố này và tạm dừng giữ két 30 ngày để con tự rèn lại kỷ luật.`,
            chong: `Hôm nay em vừa bấm phá két khẩn cấp. Điểm Uy Tín về 0%, anh tạm ngưng giữ két 30 ngày để hai đứa nhìn lại kế hoạch chi tiêu.`,
            ban_trai: `Hôm nay em đã mở két khẩn cấp rút ${fmtVND(snap.allowance)}. Điểm Uy Tín về 0%, anh tạm dừng giữ két 30 ngày nhé.`,
            thu_ky: `Ghi nhận sự cố phá két khẩn cấp: giải ngân ${fmtVND(snap.allowance)}, Trust Score 0%. Tạm ngưng dịch vụ giữ két 30 ngày.`,
            meo_than_tai: `Meo... Bạn vừa phá két khẩn cấp rút ${fmtVND(snap.allowance)}. Điểm Uy Tín về 0%, mèo tạm nghỉ giữ lộc 30 ngày nhé.`
          };
          if (!prose) prose = brokenMap[cid] || brokenMap.vo;
          clipping = {
            kind: isCron ? "TỰ ĐỘNG TỔNG HỢP (CRON)" : "BIẾN ĐỘNG KÉT SẮT",
            title: "Mở Két Khẩn Cấp • Trust Score 0%",
            meta: "Kích hoạt chế độ tạm ngừng giữ két 30 ngày",
            amount: fmtVND(snap.allowance)
          };
        } else {
          const pct = Math.round((snap.allowance / Math.max(1, snap.dailyCap)) * 100);
          stamp = isCron
            ? { text: "TỰ ĐỘNG TỔNG HỢP", cls: "s-auto" }
            : pct >= 40 ? { text: "KỶ LUẬT VÀNG", cls: "s-gold" } : { text: "MỞ KÉT THÀNH CÔNG", cls: "s-warn" };
          title = isCron
            ? `Nhật ký định kỳ lúc ${timeStr}`
            : `Tổng kết nhanh lúc ${timeStr}`;

          const normalMap = {
            vo: `Ghi nhận cuối ngày lúc ${timeStr}: Ví Hôm Nay còn ${fmtVND(snap.allowance)} (${pct}% hạn mức), Két Sắt giữ nguyên ${fmtVND(snap.vaultLocked)}. Sổ tay đã ghi nhớ ${merchants.length} địa điểm chi tiêu quen thuộc và Điểm Uy Tín hiện đạt ${trust}%.`,
            ban_gai: `Tổng kết nhẹ lúc ${timeStr}: Ví Hôm Nay của anh vẫn còn ${fmtVND(snap.allowance)} và Két Sắt khóa an toàn ${fmtVND(snap.vaultLocked)}. Điểm Uy Tín đang ở mức ${trust}%, rất đáng khen.`,
            me: `Ghi sổ lúc ${timeStr}: Hôm nay con tiêu khá chừng mực, ví ngày còn ${fmtVND(snap.allowance)}, phần tiết kiệm trong két vẫn giữ đủ ${fmtVND(snap.vaultLocked)}. Điểm uy tín đạt ${trust}%, mẹ yên tâm rồi.`,
            co_van: `Bản ghi phản tư lúc ${timeStr}: Ví Hôm Nay duy trì ${fmtVND(snap.allowance)} (${pct}%), Két Sắt bảo toàn ${fmtVND(snap.vaultLocked)}, Trust Score ${trust}%. Bộ nhớ dài hạn đồng bộ ${merchants.length} đối tác tự học.`,
            con_vit: `Kiểm kê lúc ${timeStr}: Ví Hôm Nay còn ${fmtVND(snap.allowance)}, Két Sắt còn nguyên ${fmtVND(snap.vaultLocked)}. Tôi đã nhớ mặt ${merchants.length} quán quen và ghi nhận Điểm Uy Tín ${trust}%.`,
            ba: `Sổ tay lúc ${timeStr}: Ví Hôm Nay còn ${fmtVND(snap.allowance)}, Két Sắt vẫn nguyên ${fmtVND(snap.vaultLocked)}. Điểm Uy Tín đạt ${trust}%, giữ nếp như vậy là tốt.`,
            chong: `Tổng kết lúc ${timeStr}: Ví Hôm Nay của em còn ${fmtVND(snap.allowance)}, quỹ trong két giữ vững ${fmtVND(snap.vaultLocked)}. Điểm Uy Tín đạt ${trust}%.`,
            ban_trai: `Ghi chú lúc ${timeStr}: Ví Hôm Nay còn ${fmtVND(snap.allowance)} và két vẫn khóa đẹp ${fmtVND(snap.vaultLocked)}. Uy tín ${trust}%, giữ vững phong độ nhé.`,
            thu_ky: `Báo cáo lúc ${timeStr}: Ví khả dụng ${fmtVND(snap.allowance)} (${pct}% hạn mức), Két Sắt ${fmtVND(snap.vaultLocked)}, Trust Score ${trust}%. Đã đồng bộ ${merchants.length} đối tác quen.`,
            meo_than_tai: `Kiểm lộc lúc ${timeStr}: Ví ngày còn ${fmtVND(snap.allowance)}, Két Sắt giữ trọn ${fmtVND(snap.vaultLocked)}. Uy tín ${trust}%, lộc vẫn đang tụ rất đều.`
          };
          if (!prose) prose = normalMap[cid] || normalMap.vo;
          clipping = {
            kind: isCron ? `AGENT CRON • ${getScheduleTime()}` : "SỔ CÁI MOMON",
            title: `Ví Hôm Nay còn ${fmtVND(snap.allowance)} (${pct}%)`,
            meta: `Két Sắt: ${fmtVND(snap.vaultLocked)} • ${ctx.todayTx.length} GD hôm nay • ${merchants.length} quán quen`,
            amount: `Uy tín ${trust}%`
          };
          // Step 3 (Action Proposal): Suggest sweeping 50% surplus to Vault when wallet >= 50k
          const sweepAmt = Math.floor((snap.allowance * 0.5) / 10000) * 10000;
          if (sweepAmt >= 20000) {
            proposedAction = {
              type: "sweep_to_vault",
              amount: sweepAmt,
              label: `Cất ${fmtVND(sweepAmt)} dư vào Két sắt`,
              done: false
            };
          }
        }

        const entry = {
          id: "synth_" + Date.now(),
          charId: cid,
          date: dateStr,
          time: timeStr,
          title,
          stamp,
          body: prose,
          clipping,
          proposedAction,
          isBroken,
          isFresh: true,
          telemetry: {
            trigger: isCron ? "SCHEDULED_CRON" : "MANUAL_SYNTHESIS",
            engine: usedEngine,
            context: `${ctx.todayTx.length} TX_TODAY • ${ctx.recentChat.length} CHAT • ${merchants.length} MERCHANTS`,
            steps: "Perceive -> Reason -> Plan -> Act",
            confidence: usedEngine.includes("LLM") ? "0.96" : "0.85"
          }
        };

        const list = [entry].concat(getSynthesizedEntries()).slice(0, 20);
        try { localStorage.setItem(K_SYNTH, JSON.stringify(list)); } catch (_) {}
        if (isCron) {
          try { localStorage.setItem(K_LAST_AUTO, isoDay); } catch (_) {}
        }

        const msg = { type: "MOMON_DAIARY_AUTO_WRITTEN", entry, trigger, engine: usedEngine };
        try { window.parent.postMessage(msg, "*"); } catch (_) {}
        try { if (window.top && window.top !== window.parent) window.top.postMessage(msg, "*"); } catch (_) {}
        window.dispatchEvent(new CustomEvent("momon-daiary-updated", { detail: msg }));
        notifyAll({ reason: "synthesized", entry, trigger, engine: usedEngine });
        return entry;
      }

      function executeEntryAction(entryId) {
        const list = getSynthesizedEntries();
        const entry = list.find(e => e && e.id === entryId);
        if (!entry || !entry.proposedAction || entry.proposedAction.done) return { ok: false };
        const amt = Math.max(0, Math.round(Number(entry.proposedAction.amount) || 0));
        if (!amt) return { ok: false };
        try {
          const parentApp = window.parent && window.parent !== window ? window.parent : null;
          if (parentApp && typeof parentApp.commitLedgerChange === "function") {
            parentApp.commitLedgerChange({
              amount: amt, mode: "internal", dir: "out",
              payee: "Agent dAIary cất phần dư vào Két", category: "save", status: "internal"
            });
          } else {
            const st = JSON.parse(localStorage.getItem("momon_app_state") || "null");
            if (st && typeof st === "object" && Number(st.wallet_allowance) >= amt) {
              st.wallet_allowance = Number(st.wallet_allowance) - amt;
              st.vault_locked = Number(st.vault_locked || 0) + amt;
              st.total_balance = st.wallet_allowance + st.vault_locked;
              st.history = Array.isArray(st.history) ? st.history : [];
              st.history.unshift({
                id: "daiary_" + Date.now(), ts: new Date().toISOString(),
                payee: "Agent dAIary cất phần dư vào Két", category: "save",
                dir: "internal", amount: amt, status: "internal"
              });
              localStorage.setItem("momon_app_state", JSON.stringify(st));
            }
          }
        } catch (_) { return { ok: false }; }
        entry.proposedAction.done = true;
        try { localStorage.setItem(K_SYNTH, JSON.stringify(list)); } catch (_) {}
        notifyAll({ reason: "action_executed", entryId, amount: amt });
        return { ok: true, amount: amt };
      }

      function startScheduler() {
        if (schedulerTimer) return;
        schedulerTimer = setInterval(() => {
          if (!getScheduleEnabled()) return;
          const now = new Date();
          const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
          const isoDay = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
          if (hhmm === getScheduleTime() && getLastAutoDate() !== isoDay) {
            synthesizeNow({ trigger: "scheduled_cron" });
          }
        }, 15000);
      }

      /* -------------------- 6. MARKDOWN EXPORTER ({slug}_daiary.md) -------------------- */
      function generateMarkdown(charId) {
        const cid = resolveCharId(charId || getActiveCharId());
        const c = CHARACTERS[cid];
        const entries = getEntries(cid);
        const notesMap = getMarginNotesMap();
        const telemetryOn = isTelemetryOn();
        const ctx = getContextPayload(cid);
        const merchants = getKnownMerchants();
        const lines = [];

        if (telemetryOn) {
          lines.push("---");
          lines.push(`character: "${c.name}"`);
          lines.push(`character_id: "${cid}"`);
          lines.push(`schedule_cron: "${ctx.schedule_cron}"`);
          lines.push(`llm_engine: "${ctx.llm_engine}"`);
          lines.push(`trust_score: ${ctx.trust_score_pct}%`);
          lines.push(`telemetry_mode: true`);
          lines.push(`exported_at: "${new Date().toISOString()}"`);
          lines.push("---", "");
        }

        lines.push(`# Momon dAIary — Nhật ký của ${c.name}`);
        lines.push("");

        entries.forEach((e) => {
          lines.push(`## ${e.date} — ${e.time} | ${e.title}`);
          lines.push(`- Trạng thái: ${e.stamp.text}`);
          if (telemetryOn && e.telemetry) {
            lines.push(`- Metadata: \`TRIGGER: ${e.telemetry.trigger} | ENGINE: ${e.telemetry.engine} | CONTEXT: ${e.telemetry.context} | CONFIDENCE: ${e.telemetry.confidence}\``);
          }
          lines.push("");
          lines.push(e.body);
          lines.push("");
          if (e.clipping) {
            lines.push(`> [${e.clipping.kind}] ${e.clipping.title} — ${e.clipping.meta}${e.clipping.amount ? " (" + e.clipping.amount + ")" : ""}`);
            lines.push("");
          }
          if (e.hasSecret) {
            if (ctx.trust_score_pct >= 80) {
              lines.push(`> [Tâm sự đã mở khóa — Uy tín ${ctx.trust_score_pct}%] ${c.secretText}`);
            } else {
              lines.push(`> [Tâm sự đang khóa — Cần Điểm Uy Tín tối thiểu 80%]`);
            }
            lines.push("");
          }
          const note = notesMap[e.id];
          if (note && note.text) {
            lines.push(`*Ghi chú bên lề (${note.time}):* "${note.text}"`);
            lines.push("");
          }
          lines.push("---", "");
        });

        if (telemetryOn) {
          lines.push("## Agent Behavioral Profile");
          lines.push("");
          lines.push("| Chỉ số hành vi | Giá trị |");
          lines.push("| :--- | :--- |");
          lines.push(`| Động cơ LLM | ${ctx.llm_engine} |`);
          lines.push(`| Lịch chạy Cron | ${ctx.schedule_cron} |`);
          lines.push(`| Điểm Uy Tín | ${ctx.trust_score_pct}% |`);
          lines.push(`| Khung giờ yếu lòng | ${ctx.weakest_window} |`);
          lines.push(`| Số quán đã tự học | ${merchants.length} |`);
          lines.push(`| Tổng ký ức đã lưu | ${entries.length} |`);
          lines.push("");
        }

        return lines.join("\n");
      }

      function downloadMarkdown(charId) {
        const cid = resolveCharId(charId || getActiveCharId());
        const filename = getFilename(cid);
        const content = generateMarkdown(cid);
        try {
          const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1200);
        } catch (_) {}
        notifyAll({ reason: "downloaded", filename });
        return filename;
      }

      /* -------------------- 7. APPLE iOS SETTINGS-NATIVE CARD (mountSettingsCard) -------------------- */
      const SETTINGS_CSS = `
        .mdai-ios-card {
          background: #FFFFFF;
          border-radius: 16px;
          border: 1px solid #E5E7EB;
          overflow: hidden;
          font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
          color: #18181B;
        }
        .mdai-sec-hdr {
          padding: 10px 14px 6px;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #71717A;
          background: #FAFAFA;
          border-bottom: 1px solid #F4F4F5;
        }
        .mdai-row {
          padding: 11px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border-bottom: 1px solid #E5E7EB;
        }
        .mdai-row:last-child { border-bottom: 0; }
        .mdai-row-title {
          font-size: 13px;
          font-weight: 600;
          color: #18181B;
          line-height: 1.3;
        }
        .mdai-row-sub {
          font-size: 11px;
          color: #71717A;
          margin-top: 2px;
          line-height: 1.35;
        }
        .mdai-sw {
          position: relative;
          width: 46px;
          height: 27px;
          border-radius: 999px;
          border: 0;
          background: #E4E4E7;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.2s ease;
        }
        .mdai-sw.on { background: #34C759; }
        .mdai-sw::after {
          content: "";
          position: absolute;
          top: 2px;
          left: 2px;
          width: 23px;
          height: 23px;
          border-radius: 50%;
          background: #FFFFFF;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .mdai-sw.on::after { transform: translateX(19px); }
        .mdai-time-pill {
          font-family: "JetBrains Mono", ui-monospace, monospace;
          font-size: 13px;
          font-weight: 600;
          color: #18181B;
          background: #F4F4F5;
          border: 1px solid #E4E4E7;
          border-radius: 8px;
          padding: 5px 10px;
          outline: none;
          cursor: pointer;
        }
        .mdai-time-pill:focus { border-color: #9D2B5C; background: #FFFFFF; }
        .mdai-run-btn {
          width: 100%;
          border: 0;
          background: transparent;
          padding: 11px 14px;
          text-align: left;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 600;
          color: #9D2B5C;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: background 0.15s ease;
        }
        .mdai-run-btn:hover { background: #FDF9FA; }
        .mdai-run-btn:disabled { opacity: 0.6; cursor: wait; }
        .mdai-run-status {
          font-family: "JetBrains Mono", monospace;
          font-size: 10.5px;
          color: #71717A;
        }
        .mdai-drawer {
          max-height: 0;
          opacity: 0;
          overflow: hidden;
          transition: max-height 0.3s ease, opacity 0.24s ease;
          background: #FAFAFA;
        }
        .mdai-drawer.open {
          max-height: 280px;
          opacity: 1;
          border-top: 1px solid #E5E7EB;
        }
        .mdai-metric-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
          padding: 12px 14px 8px;
        }
        .mdai-metric-box {
          background: #FFFFFF;
          border: 1px solid #E5E7EB;
          border-radius: 10px;
          padding: 8px 10px;
        }
        .mdai-metric-k {
          font-size: 9.5px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #71717A;
        }
        .mdai-metric-v {
          font-family: "JetBrains Mono", monospace;
          font-size: 12px;
          font-weight: 600;
          color: #18181B;
          margin-top: 2px;
        }
        .mdai-drawer-note {
          padding: 0 14px 12px;
          font-size: 11px;
          color: #71717A;
          line-height: 1.45;
        }
      `;

      function ensureSettingsCSS() {
        if (document.getElementById("momon-daiary-settings-css")) return;
        const st = document.createElement("style");
        st.id = "momon-daiary-settings-css";
        st.textContent = SETTINGS_CSS;
        document.head.appendChild(st);
      }

      function mountSettingsCard(containerEl) {
        ensureSettingsCSS();
        if (!containerEl) return null;

        const card = document.createElement("div");
        card.className = "mdai-ios-card";
        card.innerHTML = `
          <!-- Section A: Agent Cron Scheduler -->
          <div class="mdai-sec-hdr">Lịch tự động viết nhật ký (Agent Cron)</div>
          <div class="mdai-row">
            <div>
              <div class="mdai-row-title">Tự động tổng hợp mỗi ngày</div>
              <div class="mdai-row-sub">Nhân vật tự gọi LLM tổng kết sổ cái và hội thoại</div>
            </div>
            <button type="button" class="mdai-sw" id="mdai-sw-cron" aria-label="Bật tắt tự động viết nhật ký"></button>
          </div>
          <div class="mdai-row" id="mdai-row-time">
            <div>
              <div class="mdai-row-title">Giờ viết nhật ký</div>
              <div class="mdai-row-sub" id="mdai-engine-sub">Tự gọi LLM: Momon Core</div>
            </div>
            <input type="time" class="mdai-time-pill" id="mdai-time-input" value="22:00" aria-label="Chọn giờ viết nhật ký" />
          </div>
          <div class="mdai-row" style="padding:0">
            <button type="button" class="mdai-run-btn" id="mdai-btn-sim-cron">
              <span id="mdai-run-label">Mô phỏng tới giờ viết (Chạy Agent ngay)</span>
              <span class="mdai-run-status" id="mdai-run-status"></span>
            </button>
          </div>

          <!-- Section B: Agent Telemetry -->
          <div class="mdai-sec-hdr" style="border-top:1px solid #E5E7EB">Thông số kỹ thuật Nhật ký Agent</div>
          <div class="mdai-row">
            <div>
              <div class="mdai-row-title">Hiển thị thông số Agent</div>
              <div class="mdai-row-sub">Mở tab Bộ Nhớ Agent và khối YAML khi xuất tệp</div>
            </div>
            <button type="button" class="mdai-sw" id="mdai-sw-tel" aria-label="Bật tắt thông số Agent"></button>
          </div>
          <div class="mdai-drawer" id="mdai-tel-drawer">
            <div class="mdai-metric-grid" id="mdai-metric-grid"></div>
            <div class="mdai-drawer-note">
              Khi bật, dAIary hiển thị thêm tab Bộ Nhớ Agent, dòng metadata dưới mỗi trang và tự động đính kèm YAML Telemetry vào tệp <code>.md</code> tải xuống.
            </div>
          </div>
        `;
        containerEl.innerHTML = "";
        containerEl.appendChild(card);

        const swCron = card.querySelector("#mdai-sw-cron");
        const rowTime = card.querySelector("#mdai-row-time");
        const timeInput = card.querySelector("#mdai-time-input");
        const engineSub = card.querySelector("#mdai-engine-sub");
        const btnRun = card.querySelector("#mdai-btn-sim-cron");
        const runLabel = card.querySelector("#mdai-run-label");
        const runStatus = card.querySelector("#mdai-run-status");
        const swTel = card.querySelector("#mdai-sw-tel");
        const drawer = card.querySelector("#mdai-tel-drawer");
        const grid = card.querySelector("#mdai-metric-grid");

        function render() {
          const cronOn = getScheduleEnabled();
          const cronTime = getScheduleTime();
          const telOn = isTelemetryOn();
          const ctx = getContextPayload();
          const entriesCount = getEntries().length;

          swCron.classList.toggle("on", cronOn);
          rowTime.style.display = cronOn ? "flex" : "none";
          if (timeInput.value !== cronTime) timeInput.value = cronTime;
          engineSub.textContent = `Tự gọi LLM: ${ctx.llm_engine}`;

          swTel.classList.toggle("on", telOn);
          drawer.classList.toggle("open", telOn);

          grid.innerHTML = `
            <div class="mdai-metric-box">
              <div class="mdai-metric-k">Ký ức đã lưu</div>
              <div class="mdai-metric-v">${entriesCount} trang</div>
            </div>
            <div class="mdai-metric-box">
              <div class="mdai-metric-k">Quán đã tự học</div>
              <div class="mdai-metric-v">${ctx.learned_merchants_count} địa điểm</div>
            </div>
            <div class="mdai-metric-box">
              <div class="mdai-metric-k">Giờ chạy Cron</div>
              <div class="mdai-metric-v">${cronOn ? cronTime : "Đang tắt"}</div>
            </div>
            <div class="mdai-metric-box">
              <div class="mdai-metric-k">Động cơ LLM</div>
              <div class="mdai-metric-v">${ctx.llm_engine}</div>
            </div>
          `;
        }

        swCron.addEventListener("click", () => setScheduleEnabled(!getScheduleEnabled()));
        timeInput.addEventListener("change", () => setScheduleTime(timeInput.value));
        swTel.addEventListener("click", () => setTelemetry(!isTelemetryOn()));

        btnRun.addEventListener("click", async () => {
          btnRun.disabled = true;
          runLabel.textContent = "Đang tổng hợp ngữ cảnh & gọi LLM...";
          runStatus.textContent = "";
          try {
            await new Promise((r) => setTimeout(r, 480));
            const entry = await synthesizeNow({ trigger: "scheduled_cron" });
            runLabel.textContent = "Mô phỏng tới giờ viết (Chạy Agent ngay)";
            runStatus.textContent = `Xong ${entry.time} • ${entry.telemetry.engine}`;
          } finally {
            btnRun.disabled = false;
          }
        });

        const unsub = onChange(render);
        render();
        return { refresh: render, destroy: () => { unsub(); card.remove(); } };
      }

      /* -------------------- 8. SYNC & EVENTS -------------------- */
      function notifyAll(meta) {
        listeners.forEach((fn) => { try { fn(meta || {}); } catch (_) {} });
      }

      function broadcastSettings(reason) {
        notifyAll({ reason });
        const msg = {
          type: "MOMON_DAIARY_SETTINGS_CHANGED",
          scheduleEnabled: getScheduleEnabled(),
          scheduleTime: getScheduleTime(),
          telemetry: isTelemetryOn(),
          provider: getAIProvider()
        };
        try { window.parent.postMessage(msg, "*"); } catch (_) {}
        try { if (window.top && window.top !== window.parent) window.top.postMessage(msg, "*"); } catch (_) {}
      }

      function onChange(cb) {
        if (typeof cb !== "function") return () => {};
        listeners.add(cb);
        return () => listeners.delete(cb);
      }

      window.addEventListener("storage", (e) => {
        if ([K_SCHED_ON, K_SCHED_TIME, K_LAST_AUTO, K_TELEMETRY, K_SYNTH, K_MARGIN, K_SNAPSHOT, K_MERCHANTS, K_PROVIDER, K_SULKING, K_CHAR, K_TRUST].includes(e.key)) {
          notifyAll({ reason: "storage", key: e.key });
        }
      });

      window.addEventListener("message", (e) => {
        const d = e && e.data;
        if (!d || typeof d !== "object") return;
        if (d.type === "MOMON_DAIARY_SETTINGS_CHANGED") {
          if (typeof d.scheduleEnabled === "boolean") try { localStorage.setItem(K_SCHED_ON, d.scheduleEnabled ? "1" : "0"); } catch (_) {}
          if (d.scheduleTime) try { localStorage.setItem(K_SCHED_TIME, d.scheduleTime); } catch (_) {}
          if (typeof d.telemetry === "boolean") try { localStorage.setItem(K_TELEMETRY, d.telemetry ? "1" : "0"); } catch (_) {}
          if (d.provider) try { localStorage.setItem(K_PROVIDER, d.provider === "bedrock" ? "bedrock" : "local"); } catch (_) {}
          notifyAll({ reason: "message_settings" });
        } else if (d.type === "MOMON_WIDGET_SYNC_STATE" && d.snapshot) {
          try { localStorage.setItem(K_SNAPSHOT, JSON.stringify(d.snapshot)); } catch (_) {}
          notifyAll({ reason: "message_snapshot" });
        }
      });

      window.MomonDaiary = {
        CHARACTERS,
        resolveCharId,
        getScheduleEnabled,
        setScheduleEnabled,
        getScheduleTime,
        setScheduleTime,
        getLastAutoDate,
        isTelemetryOn,
        setTelemetry,
        getAIProvider,
        setAIProvider,
        getActiveCharId,
        setActiveCharId,
        isSulking,
        setSulkingSimulated,
        getTrustScore,
        setTrustScore,
        getWalletSnapshot,
        getKnownMerchants,
        getEntries,
        getMarginNotesMap,
        saveMarginNote,
        getFilename,
        getContextPayload,
        synthesizeNow,
        executeEntryAction,
        startScheduler,
        generateMarkdown,
        downloadMarkdown,
        mountSettingsCard,
        onChange
      };

      // Auto-start lightweight background cron checker
      startScheduler();
    })();
  