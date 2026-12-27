/* Nút "về danh sách" dùng chung cho mọi bài mới (luot/bNN/, nạp bằng thẻ script thường trong index.html). Bấm về đúng chủ đề của bài trong /tinhoc/lop-10/. */
(function () {
  var TOPIC = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 2, 9: 2, 10: 2, 11: 3, 12: 4, 13: 4, 14: 4, 15: 4, 16: 5, 17: 5, 18: 5, 19: 5, 20: 5, 21: 5, 22: 5, 23: 5, 24: 5, 25: 5, 26: 5, 27: 5, 28: 5, 29: 5, 30: 5, 31: 5, 32: 5, 33: 6, 34: 6 };
  var m = /\/b(\d\d)\/?$/.exec(location.pathname);
  if (!m || !TOPIC[+m[1]]) return;
  var a = document.createElement("a");
  a.id = "ve-ds"; /* không dùng #home: bài code đã có <div id="home"> */
  a.href = "/tinhoc/lop-10/#t" + TOPIC[+m[1]];
  a.setAttribute("aria-label", "Về danh sách bài");
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  document.body.prepend(a); /* đứng đầu thứ tự Tab */
})();
