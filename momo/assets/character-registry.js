(function () {
      const CHARACTERS = [
        {
          id: 'ban_gai',
          name: 'Bạn Gái',
          role: 'Người yêu giữ két',
          tag: 'Ngọt ngào • Nhắc khéo',
          desc: 'Nhẹ nhàng nhắc nhở mỗi khi bạn định chốt đơn quá tay.',
          skinTone: '#F9B4B4',
          earInner: '#EA818E',
          theme: {
            accent: '#D82D8B',
            bgHappy: 'linear-gradient(175deg, #FCE7F3 0%, #FFF1F7 48%, #FDF2F8 100%)',
            chipBg: '#FCE7F3',
            chipText: '#A50064',
            avatarBg: '#FDF2F8',
            spotlight: 'rgba(216, 45, 139, 0.24)',
          },
          dialogues: {
            happy: [
              'Hôm nay xài khéo quá nha anh! Cứ thế phát huy nhé!',
              'Ví còn dày cộm luôn, cuối tuần tụi mình đi ăn ngon nha!',
              'Anh giữ hạn mức giỏi ghê, em tặng 10 điểm luôn đó!'
            ],
            warning: [
              'Khoan chốt đơn đã anh ơi, nhìn thanh hạn mức kìa!',
              'Ê ê bớt trà sữa lại chút nha, sắp chạm mức vàng rồi đó!',
              'Mua món này có thật sự cần không đó? Suy nghĩ 5 giây nha!'
            ],
            angry: [
              'Trời ơi mới nửa ngày mà sắp bay sạch hạn mức rồi hả?!',
              'Hừm! Đã dặn giữ ví kỹ rồi mà anh cứ vung tay hoài!',
              'Không mở két thêm đâu nha, cất điện thoại ngay đi anh!'
            ],
            crying: [
              'Huhu hết sạch tiền hôm nay rồi, tối nay ăn mì gói nha...',
              'Anh tiêu lố làm két của tụi mình buồn thiu luôn rồi nè!',
              'Huhu mai nhớ tiêu chậm lại nha, đừng làm em lo nữa...'
            ]
          }
        },
        {
          id: 'vo',
          name: 'Vợ',
          role: 'Nóc nhà giữ chìa khóa',
          tag: 'Kỷ luật 5/5 • Giữ két chặt',
          desc: 'Sắc sảo, kiểm duyệt gắt gao từng khoản chi bất thường.',
          skinTone: '#F7B7B2',
          earInner: '#E48484',
          theme: {
            accent: '#BE185D',
            bgHappy: 'linear-gradient(175deg, #FFE4E6 0%, #FFF1F2 50%, #FCE7F3 100%)',
            chipBg: '#FFE4E6',
            chipText: '#9F1239',
            avatarBg: '#FFF1F2',
            spotlight: 'rgba(190, 24, 93, 0.24)',
          },
          dialogues: {
            happy: [
              'Ngoan lắm ông xã! Chi tiêu chuẩn chỉnh thế này mới yên tâm.',
              'Hạn mức còn dư nhiều đấy, cuối tháng vợ thưởng nóng cho!',
              'Tiết kiệm được một khoản kha khá rồi, xuất sắc!'
            ],
            warning: [
              'Khoản này hơi lạ nha anh, giải trình rõ xem nào?',
              'Còn chưa tới nửa hạn mức đâu, cân nhắc kỹ trước khi chuyển!',
              'Đừng tưởng vợ không để ý mấy đơn hàng lặt vặt của anh nha!'
            ],
            angry: [
              'Anh định chuyển khoản đi đâu mà nhiều thế hả?! Dừng lại ngay!',
              'Chìa khóa két vợ cầm, xin thêm vô lý là miễn bàn nhé!',
              'Báo động đỏ rồi đó ông xã, khóa app mua sắm lại ngay!'
            ],
            crying: [
              'Bao nhiêu công vợ gom góp tiết kiệm mà anh tiêu sạch trơn...',
              'Huhu ví về 0 rồi kìa, anh không thương cái két này sao...',
              'Tháng này hụt mục tiêu tiết kiệm mất rồi, buồn quá đi...'
            ]
          }
        },
        {
          id: 'me',
          name: 'Mẹ',
          role: 'Người mẹ tâm lý',
          tag: 'Ấm áp • Tiết kiệm chuẩn',
          desc: 'Luôn dặn dò ăn uống đủ chất nhưng tuyệt đối tránh lừa đảo.',
          skinTone: '#F6B8AC',
          earInner: '#E08A7C',
          theme: {
            accent: '#0D9488',
            bgHappy: 'linear-gradient(175deg, #CCFBF1 0%, #F0FDFA 50%, #ECFDF5 100%)',
            chipBg: '#CCFBF1',
            chipText: '#115E59',
            avatarBg: '#F0FDFA',
            spotlight: 'rgba(13, 148, 136, 0.22)',
          },
          dialogues: {
            happy: [
              'Con mẹ giỏi quá, biết tự lo chi tiêu gọn gàng rồi đó!',
              'Tiền mẹ giữ hộ vẫn còn nguyên vẹn, cứ ăn uống đàng hoàng nha con.',
              'Thấy con chi tiêu có kế hoạch là mẹ mừng nhất rồi!'
            ],
            warning: [
              'Con ơi, mua gì thì mua chứ nhớ chừa tiền cho cuối tuần nhé!',
              'Khoan bấm chuyển tiền con ơi, kiểm tra kỹ kẻo gặp người xấu!',
              'Hôm nay tiêu hơi nhanh rồi đó, sống chậm lại một nhịp nha con.'
            ],
            angry: [
              'Mẹ đã dặn bao nhiêu lần rồi, đừng có nghe người lạ chuyển tiền gấp!',
              'Tiêu kiểu này thì mấy chốc mà nhẵn túi hả con?!',
              'Để mẹ khóa chặt két lại cho bớt vung tay quá trán nha!'
            ],
            crying: [
              'Trời ơi hết sạch tiền trong ngày rồi, tối lấy gì ăn cơm con ơi...',
              'Mẹ lo quá, sao hôm nay con chi mạnh tay dữ vậy...',
              'Thôi đừng buồn, mai hai mẹ con mình tính lại hạn mức nhé...'
            ]
          }
        },
        {
          id: 'chong',
          name: 'Chồng',
          role: 'Trụ cột thực tế',
          tag: 'Điềm đạm • Thực tế',
          desc: 'Tính toán rõ ràng, luôn cân đối giữa chi tiêu và tích lũy.',
          skinTone: '#F3B49E',
          earInner: '#DB8B72',
          theme: {
            accent: '#1D4ED8',
            bgHappy: 'linear-gradient(175deg, #DBEAFE 0%, #EFF6FF 50%, #F0F9FF 100%)',
            chipBg: '#DBEAFE',
            chipText: '#1E40AF',
            avatarBg: '#EFF6FF',
            spotlight: 'rgba(29, 78, 216, 0.22)',
          },
          dialogues: {
            happy: [
              'Kế hoạch tài chính hôm nay rất chuẩn, tiếp tục giữ phong độ nhé!',
              'Quỹ dự phòng vẫn tăng đều, tối nay cứ yên tâm nghỉ ngơi.',
              'Chi tiêu hợp lý thế này thì mục tiêu lớn sớm hoàn thành thôi!'
            ],
            warning: [
              'Mình xem lại khoản này chút nhé, có vẻ hơi vượt dự kiến rồi.',
              'Hạn mức hôm nay còn không nhiều, ưu tiên việc thiết yếu trước nha.',
              'Khoan xác nhận vội, để anh rà lại thông tin người nhận đã.'
            ],
            angry: [
              'Không ổn rồi! Khoản chi này chạm ngưỡng báo động của két sắt!',
              'Dừng lại ngay, tài khoản nhận có dấu hiệu bất thường đó!',
              'Anh phải siết chặt lại hạn mức hôm nay để bảo vệ số dư thôi!'
            ],
            crying: [
              'Hết sạch ngân sách ngày rồi... kế hoạch tuần này vỡ trận mất!',
              'Cái ví trống trơn luôn rồi kìa, đau ví quá đi mất...',
              'Thôi rút kinh nghiệm sâu sắc, mai siết chặt kỷ luật lại nhé!'
            ]
          }
        },
        {
          id: 'ban_trai',
          name: 'Bạn Trai',
          role: 'Đồng hành gom quỹ',
          tag: 'Năng động • Gom quỹ hẹn hò',
          desc: 'Vui tính, cổ vũ tiết kiệm để cùng nhau đi du lịch cuối tháng.',
          skinTone: '#F6B8A4',
          earInner: '#E08C75',
          theme: {
            accent: '#0284C7',
            bgHappy: 'linear-gradient(175deg, #E0F2FE 0%, #F0F9FF 50%, #ECFEFF 100%)',
            chipBg: '#E0F2FE',
            chipText: '#0369A1',
            avatarBg: '#F0F9FF',
            spotlight: 'rgba(2, 132, 199, 0.22)',
          },
          dialogues: {
            happy: [
              'Đỉnh quá em ơi! Giữ được quỹ là cuối tháng đi Đà Lạt liền!',
              'Hôm nay xài siêu gọn, anh cổ vũ hết mình luôn!',
              'Tiền vẫn nằm im trong két, chuỗi kỷ luật đang đẹp như mơ!'
            ],
            warning: [
              'Ê khoan nha, đơn này mà chốt là hơi hụt quỹ trà sữa đó!',
              'Còn phân nửa hạn mức thôi nè, bình tĩnh lướt tiếp đừng mua vội!',
              'Kiểm tra kỹ shop uy tín chưa đó? Để anh check giúp cho!'
            ],
            angry: [
              'Ôi trời ơi sắp cháy túi rồi nè! Phanh gấp lại đi em ơi!',
              'Cảnh báo đỏ rồi nha, anh không duyệt mở két cho đơn này đâu!',
              'Dừng tay lại ngay, đừng để sale ảo dẫn dụ nữa!'
            ],
            crying: [
              'Huhu quỹ du lịch của tụi mình bị hụt mất một góc rồi...',
              'Ví về 0 luôn rồi kìa, thôi tối nay đi dạo công viên miễn phí nha...',
              'Đau lòng quá đi, mai tụi mình quyết tâm không tiêu vặt nữa!'
            ]
          }
        },
        {
          id: 'thu_ky',
          name: 'Thư ký',
          role: 'Trợ lý tài chính riêng',
          tag: 'Chuyên nghiệp • Rõ từng đồng',
          desc: 'Báo cáo sắc bén, minh bạch hạn mức và rà soát rủi ro 24/7.',
          skinTone: '#F8B9B4',
          earInner: '#E58A85',
          theme: {
            accent: '#4F46E5',
            bgHappy: 'linear-gradient(175deg, #E0E7FF 0%, #EEF2FF 50%, #F5F3FF 100%)',
            chipBg: '#E0E7FF',
            chipText: '#3730A3',
            avatarBg: '#EEF2FF',
            spotlight: 'rgba(79, 70, 229, 0.24)',
          },
          dialogues: {
            happy: [
              'Báo cáo: Dòng tiền hôm nay đang đạt hiệu suất tiết kiệm tối ưu.',
              'Tất cả giao dịch đều nằm trong hạn mức an toàn. Rất chuyên nghiệp!',
              'Sổ sách cân đối 100%, két bảo vệ đang ở trạng thái xanh.'
            ],
            warning: [
              'Lưu ý: Tỷ lệ chi tiêu hôm nay đã vượt mốc 50% ngân sách.',
              'Tôi đề xuất tạm hoãn giao dịch không thiết yếu để bảo toàn quỹ.',
              'Vui lòng xác minh lại thông tin người nhận trước khi thực hiện.'
            ],
            angry: [
              'Cảnh báo khẩn: Mức chi đã sát ngưỡng giới hạn ngày!',
              'Hệ thống từ chối mở thêm hạn mức khi chưa có lý do hợp lệ.',
              'Rủi ro vượt ngân sách cực cao, yêu cầu dừng giao dịch ngay!'
            ],
            crying: [
              'Rất tiếc phải báo cáo: Hạn mức khả dụng hôm nay đã về 0 VND...',
              'Chỉ số kỷ luật vừa bị gián đoạn, tôi thực sự tiếc cho kế hoạch này...',
              'Ngân sách ngày đã cạn hoàn toàn, cần tái lập kế hoạch vào ngày mai.'
            ]
          }
        },
        {
          id: 'con_vit',
          name: 'Con Vịt',
          role: 'Linh vật giữ két vui nhộn',
          tag: 'Hài hước • Cạp cạp giữ ví',
          desc: 'Lầy lội, đáng yêu, sẵn sàng kêu cạp cạp chặn đơn chốt vội.',
          skinTone: '#FACC15',
          earInner: '#F59E0B',
          theme: {
            accent: '#D97706',
            bgHappy: 'linear-gradient(175deg, #FEF3C7 0%, #FFFBEB 50%, #FEF9C3 100%)',
            chipBg: '#FEF3C7',
            chipText: '#92400E',
            avatarBg: '#FFFBEB',
            spotlight: 'rgba(245, 158, 11, 0.26)',
          },
          dialogues: {
            happy: [
              'Cạp cạp! Hôm nay bạn giữ ví quá đỉnh, Vịt vỗ cánh khen nè!',
              'Tiền còn đầy ắp trong két, Vịt đang ngồi ấp siêu kỹ luôn!',
              'Quá xịn! Cứ giữ phong độ này là cuối tháng giàu to cạp cạp!'
            ],
            warning: [
              'Cạp?! Khoan đã, món đó có ăn được không mà định mua vậy?',
              'Mỏ Vịt đánh hơi thấy mùi sắp tiêu lố rồi nha, cẩn thận đó!',
              'Hạn mức tụt một khúc rồi kìa, hít thở sâu rồi bỏ qua đi!'
            ],
            angry: [
              'CẠP CẠP CẠP! Bỏ điện thoại xuống ngay, sắp sạch ví rồi kìa!',
              'Vịt xù lông rồi đó nha! Ai cho bấm chuyển tiền lẹ dữ vậy?!',
              'Không mở két đâu! Năn nỉ cỡ nào Vịt cũng lắc đầu nguầy nguậy!'
            ],
            crying: [
              'Quạc quạc huhu... bay sạch 200k của Vịt luôn rồi sao...',
              'Huhu cái két trống trơn, Vịt không còn hạt thóc nào luôn á...',
              'Cháy túi thật rồi huhu, mai đừng bỏ đói Vịt nữa nha...'
            ]
          }
        },
        {
          id: 'ba',
          name: 'Ba',
          role: 'Người cha nguyên tắc',
          tag: 'Vững chãi • Nguyên tắc vàng',
          desc: 'Trầm tĩnh, giữ vững kỷ luật chi tiêu và đề phòng mọi bẫy tài chính.',
          skinTone: '#EFA991',
          earInner: '#D48066',
          theme: {
            accent: '#15803D',
            bgHappy: 'linear-gradient(175deg, #DCFCE7 0%, #F0FDF4 50%, #ECFDF5 100%)',
            chipBg: '#DCFCE7',
            chipText: '#166534',
            avatarBg: '#F0FDF4',
            spotlight: 'rgba(21, 128, 61, 0.22)',
          },
          dialogues: {
            happy: [
              'Tốt lắm con! Biết quản lý đồng tiền từ sớm là bản lĩnh vững vàng.',
              'Giữ được kỷ luật thế này ba rất yên tâm.',
              'Tích tiểu thành đại, cứ đều đặn mỗi ngày là đủ đầy!'
            ],
            warning: [
              'Khoan vội con, việc gì liên quan đến tiền cũng cần chậm lại 1 phút.',
              'Chi tiêu bắt đầu quá nửa hạn mức rồi, cân nhắc cho kỹ nhé.',
              'Nhớ nguyên tắc của ba: Tuyệt đối không chuyển tiền khi bị hối thúc.'
            ],
            angry: [
              'Dừng ngay! Số tiền này vượt quá giới hạn an toàn trong ngày!',
              'Ba không đồng ý mở két cho những khoản chi thiếu rõ ràng đâu!',
              'Cảnh giác cao độ lên, tuyệt đối không để mất tiền oan!'
            ],
            crying: [
              'Hết hạn mức ngày rồi con ơi... làm ba hơi buồn lòng một chút.',
              'Phá vỡ kỷ luật dễ lắm, giữ mới khó. Ngày mai chấn chỉnh lại nhé!',
              'Cạn sạch ví hôm nay rồi, tối nay nghỉ chi tiêu tuyệt đối nhé con.'
            ]
          }
        },
        {
          id: 'co_van',
          name: 'Cố vấn AI',
          role: 'Chuyên gia An ninh Tài chính',
          tag: 'Chống lừa đảo • Phân tích AI',
          desc: 'Giám sát giao dịch theo thời gian thực, chặn đứng rủi ro lừa đảo.',
          skinTone: '#F2B8B5',
          earInner: '#DA8D89',
          theme: {
            accent: '#7C3AED',
            bgHappy: 'linear-gradient(175deg, #EDE9FE 0%, #F5F3FF 50%, #EEF2FF 100%)',
            chipBg: '#EDE9FE',
            chipText: '#5B21B6',
            avatarBg: '#F5F3FF',
            spotlight: 'rgba(124, 58, 237, 0.26)',
          },
          dialogues: {
            happy: [
              'Lá chắn AI đang hoạt động: 0 rủi ro, hạn mức ở mức tối ưu.',
              'Phân tích hành vi tích cực: Tỷ lệ tiết kiệm vượt 85% người dùng.',
              'Hệ thống bảo vệ két sắt ổn định. Tiếp tục duy trì kỷ luật nhé.'
            ],
            warning: [
              'Phát hiện tốc độ chi tiêu tăng đột biến. Đề nghị rà soát lại.',
              'Đang quét độ uy tín tài khoản nhận... Vui lòng chờ xác minh.',
              'Cảnh báo sớm: Hạn mức khả dụng sắp chạm ngưỡng phòng vệ.'
            ],
            angry: [
              'NGUY HIỂM! Phát hiện dấu hiệu bất thường, đã kích hoạt khóa bảo vệ!',
              'Giao dịch vượt ngưỡng cho phép. Két sắt đang ở chế độ phong tỏa!',
              'Chặn giao dịch khẩn cấp để bảo vệ tài sản của bạn!'
            ],
            crying: [
              'Cảnh báo cạn quỹ: Số dư khả dụng hôm nay đã chạm mốc 0 VND...',
              'Mô hình dự báo bị lệch vì chi tiêu vượt trần... đang tính lại...',
              'Két ngày đã cạn kiệt, cần kích hoạt chế độ phục hồi ngay ngày mai.'
            ]
          }
        },
        {
          id: 'meo_than_tai',
          name: 'Mèo Thần Tài',
          role: 'Linh vật chiêu tài giữ lộc',
          tag: 'Chiêu tài • Giữ lộc 10/10',
          desc: 'Vẫy tay gọi lộc, giữ chặt tiền dư để mỗi ngày thêm sung túc.',
          skinTone: '#FFFFFF',
          earInner: '#FDA4AF',
          theme: {
            accent: '#E11D48',
            bgHappy: 'linear-gradient(175deg, #FFE4E6 0%, #FFF7ED 50%, #FEF2F2 100%)',
            chipBg: '#FFE4E6',
            chipText: '#BE123C',
            avatarBg: '#FFF7ED',
            spotlight: 'rgba(225, 29, 72, 0.24)',
          },
          dialogues: {
            happy: [
              'Meo meo~ Tiền vào như nước, tiền ra nhỏ giọt, lộc đầy két nè!',
              'Vẫy tay gọi tài lộc! Hôm nay chủ nhân giữ tiền siêu giỏi luôn!',
              'Chuông vàng rung leng keng, quỹ tiết kiệm đang phồng to rồi đó!'
            ],
            warning: [
              'Meo? Cẩn thận kẻo bay mất đồng xu may mắn của Mèo nha!',
              'Két lộc sắp vơi một nửa rồi đó, giữ chặt ví lại đi meo~',
              'Đừng vội bấm trả tiền, để Mèo ngửi xem có mùi hao tài không!'
            ],
            angry: [
              'GRỪ MEO!! Đụng vào két lộc là Mèo cào nhẹ bây giờ đó nha!',
              'Hao tài quá trời rồi! Mau đóng giỏ hàng lại đi chủ nhân!',
              'Chuông báo động rung ầm ầm rồi kìa, cấm tiêu thêm hôm nay!'
            ],
            crying: [
              'Meo huhu... đồng xu cuối cùng của hôm nay cũng bay mất rồi...',
              'Cạn sạch lộc trong ngày rồi huhu, Mèo buồn cụp cả tai luôn nè...',
              'Huhu mai tụi mình cùng vẫy tay gọi lộc trở lại nha chủ nhân...'
            ]
          }
        }
      ];

      /**
       * Helper: Builds cohesive Duolingo-style vector SVG for each of the 10 characters.
       * Every SVG namespaces its <defs> with `uid` to prevent cross-SVG ID collisions.
       */
      function buildCharacterSVG(charId, options = {}) {
        const c = CHARACTERS.find(item => item.id === charId) || CHARACTERS[0];
        const uid = `${c.id}-${options.instanceKey || 'main'}`;
        const isAvatar = !!options.avatarOnly;
        const mood = options.mood || 'happy';

        const isDuck = c.id === 'con_vit';
        const isCat = c.id === 'meo_than_tai';
        const isHuman = !isDuck && !isCat;

        // Shared Face Geometry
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

        // Species-specific Arms, Legs, Body, Hair & Accessories
        let legsSVG = '';
        let armLSVG = '';
        let armRSVG = '';
        let bodySVG = '';
        let hairBackSVG = '';
        let earsSVG = '';
        let hairFrontSVG = '';
        let accessorySVG = '';
        let customDefs = '';

        // Default human legs
        if (isHuman) {
          const shoeColor = {
            ban_gai: '#4C1D95', vo: '#881337', me: '#115E59', chong: '#1E293B',
            ban_trai: '#0369A1', thu_ky: '#1E1B4B', ba: '#365314', co_van: '#0F172A'
          }[c.id] || '#334155';

          legsSVG = `
            <rect x="97" y="176" width="9" height="14" rx="3" fill="${c.skinTone}" />
            <rect x="114" y="176" width="9" height="14" rx="3" fill="${c.skinTone}" />
            <rect x="97" y="183" width="9" height="6" fill="#FFFFFF" />
            <rect x="114" y="183" width="9" height="6" fill="#FFFFFF" />
            <rect x="90" y="189" width="18" height="7.5" rx="3.7" fill="${shoeColor}" />
            <rect x="112" y="189" width="18" height="7.5" rx="3.7" fill="${shoeColor}" />
          `;

          earsSVG = `
            <circle cx="65" cy="116" r="10.5" fill="${c.skinTone}" />
            <circle cx="66" cy="116" r="4.5" fill="${c.earInner}" />
            <circle cx="155" cy="116" r="10.5" fill="${c.skinTone}" />
            <circle cx="154" cy="116" r="4.5" fill="${c.earInner}" />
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
        if (c.id === 'ban_gai') {
          customDefs = `
            <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F472B6"/><stop offset="100%" stop-color="#BE185D"/>
            </linearGradient>
            <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#8B5CF6"/><stop offset="100%" stop-color="#6D28D9"/>
            </linearGradient>`;
          makeHumanArms('#FFFFFF');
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
        } else if (c.id === 'vo') {
          customDefs = `
            <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7E2246"/><stop offset="100%" stop-color="#4A0E26"/>
            </linearGradient>
            <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#EC4899"/><stop offset="100%" stop-color="#BE185D"/>
            </linearGradient>`;
          makeHumanArms('#DB2777');
          bodySVG = `
            <path d="M 80 144 C 80 141 85 140 92 140 L 128 140 C 135 140 140 141 140 144 L 144 176 C 144 180 138 182 128 182 L 92 182 C 82 182 76 180 76 176 Z" fill="url(#${uid}-outfit)" />
            <!-- Cream V-neck blouse insert + pearl necklace -->
            <polygon points="96,140 124,140 110,160" fill="#FFF1F2" />
            <circle cx="101" cy="147" r="2.2" fill="#FDE68A" />
            <circle cx="105.5" cy="151" r="2.2" fill="#FDE68A" />
            <circle cx="110" cy="152.5" r="2.4" fill="#FBBF24" />
            <circle cx="114.5" cy="151" r="2.2" fill="#FDE68A" />
            <circle cx="119" cy="147" r="2.2" fill="#FDE68A" />
            <!-- Pleated skirt hem -->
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
            <!-- Gold Pearl Hair Clip on Right Bangs -->
            <rect x="132" y="54" width="18" height="6" rx="3" fill="#F59E0B" transform="rotate(14 141 57)" />
            <circle cx="137" cy="56" r="2.4" fill="#FFFFFF" />
            <circle cx="143" cy="57.5" r="2.4" fill="#FFFFFF" />
            <!-- Gold Hoop Earrings -->
            <circle cx="62" cy="126" r="4.8" fill="none" stroke="#F59E0B" stroke-width="2.2" />
            <circle cx="158" cy="126" r="4.8" fill="none" stroke="#F59E0B" stroke-width="2.2" />
          `;
        } else if (c.id === 'me') {
          customDefs = `
            <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#44403C"/><stop offset="100%" stop-color="#1C1917"/>
            </linearGradient>
            <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#14B8A6"/><stop offset="100%" stop-color="#0F766E"/>
            </linearGradient>`;
          makeHumanArms('#0F766E');
          bodySVG = `
            <rect x="80" y="142" width="60" height="40" rx="10" fill="url(#${uid}-outfit)" />
            <!-- Crisp White Blouse Center & Collar -->
            <rect x="101" y="142" width="18" height="40" fill="#FFFFFF" />
            <polygon points="94,142 110,154 102,142" fill="#CCFBF1" />
            <polygon points="126,142 110,154 118,142" fill="#CCFBF1" />
            <circle cx="110" cy="158" r="2" fill="#0F766E" />
            <circle cx="110" cy="168" r="2" fill="#0F766E" />
          `;
          hairBackSVG = `
            <!-- Elegant High Bun -->
            <circle cx="110" cy="29" r="19" fill="url(#${uid}-hair)" />
            <path d="M 56 78 C 56 48 76 40 110 40 C 144 40 164 48 164 78 L 164 118 C 164 128 156 134 148 134 L 72 134 C 64 134 56 128 56 118 Z" fill="url(#${uid}-hair)" />
          `;
          hairFrontSVG = `
            <path d="M 65 80 C 65 53 80 41 110 41 C 140 41 155 53 155 80 C 142 74 126 67 112 60 C 98 70 81 76 65 80 Z" fill="url(#${uid}-hair)" />
            <path d="M 98 25 Q 110 19 122 25" fill="none" stroke="#A8A29E" stroke-width="2" stroke-linecap="round" opacity="0.45" />
          `;
          accessorySVG = `
            <!-- Jade Hairpin Through Bun -->
            <line x1="84" y1="34" x2="138" y2="22" stroke="#14B8A6" stroke-width="3.6" stroke-linecap="round" />
            <circle cx="140" cy="21.5" r="4.8" fill="#2DD4BF" stroke="#FFFFFF" stroke-width="1.4" />
            <!-- Thin Gold Round Glasses -->
            <circle cx="91" cy="105" r="15.5" fill="rgba(255,255,255,0.14)" stroke="#D97706" stroke-width="2.2" />
            <circle cx="129" cy="105" r="15.5" fill="rgba(255,255,255,0.14)" stroke="#D97706" stroke-width="2.2" />
            <path d="M 106.5 105 Q 110 102 113.5 105" fill="none" stroke="#D97706" stroke-width="2.2" />
          `;
        } else if (c.id === 'chong') {
          customDefs = `
            <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0F172A"/>
            </linearGradient>
            <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#1E3A8A"/>
            </linearGradient>`;
          makeHumanArms('#1E40AF');
          bodySVG = `
            <rect x="79" y="142" width="62" height="40" rx="9" fill="url(#${uid}-outfit)" />
            <!-- Crisp Shirt Collar -->
            <polygon points="94,141 110,152 103,141" fill="#DBEAFE" />
            <polygon points="126,141 110,152 117,141" fill="#DBEAFE" />
            <!-- Burgundy Necktie -->
            <polygon points="107,147 113,147 115,172 110,178 105,172" fill="#BE123C" />
            <rect x="106.5" y="144" width="7" height="5" rx="1.5" fill="#9F1239" />
            <!-- Shirt Pocket -->
            <rect x="122" y="156" width="12" height="11" rx="2" fill="#1D4ED8" stroke="#60A5FA" stroke-width="1" opacity="0.7" />
          `;
          hairBackSVG = `
            <path d="M 60 80 C 60 48 78 36 110 36 C 142 36 160 48 160 80 L 160 112 L 60 112 Z" fill="url(#${uid}-hair)" />
          `;
          hairFrontSVG = `
            <!-- Sleek Swept-Up Short Hair -->
            <path d="M 63 82 C 62 52 78 34 114 34 C 138 34 156 46 157 80 C 148 68 134 62 118 62 C 98 62 78 72 63 82 Z" fill="url(#${uid}-hair)" />
            <path d="M 82 47 Q 108 40 132 46" fill="none" stroke="#94A3B8" stroke-width="2.4" stroke-linecap="round" opacity="0.45" />
          `;
          accessorySVG = `
            <!-- Subtle Neat Cowlick Tuft -->
            <path d="M 106 35 Q 116 24 128 31" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round" />
          `;
        } else if (c.id === 'ban_trai') {
          customDefs = `
            <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#92400E"/><stop offset="100%" stop-color="#451A03"/>
            </linearGradient>
            <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/>
            </linearGradient>`;
          makeHumanArms('#0EA5E9');
          bodySVG = `
            <rect x="78" y="141" width="64" height="41" rx="11" fill="url(#${uid}-outfit)" />
            <!-- Hoodie Kangaroo Pocket -->
            <path d="M 92 165 L 128 165 L 132 180 L 88 180 Z" fill="#0369A1" opacity="0.35" />
            <!-- White Hoodie Drawstrings -->
            <line x1="101" y1="148" x2="101" y2="165" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" />
            <line x1="119" y1="148" x2="119" y2="165" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" />
            <circle cx="101" cy="166" r="2.2" fill="#E0F2FE" />
            <circle cx="119" cy="166" r="2.2" fill="#E0F2FE" />
          `;
          hairBackSVG = `
            <path d="M 56 80 C 56 46 76 34 110 34 C 144 34 164 46 164 80 L 164 114 L 56 114 Z" fill="url(#${uid}-hair)" />
          `;
          hairFrontSVG = `
            <!-- Youthful Textured Layered Fringe -->
            <path d="M 62 84 C 60 52 78 36 110 36 C 142 36 160 52 158 84 L 146 72 L 136 82 L 122 68 L 108 81 L 94 68 L 78 81 Z" fill="url(#${uid}-hair)" />
            <path d="M 80 50 Q 105 42 128 48" fill="none" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round" opacity="0.35" />
          `;
          accessorySVG = `
            <!-- Over-Ear Headphones Resting Around Neck -->
            <path d="M 82 142 Q 110 156 138 142" fill="none" stroke="#1E293B" stroke-width="5" stroke-linecap="round" />
            <rect x="75" y="135" width="11" height="17" rx="5" fill="#0F172A" stroke="#38BDF8" stroke-width="1.6" />
            <rect x="134" y="135" width="11" height="17" rx="5" fill="#0F172A" stroke="#38BDF8" stroke-width="1.6" />
          `;
        } else if (c.id === 'thu_ky') {
          customDefs = `
            <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#312E81"/><stop offset="100%" stop-color="#0F172A"/>
            </linearGradient>
            <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0F172A"/>
            </linearGradient>`;
          makeHumanArms('#1E293B');
          bodySVG = `
            <rect x="79" y="142" width="62" height="40" rx="9" fill="url(#${uid}-outfit)" />
            <!-- White Shirt V + Blazer Lapels -->
            <polygon points="96,142 124,142 110,166" fill="#FFFFFF" />
            <polygon points="88,142 98,142 106,162 93,156" fill="#475569" />
            <polygon points="132,142 122,142 114,162 127,156" fill="#475569" />
            <!-- Chic Pink Ribbon Bow -->
            <polygon points="110,149 101,144 101,154" fill="#EC4899" />
            <polygon points="110,149 119,144 119,154" fill="#EC4899" />
            <circle cx="110" cy="149" r="3" fill="#DB2777" />
          `;
          hairBackSVG = `
            <!-- Sharp Chic Blunt Bob -->
            <path d="M 52 74 C 52 46 72 36 110 36 C 148 36 168 46 168 74 L 168 136 C 168 140 162 142 154 142 L 66 142 C 58 142 52 140 52 136 Z" fill="url(#${uid}-hair)" />
          `;
          hairFrontSVG = `
            <path d="M 64 78 L 64 56 C 64 43 78 37 110 37 C 142 37 156 43 156 56 L 156 78 C 144 76 136 74 128 65 L 122 78 Z" fill="url(#${uid}-hair)" />
            <path d="M 76 52 Q 110 46 144 52" fill="none" stroke="#818CF8" stroke-width="2.4" stroke-linecap="round" opacity="0.45" />
          `;
          accessorySVG = `
            <!-- Sleek Executive Glasses -->
            <rect x="74" y="92" width="33" height="24" rx="8" fill="rgba(255,255,255,0.16)" stroke="#1E1B4B" stroke-width="2.4" />
            <rect x="113" y="92" width="33" height="24" rx="8" fill="rgba(255,255,255,0.16)" stroke="#1E1B4B" stroke-width="2.4" />
            <line x1="107" y1="103" x2="113" y2="103" stroke="#1E1B4B" stroke-width="2.4" />
            <line x1="79" y1="97" x2="86" y2="97" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.7" />
          `;
        } else if (c.id === 'con_vit') {
          customDefs = `
            <linearGradient id="${uid}-face" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FEF08A"/><stop offset="55%" stop-color="#FACC15"/><stop offset="100%" stop-color="#EAB308"/>
            </linearGradient>`;
          legsSVG = `
            <!-- Cute Orange Webbed Duck Feet -->
            <path d="M 96 178 L 96 189 L 85 193 C 83 194 84 197 88 197 L 104 197 C 107 197 107 193 104 191 L 103 178 Z" fill="#F97316" />
            <path d="M 124 178 L 124 189 L 135 193 C 137 194 136 197 132 197 L 116 197 C 113 197 113 193 116 191 L 117 178 Z" fill="#F97316" />
          `;
          armLSVG = `
            <!-- Chubby Flapping Yellow Wing Left -->
            <path d="M 82 149 C 64 146 48 158 53 170 C 58 180 76 174 84 164 Z" fill="#FACC15" stroke="#EAB308" stroke-width="1.6" />
          `;
          armRSVG = `
            <!-- Chubby Flapping Yellow Wing Right -->
            <path d="M 138 149 C 156 146 172 158 167 170 C 162 180 144 174 136 164 Z" fill="#FACC15" stroke="#EAB308" stroke-width="1.6" />
          `;
          bodySVG = `
            <!-- Round Chubby Duck Belly -->
            <ellipse cx="110" cy="160" rx="35" ry="26" fill="url(#${uid}-face)" />
            <ellipse cx="110" cy="165" rx="22" ry="16" fill="#FEF9C3" opacity="0.75" />
            <!-- Red Polka-Dot Scarf -->
            <rect x="78" y="137" width="64" height="13" rx="6.5" fill="#EF4444" />
            <path d="M 122 146 L 135 146 L 139 166 L 124 163 Z" fill="#DC2626" />
            <circle cx="88" cy="143.5" r="2.1" fill="#FFFFFF" opacity="0.9" />
            <circle cx="101" cy="143.5" r="2.1" fill="#FFFFFF" opacity="0.9" />
            <circle cx="114" cy="143.5" r="2.1" fill="#FFFFFF" opacity="0.9" />
            <circle cx="127" cy="143.5" r="2.1" fill="#FFFFFF" opacity="0.9" />
            <circle cx="131" cy="156" r="2.1" fill="#FFFFFF" opacity="0.9" />
          `;
          accessorySVG = `
            <!-- Fluffy Yellow Tuft + Cute Mint Leaf -->
            <path d="M 105 59 Q 100 42 111 45 Q 116 36 122 50 Q 116 58 110 59 Z" fill="#FACC15" />
            <path d="M 111 47 C 122 44 130 35 127 25 C 117 26 111 35 111 47 Z" fill="#22C55E" />
          `;
        } else if (c.id === 'ba') {
          customDefs = `
            <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#1E293B"/>
            </linearGradient>
            <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#4D7C0F"/><stop offset="100%" stop-color="#365314"/>
            </linearGradient>`;
          makeHumanArms('#3F6212');
          bodySVG = `
            <rect x="79" y="142" width="62" height="40" rx="9" fill="url(#${uid}-outfit)" />
            <!-- Polo Collar & Placket -->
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
            <!-- Classic Side-Parted Hair with Silver-Grey Temple Streaks -->
            <path d="M 64 82 C 64 52 80 38 110 38 C 140 38 156 52 156 82 C 144 68 130 62 114 60 C 98 63 82 70 64 82 Z" fill="url(#${uid}-hair)" />
            <path d="M 64 78 Q 70 70 77 69" fill="none" stroke="#CBD5E1" stroke-width="4.5" stroke-linecap="round" />
            <path d="M 156 78 Q 150 70 143 69" fill="none" stroke="#CBD5E1" stroke-width="4.5" stroke-linecap="round" />
          `;
          accessorySVG = `
            <!-- Square Tortoiseshell Glasses -->
            <rect x="74" y="92" width="33" height="23" rx="5" fill="rgba(255,255,255,0.14)" stroke="#78350F" stroke-width="2.8" />
            <rect x="113" y="92" width="33" height="23" rx="5" fill="rgba(255,255,255,0.14)" stroke="#78350F" stroke-width="2.8" />
            <line x1="107" y1="102" x2="113" y2="102" stroke="#78350F" stroke-width="2.8" />
            <!-- Friendly Classic Mustache -->
            <path d="M 96 121 Q 103 114 110 118 Q 117 114 124 121 Q 117 123 110 120 Q 103 123 96 121 Z" fill="#475569" />
          `;
        } else if (c.id === 'co_van') {
          customDefs = `
            <linearGradient id="${uid}-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#94A3B8"/>
            </linearGradient>
            <linearGradient id="${uid}-outfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1E1B4B"/><stop offset="100%" stop-color="#09090B"/>
            </linearGradient>`;
          makeHumanArms('#0F172A');
          bodySVG = `
            <rect x="79" y="142" width="62" height="40" rx="9" fill="url(#${uid}-outfit)" />
            <!-- Cyber Violet Turtleneck -->
            <rect x="99" y="139" width="22" height="43" rx="3" fill="#5B21B6" />
            <polygon points="88,142 99,142 103,168 90,160" fill="#1E293B" />
            <polygon points="132,142 121,142 117,168 130,160" fill="#1E293B" />
            <!-- Golden Security Shield Badge on Chest -->
            <path d="M 124 152 L 134 152 L 134 160 C 134 164.5 129 167 129 167 C 129 167 124 164.5 124 160 Z" fill="#FBBF24" stroke="#FEF3C7" stroke-width="1" />
            <path d="M 127 159 L 128.8 161 L 131.5 157" fill="none" stroke="#78350F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          `;
          hairBackSVG = `
            <path d="M 58 80 C 58 46 78 35 110 35 C 142 35 162 46 162 80 L 162 114 L 58 114 Z" fill="url(#${uid}-hair)" />
          `;
          hairFrontSVG = `
            <!-- Sleek Modern Swept Silver Hair -->
            <path d="M 62 82 C 62 48 80 35 114 35 C 142 35 158 48 158 80 C 146 66 128 58 106 60 C 86 62 74 72 62 82 Z" fill="url(#${uid}-hair)" />
            <path d="M 80 48 Q 112 40 136 48" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.85" />
          `;
          accessorySVG = `
            <!-- Futuristic Round Violet-Tinted Cyber Glasses -->
            <circle cx="91" cy="105" r="16" fill="rgba(139, 92, 246, 0.25)" stroke="#8B5CF6" stroke-width="2.5" />
            <circle cx="129" cy="105" r="16" fill="rgba(139, 92, 246, 0.25)" stroke="#8B5CF6" stroke-width="2.5" />
            <line x1="107" y1="105" x2="113" y2="105" stroke="#8B5CF6" stroke-width="2.5" />
            <line x1="81" y1="98" x2="88" y2="95" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
            <line x1="119" y1="98" x2="126" y2="95" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
          `;
        } else if (c.id === 'meo_than_tai') {
          legsSVG = `
            <!-- Cute Chubby White Cat Paws -->
            <ellipse cx="97" cy="188" rx="11" ry="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />
            <ellipse cx="123" cy="188" rx="11" ry="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />
            <circle cx="97" cy="189" r="3.2" fill="#FDA4AF" />
            <circle cx="123" cy="189" r="3.2" fill="#FDA4AF" />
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
            <!-- Chubby Lucky Cat Body -->
            <ellipse cx="110" cy="162" rx="34" ry="25" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.6" />
            <!-- Golden Lucky Coin on Belly -->
            <circle cx="110" cy="169" r="11.5" fill="#FBBF24" stroke="#D97706" stroke-width="1.8" />
            <rect x="106.5" y="165.5" width="7" height="7" rx="1" fill="#FEF3C7" stroke="#D97706" stroke-width="1.2" />
            <!-- Red Collar + Shiny Gold Bell -->
            <path d="M 80 142 Q 110 152 140 142" fill="none" stroke="#DC2626" stroke-width="8" stroke-linecap="round" />
            <circle cx="110" cy="150" r="6.5" fill="#FBBF24" stroke="#B45309" stroke-width="1.5" />
            <line x1="106" y1="151" x2="114" y2="151" stroke="#B45309" stroke-width="1.4" />
            <circle cx="110" cy="152.5" r="1.4" fill="#B45309" />
          `;
          hairBackSVG = `
            <!-- Calico Cat Ears (Gold Left, Rose Right) -->
            <path d="M 67 82 L 60 42 L 94 64 Z" fill="#F59E0B" stroke="#E2E8F0" stroke-width="1.2" stroke-linejoin="round" />
            <path d="M 69 75 L 66 52 L 86 65 Z" fill="#FDA4AF" />
            <path d="M 153 82 L 160 42 L 126 64 Z" fill="#F43F5E" stroke="#E2E8F0" stroke-width="1.2" stroke-linejoin="round" />
            <path d="M 151 75 L 154 52 L 134 65 Z" fill="#FDA4AF" />
          `;
          hairFrontSVG = `
            <!-- Cute Forehead Calico Markings -->
            <path d="M 103 63 L 103 73 M 110 62 L 110 75 M 117 63 L 117 73" stroke="#F59E0B" stroke-width="3.2" stroke-linecap="round" />
          `;
          accessorySVG = `
            <!-- Cute Cat Whiskers -->
            <line x1="56" y1="112" x2="72" y2="114" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
            <line x1="55" y1="120" x2="72" y2="119" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
            <line x1="164" y1="112" x2="148" y2="114" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
            <line x1="165" y1="120" x2="148" y2="119" stroke="#64748B" stroke-width="2" stroke-linecap="round" />
            <!-- Tiny Pink Nose -->
            <polygon points="107,114 113,114 110,118" fill="#FB7185" />
          `;
        }

        // ==================== SHARED EXPRESSIVE MOUTHS (ADAPTED FOR DUCK BEAK / CAT / HUMAN) ====================
        let mouthsSVG = '';
        if (isDuck) {
          mouthsSVG = `
            <g class="mouth-smile">
              <ellipse cx="110" cy="121" rx="15" ry="7.5" fill="#F97316" />
              <path d="M 99 121 Q 110 126 121 121" fill="none" stroke="#9A3412" stroke-width="1.8" stroke-linecap="round" />
            </g>
            <g class="mouth-happy" opacity="0">
              <ellipse cx="110" cy="118" rx="15.5" ry="7" fill="#FB923C" />
              <path d="M 97 120 C 97 132 103 135 110 135 C 117 135 123 132 123 120 Z" fill="#9A3412" />
              <ellipse cx="110" cy="131" rx="7.5" ry="3.5" fill="#F43F5E" />
            </g>
            <g class="mouth-warning" opacity="0">
              <ellipse cx="110" cy="122" rx="13.5" ry="6.2" fill="#F97316" />
              <line x1="101" y1="122" x2="119" y2="122" stroke="#9A3412" stroke-width="1.8" stroke-linecap="round" />
            </g>
            <g class="mouth-angry" opacity="0">
              <path d="M 96 128 C 96 115 103 113 110 113 C 117 113 124 115 124 128 Z" fill="#EA580C" />
              <ellipse cx="110" cy="124" rx="9" ry="5" fill="#7C2D12" />
            </g>
            <g class="mouth-crying" opacity="0">
              <ellipse cx="110" cy="123" rx="11" ry="8" fill="#F97316" />
              <circle cx="110" cy="125" r="4.5" fill="#7C2D12" />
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
            ? `<path class="mouth-smile" d="M 101 122 Q 105.5 127 110 122 Q 114.5 127 119 122" fill="none" stroke="#3B0764" stroke-width="2.8" stroke-linecap="round" />`
            : `<path class="mouth-smile" d="M 103 123 Q 110 130 117 123" fill="none" stroke="#3B0764" stroke-width="2.9" stroke-linecap="round" />`;

          mouthsSVG = `
            ${smilePath}
            <g class="mouth-happy" opacity="0">
              <path d="M 96 119 L 124 119 C 124 136 117 139 110 139 C 103 139 96 136 96 119 Z" fill="#3B0764" />
              <path d="M 105 119 L 115 119 L 115 122 C 115 123.5 113 124 110 124 C 107 124 105 123.5 105 122 Z" fill="#FFFFFF" />
              <ellipse cx="110" cy="134.5" rx="8.5" ry="3.8" fill="#F43F5E" />
            </g>
            <path class="mouth-warning" d="M 103 126 Q 110 123 117 126" fill="none" stroke="#3B0764" stroke-width="2.9" stroke-linecap="round" opacity="0" />
            <g class="mouth-angry" opacity="0">
              <path d="M 98 134 C 98 120 104 118 110 118 C 116 118 122 120 122 134 Z" fill="#3B0764" />
              <path d="M 105 118.5 L 115 118.5 L 115 121.5 C 115 122.5 113 123 110 123 C 107 123 105 122.5 105 121.5 Z" fill="#FFFFFF" />
              <ellipse cx="110" cy="131" rx="7.5" ry="3.2" fill="#F43F5E" />
            </g>
            <g class="mouth-crying" opacity="0">
              <ellipse cx="110" cy="127" rx="6.2" ry="7.2" fill="#3B0764" />
              <ellipse cx="110" cy="131" rx="3.8" ry="2.2" fill="#F43F5E" />
            </g>
            <g class="mouth-talk1" opacity="0">
              <ellipse cx="110" cy="126" rx="7.2" ry="5.8" fill="#3B0764" />
              <ellipse cx="110" cy="129.5" rx="4.4" ry="2" fill="#F43F5E" />
            </g>
            <g class="mouth-talk2" opacity="0">
              <ellipse cx="110" cy="125.5" rx="4.6" ry="3.4" fill="#3B0764" />
            </g>
          `;
        }

        // Static initial mood visibility (critical for crisp static avatars & thumbnails!)
        const showHappyEyes = mood === 'happy' ? '1' : '0';
        const showNormalEyes = (mood === 'warning' || mood === 'angry') ? '1' : '0';
        const showCryingEyes = mood === 'crying' ? '1' : '0';
        const showWarningBrows = mood === 'warning' ? '1' : '0';
        const showAngryBrows = mood === 'angry' ? '1' : '0';
        const showCryingBrows = mood === 'crying' ? '1' : '0';
        const showAngryFlush = mood === 'angry' ? '1' : '0';

        // Adjust initial mouth visibility for static snapshot avatars
        let finalMouthsSVG = mouthsSVG;
        if (isAvatar) {
          finalMouthsSVG = mouthsSVG
            .replace('class="mouth-smile"', `class="mouth-smile" opacity="${mood === 'smile' ? '1' : '0'}"`)
            .replace('class="mouth-happy" opacity="0"', `class="mouth-happy" opacity="${mood === 'happy' ? '1' : '0'}"`)
            .replace('class="mouth-warning" d=', `class="mouth-warning" opacity="${mood === 'warning' ? '1' : '0'}" d=`)
            .replace('class="mouth-warning" opacity="0"', `class="mouth-warning" opacity="${mood === 'warning' ? '1' : '0'}"`)
            .replace('class="mouth-angry" opacity="0"', `class="mouth-angry" opacity="${mood === 'angry' ? '1' : '0'}"`)
            .replace('class="mouth-crying" opacity="0"', `class="mouth-crying" opacity="${mood === 'crying' ? '1' : '0'}"`);
        }

        const viewBox = isAvatar ? '36 22 148 148' : '0 0 220 220';
        const avatarBgRect = isAvatar
          ? `<rect x="36" y="22" width="148" height="148" fill="${c.theme.avatarBg}" />`
          : '';

        return `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="w-full h-full overflow-visible" data-char-id="${c.id}">
            <defs>
              <clipPath id="${uid}-clip-l"><circle cx="91" cy="105" r="13.2" /></clipPath>
              <clipPath id="${uid}-clip-r"><circle cx="129" cy="105" r="13.2" /></clipPath>
              <clipPath id="${uid}-clip-face">${faceClipShape}</clipPath>
              <linearGradient id="${uid}-angry-flush" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#EF4444" stop-opacity="0.48" />
                <stop offset="72%" stop-color="#FDA4AF" stop-opacity="0" />
              </linearGradient>
              ${customDefs}
            </defs>

            ${avatarBgRect}

            <!-- Soft Ground Shadow -->
            ${isAvatar ? '' : `<ellipse class="rig-shadow" cx="110" cy="197" rx="34" ry="6" fill="#3B0764" opacity="0.14" />`}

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

                <!-- Face Base + Flush + Blush -->
                <g class="rig-face">
                  ${faceRect}
                  <rect class="rig-angry-flush" x="58" y="56" width="104" height="90" fill="url(#${uid}-angry-flush)" clip-path="url(#${uid}-clip-face)" opacity="${showAngryFlush}" />
                  <g class="rig-blush" opacity="0.38">
                    <ellipse cx="79" cy="120" rx="8.5" ry="4.8" fill="#FB7185" />
                    <ellipse cx="141" cy="120" rx="8.5" ry="4.8" fill="#FB7185" />
                  </g>
                </g>

                <!-- Eyes Layer -->
                <g class="rig-eyes">
                  <!-- Normal Trackable Eyes + Eyelids -->
                  <g class="eyes-normal" opacity="${showNormalEyes}">
                    <circle cx="91" cy="105" r="13.5" fill="#FFFFFF" />
                    <circle cx="129" cy="105" r="13.5" fill="#FFFFFF" />
                    <g clip-path="url(#${uid}-clip-l)">
                      <g class="rig-pupils pupil-l">
                        <circle cx="91" cy="105" r="7.4" fill="#3B0764" />
                        <circle cx="93.5" cy="102.5" r="2.3" fill="#FFFFFF" />
                      </g>
                      <rect class="eyelid-l" x="74" y="88" width="34" height="34" fill="${c.skinTone}" transform="scale(1, 0)" />
                    </g>
                    <g clip-path="url(#${uid}-clip-r)">
                      <g class="rig-pupils pupil-r">
                        <circle cx="129" cy="105" r="7.4" fill="#3B0764" />
                        <circle cx="131.5" cy="102.5" r="2.3" fill="#FFFFFF" />
                      </g>
                      <rect class="eyelid-r" x="112" y="88" width="34" height="34" fill="${c.skinTone}" transform="scale(1, 0)" />
                    </g>
                  </g>

                  <!-- Happy Arched Eyes (^ ^) -->
                  <g class="eyes-happy" opacity="${showHappyEyes}">
                    <path d="M 79 108 C 82 94 100 94 103 108" fill="none" stroke="#3B0764" stroke-width="3.4" stroke-linecap="round" />
                    <path d="M 117 108 C 120 94 138 94 141 108" fill="none" stroke="#3B0764" stroke-width="3.4" stroke-linecap="round" />
                  </g>

                  <!-- Crying Squeezed Eyes (> <) & Streaming Vector Tears -->
                  <g class="eyes-crying" opacity="${showCryingEyes}">
                    <rect x="83" y="108" width="8.5" height="30" rx="4.2" fill="#38BDF8" opacity="0.55" />
                    <rect x="128.5" y="108" width="8.5" height="30" rx="4.2" fill="#38BDF8" opacity="0.55" />
                    <circle class="tear-drop-1" cx="87.2" cy="113" r="3.4" fill="#38BDF8" />
                    <circle class="tear-drop-1" cx="132.7" cy="113" r="3.4" fill="#38BDF8" />
                    <circle class="tear-drop-2" cx="87.2" cy="126" r="2.8" fill="#BAE6FD" />
                    <circle class="tear-drop-2" cx="132.7" cy="126" r="2.8" fill="#BAE6FD" />
                    <path d="M 80 100 L 98 106 L 80 112" fill="none" stroke="#3B0764" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M 140 100 L 122 106 L 140 112" fill="none" stroke="#3B0764" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
                  </g>
                </g>

                <!-- Brows Layer -->
                <g class="rig-brows">
                  <g class="brows-warning" opacity="${showWarningBrows}">
                    <path d="M 79 90 Q 91 87 102 90" fill="none" stroke="#3B0764" stroke-width="3" stroke-linecap="round" />
                    <path d="M 118 85 Q 129 79 141 85" fill="none" stroke="#3B0764" stroke-width="3" stroke-linecap="round" />
                  </g>
                  <g class="brows-angry" opacity="${showAngryBrows}">
                    <line x1="78" y1="89" x2="104" y2="97" stroke="#3B0764" stroke-width="4" stroke-linecap="round" />
                    <line x1="142" y1="89" x2="116" y2="97" stroke="#3B0764" stroke-width="4" stroke-linecap="round" />
                  </g>
                  <g class="brows-crying" opacity="${showCryingBrows}">
                    <line x1="79" y1="92" x2="96" y2="87" stroke="#3B0764" stroke-width="3" stroke-linecap="round" />
                    <line x1="141" y1="92" x2="124" y2="87" stroke="#3B0764" stroke-width="3" stroke-linecap="round" />
                  </g>
                </g>

                <!-- Mouth Layer (+ Lip-Sync) -->
                <g class="rig-mouth">${finalMouthsSVG}</g>

                <!-- Hair Bangs & Signature Accessories -->
                <g class="rig-hair-front">${hairFrontSVG}</g>
                <g class="rig-accessory">${accessorySVG}</g>

                <!-- Emotional FX Overlay -->
                ${isAvatar ? '' : `
                <g class="rig-fx">
                  <g class="fx-happy" opacity="0">
                    <path class="fx-spark" d="M 176 74 Q 176 82 184 82 Q 176 82 176 90 Q 176 82 168 82 Q 176 82 176 74 Z" fill="#F59E0B" />
                    <path class="fx-spark" d="M 42 84 Q 42 90 48 90 Q 42 90 42 96 Q 42 90 36 90 Q 42 90 42 84 Z" fill="#EC4899" />
                    <line x1="46" y1="54" x2="34" y2="48" stroke="${c.theme.accent}" stroke-width="3" stroke-linecap="round" />
                    <line x1="174" y1="54" x2="186" y2="48" stroke="${c.theme.accent}" stroke-width="3" stroke-linecap="round" />
                  </g>
                  <g class="fx-warning" opacity="0">
                    <path d="M 157 68 C 157 68 165 77 165 82 C 165 86.5 161.5 90 157 90 C 152.5 90 149 86.5 149 82 C 149 77 157 68 157 68 Z" fill="#38BDF8" />
                    <ellipse cx="154.5" cy="81" rx="1.4" ry="2.8" fill="#FFFFFF" opacity="0.7" transform="rotate(-15 154.5 81)" />
                  </g>
                  <g class="fx-angry" opacity="0">
                    <g transform="translate(154, 58)">
                      <path d="M -6 -2.2 Q -2.2 -2.2 -2.2 -6" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" />
                      <path d="M 6 -2.2 Q 2.2 -2.2 2.2 -6" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" />
                      <path d="M -6 2.2 Q -2.2 2.2 -2.2 6" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" />
                      <path d="M 6 2.2 Q 2.2 2.2 2.2 6" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" />
                    </g>
                    <circle class="fx-steam" cx="50" cy="60" r="4.8" fill="#FFFFFF" opacity="0.9" />
                    <circle class="fx-steam" cx="170" cy="52" r="5.5" fill="#FFFFFF" opacity="0.9" />
                  </g>
                </g>`}
              </g>
            </g>
          </svg>
        `.trim();
      }

      // Reusable Global Registry API
      window.VaultMateCharacters = {
        list: CHARACTERS,
        byId(id) {
          return CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
        },
        renderSVG(id, options = {}) {
          return buildCharacterSVG(id, options);
        },
        getAvatarSVG(id, mood = 'happy', key = 'av') {
          return buildCharacterSVG(id, { instanceKey: key, mood, avatarOnly: true });
        },
        getAvatarDataURL(id, mood = 'happy') {
          const svg = buildCharacterSVG(id, { instanceKey: 'url', mood, avatarOnly: true });
          return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        }
      };
    })();
class VaultCharacterRig {
      constructor(svgEl) {
        this.svg = svgEl;
        this.mood = 'happy';
        this.loops = [];
        this.blinkTimer = null;
        this.talkTimer = null;
        this.isTalking = false;

        const q = (sel) => this.svg.querySelector(sel);
        const qa = (sel) => Array.from(this.svg.querySelectorAll(sel));

        this.el = {
          shadow: q('.rig-shadow'),
          root: q('.rig-root'),
          head: q('.rig-head'),
          hairBack: q('.rig-hair-back'),
          accessory: q('.rig-accessory'),
          armL: q('.rig-arm-l'),
          armR: q('.rig-arm-r'),
          blush: q('.rig-blush'),
          angryFlush: q('.rig-angry-flush'),
          eyesNormal: q('.eyes-normal'),
          eyesHappy: q('.eyes-happy'),
          eyesCrying: q('.eyes-crying'),
          pupilL: q('.pupil-l'),
          pupilR: q('.pupil-r'),
          eyelidL: q('.eyelid-l'),
          eyelidR: q('.eyelid-r'),
          browsWarning: q('.brows-warning'),
          browsAngry: q('.brows-angry'),
          browsCrying: q('.brows-crying'),
          mouths: {
            smile: q('.mouth-smile'),
            happy: q('.mouth-happy'),
            warning: q('.mouth-warning'),
            angry: q('.mouth-angry'),
            crying: q('.mouth-crying'),
            talk1: q('.mouth-talk1'),
            talk2: q('.mouth-talk2'),
          },
          fxHappy: q('.fx-happy'),
          fxWarning: q('.fx-warning'),
          fxAngry: q('.fx-angry'),
          tears1: qa('.tear-drop-1'),
          tears2: qa('.tear-drop-2'),
          steams: qa('.fx-steam'),
        };

        if (this.el.eyelidL && this.el.eyelidR) {
          gsap.set([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, transformOrigin: 'top center' });
        }
        this.scheduleBlink();
      }

      clearLoops() {
        this.loops.forEach(t => t && t.kill());
        this.loops = [];
        gsap.killTweensOf([
          this.el.root, this.el.head, this.el.accessory, this.el.hairBack, this.el.shadow,
          this.el.armL, this.el.armR, this.el.fxHappy, this.el.fxWarning, this.el.fxAngry,
          ...this.el.tears1, ...this.el.tears2, ...this.el.steams
        ].filter(Boolean));
      }

      setMouth(key) {
        Object.entries(this.el.mouths).forEach(([k, node]) => {
          if (node) gsap.set(node, { opacity: k === key ? 1 : 0 });
        });
      }

      getRestingMouth(mood = this.mood) {
        if (mood === 'happy') return 'happy';
        if (mood === 'warning') return 'warning';
        if (mood === 'angry') return 'angry';
        if (mood === 'crying') return 'crying';
        return 'smile';
      }

      scheduleBlink() {
        clearTimeout(this.blinkTimer);
        const delay = 2800 + Math.random() * 2100;
        this.blinkTimer = setTimeout(() => {
          if (['warning', 'angry'].includes(this.mood) && this.el.eyelidL) {
            const tl = gsap.timeline();
            tl.to([this.el.eyelidL, this.el.eyelidR], { scaleY: 1, duration: 0.055, ease: 'power2.in' })
              .to([this.el.eyelidL, this.el.eyelidR], { scaleY: 0, duration: 0.085, ease: 'power2.out' });
          }
          this.scheduleBlink();
        }, delay);
      }

      lookAt(dx, dy) {
        if (!['warning', 'angry'].includes(this.mood) || !this.el.pupilL) return;
        const cx = Math.max(-3.8, Math.min(3.8, dx));
        const cy = Math.max(-3.0, Math.min(3.0, dy));
        gsap.to([this.el.pupilL, this.el.pupilR], { x: cx, y: cy, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
      }

      playEntrancePop() {
        gsap.fromTo(this.el.root,
          { scaleX: 0.86, scaleY: 1.14, y: 10, svgOrigin: '110 194' },
          { scaleX: 1, scaleY: 1, y: 0, svgOrigin: '110 194', duration: 0.5, ease: 'elastic.out(1.05, 0.5)' }
        );
      }

      tapReaction() {
        gsap.fromTo(this.el.root,
          { scaleX: 1.13, scaleY: 0.88, svgOrigin: '110 194' },
          { scaleX: 1, scaleY: 1, svgOrigin: '110 194', duration: 0.48, ease: 'elastic.out(1.15, 0.42)' }
        );
        if (this.el.accessory) {
          gsap.fromTo(this.el.accessory,
            { rotation: -12, svgOrigin: '110 56' },
            { rotation: 0, svgOrigin: '110 56', duration: 0.58, ease: 'elastic.out(1.2, 0.35)' }
          );
        }
      }

      celebrate() {
        gsap.fromTo(this.el.root,
          { y: 0, scaleY: 0.92, scaleX: 1.08, svgOrigin: '110 194' },
          { y: -16, scaleY: 1.06, scaleX: 0.95, svgOrigin: '110 194', duration: 0.24, yoyo: true, repeat: 3, ease: 'power2.out' }
        );
      }

      startLipSync() {
        clearInterval(this.talkTimer);
        this.isTalking = true;
        const frames = ['talk1', 'talk2', 'smile', 'talk1'];
        let i = 0;
        this.talkTimer = setInterval(() => {
          this.setMouth(frames[i % frames.length]);
          i++;
        }, 88);
      }

      stopLipSync() {
        clearInterval(this.talkTimer);
        this.isTalking = false;
        this.setMouth(this.getRestingMouth(this.mood));
      }

      setMood(mood) {
        this.mood = mood;
        this.clearLoops();

        // Clean baseline reset
        gsap.to(this.el.root, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, svgOrigin: '110 194', duration: 0.22 });
        gsap.to(this.el.head, { x: 0, y: 0, rotation: 0, svgOrigin: '110 144', duration: 0.22 });
        gsap.to(this.el.armL, { rotation: 0, svgOrigin: '82 152', duration: 0.22 });
        gsap.to(this.el.armR, { rotation: 0, svgOrigin: '138 152', duration: 0.22 });
        if (this.el.accessory) gsap.to(this.el.accessory, { rotation: 0, y: 0, svgOrigin: '110 56', duration: 0.22 });
        if (this.el.shadow) gsap.to(this.el.shadow, { scaleX: 1, opacity: 0.14, svgOrigin: '110 197', duration: 0.22 });
        if (this.el.angryFlush) gsap.to(this.el.angryFlush, { opacity: 0, duration: 0.2 });

        gsap.set([
          this.el.eyesNormal, this.el.eyesHappy, this.el.eyesCrying,
          this.el.browsWarning, this.el.browsAngry, this.el.browsCrying,
          this.el.fxHappy, this.el.fxWarning, this.el.fxAngry
        ].filter(Boolean), { opacity: 0 });

        if (!this.isTalking) {
          this.setMouth(this.getRestingMouth(mood));
        }

        if (mood === 'happy') this._enterHappy();
        else if (mood === 'warning') this._enterWarning();
        else if (mood === 'angry') this._enterAngry();
        else if (mood === 'crying') this._enterCrying();
      }

      _enterHappy() {
        gsap.set(this.el.eyesHappy, { opacity: 1 });
        gsap.to(this.el.blush, { opacity: 0.56, duration: 0.25 });

        // Bouncy Duolingo hop & breathe loop
        const hop = gsap.timeline({ repeat: -1 });
        hop.to(this.el.root, { y: -9, scaleY: 1.045, scaleX: 0.965, svgOrigin: '110 194', duration: 0.34, ease: 'power2.out' })
           .to(this.el.root, { y: 1.5, scaleY: 0.955, scaleX: 1.045, svgOrigin: '110 194', duration: 0.26, ease: 'power2.in' })
           .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: '110 194', duration: 0.24, ease: 'elastic.out(1, 0.5)' })
           .to({}, { duration: 0.5 });
        this.loops.push(hop);

        if (this.el.shadow) {
          const sh = gsap.timeline({ repeat: -1 });
          sh.to(this.el.shadow, { scaleX: 0.82, opacity: 0.09, svgOrigin: '110 197', duration: 0.34 })
            .to(this.el.shadow, { scaleX: 1.06, opacity: 0.18, svgOrigin: '110 197', duration: 0.26 })
            .to(this.el.shadow, { scaleX: 1, opacity: 0.14, svgOrigin: '110 197', duration: 0.74 });
          this.loops.push(sh);
        }

        // Joyful raised waving arms
        this.loops.push(
          gsap.fromTo(this.el.armL, { rotation: 34, svgOrigin: '82 152' }, { rotation: 58, svgOrigin: '82 152', duration: 0.38, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
          gsap.fromTo(this.el.armR, { rotation: -34, svgOrigin: '138 152' }, { rotation: -58, svgOrigin: '138 152', duration: 0.38, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
          gsap.fromTo(this.el.head, { rotation: -3.2, svgOrigin: '110 144' }, { rotation: 3.2, svgOrigin: '110 144', duration: 0.76, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        );

        if (this.el.accessory) {
          this.loops.push(
            gsap.fromTo(this.el.accessory, { rotation: -5, svgOrigin: '110 56' }, { rotation: 5, svgOrigin: '110 56', duration: 0.76, delay: 0.14, repeat: -1, yoyo: true, ease: 'sine.inOut' })
          );
        }

        if (this.el.fxHappy) {
          gsap.set(this.el.fxHappy, { opacity: 1 });
          this.loops.push(
            gsap.fromTo(this.el.fxHappy, { scale: 0.88, svgOrigin: '110 85' }, { scale: 1.08, svgOrigin: '110 85', duration: 0.48, repeat: -1, yoyo: true, ease: 'sine.inOut' })
          );
        }
      }

      _enterWarning() {
        gsap.set([this.el.eyesNormal, this.el.browsWarning], { opacity: 1 });
        gsap.to(this.el.blush, { opacity: 0.24, duration: 0.25 });
        gsap.to([this.el.pupilL, this.el.pupilR], { x: 2.8, y: -1, duration: 0.25 });

        // Skeptical tilted head + one arm raised near chin/hip
        gsap.to(this.el.armL, { rotation: -12, svgOrigin: '82 152', duration: 0.32 });
        gsap.to(this.el.armR, { rotation: -42, svgOrigin: '138 152', duration: 0.35, ease: 'back.out(1.4)' });

        this.loops.push(
          gsap.to(this.el.root, { scaleY: 1.022, y: -1.5, svgOrigin: '110 194', duration: 1.35, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
          gsap.fromTo(this.el.head, { rotation: 3.5, svgOrigin: '110 144' }, { rotation: 7, svgOrigin: '110 144', duration: 1.35, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        );

        if (this.el.fxWarning) {
          const sw = gsap.timeline({ repeat: -1 });
          sw.fromTo(this.el.fxWarning, { y: -6, opacity: 0, scale: 0.7, svgOrigin: '157 79' }, { y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(2)' })
            .to(this.el.fxWarning, { y: 14, opacity: 0, duration: 0.88, ease: 'power1.in' })
            .to({}, { duration: 0.55 });
          this.loops.push(sw);
        }
      }

      _enterAngry() {
        gsap.set([this.el.eyesNormal, this.el.browsAngry], { opacity: 1 });
        gsap.to(this.el.angryFlush, { opacity: 1, duration: 0.25 });
        gsap.to(this.el.blush, { opacity: 0.65, duration: 0.25 });
        gsap.to([this.el.pupilL, this.el.pupilR], { x: 0, y: 0, duration: 0.15 });

        // Tense arms braced outward
        gsap.to(this.el.armL, { rotation: 18, svgOrigin: '82 152', duration: 0.24 });
        gsap.to(this.el.armR, { rotation: -18, svgOrigin: '138 152', duration: 0.24 });

        // Rapid angry stomp + head tremble
        const stomp = gsap.timeline({ repeat: -1 });
        stomp.to(this.el.root, { y: -6, scaleY: 1.04, svgOrigin: '110 194', duration: 0.14, ease: 'power2.out' })
             .to(this.el.root, { y: 2, scaleY: 0.93, scaleX: 1.05, svgOrigin: '110 194', duration: 0.11, ease: 'power3.in' })
             .to(this.el.root, { y: 0, scaleY: 1, scaleX: 1, svgOrigin: '110 194', duration: 0.15 })
             .to({}, { duration: 0.36 });
        this.loops.push(stomp);

        this.loops.push(
          gsap.to(this.el.head, { x: 1.6, duration: 0.075, repeat: -1, yoyo: true, ease: 'none' })
        );

        if (this.el.fxAngry) {
          gsap.set(this.el.fxAngry, { opacity: 1 });
          this.loops.push(
            gsap.fromTo(this.el.fxAngry, { scale: 0.86, svgOrigin: '154 58' }, { scale: 1.15, svgOrigin: '154 58', duration: 0.24, repeat: -1, yoyo: true }),
            gsap.fromTo(this.el.steams, { y: 5, scale: 0.5, opacity: 0.9, transformOrigin: 'center center' }, { y: -15, scale: 1.25, opacity: 0, duration: 0.62, stagger: 0.2, repeat: -1, ease: 'power1.out' })
          );
        }
      }

      _enterCrying() {
        gsap.set([this.el.eyesCrying, this.el.browsCrying], { opacity: 1 });
        gsap.to(this.el.blush, { opacity: 0.45, duration: 0.25 });

        // Drooping head + shivering sob motion
        gsap.to(this.el.head, { y: 5.5, rotation: -3.5, svgOrigin: '110 144', duration: 0.34 });
        this.loops.push(
          gsap.to(this.el.root, { y: 2.5, scaleY: 0.975, svgOrigin: '110 194', duration: 0.22, repeat: -1, yoyo: true, ease: 'sine.inOut' })
        );

        // Arms raised wiping tears gently
        gsap.to(this.el.armL, { rotation: 62, svgOrigin: '82 152', duration: 0.32, ease: 'back.out(1.4)' });
        gsap.to(this.el.armR, { rotation: -62, svgOrigin: '138 152', duration: 0.32, ease: 'back.out(1.4)' });
        this.loops.push(
          gsap.to(this.el.armL, { rotation: 70, svgOrigin: '82 152', duration: 0.24, delay: 0.32, repeat: -1, yoyo: true }),
          gsap.to(this.el.armR, { rotation: -70, svgOrigin: '138 152', duration: 0.24, delay: 0.32, repeat: -1, yoyo: true })
        );

        // Continuous falling vector tears
        this.loops.push(
          gsap.fromTo(this.el.tears1, { y: 0, opacity: 1 }, { y: 25, opacity: 0, duration: 0.54, repeat: -1, ease: 'power1.in' }),
          gsap.fromTo(this.el.tears2, { y: -10, opacity: 0.9 }, { y: 17, opacity: 0, duration: 0.54, delay: 0.27, repeat: -1, ease: 'power1.in' })
        );
      }

      destroy() {
        clearTimeout(this.blinkTimer);
        clearInterval(this.talkTimer);
        this.clearLoops();
      }
    }

    window.VaultCharacterRig = VaultCharacterRig;

    /**
     * =========================================================================
     * MODULE 3: INTERACTIVE SWIPE CAROUSEL, AMBIENT MOOD ENGINE & LIVE SYNC UI
     * =========================================================================
     */
    (() => {
      const CHARS = window.VaultMateCharacters.list;
      const TOTAL = CHARS.length;

      const State = {
        index: 0,
        mood: 'happy',
        quoteIdx: 0,
        activeBgToggle: false,
        activeRig: null,
        particleTweens: [],
        typeTimer: null,
        isDragging: false,
        dragStartX: 0,
        dragOffsetX: 0,
        dragVelocity: 0,
        lastDragX: 0,
      };

      // Mood Background Tint Overrides
      const MOOD_BG_TINTS = {
        warning: 'linear-gradient(175deg, #FEF3C7 0%, #FFFBEB 50%, #FFF7ED 100%)',
        angry:   'linear-gradient(175deg, #FECDD3 0%, #FFE4E6 48%, #FEE2E2 100%)',
        crying:  'linear-gradient(175deg, #DDD6FE 0%, #E0E7FF 50%, #DBEAFE 100%)',
      };

      const MOOD_SPOTLIGHTS = {
        warning: 'rgba(245, 158, 11, 0.28)',
        angry:   'rgba(244, 63, 94, 0.30)',
        crying:  'rgba(99, 102, 241, 0.26)',
      };

      const el = {
        shell: document.getElementById('picker-shell'),
        bgA: document.getElementById('ambient-bg-a'),
        bgB: document.getElementById('ambient-bg-b'),
        spotlight: document.getElementById('ambient-spotlight'),
        particles: document.getElementById('ambient-particles'),
        burst: document.getElementById('celebrate-burst'),
        counter: document.getElementById('counter-pill'),
        speechBubble: document.getElementById('speech-bubble'),
        speechText: document.getElementById('speech-text'),
        stage: document.getElementById('carousel-stage'),
        slotPrev: document.getElementById('slot-prev'),
        slotActive: document.getElementById('slot-active'),
        slotNext: document.getElementById('slot-next'),
        btnPrev: document.getElementById('btn-prev-char'),
        btnNext: document.getElementById('btn-next-char'),
        infoBlock: document.getElementById('char-info-block'),
        charName: document.getElementById('char-name'),
        charTag: document.getElementById('char-tag'),
        charDesc: document.getElementById('char-desc'),
        syncChatWrap: document.getElementById('sync-chathead-wrap'),
        syncChatAvatar: document.getElementById('sync-chathead-avatar'),
        syncVaultAvatar: document.getElementById('sync-vault-avatar'),
        syncVaultName: document.getElementById('sync-vault-name'),
        miniDock: document.getElementById('mini-dock'),
        ctaBtn: document.getElementById('btn-confirm-char'),
        ctaLabel: document.getElementById('cta-label'),
        toast: document.getElementById('picker-toast'),
        toastMsg: document.getElementById('toast-msg'),
        btnBack: document.getElementById('btn-back'),
      };

      function wrapIdx(i) {
        return ((i % TOTAL) + TOTAL) % TOTAL;
      }

      // Detect Embedded Iframe or Mobile Screen
      function applyEnvironmentMode() {
        try {
          if (window.self !== window.top) {
            document.body.classList.add('is-embedded');
          }
        } catch (_) {
          document.body.classList.add('is-embedded');
        }
        document.body.classList.toggle('is-mobile', window.innerWidth <= 540);
      }

      // Smooth 700ms Ambient Gradient Crossfade
      function updateAmbientBackground() {
        const c = CHARS[State.index];
        const nextBg = State.mood === 'happy' ? c.theme.bgHappy : MOOD_BG_TINTS[State.mood];
        const nextSpot = State.mood === 'happy' ? c.theme.spotlight : MOOD_SPOTLIGHTS[State.mood];

        State.activeBgToggle = !State.activeBgToggle;
        const incoming = State.activeBgToggle ? el.bgB : el.bgA;
        const outgoing = State.activeBgToggle ? el.bgA : el.bgB;

        incoming.style.background = nextBg;
        incoming.style.opacity = '1';
        outgoing.style.opacity = '0';
        el.spotlight.style.background = `radial-gradient(circle, ${nextSpot} 0%, rgba(255,255,255,0) 70%)`;

        spawnAmbientParticles(c.theme.accent, State.mood);
      }

      // Floating Sparkles / Amber Motes / Coral Embers / Vector Raindrops
      function spawnAmbientParticles(accent, mood) {
        State.particleTweens.forEach(t => t.kill());
        State.particleTweens = [];
        el.particles.innerHTML = '';

        const count = mood === 'crying' ? 14 : 9;
        for (let i = 0; i < count; i++) {
          const p = document.createElement('div');
          p.className = 'absolute pointer-events-none';
          const left = 6 + Math.random() * 88;

          if (mood === 'crying') {
            p.style.width = '2.5px';
            p.style.height = `${14 + Math.random() * 14}px`;
            p.style.borderRadius = '999px';
            p.style.background = 'linear-gradient(180deg, rgba(99,102,241,0) 0%, rgba(99,102,241,0.48) 100%)';
            p.style.left = `${left}%`;
            p.style.top = '8%';
            el.particles.appendChild(p);
            State.particleTweens.push(
              gsap.fromTo(p, { y: -20, opacity: 0 }, { y: 460, opacity: 0.72, duration: 1.3 + Math.random() * 0.9, delay: Math.random() * 1.4, repeat: -1, ease: 'none' })
            );
          } else if (mood === 'angry') {
            p.style.width = '9px';
            p.style.height = '9px';
            p.style.borderRadius = '999px';
            p.style.background = 'radial-gradient(circle, rgba(244,63,94,0.6) 0%, transparent 72%)';
            p.style.left = `${left}%`;
            p.style.top = `${52 + Math.random() * 24}%`;
            el.particles.appendChild(p);
            State.particleTweens.push(
              gsap.fromTo(p, { y: 0, scale: 0.5, opacity: 0.7 }, { y: -110 - Math.random() * 50, scale: 1.6, opacity: 0, duration: 1.4 + Math.random(), delay: Math.random() * 1.2, repeat: -1, ease: 'power1.out' })
            );
          } else {
            const color = mood === 'warning' ? '#F59E0B' : (i % 2 === 0 ? accent : '#FBBF24');
            p.innerHTML = `<svg width="13" height="13" viewBox="0 0 20 20" fill="${color}"><path d="M10 0 Q10 10 20 10 Q10 10 10 20 Q10 10 0 10 Q10 10 10 0Z"/></svg>`;
            p.style.left = `${left}%`;
            p.style.top = `${14 + Math.random() * 44}%`;
            el.particles.appendChild(p);
            State.particleTweens.push(
              gsap.fromTo(p, { opacity: 0, scale: 0.35, y: 10 }, { opacity: 0.68, scale: 1, y: -18, duration: 2.1 + Math.random() * 1.5, delay: Math.random() * 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut' })
            );
          }
        }
      }

      // Typewriter Speech Bubble + Lip-Sync Integration
      function speakLine(text) {
        clearInterval(State.typeTimer);
        gsap.fromTo(el.speechBubble, { scale: 0.93, y: 4 }, { scale: 1, y: 0, duration: 0.26, ease: 'back.out(2)' });

        el.speechText.textContent = '';
        if (State.activeRig) State.activeRig.startLipSync();

        let i = 0;
        State.typeTimer = setInterval(() => {
          i++;
          el.speechText.textContent = text.slice(0, i);
          if (i >= text.length) {
            clearInterval(State.typeTimer);
            if (State.activeRig) State.activeRig.stopLipSync();
          }
        }, 22);
      }

      // Update Messenger Chat Head & Vault Frame Live Previews (via Vector Avatar API)
      function syncLiveAvatarPreviews(jiggle = true) {
        const c = CHARS[State.index];
        const chatSvg = window.VaultMateCharacters.getAvatarSVG(c.id, State.mood, 'sync-chat');
        const vaultSvg = window.VaultMateCharacters.getAvatarSVG(c.id, State.mood, 'sync-vault');

        el.syncChatAvatar.innerHTML = chatSvg;
        el.syncChatAvatar.style.borderColor = c.theme.accent;
        el.syncVaultAvatar.innerHTML = vaultSvg;
        el.syncVaultName.textContent = c.name;

        if (jiggle) {
          el.syncChatWrap.classList.remove('animate-jiggle');
          void el.syncChatWrap.offsetWidth;
          el.syncChatWrap.classList.add('animate-jiggle');
        }
      }

      // Position the 3 Visible Carousel Slots with Coverflow Depth
      function applyCarouselTransforms(offsetX = 0, animate = false) {
        const spread = 162;
        const norm = Math.max(-1, Math.min(1, offsetX / spread));

        const activeProps = {
          x: offsetX,
          scale: 1 - Math.abs(norm) * 0.24,
          opacity: 1 - Math.abs(norm) * 0.55,
          rotation: norm * 5,
        };
        const prevProps = {
          x: -spread + offsetX,
          scale: 0.72 + Math.max(0, norm) * 0.24,
          opacity: 0.4 + Math.max(0, norm) * 0.55,
          rotation: -6 + norm * 5,
        };
        const nextProps = {
          x: spread + offsetX,
          scale: 0.72 + Math.max(0, -norm) * 0.24,
          opacity: 0.4 + Math.max(0, -norm) * 0.55,
          rotation: 6 + norm * 5,
        };

        if (animate) {
          gsap.to(el.slotActive, { ...activeProps, duration: 0.36, ease: 'power3.out' });
          gsap.to(el.slotPrev, { ...prevProps, duration: 0.36, ease: 'power3.out' });
          gsap.to(el.slotNext, { ...nextProps, duration: 0.36, ease: 'power3.out' });
        } else {
          gsap.set(el.slotActive, activeProps);
          gsap.set(el.slotPrev, prevProps);
          gsap.set(el.slotNext, nextProps);
        }
      }

      // Build 10-Avatar Mini Dock Once
      function buildMiniDock() {
        el.miniDock.innerHTML = '';
        CHARS.forEach((c, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.idx = idx;
          btn.className = 'mini-avatar-btn shrink-0 flex flex-col items-center gap-1 focus:outline-none';
          btn.style.scrollSnapAlign = 'center';
          btn.innerHTML = `
            <div class="mini-ring w-[44px] h-[44px] rounded-full overflow-hidden border-2 border-white shadow-sm bg-white flex items-center justify-center">
              ${window.VaultMateCharacters.getAvatarSVG(c.id, 'happy', `dock-${idx}`)}
            </div>
            <span class="text-[9.5px] font-bold text-slate-600 max-w-[50px] truncate">${c.name}</span>
          `;
          btn.addEventListener('click', () => {
            if (idx !== State.index) {
              const dir = idx > State.index ? 1 : -1;
              selectCharacter(idx, dir);
            }
          });
          el.miniDock.appendChild(btn);
        });
      }

      function highlightMiniDock() {
        const c = CHARS[State.index];
        Array.from(el.miniDock.children).forEach((btn, idx) => {
          const active = idx === State.index;
          btn.classList.toggle('is-active', active);
          const ring = btn.querySelector('.mini-ring');
          const label = btn.querySelector('span');
          ring.style.borderColor = active ? c.theme.accent : '#FFFFFF';
          ring.style.boxShadow = active ? `0 0 0 2.5px ${c.theme.accent}35, 0 4px 10px rgba(15,23,42,0.12)` : '';
          label.style.color = active ? '#0F172A' : '#64748B';
          if (active) {
            btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          }
        });
      }

      // Render Active Character + Neighbors + Initialize 60fps GSAP Rig
      function selectCharacter(newIndex, direction = 0) {
        State.index = wrapIdx(newIndex);
        State.quoteIdx = 0;

        if (State.activeRig) {
          State.activeRig.destroy();
          State.activeRig = null;
        }

        const prevC = CHARS[wrapIdx(State.index - 1)];
        const currC = CHARS[State.index];
        const nextC = CHARS[wrapIdx(State.index + 1)];

        el.slotPrev.innerHTML = window.VaultMateCharacters.renderSVG(prevC.id, { instanceKey: 'prev', mood: 'happy' });
        el.slotActive.innerHTML = window.VaultMateCharacters.renderSVG(currC.id, { instanceKey: 'active', mood: State.mood });
        el.slotNext.innerHTML = window.VaultMateCharacters.renderSVG(nextC.id, { instanceKey: 'next', mood: 'happy' });

        // Slide entrance transition from swipe direction
        const entryOffset = direction !== 0 ? direction * 54 : 0;
        applyCarouselTransforms(entryOffset, false);
        applyCarouselTransforms(0, true);

        // Attach 60fps GSAP Skeletal Rig to Center Character
        const activeSvg = el.slotActive.querySelector('svg');
        State.activeRig = new VaultCharacterRig(activeSvg);
        State.activeRig.setMood(State.mood);
        State.activeRig.playEntrancePop();

        // Update Info Card & Counter
        el.counter.textContent = `${State.index + 1} / ${TOTAL}`;
        el.charName.textContent = currC.name;
        el.charTag.textContent = currC.tag;
        el.charTag.style.backgroundColor = currC.theme.chipBg;
        el.charTag.style.color = currC.theme.chipText;
        el.charTag.style.borderColor = `${currC.theme.accent}35`;
        el.charDesc.textContent = currC.desc;
        el.ctaLabel.textContent = `Chọn ${currC.name} làm người giữ két`;

        gsap.fromTo(el.infoBlock, { opacity: 0.4, y: 6 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' });

        updateAmbientBackground();
        highlightMiniDock();
        syncLiveAvatarPreviews(true);

        const quotes = currC.dialogues[State.mood] || currC.dialogues.happy;
        speakLine(quotes[0]);
      }

      // Switch Active Emotion State
      function setMood(mood) {
        State.mood = mood;
        State.quoteIdx = 0;

        document.querySelectorAll('.mood-pill').forEach(btn => {
          btn.classList.toggle('is-active', btn.dataset.mood === mood);
        });

        const currC = CHARS[State.index];
        if (State.activeRig) {
          State.activeRig.setMood(mood);
          State.activeRig.tapReaction();
        }

        updateAmbientBackground();
        syncLiveAvatarPreviews(true);

        const quotes = currC.dialogues[mood] || currC.dialogues.happy;
        speakLine(quotes[0]);
      }

      // Celebration Sparkle Burst on Confirm CTA
      function burstSparkles(accentColor) {
        el.burst.innerHTML = '';
        const palette = [accentColor, '#D82D8B', '#FBBF24', '#34D399', '#38BDF8', '#A78BFA'];
        for (let i = 0; i < 26; i++) {
          const sp = document.createElement('div');
          const color = palette[i % palette.length];
          sp.className = 'absolute pointer-events-none';
          sp.style.left = '50%';
          sp.style.top = '42%';
          sp.innerHTML = i % 2 === 0
            ? `<svg width="14" height="14" viewBox="0 0 20 20" fill="${color}"><path d="M10 0 Q10 10 20 10 Q10 10 10 20 Q10 10 0 10 Q10 10 10 0Z"/></svg>`
            : `<div style="width:7px;height:11px;border-radius:3px;background:${color};"></div>`;
          el.burst.appendChild(sp);

          const angle = (i / 26) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
          const dist = 75 + Math.random() * 115;
          gsap.fromTo(sp,
            { x: 0, y: 0, scale: 0, opacity: 1, rotation: 0 },
            {
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist - 20,
              scale: 1,
              opacity: 0,
              rotation: (Math.random() - 0.5) * 360,
              duration: 0.85 + Math.random() * 0.35,
              ease: 'power2.out',
              onComplete: () => sp.remove()
            }
          );
        }
      }

      function showToast(msg) {
        el.toastMsg.textContent = msg;
        gsap.killTweensOf(el.toast);
        gsap.fromTo(el.toast,
          { opacity: 0, y: -12, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'back.out(2)' }
        );
        gsap.to(el.toast, { opacity: 0, y: -10, duration: 0.25, delay: 2.3 });
      }

      // Bind Touch / Mouse Horizontal Swipe with Live Physics & Momentum Snap
      function bindCarouselGestures() {
        let dragMoved = false;

        const onDown = (clientX) => {
          State.isDragging = true;
          dragMoved = false;
          State.dragStartX = clientX;
          State.lastDragX = clientX;
          State.dragOffsetX = 0;
          State.dragVelocity = 0;
          gsap.killTweensOf([el.slotPrev, el.slotActive, el.slotNext]);
        };

        const onMove = (clientX) => {
          if (!State.isDragging) return;
          const dx = clientX - State.dragStartX;
          if (Math.abs(dx) > 6) dragMoved = true;
          State.dragVelocity = clientX - State.lastDragX;
          State.lastDragX = clientX;
          State.dragOffsetX = Math.max(-175, Math.min(175, dx));
          applyCarouselTransforms(State.dragOffsetX, false);
        };

        const onUp = () => {
          if (!State.isDragging) return;
          State.isDragging = false;

          const projected = State.dragOffsetX + State.dragVelocity * 6;
          if (projected < -58) {
            selectCharacter(State.index + 1, 1);
          } else if (projected > 58) {
            selectCharacter(State.index - 1, -1);
          } else {
            applyCarouselTransforms(0, true);
          }
        };

        el.stage.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button')) return;
          onDown(e.clientX);
        });
        window.addEventListener('pointermove', (e) => onMove(e.clientX));
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);

        // Tap active character -> joyful squash bounce + next witty line!
        el.slotActive.addEventListener('click', () => {
          if (dragMoved) return;
          const c = CHARS[State.index];
          const quotes = c.dialogues[State.mood] || c.dialogues.happy;
          State.quoteIdx = (State.quoteIdx + 1) % quotes.length;
          if (State.activeRig) State.activeRig.tapReaction();
          speakLine(quotes[State.quoteIdx]);
        });

        // Click left / right peeking neighbors
        el.slotPrev.addEventListener('click', () => {
          if (!dragMoved) selectCharacter(State.index - 1, -1);
        });
        el.slotNext.addEventListener('click', () => {
          if (!dragMoved) selectCharacter(State.index + 1, 1);
        });

        // Floating Arrow Buttons
        el.btnPrev.addEventListener('click', () => selectCharacter(State.index - 1, -1));
        el.btnNext.addEventListener('click', () => selectCharacter(State.index + 1, 1));

        // Keyboard Left / Right Arrows
        window.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowLeft') selectCharacter(State.index - 1, -1);
          else if (e.key === 'ArrowRight') selectCharacter(State.index + 1, 1);
        });
      }

      // Live Pointer / Touch Eye Tracking inside Phone Shell
      function bindEyeTracking() {
        const track = (clientX, clientY) => {
          if (!State.activeRig) return;
          const rect = el.slotActive.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height * 0.48;
          State.activeRig.lookAt(((clientX - cx) / 110) * 3.8, ((clientY - cy) / 130) * 3.0);
        };
        el.shell.addEventListener('pointermove', (e) => track(e.clientX, e.clientY), { passive: true });
      }

      // Confirm Character Selection -> Save to localStorage + Dispatch postMessage
      function handleConfirmSelection() {
        const c = CHARS[State.index];
        const avatarSvg = window.VaultMateCharacters.getAvatarSVG(c.id, 'happy', 'export');
        const avatarDataUrl = window.VaultMateCharacters.getAvatarDataURL(c.id, 'happy');

        if (State.activeRig) {
          State.activeRig.setMood('happy');
          State.activeRig.celebrate();
        }
        burstSparkles(c.theme.accent);
        syncLiveAvatarPreviews(true);

        const payload = {
          type: 'VAULTMATE_CHARACTER_SELECTED',
          characterId: c.id,
          name: c.name,
          role: c.role,
          tag: c.tag,
          avatarSvg,
          avatarDataUrl,
          theme: c.theme,
          dialogues: c.dialogues,
        };

        try {
          localStorage.setItem('vaultmate_selected_character', JSON.stringify({
            characterId: c.id,
            name: c.name,
            role: c.role,
            avatarDataUrl,
            theme: c.theme
          }));
        } catch (_) {}

        try {
          window.parent.postMessage(payload, '*');
        } catch (_) {}

        showToast(`Đã chọn ${c.name} và đồng bộ toàn app!`);
        speakLine(`Tuyệt vời! Từ giờ ${c.name} sẽ bảo vệ két giúp bạn nha!`);
      }

      // Bootstrap
      window.addEventListener('DOMContentLoaded', () => {
        applyEnvironmentMode();
      });
    })();
})();
