/* CÂU HỎI TIẾNG ANH cho Khu Chợ: kho câu SINH từ bộ kiểm tra (learn/js/qbank.js) theo chủ đề tiếng Anh đã học của lớp (chưa học gì thì dùng chủ đề đầu).
   KC.genFill(cb) nạp lười · KC.qpool() · KC.quiz(box, n, done(số lần sai)) hỏi n câu, đáp án xáo trộn, đúng → câu kế. Dùng ở cổng bếp (mở tủ) và "Pop quiz" khi phục vụ. */
(function () {
  "use strict";
  KC.GEN = {};
  KC.genFill = cb => {
    cb = cb || (() => {}); const g = KC.curGrade(), it = KC.items(), use = it.filter(x => x.done); if (!use.length && it[0]) use.push(it[0]); if (!window.Qbank || !use.length) return cb();
    Qbank.ready(() => { const fill = list => list.forEach(x => { const k = g + ":" + x.id; if (!KC.GEN[k] || !KC.GEN[k].length) KC.GEN[k] = Qbank.make("tanh", g, x.id, 14); }); fill(use); if (!KC.qpool().length) fill(it); cb(); });   /* chủ đề chỉ có bài nghe không sinh được câu → thử mọi chủ đề của lớp */
  };
  KC.qpool = () => { const g = KC.curGrade() + ":"; let r = []; Object.keys(KC.GEN).forEach(k => { if (k.indexOf(g) === 0) r = r.concat(KC.GEN[k]); }); return r; };
  KC.quiz = (box, n, done) => {
    const list = KC.qpool().slice().sort(() => Math.random() - .5); let k = 0, wrong = 0; if (!list.length) return done(0);
    const next = () => {
      if (k >= n) return done(wrong);
      const q = list[k % list.length], idx = q.opts.map((_, i) => i).sort(() => Math.random() - .5);
      box.innerHTML = '<p class="kq-ask">' + q.q + '</p><div class="kq-opts"></div><button type="button" class="kq-ear" aria-label="Listen">🔊</button>'; const row = box.querySelector(".kq-opts"); KC.say(Qbank.plain(q.q));
      box.querySelector(".kq-ear").onclick = () => KC.say(Qbank.plain(q.q));
      idx.forEach(i => { const b = KC.el("button", "kq-o", q.opts[i]); b.type = "button"; b.onclick = () => { if (i === q.ok) { KC.say(Qbank.plain(q.opts[i])); k++; setTimeout(next, 450); } else { wrong++; b.disabled = true; b.classList.add("bad"); } }; row.appendChild(b); });
    };
    next();
  };
})();
