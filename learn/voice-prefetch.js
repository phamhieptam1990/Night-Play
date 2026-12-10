/* Nạp trước giọng thu sẵn: Voice.prefetch([{ t: "câu", l: "vi" }, …], { conc, timeout }) → Promise (xong/hết giờ).
   Tra khoá từng câu trong index.json (Voice.key), chỉ tải tệp có trong index, vài luồng một lúc, để bộ nhớ đệm trình duyệt có sẵn khi bé bấm nghe.
   Hết giờ (timeout) chỉ làm Promise kết thúc; việc tải vẫn chạy tiếp ngầm để bé bật loa sau vẫn có tiếng. Bỏ qua khi bé chọn giọng máy ("sys") hoặc bật tiết kiệm dữ liệu. Nạp sau voice.js. */
(function (root) {
  "use strict";
  var V = root.Voice; if (!V) return;
  var done = {};
  V.prefetch = function (items, opt) {
    opt = opt || {};
    return new Promise(function (resolve) {
      try { var c = root.navigator && navigator.connection; if (V.mode() === "sys" || (c && c.saveData) || !root.fetch) return resolve(0); } catch (e) {}
      var conc = opt.conc || 4, t0 = Date.now(), limit = opt.timeout || 20000, finished = false;
      var end = function (n) { if (!finished) { finished = true; resolve(n); } };
      setTimeout(function () { end(-1); }, limit);
      (function start() {
        var idx = V.index();
        if (!idx) return Date.now() - t0 > 4000 ? end(0) : setTimeout(start, 150);
        var urls = [], seen = {};
        (items || []).forEach(function (it) {
          var t = typeof it === "string" ? it : it && it.t, l = (it && it.l) || "vi"; if (!t) return;
          var id = l + "/" + V.key(l, t), ext = idx[id];
          if (ext && V.EXT.indexOf(ext) >= 0 && !done[id] && !seen[id]) { seen[id] = 1; urls.push([id, V.BASE + id + "." + ext]); }
        });
        var i = 0, active = 0, ok = 0, fin = 0, tot = urls.length;
        if (!tot) return end(0);
        (function pump() {
          if (i >= urls.length && !active) return end(ok);
          while (active < conc && i < urls.length) {
            (function (u) {
              active++;
              root.fetch(u[1]).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) { if (b) { done[u[0]] = 1; ok++; } }).catch(function () {})
                .then(function () { active--; fin++; if (opt.onProgress) try { opt.onProgress(fin, tot); } catch (e) {} pump(); });
            })(urls[i++]);
          }
        })();
      })();
    });
  };
})(typeof window !== "undefined" ? window : globalThis);
