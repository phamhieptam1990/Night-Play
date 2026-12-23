/* Trang 404: đếm ngược 8 giây rồi về trang chủ; bấm/chạm bất kỳ nút nào thì huỷ đếm. Giữ mã 404 ở máy chủ (không redirect giả) để công cụ tìm kiếm không lập chỉ mục địa chỉ sai. */
(function () {
  var n = 8, el = document.getElementById("nfN"), t = setInterval(function () {
    n--; if (el) el.textContent = n;
    if (n <= 0) { clearInterval(t); location.replace(/^\/en(\/|$)/.test(location.pathname) ? "/en/" : "/"); }
  }, 1000);
  addEventListener("pointerdown", function () { clearInterval(t); });
})();
