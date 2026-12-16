#!/usr/bin/env node
/* Test logic chấm Kiểm tra trình độ (js/place/p-logic.js, ESM → nạp bằng vm). Chạy: node scripts/ngoaingu/practice/test-placement.js */
const fs = require("fs"), path = require("path"), assert = require("assert");
const ROOT = path.join(__dirname, "../../../landing/ngoaingu");
const src = fs.readFileSync(path.join(ROOT, "js/place/p-logic.js"), "utf8").replace(/\bexport (const|function)/g, "$1");
const names = [...src.matchAll(/^(?:const|function) (\w+)/gm)].map((m) => m[1]);
const L = new Function(src + "\nreturn {" + [...new Set(names)].join(",") + "};")();
const items = JSON.parse(fs.readFileSync(path.join(ROOT, "data/practice/en/placement.json"), "utf8"));
const shuffled = items.slice().reverse();   // thứ tự lộn xộn: order() phải sắp lại
function play(fn) { const r = L.createRun(shuffled); while (!L.isDone(r)) { const it = L.current(r); L.record(r, fn(it, r.ans.length)); } return r; }
let n = 0; const ok = (name, f) => { f(); n++; console.log("✓", name); };
ok("thứ tự dễ→khó", () => { const r = L.createRun(shuffled); assert.deepStrictEqual(r.items.map((x) => x.level).join(""), "A1".repeat(9) + "A2".repeat(9) + "B1".repeat(9) + "B2".repeat(9)); });
ok("toàn đúng → B2, đủ 36 câu", () => { const r = play((it) => it.a), s = L.summarize(r); assert.strictEqual(s.level, "B2"); assert.strictEqual(s.answered, 36); assert.ok(!s.stopped && !s.belowA1);
  L.SKILLS.forEach((k) => assert.strictEqual(L.pct(s.skills[k]), 100)); });
ok("toàn sai → A1 (dưới A1), dừng sau 4 câu", () => { const r = play((it) => (it.a + 1) % it.choices.length), s = L.summarize(r); assert.strictEqual(s.level, "A1"); assert.ok(s.belowA1 && s.stopped); assert.strictEqual(s.answered, 4); });
ok("'không biết' (-1) tính sai", () => { const r = play(() => -1), s = L.summarize(r); assert.strictEqual(s.answered, 4); assert.ok(s.stopped); });
ok("đúng hết A1+A2+B1, sai hết B2 → B1, dừng sớm ở B2", () => { const r = play((it) => (it.level === "B2" ? -1 : it.a)), s = L.summarize(r); assert.strictEqual(s.level, "B1"); assert.ok(s.stopped); assert.strictEqual(s.answered, 31); });
ok("A1 đúng 6/9, A2 sai (xen kẽ để không dừng sớm) → A1 đạt", () => { const r = play((it, k) => (it.level === "A1" ? (k < 6 ? it.a : -1) : k % 2 === 0 ? -1 : it.a)); const s = L.summarize(r); assert.strictEqual(s.perLevel.A1.right, 6); assert.strictEqual(s.level, "A1"); assert.ok(!s.belowA1); });
ok("A1 đạt, A2 5/9 → A1; B1 đạt rồi cũng không nhảy cấp (liền mạch)", () => { const r = play((it, k) => { if (it.level === "A2") return k % 9 < 5 ? it.a : -1; return it.a; }); const s = L.summarize(r); assert.strictEqual(s.perLevel.A2.right <= 5, true); assert.strictEqual(s.level, "A1"); });
ok("4 sai không liên tiếp không dừng", () => { const r = play((it, k) => (k % 2 ? -1 : it.a)); assert.ok(!r.stopped || r.ans.length < 36); const s = L.summarize(r); assert.ok(s.answered >= 9); });
ok("điểm kỹ năng tính trên câu đã làm", () => { const r = play((it) => (it.skill === "listen" ? -1 : it.a)), s = L.summarize(r); assert.strictEqual(L.pct(s.skills.vocab), 100); assert.strictEqual(s.skills.listen.right, 0); });
console.log("Xong " + n + " kịch bản.");
