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
        function add(id, ext) { if (!done[id] && !seen[id]) { seen[id] = 1; urls.push([id, V.BASE + id + "." + ext]); } }
        function want(t, l, mixed) {
          var id = l + "/" + V.key(l, t), ext = idx[id];
          if (ext && V.EXT.indexOf(ext) >= 0) return add(id, ext);
          if (!mixed && V.splitMix) { var segs = V.splitMix(t, l) || []; if (segs.length > 1 || (segs[0] && segs[0].l !== l)) return segs.forEach(function (g) { want(g.t, g.l, true); }); }   /* câu đọc lẫn Việt+Anh: nạp từng đoạn */
          var P = root.VoiceParts, sp = P && P.split(t); if (!sp) return;   /* đề có số: nạp các mảnh (khung chữ + số) như VoiceParts.tryParts sẽ phát */
          sp.forEach(function (p) { (p.n != null ? P.numPieces(p.n, l) || [] : [p.t]).forEach(function (w) { var k = l + "/" + V.key(l, w); if (idx[k]) add(k, idx[k]); }); });
        }
        (items || []).forEach(function (it) { if (it && it.id) { if (idx[it.id]) add(it.id, idx[it.id]); return; } var t = typeof it === "string" ? it : it && it.t; if (t) want(t, (it && it.l) || "vi", false); });
        var i = 0, active = 0, ok = 0, fin = 0, tot = urls.length;
        if (opt.arm && urls[0] && V.armUrl) V.armUrl(urls[0][1]);   /* clip đầu nạp thẳng vào phần tử âm thanh dùng chung → bấm bật loa là phát luôn */
        if (!tot) return end(0);
        (function pump() {
          if (i >= urls.length && !active) return end(ok);
          while (active < (opt.concFn ? opt.concFn() : conc) && i < urls.length) {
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
  /* nhóm sẵn theo trang: shared/audio/voice/warm.json = { khucho: ["vi/abcd1234", …], … } (sinh bởi scripts/learn/voice-warm-manifest.js) */
  V.prefetchGroup = function (name, opt) {
    return root.fetch(V.BASE + "warm.json?v=" + Math.floor(Date.now() / 600000)).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { return V.prefetch((j[name] || []).map(function (id) { return { id: id }; }), opt); }).catch(function () { return 0; });
  };
})(typeof window !== "undefined" ? window : globalThis);
