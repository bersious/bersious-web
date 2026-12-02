/**
     * ============================================================================
     * MOMON HOME SCENES ENGINE v2.0 — HIGH-CRAFT ILLUSTRATED ART BACKGROUNDS
     * File đích: /momo/assets/momon-home-scenes.js
     *
     * Chỉ chèn lớp nền minh họa vector phía sau (#momon-scene-backdrop, z-index: 1),
     * giữ nguyên 100% nhân vật, animation GSAP, thẻ Hôm nay và toàn bộ UI phía trước.
     *
     * 6 Không gian nghệ thuật:
     *   1. home          — Nhà Ấm Cúng (Mặc định mới vào app)
     *   2. office        — Văn Phòng Penthouse
     *   3. garden        — Sân Vườn Hoa Anh Đào
     *   4. bank          — Đại Sảnh Ngân Hàng Cẩm Thạch
     *   5. heaven        — Thiên Đường Mây Pastel
     *   6. wealth_temple — Điện Thần Tài Phú Quý
     * ============================================================================
     */
    (function () {
      "use strict";
      if (window.MomonHomeScenes) return;

      const STORAGE_KEY = "momon_home_scene_cfg";
      const DEFAULT_CFG = {
        mode: "single",     // "single" | "rotate" | "off"
        sceneId: "home",    // Mặc định mới vào app là cảnh Nhà Ấm Cúng
        rotateSec: 15
      };

      /* ======================================================================
       * 1. SIX ARTISTIC LAYERED VECTOR BACKGROUNDS (viewBox="0 0 393 852")
       * Soft lighting, tonal depth, framing composition, calm open center stage
       * ====================================================================== */
      const SCENES = [
        /* ---------------- 1. NHÀ ẤM CÚNG (SUNLIT NORDIC-PASTEL LIVING ROOM) ---------------- */
        {
          id: "home",
          name: "Nhà Ấm Cúng",
          shortName: "Nhà",
          desc: "Phòng khách nắng chiều với cửa vòm nhìn ra núi mờ, sofa kem & thảm tròn",
          renderSVG(uid) {
            return `
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 393 852" preserveAspectRatio="xMidYMax slice" class="mhs-svg">
                <defs>
                  <linearGradient id="${uid}-wall" x1="0" y1="0" x2="0.2" y2="1">
                    <stop offset="0%" stop-color="#FCE7EE"/>
                    <stop offset="48%" stop-color="#FFF5EC"/>
                    <stop offset="100%" stop-color="#FBE8D3"/>
                  </linearGradient>
                  <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#7CB8F7"/>
                    <stop offset="52%" stop-color="#BCE3FF"/>
                    <stop offset="86%" stop-color="#FFEAD0"/>
                    <stop offset="100%" stop-color="#FFD4B8"/>
                  </linearGradient>
                  <linearGradient id="${uid}-sunbeam" x1="0.2" y1="0" x2="0.65" y2="1">
                    <stop offset="0%" stop-color="#FFF7C2" stop-opacity="0.46"/>
                    <stop offset="65%" stop-color="#FDE68A" stop-opacity="0.16"/>
                    <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
                  </linearGradient>
                  <linearGradient id="${uid}-floor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#E7C29E"/>
                    <stop offset="55%" stop-color="#DCAC81"/>
                    <stop offset="100%" stop-color="#C99468"/>
                  </linearGradient>
                  <linearGradient id="${uid}-curtainL" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#F8D8E4"/>
                    <stop offset="60%" stop-color="#FFF5F8"/>
                    <stop offset="100%" stop-color="#F6CBD9" stop-opacity="0.72"/>
                  </linearGradient>
                  <linearGradient id="${uid}-curtainR" x1="1" y1="0" x2="0" y2="0">
                    <stop offset="0%" stop-color="#F8D8E4"/>
                    <stop offset="60%" stop-color="#FFF5F8"/>
                    <stop offset="100%" stop-color="#F6CBD9" stop-opacity="0.72"/>
                  </linearGradient>
                  <radialGradient id="${uid}-lampglow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.62"/>
                    <stop offset="60%" stop-color="#FDE68A" stop-opacity="0.18"/>
                    <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
                  </radialGradient>
                  <radialGradient id="${uid}-rugspot" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.6"/>
                    <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
                  </radialGradient>
                  <clipPath id="${uid}-arch">
                    <path d="M 92 290 C 92 184 301 184 301 290 V 454 H 92 Z"/>
                  </clipPath>
                </defs>

                <!-- Soft Sunlit Wall -->
                <rect width="393" height="585" fill="url(#${uid}-wall)"/>

                <!-- Subtle Architectural Wall Moulding Panels -->
                <g fill="none" stroke="#EFE0D2" stroke-width="2">
                  <rect x="14" y="218" width="60" height="236" rx="10" opacity="0.75"/>
                  <rect x="319" y="218" width="60" height="236" rx="10" opacity="0.75"/>
                  <rect x="0" y="486" width="393" height="96" fill="#FDF8F3" stroke="none"/>
                  <line x1="0" y1="486" x2="393" y2="486" stroke="#EAD7C5" stroke-width="3"/>
                  <rect x="14" y="502" width="70" height="62" rx="6" opacity="0.8"/>
                  <rect x="309" y="502" width="70" height="62" rx="6" opacity="0.8"/>
                </g>

                <!-- Recessed Arched French Window with Scenic Horizon -->
                <path d="M 85 288 C 85 174 308 174 308 288 V 460 H 85 Z" fill="#EAD7C7"/>
                <g clip-path="url(#${uid}-arch)">
                  <rect x="90" y="182" width="214" height="276" fill="url(#${uid}-sky)"/>
                  <!-- Golden Afternoon Sun & Halo -->
                  <circle cx="246" cy="260" r="42" fill="#FFF7C2" opacity="0.32"/>
                  <circle cx="246" cy="260" r="19" fill="#FFFBEB"/>
                  <!-- Soft Layered Horizon Clouds -->
                  <g class="mhs-drift-slow">
                    <path d="M 102 292 C 102 281 117 278 124 285 C 132 271 156 272 162 285 C 172 284 178 296 168 300 H 106 C 96 300 96 292 102 292 Z" fill="#FFFFFF" opacity="0.86"/>
                    <path d="M 212 324 C 212 316 224 314 230 319 C 237 308 256 310 260 320 C 269 320 272 329 264 332 H 216 C 208 332 208 324 212 324 Z" fill="#FFFFFF" opacity="0.72"/>
                  </g>
                  <!-- Misty Layered Pastel Mountains -->
                  <path d="M 88 398 Q 144 352 198 386 Q 254 344 306 382 V 458 H 88 Z" fill="#B5C7E8" opacity="0.65"/>
                  <path d="M 88 418 Q 152 376 218 408 Q 268 384 306 410 V 458 H 88 Z" fill="#9BC4B4" opacity="0.75"/>
                  <!-- Lush Soft Garden Foliage Outside Sill -->
                  <path d="M 88 438 Q 134 406 184 432 Q 240 402 306 434 V 458 H 88 Z" fill="#6BB694"/>
                </g>
                <!-- Crisp Slim Window Mullions -->
                <path d="M 92 290 C 92 184 301 184 301 290 V 454 H 92 Z" fill="none" stroke="#FFFFFF" stroke-width="6"/>
                <line x1="196.5" y1="208" x2="196.5" y2="454" stroke="#FFFFFF" stroke-width="3.2"/>
                <line x1="92" y1="346" x2="301" y2="346" stroke="#FFFFFF" stroke-width="3.2"/>
                <!-- Window Sill + Tiny Ceramic Vase -->
                <rect x="80" y="452" width="233" height="11" rx="5.5" fill="#FFFFFF"/>
                <rect x="84" y="462" width="225" height="5" rx="2.5" fill="#E3CEBC" opacity="0.65"/>

                <!-- Sheer Draping Linen Curtains (Soft Organic Folds) -->
                <path d="M 74 220 H 124 C 118 310 105 380 86 484 H 66 C 74 396 76 306 74 220 Z" fill="url(#${uid}-curtainL)"/>
                <path d="M 319 220 H 269 C 275 310 288 380 307 484 H 327 C 319 396 317 306 319 220 Z" fill="url(#${uid}-curtainR)"/>

                <!-- Volumetric Golden Sunbeam Diagonal Wash -->
                <polygon points="108,274 294,274 368,645 36,645" fill="url(#${uid}-sunbeam)"/>

                <!-- Floating Sunlit Dust Motes -->
                <g class="mhs-motes" fill="#FFFBEB">
                  <circle cx="136" cy="364" r="2.2" opacity="0.75"/>
                  <circle cx="242" cy="398" r="1.8" opacity="0.65"/>
                  <circle cx="174" cy="442" r="2.5" opacity="0.55"/>
                  <circle cx="268" cy="466" r="1.6" opacity="0.7"/>
                </g>

                <!-- Left Minimalist Framed Art -->
                <g transform="translate(18, 294)">
                  <rect width="46" height="62" rx="8" fill="#FFFFFF" filter="drop-shadow(0 6px 10px rgba(120,70,50,0.1))"/>
                  <rect x="6" y="6" width="34" height="50" rx="5" fill="#FDE8EE"/>
                  <circle cx="23" cy="24" r="9" fill="#F4A2B8"/>
                  <path d="M 6 44 Q 18 30 28 42 Q 34 36 40 44 V 56 H 6 Z" fill="#C49BC8" opacity="0.65"/>
                </g>

                <!-- Warm Oak Wooden Floor with Soft Perspective Planks -->
                <rect x="0" y="578" width="393" height="274" fill="url(#${uid}-floor)"/>
                <rect x="0" y="570" width="393" height="12" fill="#FFFBF7"/>
                <rect x="0" y="582" width="393" height="8" fill="#B57E52" opacity="0.16"/>
                <g stroke="#B9845B" stroke-width="1.2" opacity="0.32">
                  <line x1="0" y1="612" x2="393" y2="612"/>
                  <line x1="0" y1="654" x2="393" y2="654"/>
                  <line x1="0" y1="704" x2="393" y2="704"/>
                  <line x1="0" y1="764" x2="393" y2="764"/>
                  <line x1="108" y1="582" x2="48" y2="852"/>
                  <line x1="285" y1="582" x2="345" y2="852"/>
                </g>

                <!-- Left Sculpted Bouclé Pastel Sofa + Velvet Cushion (Soft Edge Framing) -->
                <g transform="translate(-26, 488)">
                  <ellipse cx="58" cy="116" rx="56" ry="11" fill="#8C5630" opacity="0.22"/>
                  <rect x="18" y="102" width="9" height="16" rx="4.5" fill="#A66D45"/>
                  <rect x="86" y="102" width="9" height="16" rx="4.5" fill="#A66D45"/>
                  <rect x="12" y="10" width="84" height="58" rx="22" fill="#F6C8D6"/>
                  <rect x="0" y="42" width="108" height="66" rx="22" fill="#FCE0E9"/>
                  <path d="M 10 54 H 98" stroke="#E9A8BC" stroke-width="2" opacity="0.5"/>
                  <!-- Warm Ochre Throw Pillow -->
                  <rect x="54" y="28" width="34" height="32" rx="11" fill="#F7C97E" transform="rotate(11 71 44)"/>
                  <rect x="58" y="32" width="26" height="24" rx="8" fill="#FDE1AE" opacity="0.55" transform="rotate(11 71 44)"/>
                  <!-- Rounded Armrest -->
                  <rect x="0" y="38" width="28" height="70" rx="14" fill="#F1B6C8"/>
                </g>

                <!-- Right Sculpted Minimalist Floor Lamp + Ficus Tree -->
                <g transform="translate(312, 396)">
                  <circle cx="48" cy="46" r="56" fill="url(#${uid}-lampglow)"/>
                  <ellipse cx="48" cy="204" rx="24" ry="6" fill="#8C5630" opacity="0.22"/>
                  <path d="M 48 202 V 62 C 48 36 32 30 22 44" fill="none" stroke="#C6945A" stroke-width="3.6" stroke-linecap="round"/>
                  <ellipse cx="48" cy="202" rx="18" ry="4.5" fill="#B58046"/>
                  <!-- Soft Frosted Globe Shade -->
                  <circle cx="20" cy="52" r="14" fill="#FFFDF0"/>
                  <circle cx="20" cy="52" r="14" fill="#FEF08A" opacity="0.35"/>

                  <!-- Sculpted Terracotta Planter + Layered Botanical Leaves -->
                  <g transform="translate(-8, 108)">
                    <ellipse cx="32" cy="96" rx="22" ry="6" fill="#8C5630" opacity="0.22"/>
                    <path d="M 32 62 C 12 48 4 24 16 14 C 28 24 32 42 32 62 Z" fill="#52A37E"/>
                    <path d="M 32 62 C 52 46 60 22 48 12 C 36 22 32 40 32 62 Z" fill="#3D8968"/>
                    <path d="M 32 62 C 20 34 24 8 34 4 C 42 14 40 38 32 62 Z" fill="#6EC099"/>
                    <path d="M 14 58 H 50 L 44 94 C 43 97 21 97 20 94 Z" fill="#E39774"/>
                    <rect x="11" y="54" width="42" height="9" rx="4.5" fill="#ECA786"/>
                  </g>
                </g>

                <!-- Center Woven Plush Circular Rug (Perfect Stage Directly Under Character) -->
                <ellipse cx="196.5" cy="642" rx="126" ry="38" fill="#A66D45" opacity="0.16"/>
                <ellipse cx="196.5" cy="638" rx="124" ry="36" fill="#FFF8F5"/>
                <ellipse cx="196.5" cy="638" rx="108" ry="30" fill="#FDE9F1"/>
                <ellipse cx="196.5" cy="638" rx="84" ry="22" fill="#FFF5F9" stroke="#F4BDD3" stroke-width="1.5" stroke-dasharray="6 5"/>
                <ellipse cx="196.5" cy="624" rx="110" ry="36" fill="url(#${uid}-rugspot)"/>
              </svg>
            `;
          }
        },

        /* ---------------- 2. VĂN PHÒNG PENTHOUSE (GOLDEN-HOUR SKYLINE STUDIO) ---------------- */
        {
          id: "office",
          name: "Văn Phòng Penthouse",
          shortName: "Văn phòng",
          desc: "Studio tầng cao ngắm đường chân trời hoàng hôn Sài Gòn & sàn gỗ sáng",
          renderSVG(uid) {
            return `
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 393 852" preserveAspectRatio="xMidYMax slice" class="mhs-svg">
                <defs>
                  <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#6084D8"/>
                    <stop offset="36%" stop-color="#9BB5F0"/>
                    <stop offset="68%" stop-color="#E5CCF5"/>
                    <stop offset="92%" stop-color="#FFE0D1"/>
                    <stop offset="100%" stop-color="#FFF0DE"/>
                  </linearGradient>
                  <linearGradient id="${uid}-glassbeam" x1="0" y1="0" x2="0.6" y2="1">
                    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34"/>
                    <stop offset="70%" stop-color="#FFFFFF" stop-opacity="0.06"/>
                    <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
                  </linearGradient>
                  <linearGradient id="${uid}-floor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#ECEEF5"/>
                    <stop offset="55%" stop-color="#DDE2EE"/>
                    <stop offset="100%" stop-color="#CBD3E3"/>
                  </linearGradient>
                  <linearGradient id="${uid}-tower1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#8A9CE0"/>
                    <stop offset="100%" stop-color="#B9C4EE"/>
                  </linearGradient>
                  <linearGradient id="${uid}-tower2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#7286D3"/>
                    <stop offset="100%" stop-color="#A7B5E8"/>
                  </linearGradient>
                </defs>

                <!-- Panoramic Penthouse Sunset Sky -->
                <rect width="393" height="585" fill="url(#${uid}-sky)"/>

                <!-- Soft Sunset Glow Orb -->
                <circle cx="296" cy="310" r="68" fill="#FFE7BA" opacity="0.36"/>
                <circle cx="296" cy="310" r="24" fill="#FFF8E1" opacity="0.88"/>

                <!-- Soft Drifting High-Altitude Clouds -->
                <g class="mhs-drift-slow" opacity="0.72">
                  <path d="M 42 288 C 42 276 58 273 66 280 C 76 266 102 268 108 282 C 120 282 124 294 112 298 H 46 C 34 298 34 288 42 288 Z" fill="#FFFFFF"/>
                  <path d="M 218 262 C 218 254 230 252 236 257 C 244 246 264 248 268 258 C 276 258 278 267 270 270 H 222 C 212 270 212 262 218 262 Z" fill="#FFFFFF"/>
                </g>

                <!-- Far Misty Skyline Layer (Includes Stylized Landmark Spire!) -->
                <g opacity="0.52" fill="#9FAFE6">
                  <rect x="10" y="388" width="44" height="190" rx="3"/>
                  <rect x="64" y="352" width="54" height="226" rx="4"/>
                  <!-- Stylized Landmark 81 Tiered Spire Silhouette -->
                  <path d="M 184 578 V 330 H 192 V 298 H 200 V 264 L 204 244 L 208 264 V 298 H 216 V 330 H 224 V 578 Z"/>
                  <rect x="236" y="366" width="52" height="212" rx="4"/>
                  <rect x="302" y="336" width="64" height="242" rx="5"/>
                </g>

                <!-- Midground Sleek Glass Towers with Warm Sunset Windows -->
                <g opacity="0.78">
                  <rect x="24" y="408" width="54" height="170" rx="4" fill="url(#${uid}-tower1)"/>
                  <rect x="88" y="378" width="62" height="200" rx="5" fill="url(#${uid}-tower2)"/>
                  <rect x="252" y="388" width="58" height="190" rx="5" fill="url(#${uid}-tower1)"/>
                  <rect x="318" y="364" width="60" height="214" rx="5" fill="url(#${uid}-tower2)"/>
                  <!-- Warm Illuminated Window Specks -->
                  <g fill="#FFF7D6" opacity="0.65">
                    <rect x="100" y="396" width="8" height="10" rx="1.5"/><rect x="116" y="396" width="8" height="10" rx="1.5"/>
                    <rect x="100" y="418" width="8" height="10" rx="1.5"/><rect x="132" y="418" width="8" height="10" rx="1.5"/>
                    <rect x="266" y="408" width="9" height="10" rx="1.5"/><rect x="284" y="408" width="9" height="10" rx="1.5"/>
                    <rect x="332" y="384" width="9" height="10" rx="1.5"/><rect x="352" y="384" width="9" height="10" rx="1.5"/>
                    <rect x="332" y="408" width="9" height="10" rx="1.5"/>
                  </g>
                </g>

                <!-- Architectural Glass Curtain-Wall Mullions -->
                <g stroke="#FFFFFF" stroke-opacity="0.72">
                  <line x1="88" y1="0" x2="88" y2="578" stroke-width="5"/>
                  <line x1="305" y1="0" x2="305" y2="578" stroke-width="5"/>
                  <line x1="0" y1="226" x2="393" y2="226" stroke-width="3.5"/>
                  <line x1="0" y1="490" x2="393" y2="490" stroke-width="4.5"/>
                </g>
                <!-- Silky Diagonal Glass Reflection -->
                <polygon points="92,228 302,228 378,590 22,590" fill="url(#${uid}-glassbeam)"/>

                <!-- Side Interior Plaster Pillars -->
                <rect x="0" y="0" width="18" height="582" fill="#F8FAFC"/>
                <rect x="375" y="0" width="18" height="582" fill="#F8FAFC"/>

                <!-- Polished Light Terrazzo Studio Floor -->
                <rect x="0" y="576" width="393" height="276" fill="url(#${uid}-floor)"/>
                <rect x="0" y="570" width="393" height="10" fill="#FFFFFF"/>
                <g stroke="#B8C3D9" stroke-width="1" opacity="0.4">
                  <line x1="94" y1="580" x2="26" y2="852"/>
                  <line x1="299" y1="580" x2="367" y2="852"/>
                  <line x1="0" y1="642" x2="393" y2="642"/>
                  <line x1="0" y1="726" x2="393" y2="726"/>
                </g>

                <!-- Left Sleek Designer Oak Desk Corner + Curved Display -->
                <g transform="translate(-14, 480)">
                  <ellipse cx="52" cy="144" rx="54" ry="9" fill="#64748B" opacity="0.2"/>
                  <!-- Ultrawide Studio Display -->
                  <rect x="18" y="14" width="68" height="44" rx="8" fill="#1E293B"/>
                  <rect x="22" y="18" width="60" height="36" rx="5" fill="#312E81"/>
                  <path d="M 30 44 L 44 33 L 56 38 L 72 25" fill="none" stroke="#34D399" stroke-width="2.5" stroke-linecap="round"/>
                  <rect x="46" y="58" width="12" height="15" fill="#94A3B8"/>
                  <rect x="36" y="71" width="32" height="4" rx="2" fill="#CBD5E1"/>
                  <!-- Desk Top & Tapered Legs -->
                  <rect x="0" y="74" width="104" height="11" rx="5" fill="#FFFFFF"/>
                  <rect x="0" y="83" width="104" height="4" rx="2" fill="#CBD5E1"/>
                  <line x1="84" y1="87" x2="90" y2="142" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>
                </g>

                <!-- Right Sculpted White Ceramic Planter & Tall Olive Tree -->
                <g transform="translate(302, 464)">
                  <ellipse cx="44" cy="146" rx="28" ry="7" fill="#64748B" opacity="0.22"/>
                  <path d="M 44 96 C 20 74 14 42 26 24 C 38 38 44 64 44 96 Z" fill="#4E9F7E"/>
                  <path d="M 44 96 C 68 72 74 40 60 22 C 48 36 44 62 44 96 Z" fill="#3B8266"/>
                  <path d="M 44 96 C 34 60 36 22 46 10 C 56 26 54 62 44 96 Z" fill="#6BC19B"/>
                  <rect x="22" y="92" width="44" height="48" rx="14" fill="#FFFFFF"/>
                  <path d="M 22 108 H 66" stroke="#E2E8F0" stroke-width="1.5"/>
                  <line x1="30" y1="138" x2="27" y2="148" stroke="#C5935A" stroke-width="4" stroke-linecap="round"/>
                  <line x1="58" y1="138" x2="61" y2="148" stroke="#C5935A" stroke-width="4" stroke-linecap="round"/>
                </g>

                <!-- Center Minimalist Designer Studio Rug -->
                <ellipse cx="196.5" cy="642" rx="122" ry="36" fill="#64748B" opacity="0.14"/>
                <ellipse cx="196.5" cy="638" rx="120" ry="34" fill="#FFFFFF" opacity="0.92"/>
                <ellipse cx="196.5" cy="638" rx="96" ry="25" fill="#EEF2FF"/>
              </svg>
            `;
          }
        },

        /* ---------------- 3. SÂN VƯỜN HOA ANH ĐÀO (GHIBLI MORNING GARDEN) ---------------- */
        {
          id: "garden",
          name: "Sân Vườn Nắng Sớm",
          shortName: "Sân vườn",
          desc: "Vườn sớm mai hoa anh đào rủ nhẹ, đồi cỏ xanh dịu & lối đá tròn",
          renderSVG(uid) {
            return `
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 393 852" preserveAspectRatio="xMidYMax slice" class="mhs-svg">
                <defs>
                  <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#5AC4F0"/>
                    <stop offset="44%" stop-color="#B9E9FC"/>
                    <stop offset="82%" stop-color="#FEF6D8"/>
                    <stop offset="100%" stop-color="#FDECC8"/>
                  </linearGradient>
                  <linearGradient id="${uid}-hill1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#9BE2B8"/>
                    <stop offset="100%" stop-color="#6DC996"/>
                  </linearGradient>
                  <linearGradient id="${uid}-lawn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#7EE09B"/>
                    <stop offset="52%" stop-color="#55C97B"/>
                    <stop offset="100%" stop-color="#38A860"/>
                  </linearGradient>
                  <radialGradient id="${uid}-sun" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.95"/>
                    <stop offset="42%" stop-color="#FEF08A" stop-opacity="0.45"/>
                    <stop offset="100%" stop-color="#FEF08A" stop-opacity="0"/>
                  </radialGradient>
                </defs>

                <!-- Bright Dewy Morning Sky -->
                <rect width="393" height="560" fill="url(#${uid}-sky)"/>
                <circle cx="310" cy="252" r="76" fill="url(#${uid}-sun)"/>

                <!-- Sculpted Volumetric Ghibli Clouds -->
                <g class="mhs-drift-slow">
                  <g opacity="0.92">
                    <ellipse cx="82" cy="286" rx="46" ry="18" fill="#FFFFFF"/>
                    <circle cx="64" cy="274" r="22" fill="#FFFFFF"/>
                    <circle cx="94" cy="270" r="26" fill="#FFFFFF"/>
                    <ellipse cx="84" cy="292" rx="44" ry="8" fill="#DBEAFE" opacity="0.5"/>
                  </g>
                  <g opacity="0.82" transform="translate(178, 36) scale(0.76)">
                    <ellipse cx="82" cy="286" rx="46" ry="18" fill="#FFFFFF"/>
                    <circle cx="64" cy="274" r="22" fill="#FFFFFF"/>
                    <circle cx="94" cy="270" r="26" fill="#FFFFFF"/>
                  </g>
                </g>

                <!-- Distant Soft Rolling Hills -->
                <path d="M 0 468 Q 92 406 202 454 Q 302 404 393 448 V 570 H 0 Z" fill="#B5EBD0"/>
                <path d="M 0 504 Q 126 446 254 494 Q 332 466 393 496 V 575 H 0 Z" fill="url(#${uid}-hill1)"/>

                <!-- Delicate Distant White Garden Archway (Subtle Depth) -->
                <g opacity="0.65" stroke="#FFFFFF" fill="none">
                  <path d="M 142 536 V 454 C 142 414 251 414 251 454 V 536" stroke-width="5"/>
                  <path d="M 152 536 V 456 C 152 426 241 426 241 456 V 536" stroke-width="2"/>
                </g>

                <!-- Soft White Garden Fence -->
                <g fill="#FFFFFF" opacity="0.92">
                  <rect x="0" y="512" width="393" height="5"/>
                  <rect x="0" y="534" width="393" height="5"/>
                  <rect x="14" y="498" width="12" height="54" rx="6"/>
                  <rect x="48" y="498" width="12" height="54" rx="6"/>
                  <rect x="82" y="498" width="12" height="54" rx="6"/>
                  <rect x="116" y="498" width="12" height="54" rx="6"/>
                  <rect x="265" y="498" width="12" height="54" rx="6"/>
                  <rect x="299" y="498" width="12" height="54" rx="6"/>
                  <rect x="333" y="498" width="12" height="54" rx="6"/>
                  <rect x="367" y="498" width="12" height="54" rx="6"/>
                </g>

                <!-- Lush Rolling Meadow Foreground -->
                <path d="M 0 546 Q 196 524 393 546 V 852 H 0 Z" fill="url(#${uid}-lawn)"/>

                <!-- Warm Sunlit Flagstone Circular Terrace Under Character -->
                <ellipse cx="196.5" cy="642" rx="124" ry="38" fill="#2E8B52" opacity="0.24"/>
                <ellipse cx="196.5" cy="638" rx="120" ry="36" fill="#FEFCE8"/>
                <ellipse cx="196.5" cy="638" rx="102" ry="28" fill="#FEF3C7" opacity="0.72"/>
                <ellipse cx="196.5" cy="706" rx="44" ry="12" fill="#FEFCE8" opacity="0.88"/>
                <ellipse cx="196.5" cy="744" rx="32" ry="9" fill="#FEFCE8" opacity="0.74"/>

                <!-- Left & Right Layered Botanical Bushes with Soft Blossoms -->
                <g>
                  <circle cx="14" cy="576" r="46" fill="#329F5E"/>
                  <circle cx="56" cy="596" r="34" fill="#46B873"/>
                  <circle cx="24" cy="620" r="36" fill="#26874E"/>
                  <circle cx="32" cy="568" r="6" fill="#FBCFE8"/><circle cx="32" cy="568" r="2.2" fill="#F59E0B"/>
                  <circle cx="60" cy="592" r="5.5" fill="#F9A8D4"/><circle cx="60" cy="592" r="2" fill="#FEF08A"/>
                  <circle cx="42" cy="614" r="6" fill="#FEF08A"/><circle cx="42" cy="614" r="2.2" fill="#FB923C"/>
                </g>
                <g>
                  <circle cx="380" cy="576" r="48" fill="#329F5E"/>
                  <circle cx="338" cy="596" r="34" fill="#46B873"/>
                  <circle cx="368" cy="620" r="36" fill="#26874E"/>
                  <circle cx="360" cy="568" r="6" fill="#FBCFE8"/><circle cx="360" cy="568" r="2.2" fill="#F59E0B"/>
                  <circle cx="336" cy="594" r="5.5" fill="#DDD6FE"/><circle cx="336" cy="594" r="2" fill="#FFFFFF"/>
                  <circle cx="354" cy="616" r="6" fill="#FEF08A"/><circle cx="354" cy="616" r="2.2" fill="#FB923C"/>
                </g>

                <!-- Graceful Sakura Branches Framing Upper Corners -->
                <g>
                  <path d="M -8 242 Q 46 254 88 286" fill="none" stroke="#8C5A4B" stroke-width="5.5" stroke-linecap="round"/>
                  <circle cx="20" cy="242" r="22" fill="#FBCFE8" opacity="0.92"/>
                  <circle cx="50" cy="256" r="19" fill="#F9A8D4" opacity="0.88"/>
                  <circle cx="78" cy="276" r="15" fill="#FCE7F3" opacity="0.92"/>
                  <circle cx="34" cy="268" r="14" fill="#F472B6" opacity="0.55"/>
                </g>
                <g>
                  <path d="M 401 258 Q 352 268 314 294" fill="none" stroke="#8C5A4B" stroke-width="5" stroke-linecap="round"/>
                  <circle cx="372" cy="258" r="21" fill="#FBCFE8" opacity="0.92"/>
                  <circle cx="344" cy="272" r="18" fill="#F9A8D4" opacity="0.88"/>
                  <circle cx="320" cy="288" r="14" fill="#FCE7F3" opacity="0.92"/>
                </g>

                <!-- Gently Drifting Sakura Petals -->
                <g class="mhs-motes" fill="#F9A8D4" opacity="0.82">
                  <ellipse cx="92" cy="346" rx="5" ry="2.6" transform="rotate(28 92 346)"/>
                  <ellipse cx="304" cy="364" rx="4.5" ry="2.4" transform="rotate(-32 304 364)"/>
                  <ellipse cx="64" cy="442" rx="4.5" ry="2.3" transform="rotate(18 64 442)"/>
                  <ellipse cx="326" cy="456" rx="5" ry="2.5" transform="rotate(-22 326 456)"/>
                </g>
              </svg>
            `;
          }
        },

        /* ---------------- 4. ĐẠI SẢNH NGÂN HÀNG (LUXURY MARBLE ATRIUM) ---------------- */
        {
          id: "bank",
          name: "Đại Sảnh Ngân Hàng",
          shortName: "Ngân hàng",
          desc: "Đại sảnh cẩm thạch đón nắng, cột trụ điêu khắc & thảm nhung hoàng gia",
          renderSVG(uid) {
            return `
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 393 852" preserveAspectRatio="xMidYMax slice" class="mhs-svg">
                <defs>
                  <linearGradient id="${uid}-atrium" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#DCE6F8"/>
                    <stop offset="45%" stop-color="#F2F6FC"/>
                    <stop offset="100%" stop-color="#E4EAF5"/>
                  </linearGradient>
                  <linearGradient id="${uid}-col" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#D4DCEB"/>
                    <stop offset="32%" stop-color="#FFFFFF"/>
                    <stop offset="72%" stop-color="#EEF2FA"/>
                    <stop offset="100%" stop-color="#C6D0E3"/>
                  </linearGradient>
                  <linearGradient id="${uid}-gold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#FDE68A"/>
                    <stop offset="50%" stop-color="#EAB308"/>
                    <stop offset="100%" stop-color="#B45309"/>
                  </linearGradient>
                  <linearGradient id="${uid}-carpet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#9D174D"/>
                    <stop offset="60%" stop-color="#831843"/>
                    <stop offset="100%" stop-color="#500724"/>
                  </linearGradient>
                  <linearGradient id="${uid}-skylight" x1="0.5" y1="0" x2="0.5" y2="1">
                    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/>
                    <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
                  </linearGradient>
                </defs>

                <!-- Bright Pearl-Marble Atrium Backdrop -->
                <rect width="393" height="584" fill="url(#${uid}-atrium)"/>

                <!-- Grand Arched Sunlit Sanctuary Wall -->
                <path d="M 78 308 C 78 190 315 190 315 308 V 582 H 78 Z" fill="#FFFFFF"/>
                <path d="M 92 314 C 92 212 301 212 301 314 V 582 H 92 Z" fill="#F3F6FC"/>
                <!-- Soft Skylight Wash -->
                <polygon points="108,232 285,232 332,582 61,582" fill="url(#${uid}-skylight)"/>

                <!-- Recessed Brushed-Gold Vault Emblem in Far Wall (Ultra-Subtle Luxury) -->
                <g opacity="0.22" transform="translate(196.5, 434)">
                  <circle r="86" fill="none" stroke="#94A3B8" stroke-width="10"/>
                  <circle r="68" fill="none" stroke="#D97706" stroke-width="2.5" stroke-dasharray="10 8"/>
                  <circle r="46" fill="none" stroke="#94A3B8" stroke-width="2"/>
                  <line x1="-60" y1="0" x2="60" y2="0" stroke="#94A3B8" stroke-width="3"/>
                  <line x1="0" y1="-60" x2="0" y2="60" stroke="#94A3B8" stroke-width="3"/>
                </g>

                <!-- Left Sculpted Fluted Marble Column -->
                <g>
                  <rect x="12" y="218" width="56" height="354" fill="url(#${uid}-col)"/>
                  <rect x="4" y="206" width="72" height="14" rx="4" fill="url(#${uid}-gold)"/>
                  <rect x="8" y="220" width="64" height="6" rx="2" fill="#E2E8F0"/>
                  <rect x="4" y="560" width="72" height="18" rx="4" fill="#CBD5E1"/>
                  <rect x="0" y="574" width="80" height="8" rx="3" fill="#B6C3D8"/>
                  <g stroke="#C6D0E3" stroke-width="1.8" opacity="0.65">
                    <line x1="25" y1="228" x2="25" y2="558"/>
                    <line x1="40" y1="228" x2="40" y2="558"/>
                    <line x1="55" y1="228" x2="55" y2="558"/>
                  </g>
                </g>

                <!-- Right Sculpted Fluted Marble Column -->
                <g>
                  <rect x="325" y="218" width="56" height="354" fill="url(#${uid}-col)"/>
                  <rect x="317" y="206" width="72" height="14" rx="4" fill="url(#${uid}-gold)"/>
                  <rect x="321" y="220" width="64" height="6" rx="2" fill="#E2E8F0"/>
                  <rect x="317" y="560" width="72" height="18" rx="4" fill="#CBD5E1"/>
                  <rect x="313" y="574" width="80" height="8" rx="3" fill="#B6C3D8"/>
                  <g stroke="#C6D0E3" stroke-width="1.8" opacity="0.65">
                    <line x1="338" y1="228" x2="338" y2="558"/>
                    <line x1="353" y1="228" x2="353" y2="558"/>
                    <line x1="368" y1="228" x2="368" y2="558"/>
                  </g>
                </g>

                <!-- Reflective Polished Marble Floor -->
                <rect x="0" y="578" width="393" height="274" fill="#F8FAFC"/>
                <g stroke="#DCE4F2" stroke-width="1.3">
                  <line x1="0" y1="618" x2="393" y2="618"/>
                  <line x1="0" y1="670" x2="393" y2="670"/>
                  <line x1="0" y1="734" x2="393" y2="734"/>
                  <line x1="86" y1="578" x2="10" y2="852"/>
                  <line x1="307" y1="578" x2="383" y2="852"/>
                </g>

                <!-- Royal Burgundy & Champagne-Gold Runner Carpet -->
                <polygon points="118,578 275,578 330,852 63,852" fill="url(#${uid}-carpet)"/>
                <polygon points="130,578 263,578 312,852 81,852" fill="none" stroke="#FDE68A" stroke-width="2" opacity="0.72"/>

                <!-- Luminous Gold Standing Medallion Directly Under Character -->
                <ellipse cx="196.5" cy="638" rx="102" ry="30" fill="#FFFFFF" opacity="0.14" stroke="#FDE68A" stroke-width="2"/>
                <ellipse cx="196.5" cy="638" rx="82" ry="22" fill="#FDE68A" opacity="0.1"/>

                <!-- Brushed-Gold Velvet Rope Stanchions -->
                <g>
                  <ellipse cx="76" cy="614" rx="14" ry="4.5" fill="#94A3B8" opacity="0.35"/>
                  <line x1="76" y1="544" x2="76" y2="612" stroke="url(#${uid}-gold)" stroke-width="4.5" stroke-linecap="round"/>
                  <circle cx="76" cy="540" r="6.5" fill="url(#${uid}-gold)"/>
                  <path d="M 4 550 Q 40 578 76 550" fill="none" stroke="#9D174D" stroke-width="5" stroke-linecap="round"/>
                </g>
                <g>
                  <ellipse cx="317" cy="614" rx="14" ry="4.5" fill="#94A3B8" opacity="0.35"/>
                  <line x1="317" y1="544" x2="317" y2="612" stroke="url(#${uid}-gold)" stroke-width="4.5" stroke-linecap="round"/>
                  <circle cx="317" cy="540" r="6.5" fill="url(#${uid}-gold)"/>
                  <path d="M 317 550 Q 353 578 389 550" fill="none" stroke="#9D174D" stroke-width="5" stroke-linecap="round"/>
                </g>
              </svg>
            `;
          }
        },

        /* ---------------- 5. THIÊN ĐƯỜNG MÂY PASTEL (DREAMY CELESTIAL SANCTUARY) ---------------- */
        {
          id: "heaven",
          name: "Thiên Đường Mây Trắng",
          shortName: "Thiên đường",
          desc: "Bầu trời pastel cực quang, sao vàng lấp lánh & bệ mây bồng bềnh",
          renderSVG(uid) {
            return `
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 393 852" preserveAspectRatio="xMidYMax slice" class="mhs-svg">
                <defs>
                  <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0.15" y2="1">
                    <stop offset="0%" stop-color="#8B72E8"/>
                    <stop offset="34%" stop-color="#C8B6FF"/>
                    <stop offset="64%" stop-color="#FBCFE8"/>
                    <stop offset="88%" stop-color="#FDE8D8"/>
                    <stop offset="100%" stop-color="#FFF9EB"/>
                  </linearGradient>
                  <radialGradient id="${uid}-halo" cx="50%" cy="48%" r="48%">
                    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.78"/>
                    <stop offset="55%" stop-color="#FEF3C7" stop-opacity="0.25"/>
                    <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
                  </radialGradient>
                  <linearGradient id="${uid}-aurora" x1="0" y1="0" x2="1" y2="0.5">
                    <stop offset="0%" stop-color="#A78BFA" stop-opacity="0"/>
                    <stop offset="35%" stop-color="#7DD3FC" stop-opacity="0.38"/>
                    <stop offset="68%" stop-color="#F9A8D4" stop-opacity="0.38"/>
                    <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
                  </linearGradient>
                  <linearGradient id="${uid}-cloud" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#FFFFFF"/>
                    <stop offset="68%" stop-color="#FFF5FA"/>
                    <stop offset="100%" stop-color="#E9D8F7"/>
                  </linearGradient>
                </defs>

                <!-- Ethereal Dreamy Pastel Sky -->
                <rect width="393" height="852" fill="url(#${uid}-sky)"/>
                <circle cx="196.5" cy="450" r="215" fill="url(#${uid}-halo)"/>

                <!-- Silky Pastel Aurora Ribbon -->
                <path d="M -20 340 Q 95 256 198 312 Q 304 366 415 274 L 415 352 Q 302 440 194 388 Q 92 338 -20 416 Z" fill="url(#${uid}-aurora)"/>

                <!-- Translucent Dreamy Rainbow Arch -->
                <g fill="none" opacity="0.36" stroke-linecap="round">
                  <path d="M 16 476 A 180 180 0 0 1 377 476" stroke="#F472B6" stroke-width="10"/>
                  <path d="M 26 476 A 170 170 0 0 1 367 476" stroke="#FCD34D" stroke-width="10"/>
                  <path d="M 36 476 A 160 160 0 0 1 357 476" stroke="#6EE7B7" stroke-width="10"/>
                  <path d="M 46 476 A 150 150 0 0 1 347 476" stroke="#93C5FD" stroke-width="10"/>
                </g>

                <!-- Glowing Pearl Crescent Moon & Twinkling Diamond Stars -->
                <g>
                  <circle cx="326" cy="256" r="32" fill="#FEF08A" opacity="0.22"/>
                  <path d="M 322 238 A 19 19 0 1 0 342 264 A 15 15 0 1 1 322 238 Z" fill="#FFFBEB"/>
                </g>
                <g class="mhs-motes" fill="#FFFFFF">
                  <path d="M 64 256 Q 64 267 75 267 Q 64 267 64 278 Q 64 267 53 267 Q 64 267 64 256 Z"/>
                  <path d="M 340 340 Q 340 349 349 349 Q 340 349 340 358 Q 340 349 331 349 Q 340 349 340 340 Z" fill="#FEF08A"/>
                  <path d="M 48 394 Q 48 401 55 401 Q 48 401 48 408 Q 48 401 41 401 Q 48 401 48 394 Z" fill="#FEF08A"/>
                  <circle cx="114" cy="296" r="2.6" opacity="0.88"/>
                  <circle cx="284" cy="292" r="2.4" opacity="0.85"/>
                  <circle cx="352" cy="422" r="2.8" opacity="0.75"/>
                  <circle cx="72" cy="336" r="2" opacity="0.72"/>
                </g>

                <!-- Far Floating Cumulus Clouds Framing Left & Right -->
                <g class="mhs-drift-slow" opacity="0.62" fill="#FFFFFF">
                  <circle cx="28" cy="508" r="46"/><circle cx="74" cy="524" r="38"/>
                  <circle cx="366" cy="504" r="48"/><circle cx="320" cy="524" r="36"/>
                </g>

                <!-- Back Lavender-Rose Sculpted Cloud Rim -->
                <g fill="#F3E4FA" opacity="0.85">
                  <circle cx="48" cy="634" r="74"/>
                  <circle cx="132" cy="626" r="76"/>
                  <circle cx="262" cy="626" r="76"/>
                  <circle cx="346" cy="634" r="74"/>
                </g>

                <!-- Foreground Pearl-White Cloud Sanctuary Stage Beneath Character -->
                <g fill="url(#${uid}-cloud)">
                  <circle cx="28" cy="668" r="76"/>
                  <circle cx="110" cy="656" r="72"/>
                  <circle cx="196.5" cy="642" r="88"/>
                  <circle cx="284" cy="656" r="72"/>
                  <circle cx="366" cy="668" r="76"/>
                  <rect x="0" y="660" width="393" height="192"/>
                </g>
                <!-- Soft Sunlit Rim Glow on Center Cloud Throne -->
                <ellipse cx="196.5" cy="636" rx="106" ry="26" fill="#FFFFFF" opacity="0.85"/>
                <ellipse cx="196.5" cy="638" rx="88" ry="20" fill="#FEF3C7" opacity="0.34"/>
              </svg>
            `;
          }
        },

        /* ---------------- 6. NHÀ THẦN TÀI (REFINED IMPERIAL FORTUNE PAVILION) ---------------- */
        {
          id: "wealth_temple",
          name: "Nhà Thần Tài",
          shortName: "Thần Tài",
          desc: "Điện chiêu lộc đỏ son trầm, cửa nguyệt môn ánh vàng & đèn lồng lụa",
          renderSVG(uid) {
            return `
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 393 852" preserveAspectRatio="xMidYMax slice" class="mhs-svg">
                <defs>
                  <linearGradient id="${uid}-silk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#6B1028"/>
                    <stop offset="46%" stop-color="#9A1738"/>
                    <stop offset="100%" stop-color="#5E0E24"/>
                  </linearGradient>
                  <radialGradient id="${uid}-moonglow" cx="50%" cy="46%" r="48%">
                    <stop offset="0%" stop-color="#FFF3C4" stop-opacity="0.72"/>
                    <stop offset="48%" stop-color="#F59E0B" stop-opacity="0.22"/>
                    <stop offset="100%" stop-color="#5E0E24" stop-opacity="0"/>
                  </radialGradient>
                  <linearGradient id="${uid}-pillar" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#4A0918"/>
                    <stop offset="35%" stop-color="#B91C3C"/>
                    <stop offset="70%" stop-color="#881337"/>
                    <stop offset="100%" stop-color="#3E0713"/>
                  </linearGradient>
                  <radialGradient id="${uid}-lanternglow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FDE047" stop-opacity="0.55"/>
                    <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
                  </radialGradient>
                  <linearGradient id="${uid}-floor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#FBF0D9"/>
                    <stop offset="60%" stop-color="#F2DEB8"/>
                    <stop offset="100%" stop-color="#E3C490"/>
                  </linearGradient>
                  <linearGradient id="${uid}-gold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#FEF08A"/>
                    <stop offset="50%" stop-color="#F59E0B"/>
                    <stop offset="100%" stop-color="#B45309"/>
                  </linearGradient>
                </defs>

                <!-- Rich Imperial Crimson Silk Wall -->
                <rect width="393" height="584" fill="url(#${uid}-silk)"/>
                <!-- Warm Golden Fortune Aura Behind Character -->
                <circle cx="196.5" cy="436" r="206" fill="url(#${uid}-moonglow)"/>

                <!-- Traditional Circular Moon-Gate Window (Cửa Nguyệt Môn) -->
                <circle cx="196.5" cy="430" r="126" fill="#FFF7DF" fill-opacity="0.14" stroke="url(#${uid}-gold)" stroke-width="4" stroke-opacity="0.68"/>
                <circle cx="196.5" cy="430" r="112" fill="none" stroke="#FEF08A" stroke-width="1.3" stroke-dasharray="8 6" stroke-opacity="0.45"/>

                <!-- Left & Right Lacquered Imperial Pillars with Gold Collars -->
                <g>
                  <rect x="4" y="180" width="38" height="404" fill="url(#${uid}-pillar)"/>
                  <rect x="0" y="236" width="46" height="9" rx="4" fill="url(#${uid}-gold)"/>
                  <rect x="0" y="556" width="46" height="16" rx="4" fill="#FDE68A"/>
                </g>
                <g>
                  <rect x="351" y="180" width="38" height="404" fill="url(#${uid}-pillar)"/>
                  <rect x="347" y="236" width="46" height="9" rx="4" fill="url(#${uid}-gold)"/>
                  <rect x="347" y="556" width="46" height="16" rx="4" fill="#FDE68A"/>
                </g>

                <!-- Glowing Silk Palace Lanterns with Soft Warm Halos -->
                <g transform="translate(68, 224)">
                  <circle cx="0" cy="36" r="46" fill="url(#${uid}-lanternglow)"/>
                  <line x1="0" y1="-34" x2="0" y2="12" stroke="#FDE047" stroke-width="2.2"/>
                  <rect x="-11" y="10" width="22" height="6" rx="3" fill="url(#${uid}-gold)"/>
                  <ellipse cx="0" cy="34" rx="22" ry="20" fill="#DC2626" stroke="#FDE047" stroke-width="1.8"/>
                  <ellipse cx="0" cy="34" rx="10" ry="20" fill="none" stroke="#FEF08A" stroke-width="1.2" opacity="0.65"/>
                  <rect x="-9" y="52" width="18" height="5" rx="2.5" fill="url(#${uid}-gold)"/>
                  <line x1="0" y1="57" x2="0" y2="78" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"/>
                </g>
                <g transform="translate(325, 224)">
                  <circle cx="0" cy="36" r="46" fill="url(#${uid}-lanternglow)"/>
                  <line x1="0" y1="-34" x2="0" y2="12" stroke="#FDE047" stroke-width="2.2"/>
                  <rect x="-11" y="10" width="22" height="6" rx="3" fill="url(#${uid}-gold)"/>
                  <ellipse cx="0" cy="34" rx="22" ry="20" fill="#DC2626" stroke="#FDE047" stroke-width="1.8"/>
                  <ellipse cx="0" cy="34" rx="10" ry="20" fill="none" stroke="#FEF08A" stroke-width="1.2" opacity="0.65"/>
                  <rect x="-9" y="52" width="18" height="5" rx="2.5" fill="url(#${uid}-gold)"/>
                  <line x1="0" y1="57" x2="0" y2="78" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"/>
                </g>

                <!-- Delicate Blooming Golden Apricot (Hoa Mai) & Peach Blossom Branches -->
                <g opacity="0.92">
                  <path d="M 38 358 Q 68 354 88 374" fill="none" stroke="#5C1D24" stroke-width="3.5" stroke-linecap="round"/>
                  <circle cx="58" cy="356" r="6" fill="#FDE047"/><circle cx="76" cy="364" r="5" fill="#FBBF24"/>
                  <circle cx="88" cy="376" r="4.5" fill="#FEF08A"/>

                  <path d="M 355 362 Q 324 358 304 378" fill="none" stroke="#5C1D24" stroke-width="3.5" stroke-linecap="round"/>
                  <circle cx="334" cy="360" r="6" fill="#F9A8D4"/><circle cx="316" cy="368" r="5" fill="#FBCFE8"/>
                  <circle cx="304" cy="380" r="4.5" fill="#FDE047"/>
                </g>

                <!-- Floating Golden Sparkle Dust -->
                <g class="mhs-motes" fill="#FEF08A" opacity="0.78">
                  <circle cx="84" cy="444" r="2.2"/>
                  <circle cx="312" cy="436" r="2.4"/>
                  <circle cx="118" cy="322" r="1.8"/>
                  <circle cx="278" cy="326" r="2"/>
                </g>

                <!-- Warm Ivory Stone Pavilion Floor -->
                <rect x="0" y="578" width="393" height="274" fill="url(#${uid}-floor)"/>
                <rect x="0" y="572" width="393" height="10" fill="url(#${uid}-gold)"/>
                <g stroke="#D9B783" stroke-width="1.2" opacity="0.45">
                  <line x1="0" y1="628" x2="393" y2="628"/>
                  <line x1="0" y1="692" x2="393" y2="692"/>
                  <line x1="94" y1="582" x2="26" y2="852"/>
                  <line x1="299" y1="582" x2="367" y2="852"/>
                </g>

                <!-- Auspicious Crimson & Gold Brocade Medallion Rug Under Character -->
                <ellipse cx="196.5" cy="642" rx="126" ry="38" fill="#881337" opacity="0.22"/>
                <ellipse cx="196.5" cy="638" rx="122" ry="36" fill="#B91C3C" stroke="url(#${uid}-gold)" stroke-width="3.5"/>
                <ellipse cx="196.5" cy="638" rx="98" ry="26" fill="#991B2E" stroke="#FEF08A" stroke-width="1.4" stroke-dasharray="7 5"/>

                <!-- Sculpted Golden Sycee Ingots (Thỏi Vàng Phú Quý) Framing Sides -->
                <g transform="translate(20, 578)">
                  <ellipse cx="26" cy="38" rx="22" ry="5.5" fill="#92400E" opacity="0.22"/>
                  <path d="M 4 22 Q 26 40 48 22 L 41 36 Q 26 44 11 36 Z" fill="url(#${uid}-gold)"/>
                  <ellipse cx="26" cy="21" rx="13" ry="7.5" fill="#FEF08A"/>
                </g>
                <g transform="translate(321, 578)">
                  <ellipse cx="26" cy="38" rx="22" ry="5.5" fill="#92400E" opacity="0.22"/>
                  <path d="M 4 22 Q 26 40 48 22 L 41 36 Q 26 44 11 36 Z" fill="url(#${uid}-gold)"/>
                  <ellipse cx="26" cy="21" rx="13" ry="7.5" fill="#FEF08A"/>
                </g>
              </svg>
            `;
          }
        }
      ];

      /* ======================================================================
       * 2. SELF-CONTAINED SCOPED CSS (BACKDROP + SUBTLE AMBIENT LIFE + PICKER)
       * ====================================================================== */
      const MODULE_CSS = `
        /* --- Home Screen Background Layer (Strictly Behind Foreground!) --- */
        .mhs-backdrop {
          position: absolute;
          inset: 0;
          z-index: 5;
          pointer-events: none;
          overflow: hidden;
          opacity: 1;
          transition: opacity 550ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .mhs-backdrop.is-off {
          opacity: 0;
        }
        .mhs-layer {
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 850ms cubic-bezier(0.22, 1, 0.36, 1), filter 500ms ease;
        }
        .mhs-layer.is-active {
          opacity: 1;
        }
        .mhs-svg {
          width: 100%;
          height: 100%;
          display: block;
        }
        /* Soft center halo so existing mascot & speech bubble always remain crisp */
        .mhs-readability-scrim {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 72% 42% at 50% 50%, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0) 76%),
            linear-gradient(180deg, rgba(15, 23, 42, 0.05) 0%, rgba(255, 255, 255, 0) 20%);
          pointer-events: none;
        }
        .mhs-backdrop[data-mood="angry"] .mhs-layer.is-active {
          filter: saturate(1.1) contrast(1.03);
        }
        .mhs-backdrop[data-mood="crying"] .mhs-layer.is-active {
          filter: saturate(0.76) brightness(0.92);
        }

        /* Ultra-subtle ambient GPU motion inside backgrounds (never competes with mascot!) */
        @keyframes mhsDriftSlow {
          0%, 100% { transform: translateX(0px); }
          50%      { transform: translateX(10px); }
        }
        @keyframes mhsMoteFloat {
          0%, 100% { transform: translateY(0px); opacity: 0.72; }
          50%      { transform: translateY(-9px); opacity: 0.35; }
        }
        .mhs-drift-slow {
          animation: mhsDriftSlow 11s ease-in-out infinite;
          will-change: transform;
        }
        .mhs-motes {
          animation: mhsMoteFloat 5.2s ease-in-out infinite;
          will-change: transform, opacity;
        }

        /* --- Profile ("Tôi") Scene Customizer Card --- */
        .mhs-card {
          background: #FFFFFF;
          border-radius: 22px;
          padding: 14px;
          border: 1px solid rgba(15, 23, 42, 0.07);
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
          font-family: "Be Vietnam Pro", -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
          color: #0F172A;
        }
        .mhs-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 10px;
        }
        .mhs-title {
          font-size: 13.5px;
          font-weight: 900;
          color: #0F172A;
          line-height: 1.25;
        }
        .mhs-sub {
          font-size: 11px;
          font-weight: 500;
          color: #64748B;
          margin-top: 2px;
          line-height: 1.35;
        }
        .mhs-status-pill {
          flex-shrink: 0;
          padding: 4px 9px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 800;
          background: #FDF2F8;
          color: #A50064;
          border: 1px solid rgba(216, 45, 139, 0.22);
          white-space: nowrap;
        }
        .mhs-status-pill.off {
          background: #F1F5F9;
          color: #64748B;
          border-color: #E2E8F0;
        }
        .mhs-status-pill.rot {
          background: #EEF2FF;
          color: #4F46E5;
          border-color: rgba(79, 70, 229, 0.24);
        }

        .mhs-modes {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 5px;
          padding: 4px;
          border-radius: 14px;
          background: #F1F5F9;
          margin-bottom: 11px;
        }
        .mhs-mode-btn {
          border: 0;
          background: transparent;
          border-radius: 10px;
          padding: 7px 4px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          color: #64748B;
          cursor: pointer;
          transition: all 0.18s ease;
          white-space: nowrap;
        }
        .mhs-mode-btn.on {
          background: #FFFFFF;
          color: #A50064;
          font-weight: 800;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
        }

        .mhs-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          transition: opacity 0.2s ease;
        }
        .mhs-grid.is-dimmed { opacity: 0.45; }
        .mhs-tile {
          position: relative;
          border: 2px solid #E2E8F0;
          border-radius: 14px;
          overflow: hidden;
          background: #F8FAFC;
          padding: 0;
          cursor: pointer;
          text-align: left;
          display: flex;
          flex-direction: column;
          transition: transform 0.14s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .mhs-tile:active { transform: scale(0.95); }
        .mhs-tile.selected {
          border-color: #D82D8B;
          box-shadow: 0 0 0 2.5px rgba(216, 45, 139, 0.22);
        }
        .mhs-thumb {
          width: 100%;
          height: 70px;
          overflow: hidden;
          position: relative;
          background: #F8FAFC;
        }
        .mhs-thumb svg {
          width: 100%;
          height: 100%;
          display: block;
        }
        .mhs-check {
          position: absolute;
          top: 5px;
          right: 5px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #D82D8B;
          color: #FFFFFF;
          display: none;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(165, 0, 100, 0.45);
        }
        .mhs-tile.selected .mhs-check { display: flex; }
        .mhs-tile-lbl {
          padding: 5px 4px;
          font-size: 10.5px;
          font-weight: 800;
          color: #1E293B;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          background: #FFFFFF;
        }

        .mhs-rot-row {
          margin-top: 10px;
          padding: 9px 10px;
          border-radius: 13px;
          background: #F5F3FF;
          border: 1px solid rgba(124, 58, 237, 0.16);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .mhs-rot-chips { display: flex; gap: 4px; }
        .mhs-rchip {
          border: 1px solid #DDD6FE;
          background: #FFFFFF;
          color: #5B21B6;
          border-radius: 8px;
          padding: 4px 8px;
          font-family: inherit;
          font-size: 10.5px;
          font-weight: 800;
          cursor: pointer;
        }
        .mhs-rchip.on {
          background: #6D28D9;
          border-color: #6D28D9;
          color: #FFFFFF;
        }

        .mhs-off-note {
          margin-top: 10px;
          padding: 9px 11px;
          border-radius: 13px;
          background: #FDF2F8;
          border: 1px solid rgba(216, 45, 139, 0.18);
          font-size: 11px;
          font-weight: 600;
          color: #9D174D;
          line-height: 1.4;
        }
      `;

      function ensureCSS() {
        if (document.getElementById("momon-home-scenes-css")) return;
        const st = document.createElement("style");
        st.id = "momon-home-scenes-css";
        st.textContent = MODULE_CSS;
        document.head.appendChild(st);
      }

      /* ======================================================================
       * 3. CONFIG PERSISTENCE & CROSS-IFRAME SYNC
       * ====================================================================== */
      function getConfig() {
        try {
          const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
          if (raw && typeof raw === "object") {
            const validMode = ["single", "rotate", "off"].includes(raw.mode) ? raw.mode : DEFAULT_CFG.mode;
            const validScene = SCENES.some((s) => s.id === raw.sceneId) ? raw.sceneId : DEFAULT_CFG.sceneId;
            const rotateSec = Math.max(5, Math.min(60, Number(raw.rotateSec) || DEFAULT_CFG.rotateSec));
            return { mode: validMode, sceneId: validScene, rotateSec };
          }
        } catch (_) {}
        return Object.assign({}, DEFAULT_CFG);
      }

      const listeners = new Set();
      function notifyLocal(cfg) {
        listeners.forEach((fn) => { try { fn(cfg); } catch (_) {} });
      }

      function setConfig(partial) {
        const next = Object.assign(getConfig(), partial || {});
        if (!["single", "rotate", "off"].includes(next.mode)) next.mode = "single";
        if (!SCENES.some((s) => s.id === next.sceneId)) next.sceneId = "home";
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (_) {}
        notifyLocal(next);

        const msg = { type: "MOMON_HOME_SCENE_UPDATED", config: next };
        try { window.parent.postMessage(msg, "*"); } catch (_) {}
        try { if (window.top && window.top !== window.parent) window.top.postMessage(msg, "*"); } catch (_) {}
        return next;
      }

      /* ======================================================================
       * 4. BACKDROP CONTROLLER FOR HOME SCREEN (ZERO FOREGROUND INTERFERENCE)
       * ====================================================================== */
      function mountBackground(hostEl) {
        ensureCSS();
        const host = hostEl || document.getElementById("home-shell") || document.body;
        if (!host) return null;

        let wrap = host.querySelector("#momon-scene-backdrop");
        if (!wrap) {
          wrap = document.createElement("div");
          wrap.id = "momon-scene-backdrop";
          wrap.className = "mhs-backdrop";
          wrap.setAttribute("aria-hidden", "true");
          wrap.innerHTML = `
            <div class="mhs-layer mhs-layer-a is-active"></div>
            <div class="mhs-layer mhs-layer-b"></div>
            <div class="mhs-readability-scrim"></div>
          `;
          const firstStage = host.querySelector(".top-ribbon, .home-stage, main");
          if (firstStage) host.insertBefore(wrap, firstStage);
          else host.prepend(wrap);
        }

        const layerA = wrap.querySelector(".mhs-layer-a");
        const layerB = wrap.querySelector(".mhs-layer-b");
        let useB = false;
        let currentRenderedId = null;
        let rotateTimer = null;
        let rotateIdx = 0;

        function showSceneById(sceneId, force = false) {
          const scene = SCENES.find((s) => s.id === sceneId) || SCENES[0];
          if (!force && currentRenderedId === scene.id) return;
          currentRenderedId = scene.id;

          useB = !useB;
          const incoming = useB ? layerB : layerA;
          const outgoing = useB ? layerA : layerB;
          const uid = "mhs-" + scene.id + "-" + (useB ? "b" : "a");

          incoming.innerHTML = scene.renderSVG(uid);
          requestAnimationFrame(() => {
            incoming.classList.add("is-active");
            outgoing.classList.remove("is-active");
          });
        }

        function applyConfig(cfg) {
          clearInterval(rotateTimer);
          rotateTimer = null;

          if (cfg.mode === "off") {
            wrap.classList.add("is-off");
            return;
          }

          wrap.classList.remove("is-off");

          if (cfg.mode === "single") {
            showSceneById(cfg.sceneId, !currentRenderedId);
          } else if (cfg.mode === "rotate") {
            const idx = SCENES.findIndex((s) => s.id === cfg.sceneId);
            rotateIdx = idx >= 0 ? idx : 0;
            showSceneById(SCENES[rotateIdx].id, !currentRenderedId);

            rotateTimer = setInterval(() => {
              rotateIdx = (rotateIdx + 1) % SCENES.length;
              showSceneById(SCENES[rotateIdx].id, true);
            }, (cfg.rotateSec || 15) * 1000);
          }
        }

        applyConfig(getConfig());

        listeners.add(applyConfig);
        window.addEventListener("storage", (e) => {
          if (e.key === STORAGE_KEY) applyConfig(getConfig());
        });
        window.addEventListener("message", (e) => {
          const d = e && e.data;
          if (!d || typeof d !== "object") return;
          if (d.type === "MOMON_HOME_SCENE_UPDATED") {
            if (d.config) {
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d.config)); } catch (_) {}
            }
            applyConfig(getConfig());
          }
          if (d.type === "VM_SET_MOOD" && d.mood) wrap.setAttribute("data-mood", d.mood);
          if (d.type === "VM_SYNC_STATE" && d.state && d.state.mood) wrap.setAttribute("data-mood", d.state.mood);
        });

        return {
          refresh: () => applyConfig(getConfig()),
          setMood: (m) => wrap.setAttribute("data-mood", m || "happy")
        };
      }

      /* ======================================================================
       * 5. PROFILE ("TÔI") CUSTOMIZATION PICKER CARD
       * ====================================================================== */
      function mountPicker(containerEl) {
        ensureCSS();
        if (!containerEl) return null;

        const card = document.createElement("section");
        card.id = "momon-home-scenes-picker";
        card.className = "mhs-card";
        containerEl.innerHTML = "";
        containerEl.appendChild(card);

        function render() {
          const cfg = getConfig();
          const activeScene = SCENES.find((s) => s.id === cfg.sceneId) || SCENES[0];
          const pillClass = cfg.mode === "off" ? "off" : cfg.mode === "rotate" ? "rot" : "";
          const pillText =
            cfg.mode === "off" ? "Nền hồng gốc"
            : cfg.mode === "rotate" ? `Xoay vòng ${cfg.rotateSec}s`
            : activeScene.shortName;

          card.innerHTML = `
            <div class="mhs-head">
              <div>
                <div class="mhs-title">Không gian nền Trang chủ</div>
                <div class="mhs-sub">Chọn bối cảnh sau lưng nhân vật, tự xoay vòng hoặc tắt về nền hồng.</div>
              </div>
              <span class="mhs-status-pill ${pillClass}">${pillText}</span>
            </div>

            <div class="mhs-modes" role="tablist">
              <button type="button" class="mhs-mode-btn ${cfg.mode === "single" ? "on" : ""}" data-mhs-mode="single">Chọn 1 cảnh</button>
              <button type="button" class="mhs-mode-btn ${cfg.mode === "rotate" ? "on" : ""}" data-mhs-mode="rotate">Xoay vòng</button>
              <button type="button" class="mhs-mode-btn ${cfg.mode === "off" ? "on" : ""}" data-mhs-mode="off">Tắt (Hồng)</button>
            </div>

            <div class="mhs-grid ${cfg.mode === "off" ? "is-dimmed" : ""}">
              ${SCENES.map((sc) => {
                const isSel = cfg.mode !== "off" && cfg.sceneId === sc.id;
                return `
                  <button type="button" class="mhs-tile ${isSel ? "selected" : ""}" data-mhs-scene="${sc.id}" title="${sc.desc}">
                    <div class="mhs-thumb">
                      ${sc.renderSVG("mhs-th-" + sc.id)}
                      <span class="mhs-check">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>
                      </span>
                    </div>
                    <div class="mhs-tile-lbl">${sc.shortName}</div>
                  </button>
                `;
              }).join("")}
            </div>

            ${cfg.mode === "rotate" ? `
              <div class="mhs-rot-row">
                <span style="font-size:11px;font-weight:800;color:#4C1D95">Tự đổi cảnh sau:</span>
                <div class="mhs-rot-chips">
                  ${[8, 15, 30].map((sec) => `
                    <button type="button" class="mhs-rchip ${cfg.rotateSec === sec ? "on" : ""}" data-mhs-sec="${sec}">${sec}s</button>
                  `).join("")}
                </div>
              </div>
            ` : ""}

            ${cfg.mode === "off" ? `
              <div class="mhs-off-note">
                Đang dùng <b>nền màu hồng tối giản mặc định</b> theo cảm xúc nhân vật. Chạm vào bất kỳ cảnh nào ở trên để bật lại ngay.
              </div>
            ` : ""}
          `;
        }

        card.addEventListener("click", (e) => {
          const modeBtn = e.target.closest("[data-mhs-mode]");
          if (modeBtn) { setConfig({ mode: modeBtn.dataset.mhsMode }); render(); return; }
          const sceneBtn = e.target.closest("[data-mhs-scene]");
          if (sceneBtn) {
            const cur = getConfig();
            setConfig({ mode: cur.mode === "off" ? "single" : cur.mode, sceneId: sceneBtn.dataset.mhsScene });
            render();
            return;
          }
          const secBtn = e.target.closest("[data-mhs-sec]");
          if (secBtn) { setConfig({ mode: "rotate", rotateSec: Number(secBtn.dataset.mhsSec) || 15 }); render(); }
        });

        listeners.add(render);
        render();
        return { refresh: render };
      }

      /* ======================================================================
       * 6. AUTO-BOOTSTRAP & PUBLIC API
       * ====================================================================== */
      window.MomonHomeScenes = {
        scenes: SCENES,
        getConfig,
        setConfig,
        mountBackground,
        mountPicker
      };

      function autoInit() {
        const homeShell = document.getElementById("home-shell");
        if (homeShell) mountBackground(homeShell);

        const profileScroll = document.getElementById("profile-scroll");
        if (profileScroll && !document.getElementById("momon-home-scenes-picker")) {
          const slot = document.createElement("div");
          slot.id = "mhs-profile-slot";
          const linkedSec = document.getElementById("linked-apps-section");
          if (linkedSec && linkedSec.parentNode === profileScroll) {
            profileScroll.insertBefore(slot, linkedSec);
          } else {
            profileScroll.appendChild(slot);
          }
          mountPicker(slot);
        }
      }

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", autoInit);
      } else {
        autoInit();
      }
    })();
