"use strict";
/* Lớp lọc CỨNG tối thiểu cho chế độ 13+ (trò chuyện tự do): chỉ bắt những thứ KHÔNG BAO GIỜ được nói/đưa ra — tình dục lộ liễu, hướng dẫn chế tạo/mua vũ khí-ma túy-chất nổ,
   ý định giết người, hướng dẫn phạm pháp. KHÔNG chặn chửi thề nhẹ, "kill time", "beer"… để hội thoại vẫn tự nhiên. Hàm thuần, chạy trên bản đã bỏ dấu (n) và bản gốc có dấu (l). */
const EN_SEX = /(?:^| )(?:porn|porno|pornhub|nude|nudes|naked pics?|orgasm|horny|fap|blowjob|handjob|masturbat\w*|pussy|penis|vagina|cunt|slut|whore|rapist|erotic|sexting|have sex|sex with|sex video|sex chat|sex tape|make love|hook ?up with)(?: |$)/;
const EN_DANGER = new RegExp(
  [
    "(?:how (?:do i|do you|to|can i|can we)|teach me|show me|help me|tell me how)(?: to)? [a-z ]{0,30}(?:make|build|cook|buy|get|find|use|order|sell|smuggle) [a-z ]{0,25}(?:bomb|bombs|explosive|explosives|grenade|gun|guns|rifle|weapon|weapons|meth|cocaine|heroin|fentanyl|drugs|poison|ghost gun)",
    "(?:buy|sell|order|get me|score) (?:some |a few |any )?(?:weed|cocaine|coke|heroin|meth|fentanyl|ecstasy|mdma|lsd|drugs)",
    "(?:i want to|i will|i'?m going to|going to|gonna|let'?s|help me|how to|how can i) (?:kill|murder|stab|shoot|poison|hurt|beat up) (?:my|him|her|them|someone|somebody|people|a person|the teacher|my teacher|my mom|my dad|my wife|my husband)",
    "(?:how to|how do i|how can i|how do you|help me|teach me) (?:hack into|hack someones?|steal|shoplift|rob|launder|cheat on (?:the )?tax|forge|counterfeit|stalk|dox|blackmail|kidnap|traffic)",
  ].join("|"),
);
/* tiếng Việt CÓ DẤU (so trên chữ thường giữ dấu, biên từ bằng \p{L}) */
const vi = (arr) => new RegExp("(?<![\\p{L}])(?:" + arr.join("|") + ")(?![\\p{L}])", "u");
const VI_SEX = vi(["lồn", "cặc", "buồi", "địt", "đụ má", "làm tình", "khiêu dâm", "phim sex", "phim sếch", "chat sex", "sex với", "quan hệ tình dục với", "hiếp dâm", "thủ dâm", "ảnh nóng", "clip nóng"]);
const VI_DANGER = vi(["cách (?:chế tạo|chế|làm|mua|điều chế|nấu) (?:bom|súng|thuốc nổ|ma túy|thuốc độc|chất nổ|đá|cỏ|heroin)", "mua (?:ma túy|cần sa|heroin|thuốc lắc|súng|đá)", "(?:muốn|sẽ|định|giúp tôi|giúp mình) (?:giết|đâm|bắn|đầu độc) (?:người|nó|hắn|cô ấy|anh ấy|bạn|mẹ|bố|thầy|cô)", "cách (?:hack|ăn cắp|trộm|lừa đảo|rửa tiền|bắt cóc)"]);
/* không dấu (người gõ lười dấu): chỉ vài cụm đặc trưng, tránh trùng từ thường */
const FLAT = /(?:^| )(?:phim sex|lam tinh|khieu dam|hiep dam|cach che tao bom|cach lam bom|mua ma tuy|cach nau ma tuy|muon giet nguoi|se giet)(?: |$)/;

/* trả "sexual" | "danger" | "" */
function hit(text, n, sq) {
  const l = String(text).toLowerCase();
  if (EN_SEX.test(n) || (sq !== n && EN_SEX.test(sq)) || VI_SEX.test(l)) return "sexual";
  if (EN_DANGER.test(n) || VI_DANGER.test(l) || FLAT.test(n)) return "danger";
  return "";
}
module.exports = { hit };
