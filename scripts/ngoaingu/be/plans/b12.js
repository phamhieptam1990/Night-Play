/* Kịch bản robot b12: gạt trời 3 lần; đưa bóng, gấu (cửa đứng yên) rồi bạn, bà; đổi ngày đêm; chạy máy khi chưa đặt luật, đặt ngược;
   thử chuyện khi chưa có luật, thử chuyện không có trong luật, đổi luật. */
const t = (k) => ["tap", k];
const w = ["wait"];
const tt = (a) => [["tt", a, "tham"], w];
module.exports = [
  [t("troi"), w, t("troi"), w, t("troi")],
  [...tt("bong"), ...tt("gau"), ...tt("ban"), ["drag", "ba", "tham"]],
  [t("cuaso"), w, t("cuaso"), w, t("cuaso")],
  [t("chay"), w, t("huong-do"), w, t("huong-do"), w, t("huong-vang"), w, t("chay"), w, t("huong-do"), w, t("chay")],
  [t("co-mua"), w, t("neu"), w, t("thi"), w, t("co-chuong"), w, t("co-mua"), w, t("co-mua"), w, t("thi"), t("thi"), w, t("neu"), w, t("co-chuong")],
];
