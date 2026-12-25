/* Chọn màu trang: bốn bộ ở css/mau.css. Đặt data-mau, lưu "tom-mau", phát "doi-mau", đổi ảnh có nước theo bộ.
   data-mau được đặt sẵn bằng đoạn script trong <head> (khung.js) nên không chớp màu. */
(function () {
  "use strict";
  var GOC = "/tomgionghuyhoang/img/", KHOA = "tom-mau", h = document.documentElement;
  var hop = function (id) { return /^(duong|ngoc|la|dem)$/.test(id) ? id : "duong"; };
  /* data-canh, data-kit: những bộ đã đủ ảnh (build.js dò tệp); bộ chưa có thì dùng ảnh cũ */
  var coAnh = function (loai, id) { return (" " + (h.dataset[loai] || "") + " ").indexOf(" " + id + " ") >= 0; };
  var canh = function (n, huong) { var m = h.dataset.mau; return GOC + (coAnh("canh", m) ? "canh/" + m + "/" : "") + "canh-" + n + "-" + huong + ".webp"; };

  function doiAnh() {
    var m = h.dataset.mau, thu = GOC + "kit/" + (coAnh("kit", m) ? m + "/" : "");
    var thay = function (s) { return s.replace(/\/tomgionghuyhoang\/img\/kit\/(?:(?:duong|ngoc|la|dem)\/)?/g, thu); };
    [].forEach.call(document.querySelectorAll("img[data-phim]"), function (a) { if (a.getAttribute("src") !== canh(a.dataset.phim, "ngang")) a.setAttribute("src", canh(a.dataset.phim, "ngang")); });
    [].forEach.call(document.querySelectorAll("img[data-benh]"), function (a) {
      var moi = GOC + "canh/" + (m !== "duong" && coAnh("canh", m) ? m + "/" : "") + "benh-" + a.dataset.benh + ".webp";
      if (a.getAttribute("src") !== moi) a.setAttribute("src", moi);
    });
    [].forEach.call(document.querySelectorAll("img[data-anh-mau]"), function (a) {
      var moi = thay(a.getAttribute("src"));
      if (moi === a.getAttribute("src")) return;
      if (a.hasAttribute("srcset")) a.setAttribute("srcset", thay(a.getAttribute("srcset")));
      a.setAttribute("src", moi);
    });
  }
  function hien() {
    var m = h.dataset.mau, meta = document.querySelector('meta[name="theme-color"]');
    [].forEach.call(document.querySelectorAll(".bm input"), function (i) { i.checked = i.value === m; });
    if (meta) meta.content = getComputedStyle(h).getPropertyValue("--sau").trim();
    doiAnh();
  }
  function dat(id, luu) {
    id = hop(id);
    if (luu) try { localStorage.setItem(KHOA, id); } catch (e) {}
    if (id === h.dataset.mau) return;
    h.dataset.mau = id;
    hien();
    dispatchEvent(new CustomEvent("doi-mau", { detail: id }));
  }
  window.TomMau = { dat: function (id) { dat(id, true); }, canh: canh };

  addEventListener("change", function (e) { if (e.target.closest && e.target.closest(".bm")) dat(e.target.value, true); });
  addEventListener("storage", function (e) { if (e.key === KHOA || e.key === null) dat(e.newValue, false); });
  /* trang quay lại từ bộ nhớ "lùi/tiến" của trình duyệt: đọc lại lựa chọn */
  addEventListener("pageshow", function (e) { if (e.persisted) try { dat(localStorage.getItem(KHOA), false); } catch (x) {} });
  /* bảng chọn: <details> lo mở; thêm tự đóng khi chọn xong, Esc, bấm ra ngoài, rời bằng phím Tab */
  var bang = [].slice.call(document.querySelectorAll("details.bm"));
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") bang.forEach(function (d) { if (d.open) { d.open = false; d.querySelector("summary").focus(); } });
  });
  addEventListener("click", function (e) { bang.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; }); });
  bang.forEach(function (d) {
    var hen = 0;
    /* chuột, chạm (kể cả bấm lại màu đang chọn): để thấy dấu chọn một chút rồi đóng. Phím mũi tên cũng phát click nhưng detail = 0: không đóng */
    d.addEventListener("click", function (e) {
      if (e.target.closest("summary")) return clearTimeout(hen);
      if (e.target.type !== "radio" || !e.detail) return;
      clearTimeout(hen);
      hen = setTimeout(function () {
        if (d.contains(document.activeElement)) d.querySelector("summary").focus({ preventScroll: true });
        d.open = false;
      }, 200);
    });
    d.addEventListener("toggle", function () { if (!d.open) clearTimeout(hen); });
    /* bàn phím: Enter hoặc Space là chọn xong */
    d.addEventListener("keydown", function (e) {
      if (e.target.type !== "radio" || (e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault();
      e.target.checked = true;
      dat(e.target.value, true);
      d.querySelector("summary").focus();
      d.open = false;
    });
    d.addEventListener("focusout", function (e) { if (e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false; });
  });
  hien();
})();
