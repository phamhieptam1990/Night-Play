/* Thức ăn tháng đầu ở ao ương (Thủy sản VN), cho 100.000 con: ngày đầu 1,2 kg, sau đó mỗi ngày tăng thêm
   100 g (tuần 1), 200 g (tuần 2), 300 g (tuần 3), 500 g (tuần 4). Chỉ là lượng tham khảo, dùng sàng ăn để chỉnh. */
(function (goc) {
  "use strict";
  var DAU = 1.2, TANG = [0.1, 0.2, 0.3, 0.5], TOI_DA = 10000000;
  function ngayChuan() {
    var ds = [], x = DAU;
    for (var d = 1; d <= 28; d++) { if (d > 1) x += TANG[Math.floor((d - 1) / 7)]; ds.push(Math.round(x * 10) / 10); }
    return ds;
  }
  function thucAn(soCon) {
    var n = Number(soCon);
    if (soCon === "" || soCon == null || !isFinite(n)) return { loi: "Nhập số tôm con bằng chữ số, ví dụ 100000." };
    if (n < 1000 || Math.floor(n) !== n) return { loi: "Số tôm con là số nguyên, từ 1.000 con trở lên." };
    if (n > TOI_DA) return { loi: "Số lớn quá. Trên 10 triệu con thì gọi trại." };
    var k = n / 100000, ngay = ngayChuan().map(function (x) { return x * k; });
    var tuan = [0, 1, 2, 3].map(function (i) {
      var t = ngay.slice(i * 7, i * 7 + 7);
      return { tu: t[0], den: t[6], tong: t.reduce(function (a, b) { return a + b; }, 0) };
    });
    return { ngay: ngay, tuan: tuan, tong: tuan.reduce(function (a, t) { return a + t.tong; }, 0) };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = thucAn;
  else (goc.TomTinh = goc.TomTinh || {}).thucAn = thucAn;
})(typeof window !== "undefined" ? window : this);
