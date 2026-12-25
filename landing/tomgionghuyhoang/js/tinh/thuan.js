/* Số giờ thuần độ mặn. Lệch từ 5‰ mới phải thuần, trung bình 4‰ mỗi giờ (Thủy sản VN).
   Ngọt hoá (nước trong bao mặn hơn ao): FAO khuyên xả ngọt từ từ trong 12 giờ, nên trả khoảng tới 12 giờ. */
(function (goc) {
  "use strict";
  var TOI_DA = 35;
  function nua(x) { return Math.ceil(x * 2) / 2; }
  function thuan(manBao, manAo) {
    var a = Number(manBao), b = Number(manAo);
    if (manBao === "" || manBao == null || manAo === "" || manAo == null || !isFinite(a) || !isFinite(b)) return { loi: "Nhập đủ độ mặn trong bao và trong ao (‰)." };
    if (a < 0 || b < 0) return { loi: "Độ mặn không thể nhỏ hơn 0." };
    if (a > TOI_DA || b > TOI_DA) return { loi: "Độ mặn trên 35‰ là quá mức. Đo lại rồi nhập." };
    var lech = Math.round(Math.abs(a - b) * 10) / 10;
    if (lech < 5) return { can: false, lech: lech };
    var it = nua(lech / 4), ngot = a > b;
    return { can: true, lech: lech, it: it, nhieu: ngot && lech <= 12 ? Math.max(it, 12) : it, ngot: ngot };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = thuan;
  else (goc.TomTinh = goc.TomTinh || {}).thuan = thuan;
})(typeof window !== "undefined" ? window : this);
