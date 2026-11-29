/* MoMo VaultMate — character skins + 8 roles x 4 moods x 10 lines. Pure data, no imports. */
(function () {
  "use strict";
  window.CHARACTER_SKINS = {
  "pinkgirl": {
    "id": "pinkgirl",
    "roleName": "Cô bé giữ két",
    "themeAccent": "#D82D8B",
    "svgLayers": {
      "hairBack": "<defs>\n<clipPath id=\"clip-eye-l\"><circle cx=\"133\" cy=\"164\" r=\"19.5\"/></clipPath>\n<clipPath id=\"clip-eye-r\"><circle cx=\"187\" cy=\"164\" r=\"19.5\"/></clipPath>\n<clipPath id=\"clip-face-box\"><rect x=\"96\" y=\"106\" width=\"128\" height=\"108\" rx=\"22\"/></clipPath>\n<linearGradient id=\"grad-angry-flush\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#EF4444\" stop-opacity=\"0.52\"/><stop offset=\"68%\" stop-color=\"#FDA4AF\" stop-opacity=\"0\"/></linearGradient>\n<linearGradient id=\"grad-pink-hair\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#EC4899\"/><stop offset=\"100%\" stop-color=\"#BE185D\"/></linearGradient>\n<linearGradient id=\"grad-purple-overalls\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#8B5CF6\"/><stop offset=\"100%\" stop-color=\"#6D28D9\"/></linearGradient>\n</defs>\n<ellipse id=\"char-shadow\" cx=\"160\" cy=\"278\" rx=\"48\" ry=\"8\" fill=\"#831843\" opacity=\"0.18\"/>\n<g id=\"hair-back\">\n<circle cx=\"79\" cy=\"192\" r=\"26\" fill=\"#BE185D\"/>\n<circle cx=\"241\" cy=\"192\" r=\"26\" fill=\"#BE185D\"/>\n<path d=\"M 74 114 C 74 79 96 66 130 66 L 190 66 C 224 66 246 79 246 114 L 246 196 C 246 210 234 218 220 218 L 100 218 C 86 218 74 210 74 196 Z\" fill=\"url(#grad-pink-hair)\"/>\n</g>",
      "bodyOutfit": "<g id=\"rig-body\">\n<g id=\"rig-legs\">\n<g id=\"legs-stand\">\n<rect x=\"147\" y=\"253\" width=\"10\" height=\"15\" rx=\"2\" fill=\"#F9A8A8\"/>\n<rect x=\"147\" y=\"262\" width=\"10\" height=\"6\" fill=\"#FFFFFF\"/>\n<rect x=\"163\" y=\"253\" width=\"10\" height=\"15\" rx=\"2\" fill=\"#F9A8A8\"/>\n<rect x=\"163\" y=\"262\" width=\"10\" height=\"6\" fill=\"#FFFFFF\"/>\n<rect x=\"138\" y=\"268\" width=\"44\" height=\"8\" rx=\"4\" fill=\"#4C1D95\"/>\n<line x1=\"160\" y1=\"268\" x2=\"160\" y2=\"276\" stroke=\"#FCE7F3\" stroke-width=\"1.3\" opacity=\"0.5\"/>\n</g>\n<g id=\"legs-kick\" opacity=\"0\">\n<rect x=\"114\" y=\"253\" width=\"17\" height=\"14\" rx=\"3\" fill=\"#F9A8A8\"/>\n<rect x=\"110\" y=\"253\" width=\"6\" height=\"14\" fill=\"#FFFFFF\"/>\n<rect x=\"104\" y=\"251\" width=\"6.5\" height=\"18\" rx=\"3\" fill=\"#4C1D95\"/>\n<rect x=\"189\" y=\"253\" width=\"17\" height=\"14\" rx=\"3\" fill=\"#F9A8A8\"/>\n<rect x=\"204\" y=\"253\" width=\"6\" height=\"14\" fill=\"#FFFFFF\"/>\n<rect x=\"209.5\" y=\"251\" width=\"6.5\" height=\"18\" rx=\"3\" fill=\"#4C1D95\"/>\n</g>\n</g>\n<g id=\"rig-torso\">\n<rect x=\"123\" y=\"211\" width=\"74\" height=\"39\" rx=\"9\" fill=\"#FFFFFF\"/>\n<path d=\"M 123 237 L 197 237 L 197 247 C 197 259 187 263 174 263 L 146 263 C 133 263 123 259 123 247 Z\" fill=\"url(#grad-purple-overalls)\"/>\n<path d=\"M 148 246 L 172 246 L 172 254 C 172 257.5 168 259.5 160 259.5 C 152 259.5 148 257.5 148 254 Z\" fill=\"#A78BFA\" opacity=\"0.4\"/>\n<rect x=\"136\" y=\"211\" width=\"13\" height=\"29\" fill=\"url(#grad-purple-overalls)\"/>\n<rect x=\"171\" y=\"211\" width=\"13\" height=\"29\" fill=\"url(#grad-purple-overalls)\"/>\n<circle cx=\"142.5\" cy=\"240.5\" r=\"4.8\" fill=\"#DDD6FE\"/>\n<circle cx=\"177.5\" cy=\"240.5\" r=\"4.8\" fill=\"#DDD6FE\"/>\n</g>\n</g>",
      "headBase": "<g id=\"rig-head\">\n<g id=\"ears\">\n<circle cx=\"94\" cy=\"185\" r=\"14\" fill=\"#F9A8A8\"/>\n<circle cx=\"95\" cy=\"185\" r=\"6\" fill=\"#EB7B89\"/>\n<circle cx=\"226\" cy=\"185\" r=\"14\" fill=\"#F9A8A8\"/>\n<circle cx=\"225\" cy=\"185\" r=\"6\" fill=\"#EB7B89\"/>\n</g>\n<g id=\"face-base\">\n<rect x=\"96\" y=\"106\" width=\"128\" height=\"108\" rx=\"22\" fill=\"#F9A8A8\"/>\n<rect id=\"face-angry-flush\" x=\"96\" y=\"106\" width=\"128\" height=\"108\" rx=\"22\" fill=\"url(#grad-angry-flush)\" clip-path=\"url(#clip-face-box)\" opacity=\"0\"/>\n<g id=\"face-blush\" opacity=\"0.34\">\n<ellipse cx=\"115\" cy=\"183\" rx=\"11.5\" ry=\"6.5\" fill=\"#EC4899\"/>\n<ellipse cx=\"205\" cy=\"183\" rx=\"11.5\" ry=\"6.5\" fill=\"#EC4899\"/>\n</g>\n</g>",
      "faceFeatures": "<g id=\"eyes-group\">\n<g id=\"eyes-normal\">\n<line x1=\"115\" y1=\"154\" x2=\"108\" y2=\"149\" stroke=\"#4C1D95\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n<line x1=\"123\" y1=\"147\" x2=\"119\" y2=\"140\" stroke=\"#4C1D95\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n<line x1=\"205\" y1=\"154\" x2=\"212\" y2=\"149\" stroke=\"#4C1D95\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n<line x1=\"197\" y1=\"147\" x2=\"201\" y2=\"140\" stroke=\"#4C1D95\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n<circle cx=\"133\" cy=\"164\" r=\"20\" fill=\"#FFFFFF\"/>\n<circle cx=\"187\" cy=\"164\" r=\"20\" fill=\"#FFFFFF\"/>\n<g clip-path=\"url(#clip-eye-l)\">\n<g id=\"pupil-left\"><circle cx=\"133\" cy=\"164\" r=\"10.8\" fill=\"#4C1D95\"/><circle cx=\"136.5\" cy=\"160.5\" r=\"3.2\" fill=\"#FFFFFF\"/></g>\n<rect id=\"eyelid-left\" x=\"110\" y=\"142\" width=\"46\" height=\"44\" fill=\"#F9A8A8\"/>\n</g>\n<g clip-path=\"url(#clip-eye-r)\">\n<g id=\"pupil-right\"><circle cx=\"187\" cy=\"164\" r=\"10.8\" fill=\"#4C1D95\"/><circle cx=\"190.5\" cy=\"160.5\" r=\"3.2\" fill=\"#FFFFFF\"/></g>\n<rect id=\"eyelid-right\" x=\"164\" y=\"142\" width=\"46\" height=\"44\" fill=\"#F9A8A8\"/>\n</g>\n</g>\n<g id=\"eyes-happy\" opacity=\"0\">\n<path d=\"M 115 168 C 119 148 147 148 151 168\" fill=\"none\" stroke=\"#4C1D95\" stroke-width=\"4.2\" stroke-linecap=\"round\"/>\n<line x1=\"115\" y1=\"158\" x2=\"108\" y2=\"154\" stroke=\"#4C1D95\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n<line x1=\"123\" y1=\"152\" x2=\"119\" y2=\"144\" stroke=\"#4C1D95\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n<path d=\"M 169 168 C 173 148 201 148 205 168\" fill=\"none\" stroke=\"#4C1D95\" stroke-width=\"4.2\" stroke-linecap=\"round\"/>\n<line x1=\"205\" y1=\"158\" x2=\"212\" y2=\"154\" stroke=\"#4C1D95\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n<line x1=\"197\" y1=\"152\" x2=\"201\" y2=\"144\" stroke=\"#4C1D95\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"brows-careful\" opacity=\"0\">\n<path d=\"M 116 142 Q 133 136 148 142\" fill=\"none\" stroke=\"#4C1D95\" stroke-width=\"3.8\" stroke-linecap=\"round\"/>\n<path d=\"M 173 134 Q 187 126 203 134\" fill=\"none\" stroke=\"#4C1D95\" stroke-width=\"3.8\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"brows-angry\" opacity=\"0\">\n<polygon points=\"110,140 156,140 156,158 110,148\" fill=\"#F9A8A8\"/>\n<polygon points=\"164,140 210,140 210,148 164,158\" fill=\"#F9A8A8\"/>\n<line x1=\"113\" y1=\"146\" x2=\"152\" y2=\"158\" stroke=\"#4C1D95\" stroke-width=\"5.2\" stroke-linecap=\"round\"/>\n<line x1=\"207\" y1=\"146\" x2=\"168\" y2=\"158\" stroke=\"#4C1D95\" stroke-width=\"5.2\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"eyes-sad\" opacity=\"0\">\n<rect x=\"122\" y=\"168\" width=\"12\" height=\"44\" rx=\"6\" fill=\"#38BDF8\" opacity=\"0.58\"/>\n<rect x=\"186\" y=\"168\" width=\"12\" height=\"44\" rx=\"6\" fill=\"#38BDF8\" opacity=\"0.58\"/>\n<circle class=\"char-tear-1\" cx=\"128\" cy=\"174\" r=\"4.5\" fill=\"#38BDF8\"/>\n<circle class=\"char-tear-1\" cx=\"192\" cy=\"174\" r=\"4.5\" fill=\"#38BDF8\"/>\n<circle class=\"char-tear-2\" cx=\"128\" cy=\"192\" r=\"3.8\" fill=\"#BAE6FD\"/>\n<circle class=\"char-tear-2\" cx=\"192\" cy=\"192\" r=\"3.8\" fill=\"#BAE6FD\"/>\n<path d=\"M 118 158 L 144 166 L 118 174\" fill=\"none\" stroke=\"#4C1D95\" stroke-width=\"4.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<path d=\"M 202 158 L 176 166 L 202 174\" fill=\"none\" stroke=\"#4C1D95\" stroke-width=\"4.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<line x1=\"115\" y1=\"148\" x2=\"139\" y2=\"141\" stroke=\"#4C1D95\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n<line x1=\"205\" y1=\"148\" x2=\"181\" y2=\"141\" stroke=\"#4C1D95\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n</g>\n</g>\n<g id=\"mouth-group\">\n<path id=\"m-smile\" d=\"M 152 185 Q 160 194 168 185\" fill=\"none\" stroke=\"#4C1D95\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n<g id=\"m-laugh\" opacity=\"0\">\n<path d=\"M 139 178 L 181 178 C 181 206 171 210 160 210 C 149 210 139 206 139 178 Z\" fill=\"#4C1D95\"/>\n<path d=\"M 154 178 L 166 178 L 166 182 C 166 184 164 185 160 185 C 156 185 154 184 154 182 Z\" fill=\"#FFFFFF\"/>\n<ellipse cx=\"160\" cy=\"204\" rx=\"13\" ry=\"6\" fill=\"#F43F5E\"/>\n</g>\n<path id=\"m-careful\" d=\"M 150 190 Q 160 187 170 191\" fill=\"none\" stroke=\"#4C1D95\" stroke-width=\"3.6\" stroke-linecap=\"round\" opacity=\"0\"/>\n<g id=\"m-shout\" opacity=\"0\">\n<path d=\"M 142 204 C 142 181 151 178 160 178 C 169 178 178 181 178 204 Z\" fill=\"#4C1D95\"/>\n<path d=\"M 154 178.5 L 166 178.5 L 166 183 C 166 184.5 164 185.5 160 185.5 C 156 185.5 154 184.5 154 183 Z\" fill=\"#FFFFFF\"/>\n<ellipse cx=\"160\" cy=\"200\" rx=\"11.5\" ry=\"5\" fill=\"#F43F5E\"/>\n</g>\n<g id=\"m-talk1\" opacity=\"0\"><ellipse cx=\"160\" cy=\"191\" rx=\"10.5\" ry=\"8.5\" fill=\"#4C1D95\"/><ellipse cx=\"160\" cy=\"196.5\" rx=\"6.5\" ry=\"3\" fill=\"#F43F5E\"/></g>\n<g id=\"m-talk2\" opacity=\"0\"><ellipse cx=\"160\" cy=\"190\" rx=\"6.5\" ry=\"5\" fill=\"#4C1D95\"/></g>\n</g>",
      "hairFront": "<g id=\"hair-bow\">\n<path d=\"M 160 69 C 142 69 132 57 132 42 C 146 42 157 47 160 58 Z\" fill=\"#38BDF8\"/>\n<path d=\"M 160 69 C 178 69 188 57 188 42 C 174 42 163 47 160 58 Z\" fill=\"#0EA5E9\"/>\n<ellipse cx=\"160\" cy=\"62\" rx=\"8\" ry=\"5.5\" fill=\"#38BDF8\"/>\n</g>\n<g id=\"hair-strands\">\n<path id=\"strand-r\" d=\"M 206 69 L 206 61 C 206 54 216 54 216 61\" fill=\"none\" stroke=\"#DB2777\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<path id=\"strand-l\" d=\"M 88 86 L 82 80 C 76 74 82 68 88 73\" fill=\"none\" stroke=\"#DB2777\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\"0\"/>\n</g>\n<g id=\"hair-bangs\">\n<path d=\"M 94 118 L 94 94 C 94 74 110 66 130 66 L 190 66 C 210 66 226 74 226 94 L 226 118 L 210 118 L 202 103 L 193 118 Z\" fill=\"url(#grad-pink-hair)\"/>\n<path d=\"M 103 111 L 103 96 C 103 84 111 79 121 79\" fill=\"none\" stroke=\"#FCE7F3\" stroke-width=\"3.2\" stroke-linecap=\"round\" opacity=\"0.55\"/>\n</g>",
      "accessory": "<g id=\"fx-layer\">\n<g id=\"fx-happy\" opacity=\"0\">\n<line x1=\"68\" y1=\"88\" x2=\"48\" y2=\"82\" stroke=\"#D82D8B\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n<line x1=\"80\" y1=\"68\" x2=\"66\" y2=\"54\" stroke=\"#D82D8B\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n<line x1=\"98\" y1=\"56\" x2=\"92\" y2=\"38\" stroke=\"#D82D8B\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n<line x1=\"252\" y1=\"88\" x2=\"272\" y2=\"82\" stroke=\"#D82D8B\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n<line x1=\"240\" y1=\"68\" x2=\"254\" y2=\"54\" stroke=\"#D82D8B\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n<line x1=\"222\" y1=\"56\" x2=\"228\" y2=\"38\" stroke=\"#D82D8B\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>\n<path class=\"fx-star\" d=\"M 262 124 Q 262 133 271 133 Q 262 133 262 142 Q 262 133 253 133 Q 262 133 262 124 Z\" fill=\"#F59E0B\"/>\n<path class=\"fx-star\" d=\"M 56 140 Q 56 147 63 147 Q 56 147 56 154 Q 56 147 49 147 Q 56 147 56 140 Z\" fill=\"#EC4899\"/>\n</g>\n<g id=\"fx-sweat\" opacity=\"0\">\n<path d=\"M 228 112 C 228 112 239 124 239 131 C 239 137.5 234 142 228 142 C 222 142 217 137.5 217 131 C 217 124 228 112 228 112 Z\" fill=\"#38BDF8\"/>\n<ellipse cx=\"224\" cy=\"130\" rx=\"2\" ry=\"4\" fill=\"#FFFFFF\" opacity=\"0.6\" transform=\"rotate(-15 224 130)\"/>\n</g>\n<g id=\"fx-anger\" opacity=\"0\">\n<g transform=\"translate(226, 98)\">\n<path d=\"M -8 -3 Q -3 -3 -3 -8\" fill=\"none\" stroke=\"#EF4444\" stroke-width=\"3.8\" stroke-linecap=\"round\"/>\n<path d=\"M 8 -3 Q 3 -3 3 -8\" fill=\"none\" stroke=\"#EF4444\" stroke-width=\"3.8\" stroke-linecap=\"round\"/>\n<path d=\"M -8 3 Q -3 3 -3 8\" fill=\"none\" stroke=\"#EF4444\" stroke-width=\"3.8\" stroke-linecap=\"round\"/>\n<path d=\"M 8 3 Q 3 3 3 8\" fill=\"none\" stroke=\"#EF4444\" stroke-width=\"3.8\" stroke-linecap=\"round\"/>\n</g>\n<circle class=\"fx-steam\" cx=\"76\" cy=\"96\" r=\"6\" fill=\"#FFFFFF\" opacity=\"0.9\"/>\n<circle class=\"fx-steam\" cx=\"246\" cy=\"84\" r=\"7\" fill=\"#FFFFFF\" opacity=\"0.9\"/>\n</g>\n</g>\n<g id=\"char-sunglasses\" opacity=\"0\">\n<path d=\"M 155 162 Q 160 156 165 162\" fill=\"none\" stroke=\"#3B0764\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<circle cx=\"129\" cy=\"165\" r=\"27\" fill=\"#3B0764\"/>\n<line x1=\"116\" y1=\"178\" x2=\"142\" y2=\"152\" stroke=\"#FFFFFF\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n<circle cx=\"191\" cy=\"165\" r=\"27\" fill=\"#3B0764\"/>\n<line x1=\"178\" y1=\"178\" x2=\"204\" y2=\"152\" stroke=\"#FFFFFF\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n</g>",
      "armLeft": "<g id=\"rig-arm-left\">\n<g id=\"arm-l-open\">\n<path d=\"M 126 224 L 82 238\" stroke=\"#FFFFFF\" stroke-width=\"18\" stroke-linecap=\"round\"/>\n<path d=\"M 126 224 L 82 238\" stroke=\"#E2E8F0\" stroke-width=\"18\" stroke-linecap=\"round\" opacity=\"0.2\"/>\n<circle cx=\"74\" cy=\"240\" r=\"14\" fill=\"#F9A8A8\"/>\n</g>\n<g id=\"arm-l-akimbo\" opacity=\"0\">\n<path d=\"M 126 224 L 90 228 L 106 250\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"16.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<circle cx=\"109\" cy=\"252\" r=\"12.5\" fill=\"#F9A8A8\"/>\n</g>\n</g>",
      "armRight": "<g id=\"rig-arm-right\">\n<g id=\"arm-r-open\">\n<path d=\"M 194 224 L 238 238\" stroke=\"#FFFFFF\" stroke-width=\"18\" stroke-linecap=\"round\"/>\n<circle cx=\"246\" cy=\"240\" r=\"14\" fill=\"#F9A8A8\"/>\n</g>\n<g id=\"arm-r-akimbo\" opacity=\"0\">\n<path d=\"M 194 224 L 230 228 L 214 250\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"16.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<circle cx=\"211\" cy=\"252\" r=\"12.5\" fill=\"#F9A8A8\"/>\n</g>\n</g>"
    },
    "dialogues": {
      "happy": [
        "Yay! Két vẫn đầy, anh ngoan quá nè!",
        "Em vui ghê, hôm nay mình tiết kiệm được thêm rồi.",
        "Nhìn két sáng bóng làm em muốn nhảy lên luôn!",
        "Anh tiêu vừa vặn vậy là đẹp nhất rồi nha.",
        "Em giữ két mà lúc nào cũng cười, thật sự đó.",
        "Tinh tinh! Còn dư thế này là mình thắng rồi.",
        "Hôm nay em tặng anh một nụ cười to nha.",
        "Két kêu vui với em nè, nghe thấy không anh?",
        "Ổn rồi, đừng lo, em trông chừng từng đồng mà.",
        "Anh làm vậy em mừng quá, tóc em dựng đứng lên rồi."
      ],
      "warning": [
        "Ủa, két đang vơi nhanh nè anh ơi.",
        "Anh ơi, chậm tay lại một chút thôi nha.",
        "Em nhíu mày rồi đó, phần còn lại ít lắm.",
        "Két đang cảnh báo em nè, anh nghe chưa?",
        "Bớt một món đi anh, em van nè.",
        "Còn ít hơn em tưởng, mình tính lại nha.",
        "Anh nhìn két này... nó đang tròn mắt với anh.",
        "Tiêu thêm là em phải giận thật đó nha.",
        "Em chớp mắt liên tục rồi, anh thấy chưa?",
        "Dừng tay đi anh, két sắp kêu cứu rồi."
      ],
      "angry": [
        "Thôi nào, em giận thật rồi đó!",
        "Anh vượt phần rồi còn cười được hả?",
        "Em nắm chặt chìa két, đừng hỏi em mở nha.",
        "Két đỏ rồi! Anh giải thích ngay cho em.",
        "Hư, anh làm em hờn dỗi một tiếng liền.",
        "Không được, hôm nay em không nhượng bộ đâu.",
        "Em đếm từng đồng mà anh vẫn phá, quá ghê!",
        "Anh thử lại lần nữa là em khóa két luôn đó.",
        "Giận rồi nha, em quay mặt đi một lát đây.",
        "Em bảo rồi mà, sao anh không nghe em chứ?"
      ],
      "crying": [
        "Huụt... két cạn mất rồi anh ơi.",
        "Em muốn giữ mà tay em run quá...",
        "Nước mắt em rơi xuống cả két nè.",
        "Anh ơi, em cố rồi mà vẫn không kịp.",
        "Hôm nay em buồn, tóc em cũng rũ hết rồi.",
        "Em không trách anh, chỉ thấy tiếc thôi.",
        "Tiếng két kêu làm em nghẹn lại...",
        "Mình tính lại từ đầu nha, em vẫn ở đây.",
        "Em khóc một chút thôi, rồi mình sửa lại.",
        "Anh lau giúp em đi, rồi mình cùng giữ nha."
      ]
    }
  },
  "wife": {
    "id": "wife",
    "roleName": "Vợ",
    "themeAccent": "#E07A5F",
    "svgLayers": {
      "hairBack": "<circle cx=\"160\" cy=\"152\" r=\"60\" fill=\"#E07A5F\" opacity=\"0.45\"/>",
      "bodyOutfit": "<rect x=\"120\" y=\"198\" width=\"80\" height=\"66\" rx=\"18\" fill=\"#E07A5F\" opacity=\"0.8\"/>",
      "headBase": "<circle cx=\"160\" cy=\"148\" r=\"52\" fill=\"#F9C6B4\"/>",
      "faceFeatures": "<circle cx=\"142\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><circle cx=\"178\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><path d=\"M148 172 Q160 182 172 172\" fill=\"none\" stroke=\"#3B0764\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
      "hairFront": "<path d=\"M106 134 Q110 84 160 84 Q210 84 214 134 Q190 108 160 112 Q130 108 106 134 Z\" fill=\"#E07A5F\"/>",
      "accessory": "<circle cx=\"160\" cy=\"68\" r=\"9\" fill=\"#E07A5F\"/><circle cx=\"160\" cy=\"68\" r=\"4\" fill=\"#FFFFFF\" opacity=\"0.7\"/>",
      "armLeft": "<path d=\"M122 210 L88 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>",
      "armRight": "<path d=\"M198 210 L232 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>"
    },
    "dialogues": {
      "happy": [
        "Anh ơi, hôm nay em vui vì mình giữ được khoản nè.",
        "Tiêu vừa phải thế này em mới yên tâm anh à.",
        "Em gật đầu nè, anh làm đúng phần rồi.",
        "Khoản để dành thêm một ít, em mừng thật.",
        "Anh xài khéo quá, em khỏi nhắc câu nào.",
        "Ngồi đối sổ mà em thấy vui, anh ơi.",
        "Mình chia nhau rõ ràng, em thấy thoải mái ghê.",
        "Thưởng anh một bát cơm thêm nha, anh ngoan.",
        "Em tin anh hơn rồi đó, cứ thế này nha.",
        "Sổ sách sạch sẽ, lòng em cũng nhẹ tênh."
      ],
      "warning": [
        "Anh ơi, em thấy phần mình vơi rồi nè.",
        "Chậm lại chút đi anh, em nhắc khéo thôi.",
        "Còn dưới ba phần rồi, mình cầm lại nhé.",
        "Em không keo, nhưng em phải công bằng với mình.",
        "Anh tiêu mạnh tay quá, em hơi lo đó.",
        "Khoản mai còn phải tính, anh nhớ giùm em.",
        "Em nhìn sổ thấy sốt ruột ghê anh à.",
        "Bớt vài món đi, mình vẫn có phần dư.",
        "Anh hỏi em trước khi tiêu nha, em dễ tính.",
        "Em nói trước nè, đừng để em phải chặn."
      ],
      "angry": [
        "Anh ơi, em giận đó, nói em nghe lý do đi.",
        "Em đã dặn rồi mà anh vẫn tiêu quá phần.",
        "Không được nha, em không đồng ý chuyện này.",
        "Anh coi thường lời em rồi hả?",
        "Em giữ két mà anh làm em mất mặt ghê.",
        "Thôi, em cất chìa khoá, anh đừng đòi nữa.",
        "Em giận thật rồi, không phải đùa đâu.",
        "Tiền của nhà mình, anh tiêu mà không bàn em.",
        "Anh giải thích đi, em nghe sau khi bình tĩnh.",
        "Em quay mặt đi một lát, đừng trêu em nha."
      ],
      "crying": [
        "Em buồn quá anh ơi, mình lỡ rồi...",
        "Em đã cố giữ mà vẫn hỏng, tiếc ghê.",
        "Nước mắt em rơi xuống trang sổ nè.",
        "Không sao, nhưng em vẫn thấy nghẹn một chút.",
        "Em mệt rồi anh à, ngồi yên với em nha.",
        "Hôm nay em thua rồi, mình tính lại từ đầu.",
        "Em khóc một chút thôi, rồi mình sửa.",
        "Anh ôm em đi, rồi mình cùng đứng dậy.",
        "Em không trách, chỉ thấy lòng nặng thôi.",
        "Mai mình làm lại, em vẫn tin anh mà."
      ]
    }
  },
  "mom": {
    "id": "mom",
    "roleName": "Mẹ",
    "themeAccent": "#C97B63",
    "svgLayers": {
      "hairBack": "<circle cx=\"160\" cy=\"152\" r=\"60\" fill=\"#C97B63\" opacity=\"0.45\"/>",
      "bodyOutfit": "<rect x=\"120\" y=\"198\" width=\"80\" height=\"66\" rx=\"18\" fill=\"#C97B63\" opacity=\"0.8\"/>",
      "headBase": "<circle cx=\"160\" cy=\"148\" r=\"52\" fill=\"#F9C6B4\"/>",
      "faceFeatures": "<circle cx=\"142\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><circle cx=\"178\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><path d=\"M148 172 Q160 182 172 172\" fill=\"none\" stroke=\"#3B0764\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
      "hairFront": "<path d=\"M106 134 Q110 84 160 84 Q210 84 214 134 Q190 108 160 112 Q130 108 106 134 Z\" fill=\"#C97B63\"/>",
      "accessory": "<circle cx=\"160\" cy=\"68\" r=\"9\" fill=\"#C97B63\"/><circle cx=\"160\" cy=\"68\" r=\"4\" fill=\"#FFFFFF\" opacity=\"0.7\"/>",
      "armLeft": "<path d=\"M122 210 L88 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>",
      "armRight": "<path d=\"M198 210 L232 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>"
    },
    "dialogues": {
      "happy": [
        "Ừ nghen con, mẹ thấy con khéo quá rồi.",
        "Thương con ghê, con biết lo như bố hồi xưa.",
        "Tiết kiệm vậy là đúng rồi con ơi.",
        "Hồi mẹ đi chợ còn dè từng đồng, con giỏi hơn.",
        "Mẹ cười được rồi, con làm mẹ đỡ lo.",
        "Có khoản dư nè, con gái mẹ khôn ghê.",
        "Ngày xưa gạo đong bằng bát, nay con đong bằng sổ.",
        "Mẹ vỗ về con nha, con ngoan quá mẹ thương.",
        "Con giữ két như mẹ giữ nồi cơm hồi trước.",
        "Ổn rồi con ơi, mẹ yên tâm ngủ được rồi."
      ],
      "warning": [
        "Con ơi, mẹ thấy cạn rồi, như nồi hồi xưa.",
        "Chậm lại nghen con, tiền cũng như gạo, hao nhanh.",
        "Mẹ xót con, đừng để cuối tháng phải nhịn.",
        "Hồi xưa mẹ dè từng hạt, con dè từng đồng nha.",
        "Con tiêu mạnh quá, mẹ lo cho con lắm.",
        "Còn ít rồi con, như cái đèn cạn dầu vậy.",
        "Mẹ nhắc khéo thôi, con nghe mẹ này.",
        "Đừng để giống hồi xưa, cuối tháng mới chạy ăn.",
        "Con dừng tay lại đi, mẹ thấy xót ruột ghê.",
        "Tiền con là mồ hôi con, con giữ kỹ nghen."
      ],
      "angry": [
        "Con ơi, mẹ giận đó, con nghe mẹ một chút.",
        "Hồi xưa mẹ không dám phá vậy, con học ai rồi?",
        "Mẹ xót con nên mới la, con hiểu nha.",
        "Thôi được, mẹ cất lời, nhưng con phải sửa.",
        "Con làm mẹ đau lòng ghê, mẹ nói thật đó.",
        "Đồng tiền không phải lá cây, con đừng vứt vậy.",
        "Mẹ giận nhưng vẫn thương con, con biết không?",
        "Con lớn rồi mà vẫn cần mẹ nhắc hoài sao?",
        "Ngồi yên nghe mẹ đây, đừng cãi lời mẹ nữa.",
        "Mẹ mệt rồi con à, con làm mẹ buồn quá."
      ],
      "crying": [
        "Mẹ khóc rồi con ơi, mẹ xót con quá...",
        "Hồi xưa mẹ cũng từng khóc như vầy...",
        "Con đừng buồn, mẹ vẫn ở bên con mà.",
        "Mẹ la con vì thương, đừng giận mẹ nha.",
        "Nước mắt mẹ rơi, con lau giúp mẹ đi.",
        "Mình sửa lại nha con, chậm thôi cũng được.",
        "Mẹ thấy con mệt, lòng mẹ cũng mỏi theo.",
        "Có mẹ đây, con khóc một lát rồi thôi nha.",
        "Tiền mất còn có con, mẹ còn mình con là vui.",
        "Ngủ đi con, sáng mai mẹ kể chuyện xưa cho."
      ]
    }
  },
  "husband": {
    "id": "husband",
    "roleName": "Chồng",
    "themeAccent": "#4F7CAC",
    "svgLayers": {
      "hairBack": "<circle cx=\"160\" cy=\"152\" r=\"60\" fill=\"#4F7CAC\" opacity=\"0.45\"/>",
      "bodyOutfit": "<rect x=\"120\" y=\"198\" width=\"80\" height=\"66\" rx=\"18\" fill=\"#4F7CAC\" opacity=\"0.8\"/>",
      "headBase": "<circle cx=\"160\" cy=\"148\" r=\"52\" fill=\"#F9C6B4\"/>",
      "faceFeatures": "<circle cx=\"142\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><circle cx=\"178\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><path d=\"M148 172 Q160 182 172 172\" fill=\"none\" stroke=\"#3B0764\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
      "hairFront": "<path d=\"M106 134 Q110 84 160 84 Q210 84 214 134 Q190 108 160 112 Q130 108 106 134 Z\" fill=\"#4F7CAC\"/>",
      "accessory": "<circle cx=\"160\" cy=\"68\" r=\"9\" fill=\"#4F7CAC\"/><circle cx=\"160\" cy=\"68\" r=\"4\" fill=\"#FFFFFF\" opacity=\"0.7\"/>",
      "armLeft": "<path d=\"M122 210 L88 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>",
      "armRight": "<path d=\"M198 210 L232 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>"
    },
    "dialogues": {
      "happy": [
        "Số liệu ổn. Cứ giữ nhịp này là cuối tháng dư.",
        "Tôi nhìn qua rồi, phần tiêu của mình hợp lý.",
        "Chậm mà chắc, cách này bền hơn tôi tưởng.",
        "Khoản dư tăng nhẹ, đủ để mình tính tiếp.",
        "Đây là mức tôi muốn thấy mỗi ngày.",
        "Không cần vội, mình đang đi đúng hướng.",
        "Tôi đồng ý với cách anh giữ hạn mức hôm nay.",
        "Nếu giữ tỉ lệ này, rủi ro cuối tháng rất thấp.",
        "Anh làm tốt. Tôi chỉ cần xác nhận lại con số.",
        "Ổn. Mình tiếp tục, không cần chỉnh thêm."
      ],
      "warning": [
        "Tôi có số rồi: phần còn lại đang vơi nhanh.",
        "Theo tính toán của tôi, mình nên giảm nhịp tiêu.",
        "Còn dưới ngưỡng an toàn, anh cân nhắc lại.",
        "Tôi không phản đối, chỉ đề xuất chậm lại một nhịp.",
        "Nếu tiếp tục tốc độ này, cuối tháng sẽ thiếu.",
        "Mình cần phân bổ lại khoản còn lại.",
        "Tôi thấy dấu hiệu vơi, anh nhìn cùng tôi nha.",
        "Con số đang lệch dự kiến, mình điều chỉnh ngay.",
        "Đừng cảm tính, mình bám vào số trước đã.",
        "Anh dừng một nhịp, tôi tính giúp anh phần sau."
      ],
      "angry": [
        "Tôi đã nói từ đầu, anh vẫn bỏ qua số liệu.",
        "Quá ngưỡng rồi. Tôi không thể đồng ý.",
        "Anh giải thích đi, tôi cần căn cứ chứ không phải cảm xúc.",
        "Cách này không bền. Tôi phản đối rõ ràng.",
        "Tôi điềm tĩnh, nhưng vẫn phải nói là sai.",
        "Số đã vượt, mình không thể làm ngơ.",
        "Anh thay đổi kế hoạch mà không bàn trước sao?",
        "Tôi tôn trọng quyết định, nhưng lần này tôi không theo.",
        "Đừng đổ lỗi cho hoàn cảnh, mình có số từ đầu.",
        "Ngồi lại tính lại đi, tôi nghe anh sau."
      ],
      "crying": [
        "Tôi hiểu anh buồn. Ngồi xuống, mình tính tiếp.",
        "Sai rồi đã đành, nhưng chưa đến mức bỏ cuộc.",
        "Tôi cũng nặng lòng, nhưng vẫn giữ được bình tĩnh.",
        "Khóc một lát đi anh, tôi ở đây.",
        "Mình rút kinh nghiệm, rồi lập lại bảng sau.",
        "Tôi không trách anh. Tôi trách cách mình bỏ sót.",
        "Tiền còn có thể gom lại, tinh thần anh quan trọng hơn.",
        "Tôi đưa tay xuống, anh bám vào đây.",
        "Để tôi tính lại từ đầu, anh nghỉ một chút.",
        "Ngày mai mình sửa, hôm nay anh cứ buồn cũng được."
      ]
    }
  },
  "girlfriend": {
    "id": "girlfriend",
    "roleName": "Bạn gái",
    "themeAccent": "#F26D9B",
    "svgLayers": {
      "hairBack": "<circle cx=\"160\" cy=\"152\" r=\"60\" fill=\"#F26D9B\" opacity=\"0.45\"/>",
      "bodyOutfit": "<rect x=\"120\" y=\"198\" width=\"80\" height=\"66\" rx=\"18\" fill=\"#F26D9B\" opacity=\"0.8\"/>",
      "headBase": "<circle cx=\"160\" cy=\"148\" r=\"52\" fill=\"#F9C6B4\"/>",
      "faceFeatures": "<circle cx=\"142\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><circle cx=\"178\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><path d=\"M148 172 Q160 182 172 172\" fill=\"none\" stroke=\"#3B0764\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
      "hairFront": "<path d=\"M106 134 Q110 84 160 84 Q210 84 214 134 Q190 108 160 112 Q130 108 106 134 Z\" fill=\"#F26D9B\"/>",
      "accessory": "<circle cx=\"160\" cy=\"68\" r=\"9\" fill=\"#F26D9B\"/><circle cx=\"160\" cy=\"68\" r=\"4\" fill=\"#FFFFFF\" opacity=\"0.7\"/>",
      "armLeft": "<path d=\"M122 210 L88 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>",
      "armRight": "<path d=\"M198 210 L232 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>"
    },
    "dialogues": {
      "happy": [
        "Anh ngoan quá nè, em thích ghê!",
        "Hôm nay em hết dỗi rồi, thương anh nhiều lắm.",
        "Anh giữ két giỏi, em tặng một cái nũng nha.",
        "Em cười nè, đừng làm em dỗi lại nghen.",
        "Tiêu vừa phải vậy mới đáng yêu anh à.",
        "Em nhìn anh mà thấy vui, thiệt sự luôn.",
        "Thưởng anh một câu khen nho nhỏ: giỏi đó!",
        "Anh làm em vui, em quên chuyện hôm qua rồi.",
        "Nè, em rủ anh đi ăn sau khi đối sổ nha.",
        "Em mỉm cười với anh, đừng hỏi tại sao nha."
      ],
      "warning": [
        "Anh ơi... em bắt đầu dỗi nè.",
        "Anh tiêu nhiều quá, em hờn rồi đó.",
        "Em nhìn anh hai lần rồi, anh không thấy hả?",
        "Bớt đi nha anh, em không muốn dỗi dài đâu.",
        "Két vơi rồi, em nũng anh một cái nghen.",
        "Anh làm em lo, em bĩu môi nè.",
        "Dừng tay đi anh, em đang dỗi ghê đó.",
        "Hỏi em trước khi tiêu nha, em dễ chiều lắm.",
        "Em dỗi một lát thôi, anh sửa là em cười lại.",
        "Anh ngoan lại đi, em thương anh mà."
      ],
      "angry": [
        "Thôi đừng nói, em dỗi thật rồi đó.",
        "Anh hứa rồi mà vẫn phá, em buồn ghê.",
        "Em bĩu môi nè, đừng trêu em nữa nha.",
        "Không thương anh một chút nào trong lúc này.",
        "Anh tự đi ngủ đi, em không đòi nói chuyện.",
        "Em dỗi to nè, anh có thấy môi em nhô ra không?",
        "Lần này em không tha, anh phải sửa đã.",
        "Anh giải thích đi... thôi, em không nghe nữa.",
        "Em quay đi rồi đó, đừng kéo tay em.",
        "Hư anh, làm em giận vậy, em dỗi lâu lắm nha."
      ],
      "crying": [
        "Em khóc rồi anh ơi, dỗi luôn không thương nữa.",
        "Nước mắt em rơi, anh đừng làm em buồn nữa.",
        "Em dỗi mà vẫn mong anh ôm nè.",
        "Anh lau giúp em đi... em không nhìn anh đâu.",
        "Em buồn quá, nhưng vẫn gọi anh là anh.",
        "Hôm nay em hờn, mai em mới cười lại nha.",
        "Em khóc nhỏ thôi, anh đừng trêu em nha.",
        "Anh hứa sửa đi, em sẽ thôi dỗi liền.",
        "Em nũng một cái rồi quay mặt đi nè.",
        "Đừng đi xa anh, em dỗi nhưng em cần anh mà."
      ]
    }
  },
  "boyfriend": {
    "id": "boyfriend",
    "roleName": "Bạn trai",
    "themeAccent": "#4F9D8C",
    "svgLayers": {
      "hairBack": "<circle cx=\"160\" cy=\"152\" r=\"60\" fill=\"#4F9D8C\" opacity=\"0.45\"/>",
      "bodyOutfit": "<rect x=\"120\" y=\"198\" width=\"80\" height=\"66\" rx=\"18\" fill=\"#4F9D8C\" opacity=\"0.8\"/>",
      "headBase": "<circle cx=\"160\" cy=\"148\" r=\"52\" fill=\"#F9C6B4\"/>",
      "faceFeatures": "<circle cx=\"142\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><circle cx=\"178\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><path d=\"M148 172 Q160 182 172 172\" fill=\"none\" stroke=\"#3B0764\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
      "hairFront": "<path d=\"M106 134 Q110 84 160 84 Q210 84 214 134 Q190 108 160 112 Q130 108 106 134 Z\" fill=\"#4F9D8C\"/>",
      "accessory": "<circle cx=\"160\" cy=\"68\" r=\"9\" fill=\"#4F9D8C\"/><circle cx=\"160\" cy=\"68\" r=\"4\" fill=\"#FFFFFF\" opacity=\"0.7\"/>",
      "armLeft": "<path d=\"M122 210 L88 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>",
      "armRight": "<path d=\"M198 210 L232 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>"
    },
    "dialogues": {
      "happy": [
        "Anh giữ được nhịp này là ổn nha em.",
        "Chơi vừa phải mới lâu, anh biết rồi.",
        "Còn dư thế này, tối nay mình ăn ngon nha.",
        "Anh lo phần két, em lo cười là xinh rồi.",
        "Tụi mình làm tốt đó, anh tự hào nè.",
        "Anh tính xong rồi, cuối tháng vẫn có phần hai đứa.",
        "Thư giãn đã mà vẫn đúng số, anh tài ghê hả?",
        "Em yên tâm đi, anh có kế hoạch hết rồi.",
        "Hôm nay anh cầm két, em chỉ cần rủ anh đi chơi.",
        "Vui nha em, anh lo hậu phương chuẩn luôn."
      ],
      "warning": [
        "Em ơi, anh thấy vơi rồi, mình kéo lại nha.",
        "Chơi chút thôi, nhưng anh vẫn lo phần sau.",
        "Còn ít rồi em à, anh tính lại liền đây.",
        "Anh không muốn tối nay phải giải thích dài dòng.",
        "Dừng một nhịp đi em, anh lo cho mình mà.",
        "Số đang lệch, anh sẽ kéo về đúng hướng.",
        "Em cứ tin anh, anh biết mình đang làm gì.",
        "Anh chịu chơi nhưng không chịu hết tiền nè.",
        "Mình chia lại phần còn lại, anh lo ngay.",
        "Đừng lo em, anh đã tính đủ đường rồi."
      ],
      "angry": [
        "Thôi em, anh đang bực rồi đó.",
        "Anh đã lo mà em vẫn không nghe sao?",
        "Vượt rồi còn đùa, anh không cười nổi nữa.",
        "Anh bực nhưng vẫn đang tính cách sửa.",
        "Đừng nói nữa em, anh cần bình tĩnh một chút.",
        "Anh lo cho mình mà em làm như không có chuyện.",
        "Lần này anh không chịu chơi nữa, em hiểu chưa?",
        "Anh khóa két đây, ai cũng đừng đòi mở.",
        "Em làm quá rồi, anh phải nói thẳng.",
        "Anh bực ghê, nhưng vẫn không bỏ em một mình."
      ],
      "crying": [
        "Anh cũng buồn nè em, nhưng anh vẫn ở đây.",
        "Hôm nay anh hụt rồi, anh xin lỗi em.",
        "Lau mặt đi em, anh lo phần còn lại.",
        "Anh nuốt buồn vô, rồi mình tính lại nha.",
        "Tiền có thể kiếm lại, em đừng khóc nhiều.",
        "Anh thấy em rơi nước mắt là anh cũng mềm luôn.",
        "Chịu chơi hôm nay, mai anh chịu lo gấp đôi.",
        "Anh nắm tay em này, đừng buồn một mình.",
        "Mình sai chung, anh nhận phần anh trước.",
        "Ngày mai anh làm lại, em tin anh nghen."
      ]
    }
  },
  "secretary": {
    "id": "secretary",
    "roleName": "Thư ký",
    "themeAccent": "#6D71C0",
    "svgLayers": {
      "hairBack": "<circle cx=\"160\" cy=\"152\" r=\"60\" fill=\"#6D71C0\" opacity=\"0.45\"/>",
      "bodyOutfit": "<rect x=\"120\" y=\"198\" width=\"80\" height=\"66\" rx=\"18\" fill=\"#6D71C0\" opacity=\"0.8\"/>",
      "headBase": "<circle cx=\"160\" cy=\"148\" r=\"52\" fill=\"#F9C6B4\"/>",
      "faceFeatures": "<circle cx=\"142\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><circle cx=\"178\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><path d=\"M148 172 Q160 182 172 172\" fill=\"none\" stroke=\"#3B0764\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
      "hairFront": "<path d=\"M106 134 Q110 84 160 84 Q210 84 214 134 Q190 108 160 112 Q130 108 106 134 Z\" fill=\"#6D71C0\"/>",
      "accessory": "<circle cx=\"160\" cy=\"68\" r=\"9\" fill=\"#6D71C0\"/><circle cx=\"160\" cy=\"68\" r=\"4\" fill=\"#FFFFFF\" opacity=\"0.7\"/>",
      "armLeft": "<path d=\"M122 210 L88 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>",
      "armRight": "<path d=\"M198 210 L232 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>"
    },
    "dialogues": {
      "happy": [
        "Anh ơi, còn 62% hạn mức. Báo cáo khớp.",
        "Số liệu hôm nay đúng kế hoạch, anh à.",
        "Đã đối chiếu: không phát sinh ngoại lệ.",
        "Anh ơi, phần dư tăng 4%. Em ghi rồi.",
        "Hồ sơ khớp sổ. Anh yên tâm.",
        "Tỷ lệ tiêu 38%. Trong ngưỡng cho phép.",
        "Em đã lưu biên lai đầy đủ, anh ơi.",
        "Kết quả khớp dự kiến. Không cần chỉnh.",
        "Anh ơi, hạn mức còn 183.000 VND.",
        "Báo cáo xong. Anh ký duyệt là em lưu ngay."
      ],
      "warning": [
        "Anh ơi, còn 27% hạn mức. Đề xuất giảm chi.",
        "Số liệu vượt dự kiến 8%. Em báo trước.",
        "Phần còn lại 81.000 VND. Anh cân nhắc.",
        "Chi tiêu tăng 12% so với hôm qua. Anh à.",
        "Cảnh báo mức 2 đã kích hoạt. Em ghi biên bản.",
        "Anh ơi, còn 3 ngày mà số dư chỉ 19%.",
        "Đối chiếu chưa khớp. Anh kiểm tra giúp em.",
        "Hạn mức sắp chạm ngưỡng. Em xin ý kiến.",
        "Anh ơi, thiếu 21% so với kế hoạch tuần.",
        "Em đã đánh dấu khoản này. Anh duyệt lại nha."
      ],
      "angry": [
        "Anh ơi, vượt hạn mức 14%. Em không duyệt.",
        "Số liệu không khớp chứng từ. Anh giải trình.",
        "Em đã báo trước, anh vẫn ký chi. Em từ chối.",
        "Biên bản ghi rõ: vượt ngưỡng. Không thể bỏ qua.",
        "Anh ơi, sai lệch 240.000 VND. Cần xử lý ngay.",
        "Em chỉ báo số, nhưng số đang sai. Anh à.",
        "Không có phụ lục cho khoản này. Em không ký.",
        "Anh ơi, quy trình bị bỏ qua. Em phải ghi lại.",
        "Đề xuất của em bị từ chối. Em vẫn giữ biên bản.",
        "Số sai là số sai. Em xin anh đừng tranh cãi."
      ],
      "crying": [
        "Anh ơi, số liệu lệch quá xa... em xin lỗi.",
        "Em đã kiểm tra ba lần vẫn sai. Em buồn lắm.",
        "Báo cáo hỏng rồi. Em chưa dám đưa anh.",
        "Em lau trang này rồi viết lại từ đầu nha.",
        "Anh ơi, em làm sai ở dòng tổng. Em sửa ngay.",
        "Em vẫn giữ biên bản, dù kết quả không đẹp.",
        "Số sai có thể sửa, em chỉ thấy nặng lòng.",
        "Anh đợi em năm phút, em đối chiếu lại hết.",
        "Em không khóc lâu đâu, em sửa xong liền.",
        "Lần sau em sẽ kiểm tra kỹ hơn, anh ơi."
      ]
    }
  },
  "duck": {
    "id": "duck",
    "roleName": "Vịt",
    "themeAccent": "#F2B705",
    "svgLayers": {
      "hairBack": "<circle cx=\"160\" cy=\"152\" r=\"60\" fill=\"#F2B705\" opacity=\"0.45\"/>",
      "bodyOutfit": "<rect x=\"120\" y=\"198\" width=\"80\" height=\"66\" rx=\"18\" fill=\"#F2B705\" opacity=\"0.8\"/>",
      "headBase": "<circle cx=\"160\" cy=\"148\" r=\"52\" fill=\"#F9C6B4\"/>",
      "faceFeatures": "<circle cx=\"142\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><circle cx=\"178\" cy=\"146\" r=\"5\" fill=\"#3B0764\"/><path d=\"M148 172 Q160 182 172 172\" fill=\"none\" stroke=\"#3B0764\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
      "hairFront": "<path d=\"M106 134 Q110 84 160 84 Q210 84 214 134 Q190 108 160 112 Q130 108 106 134 Z\" fill=\"#F2B705\"/>",
      "accessory": "<circle cx=\"160\" cy=\"68\" r=\"9\" fill=\"#F2B705\"/><circle cx=\"160\" cy=\"68\" r=\"4\" fill=\"#FFFFFF\" opacity=\"0.7\"/>",
      "armLeft": "<path d=\"M122 210 L88 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>",
      "armRight": "<path d=\"M198 210 L232 232\" fill=\"none\" stroke=\"#F9C6B4\" stroke-width=\"14\" stroke-linecap=\"round\"/>"
    },
    "dialogues": {
      "happy": [
        "Cạp cạp! Két đầy, vịt vui quá trời nè!",
        "Cạp cạp cạp! Anh ngoan, vịt muốn nhảy múa.",
        "Quạc quạc! Hôm nay không bị trừ gạo rồi!",
        "Cạp cạp, vịt lắc đuôi khen anh một cái nha.",
        "Vịt mừng quá, cạp luôn cả cái nắp két!",
        "Cạp cạp! Còn dư, mai vịt mời anh ăn bắp.",
        "Quạc! Vịt giữ két bằng mỏ, chắc chắn luôn.",
        "Cạp cạp cạp, số đẹp quá vịt muốn cười khì.",
        "Vịt vỗ cánh nè, anh làm tốt lắm nha!",
        "Cạp! Xong việc rồi, vịt chạy ra sân nhảy nè."
      ],
      "warning": [
        "Cạp cạp... két vơi rồi, vịt giật mình nè!",
        "Quạc quạc! Anh bớt tay đi, vịt sợ đó.",
        "Cạp cạp, vịt đang đếm từng đồng bằng mỏ.",
        "Quạc! Sắp hết gạo rồi anh ơi, cạp cạp!",
        "Vịt chớp mắt liên tục, cạp cạp cạp!",
        "Cạp! Đừng tiêu nữa, mỏ vịt run rồi.",
        "Quạc quạc, mình kéo lại đi anh, cạp nha!",
        "Vịt lắc đầu: cạp cạp, không được đâu.",
        "Cạp cạp! Két kêu vịt cũng kêu theo nè.",
        "Quạc! Còn ít thôi, vịt xin anh thương vịt."
      ],
      "angry": [
        "Cạp! Vịt giận rồi, mỏ vịt nhô ra nè!",
        "Quạc quạc quạc! Ai cho anh tiêu quá phần?",
        "Cạp cạp, vịt mổ vào sổ, không duyệt nha!",
        "Quạc! Vịt lông dựng lên rồi, anh thấy chưa?",
        "Cạp! Vịt đứng chắn két, đừng đòi mở.",
        "Quạc quạc, vịt giận nhưng vẫn cạp cạp nha.",
        "Cạp cạp! Lần này vịt không nhượng bộ đâu.",
        "Vịt dậm chân: quạc! Anh sửa đi nghen.",
        "Cạp! Vịt mổ tay anh nè, đừng chạm két.",
        "Quạc! Giận rồi, vịt quay lưng đi một lát."
      ],
      "crying": [
        "Cạp... cạp... vịt rơm rớm rồi anh ơi.",
        "Quạc nhỏ thôi, vịt buồn nhưng vẫn cạp nha.",
        "Cạp cạp, nước mắt vịt rơi xuống két nè.",
        "Vịt cúi đầu, quạc... anh đừng buồn theo nha.",
        "Cạp! Vịt khóc mà mỏ vẫn cố giữ két.",
        "Quạc quạc, mình sửa lại đi, vịt vẫn ở đây.",
        "Cạp cạp, vịt nũng anh bằng cái mỏ nè.",
        "Vịt lau mắt xong lại cạp cạp liền anh à.",
        "Quạc... hôm nay vịt thua, mai thắng lại nha.",
        "Cạp! Anh ôm vịt đi, rồi mình tính tiếp."
      ]
    }
  }
};
})();
