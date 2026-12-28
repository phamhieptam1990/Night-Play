/* Kịch bản robot b14: bỏ nhầm cả hai chiều, gọi cửa / đưa máy, bấm gửi (tua lại), giao chìa cho bạn lạ, mở khóa sai rồi đúng. */
const w = ["wait"];
const t = (k) => ["tap", k];
const d = (a, b) => [["drag", a, b], w];
const tt = (a, b) => [["tt", a, b], w];
/* mã đầu [0,1,2]: khóa xong ô hình thành [1,2,3], bấm mỗi ô 3 lần là về lại mã */
const khop = [0, 1, 2].flatMap((i) => [t("o" + i), t("o" + i), t("o" + i)]);
module.exports = [
  [...d("nha", "ke"), ...tt("mau", "kin"), ...tt("mau", "ke"), ...d("thu", "ke"), ...tt("choi", "ke"), ...tt("nha", "kin"), ...d("sdt", "kin"), ...tt("mk", "kin"), ...d("truong", "kin")],
  [t("gui"), w, t("cua"), w, t("cua"), w, ["drag", "may", "me"]],
  [...d("chia", "la"), ...tt("chia", "me"), ...d("chia", "bo"), ...d("chia", "me")],
  [t("gui"), w, ...d("anh", "lon"), ...tt("anh", "gui"), ...tt("anh", "lon"), ...d("anh", "lon")],
  /* khóa, thử mở khi chưa khớp, vặn đúng, mở; làm ổ thứ hai */
  [t("khoa"), w, t("khoa"), w, ...khop, t("khoa"), w, t("o0"), t("khoa"), w, ...khop, t("khoa")],
];
