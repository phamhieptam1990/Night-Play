"use strict";
/* Hạn mức AI nhập vai tính theo MÃ PHIÊN do server cấp, không theo IP, không theo mã thiết bị: hai máy chung một IP phải có khoá riêng. Chạy: node scripts/ngoaingu/test-rp-who.js */
const assert = require("assert");
const makeWho = require("../../server/roleplay-who");
const hash = (ip) => "ip:" + ip;
const sess = (valid) => ({ on: () => true, verify: (tok) => (valid[tok] ? { ok: true, id: valid[tok] } : { ok: false }) });
let ok = 0;
const t = (n, f) => (f(), ok++, console.log("  ✓ " + n));
const who = makeWho(sess({ tokA: "idA", tokB: "idB" }), hash);
t("hai máy cùng IP, hai token khác nhau → hai khoá khác nhau", () => assert.notStrictEqual(who({ "x-rp-session": "tokA" }, "1.2.3.4"), who({ "x-rp-session": "tokB" }, "1.2.3.4")));
t("cùng token đổi IP (wifi → 4G) → vẫn một khoá", () => assert.strictEqual(who({ "x-rp-session": "tokA" }, "1.2.3.4"), who({ "x-rp-session": "tokA" }, "9.9.9.9")));
t("header x-rp-dev (mã thiết bị) bị bỏ qua hoàn toàn", () => assert.strictEqual(who({ "x-rp-dev": "abcdefghijklmnop1", "x-rp-session": "tokA" }, "1.2.3.4"), "sidA"));
t("không có token / token sai → lùi về IP", () => {
  assert.strictEqual(who({}, "1.2.3.4"), "ip:1.2.3.4");
  assert.strictEqual(who({ "x-rp-session": "bậy" }, "1.2.3.4"), "ip:1.2.3.4");
});
t("tắt phiên hoặc verify ném lỗi → lùi về IP, không văng lỗi", () => {
  assert.strictEqual(makeWho({ on: () => false, verify: () => ({ ok: true, id: "x" }) }, hash)({ "x-rp-session": "t" }, "5.5.5.5"), "ip:5.5.5.5");
  assert.strictEqual(makeWho({ on: () => true, verify: () => { throw new Error("hmac"); } }, hash)({}, "5.5.5.5"), "ip:5.5.5.5");
});
console.log("✓ " + ok + " ca đạt");
