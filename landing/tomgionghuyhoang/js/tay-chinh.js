/* Tay chỉnh dùng chung cho các công cụ tính: mỗi đại lượng một hàng gồm nhãn, nút −, số (chạm để gõ), nút +, thanh kéo. */
(function () {
  "use strict";
  var so = function (n) { return n.toLocaleString("vi-VN", { maximumFractionDigits: 1 }); };
  var sach = function (s) { return String(s).trim().replace(/\s/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."); };

  function hang(l, val, tien) {
    var x = Number(val), id = (tien || "tc") + "-" + l.id;
    return '<div class="tn-hang" data-luong="' + l.id + '"><label for="' + id + '">' + l.nhan + "<small data-ghi></small></label>" +
      '<span class="tn-buoc"><button type="button" data-b="-1" aria-label="Bớt ' + l.nhan + '">−</button>' +
      '<input id="' + id + '" class="tn-go" type="text" inputmode="numeric" autocomplete="off" value="' + (isFinite(x) ? so(x) : val) + '">' +
      '<button type="button" data-b="1" aria-label="Thêm ' + l.nhan + '">+</button></span>' +
      '<input type="range" min="' + l.min + '" max="' + l.max + '" step="' + l.buoc + '" value="' + (isFinite(x) ? x : l.min) + '" aria-label="Kéo chọn ' + l.nhan + '"></div>';
  }
  /* đặt lại một hàng theo giá trị mới */
  function dat(form, id, v) {
    var h = form.querySelector('[data-luong="' + id + '"]');
    h.querySelector(".tn-go").value = so(Number(v));
    h.querySelector("[type=range]").value = v;
  }
  /* ch: { luong: () => danh sách đại lượng, giaTri: () => đối tượng giá trị, doi: () => tính lại } */
  function gan(form, ch) {
    var tim = function (el) {
      var id = el.closest("[data-luong]").getAttribute("data-luong");
      return ch.luong().filter(function (l) { return l.id === id; })[0];
    };
    form.addEventListener("input", function (e) {
      var t = e.target, v = ch.giaTri();
      if (t.type === "radio") v[t.name] = t.value;
      else {
        var l = tim(t), h = t.closest("[data-luong]");
        if (t.type === "range") { v[l.id] = t.value; h.querySelector(".tn-go").value = so(Number(t.value)); }
        /* đại lượng lớn: dấu chấm luôn là phân nhóm nghìn, kể cả khi đang sửa dở "50.00" */
        else { v[l.id] = sach(l.max >= 1000 ? t.value.replace(/\./g, "") : t.value); var n = Number(v[l.id]); if (v[l.id] !== "" && isFinite(n)) h.querySelector("[type=range]").value = n; }
      }
      ch.doi();
    });
    form.addEventListener("click", function (e) {
      var b = e.target.closest("[data-b]");
      if (!b) return;
      var l = tim(b), v = ch.giaTri(), x = Number(v[l.id]), len = Number(b.getAttribute("data-b"));
      if (!isFinite(x) || v[l.id] === "") x = l.val;
      /* bấm thì nhảy tới bậc tròn kế tiếp */
      x = len > 0 ? (Math.floor(x / l.buoc) + 1) * l.buoc : (Math.ceil(x / l.buoc) - 1) * l.buoc;
      x = Math.max(l.min, Math.min(l.max, x));
      v[l.id] = String(x);
      dat(form, l.id, x);
      ch.doi();
    });
    /* chạm vào số là bôi đen hết, gõ đè luôn */
    form.addEventListener("focusin", function (e) { var t = e.target; if (t.classList.contains("tn-go")) setTimeout(function () { t.select(); }, 0); });
    /* rời ô số thì viết lại cho gọn (200000 thành 200.000) */
    form.addEventListener("focusout", function (e) { var t = e.target, n; if (!t.classList.contains("tn-go")) return; n = Number(ch.giaTri()[t.closest("[data-luong]").getAttribute("data-luong")]); if (t.value !== "" && isFinite(n)) t.value = so(n); });
    form.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.classList.contains("tn-go")) e.target.blur(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
  }
  /* dòng chú nhỏ cạnh nhãn, ví dụ nhiệt độ giữ mát cạnh giờ đi đường */
  function ghi(form, ds) {
    [].forEach.call(form.querySelectorAll("[data-luong]"), function (h) { h.querySelector("[data-ghi]").textContent = (ds && ds[h.getAttribute("data-luong")]) || ""; });
  }
  window.TomTay = { hang: hang, gan: gan, dat: dat, ghi: ghi };
})();
