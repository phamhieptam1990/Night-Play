/* Khởi động sân khấu social: đọc ?m= (open|end|cap|bg|mask) và ?d= (JSON dữ liệu thẻ), dựng cảnh, mở window.seek(t) và window.ready. */
(function () {
  var q = new URLSearchParams(location.search), m = q.get("m") || "bg", d = JSON.parse(q.get("d") || "{}"), root = document.getElementById("stage");
  var th = d.theme || {};
  ["c1", "c2", "ac", "ac2"].forEach(function (k) { if (th[k]) root.style.setProperty("--" + k, th[k]); });
  VID.cards[m](root, d, VID);
  var imgs = Array.prototype.slice.call(document.images);
  window.ready = Promise.all(imgs.map(function (i) { return i.decode().catch(function () {}); }))
    .then(function () { return document.fonts.ready; }).then(function () { VID.seek(0); return true; });
  window.seek = VID.seek;
})();
