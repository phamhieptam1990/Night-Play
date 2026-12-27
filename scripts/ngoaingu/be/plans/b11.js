/* Kịch bản robot b11: chạy với số vòng thiếu (còn cây khát, còn bóng), bấm chạy khi vòng còn trống, bỏ ô rồi chọn lại. */
const t = (k) => ["tap", k];
const w = ["wait"];
const many = (...k) => k.map(t);
module.exports = [
  [t("tuoi"), w, t("tuoi"), w, t("tuoi"), w, t("tuoi"), w, t("tuoi")],
  [t("chay"), w, ...many("cong", "chay")],
  [t("chay"), w, ...many("cong", "chay"), w, ...many("cong", "cong", "cong", "cong", "chay")],
  [t("chay"), w, ...many("nhay", "lac"), w, t("o1"), ...many("xoay", "cong", "chay")],
  [t("chay"), w, ...many("do", "tim", "vang"), t("o1"), ...many("tru", "chay")],
];
