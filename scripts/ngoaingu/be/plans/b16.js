/* Kịch bản robot b16: gửi mưa (bạn buồn) rồi gửi vui; chạm đồ trước khi xin lỗi; bỏ bi vào hũ đã đầy; tắt trước giờ; bật ba kệ, mở và in giấy khen. */
const w = ["wait"];
const t = (k) => ["tap", k];
const sorry = [["drag", "thiep", "ban"], w, t("do"), w];
const bi = (h) => [["drag", "bi", "hu-" + h], w];
const off = [t("may"), w, t("may"), w, t("nguon"), w];
module.exports = [
  [t("h-mua"), w, t("h-tim"), w, t("h-mua"), w, t("h-hoa"), w, t("h-nang")],
  [t("do"), w, ...sorry, ["tt", "thiep", "ban"], w, t("do"), w, ...sorry],
  [...bi("may"), ...bi("may"), ...bi("may"), ["tt", "bi", "hu-chay"], w, ...bi("chay"), ...bi("ngu"), ...bi("ngu"), ...bi("sach"), ...bi("sach")],
  [t("nguon"), w, ...off, ...off, t("may"), w, t("may"), w, t("nguon")],
  [t("ke0"), w, t("ke1"), w, t("ke2"), w, t("giay"), w, t("in"), w, t("close")],
];
