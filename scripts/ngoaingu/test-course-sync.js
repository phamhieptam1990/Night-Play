"use strict";
/* Gộp tiến độ khoá học phía trình duyệt (landing/ngoaingu/js/course/sync-merge.js). Chạy: node scripts/ngoaingu/test-course-sync.js */
const path = require("path");
let ok = 0, bad = 0;
const t = (n, c, x) => (c ? (ok++, console.log("  ✓ " + n)) : (bad++, console.log("  ✗ " + n + (x ? " → " + x : ""))));
(async () => {
  const { mergeProgress: m } = await import(require("url").pathToFileURL(path.join(__dirname, "../../landing/ngoaingu/js/course/sync-merge.js")));
  let r = m({ a: { done: 1, score: 80, at: 5 } }, { a: { done: 1, score: 60, at: 9 } });
  t("điểm cao nhất thắng, at lớn nhất", r.merged.a.score === 80 && r.merged.a.at === 9 && !r.changed);
  t("máy tốt hơn → đẩy lên", !!r.toPush.a);
  r = m({ a: { done: 1, score: 50, at: 5 } }, { a: { done: 1, score: 90, at: 3 }, b: { test: 70, at: 2 } });
  t("máy chủ tốt hơn → máy đổi", r.changed && r.merged.a.score === 90 && r.merged.b.test === 70);
  t("không có gì để đẩy", Object.keys(r.toPush).length === 0);
  r = m({ u: { test: 60, at: 1 } }, { u: { test: 85, at: 2 } });
  t("bài kiểm tra chương: điểm cao", r.merged.u.test === 85 && r.merged.u.done === undefined);
  r = m({ x: { done: 1, score: 40, at: 1 } }, {});
  t("máy chủ thiếu → đẩy", r.toPush.x && !r.changed);
  r = m(null, undefined);
  t("rỗng/null an toàn", Object.keys(r.merged).length === 0 && !r.changed);
  r = m({ bad: 5, z: { foo: 1 } }, { bad: null });
  t("mục hỏng bị bỏ", Object.keys(r.merged).length === 0);
  r = m({ a: { done: 1, score: 0, at: 1 } }, { a: { done: 1, score: 0, at: 1 } });
  t("điểm 0 vẫn là bài đã xong", r.merged.a && r.merged.a.done === 1);
  r = m({ "en-ielts-u1-l1": { done: 1, score: 70, at: 1 } }, { "en-ielts-u1-l1": { done: 1, score: 90, at: 2 }, "en-toeic-u2": { test: 66, at: 2 } });
  t("id khoá luyện thi (en-ielts-…) gộp như bình thường", r.merged["en-ielts-u1-l1"].score === 90 && r.merged["en-toeic-u2"].test === 66 && r.changed);
  console.log(bad ? "✗ " + bad + " lỗi" : "✓ " + ok + " đạt");
  process.exit(bad ? 1 : 0);
})();
