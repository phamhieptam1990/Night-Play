/* Nút ← (#back): có trang trước trong tab thì lùi về đó; mở thẳng thì dùng href chỉ định.
   Không dò document.referrer vì máy chủ đặt Referrer-Policy: no-referrer. */
(function () {
  var b = document.getElementById("back");
  if (!b) return;
  b.addEventListener("click", function (e) {
    if (history.length <= 1) return;
    e.preventDefault();
    history.back();
  });
})();
