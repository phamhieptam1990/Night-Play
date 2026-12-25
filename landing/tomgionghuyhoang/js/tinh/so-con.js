/* Số tôm con cần mua. Toàn đực hai giai đoạn (Thủy sản VN): ao ương 150 con/m², ao nuôi lớn 15–20.
   Ruộng lúa 2–3 con/m² (Tép Bạc, số chung). */
(function (goc) {
  "use strict";
  var MAT_DO = { ruong: [2, 3], uong: [150, 150], nuoi: [15, 20] }, TOI_DA = 10000000;
  function soCon(dienTich, kieu) {
    var s = Number(dienTich), m = MAT_DO[kieu];
    if (dienTich === "" || dienTich == null || !isFinite(s)) return { loi: "Nhập diện tích bằng chữ số, tính theo mét vuông." };
    if (s <= 0) return { loi: "Diện tích phải lớn hơn 0." };
    if (s > TOI_DA) return { loi: "Diện tích lớn quá (trên 1.000 ha). Gọi trại để tính riêng." };
    if (!m) return { loi: "Chọn kiểu nuôi: ao ương, ao nuôi lớn hoặc ruộng lúa." };
    return { it: Math.round(s * m[0]), nhieu: Math.round(s * m[1]), matDo: m, loai: kieu };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = soCon;
  else (goc.TomTinh = goc.TomTinh || {}).soCon = soCon;
})(typeof window !== "undefined" ? window : this);
