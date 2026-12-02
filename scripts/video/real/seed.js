/* Dữ liệu giả có thật để màn "nhiều thứ để xem" (trang phụ huynh, vườn, album…) trông như bé đã học vài tuần. Dùng engine.js thật để ghi tiến độ, trả về map localStorage. */
const path = require("path"), E = require(path.join(__dirname, "../../../learn/engine.js"));
module.exports = function seed(grade) {
  const mem = {}; E.use({ get: (k) => (k in mem ? mem[k] : null), set: (k, v) => { mem[k] = v; } });
  const R = (subj, id, n, okN, tag) => { for (let i = 0; i < n; i++) E.record(subj, id, i < okN, i < okN ? undefined : tag, { kind: i % 3 === 0 ? "typein" : "mc" }); };
  R("toan", "times69", 12, 11, "table_confuse"); R("toan", "div69", 9, 8, "table_confuse"); R("toan", "perimeter", 6, 4, "formula_confuse"); R("toan", "area_shape", 8, 4, "formula_confuse");
  R("toan", "word_multi", 4, 1, "wrong_op"); R("toan", "data_read", 10, 10); R("toan", "fraction_of", 3, 3); R("toan", "count_obj", 5, 5); R("toan", "add20", 14, 14);
  R("tviet", "tone", 7, 5, "tone"); R("tanh", "vocab_things", 6, 6);
  const z = (x) => String(x).padStart(2, "0"), day = (i) => { const d = new Date(); d.setDate(d.getDate() - i); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); };
  const dk = {}; dk[day(0)] = { toan: { times69: [8, 7, 1], perimeter: [5, 3, 4], area_shape: [4, 2, 3], data_read: [3, 3, 0] }, tviet: { tone: [4, 3, 0] } };
  dk[day(1)] = { toan: { div69: [6, 5, 0], word_multi: [3, 1, 3], add20: [10, 10, 0] } }; dk[day(3)] = { toan: { fraction_of: [3, 3, 0] }, tanh: { vocab_things: [4, 4, 0] } };
  mem["learn:dayk"] = JSON.stringify(dk);
  const dj = {}; [24, 31, 18, 12, 26, 9, 22].forEach((n, i) => { dj[day(i)] = { n, ok: Math.round(n * .82), s: { toan: n } }; }); mem["learn:day"] = JSON.stringify(dj);
  mem["learn:grade"] = String(grade || 3); mem["learn:stars"] = "128";
  return mem;
};
