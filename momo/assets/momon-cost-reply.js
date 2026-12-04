// Same cheap routing rule in the simulated wallet and the serverless handler.
(function () {
  function costReply(text) {
    const t = String(text || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
    if (!t || /\b(lua dao|shipper|otp|qr|cod|chuyen khoan|chuyen tien|ma giam gia|mat tien|han muc|mo ket|hoc phi)\b/.test(t)) return null;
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
    return null;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = costReply;
  if (typeof window !== 'undefined') window.MomonCostReply = costReply;
})();
