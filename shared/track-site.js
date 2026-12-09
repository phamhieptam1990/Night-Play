/* Đếm 1 lượt mở trang cho một site (ẩn danh, qua shared/track.js). Dùng: <script src="/shared/track.js"></script><script src="/shared/track-site.js" data-site="ngoaingu"></script> */
(function () {
  var s = document.currentScript, site = s && s.getAttribute("data-site");
  if (site && window.Track) window.Track.view(site);
})();
