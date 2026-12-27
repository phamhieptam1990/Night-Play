/* Kịch bản robot b08: vẽ ba màu, tô hình hở (màu chảy) rồi vá, tẩy bùn, quay lại, đóng dấu (bấm lật sớm), treo tranh. ["net", u0,v0,u1,v1] ["cham", u, v] */
const t = (k) => ["tap", k], w = ["wait"];
const rub = (v) => ["net", 0.12, v, 0.88, v];
module.exports = [
  [["net", 0.2, 0.3, 0.8, 0.4], t("mau1"), ["net", 0.25, 0.55, 0.75, 0.5], t("mau2"), ["cham", 0.5, 0.75], ["net", 0.2, 0.8, 0.8, 0.7]],
  [["cham", 0.5, 0.4], ["cho", 900], w, t("mau3"), ["cham", 0.45, 0.52], w, ["net", 0.33, 0.33, 0.55, 0.3], w, ["cham", 0.45, 0.52], ["cho", 900], w,
    t("mau1"), ["cham", 0.5, 0.65], w, ["cham", 0.77, 0.64], w, ["cham", 0.5, 0.65]],
  [rub(0.2), rub(0.26), rub(0.32), rub(0.38), rub(0.44), rub(0.5), rub(0.56), rub(0.62), rub(0.68), rub(0.74), w, ["cho", 900], w, t("lui"), ["cho", 900], w, t("lui")],
  [["cham", 0.25, 0.3], t("lat"), t("hoa"), ["cham", 0.3, 0.7], ["cham", 0.8, 0.45], ["cham", 0.2, 0.45], t("lui"), ["cham", 0.2, 0.45], t("lat")],
  [t("treo"), ["net", 0.2, 0.7, 0.8, 0.7], t("mau2"), ["net", 0.5, 0.7, 0.5, 0.35], t("sao"), ["cham", 0.5, 0.25], t("tay"), ["net", 0.2, 0.7, 0.35, 0.7], t("lui"), t("treo")],
];
