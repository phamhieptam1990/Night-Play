/* Gói AI trên điện thoại: trang không có thanh trên và nút linh vật bị ẩn (nút Thanh toán cố định ở đáy ⇒ m-focus) ⇒ thêm nút ‹ góc trái hàng bước.
   Bước 2 → về bước 1 (nút #prev sẵn có); bước 1 → trang trước trong site, không có thì về trang chủ Ngoại Ngữ. CSS: css/m-goiai-v3.css */
(function () {
  var d = document, box = d.querySelector("main .in");
  if (!box || d.querySelector(".m-ga-back")) return;
  var b = d.createElement("button"), en = function () { return /^en/i.test(d.documentElement.lang || ""); };
  b.type = "button"; b.className = "m-ga-back";
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  function lab() { b.setAttribute("aria-label", en() ? "Back" : "Quay lại"); }
  b.addEventListener("click", function () {
    var s2 = d.getElementById("s2"), prev = d.getElementById("prev");
    if (s2 && !s2.hidden && prev) return prev.click();
    var same = d.referrer && d.referrer.indexOf(location.origin + "/") === 0 && d.referrer !== location.href;
    if (same && history.length > 1) history.back(); else location.href = en() ? "/en/ngoaingu/" : "/ngoaingu/";
  });
  lab(); box.insertBefore(b, box.firstChild);
  new MutationObserver(lab).observe(d.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
