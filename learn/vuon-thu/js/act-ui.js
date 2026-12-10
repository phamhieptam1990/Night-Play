/* Khung giao diện chung của các hoạt động: panel (lớp phủ + thẻ + nút ✕) và quiz (hỏi n câu từ kho câu hỏi, đáp án xáo trộn, đúng → onOk, đủ n câu → done(số lần sai)). */
(function (V) {
  "use strict";
  V.el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  V.say = function (t) { try { if (window.Voice) Voice.say(t, "def", "vi", {}); else if (window.NPTTS) NPTTS.speak(t, { lang: "vi" }); } catch (e) {} };
  V.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  /* KHUNG GAME TOÀN MÀN HÌNH (thay popup): nền cảnh, thanh trên giống HUD vườn (nút ← tròn kính + tên + ô số), thân fill phần còn lại, KHÔNG cuộn (css/60-gf.css) */
  V.panel = function (title, onClose) {
    var ov = V.el("div", "hx gf"), card = V.el("div", "hx-card ac gf-card"), top = V.el("div", "gf-top"), x = V.el("button", "wk-btn gf-back", window.WorldKit ? WorldKit.svg("back") : "←"), body = V.el("div", "ac-body"), pl = V.el("div", "gf-w");
    x.type = "button"; x.setAttribute("aria-label", "Quay lại"); top.appendChild(x); top.appendChild(V.el("h2", "", title)); top.appendChild(pl); card.appendChild(top); card.appendChild(body); var bg = V.el("img", "gf-bg"); bg.alt = ""; bg.src = V.ART + (innerWidth / innerHeight > 0.97 ? "vuon-ngang" : "vuon-doc") + ".svg"; ov.appendChild(bg); ov.appendChild(card); document.body.appendChild(ov);
    function sync() { if (!document.body.contains(ov)) return clearInterval(tm); var w = V.wal(); pl.innerHTML = ["food", "soap"].map(function (k) { return '<span class="wk-pill">' + WorldKit.svg(k) + "<b>" + (w[k] || 0) + "</b></span>"; }).join(""); } var tm = setInterval(sync, 500); sync();
    var P = { ov: ov, body: body, close: function () { clearInterval(tm); ov.remove(); if (onClose) onClose(); } }; x.onclick = P.close; return P;
  };
  V.pill = function () { var w = V.wal(); return '<div class="ac-w"><span>🍖 ' + w.food + "</span><span>🧼 " + w.soap + "</span><span>🔥 " + w.streak + "</span></div>"; };
  /* NÚT LOA trên thẻ câu hỏi: bé chưa đọc được thì bấm nghe lại (câu hỏi cũng tự đọc khi hiện). txt() trả lời đọc; say = hàm đọc (mặc định V.say) */
  V.spk = function (txt, say) {
    var b = V.el("button", "hx-spk hint"); b.type = "button"; b.setAttribute("aria-label", "Nghe câu hỏi"); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';   /* loa đơn sắc (trắng), cùng kiểu nút loa của quán / HUD — không dùng icon nhiều màu */
    b.onclick = function (e) { e.stopPropagation(); b.classList.remove("hint"); (say || V.say)(txt()); }; return b;
  };
  /* KHÔNG LẶP CÂU: nhớ các câu đã hỏi (qua mọi hoạt động trong phiên); chọn câu CHƯA hỏi, bỏ câu trùng chữ; hết câu mới thì xoá nhớ và hỏi lại từ đầu */
  var SEEN = {};
  function key(q) { return String(q.q) + "|" + String(q.opts[q.ok]); }
  V.seen = function (q) { SEEN[key(q)] = 1; };
  V.fresh = function (n) {
    var u = {}, all = V.pool().filter(function (q) { var k = key(q); if (u[k]) return false; u[k] = 1; return true; }), nw = all.filter(function (q) { return !SEEN[key(q)]; });
    if (nw.length < n) { SEEN = {}; nw = all; }
    return V.shuffle(nw);
  };
  V.quiz = function (box, o) {
    var n = o.n || 3, list = V.fresh(n), k = 0, wrong = 0; if (!list.length) return;
    function next() {
      if (k >= n) return o.done(wrong);
      var q = list[k % list.length]; V.seen(q); var idx = V.shuffle(q.opts.map(function (_, i) { return i; }));
      box.innerHTML = '<p class="hx-ask">' + (q.art ? '<span class="hx-art">' + String(q.art).replace(/\n/g, "<br>") + "</span>" : "") + q.q + '</p><div class="hx-opts"></div>';
      box.querySelector(".hx-ask").appendChild(V.spk(function () { return window.Qbank ? Qbank.plain(q.q) : q.q; }));
      var row = box.querySelector(".hx-opts"); row.setAttribute("data-n", idx.length); row.setAttribute("data-w", Math.max.apply(null, q.opts.map(function (o) { return String(o).length; })) > 10 ? "long" : "short"); V.say(window.Qbank ? Qbank.plain(q.q) : q.q);
      idx.forEach(function (i) {
        var b = V.el("button", "hx-o", q.opts[i]); b.type = "button";
        b.onclick = function () { if (i === q.ok) { V.say(q.opts[i]); k++; if (o.onOk) o.onOk(k); setTimeout(next, 500); } else { wrong++; b.disabled = true; b.classList.add("bad"); } };
        row.appendChild(b);
      });
    }
    next();
  };
  V.pic = function (b, cls) { return V.el("span", "ac-pet " + (cls || ""), V.toneDeco(b.tone) + '<img alt="" src="' + V.NB + b.art + '.svg" style="filter:' + V.TONE[b.tone].f + '">'); };
})(window.VT);
