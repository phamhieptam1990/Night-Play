/* VÍ + KHO CÂU HỎI + SỰ KIỆN của "Nhà thú con". Ví riêng (thức ăn, xà phòng, chuỗi ngày, quà ngày, thú lai) lưu vt:pf:<pf>:wal. Kho câu hỏi = câu của các chủ đề đã ấp nở (bé chỉ gặp chữ đã học). */
(function (V) {
  "use strict";
  function key() { return "vt:pf:" + V.pf() + ":wal" + (V.curGrade() > 1 ? ":" + V.curGrade() : ""); }   /* mỗi lớp một ví riêng (lớp 1 giữ khoá cũ) */
  V.today = function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  V.wal = function () { try { var o = JSON.parse(V.ls(key()) || "null"); if (o && typeof o === "object") { o.hy = o.hy || {}; return o; } } catch (e) {} return { food: 0, soap: 0, streak: 0, day: "", gift: "", hy: {}, found: 0, story: 0 }; };
  V.walSave = function (o) { try { localStorage.setItem(key(), JSON.stringify(o)); } catch (e) {} };
  /* sự kiện theo mùa: [ngày giữa ISO, ± số ngày, tên, biểu tượng]; thưởng nhân đôi */
  var EV = [["2026-12-20", 6, "Giáng Sinh", "🎄"], ["2027-12-20", 6, "Giáng Sinh", "🎄"], ["2028-12-20", 6, "Giáng Sinh", "🎄"], ["2027-02-06", 8, "Tết", "🧧"], ["2028-01-26", 8, "Tết", "🧧"], ["2029-02-13", 8, "Tết", "🧧"],
    ["2026-09-25", 5, "Trung Thu", "🏮"], ["2027-09-15", 5, "Trung Thu", "🏮"], ["2028-10-03", 5, "Trung Thu", "🏮"]];
  V.event = function (now) {
    var t = (now || new Date()).getTime(), i, e; for (i = 0; i < EV.length; i++) { e = EV[i]; if (Math.abs(t - new Date(e[0] + "T12:00:00").getTime()) <= e[1] * 864e5) return { name: e[2], ic: e[3], mul: 2 }; } return null;
  };
  V.mul = function () { return V.event() ? 2 : 1; };
  V.walAdd = function (k, n) { var w = V.wal(); n = Math.round(n * V.mul()); w[k] = (w[k] || 0) + n; V.walSave(w); return n; };
  /* kho câu hỏi theo LỚP hiện tại (khớp độ khó); chưa có thú nở ở lớp này thì dùng của mọi lớp */
  /* + câu SINH từ bộ kiểm tra (learn/js/qbank.js) cho mọi chủ đề đã học của lớp: 14 câu/chủ đề, nạp lười (V.genFill), giữ trong bộ nhớ */
  V.GEN = {};
  V.genFill = function (cb) {
    var g = V.curGrade(), its = V.items().filter(function (x) { return x.done; }); cb = cb || function () {};
    if (!window.Qbank || !its.length) return cb();
    Qbank.ready(function () { its.forEach(function (x) { var k = g + ":" + x.id; if (!V.GEN[k]) V.GEN[k] = Qbank.make("tviet", g, x.id, 14); }); cb(); });
  };
  V.pool = function () {
    var o = V.eggs(), r = [], all = [], k, g = V.curGrade() + ":";
    for (k in o) if (o[k].qs) { all = all.concat(o[k].qs); if (k.indexOf(g) === 0) r = r.concat(o[k].qs); }
    for (k in V.GEN) if (k.indexOf(g) === 0) r = r.concat(V.GEN[k]);
    return r.length ? r : all;
  };
  V.ready = function () { return V.babies().length > 0 && V.pool().length > 0; };
})(window.VT);
