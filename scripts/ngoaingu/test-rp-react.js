"use strict";
/* Test phản hồi tức thì + nhịp im lặng (rp-react.js, rp-idle.js) bằng Node, không cần trình duyệt: node scripts/ngoaingu/test-rp-react.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpr-")), base = path.join(__dirname, "../../landing/ngoaingu/js/rp/");
fs.writeFileSync(path.join(dir, "rp-react.mjs"), fs.readFileSync(base + "rp-react.js", "utf8").replace(/import \{[^}]+\} from "[^"]+";/, "const speak = () => true, canSpeak = () => true;").replace(/import \* as TTS from "[^"]+";/, "const TTS = { isReady: () => false, serverOn: () => false, speak: () => true, setWarmList: () => {} };"));
fs.copyFileSync(base + "rp-idle.js", path.join(dir, "rp-idle.mjs"));
let ok = 0;
const t = (n, fn) => (fn(), ok++);
(async () => {
  const { pick, LINES, bag } = await import(path.join(dir, "rp-react.mjs"));
  const { createIdle, NUDGES, NUDGES_VI } = await import(path.join(dir, "rp-idle.mjs"));
  const k = (s) => pick(s, () => 0).kind;
  t("chuyện buồn -> tiếng đệm lắng nghe, KHÔNG 'Okay!' vui vẻ", () => { assert.strictEqual(k("My dog is sick and I am worried"), "sad"); assert(!/Okay|wow|nice/i.test(pick("I lost my job", () => 0).line)); });
  t("tin vui -> 'Oh wow'", () => assert.strictEqual(k("I got a promotion today!"), "happy"));
  t("câu hỏi -> ask", () => { assert.strictEqual(k("What should I say to my boss?"), "ask"); assert.strictEqual(k("can you help me"), "ask"); });
  t("câu dài thường -> long; ngắn -> short", () => { assert.strictEqual(k("I went to the market yesterday with my sister and bought some fruit"), "long"); assert.strictEqual(k("I like coffee"), "short"); });
  t("rỗng -> null", () => { assert.strictEqual(pick(""), null); assert.strictEqual(pick("   "), null); });
  t("mọi tiếng đệm ngắn (≤ 4 từ) và không có link/số", () => Object.values(LINES).flat().forEach((l) => { assert(l.split(/\s+/).length <= 4, l); assert(!/\d|http|@/.test(l), l); }));
  t("mọi tiếng đệm không đệm sai chỗ: sad không có dấu '!' vui", () => assert(LINES.sad.every((l) => !l.includes("!"))));

  t("túi xáo trộn: 300 lần liên tiếp KHÔNG bao giờ lặp liền nhau, và đủ mọi câu trong mỗi vòng", () => {
    let prev = "", seen = new Set();
    for (let i = 0; i < 300; i++) { const l = bag("wait", LINES.wait); assert.notStrictEqual(l, prev); prev = l; if (i < LINES.wait.length) seen.add(l); }
    assert.strictEqual(seen.size, LINES.wait.length);
  });
  t("có câu chờ + câu chờ lâu (stall)", () => { assert(LINES.wait.length >= 6); assert(LINES.stall.length >= 3); });

  t("phong phú: mỗi loại ack ≥ 8 câu, câu chờ ≥ 20, câu chờ lâu ≥ 8, có bản tiếng Việt cho người mới", () => {
    ["sad", "happy", "ask", "long", "short"].forEach((k) => assert(LINES[k].length >= 8, k));
    assert(LINES.wait.length >= 20 && LINES.stall.length >= 8 && LINES.waitVi.length >= 10 && LINES.stallVi.length >= 5);
    Object.values(LINES).flat().forEach((l) => assert.strictEqual(new Set(Object.values(LINES).flat()).size, Object.values(LINES).flat().length, "trùng câu"));
  });
  t("câu nhắc: NUDGES ≥ 8, NUDGES_VI ≥ 5, mọi câu ngắn (≤ 6 từ)", () => { assert(NUDGES.length >= 8 && NUDGES_VI.length >= 5); [...NUDGES, ...NUDGES_VI].forEach((l) => assert(l.split(/\s+/).length <= 6, l)); });
  /* nhịp im lặng với bộ hẹn giờ giả */
  const q = [];
  const timers = { set: (fn, ms) => (q.push({ fn, ms }), q.length), clear: () => {} };
  let said = [], active = true;
  const idle = createIdle({ say: (l) => said.push(l), active: () => active, ms: 9000, max: 2, timers });
  const fire = () => q.pop().fn();
  idle.arm(); assert.strictEqual(q[0].ms, 9000);
  fire(); t("im 9 s -> nói 1 câu nhắc (một trong NUDGES)", () => { assert.strictEqual(said.length, 1); assert(NUDGES.includes(said[0])); });
  idle.arm(); fire(); t("lần 2 -> câu KHÁC lần 1 (xáo ngẫu nhiên, không lặp)", () => { assert.strictEqual(said.length, 2); assert.notStrictEqual(said[0], said[1]); });
  idle.arm(); t("đã đủ 2 lần: không hẹn nữa", () => assert.strictEqual(q.length, 0));
  said = []; const i2 = createIdle({ say: (l) => said.push(l), active: () => active, ms: 9000, max: 2, timers });
  active = false; i2.arm(); fire();
  t("đang bận: KHÔNG nói, hẹn lại, không mất lượt", () => { assert.strictEqual(said.length, 0); assert.strictEqual(q.length, 1); assert.strictEqual(i2.count, 0); });
  active = true; fire(); t("hết bận: nói", () => assert.strictEqual(said.length, 1));
  console.log("✓ tất cả đạt (" + ok + " kiểm)");
})().catch((e) => { console.log("✗", e.message); process.exit(1); });
