/* Báo cáo tuần theo chủ đề cho phụ huynh — PHẦN TÍNH (không đụng giao diện, chạy được trong Node để kiểm).
   Đầu vào: E = LearnEngine, C = PARENT_COPY, cur = LEARN_CURRICULUM, môn, lớp. Chỉ đọc dữ liệu có sẵn trên máy:
   learn:m:<môn> (kỹ năng + mã lỗi), learn:dayk (số câu theo ngày và kỹ năng, 30 ngày), learn:day (số câu theo ngày), learn:time:<ngày> (giây chơi).
   Không ghi khoá mới nào, không gửi gì đi. Trạng thái chủ đề: new (chưa học) · learning (đang học) · review (cần ôn) · solid (đã nắm). */
(function (root) {
  "use strict";
  function sum(a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); }
  function isWeak(s) {
    if (!s || !s.n) return false;
    var worst = 0; Object.keys(s.tags || {}).forEach(function (t) { if (t !== "other") worst = Math.max(worst, s.tags[t]); });
    return (s.n >= 4 && s.p < 0.7) || (worst >= 3 && s.p < 0.8);
  }
  function topTag(skills, m) {   /* mã lỗi hay gặp nhất trong các kỹ năng yếu của chủ đề (bỏ "other") */
    var c = {}; skills.forEach(function (id) { var s = m[id]; if (!s) return; Object.keys(s.tags || {}).forEach(function (t) { if (t !== "other") c[t] = (c[t] || 0) + s.tags[t]; }); });
    var best = "", bn = 0; Object.keys(c).forEach(function (t) { if (c[t] > bn) { bn = c[t]; best = t; } }); return best;
  }
  function acc(n, ok) { return n ? Math.round(ok * 100 / n) : null; }
  function build(E, C, cur, subj, grade, get) {
    get = get || function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };   /* get: để kiểm thử thay localStorage */
    var m = E.load(subj), G = E.goals(subj, grade, cur), days = E.dayDetail(14), has = E.detailOn(), dk = E.daily(14), i;
    var skTopic = {}; G.topics.forEach(function (t) { t.skills.forEach(function (k) { skTopic[k.id] = t.id; }); });
    function agg(part, tid) {   /* part 0 = 7 ngày trước, 1 = 7 ngày gần nhất */
      var n = 0, ok = 0, h = 0; for (var d = part * 7; d < part * 7 + 7; d++) days[d].items.forEach(function (x) {
        if (x.subj !== subj || (tid && skTopic[x.id] !== tid)) return; n += x.n; ok += x.ok; h += x.h; });
      return { n: n, ok: ok, h: h, acc: acc(n, ok) };
    }
    function time(part) { var s = 0; for (var d = part * 7; d < part * 7 + 7; d++) s += Math.max(0, +get("learn:time:" + dk[d].date) || 0); return Math.round(s / 60); }
    function qOnly(part) { var n = 0; for (var d = part * 7; d < part * 7 + 7; d++) n += dk[d].s[subj] || 0; return n; }
    var out = { subj: subj, grade: grade, detail: has, topics: [], suggestions: [], total: { n: 0 } };
    var wk = has ? agg(1) : { n: qOnly(1), acc: null }, pw = has ? agg(0) : { n: qOnly(0), acc: null };
    out.week = { n: wk.n, acc: wk.acc, min: time(1), h: wk.h || 0 }; out.prev = { n: pw.n, acc: pw.acc, min: time(0) };
    G.topics.forEach(function (t) {
      var ids = t.skills.map(function (k) { return k.id; }), weak = ids.filter(function (id) { return isWeak(m[id]); }), started = t.started, solid = t.solid, st;
      var a = has ? agg(1, t.id) : null, b = has ? agg(0, t.id) : null, drop = !!(a && b && a.n >= 5 && b.n >= 5 && a.acc <= b.acc - 20);
      if (!started) st = "new"; else if (weak.length || drop) st = "review"; else if (t.total && solid / t.total >= 0.6) st = "solid"; else st = "learning";
      var ps = ids.filter(function (id) { return m[id] && m[id].n; }), avg = ps.length ? sum(ps, function (id) { return m[id].p; }) / ps.length : 0;
      out.topics.push({ id: t.id, name: t.name, icon: t.icon, strand: t.tag, status: st, total: t.total, solid: solid, started: started, avg: avg, tag: weak.length ? topTag(weak, m) : topTag(ps, m),
        skill: weak.length ? weak.sort(function (x, y) { return m[x].p - m[y].p; })[0] : (ps[0] || ids[0]), wk: a, pw: b, drop: drop });
    });
    /* 2–3 gợi ý "tuần này nên ôn": chủ đề cần ôn (yếu nhất trước) → đang học (thấp nhất trước) → chưa học (đầu danh sách) */
    var pick = function (st, f) { return out.topics.filter(function (x) { return x.status === st && x.total; }).sort(f); };
    var cand = pick("review", function (x, y) { return x.avg - y.avg; }).concat(pick("learning", function (x, y) { return x.avg - y.avg; }), pick("new", function () { return 0; }));
    out.suggestions = cand.slice(0, 3);
    out.total = { topics: out.topics.length, solid: out.topics.filter(function (x) { return x.status === "solid"; }).length };
    return out;
  }
  var api = { build: build, isWeak: isWeak };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ParentWeek = api;
})(typeof window !== "undefined" ? window : globalThis);
