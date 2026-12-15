/* Chống nhúng iframe từ domain khác (lớp dự phòng; lớp chính là tiêu đề frame-ancestors 'self' + X-Frame-Options, xem scripts/build.js, netlify.toml).
   Chỉ che khi THẬT SỰ nằm trong khung của trang KHÁC origin; mở trực tiếp (Zalo, Messenger...) hoặc nhúng cùng origin thì không ảnh hưởng. Dùng cho các trang không nạp shared/guard.js. */
(function () {
  if (window.top === window || location.protocol === "file:") return;
  var foreign = false;
  try { void window.parent.location.href; void window.top.location.href; } catch (e) { foreign = true; }
  if (!foreign) return;
  var url = location.href;
  try { window.stop(); } catch (e) {}
  document.documentElement.innerHTML = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>nightplay.vn</title></head>' +
    '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0b1a;color:#fff;font:16px/1.4 system-ui,sans-serif;text-align:center">' +
    '<div style="padding:0 16px;max-width:360px"><p style="margin:0 0 14px">Trang này chỉ xem được trên trang chính thức.<br><small style="opacity:.7">This page can only be viewed on the official site.</small></p>' +
    '<a id="npOpen" target="_blank" rel="noopener" style="display:inline-block;min-height:44px;line-height:44px;padding:0 24px;border-radius:22px;background:#ffd23f;color:#1a1a2e;font-weight:700;text-decoration:none">Mở nightplay.vn</a></div></body>';
  var a = document.getElementById("npOpen"); if (a) a.href = url;
  throw new Error("np-embed-blocked");
})();
/* gợi ý mở bằng Chrome/Safari khi đang trong trình duyệt nhúng của Zalo/Messenger/... (shared/inapp-open.js) */
(function () { var s = document.createElement("script"); s.src = "/shared/inapp-open.js"; s.async = true; (document.head || document.documentElement).appendChild(s); })();
/* đăng ký service worker để Ngoại Ngữ dùng được khi mất mạng (shared/offline.js; danh sách tải sẵn: ngoaingu/shell.json) */
(function () { var s = document.createElement("script"); s.src = "/shared/offline.js"; s.defer = true; (document.head || document.documentElement).appendChild(s); })();
