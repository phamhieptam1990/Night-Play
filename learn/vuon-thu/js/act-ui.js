/* Khung giao diện chung của các hoạt động: panel (lớp phủ + thẻ + nút ✕) và quiz (hỏi n câu từ kho câu hỏi, đáp án xáo trộn, đúng → onOk, đủ n câu → done(số lần sai)). */
(function (V) {
  "use strict";
  V.el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  V.say = function (t) { try { if (window.NPTTS) NPTTS.speak(t, { lang: "vi" }); } catch (e) {} };
  V.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  V.panel = function (title, onClose) {
    var ov = V.el("div", "hx"), card = V.el("div", "hx-card ac"), x = V.el("button", "hx-x", "✕"), body = V.el("div", "ac-body");
    x.type = "button"; x.setAttribute("aria-label", "Đóng"); card.appendChild(V.el("h2", "", title)); card.appendChild(body); card.appendChild(x); ov.appendChild(card); document.body.appendChild(ov);
    var P = { ov: ov, body: body, close: function () { ov.remove(); if (onClose) onClose(); } }; x.onclick = P.close; return P;
  };
  V.pill = function () { var w = V.wal(); return '<div class="ac-w"><span>🍖 ' + w.food + "</span><span>🧼 " + w.soap + "</span><span>🔥 " + w.streak + "</span></div>"; };
  V.quiz = function (box, o) {
    var list = V.shuffle(V.pool()), k = 0, wrong = 0, n = o.n || 3; if (!list.length) return;
    function next() {
      if (k >= n) return o.done(wrong);
      var q = list[k % list.length], idx = V.shuffle(q.opts.map(function (_, i) { return i; }));
      box.innerHTML = '<p class="hx-ask">' + (q.art ? '<span class="hx-art">' + String(q.art).replace(/\n/g, "<br>") + "</span>" : "") + q.q + '</p><div class="hx-opts"></div>';
      var row = box.querySelector(".hx-opts"); V.say(window.Qbank ? Qbank.plain(q.q) : q.q);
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
