/* Hàm dựng cho khoá tiếng Nhật: dùng lại h.js của EN A1, chỉ chỉnh cho tiếng Nhật.
   Quy ước JA: từ vựng t = kana (hiragana/katakana), ipa = "romaji · chữ Hán" (trường ipa là trường trình phát đã hiển thị cách đọc);
   câu viết bằng kana (không dấu cách), số dùng chữ số; order: các mảnh (trợ từ dính từ) ghép bằng "" ; fill luôn có choices để chạm chọn (khỏi gõ IME).
   mc/listen: xoay vòng thứ tự đáp án (xác định, không ngẫu nhiên) để đáp án đúng không dồn vào vị trí đầu. */
const H = require("../../en/a1/h");
let n = 0;
const rot = (item) => {
  const k = n++ % item.choices.length, c = item.choices;
  return { ...item, choices: c.slice(k).concat(c.slice(0, k)), a: (item.a - k + c.length) % c.length };
};
const mc = (...x) => rot(H.mc(...x));
const listen = (...x) => rot(H.listen(...x));
const fill = (t, a, choices, why) => ({ ...H.fill(t, a, why), choices });
const order = (words, why) => H.order(words, why, "");
const unit = (u, d) => H.unit(u, d, "a1", "ja");
module.exports = { L: H.L, mc, listen, fill, order, unit };
