/* Cá nhân hoá (3): GỢI Ý BÀI KẾ TIẾP — "Hôm nay em nên học: …" kèm lý do cho bé và một dòng cho phụ huynh.
   Căn cứ (theo thứ tự): (a) kỹ năng bé hay sai (mã lỗi tư duy + độ chính xác, learn:m) → bài của chủ đề đó;
   (b) kết quả bài xếp lớp nếu bé chưa học gì; (c) chủ đề kế tiếp theo thứ tự chương trình; (d) học hết lớp → thử thách khó.
   suggest() trả về { type, topic:{id,name,grade}, skill?, tag?, kid, parent, act: "lesson"|"test"|"weak"|"hard" } — giao diện tự dựng đường dẫn. Không chạm DOM. */
(function (root) {
  "use strict";
  var NS = root.LearnPersonal = root.LearnPersonal || {}, rq = typeof require !== "undefined";
  var S = NS.Store || (rq ? require("./store.js") : null), Cu = NS.Curr || (rq ? require("./curr.js") : null), TC = NS.TagCopy || (rq ? require("./next-copy.js") : null);
  var Pl = NS.Placement || (rq ? require("./placement.js") : null);
  function errTotal(s) { var t = 0, g = null,
    gn = 0; Object.keys(s.tags || {}).forEach(function (k) { var v = +s.tags[k] || 0; t += v; if (k !== "other" && v > gn) { gn = v; g = k; } }); return { n: t, tag: g || (t ? "other" : null) }; }
  /* kỹ năng bé còn yếu nhất của môn × lớp (đã làm >= 3 câu và sai >= 2 lần hoặc độ chính xác < 60%) */
  function weakest(E, subj, grade) {
    var m = E.load(subj), best = null;
    E.skillsFor(subj, grade).forEach(function (c) {
      var s = m[c.id]; if (!s || s.n < 3) return; var lv = E.level(s); if (lv !== "emerging" && lv !== "developing") return;
      var e = errTotal(s); if (e.n < 2 && s.p >= .6) return;
      var sc = e.n + (1 - s.p) * 4 - (c.review ? .5 : 0); if (!best || sc > best.sc) best = { id: c.id, sc: sc, n: e.n, tag: e.tag, g: c.review ? grade - 1 : grade };
    });
    return best;
  }
  function firstTodo(P, subj, grade) {
    var ts = P.topics(subj, grade), from = Math.max(0, P.placedTo(subj, grade)), i;
    for (i = from; i < ts.length; i++) if (!P.completed(grade, subj, ts[i].id)) return { id: ts[i].id, name: ts[i].name, grade: grade, index: i, total: ts.length };
    return null;
  }
  var X = {
    suggest: function (subj, grade, lang) {
      var E = S.eng(), P = root.LearnPath, vi = lang !== "en", w, pl = Pl && Pl.get(subj, grade), t, info;
      if (!E || !P) return null;
      w = weakest(E, subj, grade);
      if (w) {
        info = Cu.info(subj, E.topicOf(w.id, w.g));
        if (info) {
          var ph = TC.get(w.tag, lang);
          return { type: "weak", topic: info, skill: w.id, tag: w.tag, act: P.hasLesson(info.id) ? "lesson" : "test",
            kid: vi ? "Em hay " + ph + " ở phần này. Mình luyện thêm là giỏi ngay!" : "You sometimes " + ph + " here. A little practice and you'll get it!",
            parent: vi ? "Bé sai " + w.n + " lần ở chủ đề “" + info.name + "”, thường do " + ph + ". Nên ôn chủ đề này trước." : "Your child slipped " + w.n + " times in “" + info.name
              + "”, often when they " + ph + ". Review this topic first." };
        }
      }
      if (pl && !pl.skip && pl.s) {
        info = Cu.info(subj, pl.s);
        if (info && !P.completed(info.grade, subj, info.id)) return { type: "placed", topic: info, act: P.hasLesson(info.id) ? "lesson" : "test",
          kid: vi ? "Qua bài thử, bắt đầu từ đây là vừa sức em nhất nhé!" : "From your warm-up quiz, this is the best place to start!",
          parent: vi ? "Theo bài xếp lớp (" + pl.ok + "/" + pl.n + " câu đúng), bé nên bắt đầu từ chủ đề “" + info.name + "”."
            : "From the placement quiz (" + pl.ok + "/" + pl.n + " correct), start with “" + info.name + "”." };
      }
      t = firstTodo(P, subj, grade);
      if (t) {
        var first = t.index === 0 && !P.summary(subj, grade).done;
        return { type: "next", topic: t, act: P.hasLesson(t.id) ? "lesson" : "test",
          kid: first ? (vi ? "Mình bắt đầu từ chủ đề đầu tiên nhé!" : "Let's start with the very first topic!") : (vi ? "Em đã học xong chủ đề trước. Đây là bước tiếp theo!"
            : "You finished the last topic. This is the next step!"),
          parent: vi ? "Bé đang học theo thứ tự chương trình; đây là chủ đề kế tiếp chưa hoàn thành (" + (t.index + 1) + "/" + t.total + ")."
            : "Your child follows the curriculum in order; this is the next unfinished topic (" + (t.index + 1) + "/" + t.total + ")." };
      }
      return { type: "done", topic: null, act: "hard",
        kid: vi ? "Em đã học hết chủ đề của lớp này! Thử thách câu khó nhé!" : "You finished every topic in this grade! Try the hard challenge!",
        parent: vi ? "Bé đã hoàn thành các chủ đề của lớp; có thể làm câu khó để nâng cao hoặc sang lớp kế tiếp."
          : "Your child finished this grade's topics; try the hard questions or the next grade." };
    }
  };
  NS.Next = X;
  if (typeof module !== "undefined" && module.exports) module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);
