/* Cá nhân hoá (1): BÀI XẾP LỚP — 12 câu THÍCH ỨNG từ bộ máy học, cho lớp bé chọn và hai lớp dưới.
   Đúng thì câu kế khó hơn, sai (hoặc "chưa biết") thì dễ lại. Mỗi kỹ năng 1 câu khi còn đủ kỹ năng (môn ít kỹ năng như Tiếng Anh lớp 1 thì lặp lại);
   câu cần nghe chỉ có khi opts.listen (trang có giọng đọc), không thì bỏ. Không gọi là điểm số.
   Kết quả: chủ đề nên bắt đầu + kỹ năng cần luyện. KHÔNG ghi vào tiến độ kỹ năng (learn:m) hay nhật ký ngày; chỉ ghi khoá pl và đặt lịch ôn cho câu sai. Không chạm DOM. */
(function (root) {
  "use strict";
  var NS = root.LearnPersonal = root.LearnPersonal || {}, rq = typeof require !== "undefined";
  var S = NS.Store || (rq ? require("./store.js") : null), Cu = NS.Curr || (rq ? require("./curr.js") : null), Rv = NS.Review || (rq ? require("./review.js") : null);
  function dflt() { return Math.random(); }
  /* điểm khó của (kỹ năng, lớp): 1..15 = (lớp-1)*3 + độ khó 1..3 */
  function dif(E, id, g) { return (g - 1) * 3 + E.SKILLS[id].diff; }
  function pool(E, subj, grade) {
    var out = [], lo = Math.max(1, grade - 2);
    Object.keys(E.SKILLS).forEach(function (id) { var k = E.SKILLS[id]; if (k.subj !== subj) return; k.grades.forEach(function (g) { if (g <= grade && g >= lo) out.push({ id: id, g: g,
      d: dif(E, id, g) }); }); });
    return out;
  }
  /* phiên làm bài: s.next() → câu hỏi (hoặc null khi xong), s.answer(đúng?, mãLỗi) , s.result() */
  function start(subj, grade, opts) {
    opts = opts || {}; var E = S.eng(), R = opts.rnd || dflt, lang = opts.lang === "en" ? "en" : "vi", N = Math.max(10, Math.min(15, opts.n | 0 || 12));
    var P = pool(E, subj, grade), top = grade * 3, a = (grade - 1) * 3 + 1.5, asked = [], usedSkill = {}, cur = null, ban = {}, used = {};
    function pick() {
      var c = P.filter(function (p) { return !ban[p.id]; }); if (!c.length) return null;
      c.forEach(function (p) { p.s = Math.abs(p.d - a) + R() * .9 + (usedSkill[p.id] || 0) * 6; });   /* mỗi kỹ năng 1 câu; hết kỹ năng khác mới lặp lại */ c.sort(function (x,
        y) { return x.s - y.s; }); return c[0];
    }
    var s = {
      subj: subj, grade: grade, total: N, lang: lang,
      get index() { return asked.length; }, get level() { return a; },
      next: function () {
        if (asked.length >= N) return null;
        for (var t = 0; t < 12; t++) {
          var p = pick(); if (!p) return null; var q;
          try { q = E.make(p.id, { lang: lang, grade: p.g, used: used }); } catch (e) { ban[p.id] = 1; continue; }
          /* câu nghe chỉ khi giao diện bật opts.listen (có giọng đọc); không thì bỏ như cũ */
          if ((q.listen && !opts.listen) || (!q.listen && q.speak && !q.textOk)) { ban[p.id] = 1; continue; }
          usedSkill[p.id] = (usedSkill[p.id] || 0) + 1; cur = { p: p, q: q }; return q;
        }
        return null;
      },
      answer: function (ok, tag) {
        if (!cur) return; asked.push({ id: cur.p.id, g: cur.p.g, ok: !!ok, tag: ok ? "" : (tag || "other") });
        a = Math.max(1, Math.min(top, a + (ok ? 1 : -1.2))); cur = null;
      },
      result: function () { return summarize(subj, grade, asked, a); }
    };
    return s;
  }
  function summarize(subj, grade, asked, a) {
    var ok = asked.filter(function (x) { return x.ok; }).length, weak = asked.filter(function (x) { return !x.ok; }).map(function (x) { return [x.id, x.g, x.tag]; });
    var E = S.eng(), start = null, best = null;
    weak.forEach(function (w) { var ti = Cu.info(subj, E.topicOf(w[0], w[1])); if (ti && (!best || Cu.before(ti, best))) best = ti; });
    if (!best) { var ts = Cu.topics(subj, grade), nx = root.LearnPath && root.LearnPath.next(subj, grade), id = nx ? nx.id : ts[0] && ts[0].id; best = id ? Cu.info(subj, id) : null; }
    if (best) start = { id: best.id, name: best.name, grade: best.grade, index: best.index };
    return { n: asked.length, ok: ok, level: Math.round(a * 10) / 10, weak: weak, start: start, strong: asked.length > 0 && ok === asked.length };
  }
  var Pl = {
    start: start, summarize: summarize,
    get: function (subj, grade) { var r = S.read("pl", subj)[grade]; return r && typeof r === "object" ? r : null; },
    /* lưu kết quả: đặt lịch ôn cho câu sai và mở khoá tới chủ đề bắt đầu (u: lớp → chỉ số chủ đề cao nhất được mở; learn/path.js đọc khoá pl) */
    save: function (subj, grade, r) {
      var m = S.read("pl", subj), rec = { t: Date.now(), n: r.n, ok: r.ok, w: r.weak.slice(0, 8) };
      if (r.start) { rec.s = r.start.id; rec.sg = r.start.grade; rec.u = {}; rec.u[r.start.grade] = r.start.index; }
      m[grade] = rec; S.write("pl", subj, m);
      r.weak.forEach(function (w) { if (Rv) Rv.note(subj, w[0], false); });
      return rec;
    },
    skip: function (subj, grade) { var m = S.read("pl", subj); if (!m[grade]) { m[grade] = { t: Date.now(), skip: 1 }; S.write("pl", subj, m); } },
    done: function (subj, grade) { return !!Pl.get(subj, grade); }
  };
  NS.Placement = Pl;
  if (typeof module !== "undefined" && module.exports) module.exports = Pl;
})(typeof window !== "undefined" ? window : globalThis);
