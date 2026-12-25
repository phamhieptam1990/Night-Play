/* Chú thích bộ phận kiểu phim tài liệu (trang chủ): chấm loang tại bộ phận, đường chỉ gập một góc, tên lớn và một câu. Không hộp, không đè lên tôm. */
(function () {
  "use strict";
  var BO_PHAN = {
    chuy: ["Chuỳ", "Mũi nhọn có răng cưa trước đầu, giúp tôm tự vệ."], rau: ["Râu", "Dò đường và đánh hơi tìm mồi."],
    mat: ["Mắt", "Mắt kép có cuống, nhìn được rộng."], giap: ["Giáp đầu ngực", "Vỏ cứng che đầu và mang."],
    cang: ["Càng", "Gắp mồi, giữ chỗ. Tôm đực càng dài."], "chan-bo": ["Chân bò", "Đi trên đáy ao."],
    "chan-boi": ["Chân bơi", "Quạt nước để bơi. Tôm mẹ ôm trứng ở đây."], duoi: ["Đuôi quạt", "Búng mạnh để vọt lùi khi gặp nguy."]
  };
  var IDS = Object.keys(BO_PHAN);
  var it = matchMedia("(prefers-reduced-motion: reduce)");

  window.TomChuThich = function (phim, san) {
    var o = phim.querySelector(".bo-phan"), svg = o.querySelector("svg"), net = svg.querySelector("polyline"), moc = o.querySelector(".bp-moc");
    var chu = o.querySelector(".bp-chu"), ten = o.querySelector(".bp-ten"), cau = o.querySelector(".bp-cau"), doc = o.querySelector("[role=status]"), ds = o.querySelector(".bp-ds");
    var canh = null, dang = null, cuoi = null, khung = 0, hen = 0, ben = null;
    ds.setAttribute("aria-label", "Chọn bộ phận bằng bàn phím");
    ds.innerHTML = IDS.map(function (id) { return '<button type="button" data-bp="' + id + '">' + BO_PHAN[id][0] + "</button>"; }).join("");

    /* bám theo tôm mỗi khung hình */
    function dat() {
      var W = san.clientWidth, H = san.clientHeight, doc_ = H > W;
      var v = canh && canh.viTri ? canh.viTri(dang) : null;
      if (v && (v.hien || v.x || v.y)) cuoi = v;
      var a = cuoi;
      if (!a) return;
      var hop = canh && canh.danKhung ? canh.danKhung() : null;
      if (!hop) hop = { x: a.x - 40, y: a.y - 40, w: 80, h: 80 };
      /* chữ ở phía gần bộ phận (trên hoặc dưới thân) để đường chỉ đi ra ngoài, không cắt ngang tôm; giữ phía đã chọn cho chữ khỏi nhảy */
      var dau = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dau-cao")) || 0) * 16 + 12;
      var w = chu.offsetWidth, h = chu.offsetHeight, x, y;
      var trenCho = hop.y - dau, duoiCho = H - (hop.y + hop.h);
      if (!ben) {
        var muon = a.y < hop.y + hop.h * .48 ? "tren" : "duoi";
        if (doc_) ben = muon === "tren" && trenCho >= h * .7 ? "tren" : "duoi";
        else ben = (muon === "tren" ? trenCho : duoiCho) >= h + 20 ? muon : trenCho > duoiCho ? "tren" : "duoi";
      }
      o.classList.toggle("o-tren", doc_ && ben === "tren");
      if (doc_) {
        chu.style.transform = "";
        x = chu.offsetLeft;
        y = chu.offsetTop;
      } else {
        var cot = phim.querySelectorAll(".chang .chu")[Math.round(Number(phim.dataset.chang) || 0)];
        var trai = (cot ? cot.getBoundingClientRect().right : W * .46) + 16;
        x = Math.max(trai, Math.min(W - w - 24, a.x - w / 2));
        y = ben === "tren" ? Math.max(dau, Math.min(hop.y - h - 24, a.y - h - 60)) : Math.min(H - h - 12, Math.max(hop.y + hop.h + 24, a.y + 60));
        chu.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
      }
      /* đường chỉ: từ chấm xiên tới mép chữ rồi gạch ngắn dọc theo mép */
      var mep = ben === "tren" ? y + h + 6 : y - 6, gx = Math.max(x + 1, Math.min(x + w - 1, a.x));
      var diem = [[a.x, a.y], [gx, mep], [gx > x + w / 2 ? Math.max(x, gx - 120) : Math.min(x + w, gx + 120), mep]];
      moc.style.transform = "translate(" + a.x + "px," + a.y + "px)";
      net.setAttribute("points", diem.map(function (d) { return d[0].toFixed(1) + "," + d[1].toFixed(1); }).join(" "));
    }
    function vong() { if (!dang) return; dat(); khung = requestAnimationFrame(vong); }
    function cho() { clearTimeout(hen); if (!ds.contains(document.activeElement)) hen = setTimeout(dong, 12000); }

    function mo(d, c) {
      var t = BO_PHAN[d && d.id];
      if (!t) return dong();
      canh = c || canh;
      cancelAnimationFrame(khung);
      dang = d.id; ben = null; cuoi = { x: d.x, y: d.y };
      ten.textContent = t[0]; cau.textContent = t[1];
      doc.textContent = t[0] + ". " + t[1];
      [].forEach.call(ds.children, function (b) { b.setAttribute("aria-pressed", b.dataset.bp === dang); });
      o.hidden = false;
      phim.classList.add("dang-chi");
      if (canh && canh.highlight) canh.highlight(dang);
      o.classList.remove("ve"); void o.offsetWidth; o.classList.add("ve");
      vong();
      cho();
    }
    function dong() {
      if (!dang) return;
      dang = null;
      cancelAnimationFrame(khung);
      clearTimeout(hen);
      o.hidden = true;
      phim.classList.remove("dang-chi");
      if (canh && canh.highlight) canh.highlight(null);
    }
    function chuyen(id) {
      /* gọi được cả khi chưa chạm lần nào (bàn phím, bài kiểm): chưa có điểm cũ thì tạm chỉ vào giữa thân tôm */
      var v = canh && canh.viTri ? canh.viTri(id) : null;
      var a = v && (v.hien || v.x || v.y) ? v : cuoi || { x: san.clientWidth * .6, y: san.clientHeight * .4 };
      mo({ id: id, x: a.x, y: a.y }, canh);
    }
    var moTu = null;   /* nút đã mở bằng bàn phím, đóng thì trả focus về */
    function ban(nut) {
      moTu = nut;
      var mo_ = function () { chuyen("cang"); ten.focus({ preventScroll: true }); }, lech = san.getBoundingClientRect().top;
      if (lech > -1) return mo_();
      /* đã cuộn quá phim: kéo khung phim về trọn màn rồi mới mở (cuộn thì chú thích tự đóng) */
      scrollBy({ top: lech, behavior: "instant" });
      setTimeout(mo_, 120);
    }
    /* bàn phím, máy đọc màn hình: các nút ẩn khỏi mắt, focus tới nút nào thì chú thích chỉ đúng bộ phận đó */
    ds.addEventListener("focusin", function (e) { if (e.target.dataset.bp !== dang) chuyen(e.target.dataset.bp); cho(); });
    ds.addEventListener("click", function (e) { var t = e.target.closest("button"); if (t) chuyen(t.dataset.bp); });
    /* chạm ra ngoài (chữ, nút, phần khác của trang) thì tắt; chạm trên khung 3D do canvas tự xử */
    document.addEventListener("click", function (e) { if (dang && e.target !== san.querySelector("canvas") && !o.contains(e.target) && !e.target.closest("[data-ten-bp]")) dong(); });
    o.addEventListener("pointermove", cho, { passive: true });
    addEventListener("keydown", function (e) { if (e.key !== "Escape" || !dang) return; dong(); if (moTu) moTu.focus({ preventScroll: true }); moTu = null; });

    /* gợi ý: vài chấm sáng nhấp nháy một lần trên thân tôm khi 3D sẵn sàng */
    function goiY(c) {
      canh = c;
      if (it.matches || !c.viTri) return;
      var cham = ["mat", "cang", "duoi"].map(function (id) { var e = document.createElement("i"); e.className = "bp-goi"; e.hidden = true; san.appendChild(e); return { id: id, e: e }; });
      var bd = 0, cho_ = performance.now();
      (function theo(t) {
        var co = false;
        cham.forEach(function (x) {
          var v = c.viTri(x.id);
          x.e.hidden = !v.hien;
          if (v.hien) { co = true; x.e.style.translate = v.x + "px " + v.y + "px"; }
        });
        if (co && !bd) { bd = t; cham.forEach(function (x) { x.e.classList.add("nhay"); }); }
        if (bd ? t - bd < 2600 : t - cho_ < 8000) requestAnimationFrame(theo);
        else cham.forEach(function (x) { x.e.remove(); });
      })(cho_);
    }

    /* chạm vùng nước (không trúng tôm) thì đóng */
    var xuong = null, trung = 0;
    var canvas = san.querySelector("canvas");
    canvas.addEventListener("pointerdown", function (e) { xuong = [e.clientX, e.clientY]; }, { passive: true });
    canvas.addEventListener("click", function (e) {
      if (xuong && Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) < 10 && performance.now() - trung > 80) dong();
    });
    return { mo: function (d, c) { trung = performance.now(); mo(d, c); }, dong: dong, goiY: goiY, ban: ban, ids: IDS };
  };
})();
