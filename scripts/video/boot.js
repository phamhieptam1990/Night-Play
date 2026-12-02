/* Khởi động sân khấu: chọn cảnh theo ?s= và ngôn ngữ ?l=, chờ ảnh nạp xong, mở window.seek(t) cho render.js. */
(function () {
  var q = new URLSearchParams(location.search), id = q.get("s") || "toan", L = q.get("l") === "en" ? "en" : "vi";
  var sc = VID.scenes[id], root = document.getElementById("stage");
  root.dataset.s = id;
  sc.build(root, sc.T[L], VID);
  window.VIDEO = { dur: sc.dur, sfx: VID.sfx, voice: VID.voice };
  var imgs = Array.prototype.slice.call(document.images);
  window.ready = Promise.all(imgs.map(function (i) { return i.decode().catch(function () {}); }))
    .then(function () { return document.fonts.ready; }).then(function () { VID.seek(0); return true; });
  window.seek = VID.seek;
  var t = q.get("t"); if (t !== null) window.ready.then(function () { VID.seek(+t); });
})();
