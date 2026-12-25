/* Số bao cần chở tôm con (PL). Hàm thuần, chạy được cả trình duyệt lẫn node.
   Nguồn FAO 428: bao 45×80 cm, 8 L nước: 2.000–3.000 con; dưới 6 giờ 20–25°C, lâu hơn 20–22°C; đi tới 16 giờ đường bộ. */
(function (goc) {
  "use strict";
  var CON_IT = 2000, CON_NHIEU = 3000, CON_TOI_DA = 10000000, GIO_TOI_DA = 72;
  function soBao(soCon, soGio) {
    var n = Number(soCon), g = Number(soGio);
    if (soCon === "" || soCon == null || !isFinite(n)) return { loi: "Nhập số tôm con bằng chữ số, ví dụ 50000." };
    if (n < 1 || Math.floor(n) !== n) return { loi: "Số tôm con phải là số nguyên, từ 1 con trở lên." };
    if (n > CON_TOI_DA) return { loi: "Số lớn quá. Trên 10 triệu con thì gọi trại để sắp chuyến." };
    if (soGio === "" || soGio == null || !isFinite(g) || g <= 0) return { loi: "Nhập số giờ đi đường, lớn hơn 0." };
    if (g > GIO_TOI_DA) return { loi: "Đi trên 72 giờ thì không tính được. Gọi trại để hỏi." };
    var gan = g < 6;
    return {
      itNhat: Math.ceil(n / CON_NHIEU), nhieuNhat: Math.ceil(n / CON_IT),
      nhiet: gan ? [20, 25] : [20, 22],
      quaXa: g > 16
    };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = soBao;
  else (goc.TomTinh = goc.TomTinh || {}).soBao = soBao;
})(typeof window !== "undefined" ? window : this);
