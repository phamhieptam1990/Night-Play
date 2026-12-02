/* Cá nhân hoá: GẮN vào bộ máy học (chỉ nạp ở trang làm bài learn/index.html), tương thích ngược — không có tệp này thì mọi thứ chạy như cũ.
   - E.record: mỗi câu trả lời cũng cập nhật lịch ôn lại (review.js).
   - E.round: chèn 2–3 câu ôn đã đến hạn vào đầu vòng (sau câu khởi động); ?focus=review thì nhiều hơn. */
(function (root) {
  "use strict";
  var E = root.LearnEngine, R = root.LearnPersonal && root.LearnPersonal.Review;
  if (!E || !R || E.record.__pz) return;
  var rec = E.record, rd = E.round;
  E.record = function (subj, skill) { var r = rec.apply(E, arguments); try { R.note(subj, skill, arguments[2]); } catch (e) {} return r; };
  E.record.__pz = 1;
  E.round = function (subj, grade, opts) { var list = rd.apply(E, arguments); try { return R.inject(list, subj, grade, opts); } catch (e) { return list; } };
})(typeof window !== "undefined" ? window : globalThis);
