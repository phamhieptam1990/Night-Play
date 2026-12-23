/* Dữ liệu riêng môn Toán cho build-hoc-subject.js (chữ dài dùng chung nằm ở scripts/learn/gen-landing-subjects.js + gen-landing-text.js). */
module.exports = {
  slug: "toan", cls: "s-toan", subj: "toan", key: "toan", dir: "math", a: "math", vidFile: "toan", vid: "toan",
  name: { vi: "Mochi Toán", en: "Mochi Math" }, tag: { vi: "Chơi vui, giỏi Toán", en: "Play, count, shine" }, tag: { vi: "Chơi vui, giỏi Toán", en: "Play, count, shine" }, n: "Mochi", mk: "mochi", t1: "#3DD6A0", t2: "#0F8A66",
  /* mỗi lớp: 2 màu nền, 3 hình chủ đề (shared/art/learn/icons), dòng phụ vi/en (chủ đề thật của lớp, đối chiếu curriculum.js) */
  grades: [
    { c: ["#3DD6A0", "#0F8A66"], ic: ["n123", "apple", "balloon"], s: { vi: "Số 0–10, cộng trừ, hình khối", en: "Numbers 0–10, add and subtract, shapes" } },
    { c: ["#2BC4D8", "#0E6F8A"], ic: ["clock", "ruler", "calendar"], s: { vi: "Số đến 1000, giờ, độ dài", en: "Numbers to 1000, time, length" } },
    { c: ["#F59E0B", "#B45309"], ic: ["pizza", "setsquare", "chart"], s: { vi: "Phân số, bốn phép tính, hình phẳng", en: "Fractions, four operations, plane shapes" } },
    { c: ["#8B7CFF", "#4C3BB8"], ic: ["compass", "ruler", "money"], s: { vi: "Số lớn, phân số, đại lượng", en: "Large numbers, fractions, measures" } },
    { c: ["#F472B6", "#B0307A"], ic: ["chart", "target", "rocket"], s: { vi: "Số thập phân, phần trăm, chuyển động", en: "Decimals, percentages, motion" } }
  ],
  other: [{ slug: "tieng-viet" }, { slug: "tieng-anh" }]
};
