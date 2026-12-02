/* Cá nhân hoá (2): ÔN LẠI THEO KHOẢNG CÁCH, kiểu Leitner đơn giản.
   Kỹ năng bé trả lời SAI được xếp lịch: ôn sau 1 ngày → đúng thì giãn ra 3 ngày → đúng nữa thì 7 ngày → đúng nữa là "xong" (xoá khỏi lịch).
   Sai lúc nào cũng về hộp 0 (ôn lại sau 1 ngày). Đúng khi chưa đến hạn thì không đổi. Dữ liệu: store.js (khoá rv). Không chạm DOM. */
(function (root) {
  "use strict";
  var NS = root.LearnPersonal = root.LearnPersonal || {}, S = NS.Store || (typeof require !== "undefined" ? require("./store.js") : null);
  var STEP = [1, 3, 7], MAXN = 60;
  function valid(skill) { var E = S.eng(); return !!(E && E.SKILLS[skill]); }
  var R = {
    STEP: STEP,
    /* ghi một câu trả lời của kỹ năng; trả về { box, due } hoặc null (không có trong lịch) */
    note: function (subj, skill, ok) {
      if (!valid(skill)) return null;
      var m = S.read("rv", subj), t = S.today(), e = m[skill];
      if (!ok) { m[skill] = [0, S.addDays(t, STEP[0])]; trim(m); S.write("rv", subj, m); return { box: 0, due: m[skill][1] }; }
      if (!Array.isArray(e) || e[1] > t) return Array.isArray(e) ? { box: e[0], due: e[1] } : null;   /* chưa đến hạn: giữ nguyên */
      var b = (e[0] | 0) + 1;
      if (b >= STEP.length) { delete m[skill]; S.write("rv", subj, m); return null; }
      m[skill] = [b, S.addDays(t, STEP[b])]; S.write("rv", subj, m); return { box: b, due: m[skill][1] };
    },
    /* kỹ năng đã đến hạn ôn (hạn <= hôm nay), hạn cũ nhất trước */
    due: function (subj) {
      var m = S.read("rv", subj), t = S.today();
      return Object.keys(m).filter(function (k) { return valid(k) && Array.isArray(m[k]) && m[k][1] <= t; }).sort(function (a, b) { return m[a][1] < m[b][1] ? -1 : m[a][1] > m[b][1] ? 1 : 0; });
    },
    count: function (subj) { return R.due(subj).length; },
    /* lớp dùng để sinh câu ôn: lớp hiện tại nếu kỹ năng có ở đó, không thì lớp gần nhất bên dưới, không có nữa thì lớp thấp nhất */
    gradeFor: function (skill, grade) {
      var gs = S.eng().SKILLS[skill].grades.slice().sort(function (a, b) { return a - b; }), low = gs.filter(function (g) { return g <= grade; });
      return low.length ? low[low.length - 1] : gs[0];
    },
    /* chèn câu ôn vào vòng (sửa trực tiếp list, trả về list): giữ câu 1 (khởi động), thay các câu 2..k+1.
       opts: { lang, topic, focus ("review" = nhiều câu ôn hơn), noReview } */
    inject: function (list, subj, grade, opts) {
      opts = opts || {}; var E = S.eng(); if (!E || opts.noReview || !list || list.length < 4) return list;
      var due = R.due(subj), n = list.length, lang = opts.lang === "en" ? "en" : "vi", k;
      if (opts.topic) { var ts = E.topicSkills(subj, grade, opts.topic); due = due.filter(function (id) { return ts.indexOf(id) >= 0; }); }
      k = Math.min(due.length, n - 1, opts.focus === "review" ? 5 : n >= 10 ? 3 : 2); if (k < 1) return list;
      var used = {}, pick = due.slice(0, k), mine = {}; pick.forEach(function (id) { mine[id] = 1; });
      pick.forEach(function (id, i) {
        var q; try { q = E.make(id, { lang: lang, grade: R.gradeFor(id, grade), used: used }); } catch (e) { return; }
        q.rv = 1; q.lab = (lang === "en" ? "Review · " : "Ôn lại · ") + (q.lab || ""); list[1 + i] = q;
      });
      return list;
    }
  };
  function trim(m) { var ks = Object.keys(m); if (ks.length <= MAXN) return; ks.sort(function (a, b) { return m[a][1] < m[b][1] ? -1 : 1; }).slice(0,
    ks.length - MAXN).forEach(function (k) { delete m[k]; }); }
  NS.Review = R;
  if (typeof module !== "undefined" && module.exports) module.exports = R;
})(typeof window !== "undefined" ? window : globalThis);
