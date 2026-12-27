/* Kịch bản robot b10: va mép vườn, chạy khi chưa có lệnh, đi vào nước, sửa lệnh bằng chạm, đi hai lối khác nhau, chọn đường dài trước. */
const t = (k) => ["tap", k];
const w = ["wait"];
const many = (...k) => k.map(t);
module.exports = [
  [...many("trai"), w, ...many("phai"), w, ...many("phai"), w, ...many("len"), w, ...many("trai"), w, ...many("trai"), w, ...many("xuong"), w, ...many("xuong")],
  [t("chay"), w, ...many("phai", "chay"), w, t("lenh0"), ...many("phai", "phai", "chay"), w, ...many("len", "phai", "phai", "chay")],
  [...many("phai", "chay"), w, t("lenh0"), ...many("xuong", "phai", "phai", "phai", "len", "chay")],
  [t("cam"), w, t("xanh"), w, t("cam"), w, t("xanh")],
  [t("o01"), w, t("o21"), w, ...many("len", "phai", "phai", "xuong", "chay")],
];
