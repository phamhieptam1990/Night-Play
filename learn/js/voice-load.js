/* Nạp trước giọng của bài, hiện NGAY TRÊN MÀN BẬT LOA chung (#spkGate): vòng tròn tiến độ chạy quanh linh vật + dòng "Đang chuẩn bị giọng đọc…".
   Nút 🔊 bị khoá trong lúc tải (đến khi clip đầu sẵn sàng, tối đa 25 giây); nút 🔇 "học không cần tiếng" vẫn bấm được. Không có màn bật loa (đã bật/lớp 4–5) thì chỉ nạp ngầm. Nạp sau voice-prefetch.js. */
(function (root) {
  "use strict";
  var C = 277;   /* chu vi vòng tròn r=44 */
  function mount() {
    var g = document.getElementById("spkGate"), mi = document.getElementById("sgMi"), on = document.getElementById("sgOn");
    var svg = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="vlg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#ff9a3d"/><stop offset="1" stop-color="#ff4f9a"/></linearGradient></defs><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44"/></svg>';
    if (!g || g.hidden || !mi) {   /* màn bật loa chung của game (shared/play-sound.js): không có linh vật → vòng chạy quanh NÚT LOA, đặt tuyệt đối để không xô bố cục */
      g = document.querySelector(".psg"); on = g && g.querySelector(".psg-b"); if (!g || !on) return null;
      var r = on.getBoundingClientRect(), gr = g.getBoundingClientRect(), pad = 18, a = document.createElement("div"); a.className = "vl-wrap vl-abs spin"; a.innerHTML = svg;
      a.style.cssText = "position:absolute;pointer-events:none;left:" + (r.left - gr.left - pad) + "px;top:" + (r.top - gr.top - pad) + "px;width:" + (r.width + pad * 2) + "px;height:" + (r.height + pad * 2) + "px";
      g.appendChild(a); on.disabled = true; on.setAttribute("aria-busy", "true"); return { w: a, t: { remove: function () {} }, fg: a.querySelector(".fg"), on: on };
    }
    if (!mi.parentNode) return null;
    var w = document.createElement("div"); w.className = "vl-wrap spin";
    w.innerHTML = svg;
    mi.parentNode.insertBefore(w, mi); w.appendChild(mi);
    if (on) { on.disabled = true; on.setAttribute("aria-busy", "true"); }
    var t = document.createElement("p"); t.className = "vl-t"; t.setAttribute("role", "status"); t.textContent = "Đang chuẩn bị giọng đọc…";
    w.parentNode.insertBefore(t, w.nextSibling); return { w: w, t: t, fg: w.querySelector(".fg"), on: on };
  }
  /* KHOÁ nút bật loa ngay khi trang dựng xong (trước cả lúc watch chạy); không ai gọi watch trong 4 giây thì mở lại để khỏi kẹt */
  var pre = null, watching = false;
  function lockEarly() {
    var b = document.getElementById("sgOn"), g = document.getElementById("spkGate"); if (!b || !g || g.hidden || b.disabled) return;
    pre = b; b.disabled = true; b.setAttribute("aria-busy", "true");
    setTimeout(function () { if (!watching && pre) { pre.disabled = false; pre.removeAttribute("aria-busy"); } }, 4000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lockEarly); else lockEarly();
  root.VoiceLoad = {
    watch: function (items, label) {   /* items: mảng lời {t,l} hoặc TÊN NHÓM (chuỗi) trong warm.json */
      var V = root.Voice; if (!V || !V.prefetch) return; watching = true;
      var ui = null, over = false;
      var early = document.getElementById("sgOn") || document.querySelector(".psg-b");   /* KHOÁ nút loa NGAY (không đợi 250 ms vẽ vòng): bé không bấm lọt vào lúc chưa tải */
      if (early && (early === pre || (!early.disabled && !early.closest("[hidden]")))) { early.disabled = true; early.setAttribute("aria-busy", "true"); } else early = null;
      var t1 = setTimeout(function () { if (over) return; ui = mount(); if (ui && label) ui.t.textContent = label; if (ui) setTimeout(close, 25000); }, 250);   /* mở loa ngay khi có clip đầu (không chờ hết), tối đa 25 giây */
      var close = function () { if (over) return; over = true; clearTimeout(t1); if (early) { early.disabled = false; early.removeAttribute("aria-busy"); } if (!ui) return; ui.w.classList.add("done"); ui.t.remove(); if (ui.on) { ui.on.disabled = false; ui.on.removeAttribute("aria-busy"); } };
      var pf = typeof items === "string" ? function (o) { return V.prefetchGroup(items, o); } : function (o) { return V.prefetch(items, o); };
      pf({ arm: true, conc: 4, concFn: function () { return over ? 2 : 4; }, timeout: 120000, onProgress: function (n, tot) {   /* mở loa ngay khi clip đầu sẵn sàng; phần còn lại tải ngầm 2 luồng để clip bé bấm không bị chen băng thông */
        var need = Math.min(tot, 1); if (n >= need) { var ar = V.armReady ? V.armReady() : null; return ar && ar.then ? ar.then(close, close) : close(); }   /* mở loa khi clip đầu đã sẵn sàng phát (đã nạp vào phần tử âm thanh) */
        if (!ui || !tot) return; ui.w.classList.remove("spin"); ui.fg.style.strokeDashoffset = String(C * (1 - n / need));
      } }).then(close, close);
    }
  };
})(window);
