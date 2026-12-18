/* Mạng CHẬP CHỜN → hỏi người dùng có muốn dùng chế độ OFFLINE (chỉ dùng bài/tệp đã lưu, không chờ mạng) không.
   Phát hiện: (1) service worker báo {np:"flaky"} khi ≥2 tệp phải rơi về bản lưu vì mạng quá chậm trong 40 s; (2) navigator.connection 2g / rtt > 1,5 s / saveData.
   Chọn offline: sessionStorage ng-offline = "1" + báo SW {np:"offline", on:true} (SW trả bản lưu NGAY, không chờ mạng); hiện viên thuốc "Đang offline · Bật lại mạng" để thoát.
   Chọn online / đóng: không hỏi lại trong 10 phút (sessionStorage ng-flaky-skip). Popup là thẻ nổi dưới (vùng ngón cái), không chặn thao tác. Tự nạp từ các trang Ngoại Ngữ. */
(function () {
  if (!("serviceWorker" in navigator) || window.__ngFlaky) return;
  window.__ngFlaky = 1;
  var vi = !/^en/i.test(document.documentElement.lang || "vi"), SK = "ng-offline", SKIP = "ng-flaky-skip", box;
  var T = vi ? { h: "Mạng đang chập chờn", d: "Dùng chế độ offline để mở nhanh các bài đã lưu, không phải chờ mạng. Phần cần mạng (AI, đăng nhập) sẽ tạm không dùng được.", on: "Dùng offline", no: "Tiếp tục online", mh: "Chế độ offline", off: "Đang offline", go: "Bật online", dict: "Tra từ" }
    : { h: "Your connection is unstable", d: "Use offline mode to open saved lessons fast without waiting. Features that need the network (AI, sign-in) pause for now.", on: "Go offline", no: "Stay online", mh: "Offline mode", off: "Offline", go: "Go online", dict: "Look up a word" };
  var get = function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} };
  var tell = function (on) { try { var w = navigator.serviceWorker.controller; if (w) w.postMessage({ np: "offline", on: !!on }); } catch (e) {} };
  var css = function (el, s) { el.style.cssText = s; return el; };
  var btn = function (txt, main) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = txt;
    return css(b, "flex:1 1 0;min-height:44px;padding:8px 12px;border-radius:14px;font:700 15px/1.2 var(--font,system-ui,sans-serif);cursor:pointer;border:2px solid var(--accent,#6d4dff);" +
      (main ? "background:var(--accent-deep,#4b2fd6);color:#fff;" : "background:transparent;color:var(--ink,#1b1740);")), b;
  };
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }
  /* offline: linh vật chuyển XÁM (html.ng-offline: nút nổi #m-dict-btn + vật thể hero), không bong bóng/chữ. Thoát: khi mạng báo "online" lại sẽ hỏi bật lại (ask) */
  function paintGray(on) {
    var de = document.documentElement; de.classList.toggle("ng-offline", !!on);
    if (on && !document.getElementById("ng-offline-css")) {
      var st = document.createElement("style"); st.id = "ng-offline-css";
      st.textContent = "html.ng-offline :is(#m-dict-btn img,.pn-hero,.m-me-buddy img){filter:grayscale(1) brightness(.9);opacity:.75;transition:filter .3s,opacity .3s}";
      document.head.appendChild(st);
    }
  }
  /* API cho menu linh vật (js/m-nav.js hiện hàng "Bật online" khi đang offline) */
  function setOff(on) {
    if (on) { set(SK, "1"); tell(true); } else { set(SK, null); tell(false); }
    paintGray(on); window.dispatchEvent(new Event("ng-offline"));
  }
  window.ngNet = { off: function () { return get(SK) === "1"; }, goOnline: function () { setOff(false); }, set: setOff, text: { t: vi ? "Kết nối" : "Connection", on: "Online", off: "Offline" } };
  /* web (máy tính): hàng "Kết nối: Online | Offline" trong popup "Aa" (.fs-pop, cùng kiểu .cb-row như 'Giọng thật'); mobile: hàng trong sheet Tôi (m-me-set.js) */
  function buildRow() {
    var pop = window.ngFsMore && ngFsMore(); if (!pop || pop.querySelector(".nt-row")) return;
    var w = document.createElement("div"); w.className = "cb-row rv-row nt-row"; w.setAttribute("role", "radiogroup"); w.setAttribute("aria-label", ngNet.text.t);
    w.innerHTML = "<b></b>"; w.firstChild.textContent = ngNet.text.t;
    [[false, ngNet.text.on], [true, ngNet.text.off]].forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.dataset.v = o[0]; b.textContent = o[1];
      b.addEventListener("click", function (e) { e.stopPropagation(); setOff(o[0]); });
      w.appendChild(b);
    });
    var paint = function () { [].forEach.call(w.querySelectorAll("button"), function (b) { b.setAttribute("aria-checked", String(b.dataset.v === String(ngNet.off()))); }); };
    window.addEventListener("ng-offline", paint); paint(); pop.appendChild(w);
  }
  document.addEventListener("DOMContentLoaded", function () { setTimeout(buildRow, 80); });
  function ask() {
    if (box || !document.body || get(SK) === "1" || Number(get(SKIP) || 0) > Date.now()) return;
    box = document.createElement("div"); box.setAttribute("role", "dialog"); box.setAttribute("aria-live", "polite"); box.setAttribute("aria-label", T.h);
    css(box, "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483000;max-width:440px;margin:0 auto;padding:14px;border-radius:18px;background:var(--panel,#fff);color:var(--ink,#1b1740);border:1px solid var(--line,#d9d2ee);box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 14px/1.4 var(--font,system-ui,sans-serif)");
    var h = css(document.createElement("b"), "display:block;font-size:16px;margin-bottom:4px"), p = css(document.createElement("p"), "margin:0 0 12px"), row = css(document.createElement("div"), "display:flex;gap:8px");
    h.textContent = T.h; p.textContent = T.d;
    var on = btn(T.on, true), no = btn(T.no, false);
    on.onclick = function () { set(SK, "1"); tell(true); paintGray(true); close(); };
    no.onclick = function () { set(SKIP, String(Date.now() + 600000)); close(); };
    row.append(on, no); box.append(h, p, row); document.body.appendChild(box);
  }
  var slow = function () { var c = navigator.connection; return !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || "") || c.rtt > 1500)); };
  navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.np === "flaky") ask(); });
  var c = navigator.connection; if (c && c.addEventListener) c.addEventListener("change", function () { if (slow()) ask(); });
  function init() { if (get(SK) === "1") { tell(true); paintGray(true); } else if (slow()) setTimeout(ask, 1500); }
  navigator.serviceWorker.addEventListener("controllerchange", function () { if (get(SK) === "1") tell(true); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
