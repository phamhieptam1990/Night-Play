/* Lớp truyện: nạp trước giọng thu sẵn rồi hiện VÒNG TIẾN ĐỘ quanh linh vật trên trang bật loa chung (.sgate, js/speaker-gate.js); nút loa mờ + khoá lúc đang tải (tối đa 8 giây).
   StoryWarm.watch(lời[]) · StoryWarm.texts(story, bài?) rút lời từ dữ liệu truyện {vi,en} + lời bài học. Nạp sau voice-prefetch.js. */
(function (root) {
  "use strict";
  var C = 277, K = null;   /* StoryCore nạp sau (trong bundle): lấy khi dùng */
  function mount() {
    var g = document.querySelector(".sgate"), mi = g && g.querySelector(".sgm"); if (!mi || !mi.parentNode) return null;
    var w = document.createElement("div"); w.className = "vlw spin";
    w.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="vlwgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#ff9a3d"/><stop offset="1" stop-color="#ff4f9a"/></linearGradient></defs><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44"/></svg>';
    mi.parentNode.insertBefore(w, mi); w.appendChild(mi);
    var on = g.querySelector(".sgb"); if (on) { on.disabled = true; on.setAttribute("aria-busy", "true"); }
    return { w: w, fg: w.querySelector(".fg"), on: on };
  }
  function strings(o, out, vk) {
    K = K || root.StoryCore; if (!K) return;
    if (Array.isArray(o)) return o.forEach(function (x) { strings(x, out, vk); });
    if (!o || typeof o !== "object") return;
    if (typeof o.vi === "string" && typeof o.en === "string") { out.push({ t: K.tx(o), l: K.lang }); return; }
    Object.keys(o).forEach(function (k) { var v = o[k]; if (k === "art") return; if (typeof v === "string" && vk.indexOf(k) >= 0) out.push({ t: v, l: K.lang }); else if (v && typeof v === "object") strings(v, out, vk); });
  }
  root.StoryWarm = {
    texts: function (story, lesson) { var out = []; strings(story, out, []); if (lesson) { strings(lesson.screens, out, ["t", "yes", "no", "say", "q", "hint", "pts"]); strings(lesson.tryit, out, ["t", "yes", "no", "say", "q", "hint", "pts"]); } return out; },
    watch: function (items) {
      var V = root.Voice; if (!V || !V.prefetch) return;
      var ui = null, over = false;
      var early = document.querySelector(".sgb");   /* khoá nút loa NGAY, không đợi 250 ms vẽ vòng */
      if (early && !early.disabled) { early.disabled = true; early.setAttribute("aria-busy", "true"); } else early = null;
      var close = function () { if (over) return; over = true; clearTimeout(t1); if (early) { early.disabled = false; early.removeAttribute("aria-busy"); } if (!ui) return; ui.w.classList.add("done"); if (ui.on) { ui.on.disabled = false; ui.on.removeAttribute("aria-busy"); } };
      var t1 = setTimeout(function () { if (over) return; ui = mount(); if (ui) setTimeout(close, 25000); }, 250);
      V.prefetch(items, { arm: true, conc: 4, concFn: function () { return over ? 2 : 4; }, timeout: 120000, onProgress: function (n, tot) {   /* mở loa ngay khi clip đầu đã sẵn sàng phát; phần còn lại nạp ngầm 2 luồng */
        if (n >= Math.min(tot, 1)) { var ar = V.armReady ? V.armReady() : null; return ar && ar.then ? ar.then(close, close) : close(); } } });
    }
  };
})(window);
