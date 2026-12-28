/* Kịch bản robot b13: chạy xem lỗi, xoay mũi tên tới khi đúng; chạm mũi tên trước khi chạy, điền nhầm rồi điền lại; bỏ nhầm mũi tên rồi
   đưa về; vặn số sai rồi đúng; giấu bọ hai lần. */
const t = (k) => ["tap", k];
const w = ["wait"];
module.exports = [
  [t("chay"), w, t("lenh1"), t("chay"), w, ["cho", 900], w, t("chay"), w, t("lenh3"), t("lenh3"), t("chay")],
  [t("len"), w, t("chay"), w, t("xuong"), t("chay"), w, t("lenh3"), t("len"), t("chay"), w, ["cho", 900], w, t("chay"), w, t("len"), t("chay")],
  [t("chay"), w, t("lenh0"), t("chay"), w, t("lenh0"), t("lenh1"), t("chay"), w, ["cho", 900], w, t("chay"), w, t("lenh2"), t("chay")],
  [t("chay"), w, t("tru"), t("tru"), t("chay"), w, t("chay"), w, t("cong"), t("cong"), t("chay")],
  [["tt", "bo", "lenh1"], w, ["cho", 900], w, ["drag", "bo", "lenh3"], w],
];
