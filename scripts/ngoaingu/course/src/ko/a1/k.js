/* Hàm dựng cho khoá tiếng Hàn: dùng lại h.js của EN A1, chỉnh cho tiếng Hàn.
   Quy ước KO: từ vựng t = Hangul (dạng 해요체 với động từ/tính từ); ipa = phiên âm La-tinh chuẩn Revised Romanization (trường ipa là trường trình phát đã hiển thị cách đọc, không bọc /…/);
   tiếng Hàn có dấu cách giữa các cụm nên order ghép bằng " "; fill luôn có choices để chạm chọn (khỏi gõ IME).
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
const order = (words, why) => H.order(words, why, " ");
const unit = (u, d) => H.unit(u, d, "a1", "ko");
/* rubric chuẩn 3 tiêu chí: phrases / sentences / fluency (truyền chữ riêng cho 2 tiêu chí đầu) */
const R = (p, s) => [
  { k: "phrases", vi: p[0], en: p[1] }, { k: "sentences", vi: s[0], en: s[1] },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = { L: H.L, mc, listen, fill, order, unit, R };
