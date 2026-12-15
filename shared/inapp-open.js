/* Gợi ý "Mở bằng Chrome/Safari" khi trang bị mở trong trình duyệt nhúng của app khác (Zalo, Messenger/Facebook, Instagram, TikTok, Line...).
   Lý do: trình duyệt nhúng hay chặn micro, giọng đọc, lưu đăng nhập/tiến độ. Chỉ chạy trên điện thoại; mỗi phiên hiện tối đa 1 lần (bấm "Để sau" thì thôi).
   Thử nghiệm: thêm ?inapp=1 vào link để ép hiện. Nạp từ shared/noframe.js. */
(function () {
  var ua = navigator.userAgent || "", q = /[?&]inapp=1\b/.test(location.search);
  var app = /Zalo/i.test(ua) ? "Zalo" : /FBAN|FBAV|FB_IAB|FBIOS/i.test(ua) ? "Messenger/Facebook" : /Instagram/i.test(ua) ? "Instagram"
    : /musical_ly|BytedanceWebview|TikTok/i.test(ua) ? "TikTok" : /\bLine\//i.test(ua) ? "Line" : /Twitter|Snapchat|Viber|KAKAOTALK/i.test(ua) ? "ứng dụng này" : "";
  if (!app && q) app = "ứng dụng này";
  if (!app || !/Android|iPhone|iPad|iPod/i.test(ua)) return;
  try { if (sessionStorage.getItem("np-inapp-x")) return; } catch (e) {}
  var android = /Android/i.test(ua), url = location.href, en = /^\/en\//.test(location.pathname);
  var T = en ? { h: "Open in your browser", p: "Inside " + app + " the mic, voice and saved progress may not work. Open this page in " + (android ? "Chrome" : "Safari") + " instead.",
      go: android ? "Open in Chrome" : "Open in Chrome app", cp: "Copy link", done: "Link copied", later: "Later",
      ios: "Or tap ⋯ (or the share icon) → “Open in Safari”." }
    : { h: "Mở bằng trình duyệt của máy", p: "Trong " + app + ", micro, giọng đọc và việc lưu tiến độ có thể không chạy. Hãy mở trang này bằng " + (android ? "Chrome" : "Safari") + ".",
      go: android ? "Mở bằng Chrome" : "Mở bằng app Chrome", cp: "Sao chép link", done: "Đã chép link", later: "Để sau",
      ios: "Hoặc bấm ⋯ (hoặc nút chia sẻ) → “Mở bằng Safari”." };
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function chromeUrl() {
    var u = url.replace(/^https?:\/\//, "");
    return android ? "intent://" + u + "#Intent;scheme=https;package=com.android.chrome;end" : "googlechromes://" + u;
  }
  function copy(btn) {
    var ok = function () { btn.textContent = T.done; };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(ok, fallback); return; }
    fallback();
    function fallback() {
      var t = document.createElement("textarea"); t.value = url; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); ok(); } catch (e) {} t.remove();
    }
  }
  function show() {
    var bd = document.createElement("div");
    bd.setAttribute("role", "dialog"); bd.setAttribute("aria-label", T.h);
    bd.style.cssText = "position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;background:rgba(0,0,0,.5);font:15px/1.45 system-ui,-apple-system,sans-serif";
    var btn = "display:block;width:100%;min-height:48px;margin:8px 0 0;border:0;border-radius:14px;font:700 16px system-ui,sans-serif;text-align:center;text-decoration:none;line-height:48px;cursor:pointer;box-sizing:border-box;";
    bd.innerHTML = '<div style="width:100%;box-sizing:border-box;padding:18px 16px calc(16px + env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:#fff;color:#14213d">' +
      '<h2 style="margin:0 0 6px;font-size:18px">' + esc(T.h) + '</h2><p style="margin:0 0 8px;color:#445">' + esc(T.p) + '</p>' +
      '<a id="npIaGo" href="' + chromeUrl() + '" style="' + btn + 'background:#1f6fd1;color:#fff">' + esc(T.go) + '</a>' +
      '<button id="npIaCp" type="button" style="' + btn + 'background:#e8eefc;color:#14213d">' + esc(T.cp) + '</button>' +
      (android ? "" : '<p style="margin:10px 0 0;font-size:13.5px;color:#556">' + esc(T.ios) + '</p>') +
      '<button id="npIaX" type="button" style="' + btn + 'background:none;color:#556;font-weight:600">' + esc(T.later) + '</button></div>';
    document.body.appendChild(bd);
    bd.querySelector("#npIaCp").onclick = function () { copy(this); };
    bd.querySelector("#npIaX").onclick = function () { try { sessionStorage.setItem("np-inapp-x", "1"); } catch (e) {} bd.remove(); };
  }
  if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();
