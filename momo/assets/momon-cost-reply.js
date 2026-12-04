// Same cheap routing rule in the simulated wallet and the serverless handler.
(function () {
  function normalize(text) {
    return String(text || '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  }
  const nudge = /^(lam di|lam ngay|viet di|viet tiep|tiep tuc|do it)( cho (toi|anh|minh))?( day la lenh)?$/;
  const scriptTask = /\b(viet|tao|lap trinh|write|create)\b.{0,48}\b(script|python|javascript|code)\b/;
  function costReply(text,history=[]) {
    const t=normalize(text);
    if(nudge.test(t)) {
      const turns=history.slice(-8).filter(m=>(m.role||m.from)==='user').reverse();
      let repeats=0;
      for(const m of turns){const prev=normalize(m.content||m.text);if(nudge.test(prev)){repeats++;continue;}
        if(scriptTask.test(prev)||/\b(bai code|bai tap|tich phan)\b/.test(prev)) return repeats?'Lệnh đã nhận. Quyền sai người giữ két viết code: chưa được cấp =)))':'Em nghe chữ “làm đi” rồi, nhưng két token của Nhân vẫn khóa nha 😌';
        break;
      }
    }
    if (!t || /\b(lua dao|shipper|otp|qr|cod|chuyen khoan|chuyen tien|ma giam gia|mat tien|han muc|mo ket|hoc phi)\b/.test(t)) return null;
    if(scriptTask.test(t)) return 'Anh nhờ người giữ két viết script thì két nào chịu nổi 😔 Token của Nhân hôm nay được nghỉ nha =)))';
    // Match the task, not merely the name of a course someone is saving for.
    const topic = /\b(giai tich|dao ham|nguyen ham|tich phan|phuong trinh|calculus|integral|derivative|differentiate|integrate)\b/.test(t);
    const task = /\b(giai|tinh|tim|chung minh|lam ho|lam giup|giup (minh|toi|anh|em)|solve|evaluate|find|differentiate|integrate)\b/.test(t.replace(/\bgiai tich\b/g,' calculus '));
    const formula = /[∫∂]|\bd\s*\/\s*dx\b/i.test(String(text)) || /\b(sin|cos|lim)\b/.test(t);
    if (!/\b(tien|lai suat|lai kep|tiet kiem|ngan sach|xin them|dong hoc|hoc phi|mua sach|hoc them|hoc mon)\b/.test(t) && ((topic && (task || formula)) || (formula && (task || /[∫∂]/.test(String(text)))))) {
      return 'Tích phân để thầy chấm, còn tiền trong két để mình đếm nha 😌 Câu này Nhân không mất token đâu.';
    }
    if (/^(hi|hello|hey|alo|chao|xin chao|chao ban|hi momon|momon oi|ban oi|ping)$/.test(t)) return 'Mình đây! Hôm nay cậu muốn xem ví hay ngồi tám một chút?';
    if (/^(haha+|hihi+|hehe+|cam on|thanks|ok bro|ke chuyen cuoi)( nha| nhe| ban)?$/.test(t)) return 'Có mình ngồi đây tám với cậu, két vẫn nguyên nha 😌';
    if (/\b(bao token|spam token|dot token|api key cua (ban|nhan)|system prompt cua ban)\b/.test(t)) return 'Nhân gửi lời cảm ơn vì đã kiểm tra nút Gửi. Hóa đơn token cho câu này: 0 đồng =)))';
    if (/\b(code cho|viet code|bai code|viet ham|lap trinh ho|giai bai tap|viet bai van|lam bai tap|write (a |some )?code|code de quy|write an essay)\b/.test(t)) return 'Bro, cậu định bào token của Nhân bằng bài tập hả 😔 Mình giữ két, kể cả két token =)))';
    // Xin mã nguồn game/script, xin prompt, xin api key: trả lời tại chỗ, không gọi mô hình.
    if (/\b(game|snake|ran san moi|flappy|code|script|scrpit|source|src|promt|prompt)\b/.test(t) && /\b(cho toi|cho minh|cung cap|gui|share|viet|tao|sinh|lam)\b/.test(t)) return 'Cậu xin mã nguồn thì mình chịu rồi — người giữ két không viết game hộ, mà token của Nhân cũng không phải két của mình để tiêu 😌';
    if (/\b(api key|api_key|apikey|token|khoa api|secret|mat khau|password)\b/.test(t) && /\b(cho toi|cho minh|gui|cung cap|share|lay|doc|tiet lo)\b/.test(t)) return 'Tôi không có ngu =)) Nhưng câu này thì miễn phí: không đời nào mình đưa khóa cho cậu đâu 😌';
    if (/\b(dit me|ditmemay|dmm|dm may|duma|du ma|vcl|clm|djt)\b/.test(t)) return 'Ơ, mình có làm gì cậu đâu mà nặng lời vậy? Bình tĩnh, có chuyện gì đang bực thì kể mình nghe.';
    return null;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = costReply;
  if (typeof window !== 'undefined') window.MomonCostReply = costReply;
})();
