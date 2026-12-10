/* LINH VẬT PHÓNG TO + BÓNG THOẠI TRÊN ĐẦU (dùng chung cho trang học truyền thống): hiện lời của màn, chữ hiện từng từ THEO GIỌNG ĐỌC, rồi thu nhỏ về góc dưới trái và biến mất. Chạm để bỏ qua.
   LearnTalk.show({ img, text, title, spoken }) · LearnTalk.hide(). Không tự đọc: giọng do trang gọi riêng (learn/voice.js, window.Voice). spoken: lời đọc nếu dài hơn chữ trong bóng.
   ĐỒNG BỘ: tệp mp3 (Voice.current()) → từ đang sáng theo currentTime/duration (trọng số theo độ dài từ); giọng máy / câu đọc lẫn → nhịp ước lượng nhưng chỉ chạy
   KHI ĐÃ CÓ TIẾNG; bóng ẩn sau khi giọng đọc xong (không còn ẩn theo giờ đoán sẵn). Không có giọng (tắt tiếng) sau ~1,4 s → chạy ước lượng như cũ. */
(function (root) {
  "use strict";
  var el = null, raf = 0, seq = 0;
  var V = function () { return root.Voice || null; };
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function hide() {
    stopLoop(); seq++; if (!el) return; var e = el; el = null; e.classList.add("out"); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 650);
  }
  function show(o) {
    if (!o || !o.text || !document.body) return; stopLoop(); if (el && el.parentNode) el.parentNode.removeChild(el); el = null;
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches, my = ++seq;
    el = document.createElement("div"); el.className = "ltk"; el.setAttribute("role", "status");
    var b = document.createElement("div"), m = document.createElement("img"); b.className = "tb"; m.className = "tm"; m.alt = ""; m.src = o.img || "";
    if (o.title) { var tt = document.createElement("span"); tt.className = "tt"; tt.textContent = o.title; b.appendChild(tt); }
    var ws = String(o.text).split(/\s+/).filter(Boolean), sp = ws.map(function (w) {
      var s = document.createElement("span"); s.className = "w" + (reduce ? " on" : ""); s.textContent = w; b.appendChild(s); b.appendChild(document.createTextNode(" ")); return s;
    });
    el.appendChild(b); el.appendChild(m); document.body.appendChild(el); void el.offsetWidth; el.classList.add("on"); el.addEventListener("pointerdown", hide);
    /* mốc bắt đầu của từng từ theo tỉ lệ ký tự (0..1); spoken dài hơn chữ hiển thị → phần chữ hiển thị chiếm tỉ lệ tương ứng của tệp */
    var tot = 0, at = ws.map(function (w) { var a = tot; tot += w.length + 1; return a; }).map(function (a) { return a / Math.max(1, tot); });
    var share = Math.min(1, String(o.text).length / Math.max(1, String(o.spoken || o.text).length));
    var est = Math.max(1200, o.text.length * 62), cur = -1, t0 = 0, began = 0, quiet = 0, heard = false, born = Date.now();
    var mark = function (i) { i = Math.min(sp.length - 1, i); if (i <= cur) return; for (var k = Math.max(0, cur); k <= i; k++) sp[k].classList.add("on"); if (cur >= 0) sp[cur].classList.remove("cur"); sp[i].classList.add("cur"); cur = i; };
    var idxAt = function (p) { var i = 0; while (i + 1 < at.length && at[i + 1] <= p) i++; return i; };
    function tick() {
      raf = 0; if (my !== seq || !el) return;
      var v = V(), now = Date.now(), talking = !!(v && v.speaking && v.speaking()), a = v && v.current ? v.current() : null;
      if (!began && (!v || (v.began ? (now - born > 250 && v.began()) : (talking || now - born > 1400)) || now - born > 9000)) { began = now; t0 = now; }   // chờ tiếng THẬT SỰ phát (mp3 tải xong / chờ chạm loa), tối đa 9 s   // có tiếng (hoặc chờ quá lâu: tắt tiếng) mới bắt đầu chạy chữ
      if (began) {
        if (a && a.duration && isFinite(a.duration) && !a.paused) { if (a.currentTime > 0) mark(idxAt(Math.min(1, a.currentTime / a.duration / share))); }
        else mark(idxAt((now - t0) / est));
      }
      if (talking) { heard = true; quiet = 0; } else if (!quiet) quiet = now;
      var done = heard ? !talking && now - quiet > 700 : began && now - t0 > est + 600;   // có giọng: đọc xong + lặng 0,7 s; không giọng: hết nhịp ước lượng
      if (done) { mark(sp.length - 1); return void setTimeout(function () { if (my === seq) hide(); }, 900); }
      if (now - born > 20000) return hide();   // an toàn
      raf = requestAnimationFrame(tick);
    }
    if (reduce) { setTimeout(function () { if (my === seq) hide(); }, Math.min(8000, Math.max(2400, o.text.length * 80 + 1200))); return; }
    raf = requestAnimationFrame(tick);
  }
  root.LearnTalk = { show: show, hide: hide };
})(window);
