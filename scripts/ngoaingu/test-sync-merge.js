"use strict";
/* Test gộp đồng bộ Ngoại Ngữ (không cần trình duyệt): node scripts/ngoaingu/test-sync-merge.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "../../landing/ngoaingu/js/retention/sync-merge.js");
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ngsync-")), "m.mjs");
fs.writeFileSync(tmp, fs.readFileSync(root));
const clean = require("../../server/ng-sync.js").pure.clean;
(async () => {
  const M = await import(tmp);
  const J = JSON.stringify;
  // sổ từ: hợp theo id, giữ bản ôn mới hơn
  const A = [{ id: "en|a", w: "a", ivl: 3, last: 200, due: 9 }, { id: "en|b", w: "b", ivl: 0, last: 50 }];
  const B = [{ id: "en|a", w: "a", ivl: 1, last: 100, t: 5 }, { id: "en|c", w: "c" }];
  const nb = JSON.parse(M.mergeAll({ "ng-notebook": J(A) }, { "ng-notebook": J(B) })["ng-notebook"]);
  assert.deepStrictEqual(nb.map((x) => x.id).sort(), ["en|a", "en|b", "en|c"]);
  assert.strictEqual(nb.find((x) => x.id === "en|a").ivl, 3);
  assert.strictEqual(nb.find((x) => x.id === "en|a").t, 5);
  const nb2 = JSON.parse(M.mergeAll({ "ng-notebook": J(B) }, { "ng-notebook": J(A) })["ng-notebook"]);
  assert.strictEqual(nb2.find((x) => x.id === "en|a").ivl, 3, "đối xứng");
  // bia mộ: xoá ở máy A, máy B còn từ cũ -> bị xoá; thêm lại sau khi xoá (t mới hơn) -> thắng; bia mộ cũ > 60 ngày bị dọn
  const now = Date.now();
  const old = { id: "en|a", w: "a", t: now - 5000 }, fresh = { id: "en|c", w: "c", t: now - 100 };
  const tomb = [{ id: "en|a", t: now - 1000 }, { id: "en|c", t: now - 2000 }, { id: "en|z", t: now - 61 * 86400000 }];
  const dm = M.mergeAll({ "ng-notebook": J([]), "ng-notebook-del": J(tomb) }, { "ng-notebook": J([old, fresh, { id: "en|k", w: "k", t: 1 }]) });
  assert.deepStrictEqual(JSON.parse(dm["ng-notebook"]).map((x) => x.id).sort(), ["en|c", "en|k"]);
  assert.deepStrictEqual(JSON.parse(dm["ng-notebook-del"]).map((x) => x.id).sort(), ["en|a", "en|c"]);
  const dm2 = M.mergeAll({ "ng-notebook-del": J(tomb) }, { "ng-notebook": J([{ ...old, last: now }]) });
  assert.strictEqual(JSON.parse(dm2["ng-notebook"]).length, 1, "last mới hơn bia mộ thì thắng");
  assert.ok(M.isSyncKey("ng-notebook-del"));
  assert.ok(clean({ "ng-notebook-del": "[]" }));
  // tiến độ: max điểm, hợp done, xp/streak lớn hơn
  const p = M.mergeAll({ "ng-progress": J({ last: "en", xp: 50, streak: 2, langs: { en: { cafe: { done: [0, 1], best: { 0: 80, 1: 60 } } } } }) },
    { "ng-progress": J({ last: "ja", xp: 90, streak: 1, langs: { en: { cafe: { done: [1, 2], best: { 1: 95, 2: 70 } } }, ja: { x: { done: [0], best: { 0: 61 } } } } }) });
  const pp = JSON.parse(p["ng-progress"]);
  assert.strictEqual(pp.xp, 90); assert.strictEqual(pp.streak, 2); assert.strictEqual(pp.last, "en");
  assert.deepStrictEqual(pp.langs.en.cafe.done, [0, 1, 2]);
  assert.deepStrictEqual(pp.langs.en.cafe.best, { 0: 80, 1: 95, 2: 70 });
  assert.ok(pp.langs.ja.x);
  // sit: max
  const s = JSON.parse(M.mergeAll({ "ng-sit": J({ en: { a: { best: 70, n: 2 } } }) }, { "ng-sit": J({ en: { a: { best: 90, n: 1 }, b: { best: 10, n: 1 } } }) })["ng-sit"]);
  assert.deepStrictEqual(s.en, { a: { best: 90, n: 2 }, b: { best: 10, n: 1 } });
  // kế hoạch: hợp ngày đã xong, crit OR từng ô
  const pl = JSON.parse(M.mergeAll({ "ng-plan": J({ en: { seven: { 1: { st: { s: 1 }, crit: [true, false, false], done: false } } } }) },
    { "ng-plan": J({ en: { seven: { 1: { st: { s: 0, b: 1 }, crit: [false, true], done: true }, 2: { st: {}, crit: [], done: true } } } }) })["ng-plan"]);
  assert.deepStrictEqual(pl.en.seven[1], { st: { s: 1, b: 1 }, crit: [true, true, false], done: true });
  assert.strictEqual(pl.en.seven[2].done, true);
  // khoá lạ bị bỏ, JSON hỏng không làm sập, một bên rỗng
  const x = M.mergeAll({ "ng-evil": "1", "ng-sit": "{hỏng" }, { "ng-sit": J({ en: {} }) });
  assert.deepStrictEqual(Object.keys(x), ["ng-sit"]);
  assert.deepStrictEqual(M.mergeAll({}, {}), {});
  // khoá tương lai (activity) gộp tổng quát; idempotent
  const act = M.mergeAll({ "ng-activity": J({ days: { "2026-12-6": 3 } }) }, { "ng-activity": J({ days: { "2026-12-6": 5, "2026-12-7": 1 } }) });
  assert.deepStrictEqual(JSON.parse(act["ng-activity"]).days, { "2026-12-6": 5, "2026-12-7": 1 });
  assert.ok(M.sameJson(act["ng-activity"], M.mergeAll(act, act)["ng-activity"]));
  // server lọc
  assert.strictEqual(clean({ "ng-sit": "{}", "evil": "x" })["evil"], undefined);
  assert.strictEqual(clean({ "ng-sit": "không phải json" }), null);
  assert.strictEqual(clean({ "ng-sit": 5 }), null);
  assert.strictEqual(clean({ "ng-notebook": '"' + "a".repeat(210000) + '"' }), null);
  console.log("✓ test gộp đồng bộ đạt");
})().catch((e) => { console.error(e); process.exit(1); });
