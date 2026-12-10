/* Nạp trước giọng của bài, hiện NGAY TRÊN MÀN BẬT LOA chung (#spkGate): vòng tròn tiến độ chạy quanh linh vật + dòng "Đang chuẩn bị giọng đọc…".
   Nút 🔊 bị khoá trong lúc tải (tối đa 8 giây); nút 🔇 "học không cần tiếng" vẫn bấm được. Không có màn bật loa (đã bật/lớp 4–5) thì chỉ nạp ngầm. Nạp sau voice-prefetch.js. */
(function (root) {
  "use strict";
  var C = 289;   /* chu vi vòng tròn r=46 */
  function mount() {
    var g = document.getElementById("spkGate"), mi = document.getElementById("sgMi"); if (!g || g.hidden || !mi || !mi.parentNode) return null;
    var w = document.createElement("div"); w.className = "vl-wrap spin";
    w.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="46"/><circle class="fg" cx="50" cy="50" r="46"/></svg>';
    mi.parentNode.insertBefore(w, mi); w.appendChild(mi);
    var on = document.getElementById("sgOn"); if (on) { on.disabled = true; on.setAttribute("aria-busy", "true"); }
    var t = document.createElement("p"); t.className = "vl-t"; t.setAttribute("role", "status"); t.textContent = "Đang chuẩn bị giọng đọc…";
    w.parentNode.insertBefore(t, w.nextSibling); return { w: w, t: t, fg: w.querySelector(".fg"), on: on };
  }
  root.VoiceLoad = {
    watch: function (items, label) {
      var V = root.Voice; if (!V || !V.prefetch) return;
      var ui = null, over = false;
      var t1 = setTimeout(function () { if (over) return; ui = mount(); if (ui && label) ui.t.textContent = label; if (ui) setTimeout(close, 8000); }, 250);   /* tối đa 8 giây rồi mở loa */
      var close = function () { if (over) return; over = true; clearTimeout(t1); if (!ui) return; ui.w.classList.add("done"); ui.t.remove(); if (ui.on) { ui.on.disabled = false; ui.on.removeAttribute("aria-busy"); } };
      V.prefetch(items, { conc: 4, timeout: 30000, onProgress: function (n, tot) {
        if (!ui || !tot) return; ui.w.classList.remove("spin"); ui.fg.style.strokeDashoffset = String(C * (1 - n / tot));
      } }).then(close, close);
    }
  };
})(window);
