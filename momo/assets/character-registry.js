/**
 * ============================================================================
 * MOMON CHARACTER ENGINE v2.0 (character-registry.js)
 * Expressive Duolingo/Live2D-grade 2D Vector SVG + 60fps GSAP 3 Skeletal Rig
 *
 * Compatible Drop-in Replacement for:
 *  - window.VaultMateCharacters { list, byId, renderSVG, getAvatarSVG, getAvatarDataURL }
 *  - window.MomonCharacterRig / window.VaultPickerRig (Unified 220x220 Rig)
 *  - Preserves window.VaultCharacterRig.moodFromRatio if already loaded,
 *    and exposes static moodFromRatio on MomonCharacterRig / VaultPickerRig.
 * ============================================================================
 */
(function () {
  "use strict";

  /* ==========================================================================
   * 1. CHARACTER METADATA + PERSONALITY KINEMATICS PROFILES (10 ROLES)
   * ========================================================================== */
  const CHARACTERS = [
    {
      id: "ban_gai",
      name: "Bạn Gái",
      role: "Người yêu giữ két",
      tag: "Ngọt ngào • Nhắc khéo",
      desc: "Nhẹ nhàng nhắc nhở mỗi khi bạn định chốt đơn quá tay.",
      skinTone: "#F9B4B4",
      earInner: "#EA818E",
      irisColor: "#581C87",
      profile: {
        tempo: 1.0,
        bounce: 1.15,
        style: "affectionate", // Bouncy hop, heart sparkle, pouting cheek shake
        happyArmL: [32, 60],
        happyArmR: [-32, -60]
      },
      theme: {
        accent: "#D82D8B",
        bgHappy: "linear-gradient(175deg, #FCE7F3 0%, #FFF1F7 48%, #FDF2F8 100%)",
        chipBg: "#FCE7F3",
        chipText: "#A50064",
        avatarBg: "#FDF2F8",
        spotlight: "rgba(216, 45, 139, 0.24)"
      },
      dialogues: {
        happy: [
          "Hôm nay xài khéo quá nha anh! Cứ thế phát huy nhé!",
          "Ví còn dày cộm luôn, cuối tuần tụi mình đi ăn ngon nha!",
          "Anh giữ hạn mức giỏi ghê, em tặng 10 điểm luôn đó!"
        ],
        warning: [
          "Khoan chốt đơn đã anh ơi, nhìn thanh hạn mức kìa!",
          "Ê ê bớt trà sữa lại chút nha, sắp chạm mức vàng rồi đó!",
          "Mua món này có thật sự cần không đó? Suy nghĩ 5 giây nha!"
        ],
        angry: [
          "Trời ơi mới nửa ngày mà sắp bay sạch hạn mức rồi hả?!",
          "Hừm! Đã dặn giữ ví kỹ rồi mà anh cứ vung tay hoài!",
          "Không mở két thêm đâu nha, cất điện thoại ngay đi anh!"
        ],
        crying: [
          "Huhu hết sạch tiền hôm nay rồi, tối nay ăn mì gói nha...",
          "Anh tiêu lố làm két của tụi mình buồn thiu luôn rồi nè!",
          "Huhu mai nhớ tiêu chậm lại nha, đừng làm em lo nữa..."
        ]
      }
    },
    {
      id: "vo",
      name: "Vợ",
      role: "Nóc nhà giữ chìa khóa",
      tag: "Kỷ luật 5/5 • Giữ két chặt",
      desc: "Sắc sảo, kiểm duyệt gắt gao từng khoản chi bất thường.",
      skinTone: "#F7B7B2",
      earInner: "#E48484",
      irisColor: "#4C0519",
      profile: {
        tempo: 1.08,
        bounce: 0.9,
        style: "authoritative", // Confident sway, impatient foot tap in warning, fierce stomp
        happyArmL: [24, 44],
        happyArmR: [-24, -44]
      },
      theme: {
        accent: "#BE185D",
        bgHappy: "linear-gradient(175deg, #FFE4E6 0%, #FFF1F2 50%, #FCE7F3 100%)",
        chipBg: "#FFE4E6",
        chipText: "#9F1239",
        avatarBg: "#FFF1F2",
        spotlight: "rgba(190, 24, 93, 0.24)"
      },
      dialogues: {
        happy: [
          "Ngoan lắm ông xã! Chi tiêu chuẩn chỉnh thế này mới yên tâm.",
          "Hạn mức còn dư nhiều đấy, cuối tháng vợ thưởng nóng cho!",
          "Tiết kiệm được một khoản kha khá rồi, xuất sắc!"
        ],
        warning: [
          "Khoản này hơi lạ nha anh, giải trình rõ xem nào?",
          "Còn chưa tới nửa hạn mức đâu, cân nhắc kỹ trước khi chuyển!",
          "Đừng tưởng vợ không để ý mấy đơn hàng lặt vặt của anh nha!"
        ],
        angry: [
          "Anh định chuyển khoản đi đâu mà nhiều thế hả?! Dừng lại ngay!",
          "Chìa khóa két vợ cầm, xin thêm vô lý là miễn bàn nhé!",
          "Báo động đỏ rồi đó ông xã, khóa app mua sắm lại ngay!"
        ],
        crying: [
          "Bao nhiêu công vợ gom góp tiết kiệm mà anh tiêu sạch trơn...",
          "Huhu ví về 0 rồi kìa, anh không thương cái két này sao...",
          "Tháng này hụt mục tiêu tiết kiệm mất rồi, buồn quá đi..."
        ]
      }
    },
    {
      id: "me",
      name: "Mẹ",
      role: "Người mẹ tâm lý",
      tag: "Ấm áp • Tiết kiệm chuẩn",
      desc: "Luôn dặn dò ăn uống đủ chất nhưng tuyệt đối tránh lừa đảo.",
      skinTone: "#F6B8AC",
      earInner: "#E08A7C",
      irisColor: "#134E4A",
      profile: {
        tempo: 0.85,
        bounce: 0.72,
        style: "warm", // Gentle nurturing sway, comforting nods
        happyArmL: [18, 36],
        happyArmR: [-18, -36]
      },
      theme: {
        accent: "#0D9488",
        bgHappy: "linear-gradient(175deg, #CCFBF1 0%, #F0FDFA 50%, #ECFDF5 100%)",
        chipBg: "#CCFBF1",
        chipText: "#115E59",
        avatarBg: "#F0FDFA",
        spotlight: "rgba(13, 148, 136, 0.22)"
      },
      dialogues: {
        happy: [
          "Con mẹ giỏi quá, biết tự lo chi tiêu gọn gàng rồi đó!",
          "Tiền mẹ giữ hộ vẫn còn nguyên vẹn, cứ ăn uống đàng hoàng nha con.",
          "Thấy con chi tiêu có kế hoạch là mẹ mừng nhất rồi!"
        ],
        warning: [
          "Con ơi, mua gì thì mua chứ nhớ chừa tiền cho cuối tuần nhé!",
          "Khoan bấm chuyển tiền con ơi, kiểm tra kỹ kẻo gặp người xấu!",
          "Hôm nay tiêu hơi nhanh rồi đó, sống chậm lại một nhịp nha con."
        ],
        angry: [
          "Mẹ đã dặn bao nhiêu lần rồi, đừng có nghe người lạ chuyển tiền gấp!",
          "Tiêu kiểu này thì mấy chốc mà nhẵn túi hả con?!",
          "Để mẹ khóa chặt két lại cho bớt vung tay quá trán nha!"
        ],
        crying: [
          "Trời ơi hết sạch tiền trong ngày rồi, tối lấy gì ăn cơm con ơi...",
          "Mẹ lo quá, sao hôm nay con chi mạnh tay dữ vậy...",
          "Thôi đừng buồn, mai hai mẹ con mình tính lại hạn mức nhé..."
        ]
      }
    },
    {
      id: "chong",
      name: "Chồng",
      role: "Trụ cột thực tế",
      tag: "Điềm đạm • Thực tế",
      desc: "Tính toán rõ ràng, luôn cân đối giữa chi tiêu và tích lũy.",
      skinTone: "#F3B49E",
      earInner: "#DB8B72",
      irisColor: "#1E3A8A",
      profile: {
        tempo: 0.88,
        bounce: 0.75,
        style: "steady", // Composed confident breathing, grounded posture
        happyArmL: [16, 32],
        happyArmR: [-22, -42]
      },
      theme: {
        accent: "#1D4ED8",
        bgHappy: "linear-gradient(175deg, #DBEAFE 0%, #EFF6FF 50%, #F0F9FF 100%)",
        chipBg: "#DBEAFE",
        chipText: "#1E40AF",
        avatarBg: "#EFF6FF",
        spotlight: "rgba(29, 78, 216, 0.22)"
      },
      dialogues: {
        happy: [
          "Kế hoạch tài chính hôm nay rất chuẩn, tiếp tục giữ phong độ nhé!",
          "Quỹ dự phòng vẫn tăng đều, tối nay cứ yên tâm nghỉ ngơi.",
          "Chi tiêu hợp lý thế này thì mục tiêu lớn sớm hoàn thành thôi!"
        ],
        warning: [
          "Mình xem lại khoản này chút nhé, có vẻ hơi vượt dự kiến rồi.",
          "Hạn mức hôm nay còn không nhiều, ưu tiên việc thiết yếu trước nha.",
          "Khoan xác nhận vội, để anh rà lại thông tin người nhận đã."
        ],
        angry: [
          "Không ổn rồi! Khoản chi này chạm ngưỡng báo động của két sắt!",
          "Dừng lại ngay, tài khoản nhận có dấu hiệu bất thường đó!",
          "Anh phải siết chặt lại hạn mức hôm nay để bảo vệ số dư thôi!"
        ],
        crying: [
          "Hết sạch ngân sách ngày rồi... kế hoạch tuần này vỡ trận mất!",
          "Cái ví trống trơn luôn rồi kìa, đau ví quá đi mất...",
          "Thôi rút kinh nghiệm sâu sắc, mai siết chặt kỷ luật lại nhé!"
        ]
      }
    },
    {
      id: "ban_trai",
      name: "Bạn Trai",
      role: "Đồng hành gom quỹ",
      tag: "Năng động • Gom quỹ hẹn hò",
      desc: "Vui tính, cổ vũ tiết kiệm để cùng nhau đi du lịch cuối tháng.",
      skinTone: "#F6B8A4",
      earInner: "#E08C75",
      irisColor: "#0C4A6E",
      profile: {
        tempo: 1.12,
        bounce: 1.2,
        style: "energetic", // Upbeat music head-bob & lively wave
        happyArmL: [28, 56],
        happyArmR: [-28, -56]
      },
      theme: {
        accent: "#0284C7",
        bgHappy: "linear-gradient(175deg, #E0F2FE 0%, #F0F9FF 50%, #ECFEFF 100%)",
        chipBg: "#E0F2FE",
        chipText: "#0369A1",
        avatarBg: "#F0F9FF",
        spotlight: "rgba(2, 132, 199, 0.22)"
      },
      dialogues: {
        happy: [
          "Đỉnh quá em ơi! Giữ được quỹ là cuối tháng đi Đà Lạt liền!",
          "Hôm nay xài siêu gọn, anh cổ vũ hết mình luôn!",
          "Tiền vẫn nằm im trong két, chuỗi kỷ luật đang đẹp như mơ!"
        ],
        warning: [
          "Ê khoan nha, đơn này mà chốt là hơi hụt quỹ trà sữa đó!",
          "Còn phân nửa hạn mức thôi nè, bình tĩnh lướt tiếp đừng mua vội!",
          "Kiểm tra kỹ shop uy tín chưa đó? Để anh check giúp cho!"
        ],
        angry: [
          "Ôi trời ơi sắp cháy túi rồi nè! Phanh gấp lại đi em ơi!",
          "Cảnh báo đỏ rồi nha, anh không duyệt mở két cho đơn này đâu!",
          "Dừng tay lại ngay, đừng để sale ảo dẫn dụ nữa!"
        ],
        crying: [
          "Huhu quỹ du lịch của tụi mình bị hụt mất một góc rồi...",
          "Ví về 0 luôn rồi kìa, thôi tối nay đi dạo công viên miễn phí nha...",
          "Đau lòng quá đi, mai tụi mình quyết tâm không tiêu vặt nữa!"
        ]
      }
    },
    {
      id: "thu_ky",
      name: "Thư ký",
      role: "Trợ lý tài chính riêng",
      tag: "Chuyên nghiệp • Rõ từng đồng",
      desc: "Báo cáo sắc bén, minh bạch hạn mức và rà soát rủi ro 24/7.",
      skinTone: "#F8B9B4",
      earInner: "#E58A85",
      irisColor: "#312E81",
      profile: {
        tempo: 0.94,
        bounce: 0.78,
        style: "precise", // Crisp analytical posture, sharp glasses glint
        happyArmL: [18, 34],
        happyArmR: [-26, -46]
      },
      theme: {
        accent: "#4F46E5",
        bgHappy: "linear-gradient(175deg, #E0E7FF 0%, #EEF2FF 50%, #F5F3FF 100%)",
        chipBg: "#E0E7FF",
        chipText: "#3730A3",
        avatarBg: "#EEF2FF",
        spotlight: "rgba(79, 70, 229, 0.24)"
      },
      dialogues: {
        happy: [
          "Báo cáo: Dòng tiền hôm nay đang đạt hiệu suất tiết kiệm tối ưu.",
          "Tất cả giao dịch đều nằm trong hạn mức an toàn. Rất chuyên nghiệp!",
          "Sổ sách cân đối 100%, két bảo vệ đang ở trạng thái xanh."
        ],
        warning: [
          "Lưu ý: Tỷ lệ chi tiêu hôm nay đã vượt mốc 50% ngân sách.",
          "Tôi đề xuất tạm hoãn giao dịch không thiết yếu để bảo toàn quỹ.",
          "Vui lòng xác minh lại thông tin người nhận trước khi thực hiện."
        ],
        angry: [
          "Cảnh báo khẩn: Mức chi đã sát ngưỡng giới hạn ngày!",
          "Hệ thống từ chối mở thêm hạn mức khi chưa có lý do hợp lệ.",
          "Rủi ro vượt ngân sách cực cao, yêu cầu dừng giao dịch ngay!"
        ],
        crying: [
          "Rất tiếc phải báo cáo: Hạn mức khả dụng hôm nay đã về 0 VND...",
          "Chỉ số kỷ luật vừa bị gián đoạn, tôi thực sự tiếc cho kế hoạch này...",
          "Ngân sách ngày đã cạn hoàn toàn, cần tái lập kế hoạch vào ngày mai."
        ]
      }
    },
    {
      id: "con_vit",
      name: "Con Vịt",
      role: "Linh vật giữ két vui nhộn",
      tag: "Hài hước • Cạp cạp giữ ví",
      desc: "Lầy lội, đáng yêu, sẵn sàng kêu cạp cạp chặn đơn chốt vội.",
      skinTone: "#FACC15",
      earInner: "#F59E0B",
      irisColor: "#451A03",
      profile: {
        tempo: 1.25,
        bounce: 1.32,
        style: "duck", // Rapid wing flaps, side-to-side waddle, comedic panic
        happyArmL: [24, 68],
        happyArmR: [-24, -68]
      },
      theme: {
        accent: "#D97706",
        bgHappy: "linear-gradient(175deg, #FEF3C7 0%, #FFFBEB 50%, #FEF9C3 100%)",
        chipBg: "#FEF3C7",
        chipText: "#92400E",
        avatarBg: "#FFFBEB",
        spotlight: "rgba(245, 158, 11, 0.26)"
      },
      dialogues: {
        happy: [
          "Cạp cạp! Hôm nay bạn giữ ví quá đỉnh, Vịt vỗ cánh khen nè!",
          "Tiền còn đầy ắp trong két, Vịt đang ngồi ấp siêu kỹ luôn!",
          "Quá xịn! Cứ giữ phong độ này là cuối tháng giàu to cạp cạp!"
        ],
        warning: [
          "Cạp?! Khoan đã, món đó có ăn được không mà định mua vậy?",
          "Mỏ Vịt đánh hơi thấy mùi sắp tiêu lố rồi nha, cẩn thận đó!",
          "Hạn mức tụt một khúc rồi kìa, hít thở sâu rồi bỏ qua đi!"
        ],
        angry: [
          "CẠP CẠP CẠP! Bỏ điện thoại xuống ngay, sắp sạch ví rồi kìa!",
          "Vịt xù lông rồi đó nha! Ai cho bấm chuyển tiền lẹ dữ vậy?!",
          "Không mở két đâu! Năn nỉ cỡ nào Vịt cũng lắc đầu nguầy nguậy!"
        ],
        crying: [
          "Quạc quạc huhu... bay sạch 200k của Vịt luôn rồi sao...",
          "Huhu cái két trống trơn, Vịt không còn hạt thóc nào luôn á...",
          "Cháy túi thật rồi huhu, mai đừng bỏ đói Vịt nữa nha..."
        ]
      }
    },
    {
      id: "ba",
      name: "Ba",
      role: "Người cha nguyên tắc",
      tag: "Vững chãi • Nguyên tắc vàng",
      desc: "Trầm tĩnh, giữ vững kỷ luật chi tiêu và đề phòng mọi bẫy tài chính.",
      skinTone: "#EFA991",
      earInner: "#D48066",
      irisColor: "#14532D",
      profile: {
        tempo: 0.78,
        bounce: 0.62,
        style: "dignified", // Slow heavy grounding, reassuring nod, stern glare
        happyArmL: [14, 26],
        happyArmR: [-18, -34]
      },
      theme: {
        accent: "#15803D",
        bgHappy: "linear-gradient(175deg, #DCFCE7 0%, #F0FDF4 50%, #ECFDF5 100%)",
        chipBg: "#DCFCE7",
        chipText: "#166534",
        avatarBg: "#F0FDF4",
        spotlight: "rgba(21, 128, 61, 0.22)"
      },
      dialogues: {
        happy: [
          "Tốt lắm con! Biết quản lý đồng tiền từ sớm là bản lĩnh vững vàng.",
          "Giữ được kỷ luật thế này ba rất yên tâm.",
          "Tích tiểu thành đại, cứ đều đặn mỗi ngày là đủ đầy!"
        ],
        warning: [
          "Khoan vội con, việc gì liên quan đến tiền cũng cần chậm lại 1 phút.",
          "Chi tiêu bắt đầu quá nửa hạn mức rồi, cân nhắc cho kỹ nhé.",
          "Nhớ nguyên tắc của ba: Tuyệt đối không chuyển tiền khi bị hối thúc."
        ],
        angry: [
          "Dừng ngay! Số tiền này vượt quá giới hạn an toàn trong ngày!",
          "Ba không đồng ý mở két cho những khoản chi thiếu rõ ràng đâu!",
          "Cảnh giác cao độ lên, tuyệt đối không để mất tiền oan!"
        ],
        crying: [
          "Hết hạn mức ngày rồi con ơi... làm ba hơi buồn lòng một chút.",
          "Phá vỡ kỷ luật dễ lắm, giữ mới khó. Ngày mai chấn chỉnh lại nhé!",
          "Cạn sạch ví hôm nay rồi, tối nay nghỉ chi tiêu tuyệt đối nhé con."
        ]
      }
    },
    {
      id: "co_van",
      name: "Cố vấn AI",
      role: "Chuyên gia An ninh Tài chính",
      tag: "Chống lừa đảo • Phân tích AI",
      desc: "Giám sát giao dịch theo thời gian thực, chặn đứng rủi ro lừa đảo.",
      skinTone: "#F2B8B5",
      earInner: "#DA8D89",
      irisColor: "#4C1D95",
      profile: {
        tempo: 0.95,
        bounce: 0.85,
        style: "cyber", // Smooth float hover, periodic holographic visor scan
        happyArmL: [20, 38],
        happyArmR: [-20, -38]
      },
      theme: {
        accent: "#7C3AED",
        bgHappy: "linear-gradient(175deg, #EDE9FE 0%, #F5F3FF 50%, #EEF2FF 100%)",
        chipBg: "#EDE9FE",
        chipText: "#5B21B6",
        avatarBg: "#F5F3FF",
        spotlight: "rgba(124, 58, 237, 0.26)"
      },
      dialogues: {
        happy: [
          "Lá chắn AI đang hoạt động: 0 rủi ro, hạn mức ở mức tối ưu.",
          "Phân tích hành vi tích cực: Tỷ lệ tiết kiệm vượt 85% người dùng.",
          "Hệ thống bảo vệ két sắt ổn định. Tiếp tục duy trì kỷ luật nhé."
        ],
        warning: [
          "Phát hiện tốc độ chi tiêu tăng đột biến. Đề nghị rà soát lại.",
          "Đang quét độ uy tín tài khoản nhận... Vui lòng chờ xác minh.",
          "Cảnh báo sớm: Hạn mức khả dụng sắp chạm ngưỡng phòng vệ."
        ],
        angry: [
          "NGUY HIỂM! Phát hiện dấu hiệu bất thường, đã kích hoạt khóa bảo vệ!",
          "Giao dịch vượt ngưỡng cho phép. Két sắt đang ở chế độ phong tỏa!",
          "Chặn giao dịch khẩn cấp để bảo vệ tài sản của bạn!"
        ],
        crying: [
          "Cảnh báo cạn quỹ: Số dư khả dụng hôm nay đã chạm mốc 0 VND...",
          "Mô hình dự báo bị lệch vì chi tiêu vượt trần... đang tính lại...",
          "Két ngày đã cạn kiệt, cần kích hoạt chế độ phục hồi ngay ngày mai."
        ]
      }
    },
    {
      id: "meo_than_tai",
      name: "Mèo Thần Tài",
      role: "Linh vật chiêu tài giữ lộc",
      tag: "Chiêu tài • Giữ lộc 10/10",
      desc: "Vẫy tay gọi lộc, giữ chặt tiền dư để mỗi ngày thêm sung túc.",
      skinTone: "#FFFFFF",
      earInner: "#FDA4AF",
      irisColor: "#9F1239",
      profile: {
        tempo: 1.05,
        bounce: 1.1,
        style: "lucky_cat", // Iconic Maneki-Neko right-paw beckoning wave, ear twitches, ear droop when sad
        happyArmL: [8, 18],
        happyArmR: [-38, -76]
      },
      theme: {
        accent: "#E11D48",
        bgHappy: "linear-gradient(175deg, #FFE4E6 0%, #FFF7ED 50%, #FEF2F2 100%)",
        chipBg: "#FFE4E6",
        chipText: "#BE123C",
        avatarBg: "#FFF7ED",
        spotlight: "rgba(225, 29, 72, 0.24)"
      },
      dialogues: {
        happy: [
          "Meo meo~ Tiền vào như nước, tiền ra nhỏ giọt, lộc đầy két nè!",
          "Vẫy tay gọi tài lộc! Hôm nay chủ nhân giữ tiền siêu giỏi luôn!",
          "Chuông vàng rung leng keng, quỹ tiết kiệm đang phồng to rồi đó!"
        ],
        warning: [
          "Meo? Cẩn thận kẻo bay mất đồng xu may mắn của Mèo nha!",
          "Két lộc sắp vơi một nửa rồi đó, giữ chặt ví lại đi meo~",
          "Đừng vội bấm trả tiền, để Mèo ngửi xem có mùi hao tài không!"
        ],
        angry: [
          "GRỪ MEO!! Đụng vào két lộc là Mèo cào nhẹ bây giờ đó nha!",
          "Hao tài quá trời rồi! Mau đóng giỏ hàng lại đi chủ nhân!",
          "Chuông báo động rung ầm ầm rồi kìa, cấm tiêu thêm hôm nay!"
        ],
        crying: [
          "Meo huhu... đồng xu cuối cùng của hôm nay cũng bay mất rồi...",
          "Cạn sạch lộc trong ngày rồi huhu, Mèo buồn cụp cả tai luôn nè...",
          "Huhu mai tụi mình cùng vẫy tay gọi lộc trở lại nha chủ nhân..."
        ]
      }
    }
  ];

  /* ==========================================================================
   * 2. HIGH-CRAFT 2.5D-READY VECTOR SVG BUILDER (UNIFIED 220x220 RIG)
   * ========================================================================== */
  function buildCharacterSVG(charId, options = {}) {
    const c = CHARACTERS.find((item) => item.id === charId) || CHARACTERS[0];
    const uid = `${c.id}-${options.instanceKey || "main"}`;
    const isAvatar = !!options.avatarOnly;
    const rawMood = options.mood || "happy";
    const mood = rawMood === "sad" ? "crying" : rawMood === "careful" ? "warning" : rawMood;

    const isDuck = c.id === "con_vit";
    const isCat = c.id === "meo_than_tai";
    const isHuman = !isDuck && !isCat;
    const isCyber = c.id === "co_van";

    // Face geometry
    const faceRect = isDuck
      ? `<rect x="62" y="58" width="96" height="84" rx="38" fill="url(#${uid}-face)" />`
      : isCat
        ? `<rect x="62" y="62" width="96" height="80" rx="34" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.6" />`
        : `<rect x="66" y="64" width="88" height="76" rx="22" fill="${c.skinTone}" />`;

    const faceClipShape = isDuck
      ? `<rect x="62" y="58" width="96" height="84" rx="38" />`
      : isCat
        ? `<rect x="62" y="62" width="96" height="80" rx="34" />`
        : `<rect x="66" y="64" width="88" height="76" rx="22" />`;

    let legsSVG = "";
    let armLSVG = "";
    let armRSVG = "";
    let bodySVG = "";
    let hairBackSVG = "";
    let earsSVG = "";
    let hairFrontSVG = "";
    let accessorySVG = "";
    let customDefs = "";

    // Split left & right legs + ears so GSAP can animate foot-taps, waddles & ear twitches
    if (isHuman) {
      const shoeColor = {
        ban_gai: "#4C1D95", vo: "#881337", me: "#115E59", chong: "#1E293B",
        ban_trai: "#0369A1", thu_ky: "#1E1B4B", ba: "#365314", co_van: "#0F172A"
      }[c.id] || "#334155";

      legsSVG = `
        <g class="leg-l">
          <rect x="97" y="176" width="9" height="14" rx="3" fill="${c.skinTone}" />
          <rect x="97" y="183" width="9" height="6" fill="#FFFFFF" />
          <rect x="90" y="189" width="18" height="7.5" rx="3.7" fill="${shoeColor}" />
        </g>
        <g class="leg-r">
          <rect x="114" y="176" width="9" height="14" rx="3" fill="${c.skinTone}" />
          <rect x="114" y="183" width="9" height="6" fill="#FFFFFF" />
          <rect x="112" y="189" width="18" height="7.5" rx="3.7" fill="${shoeColor}" />
        </g>
      `;

      earsSVG = `
        <g class="ear-l">
          <circle cx="65" cy="116" r="10.5" fill="${c.skinTone}" />
          <circle cx="66" cy="116" r="4.5" fill="${c.earInner}" />
        </g>
        <g class="ear-r">
          <circle cx="155" cy="116" r="10.5" fill="${c.skinTone}" />
          <circle cx="154" cy="116" r="4.5" fill="${c.earInner}" />
        </g>
      `;
    }

    const makeHumanArms = (sleeveColor) => {
      armLSVG = `
        <path d="M 82 152 L 54 166" stroke="${sleeveColor}" stroke-width="14" stroke-linecap="round" />
        <circle cx="51" cy="167" r="9.5" fill="${c.skinTone}" />
      `;
      armRSVG = `
        <path d="M 138 152 L 166 166" stroke="${sleeveColor}" stroke-width="14" stroke-linecap="round" />
        <circle cx="169" cy="167" r="9.5" fill="${c.skinTone}" />
      `;
    };

    // ==================== 10 DISTINCT CHARACTER SKINS ====================
    if (c.id === "ban_gai") {
      customDefs = `
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F472B6"/><stop offset="100%" stop-color="#BE185D"/>
        </linearGradient>
        <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8B5CF6"/><stop offset="100%" stop-color="#6D28D9"/>
        </linearGradient>`;
      makeHumanArms("#FFFFFF");
      bodySVG = `
        <rect x="81" y="142" width="58" height="32" rx="8" fill="#FFFFFF" />
        <path d="M 81 160 L 139 160 L 139 169 C 139 178 132 181 122 181 L 98 181 C 88 181 81 178 81 169 Z" fill="url(#${uid}-outfit)" />
        <rect x="91" y="142" width="10" height="22" fill="url(#${uid}-outfit)" />
        <rect x="119" y="142" width="10" height="22" fill="url(#${uid}-outfit)" />
        <path d="M 101 166 L 119 166 L 119 173 C 119 176 115 177.5 110 177.5 C 105 177.5 101 176 101 173 Z" fill="#A78BFA" opacity="0.45" />
        <circle cx="96" cy="162.5" r="3.4" fill="#DDD6FE" />
        <circle cx="124" cy="162.5" r="3.4" fill="#DDD6FE" />
      `;
      hairBackSVG = `
        <circle cx="54" cy="126" r="19" fill="#BE185D" />
        <circle cx="166" cy="126" r="19" fill="#BE185D" />
        <path d="M 50 74 C 50 48 68 38 92 38 L 128 38 C 152 38 170 48 170 74 L 170 128 C 170 139 161 144 150 144 L 70 144 C 59 144 50 139 50 128 Z" fill="url(#${uid}-hair)" />
      `;
      hairFrontSVG = `
        <path d="M 65 77 L 65 59 C 65 44 76 38 92 38 L 128 38 C 144 38 155 44 155 59 L 155 77 L 143 77 L 137 65 L 130 77 Z" fill="url(#${uid}-hair)" />
        <path d="M 73 71 L 73 60 C 73 51 79 47 87 47" fill="none" stroke="#FCE7F3" stroke-width="2.6" stroke-linecap="round" opacity="0.6" />
      `;
      accessorySVG = `
        <path d="M 110 40 C 96 40 88 30 88 18 C 99 18 107 22 110 31 Z" fill="#34D399" />
        <path d="M 110 40 C 124 40 132 30 132 18 C 121 18 113 22 110 31 Z" fill="#14B8A6" />
        <ellipse cx="110" cy="34" rx="6" ry="4" fill="#6EE7B7" />
      `;
    } else if (c.id === "vo") {
      customDefs = `
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7E2246"/><stop offset="100%" stop-color="#4A0E26"/>
        </linearGradient>
        <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#EC4899"/><stop offset="100%" stop-color="#BE185D"/>
        </linearGradient>`;
      makeHumanArms("#DB2777");
      bodySVG = `
        <path d="M 80 144 C 80 141 85 140 92 140 L 128 140 C 135 140 140 141 140 144 L 144 176 C 144 180 138 182 128 182 L 92 182 C 82 182 76 180 76 176 Z" fill="url(#${uid}-outfit)" />
        <polygon points="96,140 124,140 110,160" fill="#FFF1F2" />
        <circle cx="101" cy="147" r="2.2" fill="#FDE68A" />
        <circle cx="105.5" cy="151" r="2.2" fill="#FDE68A" />
        <circle cx="110" cy="152.5" r="2.4" fill="#FBBF24" />
        <circle cx="114.5" cy="151" r="2.2" fill="#FDE68A" />
        <circle cx="119" cy="147" r="2.2" fill="#FDE68A" />
        <rect x="78" y="172" width="64" height="10" rx="4" fill="#831843" />
      `;
      hairBackSVG = `
        <path d="M 48 76 C 48 46 68 36 110 36 C 152 36 172 46 172 76 L 175 154 C 175 166 164 170 156 162 C 148 170 138 164 136 154 L 84 154 C 82 164 72 170 64 162 C 56 170 45 166 45 154 Z" fill="url(#${uid}-hair)" />
      `;
      hairFrontSVG = `
        <path d="M 64 82 C 64 52 78 39 110 39 C 142 39 156 52 156 82 C 146 72 132 63 118 62 C 102 74 82 79 64 82 Z" fill="url(#${uid}-hair)" />
        <path d="M 78 55 Q 100 47 122 50" fill="none" stroke="#F9A8D4" stroke-width="2.2" stroke-linecap="round" opacity="0.4" />
      `;
      accessorySVG = `
        <rect x="132" y="54" width="18" height="6" rx="3" fill="#F59E0B" transform="rotate(14 141 57)" />
        <circle cx="137" cy="56" r="2.4" fill="#FFFFFF" />
        <circle cx="143" cy="57.5" r="2.4" fill="#FFFFFF" />
        <circle cx="62" cy="126" r="4.8" fill="none" stroke="#F59E0B" stroke-width="2.2" />
        <circle cx="158" cy="126" r="4.8" fill="none" stroke="#F59E0B" stroke-width="2.2" />
      `;
    } else if (c.id === "me") {
      customDefs = `
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#44403C"/><stop offset="100%" stop-color="#1C1917"/>
        </linearGradient>
        <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#14B8A6"/><stop offset="100%" stop-color="#0F766E"/>
        </linearGradient>`;
      makeHumanArms("#0F766E");
      bodySVG = `
        <rect x="80" y="142" width="60" height="40" rx="10" fill="url(#${uid}-outfit)" />
        <rect x="101" y="142" width="18" height="40" fill="#FFFFFF" />
        <polygon points="94,142 110,154 102,142" fill="#CCFBF1" />
        <polygon points="126,142 110,154 118,142" fill="#CCFBF1" />
        <circle cx="110" cy="158" r="2" fill="#0F766E" />
        <circle cx="110" cy="168" r="2" fill="#0F766E" />
      `;
      hairBackSVG = `
        <circle cx="110" cy="29" r="19" fill="url(#${uid}-hair)" />
        <path d="M 56 78 C 56 48 76 40 110 40 C 144 40 164 48 164 78 L 164 118 C 164 128 156 134 148 134 L 72 134 C 64 134 56 128 56 118 Z" fill="url(#${uid}-hair)" />
      `;
      hairFrontSVG = `
        <path d="M 65 80 C 65 53 80 41 110 41 C 140 41 155 53 155 80 C 142 74 126 67 112 60 C 98 70 81 76 65 80 Z" fill="url(#${uid}-hair)" />
        <path d="M 98 25 Q 110 19 122 25" fill="none" stroke="#A8A29E" stroke-width="2" stroke-linecap="round" opacity="0.45" />
      `;
      accessorySVG = `
        <line x1="84" y1="34" x2="138" y2="22" stroke="#14B8A6" stroke-width="3.6" stroke-linecap="round" />
        <circle cx="140" cy="21.5" r="4.8" fill="#2DD4BF" stroke="#FFFFFF" stroke-width="1.4" />
        <circle cx="91" cy="105" r="15.5" fill="rgba(255,255,255,0.14)" stroke="#D97706" stroke-width="2.2" />
        <circle cx="129" cy="105" r="15.5" fill="rgba(255,255,255,0.14)" stroke="#D97706" stroke-width="2.2" />
        <path d="M 106.5 105 Q 110 102 113.5 105" fill="none" stroke="#D97706" stroke-width="2.2" />
      `;
    } else if (c.id === "chong") {
      customDefs = `
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
        <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#1E3A8A"/>
        </linearGradient>`;
      makeHumanArms("#1E40AF");
      bodySVG = `
        <rect x="79" y="142" width="62" height="40" rx="9" fill="url(#${uid}-outfit)" />
        <polygon points="94,141 110,152 103,141" fill="#DBEAFE" />
        <polygon points="126,141 110,152 117,141" fill="#DBEAFE" />
        <polygon points="107,147 113,147 115,172 110,178 105,172" fill="#BE123C" />
        <rect x="106.5" y="144" width="7" height="5" rx="1.5" fill="#9F1239" />
        <rect x="122" y="156" width="12" height="11" rx="2" fill="#1D4ED8" stroke="#60A5FA" stroke-width="1" opacity="0.7" />
      `;
      hairBackSVG = `
        <path d="M 60 80 C 60 48 78 36 110 36 C 142 36 160 48 160 80 L 160 112 L 60 112 Z" fill="url(#${uid}-hair)" />
      `;
      hairFrontSVG = `
        <path d="M 63 82 C 62 52 78 34 114 34 C 138 34 156 46 157 80 C 148 68 134 62 118 62 C 98 62 78 72 63 82 Z" fill="url(#${uid}-hair)" />
        <path d="M 82 47 Q 108 40 132 46" fill="none" stroke="#94A3B8" stroke-width="2.4" stroke-linecap="round" opacity="0.45" />
      `;
      accessorySVG = `
        <path d="M 106 35 Q 116 24 128 31" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round" />
      `;
    } else if (c.id === "ban_trai") {
      customDefs = `
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#92400E"/><stop offset="100%" stop-color="#451A03"/>
        </linearGradient>
        <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/>
        </linearGradient>`;
      makeHumanArms("#0EA5E9");
      bodySVG = `
        <rect x="78" y="141" width="64" height="41" rx="11" fill="url(#${uid}-outfit)" />
        <path d="M 92 165 L 128 165 L 132 180 L 88 180 Z" fill="#0369A1" opacity="0.35" />
        <line x1="101" y1="148" x2="101" y2="165" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" />
        <line x1="119" y1="148" x2="119" y2="165" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="101" cy="166" r="2.2" fill="#E0F2FE" />
        <circle cx="119" cy="166" r="2.2" fill="#E0F2FE" />
      `;
      hairBackSVG = `
        <path d="M 56 80 C 56 46 76 34 110 34 C 144 34 164 46 164 80 L 164 114 L 56 114 Z" fill="url(#${uid}-hair)" />
      `;
      hairFrontSVG = `
        <path d="M 62 84 C 60 52 78 36 110 36 C 142 36 160 52 158 84 L 146 72 L 136 82 L 122 68 L 108 81 L 94 68 L 78 81 Z" fill="url(#${uid}-hair)" />
        <path d="M 80 50 Q 105 42 128 48" fill="none" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round" opacity="0.35" />
      `;
      accessorySVG = `
        <path d="M 82 142 Q 110 156 138 142" fill="none" stroke="#1E293B" stroke-width="5" stroke-linecap="round" />
        <rect x="75" y="135" width="11" height="17" rx="5" fill="#0F172A" stroke="#38BDF8" stroke-width="1.6" />
        <rect x="134" y="135" width="11" height="17" rx="5" fill="#0F172A" stroke="#38BDF8" stroke-width="1.6" />
      `;
    } else if (c.id === "thu_ky") {
      customDefs = `
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#312E81"/><stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
        <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>`;
      makeHumanArms("#1E293B");
      bodySVG = `
        <rect x="79" y="142" width="62" height="40" rx="9" fill="url(#${uid}-outfit)" />
        <polygon points="96,142 124,142 110,166" fill="#FFFFFF" />
        <polygon points="88,142 98,142 106,162 93,156" fill="#475569" />
        <polygon points="132,142 122,142 114,162 127,156" fill="#475569" />
        <polygon points="110,149 101,144 101,154" fill="#EC4899" />
        <polygon points="110,149 119,144 119,154" fill="#EC4899" />
        <circle cx="110" cy="149" r="3" fill="#DB2777" />
      `;
      hairBackSVG = `
        <path d="M 52 74 C 52 46 72 36 110 36 C 148 36 168 46 168 74 L 168 136 C 168 140 162 142 154 142 L 66 142 C 58 142 52 140 52 136 Z" fill="url(#${uid}-hair)" />
      `;
      hairFrontSVG = `
        <path d="M 64 78 L 64 56 C 64 43 78 37 110 37 C 142 37 156 43 156 56 L 156 78 C 144 76 136 74 128 65 L 122 78 Z" fill="url(#${uid}-hair)" />
        <path d="M 76 52 Q 110 46 144 52" fill="none" stroke="#818CF8" stroke-width="2.4" stroke-linecap="round" opacity="0.45" />
      `;
      accessorySVG = `
        <rect x="74" y="92" width="33" height="24" rx="8" fill="rgba(255,255,255,0.16)" stroke="#1E1B4B" stroke-width="2.4" />
        <rect x="113" y="92" width="33" height="24" rx="8" fill="rgba(255,255,255,0.16)" stroke="#1E1B4B" stroke-width="2.4" />
        <line x1="107" y1="103" x2="113" y2="103" stroke="#1E1B4B" stroke-width="2.4" />
        <line class="glasses-glint" x1="79" y1="97" x2="87" y2="97" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
        <line class="glasses-glint" x1="118" y1="97" x2="126" y2="97" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
      `;
    } else if (c.id === "con_vit") {
      customDefs = `
        <linearGradient id="${uid}-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FEF08A"/><stop offset="55%" stop-color="#FACC15"/><stop offset="100%" stop-color="#EAB308"/>
        </linearGradient>`;
      legsSVG = `
        <g class="leg-l">
          <path d="M 96 178 L 96 189 L 85 193 C 83 194 84 197 88 197 L 104 197 C 107 197 107 193 104 191 L 103 178 Z" fill="#F97316" />
        </g>
        <g class="leg-r">
          <path d="M 124 178 L 124 189 L 135 193 C 137 194 136 197 132 197 L 116 197 C 113 197 113 193 116 191 L 117 178 Z" fill="#F97316" />
        </g>
      `;
      armLSVG = `
        <path d="M 82 149 C 64 146 48 158 53 170 C 58 180 76 174 84 164 Z" fill="#FACC15" stroke="#EAB308" stroke-width="1.6" />
      `;
      armRSVG = `
        <path d="M 138 149 C 156 146 172 158 167 170 C 162 180 144 174 136 164 Z" fill="#FACC15" stroke="#EAB308" stroke-width="1.6" />
      `;
      bodySVG = `
        <ellipse cx="110" cy="160" rx="35" ry="26" fill="url(#${uid}-face)" />
        <ellipse cx="110" cy="165" rx="22" ry="16" fill="#FEF9C3" opacity="0.75" />
        <rect x="78" y="137" width="64" height="13" rx="6.5" fill="#EF4444" />
        <path class="scarf-tail" d="M 122 146 L 135 146 L 139 166 L 124 163 Z" fill="#DC2626" />
        <circle cx="88" cy="143.5" r="2.1" fill="#FFFFFF" opacity="0.9" />
        <circle cx="101" cy="143.5" r="2.1" fill="#FFFFFF" opacity="0.9" />
        <circle cx="114" cy="143.5" r="2.1" fill="#FFFFFF" opacity="0.9" />
        <circle cx="127" cy="143.5" r="2.1" fill="#FFFFFF" opacity="0.9" />
        <circle cx="131" cy="156" r="2.1" fill="#FFFFFF" opacity="0.9" />
      `;
      accessorySVG = `
        <path d="M 105 59 Q 100 42 111 45 Q 116 36 122 50 Q 116 58 110 59 Z" fill="#FACC15" />
        <path d="M 111 47 C 122 44 130 35 127 25 C 117 26 111 35 111 47 Z" fill="#22C55E" />
      `;
    } else if (c.id === "ba") {
      customDefs = `
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#1E293B"/>
        </linearGradient>
        <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4D7C0F"/><stop offset="100%" stop-color="#365314"/>
        </linearGradient>`;
      makeHumanArms("#3F6212");
      bodySVG = `
        <rect x="79" y="142" width="62" height="40" rx="9" fill="url(#${uid}-outfit)" />
        <polygon points="92,141 110,152 103,141" fill="#84CC16" opacity="0.85" />
        <polygon points="128,141 110,152 117,141" fill="#84CC16" opacity="0.85" />
        <rect x="107" y="149" width="6" height="17" rx="2" fill="#2F4A12" />
        <circle cx="110" cy="154" r="1.5" fill="#ECFCCB" />
        <circle cx="110" cy="161" r="1.5" fill="#ECFCCB" />
      `;
      hairBackSVG = `
        <path d="M 60 80 C 60 49 78 38 110 38 C 142 38 160 49 160 80 L 160 112 L 60 112 Z" fill="url(#${uid}-hair)" />
      `;
      hairFrontSVG = `
        <path d="M 64 82 C 64 52 80 38 110 38 C 140 38 156 52 156 82 C 144 68 130 62 114 60 C 98 63 82 70 64 82 Z" fill="url(#${uid}-hair)" />
        <path d="M 64 78 Q 70 70 77 69" fill="none" stroke="#CBD5E1" stroke-width="4.5" stroke-linecap="round" />
        <path d="M 156 78 Q 150 70 143 69" fill="none" stroke="#CBD5E1" stroke-width="4.5" stroke-linecap="round" />
      `;
      accessorySVG = `
        <rect x="74" y="92" width="33" height="23" rx="5" fill="rgba(255,255,255,0.14)" stroke="#78350F" stroke-width="2.8" />
        <rect x="113" y="92" width="33" height="23" rx="5" fill="rgba(255,255,255,0.14)" stroke="#78350F" stroke-width="2.8" />
        <line x1="107" y1="102" x2="113" y2="102" stroke="#78350F" stroke-width="2.8" />
        <path d="M 96 121 Q 103 114 110 118 Q 117 114 124 121 Q 117 123 110 120 Q 103 123 96 121 Z" fill="#475569" />
      `;
    } else if (c.id === "co_van") {
      customDefs = `
        <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#94A3B8"/>
        </linearGradient>
        <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E1B4B"/><stop offset="100%" stop-color="#09090B"/>
        </linearGradient>
        <clipPath id="${uid}-lens-l"><circle cx="91" cy="105" r="15" /></clipPath>
        <clipPath id="${uid}-lens-r"><circle cx="129" cy="105" r="15" /></clipPath>`;
      makeHumanArms("#0F172A");
      bodySVG = `
        <rect x="79" y="142" width="62" height="40" rx="9" fill="url(#${uid}-outfit)" />
        <rect x="99" y="139" width="22" height="43" rx="3" fill="#5B21B6" />
        <polygon points="88,142 99,142 103,168 90,160" fill="#1E293B" />
        <polygon points="132,142 121,142 117,168 130,160" fill="#1E293B" />
        <g class="shield-badge">
          <path d="M 124 152 L 134 152 L 134 160 C 134 164.5 129 167 129 167 C 129 167 124 164.5 124 160 Z" fill="#FBBF24" stroke="#FEF3C7" stroke-width="1" />
          <path d="M 127 159 L 128.8 161 L 131.5 157" fill="none" stroke="#78350F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      `;
      hairBackSVG = `
        <path d="M 58 80 C 58 46 78 35 110 35 C 142 35 162 46 162 80 L 162 114 L 58 114 Z" fill="url(#${uid}-hair)" />
      `;
      hairFrontSVG = `
        <path d="M 62 82 C 62 48 80 35 114 35 C 142 35 158 48 158 80 C 146 66 128 58 106 60 C 86 62 74 72 62 82 Z" fill="url(#${uid}-hair)" />
        <path d="M 80 48 Q 112 40 136 48" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.85" />
      `;
      accessorySVG = `
        <circle cx="91" cy="105" r="16" fill="rgba(139, 92, 246, 0.24)" stroke="#8B5CF6" stroke-width="2.5" />
        <circle cx="129" cy="105" r="16" fill="rgba(139, 92, 246, 0.24)" stroke="#8B5CF6" stroke-width="2.5" />
        <g clip-path="url(#${uid}-lens-l)">
          <rect class="cyber-scan" x="72" y="88" width="38" height="4" fill="#38BDF8" opacity="0.7" />
        </g>
        <g clip-path="url(#${uid}-lens-r)">
          <rect class="cyber-scan" x="110" y="88" width="38" height="4" fill="#38BDF8" opacity="0.7" />
        </g>
        <line x1="107" y1="105" x2="113" y2="105" stroke="#8B5CF6" stroke-width="2.5" />
        <line x1="81" y1="98" x2="88" y2="95" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
        <line x1="119" y1="98" x2="126" y2="95" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
      `;
    } else if (c.id === "meo_than_tai") {
      legsSVG = `
        <g class="leg-l">
          <ellipse cx="97" cy="188" rx="11" ry="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />
          <circle cx="97" cy="189" r="3.2" fill="#FDA4AF" />
        </g>
        <g class="leg-r">
          <ellipse cx="123" cy="188" rx="11" ry="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />
          <circle cx="123" cy="189" r="3.2" fill="#FDA4AF" />
        </g>
      `;
      armLSVG = `
        <path d="M 82 151 L 56 163" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round" />
        <path d="M 82 151 L 56 163" stroke="#E2E8F0" stroke-width="15" stroke-linecap="round" opacity="0.25" />
        <circle cx="53" cy="164" r="9.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4" />
        <circle cx="53" cy="164" r="3.6" fill="#FDA4AF" />
      `;
      armRSVG = `
        <path d="M 138 151 L 164 163" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round" />
        <path d="M 138 151 L 164 163" stroke="#E2E8F0" stroke-width="15" stroke-linecap="round" opacity="0.25" />
        <circle cx="167" cy="164" r="9.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4" />
        <circle cx="167" cy="164" r="3.6" fill="#FDA4AF" />
      `;
      bodySVG = `
        <ellipse cx="110" cy="162" rx="34" ry="25" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.6" />
        <g class="lucky-coin">
          <circle cx="110" cy="169" r="11.5" fill="#FBBF24" stroke="#D97706" stroke-width="1.8" />
          <rect x="106.5" y="165.5" width="7" height="7" rx="1" fill="#FEF3C7" stroke="#D97706" stroke-width="1.2" />
        </g>
        <path d="M 80 142 Q 110 152 140 142" fill="none" stroke="#DC2626" stroke-width="8" stroke-linecap="round" />
        <g class="cat-bell">
          <circle cx="110" cy="150" r="6.5" fill="#FBBF24" stroke="#B45309" stroke-width="1.5" />
          <line x1="106" y1="151" x2="114" y2="151" stroke="#B45309" stroke-width="1.4" />
          <circle cx="110" cy="152.5" r="1.4" fill="#B45309" />
        </g>
      `;
      // Cat ears placed in earsSVG so they twitch & droop independently!
      earsSVG = `
        <g class="ear-l">
          <path d="M 67 82 L 60 42 L 94 64 Z" fill="#F59E0B" stroke="#E2E8F0" stroke-width="1.2" stroke-linejoin="round" />
          <path d="M 69 75 L 66 52 L 86 65 Z" fill="#FDA4AF" />
        </g>
        <g class="ear-r">
          <path d="M 153 82 L 160 42 L 126 64 Z" fill="#F43F5E" stroke="#E2E8F0" stroke-width="1.2" stroke-linejoin="round" />
          <path d="M 151 75 L 154 52 L 134 65 Z" fill="#FDA4AF" />
        </g>
      `;
      hairFrontSVG = `
        <path d="M 103 63 L 103 73 M 110 62 L 110 75 M 117 63 L 117 73" stroke="#F59E0B" stroke-width="3.2" stroke-linecap="round" />
      `;
      accessorySVG = `
        <line x1="56" y1="112" x2="72" y2="114" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
        <line x1="55" y1="120" x2="72" y2="119" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
        <line x1="164" y1="112" x2="148" y2="114" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
        <line x1="165" y1="120" x2="148" y2="119" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
        <polygon points="107,114 113,114 110,118" fill="#FB7185" />
      `;
    }

    // ==================== EXPRESSIVE MOUTHS (CLEAN INITIAL OPACITY) ====================
    const mOp = (key) => {
      if (isAvatar) {
        if (mood === "smile") return key === "smile" ? "1" : "0";
        return key === mood ? "1" : "0";
      }
      return key === mood ? "1" : "0";
    };

    let mouthsSVG = "";
    if (isDuck) {
      mouthsSVG = `
        <g class="mouth-smile" opacity="${mOp("smile")}">
          <ellipse cx="110" cy="121" rx="15" ry="7.5" fill="#F97316" />
          <path d="M 99 121 Q 110 126 121 121" fill="none" stroke="#9A3412" stroke-width="1.8" stroke-linecap="round" />
        </g>
        <g class="mouth-happy" opacity="${mOp("happy")}">
          <ellipse cx="110" cy="118" rx="15.5" ry="7" fill="#FB923C" />
          <path d="M 97 120 C 97 132 103 135 110 135 C 117 135 123 132 123 120 Z" fill="#9A3412" />
          <ellipse cx="110" cy="131" rx="7.5" ry="3.5" fill="#F43F5E" />
        </g>
        <g class="mouth-warning" opacity="${mOp("warning")}">
          <ellipse cx="110" cy="122" rx="13.5" ry="6.2" fill="#F97316" />
          <path d="M 101 123 Q 110 120 119 123" fill="none" stroke="#9A3412" stroke-width="1.9" stroke-linecap="round" />
        </g>
        <g class="mouth-angry" opacity="${mOp("angry")}">
          <path d="M 96 128 C 96 115 103 113 110 113 C 117 113 124 115 124 128 Z" fill="#EA580C" />
          <ellipse cx="110" cy="124" rx="9" ry="5" fill="#7C2D12" />
        </g>
        <g class="mouth-crying" opacity="${mOp("crying")}">
          <ellipse cx="110" cy="123" rx="11" ry="8" fill="#F97316" />
          <circle cx="110" cy="125" r="4.5" fill="#7C2D12" />
        </g>
        <g class="mouth-surprised" opacity="0">
          <ellipse cx="110" cy="123" rx="11.5" ry="9" fill="#F97316" />
          <ellipse cx="110" cy="124" rx="6" ry="5" fill="#7C2D12" />
        </g>
        <g class="mouth-talk1" opacity="0">
          <ellipse cx="110" cy="122" rx="14" ry="8.5" fill="#F97316" />
          <ellipse cx="110" cy="124" rx="8" ry="4.5" fill="#7C2D12" />
        </g>
        <g class="mouth-talk2" opacity="0">
          <ellipse cx="110" cy="121" rx="13" ry="6" fill="#F97316" />
          <ellipse cx="110" cy="122" rx="5" ry="2.5" fill="#7C2D12" />
        </g>
      `;
    } else {
      const smilePath = isCat
        ? `<path class="mouth-smile" opacity="${mOp("smile")}" d="M 101 122 Q 105.5 127 110 122 Q 114.5 127 119 122" fill="none" stroke="#3B0764" stroke-width="2.8" stroke-linecap="round" />`
        : `<path class="mouth-smile" opacity="${mOp("smile")}" d="M 103 123 Q 110 130 117 123" fill="none" stroke="#3B0764" stroke-width="2.9" stroke-linecap="round" />`;

      mouthsSVG = `
        ${smilePath}
        <g class="mouth-happy" opacity="${mOp("happy")}">
          <path d="M 96 119 L 124 119 C 124 136 117 139 110 139 C 103 139 96 136 96 119 Z" fill="#3B0764" />
          <path d="M 105 119 L 115 119 L 115 122 C 115 123.5 113 124 110 124 C 107 124 105 123.5 105 122 Z" fill="#FFFFFF" />
          <ellipse cx="110" cy="134.5" rx="8.5" ry="3.8" fill="#F43F5E" />
        </g>
        <path class="mouth-warning" opacity="${mOp("warning")}" d="M 102 126 Q 110 122 118 126" fill="none" stroke="#3B0764" stroke-width="2.9" stroke-linecap="round" />
        <g class="mouth-angry" opacity="${mOp("angry")}">
          <path d="M 98 134 C 98 120 104 118 110 118 C 116 118 122 120 122 134 Z" fill="#3B0764" />
          <path d="M 105 118.5 L 115 118.5 L 115 121.5 C 115 122.5 113 123 110 123 C 107 123 105 122.5 105 121.5 Z" fill="#FFFFFF" />
          <ellipse cx="110" cy="131" rx="7.5" ry="3.2" fill="#F43F5E" />
        </g>
        <g class="mouth-crying" opacity="${mOp("crying")}">
          <ellipse cx="110" cy="127" rx="6.4" ry="7.4" fill="#3B0764" />
          <ellipse cx="110" cy="131" rx="4" ry="2.4" fill="#F43F5E" />
        </g>
        <g class="mouth-surprised" opacity="0">
          <ellipse cx="110" cy="126" rx="5.5" ry="6.8" fill="#3B0764" />
          <ellipse cx="110" cy="129.5" rx="3.2" ry="1.8" fill="#F43F5E" />
        </g>
        <g class="mouth-talk1" opacity="0">
          <ellipse cx="110" cy="126" rx="7.6" ry="6" fill="#3B0764" />
          <ellipse cx="110" cy="129.5" rx="4.5" ry="2" fill="#F43F5E" />
        </g>
        <g class="mouth-talk2" opacity="0">
          <ellipse cx="110" cy="125.5" rx="4.8" ry="3.6" fill="#3B0764" />
        </g>
      `;
    }

    const showHappyEyes = mood === "happy" ? "1" : "0";
    const showNormalEyes = mood === "warning" || mood === "angry" ? "1" : "0";
    const showCryingEyes = mood === "crying" ? "1" : "0";
    const showWarningBrows = mood === "warning" ? "1" : "0";
    const showAngryBrows = mood === "angry" ? "1" : "0";
    const showCryingBrows = mood === "crying" ? "1" : "0";
    const showAngryFlush = mood === "angry" ? "1" : "0";

    const viewBox = isAvatar ? "36 22 148 148" : "0 0 220 220";
    const avatarBgRect = isAvatar
      ? `<rect x="36" y="22" width="148" height="148" fill="${c.theme.avatarBg}" />`
      : "";

    // Richer Emotional FX Overlay (Character-aware!)
    const extraHappyIcon = isCat
      ? `<circle class="fx-float-bonus" cx="172" cy="54" r="6" fill="#FBBF24" stroke="#D97706" stroke-width="1.4" />`
      : c.id === "ban_gai" || c.id === "vo" || c.id === "ban_trai"
        ? `<path class="fx-float-bonus" d="M 172 56 C 172 52 167 51 167 55 C 167 58 172 61 172 61 C 172 61 177 58 177 55 C 177 51 172 52 172 56 Z" fill="#FB7185" />`
        : `<path class="fx-float-bonus" d="M 172 48 Q 172 54 178 54 Q 172 54 172 60 Q 172 54 166 54 Q 172 54 172 48 Z" fill="#38BDF8" />`;

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="w-full h-full overflow-visible" data-char-id="${c.id}">
        <defs>
          <clipPath id="${uid}-clip-l"><circle cx="91" cy="105" r="13.4" /></clipPath>
          <clipPath id="${uid}-clip-r"><circle cx="129" cy="105" r="13.4" /></clipPath>
          <clipPath id="${uid}-clip-face">${faceClipShape}</clipPath>
          <linearGradient id="${uid}-angry-flush" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EF4444" stop-opacity="0.54" />
            <stop offset="72%" stop-color="#FDA4AF" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="${uid}-sad-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366F1" stop-opacity="0.24" />
            <stop offset="70%" stop-color="#6366F1" stop-opacity="0" />
          </linearGradient>
          ${customDefs}
        </defs>

        ${avatarBgRect}
        ${isAvatar ? "" : `<ellipse class="rig-shadow" cx="110" cy="197" rx="35" ry="6" fill="#3B0764" opacity="0.15" />`}

        <!-- ==================== SHARED RIG ROOT ==================== -->
        <g class="rig-root">
          <g class="rig-legs">${legsSVG}</g>
          <g class="rig-arm-l">${armLSVG}</g>
          <g class="rig-arm-r">${armRSVG}</g>
          <g class="rig-body">${bodySVG}</g>

          <!-- ==================== SHARED HEAD ROOT ==================== -->
          <g class="rig-head">
            <g class="rig-hair-back">${hairBackSVG}</g>
            <g class="rig-ears">${earsSVG}</g>

            <!-- Face Base + Mood Shaders + Blush -->
            <g class="rig-face">
              ${faceRect}
              <rect class="rig-angry-flush" x="58" y="56" width="104" height="90" fill="url(#${uid}-angry-flush)" clip-path="url(#${uid}-clip-face)" opacity="${showAngryFlush}" />
              <rect class="rig-sad-shade" x="58" y="56" width="104" height="90" fill="url(#${uid}-sad-shade)" clip-path="url(#${uid}-clip-face)" opacity="${showCryingEyes}" />
            </g>

            <!-- 2.5D PARALLAX FACIAL FEATURES GROUP -->
            <g class="rig-face-features">
              <g class="rig-blush" opacity="0.38">
                <ellipse cx="79" cy="120" rx="8.8" ry="5" fill="#FB7185" />
                <ellipse cx="141" cy="120" rx="8.8" ry="5" fill="#FB7185" />
              </g>

              <!-- Eyes Layer -->
              <g class="rig-eyes">
                <!-- 1. Trackable Soulful Eyes (Dual Catchlights + Upper & Lower Eyelids) -->
                <g class="eyes-normal" opacity="${showNormalEyes}">
                  <circle cx="91" cy="105" r="13.6" fill="#FFFFFF" />
                  <circle cx="129" cy="105" r="13.6" fill="#FFFFFF" />
                  <g clip-path="url(#${uid}-clip-l)">
                    <g class="rig-pupils pupil-l">
                      <circle cx="91" cy="105" r="8.2" fill="${c.irisColor}" />
                      <circle cx="91" cy="105.5" r="5.2" fill="#1E1B4B" />
                      <circle cx="94" cy="102" r="2.6" fill="#FFFFFF" />
                      <circle cx="88.5" cy="108" r="1.2" fill="#FFFFFF" opacity="0.8" />
                    </g>
                    <rect class="eyelid-l" x="74" y="88" width="34" height="34" fill="${c.skinTone}" />
                    <rect class="eyelid-low-l" x="74" y="112" width="34" height="20" fill="${c.skinTone}" />
                  </g>
                  <g clip-path="url(#${uid}-clip-r)">
                    <g class="rig-pupils pupil-r">
                      <circle cx="129" cy="105" r="8.2" fill="${c.irisColor}" />
                      <circle cx="129" cy="105.5" r="5.2" fill="#1E1B4B" />
                      <circle cx="132" cy="102" r="2.6" fill="#FFFFFF" />
                      <circle cx="126.5" cy="108" r="1.2" fill="#FFFFFF" opacity="0.8" />
                    </g>
                    <rect class="eyelid-r" x="112" y="88" width="34" height="34" fill="${c.skinTone}" />
                    <rect class="eyelid-low-r" x="112" y="112" width="34" height="20" fill="${c.skinTone}" />
                  </g>
                </g>

                <!-- 2. Happy Joyful Arched Eyes (^ ^) -->
                <g class="eyes-happy" opacity="${showHappyEyes}">
                  <path d="M 79 108 C 82 93.5 100 93.5 103 108" fill="none" stroke="#3B0764" stroke-width="3.6" stroke-linecap="round" />
                  <path d="M 117 108 C 120 93.5 138 93.5 141 108" fill="none" stroke="#3B0764" stroke-width="3.6" stroke-linecap="round" />
                </g>

                <!-- 3. Surprised / Poke-Combo Sparkle Eyes -->
                <g class="eyes-surprised" opacity="0">
                  <circle cx="91" cy="105" r="14.2" fill="#FFFFFF" />
                  <circle cx="129" cy="105" r="14.2" fill="#FFFFFF" />
                  <circle cx="91" cy="105" r="6" fill="#1E1B4B" />
                  <circle cx="129" cy="105" r="6" fill="#1E1B4B" />
                  <circle cx="93.5" cy="102.5" r="2.4" fill="#FFFFFF" />
                  <circle cx="131.5" cy="102.5" r="2.4" fill="#FFFFFF" />
                </g>

                <!-- 4. Crying Squeezed Eyes + Watery Sheen + Cascading Tears -->
                <g class="eyes-crying" opacity="${showCryingEyes}">
                  <rect x="83" y="108" width="8.5" height="31" rx="4.2" fill="#38BDF8" opacity="0.52" />
                  <rect x="128.5" y="108" width="8.5" height="31" rx="4.2" fill="#38BDF8" opacity="0.52" />
                  <circle class="tear-drop-1" cx="87.2" cy="112" r="3.6" fill="#38BDF8" />
                  <circle class="tear-drop-1" cx="132.7" cy="112" r="3.6" fill="#38BDF8" />
                  <circle class="tear-drop-2" cx="87.2" cy="124" r="3" fill="#BAE6FD" />
                  <circle class="tear-drop-2" cx="132.7" cy="124" r="3" fill="#BAE6FD" />
                  <circle class="tear-drop-3" cx="84" cy="118" r="2.1" fill="#E0F2FE" />
                  <circle class="tear-drop-3" cx="136" cy="118" r="2.1" fill="#E0F2FE" />
                  <path d="M 80 100 L 98 106 L 80 112" fill="none" stroke="#3B0764" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M 140 100 L 122 106 L 140 112" fill="none" stroke="#3B0764" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                </g>
              </g>

              <!-- Brows Layer -->
              <g class="rig-brows">
                <g class="brows-warning" opacity="${showWarningBrows}">
                  <path class="brow-w-l" d="M 79 90 Q 91 87 102 90" fill="none" stroke="#3B0764" stroke-width="3.1" stroke-linecap="round" />
                  <path class="brow-w-r" d="M 118 85 Q 129 78.5 141 85" fill="none" stroke="#3B0764" stroke-width="3.1" stroke-linecap="round" />
                </g>
                <g class="brows-angry" opacity="${showAngryBrows}">
                  <line x1="77" y1="88" x2="104" y2="97.5" stroke="#3B0764" stroke-width="4.2" stroke-linecap="round" />
                  <line x1="143" y1="88" x2="116" y2="97.5" stroke="#3B0764" stroke-width="4.2" stroke-linecap="round" />
                </g>
                <g class="brows-crying" opacity="${showCryingBrows}">
                  <line x1="78" y1="93" x2="97" y2="87" stroke="#3B0764" stroke-width="3.2" stroke-linecap="round" />
                  <line x1="142" y1="93" x2="123" y2="87" stroke="#3B0764" stroke-width="3.2" stroke-linecap="round" />
                </g>
              </g>

              <!-- Mouth Layer (+ Organic Lip-Sync Container) -->
              <g class="rig-mouth">${mouthsSVG}</g>
            </g>

            <!-- Hair Bangs & Signature Accessories -->
            <g class="rig-hair-front">${hairFrontSVG}</g>
            <g class="rig-accessory">${accessorySVG}</g>

            <!-- Emotional FX Overlay -->
            ${isAvatar ? "" : `
            <g class="rig-fx">
              <g class="fx-happy" opacity="0">
                <path class="fx-spark" d="M 176 74 Q 176 82 184 82 Q 176 82 176 90 Q 176 82 168 82 Q 176 82 176 74 Z" fill="#F59E0B" />
                <path class="fx-spark" d="M 42 84 Q 42 90 48 90 Q 42 90 42 96 Q 42 90 36 90 Q 42 90 42 84 Z" fill="#EC4899" />
                <line class="fx-ray" x1="46" y1="54" x2="34" y2="48" stroke="${c.theme.accent}" stroke-width="3" stroke-linecap="round" />
                <line class="fx-ray" x1="174" y1="54" x2="186" y2="48" stroke="${c.theme.accent}" stroke-width="3" stroke-linecap="round" />
                ${extraHappyIcon}
              </g>
              <g class="fx-warning" opacity="0">
                <g class="fx-sweat">
                  <path d="M 157 68 C 157 68 165 77 165 82 C 165 86.5 161.5 90 157 90 C 152.5 90 149 86.5 149 82 C 149 77 157 68 157 68 Z" fill="#38BDF8" />
                  <ellipse cx="154.5" cy="81" rx="1.4" ry="2.8" fill="#FFFFFF" opacity="0.75" transform="rotate(-15 154.5 81)" />
                </g>
                <g class="fx-qmark" transform="translate(52, 56)">
                  <path d="M -4 -6 C -4 -10 4 -10 4 -6 C 4 -3 0 -2 0 1" fill="none" stroke="#F59E0B" stroke-width="3" stroke-linecap="round" />
                  <circle cx="0" cy="6" r="1.8" fill="#F59E0B" />
                </g>
              </g>
              <g class="fx-angry" opacity="0">
                <g class="fx-vein" transform="translate(154, 58)">
                  <path d="M -6 -2.2 Q -2.2 -2.2 -2.2 -6" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" />
                  <path d="M 6 -2.2 Q 2.2 -2.2 2.2 -6" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" />
                  <path d="M -6 2.2 Q -2.2 2.2 -2.2 6" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" />
                  <path d="M 6 2.2 Q 2.2 2.2 2.2 6" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" />
                </g>
                <circle class="fx-steam" cx="48" cy="64" r="5" fill="#FFFFFF" opacity="0.92" />
                <circle class="fx-steam" cx="172" cy="56" r="5.6" fill="#FFFFFF" opacity="0.92" />
                <circle class="fx-steam" cx="56" cy="48" r="3.6" fill="#FECDD3" opacity="0.88" />
                <circle class="fx-steam" cx="164" cy="44" r="3.8" fill="#FECDD3" opacity="0.88" />
              </g>
              <g class="fx-crying" opacity="0">
                <path class="fx-gloom" d="M 86 30 L 86 44 M 96 26 L 96 42 M 124 26 L 124 42 M 134 30 L 134 44" stroke="#818CF8" stroke-width="2.4" stroke-linecap="round" opacity="0.55" />
              </g>
            </g>`}
          </g>
        </g>
      </svg>
    `.trim();
  }

  /* ==========================================================================
   * 3. EXPRESSIVE 60FPS GSAP 3 SKELETAL RIG ENGINE (UNIFIED FOR ALL SCREENS)
   * Features:
   *  - 10 Character Personality Kinematics (Duck waddle, Lucky Cat beckon, Cyber scan...)
   *  - 2.5D Live2D Head/Face/Hair Parallax on pointer/touch
   *  - Disney Principles: Anticipation, Squash & Stretch, Follow-Through lag
   *  - Emotional Sobbing Hiccups, Impatient Foot Tap, Furious Double-Stomp
   *  - Organic Mouth Squash-Stretch Lip-Sync + Idle Eye Curiosity + Poke Combo
   * ========================================================================== */
  class MomonCharacterRig {
    constructor(svgEl) {
      this.svg = svgEl;
      this.charId = (svgEl && svgEl.getAttribute("data-char-id")) || "ban_gai";
      this.meta = CHARACTERS.find((c) => c.id === this.charId) || CHARACTERS[0];
      this.profile = this.meta.profile || { tempo: 1, bounce: 1, style: "affectionate", happyArmL: [30, 56], happyArmR: [-30, -56] };

      this.mood = "happy";
      this.loops = [];
      this.blinkTimer = null;
      this.curiosityTimer = null;
      this.quirkTimer = null;
      this.talkTimer = null;
      this.pokeTimer = null;
      this.pokeCount = 0;
      this.isTalking = false;
      this.pointerActive = false;
      this.pointerIdleTimer = null;

      // Phụ kiện chỉ được chuyển động với các vai đã được phép (tránh lệch khỏi mặt)
      this.canSwayAccessory = ["ban_gai", "con_vit"].includes(this.charId);
      this.isFaceAccessory = ["me", "thu_ky", "ba", "co_van", "meo_than_tai"].includes(this.charId);

      if (!window.gsap || !this.svg) return;

      const q = (sel) => this.svg.querySelector(sel);
      const qa = (sel) => Array.from(this.svg.querySelectorAll(sel));

      this.el = {
        shadow: q(".rig-shadow"),
        root: q(".rig-root"),
        body: q(".rig-body"),
        head: q(".rig-head"),
        hairBack: q(".rig-hair-back"),
        hairFront: q(".rig-hair-front"),
        ears: q(".rig-ears"),
        earL: q(".ear-l"),
        earR: q(".ear-r"),
        faceFeatures: q(".rig-face-features"),
        accessory: q(".rig-accessory"),
        armL: q(".rig-arm-l"),
        armR: q(".rig-arm-r"),
        legL: q(".leg-l"),
        legR: q(".leg-r"),
        blush: q(".rig-blush"),
        angryFlush: q(".rig-angry-flush"),
        sadShade: q(".rig-sad-shade"),
        eyesNormal: q(".eyes-normal"),
        eyesHappy: q(".eyes-happy"),
        eyesSurprised: q(".eyes-surprised"),
        eyesCrying: q(".eyes-crying"),
        pupilL: q(".pupil-l"),
        pupilR: q(".pupil-r"),
        eyelidL: q(".eyelid-l"),
        eyelidR: q(".eyelid-r"),
        eyelidLowL: q(".eyelid-low-l"),
        eyelidLowR: q(".eyelid-low-r"),
        browsWarning: q(".brows-warning"),
        browWL: q(".brow-w-l"),
        browWR: q(".brow-w-r"),
        browsAngry: q(".brows-angry"),
        browsCrying: q(".brows-crying"),
        mouthWrap: q(".rig-mouth"),
        mouths: {
          smile: q(".mouth-smile"),
          happy: q(".mouth-happy"),
          warning: q(".mouth-warning"),
          angry: q(".mouth-angry"),
          crying: q(".mouth-crying"),
          surprised: q(".mouth-surprised"),
          talk1: q(".mouth-talk1"),
          talk2: q(".mouth-talk2")
        },
        fxHappy: q(".fx-happy"),
        fxBonus: q(".fx-float-bonus"),
        fxWarning: q(".fx-warning"),
        fxSweat: q(".fx-sweat"),
        fxQmark: q(".fx-qmark"),
        fxAngry: q(".fx-angry"),
        fxVein: q(".fx-vein"),
        fxCrying: q(".fx-crying"),
        fxGloom: q(".fx-gloom"),
        tears1: qa(".tear-drop-1"),
        tears2: qa(".tear-drop-2"),
        tears3: qa(".tear-drop-3"),
        steams: qa(".fx-steam"),
        cyberScans: qa(".cyber-scan"),
        catBell: q(".cat-bell"),
        scarfTail: q(".scarf-tail")
      };

      // Initialize eyelids retracted cleanly
      if (this.el.eyelidL && this.el.eyelidR) {
        gsap.set([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, svgOrigin: "110 88" });
      }
      if (this.el.eyelidLowL && this.el.eyelidLowR) {
        gsap.set([this.el.eyelidLowL, this.el.eyelidLowR], { scaleY: 0, svgOrigin: "110 132" });
      }

      this._startAmbientMicroLife();
    }

    static moodFromRatio(spent, cap) {
      const r = cap ? spent / cap : 0;
      if (cap > 0 && spent >= cap) return "crying";
      if (r > 0.8) return "angry";
      if (r > 0.5) return "warning";
      return "happy";
    }

    _normalizeMood(m) {
      if (m === "sad" || m === "crying") return "crying";
      if (m === "careful" || m === "warning") return "warning";
      if (m === "angry") return "angry";
      return "happy";
    }

    clearLoops() {
      this.loops.forEach((t) => t && t.kill());
      this.loops = [];
      if (!window.gsap || !this.el) return;
      gsap.killTweensOf(
        [
          this.el.root, this.el.body, this.el.head, this.el.accessory, this.el.hairBack,
          this.el.hairFront, this.el.ears, this.el.earL, this.el.earR, this.el.shadow,
          this.el.armL, this.el.armR, this.el.legL, this.el.legR,
          this.el.mouthWrap, this.el.browWL, this.el.browWR,
          this.el.fxHappy, this.el.fxBonus, this.el.fxWarning, this.el.fxSweat,
          this.el.fxQmark, this.el.fxAngry, this.el.fxVein, this.el.fxCrying, this.el.fxGloom,
          this.el.catBell, this.el.scarfTail,
          ...this.el.tears1, ...this.el.tears2, ...this.el.tears3,
          ...this.el.steams, ...this.el.cyberScans
        ].filter(Boolean)
      );
    }

    setMouth(key) {
      if (!this.el || !window.gsap) return;
      Object.entries(this.el.mouths).forEach(([k, node]) => {
        if (node) gsap.set(node, { opacity: k === key ? 1 : 0 });
      });
    }

    getRestingMouth(mood = this.mood) {
      if (["happy", "warning", "angry", "crying"].includes(mood)) return mood;
      return "smile";
    }

    /* ---------------- NATURAL BLINKING, CURIOSITY & SIGNATURE QUIRKS ---------------- */
    _startAmbientMicroLife() {
      this.scheduleBlink();
      this._scheduleCuriosityGlance();
      this._scheduleSignatureQuirk();
    }

    scheduleBlink() {
      clearTimeout(this.blinkTimer);
      const delay = 2400 + Math.random() * 2400;
      this.blinkTimer = setTimeout(() => {
        if (!window.gsap || !this.el) return;
        if (["warning", "angry"].includes(this.mood) && this.el.eyelidL) {
          const doubleBlink = Math.random() < 0.25;
          const tl = gsap.timeline();
          tl.to([this.el.eyelidL, this.el.eyelidR], { scaleY: 1, duration: 0.055, ease: "power2.in" })
            .to([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, duration: 0.08, ease: "power2.out" });
          if (doubleBlink) {
            tl.to([this.el.eyelidL, this.el.eyelidR], { scaleY: 1, duration: 0.05, delay: 0.09, ease: "power2.in" })
              .to([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, duration: 0.08, ease: "power2.out" });
          }
        }
        this.scheduleBlink();
      }, delay);
    }

    _scheduleCuriosityGlance() {
      clearTimeout(this.curiosityTimer);
      this.curiosityTimer = setTimeout(() => {
        if (!this.pointerActive && this.el && window.gsap && this.mood === "warning") {
          // Suspicious glance left/right/up at budget bar
          const targets = [
            { x: -3.2, y: -2.2 }, // Look up-left at budget bar
            { x: 3.2, y: -2.0 },  // Look up-right at remaining amount
            { x: 0, y: 0.5 }      // Look straight at user
          ];
          const pick = targets[Math.floor(Math.random() * targets.length)];
          this._apply25DGaze(pick.x, pick.y, 0.36);
        }
        this._scheduleCuriosityGlance();
      }, 2200 + Math.random() * 2200);
    }

    _scheduleSignatureQuirk() {
      clearTimeout(this.quirkTimer);
      this.quirkTimer = setTimeout(() => {
        if (!window.gsap || !this.el) return;
        // Lucky Cat ear twitch + bell jingle
        if (this.profile.style === "lucky_cat" && this.mood !== "crying") {
          if (this.el.earR) {
            gsap.fromTo(this.el.earR, { rotation: 0, svgOrigin: "140 72" }, { rotation: 11, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out" });
          }
          if (this.el.catBell) {
            gsap.fromTo(this.el.catBell, { rotation: -12, svgOrigin: "110 144" }, { rotation: 0, duration: 0.5, ease: "elastic.out(1.2, 0.35)" });
          }
        }
        // Cyber AI Advisor holographic glasses scan sweep
        if (this.profile.style === "cyber" && this.el.cyberScans.length) {
          gsap.fromTo(
            this.el.cyberScans,
            { y: 0, opacity: 0.85 },
            { y: 32, opacity: 0, duration: 0.65, ease: "power2.inOut" }
          );
        }
        // Duck scarf flutter
        if (this.profile.style === "duck" && this.el.scarfTail) {
          gsap.fromTo(this.el.scarfTail, { rotation: -6, svgOrigin: "128 146" }, { rotation: 8, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" });
        }
        this._scheduleSignatureQuirk();
      }, 2600 + Math.random() * 2600);
    }

    /* ---------------- 2.5D LIVE2D PARALLAX GAZE TRACKING ---------------- */
    _apply25DGaze(cx, cy, duration = 0.24) {
      if (!this.el || !window.gsap) return;
      if (this.el.pupilL && this.el.pupilR && ["warning", "angry"].includes(this.mood)) {
        gsap.to([this.el.pupilL, this.el.pupilR], { x: cx, y: cy, duration, ease: "power2.out", overwrite: "auto" });
      }
      // Subtle 2.5D depth parallax across face features, bangs & back hair!
      if (this.el.faceFeatures) {
        gsap.to(this.el.faceFeatures, { x: cx * 0.45, y: cy * 0.32, duration: duration + 0.06, ease: "power2.out", overwrite: "auto" });
      }
      if (this.el.hairFront) {
        gsap.to(this.el.hairFront, { x: cx * 0.55, y: cy * 0.38, duration: duration + 0.08, ease: "power2.out", overwrite: "auto" });
      }
      if (this.el.accessory) {
        if (this.isFaceAccessory) {
          gsap.to(this.el.accessory, { x: cx * 0.45, y: cy * 0.32, duration: duration + 0.06, ease: "power2.out", overwrite: "auto" });
        } else if (this.canSwayAccessory) {
          gsap.to(this.el.accessory, { x: cx * 0.5, y: cy * 0.32, duration: duration + 0.08, ease: "power2.out", overwrite: "auto" });
        }
      }
      if (this.el.hairBack) {
        gsap.to(this.el.hairBack, { x: -cx * 0.36, y: -cy * 0.22, duration: duration + 0.1, ease: "power2.out", overwrite: "auto" });
      }
      if (this.el.ears) {
        gsap.to(this.el.ears, { x: -cx * 0.32, y: -cy * 0.18, duration: duration + 0.1, ease: "power2.out", overwrite: "auto" });
      }
    }

    lookAt(dx, dy) {
      if (!this.el || !window.gsap) return;
      this.pointerActive = true;
      clearTimeout(this.pointerIdleTimer);
      this.pointerIdleTimer = setTimeout(() => { this.pointerActive = false; }, 1600);

      const cx = Math.max(-4.2, Math.min(4.2, dx));
      const cy = Math.max(-3.2, Math.min(3.2, dy));
      this._apply25DGaze(cx, cy, 0.22);
    }

    /* ---------------- ENTRANCE, POKE COMBO & CELEBRATION ---------------- */
    playEntrancePop() {
      if (!this.el || !window.gsap) return;
      gsap.fromTo(
        this.el.root,
        { scaleX: 0.84, scaleY: 1.16, y: 14, svgOrigin: "110 194" },
        { scaleX: 1, scaleY: 1, y: 0, svgOrigin: "110 194", duration: 0.56, ease: "elastic.out(1.08, 0.48)" }
      );
      if (this.el.head) {
        gsap.fromTo(
          this.el.head,
          { y: -6, svgOrigin: "110 144" },
          { y: 0, svgOrigin: "110 144", duration: 0.5, delay: 0.06, ease: "elastic.out(1.1, 0.5)" }
        );
      }
    }

    tapReaction() {
      if (!this.el || !window.gsap) return;
      this.pokeCount++;
      clearTimeout(this.pokeTimer);
      this.pokeTimer = setTimeout(() => { this.pokeCount = 0; }, 1400);

      // Squash & stretch with follow-through head + arm pop
      gsap.fromTo(
        this.el.root,
        { scaleX: 1.15, scaleY: 0.86, svgOrigin: "110 194" },
        { scaleX: 1, scaleY: 1, svgOrigin: "110 194", duration: 0.52, ease: "elastic.out(1.18, 0.42)" }
      );
      if (this.el.head) {
        gsap.fromTo(
          this.el.head,
          { y: 4, rotation: this.pokeCount % 2 === 0 ? 7 : -7, svgOrigin: "110 144" },
          { y: 0, rotation: 0, svgOrigin: "110 144", duration: 0.58, ease: "elastic.out(1.2, 0.4)" }
        );
      }
      if (this.el.accessory && this.canSwayAccessory === true) {
        gsap.fromTo(
          this.el.accessory,
          { rotation: -14, svgOrigin: "110 56" },
          { rotation: 0, svgOrigin: "110 56", duration: 0.62, ease: "elastic.out(1.25, 0.34)" }
        );
      }

      // 3+ rapid pokes -> Brief cute surprised eye flash!
      if (this.pokeCount >= 3 && this.el.eyesSurprised) {
        const restoreMood = this.mood;
        gsap.set([this.el.eyesNormal, this.el.eyesHappy, this.el.eyesCrying], { opacity: 0 });
        gsap.set(this.el.eyesSurprised, { opacity: 1 });
        if (!this.isTalking) this.setMouth("surprised");
        setTimeout(() => {
          if (!this.el || !window.gsap) return;
          gsap.set(this.el.eyesSurprised, { opacity: 0 });
          if (restoreMood === "happy") gsap.set(this.el.eyesHappy, { opacity: 1 });
          else if (restoreMood === "crying") gsap.set(this.el.eyesCrying, { opacity: 1 });
          else gsap.set(this.el.eyesNormal, { opacity: 1 });
          if (!this.isTalking) this.setMouth(this.getRestingMouth(restoreMood));
        }, 420);
      }
    }

    celebrate() {
      if (!this.el || !window.gsap) return;
      const tl = gsap.timeline();
      tl.to(this.el.root, { y: 4, scaleY: 0.88, scaleX: 1.12, svgOrigin: "110 194", duration: 0.12, ease: "power2.in" })
        .to(this.el.root, { y: -20, scaleY: 1.08, scaleX: 0.93, svgOrigin: "110 194", duration: 0.24, ease: "power2.out" })
        .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: "110 194", duration: 0.42, ease: "elastic.out(1.15, 0.45)" })
        .to(this.el.root, { y: -14, scaleY: 1.05, scaleX: 0.96, svgOrigin: "110 194", duration: 0.2, ease: "power2.out" })
        .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: "110 194", duration: 0.36, ease: "elastic.out(1.1, 0.48)" });
    }

    /* ---------------- ORGANIC LIP-SYNC ---------------- */
    startLipSync() {
      clearInterval(this.talkTimer);
      this.isTalking = true;
      const frames = ["talk1", "talk2", "smile", "talk1", "talk2"];
      let i = 0;
      this.talkTimer = setInterval(() => {
        const frame = frames[i % frames.length];
        this.setMouth(frame);
        if (this.el && this.el.mouthWrap && window.gsap) {
          const sy = frame === "talk1" ? 1.12 : frame === "talk2" ? 0.9 : 1.0;
          const sx = frame === "talk1" ? 0.94 : 1.04;
          gsap.to(this.el.mouthWrap, { scaleY: sy, scaleX: sx, svgOrigin: "110 125", duration: 0.075, ease: "power1.out" });
        }
        i++;
      }, 86);
    }

    stopLipSync() {
      clearInterval(this.talkTimer);
      this.isTalking = false;
      if (this.el && this.el.mouthWrap && window.gsap) {
        gsap.to(this.el.mouthWrap, { scaleX: 1, scaleY: 1, svgOrigin: "110 125", duration: 0.14 });
      }
      this.setMouth(this.getRestingMouth(this.mood));
    }

    /* ---------------- 4 EMOTION STATE MACHINES WITH ANTICIPATION ---------------- */
    setMood(rawMood) {
      if (!this.el || !window.gsap) return;
      const mood = this._normalizeMood(rawMood);
      const changed = this.mood !== mood;
      this.mood = mood;
      this.clearLoops();

      // Clean baseline reset
      gsap.to(this.el.root, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, svgOrigin: "110 194", duration: 0.22 });
      gsap.to(this.el.head, { x: 0, y: 0, rotation: 0, svgOrigin: "110 144", duration: 0.22 });
      gsap.to(this.el.armL, { rotation: 0, y: 0, svgOrigin: "82 152", duration: 0.22 });
      gsap.to(this.el.armR, { rotation: 0, y: 0, svgOrigin: "138 152", duration: 0.22 });
      if (this.el.legL) gsap.to(this.el.legL, { rotation: 0, y: 0, svgOrigin: "101 178", duration: 0.22 });
      if (this.el.legR) gsap.to(this.el.legR, { rotation: 0, y: 0, svgOrigin: "119 178", duration: 0.22 });
      if (this.el.earL) gsap.to(this.el.earL, { rotation: 0, y: 0, svgOrigin: "78 72", duration: 0.24 });
      if (this.el.earR) gsap.to(this.el.earR, { rotation: 0, y: 0, svgOrigin: "142 72", duration: 0.24 });
      if (this.el.accessory) gsap.to(this.el.accessory, { rotation: 0, duration: 0.22 });
      if (this.el.shadow) gsap.to(this.el.shadow, { scaleX: 1, opacity: 0.15, svgOrigin: "110 197", duration: 0.22 });
      if (this.el.angryFlush) gsap.to(this.el.angryFlush, { opacity: 0, duration: 0.22 });
      if (this.el.sadShade) gsap.to(this.el.sadShade, { opacity: 0, duration: 0.22 });
      if (this.el.eyelidLowL && this.el.eyelidLowR) {
        gsap.to([this.el.eyelidLowL, this.el.eyelidLowR], { scaleY: 0, svgOrigin: "110 132", duration: 0.2 });
      }
      if (this.el.pupilL && this.el.pupilR) {
        gsap.to([this.el.pupilL, this.el.pupilR], { scale: 1, svgOrigin: "center", duration: 0.2 });
      }

      gsap.set(
        [
          this.el.eyesNormal, this.el.eyesHappy, this.el.eyesSurprised, this.el.eyesCrying,
          this.el.browsWarning, this.el.browsAngry, this.el.browsCrying,
          this.el.fxHappy, this.el.fxWarning, this.el.fxAngry, this.el.fxCrying
        ].filter(Boolean),
        { opacity: 0 }
      );

      if (!this.isTalking) this.setMouth(this.getRestingMouth(mood));

      // Subtle transition pop when mood changes
      if (changed) {
        gsap.fromTo(
          this.el.root,
          { scaleX: 1.07, scaleY: 0.94, svgOrigin: "110 194" },
          { scaleX: 1, scaleY: 1, svgOrigin: "110 194", duration: 0.34, ease: "back.out(2.2)" }
        );
      }

      if (mood === "happy") this._enterHappy();
      else if (mood === "warning") this._enterWarning();
      else if (mood === "angry") this._enterAngry();
      else if (mood === "crying") this._enterCrying();
    }

    /* ---------------- MOOD 1: HAPPY (PERSONALITY-DRIVEN JOY) ---------------- */
    _enterHappy() {
      const T = 1 / (this.profile.tempo || 1);
      const B = this.profile.bounce || 1;
      const st = this.profile.style;

      gsap.set(this.el.eyesHappy, { opacity: 1 });
      gsap.to(this.el.blush, { opacity: 0.58, duration: 0.25 });

      if (st === "cyber") {
        // Futuristic smooth zero-gravity micro-hover for Cố vấn AI
        this.loops.push(
          gsap.to(this.el.root, { y: -6.5, scaleY: 1.015, svgOrigin: "110 194", duration: 1.25, repeat: -1, yoyo: true, ease: "sine.inOut" }),
          gsap.to(this.el.shadow, { scaleX: 0.86, opacity: 0.1, svgOrigin: "110 197", duration: 1.25, repeat: -1, yoyo: true, ease: "sine.inOut" })
        );
      } else if (st === "duck") {
        // Comedic Duck Waddle + energetic hop!
        const waddle = gsap.timeline({ repeat: -1 });
        waddle
          .to(this.el.root, { y: -11, rotation: -4, scaleY: 1.06, scaleX: 0.95, svgOrigin: "110 194", duration: 0.26, ease: "power2.out" })
          .to(this.el.root, { y: 1.5, rotation: 0, scaleY: 0.93, scaleX: 1.07, svgOrigin: "110 194", duration: 0.2, ease: "power2.in" })
          .to(this.el.root, { y: -11, rotation: 4, scaleY: 1.06, scaleX: 0.95, svgOrigin: "110 194", duration: 0.26, ease: "power2.out" })
          .to(this.el.root, { y: 1, rotation: 0, scaleY: 0.95, scaleX: 1.05, svgOrigin: "110 194", duration: 0.2, ease: "power2.in" })
          .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: "110 194", duration: 0.24, ease: "elastic.out(1, 0.5)" })
          .to({}, { duration: 0.35 });
        this.loops.push(waddle);
        if (this.el.legL && this.el.legR) {
          this.loops.push(
            gsap.to(this.el.legL, { rotation: -12, y: -2, svgOrigin: "100 180", duration: 0.24, repeat: -1, yoyo: true, ease: "sine.inOut" }),
            gsap.to(this.el.legR, { rotation: 12, y: -2, svgOrigin: "120 180", duration: 0.24, delay: 0.24, repeat: -1, yoyo: true, ease: "sine.inOut" })
          );
        }
      } else {
        // Organic Disney anticipation -> hop -> squash landing -> settle breath
        const hop = gsap.timeline({ repeat: -1 });
        hop
          .to(this.el.root, { y: 2, scaleY: 0.95, scaleX: 1.05, svgOrigin: "110 194", duration: 0.14 * T, ease: "power1.in" })
          .to(this.el.root, { y: -9.5 * B, scaleY: 1.05, scaleX: 0.96, svgOrigin: "110 194", duration: 0.3 * T, ease: "power2.out" })
          .to(this.el.root, { y: 2, scaleY: 0.94, scaleX: 1.06, svgOrigin: "110 194", duration: 0.24 * T, ease: "power2.in" })
          .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: "110 194", duration: 0.3 * T, ease: "elastic.out(1.05, 0.48)" })
          .to({}, { duration: 0.55 * T });
        this.loops.push(hop);

        if (this.el.shadow) {
          const sh = gsap.timeline({ repeat: -1 });
          sh.to(this.el.shadow, { scaleX: 1.06, opacity: 0.18, svgOrigin: "110 197", duration: 0.14 * T })
            .to(this.el.shadow, { scaleX: 0.8, opacity: 0.08, svgOrigin: "110 197", duration: 0.3 * T })
            .to(this.el.shadow, { scaleX: 1.08, opacity: 0.2, svgOrigin: "110 197", duration: 0.24 * T })
            .to(this.el.shadow, { scaleX: 1, opacity: 0.15, svgOrigin: "110 197", duration: 0.85 * T });
          this.loops.push(sh);
        }
      }

      // Arms: Maneki-Neko beckoning for Mèo Thần Tài, flapping for Duck, cheerful wave for others
      const [aL0, aL1] = this.profile.happyArmL;
      const [aR0, aR1] = this.profile.happyArmR;
      const armDur = st === "duck" ? 0.22 : st === "lucky_cat" ? 0.44 : 0.42 * T;
      this.loops.push(
        gsap.fromTo(this.el.armL, { rotation: aL0, svgOrigin: "82 152" }, { rotation: aL1, svgOrigin: "82 152", duration: armDur, repeat: -1, yoyo: true, ease: "sine.inOut" }),
        gsap.fromTo(this.el.armR, { rotation: aR0, svgOrigin: "138 152" }, { rotation: aR1, svgOrigin: "138 152", duration: armDur, delay: st === "lucky_cat" ? 0 : 0.06, repeat: -1, yoyo: true, ease: "sine.inOut" }),
        // Delayed head sway (Follow-through principle!)
        gsap.fromTo(this.el.head, { rotation: -3.6, svgOrigin: "110 144" }, { rotation: 3.6, svgOrigin: "110 144", duration: 0.84 * T, delay: 0.1, repeat: -1, yoyo: true, ease: "sine.inOut" })
      );

      if (this.el.accessory && this.canSwayAccessory === true) {
        this.loops.push(
          gsap.fromTo(this.el.accessory, { rotation: -6, svgOrigin: "110 56" }, { rotation: 6, svgOrigin: "110 56", duration: 0.84 * T, delay: 0.22, repeat: -1, yoyo: true, ease: "sine.inOut" })
        );
      }

      if (this.el.fxHappy) {
        gsap.set(this.el.fxHappy, { opacity: 1 });
        this.loops.push(
          gsap.fromTo(this.el.fxHappy, { scale: 0.88, svgOrigin: "110 85" }, { scale: 1.09, svgOrigin: "110 85", duration: 0.52, repeat: -1, yoyo: true, ease: "sine.inOut" })
        );
        if (this.el.fxBonus) {
          this.loops.push(
            gsap.fromTo(this.el.fxBonus, { y: 4, scale: 0.75, opacity: 0.4, svgOrigin: "172 56" }, { y: -10, scale: 1.15, opacity: 1, svgOrigin: "172 56", duration: 1.15, repeat: -1, yoyo: true, ease: "sine.inOut" })
          );
        }
      }
    }

    /* ---------------- MOOD 2: WARNING (SKEPTICAL SQUINT + FOOT TAP) ---------------- */
    _enterWarning() {
      gsap.set([this.el.eyesNormal, this.el.browsWarning], { opacity: 1 });
      gsap.to(this.el.blush, { opacity: 0.22, duration: 0.25 });
      gsap.to([this.el.pupilL, this.el.pupilR], { x: 2.8, y: -1.4, duration: 0.28 });

      // Subtle skeptical lower-eyelid squint!
      if (this.el.eyelidLowL && this.el.eyelidLowR) {
        gsap.to([this.el.eyelidLowL, this.el.eyelidLowR], { scaleY: 0.26, svgOrigin: "110 132", duration: 0.28, ease: "power2.out" });
      }

      // Thinking/skeptical pose: one arm braced, one arm raised
      gsap.to(this.el.armL, { rotation: -14, svgOrigin: "82 152", duration: 0.34 });
      gsap.to(this.el.armR, { rotation: -46, svgOrigin: "138 152", duration: 0.38, ease: "back.out(1.6)" });

      // Slow sighing breath + skeptical raised eyebrow pulse
      this.loops.push(
        gsap.to(this.el.root, { scaleY: 1.025, y: -1.6, svgOrigin: "110 194", duration: 1.45, repeat: -1, yoyo: true, ease: "sine.inOut" }),
        gsap.fromTo(this.el.head, { rotation: 3.5, svgOrigin: "110 144" }, { rotation: 7.5, svgOrigin: "110 144", duration: 1.45, repeat: -1, yoyo: true, ease: "sine.inOut" })
      );

      if (this.el.browWR) {
        this.loops.push(
          gsap.fromTo(this.el.browWR, { y: 0 }, { y: -2.2, duration: 1.1, repeat: -1, yoyo: true, ease: "sine.inOut" })
        );
      }

      // Impatient rhythmic foot tap on right foot!
      if (this.el.legR) {
        const tap = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
        tap.to(this.el.legR, { rotation: -10, y: -1.5, svgOrigin: "118 182", duration: 0.14, ease: "power2.out" })
           .to(this.el.legR, { rotation: 0, y: 0, svgOrigin: "118 182", duration: 0.12, ease: "power2.in" })
           .to(this.el.legR, { rotation: -10, y: -1.5, svgOrigin: "118 182", duration: 0.14, ease: "power2.out" })
           .to(this.el.legR, { rotation: 0, y: 0, svgOrigin: "118 182", duration: 0.12, ease: "power2.in" });
        this.loops.push(tap);
      }

      if (this.el.fxWarning) {
        gsap.set(this.el.fxWarning, { opacity: 1 });
        if (this.el.fxSweat) {
          const sw = gsap.timeline({ repeat: -1 });
          sw.fromTo(this.el.fxSweat, { y: -7, opacity: 0, scale: 0.65, svgOrigin: "157 79" }, { y: 0, opacity: 1, scale: 1, duration: 0.28, ease: "back.out(2)" })
            .to(this.el.fxSweat, { y: 16, opacity: 0, duration: 0.92, ease: "power1.in" })
            .to({}, { duration: 0.5 });
          this.loops.push(sw);
        }
        if (this.el.fxQmark) {
          this.loops.push(
            gsap.fromTo(this.el.fxQmark, { y: 4, rotation: -8, scale: 0.85, opacity: 0.5 }, { y: -5, rotation: 8, scale: 1.1, opacity: 1, duration: 0.85, repeat: -1, yoyo: true, ease: "sine.inOut" })
          );
        }
      }
    }

    /* ---------------- MOOD 3: ANGRY (PUFF UP + FURIOUS DOUBLE STOMP + STEAM) ---------------- */
    _enterAngry() {
      gsap.set([this.el.eyesNormal, this.el.browsAngry], { opacity: 1 });
      if (this.el.angryFlush) gsap.to(this.el.angryFlush, { opacity: 1, duration: 0.24 });
      gsap.to(this.el.blush, { opacity: 0.72, duration: 0.24 });

      // Intense constricted pupil glare + angry lower-eyelid tension
      gsap.to([this.el.pupilL, this.el.pupilR], { x: 0, y: 0.5, scale: 0.84, svgOrigin: "center", duration: 0.18 });
      if (this.el.eyelidLowL && this.el.eyelidLowR) {
        gsap.to([this.el.eyelidLowL, this.el.eyelidLowR], { scaleY: 0.34, svgOrigin: "110 132", duration: 0.2 });
      }

      // Flattened angry cat ears
      if (this.profile.style === "lucky_cat" && this.el.earL && this.el.earR) {
        gsap.to(this.el.earL, { rotation: -22, svgOrigin: "78 72", duration: 0.24 });
        gsap.to(this.el.earR, { rotation: 22, svgOrigin: "142 72", duration: 0.24 });
      }

      // Furious arm-shaking stance (Duck flaps frantically!)
      const isDuck = this.profile.style === "duck";
      this.loops.push(
        gsap.fromTo(this.el.armL, { rotation: isDuck ? 28 : 16, svgOrigin: "82 152" }, { rotation: isDuck ? 62 : 30, svgOrigin: "82 152", duration: isDuck ? 0.11 : 0.16, repeat: -1, yoyo: true, ease: "sine.inOut" }),
        gsap.fromTo(this.el.armR, { rotation: isDuck ? -28 : -16, svgOrigin: "138 152" }, { rotation: isDuck ? -62 : -30, svgOrigin: "138 152", duration: isDuck ? 0.11 : 0.16, repeat: -1, yoyo: true, ease: "sine.inOut" })
      );

      // Furious inhale puff -> double-stomp -> tense quiver
      const stomp = gsap.timeline({ repeat: -1 });
      stomp
        .to(this.el.root, { y: -8, scaleY: 1.06, scaleX: 0.96, svgOrigin: "110 194", duration: 0.13, ease: "power2.out" })
        .to(this.el.root, { y: 2.5, scaleY: 0.9, scaleX: 1.09, svgOrigin: "110 194", duration: 0.1, ease: "power3.in" })
        .to(this.el.root, { y: -6, scaleY: 1.04, scaleX: 0.97, svgOrigin: "110 194", duration: 0.12, ease: "power2.out" })
        .to(this.el.root, { y: 2, scaleY: 0.92, scaleX: 1.07, svgOrigin: "110 194", duration: 0.1, ease: "power3.in" })
        .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: "110 194", duration: 0.18, ease: "back.out(2)" })
        .to({}, { duration: 0.36 });
      this.loops.push(stomp);

      // Alternating stomping legs
      if (this.el.legL && this.el.legR) {
        const legStomp = gsap.timeline({ repeat: -1 });
        legStomp
          .to(this.el.legL, { y: -5, svgOrigin: "100 180", duration: 0.12 })
          .to(this.el.legL, { y: 0, svgOrigin: "100 180", duration: 0.1 })
          .to(this.el.legR, { y: -5, svgOrigin: "120 180", duration: 0.12 })
          .to(this.el.legR, { y: 0, svgOrigin: "120 180", duration: 0.1 })
          .to({}, { duration: 0.55 });
        this.loops.push(legStomp);
      }

      // High-frequency rage head vibrate
      this.loops.push(
        gsap.to(this.el.head, { x: 1.8, rotation: 1.2, svgOrigin: "110 144", duration: 0.065, repeat: -1, yoyo: true, ease: "none" })
      );

      if (this.el.fxAngry) {
        gsap.set(this.el.fxAngry, { opacity: 1 });
        if (this.el.fxVein) {
          this.loops.push(
            gsap.fromTo(this.el.fxVein, { scale: 0.82, svgOrigin: "154 58" }, { scale: 1.22, svgOrigin: "154 58", duration: 0.22, repeat: -1, yoyo: true, ease: "back.out(2)" })
          );
        }
        if (this.el.steams.length) {
          this.loops.push(
            gsap.fromTo(
              this.el.steams,
              { y: 6, scale: 0.45, opacity: 0.95, transformOrigin: "center center" },
              { y: -20, scale: 1.38, opacity: 0, duration: 0.58, stagger: 0.15, repeat: -1, ease: "power1.out" }
            )
          );
        }
      }
    }

    /* ---------------- MOOD 4: CRYING (EMOTIONAL DOUBLE-HICCUP SOBBING + DROOP) ---------------- */
    _enterCrying() {
      gsap.set([this.el.eyesCrying, this.el.browsCrying], { opacity: 1 });
      if (this.el.sadShade) gsap.to(this.el.sadShade, { opacity: 1, duration: 0.35 });
      gsap.to(this.el.blush, { opacity: 0.5, duration: 0.25 });

      // Droopy sad cat ears & drooping top accessory
      if (this.profile.style === "lucky_cat" && this.el.earL && this.el.earR) {
        gsap.to(this.el.earL, { rotation: -28, y: 4, svgOrigin: "78 72", duration: 0.4, ease: "power2.out" });
        gsap.to(this.el.earR, { rotation: 28, y: 4, svgOrigin: "142 72", duration: 0.4, ease: "power2.out" });
      }
      if (this.el.accessory && this.canSwayAccessory === true && !this.profile.style.includes("cyber")) {
        gsap.to(this.el.accessory, { y: 2.5, rotation: -6, svgOrigin: "110 56", duration: 0.4 });
      }

      // Authentic Disney double-inhale hiccup -> heavy defeated exhale slump!
      const sobBody = gsap.timeline({ repeat: -1 });
      sobBody
        .to(this.el.root, { y: -2, scaleY: 1.025, scaleX: 0.98, svgOrigin: "110 194", duration: 0.14, ease: "power2.out" })
        .to(this.el.root, { y: 1, scaleY: 0.985, svgOrigin: "110 194", duration: 0.11 })
        .to(this.el.root, { y: -2.5, scaleY: 1.03, scaleX: 0.975, svgOrigin: "110 194", duration: 0.13, ease: "power2.out" })
        .to(this.el.root, { y: 4.5, scaleY: 0.945, scaleX: 1.045, svgOrigin: "110 194", duration: 0.46, ease: "sine.inOut" })
        .to(this.el.root, { y: 3, scaleY: 0.96, svgOrigin: "110 194", duration: 0.32 });
      this.loops.push(sobBody);

      // Head droops & shudders with the sob
      const sobHead = gsap.timeline({ repeat: -1 });
      sobHead
        .to(this.el.head, { y: 3.5, rotation: -2.5, svgOrigin: "110 144", duration: 0.38 })
        .to(this.el.head, { y: 8, rotation: -5.5, svgOrigin: "110 144", duration: 0.46, ease: "sine.inOut" })
        .to(this.el.head, { y: 6.5, rotation: -4, svgOrigin: "110 144", duration: 0.32 });
      this.loops.push(sobHead);

      // Asymmetric tear-wiping arms (more natural than robotic mirror!)
      gsap.to(this.el.armL, { rotation: 60, svgOrigin: "82 152", duration: 0.34, ease: "back.out(1.4)" });
      gsap.to(this.el.armR, { rotation: -64, svgOrigin: "138 152", duration: 0.34, ease: "back.out(1.4)" });
      this.loops.push(
        gsap.to(this.el.armL, { rotation: 72, svgOrigin: "82 152", duration: 0.28, delay: 0.34, repeat: -1, yoyo: true, ease: "sine.inOut" }),
        gsap.to(this.el.armR, { rotation: -76, svgOrigin: "138 152", duration: 0.28, delay: 0.48, repeat: -1, yoyo: true, ease: "sine.inOut" })
      );

      // Multi-layered cascading tears
      this.loops.push(
        gsap.fromTo(this.el.tears1, { y: 0, opacity: 1, scale: 1 }, { y: 26, opacity: 0, scale: 0.75, duration: 0.52, repeat: -1, ease: "power1.in" }),
        gsap.fromTo(this.el.tears2, { y: -10, opacity: 0.92 }, { y: 19, opacity: 0, duration: 0.52, delay: 0.24, repeat: -1, ease: "power1.in" }),
        gsap.fromTo(this.el.tears3, { y: -4, opacity: 0.85 }, { y: 22, opacity: 0, duration: 0.62, delay: 0.14, repeat: -1, ease: "power1.in" })
      );

      // Gloomy overhead lines gently pulsing
      if (this.el.fxCrying) {
        gsap.set(this.el.fxCrying, { opacity: 1 });
        if (this.el.fxGloom) {
          this.loops.push(
            gsap.fromTo(this.el.fxGloom, { y: -3, opacity: 0.35 }, { y: 3, opacity: 0.75, duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut" })
          );
        }
      }
    }

    destroy() {
      clearTimeout(this.blinkTimer);
      clearTimeout(this.curiosityTimer);
      clearTimeout(this.quirkTimer);
      clearTimeout(this.pointerIdleTimer);
      clearTimeout(this.pokeTimer);
      clearInterval(this.talkTimer);
      this.clearLoops();
    }
  }

  /* ==========================================================================
   * 4. GLOBAL EXPORTS (100% BACKWARD COMPATIBLE WITH MOMON ECOSYSTEM)
   * ========================================================================== */
  window.VaultMateCharacters = {
    list: CHARACTERS,
    byId(id) {
      return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
    },
    renderSVG(id, options = {}) {
      return buildCharacterSVG(id, options);
    },
    getAvatarSVG(id, mood = "happy", key = "av") {
      return buildCharacterSVG(id, { instanceKey: key, mood, avatarOnly: true });
    },
    getAvatarDataURL(id, mood = "happy") {
      const svg = buildCharacterSVG(id, { instanceKey: "url", mood, avatarOnly: true });
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }
  };

  window.MomonCharacterRig = MomonCharacterRig;
  window.VaultPickerRig = MomonCharacterRig;

  // Keep compatibility if character-rig.js is absent on standalone pages
  if (!window.VaultCharacterRig) {
    window.VaultCharacterRig = MomonCharacterRig;
  }
})();