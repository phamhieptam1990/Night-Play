/* Giao diện 4 công cụ còn lại: số con, vôi, thuần mặn, thức ăn. Cùng khung với công cụ số bao. */
(function () {
  "use strict";
  var so = function (n) { return n.toLocaleString("vi-VN", { maximumFractionDigits: 1 }); };
  var doc = function (s) { return s.trim().replace(/\s/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."); };
  var khoang = function (a, b) { return a === b ? so(a) : so(a) + "–" + so(b); };
  var kg = function (x) { return x < 1 ? so(Math.round(x * 1000)) + " g" : so(Math.round(x * 10) / 10) + " kg"; };

  function o(id, nhan, val, min, max, buoc) {
    return '<label for="' + id + '">' + nhan + '</label><input id="' + id + '" class="o-so" type="text" inputmode="decimal" autocomplete="off" value="' + so(val) + '">' +
      '<input type="range" min="' + min + '" max="' + max + '" step="' + buoc + '" value="' + val + '" aria-label="Kéo chọn: ' + nhan + '" data-cho="' + id + '">';
  }
  function chon(ten, nhan, ds) {
    return '<fieldset class="chon"><legend>' + nhan + "</legend>" + ds.map(function (d, i) {
      return '<label><input type="radio" name="' + ten + '" value="' + d[0] + '"' + (i ? "" : " checked") + "><span>" + d[1] + "</span></label>";
    }).join("") + "</fieldset>";
  }

  var CONG_CU = {
    "so-con": {
      nhap: function () { return chon("kieu", "Kiểu nuôi", [["uong", "Ao ương"], ["nuoi", "Ao nuôi lớn"], ["ruong", "Ruộng lúa"]]) + o("sc-s", "Diện tích (m²)", 5000, 100, 50000, 100); },
      tinh: function (g) {
        var r = window.TomTinh.soCon(doc(g.querySelector("#sc-s").value), g.querySelector("[name=kieu]:checked").value);
        if (r.loi) return r;
        var cham = "", n = { uong: 110, nuoi: 48, ruong: 24 }[r.loai];
        for (var i = 0; i < n; i++) cham += '<circle cx="' + ((i * 61) % 290 + 8) + '" cy="' + ((i * 37) % 104 + 8) + '" r="3"/>';
        return {
          so: khoang(r.it, r.nhieu), dv: "con", hinh: '<svg class="ao-cham" viewBox="0 0 306 120"><rect width="306" height="120" rx="10"/>' + cham + "</svg>",
          kem: { uong: "Ao ương giai đoạn 1: 150 con mỗi mét vuông (nuôi toàn đực hai giai đoạn, theo Tạp chí Thủy sản Việt Nam).",
            nuoi: "Ao nuôi lớn giai đoạn 2: 15–20 con mỗi mét vuông (nuôi toàn đực hai giai đoạn, theo Tạp chí Thủy sản Việt Nam).",
            ruong: "Ruộng lúa: 2–3 con mỗi mét vuông. Số chung cho tôm càng xanh (theo Tép Bạc), hỏi trại trước khi thả." }[r.loai],
          tin: "Tôi có " + doc(g.querySelector("#sc-s").value) + " m², cần khoảng " + khoang(r.it, r.nhieu) + " tôm con. Nhờ trại tư vấn."
        };
      }
    },
    voi: {
      nhap: function () { return chon("day", "Đáy ao thế nào?", [["phoi", "Ao phơi được đáy"], ["khongphoi", "Ao không phơi được"], ["ruong", "Ruộng lúa"]]) + o("v-s", "Diện tích (m²)", 1000, 100, 20000, 100); },
      tinh: function (g) {
        var loai = g.querySelector("[name=day]:checked").value, s = doc(g.querySelector("#v-s").value), r = window.TomTinh.voi(s, loai);
        if (r.loi) return r;
        var o100 = Math.min(60, Math.ceil(Number(s) / 100)), h = "";
        for (var i = 0; i < o100; i++) h += '<i style="--m:' + Math.min(1, r.muc[1] / 20) + '"></i>';
        var kem = { phoi: "Rải đều lên đáy đã phơi: 7–10 kg mỗi 100 m² (theo Tạp chí Thủy sản Việt Nam).",
          khongphoi: "15–20 kg mỗi 100 m², ngâm 3–5 ngày rồi xả bỏ (theo Tạp chí Thủy sản Việt Nam).",
          ruong: "10–15 kg mỗi 1.000 m² (theo Tép Bạc). Ít hơn nhiều so với ao đất: đo pH và hỏi trại trước khi rải thêm." }[loai];
        return { so: khoang(r.it, r.nhieu), dv: "kg vôi", hinh: '<div class="luoi-voi">' + h + "</div><p class=\"ghi-hinh\">Mỗi ô là 100 m²" + (Number(s) > 6000 ? " (vẽ tối đa 60 ô)" : "") + ".</p>", kem: kem,
          tin: "Ao tôi " + s + " m², tính ra " + khoang(r.it, r.nhieu) + " kg vôi. Nhờ trại coi giúp." };
      }
    },
    "thuan-man": {
      nhap: function () { return o("tm-b", "Độ mặn nước trong bao (‰)", 12, 0, 20, 1) + o("tm-a", "Độ mặn nước ao (‰)", 0, 0, 20, 1); },
      tinh: function (g) {
        var a = doc(g.querySelector("#tm-b").value), b = doc(g.querySelector("#tm-a").value), r = window.TomTinh.thuan(a, b);
        if (r.loi) return r;
        var vach = function (x, c, t) { return '<span class="vach ' + c + '" style="left:' + Math.min(100, Number(x) / 20 * 100) + '%">' + t + "</span>"; };
        var hinh = '<div class="thang-man">' + vach(a, "v-bao", "Bao " + so(Number(a)) + "‰") + vach(b, "v-ao", "Ao " + so(Number(b)) + "‰") + "</div>";
        if (!r.can) return { so: "0", dv: "giờ thuần", hinh: hinh, kem: "Lệch " + so(r.lech) + "‰, dưới 5‰: không phải thuần riêng. Vẫn ngâm bao 15–20 phút rồi cho nước ao vô từ từ.", tin: "Nước bao " + a + "‰, ao " + b + "‰. Nhờ trại coi giúp." };
        return { so: khoang(r.it, r.nhieu), dv: "giờ", hinh: hinh,
          kem: "Lệch " + so(r.lech) + "‰. Ít nhất " + so(r.it) + " giờ, theo mức trung bình 4‰ mỗi giờ (Tạp chí Thủy sản Việt Nam)." + (r.nhieu > r.it ? " Ngọt hoá thì FAO khuyên xả từ từ trong 12 giờ: càng chậm càng chắc." : ""),
          tin: "Nước bao " + a + "‰, ao " + b + "‰, tính ra thuần " + khoang(r.it, r.nhieu) + " giờ. Nhờ trại coi giúp." };
      }
    },
    "thuc-an": {
      nhap: function () { return o("ta-n", "Số tôm con thả ở ao ương", 100000, 10000, 500000, 10000) + chon("tuan", "Xem tuần nào", [["0", "Tuần 1"], ["1", "Tuần 2"], ["2", "Tuần 3"], ["3", "Tuần 4"]]); },
      tinh: function (g) {
        var n = doc(g.querySelector("#ta-n").value), r = window.TomTinh.thucAn(n);
        if (r.loi) return r;
        var i = Number(g.querySelector("[name=tuan]:checked").value), t = r.tuan[i], top = r.ngay[27];
        var cot = r.ngay.map(function (x, d) { return '<i style="height:' + Math.round(x / top * 100) + '%"' + (Math.floor(d / 7) === i ? ' class="dang"' : "") + "></i>"; }).join("");
        return { so: kg(t.tu).replace(/ (kg|g)$/, "") + "–" + kg(t.den).replace(/ (kg|g)$/, ""), dv: (t.den < 1 ? "g" : "kg") + " mỗi ngày",
          hinh: '<div class="cot" aria-hidden="true">' + cot + '</div><p class="ghi-hinh">28 ngày, cột sáng là tuần đang xem.</p>',
          kem: "Tuần " + (i + 1) + " hết khoảng " + kg(t.tong) + ", cả 4 tuần khoảng " + kg(r.tong) + ". Đây là lượng tham khảo cho ao ương (nguồn tính cho 100.000 con), bỏ sàng ăn để coi tôm ăn hết chưa mà tăng giảm.",
          tin: "Tôi ương " + so(Number(n)) + " tôm con, tuần " + (i + 1) + " tính " + kg(t.tu) + " tới " + kg(t.den) + " thức ăn mỗi ngày. Nhờ trại tư vấn." };
      }
    }
  };

  document.querySelectorAll("[data-tinh]").forEach(function (goc) {
    var cc = CONG_CU[goc.getAttribute("data-tinh")];
    if (!cc) return;
    goc.innerHTML = '<form class="may" novalidate><div class="nhap">' + cc.nhap() + '</div><div class="ra"><p class="kq" role="status" aria-live="polite"></p><div class="hinh"></div><p class="kem"></p>' +
      '<a class="nut nut-chinh gui" target="_blank" rel="noopener" href="https://zalo.me/0376337151">Gửi trại qua Zalo</a><p class="da-chep" role="status"></p></div></form>';
    var kq = goc.querySelector(".kq"), hinh = goc.querySelector(".hinh"), kem = goc.querySelector(".kem"), gui = goc.querySelector(".gui"), tin = "";
    function tinh() {
      var r = cc.tinh(goc);
      goc.classList.toggle("co-loi", !!r.loi);
      gui.hidden = !!r.loi;
      if (r.loi) { kq.textContent = r.loi; hinh.innerHTML = ""; kem.textContent = ""; return; }
      kq.innerHTML = "<b></b> " + r.dv;
      var b = kq.querySelector("b");
      b.textContent = r.so;
      b.classList.toggle("dai", r.so.length > 7);
      hinh.innerHTML = r.hinh; kem.textContent = r.kem; tin = r.tin;
    }
    goc.addEventListener("input", function (e) {
      var cho = e.target.getAttribute("data-cho");
      if (cho) goc.querySelector("#" + cho).value = so(Number(e.target.value));
      else if (e.target.classList.contains("o-so")) {
        var keo = goc.querySelector('[data-cho="' + e.target.id + '"]'), v = Number(doc(e.target.value));
        if (isFinite(v)) keo.value = v;
      }
      tinh();
    });
    goc.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); });
    gui.addEventListener("click", function () { window.TomChep("Chào trại, tôi hỏi về tôm càng xanh toàn đực. " + tin, goc.querySelector(".da-chep")); });
    tinh();
  });
})();
