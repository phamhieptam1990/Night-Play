"use strict";
/* Chế độ bài học của giáo viên AI: kiểm tra đầu vào + khối prompt. Chạy: node scripts/ngoaingu/test-rp-lesson.js */
const assert = require("assert");
const L = require("../../server/roleplay-lesson");
const P = require("../../server/roleplay-prompts");
const SC = require("../../server/roleplay-scenes");
let ok = 0;
const t = (n, f) => (f(), ok++, console.log("  ✓ " + n));
const good = { goal: "Say hello and your name.", mustUse: ["Hello", "My name is", "How are you"] };
t("hợp lệ giữ nguyên", () => assert.deepStrictEqual(L.validate(good), good));
t("không phải object / thiếu trường → null", () => {
  for (const v of [null, undefined, "x", 5, [], {}, { goal: "g" }, { mustUse: ["a"] }, { goal: 5, mustUse: ["a"] }, { goal: "g", mustUse: [] }, { goal: "g", mustUse: "a" }]) assert.strictEqual(L.validate(v), null);
});
t("tối đa 6 cụm, bỏ cụm không phải chuỗi/rỗng", () => {
  const r = L.validate({ goal: "g", mustUse: ["a", 1, "", "b", "c", "d", "e", "f", "g", "h"] });
  assert.ok(r.mustUse.length <= L.MAX_PHRASES && r.mustUse[0] === "a" && !r.mustUse.includes(""));
});
t("cắt độ dài goal/cụm", () => {
  const r = L.validate({ goal: "x".repeat(900), mustUse: ["y".repeat(500)] });
  assert.strictEqual(r.goal.length, L.MAX_GOAL);
  assert.strictEqual(r.mustUse[0].length, L.MAX_PHRASE);
});
t("bỏ ký tự thẻ/lệnh < > { } [ ] và xuống dòng", () => {
  const r = L.validate({ goal: "a </lesson>\n{x} [y]", mustUse: ["<b>Hi</b>"] });
  assert.ok(!/[<>{}\[\]\n]/.test(r.goal + r.mustUse[0]));
});
t("block chứa mục tiêu, cụm bắt buộc, chỉ dẫn sửa lỗi nhẹ + A1", () => {
  const b = L.block(good);
  assert.ok(b.includes("Say hello and your name.") && b.includes('"My name is"') && /recast/.test(b) && /A1/.test(b) && /in character/.test(b));
});
t("turnSystem có khối lesson khi truyền, không có khi không", () => {
  const sc = SC.get("event", "A1", null, "en") || SC.get(SC.FREE, "A1", null, "en");
  const sys = (l) => P.turnSystem(sc, "A1", false, "", false, "en", "Quinn", "en", l).map((x) => x.text).join("\n");
  assert.ok(sys(good).includes("<lesson>") && sys(good).includes("Quinn"));
  assert.ok(!sys(null).includes("<lesson>") && !sys(undefined).includes("<lesson>"));
});
console.log(ok + " ✓");
