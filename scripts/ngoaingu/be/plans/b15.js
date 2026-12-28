/* Kịch bản robot b15: chạm cửa sổ lạ (tua lại), gọi cửa trước khi dừng; úp máy 3 loại; thư: bỏ vào hộp giấu rồi kể; 5 người lớn + trái tim; ba bước sai thứ tự. */
const w = ["wait"];
const t = (k) => ["tap", k];
const stop = [t("dung"), w, t("cua"), w];
const put = (to) => [["drag", "thu", to], w];
const three = [t("b-dung"), w, t("b-roi"), w, t("b-ke"), w];
module.exports = [
  [t("may"), w, t("cua"), w, ...stop, ...stop, t("dung"), w, t("cua")],
  [t("me"), w, t("may"), w, t("me"), w, t("may"), w, t("bo"), w, t("may"), w, t("me")],
  [...put("hop"), ...put("me"), ["tt", "thu", "bo"], w, ...put("ba")],
  [t("ong"), w, t("ba"), w, t("co"), w, t("me"), w, t("bo"), w, ["drag", "tim", "co"]],
  [t("b-ke"), w, t("b-dung"), w, t("b-dung"), w, t("b-roi"), w, t("b-ke"), w, ...three, ...three],
];
