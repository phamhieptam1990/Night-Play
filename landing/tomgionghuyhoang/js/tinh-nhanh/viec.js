/* Tính nhanh: năm việc. Mỗi việc: đại lượng chỉnh được, lựa chọn, và cách đọc kết quả của hàm thuần trong js/tinh/. */
(function () {
  "use strict";
  var so = function (n) { return n.toLocaleString("vi-VN", { maximumFractionDigits: 1 }); };
  var khoang = function (ds) { return ds.length < 2 || ds[0] === ds[1] ? so(ds[0]) : so(ds[0]) + "–" + so(ds[1]); };
  var can = function (kg) { return kg < 1 ? so(Math.round(kg * 1000)) + " g" : so(Math.round(kg * 10) / 10) + " kg"; };
  /* số lớn viết theo "nghìn" để vẫn to trên điện thoại */
  var gon = function (ds, dv) { return ds[0] >= 10000 ? { so: ds.map(function (x) { return x / 1000; }), dv: "nghìn " + dv } : { so: ds, dv: dv }; };

  var VIEC = {
    "so-bao": {
      ten: "Chở mấy bao?", nguon: "Nguồn: FAO, tài liệu kỹ thuật 428.",
      cach: "Mỗi bao 45×80 cm chứa 8 lít nước được 2.000–3.000 tôm con. Đi dưới 6 giờ giữ 20–25°C, lâu hơn giữ 20–22°C. Đường bộ tới 16 giờ.",
      luong: [{ id: "con", nhan: "Số tôm con", val: 50000, min: 5000, max: 300000, buoc: 5000 }, { id: "gio", nhan: "Giờ đi đường", val: 4, min: 1, max: 16, buoc: 1 }],
      tinh: function (v) {
        var r = window.TomTinh.soBao(v.con, v.gio);
        if (r.loi) return r;
        return { r: r, so: [r.itNhat, r.nhieuNhat], dv: "bao", ghi: { gio: "Giữ mát " + r.nhiet.join("–") + "°C" }, cau: so(+v.con) + " con, đi " + so(+v.gio) + " giờ: giữ mát " + r.nhiet.join("–") + "°C." + (r.quaXa ? " Đi trên 16 giờ thì gọi trại hỏi trước." : ""),
          tin: "Tôi cần chở " + v.con + " tôm con, đi " + v.gio + " giờ, tính ra " + khoang([r.itNhat, r.nhieuNhat]) + " bao. Nhờ trại coi giúp." };
      }
    },
    "so-con": {
      ten: "Mua mấy con?", nguon: "Nguồn: Tạp chí Thủy sản Việt Nam, Tép Bạc.",
      cach: "Ao ương 150 con mỗi mét vuông, ao nuôi lớn 15–20 con (nuôi toàn đực hai giai đoạn). Ruộng lúa 2–3 con, là số chung cho tôm càng xanh.",
      chon: { id: "kieu", nhan: "Kiểu nuôi", ds: [["uong", "Ao ương"], ["nuoi", "Nuôi lớn"], ["ruong", "Ruộng lúa"]] },
      luong: [{ id: "s", nhan: "Diện tích (m²)", val: 5000, min: 100, max: 50000, buoc: 100 }],
      tinh: function (v) {
        var r = window.TomTinh.soCon(v.s, v.kieu);
        if (r.loi) return r;
        var g = gon([r.it, r.nhieu], "con");
        var cau = { uong: "Ao ương " + so(+v.s) + " m²: 150 con mỗi mét vuông.", nuoi: "Ao nuôi lớn " + so(+v.s) + " m²: 15–20 con mỗi mét vuông.",
          ruong: "Ruộng lúa " + so(+v.s) + " m²: 2–3 con mỗi mét vuông (số chung, hỏi trại trước khi thả)." }[v.kieu];
        return { r: r, so: g.so, dv: g.dv, cau: cau, tin: "Tôi có " + v.s + " m², cần khoảng " + khoang([r.it, r.nhieu]) + " tôm con. Nhờ trại tư vấn." };
      }
    },
    voi: {
      ten: "Bao nhiêu vôi?", nguon: "Nguồn: Tạp chí Thủy sản Việt Nam, Tép Bạc.",
      cach: "Ao phơi được đáy: 7–10 kg mỗi 100 m². Ao không phơi được: 15–20 kg, ngâm 3–5 ngày rồi xả bỏ. Ruộng lúa: 10–15 kg mỗi 1.000 m².",
      chon: { id: "day", nhan: "Đáy ao", ds: [["phoi", "Phơi được"], ["khongphoi", "Không phơi"], ["ruong", "Ruộng lúa"]] },
      luong: [{ id: "s", nhan: "Diện tích (m²)", val: 1000, min: 100, max: 20000, buoc: 100 }],
      tinh: function (v) {
        var r = window.TomTinh.voi(v.s, v.day);
        if (r.loi) return r;
        var cau = { phoi: so(+v.s) + " m² đáy đã phơi: rải đều, 7–10 kg mỗi 100 m².", khongphoi: so(+v.s) + " m² không phơi được: ngâm 3–5 ngày rồi xả bỏ.",
          ruong: so(+v.s) + " m² ruộng lúa: đo pH và hỏi trại trước khi rải thêm." }[v.day];
        return { r: r, so: [r.it, r.nhieu], dv: "kg vôi", cau: cau, tin: "Ao tôi " + v.s + " m², tính ra " + khoang([r.it, r.nhieu]) + " kg vôi. Nhờ trại coi giúp." };
      }
    },
    "thuan-man": {
      ten: "Thuần mấy giờ?", nguon: "Nguồn: Tạp chí Thủy sản Việt Nam, FAO.",
      cach: "Độ mặn lệch từ 5‰ mới phải thuần, trung bình mỗi giờ 4‰. Khi ngọt hoá, FAO khuyên xả ngọt từ từ trong 12 giờ.",
      luong: [{ id: "bao", nhan: "Nước trong bao (‰)", val: 12, min: 0, max: 20, buoc: 1 }, { id: "ao", nhan: "Nước ao (‰)", val: 0, min: 0, max: 20, buoc: 1 }],
      tinh: function (v) {
        var r = window.TomTinh.thuan(v.bao, v.ao);
        if (r.loi) return r;
        if (!r.can) return { r: r, so: [0], dv: "giờ thuần", cau: "Lệch " + so(r.lech) + "‰, dưới 5‰: ngâm bao 15–20 phút rồi cho nước ao vô từ từ.", tin: "Nước bao " + v.bao + "‰, ao " + v.ao + "‰. Nhờ trại coi giúp." };
        return { r: r, so: [r.it, r.nhieu], dv: "giờ", cau: "Lệch " + so(r.lech) + "‰: thuần từ từ, càng chậm càng chắc.",
          tin: "Nước bao " + v.bao + "‰, ao " + v.ao + "‰, tính ra thuần " + khoang([r.it, r.nhieu]) + " giờ. Nhờ trại coi giúp." };
      }
    },
    "thuc-an": {
      ten: "Cho ăn bao nhiêu?", nguon: "Nguồn: Tạp chí Thủy sản Việt Nam.",
      cach: "Lượng tham khảo cho ao ương, tính từ 100.000 con: ngày đầu 1,2 kg, mỗi ngày tăng 100 g (tuần 1), 200 g (tuần 2), 300 g (tuần 3), 500 g (tuần 4). Dùng sàng ăn để chỉnh.",
      luong: [{ id: "n", nhan: "Số tôm con", val: 100000, min: 10000, max: 500000, buoc: 10000 }, { id: "ngay", nhan: "Ngày thứ", val: 1, min: 1, max: 28, buoc: 1 }],
      tinh: function (v) {
        var r = window.TomTinh.thucAn(v.n), d = Number(v.ngay);
        if (r.loi) return r;
        if (!(d >= 1 && d <= 28 && d === Math.floor(d))) return { loi: "Ngày từ 1 tới 28." };
        var x = r.ngay[d - 1];
        return { r: r, so: [x < 1 ? Math.round(x * 1000) : Math.round(x * 10) / 10], dv: x < 1 ? "g thức ăn" : "kg thức ăn",
          cau: so(+v.n) + " con, ngày " + d + ". Cả 4 tuần khoảng " + can(r.tong) + ". Tham khảo, coi sàng ăn mà chỉnh.",
          tin: "Tôi ương " + so(+v.n) + " tôm con, ngày " + d + " tính khoảng " + can(x) + " thức ăn. Nhờ trại tư vấn." };
      }
    }
  };
  window.TomViec = { VIEC: VIEC, ids: Object.keys(VIEC), so: so, khoang: khoang };
})();
