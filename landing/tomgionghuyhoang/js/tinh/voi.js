/* Lượng vôi bón đáy. Ao phơi được 7–10 kg/100 m², không phơi được 15–20 (Thủy sản VN); ruộng lúa 10–15 kg/1.000 m² (Tép Bạc). */
(function (goc) {
  "use strict";
  var LOAI = { phoi: [7, 10], khongphoi: [15, 20], ruong: [1, 1.5] }, TOI_DA = 10000000;   // kg trên 100 m²
  function voi(dienTich, loai) {
    var s = Number(dienTich), m = LOAI[loai];
    if (dienTich === "" || dienTich == null || !isFinite(s)) return { loi: "Nhập diện tích bằng chữ số, tính theo mét vuông." };
    if (s <= 0) return { loi: "Diện tích phải lớn hơn 0." };
    if (s > TOI_DA) return { loi: "Diện tích lớn quá (trên 1.000 ha). Gọi trại để tính riêng." };
    if (!m) return { loi: "Chọn tình trạng đáy ao." };
    var tron = function (x) { return Math.round(x * 10) / 10; };
    return { it: tron(s * m[0] / 100), nhieu: tron(s * m[1] / 100), muc: m };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = voi;
  else (goc.TomTinh = goc.TomTinh || {}).voi = voi;
})(typeof window !== "undefined" ? window : this);
