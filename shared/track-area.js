/* Đếm lượt mở Khám Phá Vũ Trụ / Titanic / Rubik (ẩn danh, qua shared/track.js). Trang chính của mảng = lượt "app"; trang hướng dẫn SEO = view kèm "seo-<slug>".
   Tự nhận mảng từ đường dẫn (/vu-tru/, /titanic/, /rubik/, có thể có tiền tố /en/). Lỗi mạng / DNT: im lặng. */
(function () {
  var m = /^\/(?:en\/)?(vu-tru|titanic|rubik)\/([^\/]*)/.exec(location.pathname); if (!m) return;
  var site = { "vu-tru": "vutru", titanic: "titanic", rubik: "rubik" }[m[1]];
  var slug = m[2].toLowerCase().replace(/\.html$/, "").replace(/[^a-z0-9_-]/g, "-").slice(0, 34);
  var page = slug && slug !== "index" ? "seo-" + slug : "";
  function go() { try { window.Track.view(site, page); } catch (e) {} }
  if (window.Track) return go();
  var s = document.createElement("script"); s.src = "/shared/track.js"; s.onload = go; document.head.appendChild(s);
})();
