/* Cá nhân hoá: tra cây chương trình (learn/content/curriculum.js) — tên chủ đề, thứ tự, lớp. */
(function (root) {
  "use strict";
  var NS = root.LearnPersonal = root.LearnPersonal || {};
  function subj(s) { var C = root.LEARN_CURRICULUM; return C && C.subjects && C.subjects[s] ? C.subjects[s] : null; }
  var Cu = {
    /* chủ đề theo thứ tự của một lớp: [{ id, name }] */
    topics: function (s, grade) { var x = subj(s), g = x && x.grades.filter(function (a) { return a.grade === grade; })[0]; return g ? g.topics : []; },
    /* { id, name, grade, index } của một chủ đề (tìm ở mọi lớp), null nếu không có */
    info: function (s, id) {
      var x = subj(s), out = null; if (!x) return null;
      x.grades.forEach(function (g) { g.topics.forEach(function (t, i) { if (t.id === id) out = { id: id, name: t.name, grade: g.grade, index: i }; }); });
      return out;
    },
    /* so sánh thứ tự học: chủ đề nào đứng trước (lớp thấp trước, rồi theo thứ tự trong lớp) */
    before: function (a, b) { return a.grade !== b.grade ? a.grade < b.grade : a.index < b.index; }
  };
  NS.Curr = Cu;
  if (typeof module !== "undefined" && module.exports) module.exports = Cu;
})(typeof window !== "undefined" ? window : globalThis);
