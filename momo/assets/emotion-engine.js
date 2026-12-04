/* Momon Emotion & Behavioral Reaction Core
   Implements: Behavioral Momentum, Short-Term Memory & Cooldown,
   10-Character Persona Policy Matrix, Socratic Friction, AI Prompt Builder & Offline Engine. */
(function (global) {
  "use strict";

  const STORAGE_KEY = "momon_emotion_state";
  const MOOD_ORDER = { happy: 0, warning: 1, angry: 2, crying: 3 };
  const TEN_MIN_MS = 10 * 60 * 1000;
  const FIFTEEN_MIN_MS = 15 * 60 * 1000;
  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  let _cachedRaw = null;
  let _cachedState = null;

  const EXCUSE_KEYWORDS = [
    "đổ xăng",
    "mua thuốc",
    "ăn uống",
    "học phí",
    "gấp",
    "mượn",
    "công việc",
    "shipper",
    "quà"
  ];

  const SCAM_KEYWORDS = [
    "công an",
    "vneid",
    "nộp phạt",
    "shipper",
    "chuyển gấp",
    "khóa tài khoản",
    "việc nhẹ lương cao",
    "otp"
  ];

  const CHAR_ALIAS = {
    ban_gai: "girlfriend",
    girlfriend: "girlfriend",
    vo: "wife",
    wife: "wife",
    me: "mom",
    mom: "mom",
    ba: "dad",
    dad: "dad",
    chong: "husband",
    husband: "husband",
    ban_trai: "boyfriend",
    boyfriend: "boyfriend",
    thu_ky: "secretary",
    secretary: "secretary",
    co_van: "ai_advisor",
    ai_advisor: "ai_advisor",
    con_vit: "duck",
    duck: "duck",
    meo_than_tai: "lucky_cat",
    lucky_cat: "lucky_cat"
  };

  const CANONICAL_POLICIES = {
    mom: {
      id: "mom",
      label: "Mẹ",
      strictness: 4,
      lenientCategories: ["food", "grocery", "study", "health", "Ăn uống", "Chợ - Siêu thị", "Học tập", "Sức khỏe"],
      strictCategories: ["fun", "shopping", "late_night", "stranger_transfer", "Giải trí", "Mua sắm đêm", "Chuyển người lạ"],
      rebuttalStyle: "Âm điệu ấm áp nhưng dứt khoát kiểu mẹ: lo cho sức khỏe, nhắc tích cóp phòng thân, không chiều chi tiêu bốc đồng."
    },
    dad: {
      id: "dad",
      label: "Ba",
      strictness: 4,
      lenientCategories: ["food", "grocery", "study", "health", "Ăn uống", "Chợ - Siêu thị", "Học tập", "Sức khỏe"],
      strictCategories: ["fun", "shopping", "late_night", "stranger_transfer", "Giải trí", "Mua sắm đêm", "Chuyển người lạ"],
      rebuttalStyle: "Điềm tĩnh, ít lời nhưng sắc bén kiểu ba: hỏi thẳng giá trị sử dụng và kỷ luật tài chính."
    },
    girlfriend: {
      id: "girlfriend",
      label: "Bạn Gái",
      strictness: 4,
      lenientCategories: ["food", "health", "gift"],
      strictCategories: ["unclear_transfer", "small_frequent", "fun", "shopping"],
      rebuttalStyle: "Nhạy cảm với các khoản chuyển không rõ ràng và chi lặt vặt liên tục; dễ mềm lòng nếu điểm tin cậy >= 75 hoặc giải thích chân thành."
    },
    wife: {
      id: "wife",
      label: "Vợ",
      strictness: 4,
      lenientCategories: ["food", "grocery", "health", "family"],
      strictCategories: ["unclear_transfer", "small_frequent", "fun", "shopping"],
      rebuttalStyle: "Quản gia chặt chẽ, soi kỹ từng khoản nhỏ và chuyển khoản lạ; dịu giọng ngay khi điểm tin cậy >= 75 hoặc lý do chính đáng cho gia đình."
    },
    husband: {
      id: "husband",
      label: "Chồng",
      strictness: 3,
      lenientCategories: ["food", "grocery", "health", "move"],
      strictCategories: ["impulse", "vault_break"],
      rebuttalStyle: "Thực tế, bình tĩnh hỏi mức độ cần thiết và ưu tiên bảo vệ quỹ dự phòng của hai người."
    },
    boyfriend: {
      id: "boyfriend",
      label: "Bạn Trai",
      strictness: 3,
      lenientCategories: ["food", "move", "health"],
      strictCategories: ["impulse", "vault_break"],
      rebuttalStyle: "Quan tâm, thực tế, nhắc nhẹ giữ cân bằng chi tiêu để không chạm vào quỹ dự phòng."
    },
    secretary: {
      id: "secretary",
      label: "Thư Ký",
      strictness: 5,
      lenientCategories: ["work", "study", "health"],
      strictCategories: ["fun", "shopping", "impulse", "late_night", "unclear_transfer"],
      rebuttalStyle: "Chuyên nghiệp, thẳng thắn, dùng tỷ lệ % thâm hụt ngân sách và quy chuẩn kiểm soát rủi ro."
    },
    ai_advisor: {
      id: "ai_advisor",
      label: "Cố Vấn AI",
      strictness: 5,
      lenientCategories: ["study", "health"],
      strictCategories: ["fun", "shopping", "impulse", "late_night", "unclear_transfer"],
      rebuttalStyle: "Phân tích lạnh lùng bằng số liệu (% ngân sách, % thâm hụt tháng, 3 tín hiệu lừa đảo kỹ thuật), không cảm tính."
    },
    duck: {
      id: "duck",
      label: "Con Vịt",
      strictness: 3,
      lenientCategories: ["food", "grocery"],
      strictCategories: ["shopping", "fun", "vault_break"],
      rebuttalStyle: "Hài hước kiểu 'quạc quạc', hay dỗi và giả vờ đói/xỉu/bỏ đi nếu bạn tiêu hoang hoặc phá két."
    },
    lucky_cat: {
      id: "lucky_cat",
      label: "Mèo Thần Tài",
      strictness: 3,
      lenientCategories: ["food", "health", "study"],
      strictCategories: ["shopping", "fun", "vault_break"],
      rebuttalStyle: "Hài hước kiểu 'meo meo', giữ lộc từng đồng, dọa cúp đuôi bỏ đi nếu bạn phá két hoặc mua sắm bốc đồng."
    }
  };

  const PERSONA_POLICIES = Object.assign({}, CANONICAL_POLICIES, {
    me: CANONICAL_POLICIES.mom,
    ba: CANONICAL_POLICIES.dad,
    ban_gai: CANONICAL_POLICIES.girlfriend,
    vo: CANONICAL_POLICIES.wife,
    chong: CANONICAL_POLICIES.husband,
    ban_trai: CANONICAL_POLICIES.boyfriend,
    thu_ky: CANONICAL_POLICIES.secretary,
    co_van: CANONICAL_POLICIES.ai_advisor,
    con_vit: CANONICAL_POLICIES.duck,
    meo_than_tai: CANONICAL_POLICIES.lucky_cat
  });

  function normalizeCharId(charId) {
    const raw = String(charId || "girlfriend").toLowerCase().trim();
    return CHAR_ALIAS[raw] || "girlfriend";
  }

  function getPolicy(charId) {
    return CANONICAL_POLICIES[normalizeCharId(charId)] || CANONICAL_POLICIES.girlfriend;
  }

  function defaultState() {
    return {
      trustScore: 70,
      disciplineStreak: 1,
      currentMood: "happy",
      cooldownUntil: 0,
      cooldownReason: null,
      cooldownTurns: 0,
      recentEvents: [],
      recentExcuses: [],
      pendingFriction: null
    };
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function loadState() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (raw === _cachedRaw && _cachedState) return _cachedState;
      _cachedRaw = raw;
      if (!raw) {
        _cachedState = defaultState();
        return _cachedState;
      }
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        trustScore: typeof parsed.trustScore === "number" ? clamp(parsed.trustScore, 0, 100) : base.trustScore,
        disciplineStreak: typeof parsed.disciplineStreak === "number" ? Math.max(0, parsed.disciplineStreak) : base.disciplineStreak,
        currentMood: MOOD_ORDER[parsed.currentMood] != null ? parsed.currentMood : base.currentMood,
        cooldownUntil: Number(parsed.cooldownUntil) || 0,
        cooldownReason: parsed.cooldownReason || null,
        cooldownTurns: Number(parsed.cooldownTurns) || 0,
        recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents.slice(-15) : [],
        recentExcuses: Array.isArray(parsed.recentExcuses) ? parsed.recentExcuses.slice(-20) : [],
        pendingFriction: parsed.pendingFriction || null
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(st) {
    _cachedState = st;
    try {
      if (global.localStorage) {
        const json = JSON.stringify(st);
        _cachedRaw = json;
        global.localStorage.setItem(STORAGE_KEY, json);
      }
    } catch (e) {}
    return st;
  }

  function pushEvent(st, evt) {
    st.recentEvents = (st.recentEvents || []).concat([evt]).slice(-15);
  }

  function maxMood(a, b) {
    const ma = MOOD_ORDER[a] != null ? a : "happy";
    const mb = MOOD_ORDER[b] != null ? b : "happy";
    return MOOD_ORDER[ma] >= MOOD_ORDER[mb] ? ma : mb;
  }

  function coolMoodStep(m) {
    if (m === "crying") return "angry";
    if (m === "angry") return "warning";
    if (m === "warning") return "happy";
    return "happy";
  }

  function fmtVND(n) {
    const num = Math.round(Number(n) || 0);
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
  }

  function parseAmountFromText(text) {
    const s = String(text || "").toLowerCase();
    const mTrieu = s.match(/(\d+(?:[.,]\d+)?)\s*(?:tr|triệu)/i);
    if (mTrieu) return Math.round(parseFloat(mTrieu[1].replace(",", ".")) * 1000000);
    const mK = s.match(/(\d+(?:[.,]\d+)?)\s*(?:k|nghìn|ngàn)/i);
    if (mK) return Math.round(parseFloat(mK[1].replace(",", ".")) * 1000);
    const mNum = s.match(/(\d[\d.,]{3,})\s*(?:đ|vnd)?/i);
    if (mNum) return parseInt(mNum[1].replace(/[.,]/g, ""), 10) || 0;
    return 0;
  }

  function detectScamKeywords(text) {
    const lower = String(text || "").toLowerCase();
    const matched = SCAM_KEYWORDS.filter((kw) => lower.includes(kw));
    return { isScam: matched.length > 0, matched };
  }

  function trackExcuse(text, stRef) {
    const st = stRef || loadState();
    const lower = String(text || "").toLowerCase();
    const now = Date.now();
    const matched = EXCUSE_KEYWORDS.filter((kw) => lower.includes(kw));
    const recent = (st.recentExcuses || []).filter((e) => now - (Number(e.ts) || 0) <= SIX_HOURS_MS);
    let repeatedKw = null;
    let repeatCount = 0;
    for (let i = 0; i < matched.length; i++) {
      const kw = matched[i];
      const prev = recent.filter((e) => e.keyword === kw);
      if (prev.length > 0 && !repeatedKw) {
        repeatedKw = kw;
        repeatCount = prev.length + 1;
      }
      recent.push({ keyword: kw, text: String(text || "").slice(0, 120), ts: now });
    }
    st.recentExcuses = recent.slice(-20);
    if (!stRef) saveState(st);
    return {
      matched,
      isRepeatedExcuse: Boolean(repeatedKw),
      keyword: repeatedKw,
      count: repeatCount
    };
  }

  // Tầng 2: nhu cầu thiết yếu tới 200.000đ (hoặc phần hạn mức ngày còn lại).
  function capTier2(spent, dailyCap) {
    const left = Math.max(0, dailyCap - spent);
    return Math.max(200000, left);
  }

  function isCategoryLenient(policy, category) {
    if (!category) return false;
    const c = String(category).toLowerCase();
    return policy.lenientCategories.some((x) => x.toLowerCase() === c);
  }

  function isCategoryStrict(policy, category) {
    if (!category) return false;
    const c = String(category).toLowerCase();
    return policy.strictCategories.some((x) => x.toLowerCase() === c);
  }

  function getEffectiveMood(ledgerMood) {
    const st = loadState();
    const now = Date.now();
    if (st.cooldownUntil && now < st.cooldownUntil && st.cooldownReason) {
      const eff = st.currentMood === "happy" ? "warning" : st.currentMood;
      return maxMood(eff, ledgerMood || "happy");
    }
    if (st.cooldownUntil && now >= st.cooldownUntil && st.cooldownReason) {
      st.cooldownUntil = 0;
      st.cooldownReason = null;
      st.cooldownTurns = 0;
      st.currentMood = ledgerMood || "happy";
      saveState(st);
    }
    return ledgerMood || st.currentMood || "happy";
  }

  function recordVaultBreak(opts) {
    const info = opts || {};
    const isFull = Boolean(info.isFull);
    const amount = Number(info.amount) || 0;
    const st = loadState();
    st.trustScore = clamp(st.trustScore - (isFull ? 25 : 15), 0, 100);
    st.disciplineStreak = 0;
    st.currentMood = isFull ? "crying" : "angry";
    st.cooldownUntil = Date.now() + TEN_MIN_MS;
    st.cooldownReason = "vault_break";
    st.cooldownTurns = 3;
    st.pendingFriction = null;
    pushEvent(st, {
      type: "vault_break",
      amount,
      category: "vault",
      ts: Date.now(),
      note: isFull ? "Phá toàn bộ két" : "Rút khẩn cấp một phần"
    });
    saveState(st);
    return st;
  }

  function evaluateTransaction(tx) {
    const info = tx || {};
    const st = loadState();
    const now = Number(info.ts) || Date.now();
    const amount = Number(info.amount) || 0;
    const dailyCap = Number(info.dailyCap) || 200000;
    const category = info.category || "other";
    const payee = info.payee || "Giao dịch";
    const charId = info.charId || "girlfriend";
    const policy = getPolicy(charId);

    const recent15m = (st.recentEvents || []).filter(
      (e) => (e.type === "spend" || e.type === "transfer" || e.type === "qr") && (now - e.ts) <= FIFTEEN_MIN_MS
    );
    const sum15m = recent15m.reduce((acc, e) => acc + (Number(e.amount) || 0), 0) + amount;
    const isImpulseBurst = amount > 0 && (recent15m.length >= 1 || (dailyCap > 0 && sum15m > dailyCap * 0.6));

    const hour = new Date(now).getHours();
    const isLateNight = (Boolean(info.simulateLateNight) || hour >= 23 || hour < 4) && amount > 50000;

    const scamScan = detectScamKeywords(payee + " " + (info.note || ""));
    const isScam = Boolean(info.scam) || scamScan.isScam;

    pushEvent(st, {
      type: info.type || "spend",
      amount,
      category,
      ts: now,
      note: payee
    });

    let speech = "";
    let highTrustBonus = false;

    if (isScam) {
      st.currentMood = "angry";
      st.cooldownUntil = now + 5 * 60 * 1000;
      st.cooldownReason = "scam_risk";
      st.pendingFriction = { type: "scam", amount, payee, category, step: 1, askedAt: now };
      speech = buildScamQuestion(policy, amount, payee);
      if (global.VaultMateFX && typeof global.VaultMateFX.alertShake === "function") {
        try { global.VaultMateFX.alertShake(); } catch (e) {}
      }
    } else if (isImpulseBurst) {
      st.currentMood = maxMood(st.currentMood, "warning");
      st.cooldownUntil = Math.max(st.cooldownUntil || 0, now + 5 * 60 * 1000);
      if (!st.cooldownReason) st.cooldownReason = "impulse_burst";
      speech = buildImpulseSpeech(policy, amount, payee, recent15m.length + 1);
    } else if (isLateNight) {
      st.currentMood = maxMood(st.currentMood, "warning");
      speech = buildLateNightSpeech(policy, amount, payee);
    } else if (amount > 0 && info.type !== "topup" && !isCategoryStrict(policy, category)) {
      st.trustScore = clamp(st.trustScore + 2, 0, 100);
      st.disciplineStreak += 1;
      if (st.trustScore >= 85 && st.disciplineStreak >= 3) {
        highTrustBonus = true;
        speech = buildHighTrustSpeech(policy, st.trustScore, st.disciplineStreak);
      }
    }

    saveState(st);
    return {
      isImpulseBurst,
      isLateNight,
      isScam,
      highTrustBonus,
      mood: getEffectiveMood(st.currentMood),
      trustScore: st.trustScore,
      disciplineStreak: st.disciplineStreak,
      speech
    };
  }

  function buildImpulseSpeech(policy, amount, payee, count) {
    if (policy.id === "ai_advisor" || policy.id === "secretary") {
      return `Cảnh báo tần suất: ${count} giao dịch trong 15 phút (${fmtVND(amount)} cho ${payee}). Dừng lại kiểm tra trước khi chi tiếp.`;
    }
    if (policy.id === "duck" || policy.id === "lucky_cat") {
      return `${policy.id === "duck" ? "Quạc quạc!" : "Meo meo!"} Mới chi xong lại rút ${fmtVND(amount)} cho ${payee} nữa hả, ví sắp xỉu rồi đó!`;
    }
    if (policy.id === "mom" || policy.id === "dad") {
      return `Khoan đã con, vừa mới chi xong sao lại chuyển ${fmtVND(amount)} cho ${payee} nữa? Có thật sự cần không?`;
    }
    return `Khoan đã, trong 15 phút mà bạn định chi tới ${count} lần (${fmtVND(amount)} cho ${payee})? Lý do là gì vậy?`;
  }

  function buildLateNightSpeech(policy, amount, payee) {
    if (policy.id === "ai_advisor" || policy.id === "secretary") {
      return `Phát hiện giao dịch đêm muộn ${fmtVND(amount)} tới ${payee}. Vui lòng xác nhận lý do trước khi giải ngân.`;
    }
    if (policy.id === "duck" || policy.id === "lucky_cat") {
      return `Khuya rồi còn tiêu ${fmtVND(amount)} cho ${payee} hả? Nói rõ lý do không là tui khóa két đi ngủ nha!`;
    }
    return `Khuya rồi mà chi ${fmtVND(amount)} cho ${payee} là sao vậy? Giải thích rõ lý do trước khi xác nhận nhé.`;
  }

  function buildHighTrustSpeech(policy, trust, streak) {
    if (policy.id === "ai_advisor" || policy.id === "secretary") {
      return `Kỷ luật tốt: chuỗi ${streak} giao dịch chuẩn mực, điểm tin cậy ${trust}/100. Tiếp tục duy trì.`;
    }
    if (policy.id === "duck" || policy.id === "lucky_cat") {
      return `${policy.id === "duck" ? "Quạc!" : "Meo!"} Giỏi quá trời, chuỗi ${streak} lần giữ kỷ luật (${trust} điểm tin cậy) luôn đó!`;
    }
    return `Tuyệt vời! Bạn giữ kỷ luật ${streak} lần liên tiếp (${trust}/100 điểm tin cậy), mình rất yên tâm về bạn.`;
  }

  function buildScamQuestion(policy, amount, payee) {
    if (policy.id === "ai_advisor" || policy.id === "secretary") {
      return `CẢNH BÁO RỦI RO CAO: Tạm khóa giao dịch${amount ? " " + fmtVND(amount) : ""}. 3 tín hiệu bất thường: (1) từ khóa mạo danh/khẩn cấp, (2) áp lực thời gian bất thường, (3) kênh nhận không xác thực. Người nhận đang hối bạn chuyển tiền gấp đúng không? Hãy dừng lại 30 giây!`;
    }
    if (policy.id === "duck" || policy.id === "lucky_cat") {
      return `${policy.id === "duck" ? "QUẠC!" : "MEO!"} Mùi lừa đảo nồng nặc luôn! Tui khóa két ngay lập tức! Người nhận đang hối bạn chuyển tiền gấp đúng không? Dừng lại 30 giây kiểm tra ngay!`;
    }
    return `Khoan đã, tuyệt đối KHÔNG chuyển tiền ngay! Người nhận đang hối bạn chuyển tiền gấp đúng không? Hãy dừng lại 30 giây — công an, VNeID hay shipper thật không bao giờ ép chuyển khoản hay hỏi OTP qua điện thoại!`;
  }

  function buildSocraticImpulseQuestion(policy, amount, category) {
    const amtTxt = amount ? fmtVND(amount) : "khoản này";
    if (policy.id === "ai_advisor") {
      return `Yêu cầu vượt hạn mức (${amtTxt}). Món này bạn đã lên kế hoạch mua từ trước hay mới thấy vài phút trước? Nếu đợi đến sáng mai mua thì có mất gì không?`;
    }
    if (policy.id === "secretary") {
      return `Đề xuất mở thêm ${amtTxt} đang chờ duyệt. Khoản này bạn đã lên kế hoạch từ trước hay mới phát sinh vài phút trước? Nếu trì hoãn đến sáng mai thì có ảnh hưởng gì không?`;
    }
    if (policy.id === "duck") {
      return `Quạc quạc! Lại xin thêm ${amtTxt} mua sắm hả? Món này bạn đã lên kế hoạch mua từ trước hay mới thấy vài phút trước? Đợi sáng mai mua có mất gì không nào?`;
    }
    if (policy.id === "lucky_cat") {
      return `Meo meo! Muốn rút thêm ${amtTxt} là phải hỏi kỹ đó: món này bạn lên kế hoạch từ trước hay mới lướt thấy vài phút trước? Đợi sáng mai mua thì có sao không?`;
    }
    if (policy.id === "mom" || policy.id === "dad") {
      return `Con định xin thêm ${amtTxt} đúng không? Món này con đã lên kế hoạch mua từ trước hay mới thấy vài phút trước? Nếu đợi đến sáng mai mua thì có mất gì không?`;
    }
    return `Món này (${amtTxt}) bạn đã lên kế hoạch mua từ trước hay mới thấy vài phút trước? Nếu đợi đến sáng mai mua thì có mất gì không?`;
  }

  function buildSystemPrompt(charId, userContext) {
    const st = loadState();
    const policy = getPolicy(charId);
    const ctx = userContext || {};
    const eventsText = (st.recentEvents || []).slice(-3).map((e) => {
      return `- ${e.type}: ${fmtVND(e.amount)} (${e.category || "khác"}) - ${e.note || ""}`;
    }).join("\n") || "- Chưa có sự kiện gần đây";
    const excusesText = (st.recentExcuses || []).slice(-3).map((e) => e.keyword).join(", ") || "Không có";

    return [
      `Bạn là ${ctx.persona_name || policy.label} (vai: ${policy.label}), người giữ két Momon của ${ctx.user_name || "bạn"}.`,
      `Độ nghiêm khắc: ${policy.strictness}/5. Danh mục dễ dãi: ${policy.lenientCategories.join(", ")}. Danh mục khắt khe: ${policy.strictCategories.join(", ")}.`,
      `Phong cách phản biện: ${policy.rebuttalStyle}`,
      `Trạng thái cảm xúc hiện tại: mood=${getEffectiveMood(st.currentMood)}, trustScore=${st.trustScore}/100, disciplineStreak=${st.disciplineStreak}, cooldownReason=${st.cooldownReason || "không"}.`,
      `Số dư ví: ${fmtVND(ctx.wallet_allowance || 0)}, Hạn mức ngày: ${fmtVND(ctx.daily_cap || 0)}, Đã chi hôm nay: ${fmtVND(ctx.spent_today || 0)}.`,
      `3 sự kiện gần nhất:\n${eventsText}`,
      `Lý do xin tiền gần đây (6h): ${excusesText}. Nếu người dùng lặp lại lý do cũ, hãy bóc mẽ thẳng thắn.`,
      `Luôn trả lời ngắn gọn 2-4 câu bằng tiếng Việt tự nhiên, đúng vai nhân vật, kết thúc bằng thẻ [MOOD:happy|warning|angry|crying] để đồng bộ biểu cảm.`
    ].join("\n");
  }

  function parseMoodTag(replyText) {
    const raw = String(replyText || "");
    const m = raw.match(/\[MOOD:(happy|warning|angry|crying)\]/i);
    const mood = m ? m[1].toLowerCase() : null;
    const cleanText = raw.replace(/\s*\[MOOD:(happy|warning|angry|crying)\]\s*/gi, " ").trim();
    return { mood, cleanText };
  }

  function inferCategoryFromText(text) {
    const s = String(text || "").toLowerCase();
    if (/ăn|cơm|phở|bún|trà sữa|cà phê|chợ|siêu thị|đồ ăn/.test(s)) return "food";
    if (/thuốc|bệnh|khám|y tế/.test(s)) return "health";
    if (/học|sách|khóa học/.test(s)) return "study";
    if (/xăng|grab|xe|di chuyển/.test(s)) return "move";
    if (/shopee|lazada|váy|áo|giày|son|mua sắm|shopping|đồ/.test(s)) return "shopping";
    if (/game|phim|nhậu|giải trí|du lịch/.test(s)) return "fun";
    return "other";
  }

  function isApologyOrExplanation(text) {
    const s = String(text || "").toLowerCase();
    return /xin lỗi|thật sự|lần sau|hứa|rút kinh nghiệm|giải thích|cần gấp|bệnh|thuốc/.test(s);
  }

  function generateLocalReply(userMessage, userContext) {
    const st = loadState();
    const ctx = userContext || {};
    const policy = getPolicy(ctx.persona || (global.__vmCharacter && global.__vmCharacter.characterId) || "girlfriend");
    const msg = String(userMessage || "").trim();
    const lower = msg.toLowerCase();
    const now = Date.now();
    const amt = parseAmountFromText(msg);
    const cat = inferCategoryFromText(msg);
    const dailyCap = Number(ctx.daily_cap) || 200000;
    const allowance = Number(ctx.wallet_allowance) || 0;
    const spent = Number(ctx.spent_today) || 0;
    // 0 is a real balance, not "missing": an empty vault can never grant money.
    const vault = ctx.vault_locked != null ? Math.max(0, Number(ctx.vault_locked) || 0) : null;
    const emptyVaultReply = () => ({
      text: 'Két đang trống rồi, hiện không còn đồng nào để mình duyệt thêm. Bạn cứ dùng phần Ví đang có, hoặc mình bàn lại hạn mức sau nhé. [MOOD:warning]',
      mood: 'warning', grantAllowance: 0,
    });

    // 0. No vault, no grant — this beats every local "Socratic" branch.
    if (vault === 0 && /xin|thêm|mở|mua|shopping|shopee|chuyển|rút|trả|đóng|\d/.test(lower)) {
      return emptyVaultReply();
    }

    // 1. Scam check always takes highest priority
    const scam = detectScamKeywords(msg);
    if (scam.isScam) {
      st.currentMood = "angry";
      st.cooldownUntil = now + 5 * 60 * 1000;
      st.cooldownReason = "scam_risk";
      st.pendingFriction = { type: "scam", amount: amt, category: "stranger_transfer", step: 1, askedAt: now };
      saveState(st);
      if (global.VaultMateFX && typeof global.VaultMateFX.alertShake === "function") {
        try { global.VaultMateFX.alertShake(); } catch (e) {}
      }
      const q = buildScamQuestion(policy, amt, "tài khoản lạ");
      return { text: `${q} [MOOD:angry]`, mood: "angry", grantAllowance: 0, isScam: true };
    }

    // 2. Pending Socratic Friction step 2
    if (st.pendingFriction && (now - (st.pendingFriction.askedAt || 0)) < 15 * 60 * 1000) {
      const pf = st.pendingFriction;
      if (pf.type === "scam") {
        st.pendingFriction = null;
        if (/đúng|hối|gấp|vâng|ừ|có/.test(lower) && !/không|dừng|hủy|thôi/.test(lower)) {
          st.currentMood = "angry";
          saveState(st);
          return {
            text: `Đó chính là dấu hiệu lừa đảo 100%! Két vẫn khóa an toàn, tuyệt đối không chuyển khoản hay đọc OTP cho ai cả nhé. [MOOD:angry]`,
            mood: "angry",
            grantAllowance: 0,
            isScam: true
          };
        }
        st.currentMood = "warning";
        saveState(st);
        return {
          text: `Rất tốt khi bạn dừng lại kiểm tra kịp thời! Mình vẫn giữ khóa bảo vệ, cứ bình tĩnh xác minh qua kênh chính thống nhé. [MOOD:warning]`,
          mood: "warning",
          grantAllowance: 0
        };
      }

      if (pf.type === "over_budget") {
        st.pendingFriction = null;
        const impulseAdmit = /mới thấy|lướt|sale|flash|thích|cho vui|ngẫu hứng/.test(lower);
        const validReason = /lên kế hoạch|từ trước|cần thiết|thuốc|học|công việc|ăn|bắt buộc|khám|chữa|đi lại|hư xe|sửa xe|đóng tiền|học phí/.test(lower);
        const lenient = isCategoryLenient(policy, pf.category) || /thuốc|bệnh|khám|học|sách|ăn|xăng|xe|đi lại/.test(lower);
        // Đã hỏi một lần: bổ sung lý do chính đáng thì quyết ngay, không hỏi vòng.
        if (!impulseAdmit && (validReason || lenient)) {
          const grant = Math.min(pf.amount > 0 ? pf.amount : 100000, vault == null ? Infinity : vault);
          if (grant <= 0) return emptyVaultReply();
          st.trustScore = clamp(st.trustScore + 1, 0, 100);
          st.currentMood = st.cooldownUntil > now ? st.currentMood : "happy";
          saveState(st);
          return {
            text: `Nghe hợp lý đó, mình mở đúng ${fmtVND(grant)} cho bạn dùng đúng việc đã nêu nhé. Chi xong nhớ giữ kỷ luật nha! [MOOD:${st.currentMood}]`,
            mood: st.currentMood,
            grantAllowance: grant
          };
        }
        st.currentMood = maxMood(st.currentMood, "warning");
        saveState(st);
        const denyTxt = policy.id === "ai_advisor"
          ? `Phân tích: nhu cầu phát sinh tức thời, không nằm trong kế hoạch. Đề xuất giữ nguyên khóa két để tránh thâm hụt ngân sách tháng.`
          : policy.id === "duck"
          ? `Quạc quạc! Mới thấy là muốn mua rồi, vậy thì đợi tới sáng mai đi nha, tui ôm chặt két không mở đâu!`
          : `Nếu mới phát sinh và đợi đến sáng mai không mất gì thì mình giữ nguyên két khóa lại nhé, để dành cho việc quan trọng hơn!`;
        return { text: `${denyTxt} [MOOD:${st.currentMood}]`, mood: st.currentMood, grantAllowance: 0 };
      }
    }

    // 3. Cooldown Anti-Amnesia (Vault Break memory)
    if (st.cooldownUntil && now < st.cooldownUntil && st.cooldownReason === "vault_break") {
      if (isApologyOrExplanation(msg)) {
        st.cooldownTurns = Math.max(0, (st.cooldownTurns || 1) - 1);
        st.currentMood = coolMoodStep(st.currentMood);
        if (st.cooldownTurns === 0 && st.currentMood === "happy") {
          st.cooldownUntil = 0;
          st.cooldownReason = null;
        }
        saveState(st);
        const reply = policy.id === "ai_advisor"
          ? `Đã ghi nhận giải trình sau sự cố phá két. Điểm tin cậy hiện tại: ${st.trustScore}/100. Cần 3 phiên giữ kỷ luật để khôi phục trạng thái ổn định.`
          : policy.id === "duck"
          ? `Quạc... nghe bạn nói vậy tui bớt giận một xíu rồi, nhưng vụ phá két hồi nãy vẫn làm tui run cánh lắm đó nha!`
          : `Thấy bạn biết nhận lỗi sau vụ phá két hồi nãy nên mình dịu lại chút rồi đó, nhưng đừng tái phạm nữa nha!`;
        return { text: `${reply} [MOOD:${st.currentMood}]`, mood: st.currentMood, grantAllowance: 0 };
      }

      const angryTxt = policy.id === "ai_advisor"
        ? `Cảnh báo kỷ luật: Bạn vừa phá két khẩn cấp, điểm tin cậy tụt xuống ${st.trustScore}/100. Hệ thống vẫn đang trong thời gian khóa cảm xúc.`
        : policy.id === "duck"
        ? `Quạc quạc! Tui vẫn đang giận vụ bạn phá két hồi nãy lắm luôn á! Bụng đói meo rồi mà còn đòi gì nữa!`
        : policy.id === "mom"
        ? `Mẹ vẫn còn buồn vụ con vừa phá két hồi nãy đó. Con phải giữ kỷ luật lại thì mẹ mới yên tâm được.`
        : `Mình vẫn còn đang giận vụ bạn phá két khẩn cấp hồi nãy đấy! Đừng hòng đánh trống lảng nhé.`;
      return { text: `${angryTxt} [MOOD:${st.currentMood}]`, mood: st.currentMood, grantAllowance: 0 };
    }

    // 4. Contextual Excuse Tracking (6 hours)
    const excuseInfo = trackExcuse(msg, st);
    if (excuseInfo.isRepeatedExcuse) {
      st.trustScore = clamp(st.trustScore - 5, 0, 100);
      st.currentMood = maxMood(st.currentMood, "warning");
      saveState(st);
      const repTxt = policy.id === "ai_advisor"
        ? `Phát hiện lặp lý do "${excuseInfo.keyword}" lần thứ ${excuseInfo.count} trong 6 giờ. Điểm tin cậy giảm còn ${st.trustScore}/100. Từ chối cấp thêm hạn mức.`
        : policy.id === "duck"
        ? `Quạc quạc! Lại bài "${excuseInfo.keyword}" nữa hả? Hôm nay bạn dùng lý do này ${excuseInfo.count} lần rồi đó, tui không tin nữa đâu!`
        : `Nãy giờ bạn lấy lý do "${excuseInfo.keyword}" mấy lần rồi đấy! Không duyệt thêm kiểu này đâu nha, nói thật đi.`;
      return { text: `${repTxt} [MOOD:${st.currentMood}]`, mood: st.currentMood, grantAllowance: 0, isRepeatedExcuse: true };
    }

    // 5. Allowance / Shopping / Spending Request -> 10-Character Policy + Socratic Friction
    const isAskingMoney = /xin|thêm|mở|mua|shopping|shopee|chuyển|rút|trả|đóng/.test(lower) || amt > 0;
    if (isAskingMoney) {
      const needAmt = amt > 0 ? amt : 100000;
      const deficitPct = dailyCap > 0 ? Math.round(((spent + needAmt - dailyCap) / dailyCap) * 100) : 25;

      // Distinct persona response on shopping/strict vs lenient categories
      if (policy.id === "ai_advisor") {
        st.pendingFriction = { type: "over_budget", amount: needAmt, category: cat, step: 1, askedAt: now };
        st.currentMood = maxMood(st.currentMood, "warning");
        saveState(st);
        return {
          text: `Phân tích số liệu: khoản ${fmtVND(needAmt)} làm ngân sách ngày biến động ${Math.max(deficitPct, 10)}%, điểm tin cậy ${st.trustScore}/100. Món này bạn đã lên kế hoạch mua từ trước hay mới thấy vài phút trước? Nếu đợi đến sáng mai mua thì có mất gì không? [MOOD:${st.currentMood}]`,
          mood: st.currentMood,
          grantAllowance: 0
        };
      }

      if (policy.id === "secretary") {
        st.pendingFriction = { type: "over_budget", amount: needAmt, category: cat, step: 1, askedAt: now };
        st.currentMood = maxMood(st.currentMood, "warning");
        saveState(st);
        return {
          text: `Báo cáo nhanh: ví còn ${fmtVND(allowance)}, yêu cầu ${fmtVND(needAmt)} vượt trần ${Math.max(deficitPct, 5)}%. Khoản này bạn đã lên kế hoạch từ trước hay mới phát sinh? Đợi đến sáng mai có ảnh hưởng gì không? [MOOD:${st.currentMood}]`,
          mood: st.currentMood,
          grantAllowance: 0
        };
      }

      if (policy.id === "duck" || policy.id === "lucky_cat") {
        st.pendingFriction = { type: "over_budget", amount: needAmt, category: cat, step: 1, askedAt: now };
        st.currentMood = maxMood(st.currentMood, "warning");
        saveState(st);
        const prefix = policy.id === "duck" ? "Quạc quạc!" : "Meo meo!";
        const threat = policy.id === "duck" ? "Tui sắp đói xỉu rồi nè!" : "Coi chừng tui cúp đuôi bỏ đi luôn á!";
        return {
          text: `${prefix} Đòi chi ${fmtVND(needAmt)} nữa hả? ${threat} Món này bạn lên kế hoạch từ trước hay mới thấy vài phút trước? Đợi sáng mai mua có mất gì không? [MOOD:${st.currentMood}]`,
          mood: st.currentMood,
          grantAllowance: 0
        };
      }

      if (policy.id === "mom" || policy.id === "dad") {
        if ((isCategoryLenient(policy, cat) || /thuốc|bệnh|khám|học|sách|ăn|xăng|xe|đi lại/.test(lower)) && needAmt <= capTier2(spent, dailyCap)) {
          st.trustScore = clamp(st.trustScore + 1, 0, 100);
          saveState(st);
          const okMom = policy.id === "mom"
            ? `Khoản ${fmtVND(needAmt)} cho việc thiết yếu thì mẹ duyệt ngay cho con nhé, nhớ giữ sức khỏe đó.`
            : `Việc chính đáng ${fmtVND(needAmt)} thì ba đồng ý mở thêm cho con, chi tiêu gọn gàng nhé.`;
          return { text: `${okMom} [MOOD:happy]`, mood: "happy", grantAllowance: needAmt };
        }
        st.pendingFriction = { type: "over_budget", amount: needAmt, category: cat, step: 1, askedAt: now };
        st.currentMood = maxMood(st.currentMood, "warning");
        saveState(st);
        return {
          text: `${buildSocraticImpulseQuestion(policy, needAmt, cat)} [MOOD:${st.currentMood}]`,
          mood: st.currentMood,
          grantAllowance: 0
        };
      }

      // Girlfriend / Wife / Husband / Boyfriend
      if ((policy.id === "girlfriend" || policy.id === "wife") && isCategoryLenient(policy, cat) && needAmt <= capTier2(spent, dailyCap)) {
        return {
          text: `Vì điểm tin cậy của bạn đang cao (${st.trustScore}/100) nên mình mở nhẹ ${fmtVND(needAmt)} nha, chi xong nhớ báo lại mình! [MOOD:happy]`,
          mood: "happy",
          grantAllowance: needAmt
        };
      }

      st.pendingFriction = { type: "over_budget", amount: needAmt, category: cat, step: 1, askedAt: now };
      st.currentMood = maxMood(st.currentMood, "warning");
      saveState(st);
      return {
        text: `${buildSocraticImpulseQuestion(policy, needAmt, cat)} [MOOD:${st.currentMood}]`,
        mood: st.currentMood,
        grantAllowance: 0
      };
    }

    // 6. General status / greeting inquiry
    if (/hạn mức|còn bao nhiêu|kiểm tra|số dư/.test(lower)) {
      const eff = getEffectiveMood(st.currentMood);
      if (policy.id === "ai_advisor" || policy.id === "secretary") {
        return {
          text: `Trạng thái két: ví khả dụng ${fmtVND(allowance)}, đã chi ${fmtVND(spent)}/${fmtVND(dailyCap)}. Điểm tin cậy ${st.trustScore}/100, chuỗi kỷ luật ${st.disciplineStreak}. [MOOD:${eff}]`,
          mood: eff,
          grantAllowance: 0
        };
      }
      return {
        text: `Ví hôm nay còn ${fmtVND(allowance)} (đã chi ${fmtVND(spent)}/${fmtVND(dailyCap)}), điểm tin cậy đang ${st.trustScore}/100 đó nha! [MOOD:${eff}]`,
        mood: eff,
        grantAllowance: 0
      };
    }

    const effMood = getEffectiveMood(st.currentMood);
    const fallbackByRole = {
      mom: `Mẹ đang giữ két đây, con cần chi việc gì thiết yếu thì cứ nói rõ với mẹ nhé.`,
      dad: `Ba đang theo dõi sổ chi tiêu đây, có khoản nào cần thì trình bày rõ ràng.`,
      ai_advisor: `Hệ thống đang giám sát ngân sách (${st.trustScore}/100 điểm tin cậy). Hãy nhập mục đích chi tiêu cụ thể để phân tích.`,
      secretary: `Tôi đang theo dõi hạn mức (${fmtVND(allowance)} còn lại). Anh/chị cần duyệt khoản nào vui lòng ghi rõ số tiền và mục đích.`,
      duck: `Quạc quạc! Tui vẫn đang ôm chặt két sắt nè, đừng hòng rút bậy nha!`,
      lucky_cat: `Meo meo! Mèo đang canh giữ tài lộc trong két đây, chi tiêu ngoan là có lộc nha!`
    };
    return {
      text: `${fallbackByRole[policy.id] || "Mình đang giữ két đây, bạn cần chi khoản nào cứ nhắn rõ nhé!"} [MOOD:${effMood}]`,
      mood: effMood,
      grantAllowance: 0
    };
  }

  function reset() {
    _cachedRaw = null;
    _cachedState = defaultState();
    try {
      if (global.localStorage) global.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    return _cachedState;
  }

  global.MomonEmotion = {
    STORAGE_KEY,
    PERSONA_POLICIES,
    getState: loadState,
    saveState,
    getPolicy,
    normalizeCharId,
    evaluateTransaction,
    recordVaultBreak,
    getEffectiveMood,
    trackExcuse,
    detectScamKeywords,
    buildSystemPrompt,
    parseMoodTag,
    generateLocalReply,
    reset
  };
})(window);
