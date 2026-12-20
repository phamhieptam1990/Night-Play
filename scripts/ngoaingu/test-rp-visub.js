"use strict";
/* Test bản dịch tiếng Việt dưới phụ đề: phần thuần client (landing/ngoaingu/js/rp/rp-vi-sub.js) + endpoint server /api/roleplay/translate (LLM giả).
   Chạy: node scripts/ngoaingu/test-rp-visub.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpvi-"));
fs.writeFileSync(path.join(dir, "vi.mjs"), fs.readFileSync(path.join(__dirname, "../../landing/ngoaingu/js/rp/rp-vi-sub.js"), "utf8"));
let ok = 0;
const t = (n, fn) => Promise.resolve(fn()).then(() => (ok++, console.log("  ✓ " + n)));
(async () => {
  const V = await import(path.join(dir, "vi.mjs"));
  await t("tách câu: câu <4 ký tự gộp, CJK", () => {
    assert.deepStrictEqual(V.sentences("Hi. How are you today? Great!"), ["Hi. How are you today?", "Great!"]);
    assert.deepStrictEqual(V.sentences("こんにちは。元気ですか？"), ["こんにちは。", "元気ですか？"]);
  });
  await t("needs: Việt không dịch; en/ja/ko có", () => {
    assert(!V.needs("Bạn thử nói nhé.", "en")); assert(V.needs("How are you?", "en")); assert(!V.needs("元気ですか？", "en"));
    assert(V.needs("元気ですか？", "ja")); assert(V.needs("커피 주세요.", "ko")); assert(!V.needs("How are you?", "ja"));
  });
  await t("mặc định: giao diện vi bật mọi trình độ; en học en tắt; học tiếng Việt bật cả giao diện en; dịch sang Anh", () => {
    V.begin({ ui: "vi", level: "A1", lang: "en" }); assert(V.enabled()); assert.strictEqual(V.target(), "vi");
    V.begin({ ui: "vi", level: "B2" }); assert(V.enabled());
    V.begin({ ui: "en", level: "A1" }); assert(!V.enabled());
    V.begin({ ui: "en", level: "B1", lang: "vi" }); assert(V.enabled()); assert.strictEqual(V.target(), "en");
    assert(V.needs("Bạn khỏe không?", "vi")); assert(!V.needs("...", "vi"));
    V.begin({ ui: "vi", lang: "en" });
  });
  await t("put + get: zip theo câu, ghép khi câu server tách khác", () => {
    V.put("Hello! How are you today?", "Xin chào! Hôm nay bạn khỏe không?");
    assert.strictEqual(V.get("How are you today?"), "Hôm nay bạn khỏe không?");
    assert.strictEqual(V.get("Hello! How are you today?"), "Xin chào! Hôm nay bạn khỏe không?");
    assert.strictEqual(V.get("Unknown sentence here."), "");
  });
  await t("request: ghép bản dịch theo thứ tự; bỏ câu Việt/đã có; thẻ {vi} cuối → không gọi", async () => {
    let calls = [];
    V.begin({ ui: "vi", level: "A2", lang: "en", remote: async (l, ss) => (calls.push([l, ss]), ss.map((s) => "VI:" + s)) });
    await V.request("Bạn thử nói nhé. Nice to meet you. See you soon!", "{vi}Bạn thử nói nhé.{/vi} Nice to meet you. See you soon!");
    assert.deepStrictEqual(calls[0], ["en", ["Nice to meet you.", "See you soon!"]]);
    assert.strictEqual(V.get("See you soon!"), "VI:See you soon!");
    await V.request("Nice to meet you. See you soon!", "Nice to meet you. See you soon!"); assert.strictEqual(calls.length, 1);   // đã có sẵn
    await V.request("Good morning, friend.", "Good morning, friend. {vi}Chào buổi sáng bạn.{/vi}"); assert.strictEqual(calls.length, 1);   // đã có lời Việt
    V.begin({ ui: "vi", level: "A2", lang: "ja", remote: async () => { throw new Error("net"); } });
    await V.request("元気ですか？", "元気ですか？");   // lỗi mạng: không ném
    V.begin({ ui: "en" }); await V.request("Totally new line.", "x"); assert.strictEqual(calls.length, 1);   // giao diện en: không dịch
  });
  /* server */
  const install = require("../../server/roleplay");
  const routes = [], cnt = new Map(), logs = [];
  const mk = (llm) => install({ route: (m, re, fn) => routes.push({ re, fn }), out: (s, b) => ({ status: s, body: b }), limited: async (k, max) => (cnt.set(k, (cnt.get(k) || 0) + 1), cnt.get(k) > max), env: (k, d) => ({ ANTHROPIC_API_KEY: "x" }[k] ?? d), ipHash: (x) => x }, { llm, log: (o) => logs.push(o) });
  let seen = [];
  mk(async (a) => (seen.push(a), { obj: { t: JSON.parse(a.messages[0].content).map((s) => (/boom/.test(s) ? "đụ má" : "Dịch: " + s)) }, usage: {} }));
  const call = (body, ip = "9.9.9.9") => routes.find((r) => r.re.test("/api/roleplay/translate")).fn({ body, ip, headers: {} });
  await t("server: dịch theo thứ tự, lọc nguồn/đích, cache", async () => {
    const r = await call({ lang: "en", sentences: ["Hello there!", "fuck you", "I like boom."] });
    assert.strictEqual(r.status, 200);
    assert.deepStrictEqual(r.body.t, ["Dịch: Hello there!", "", ""]);   // câu 2: nguồn bị lọc; câu 3: bản dịch bị lọc
    assert.strictEqual(seen[0].kind, "trans");
    const n = seen.length, r2 = await call({ lang: "en", sentences: ["Hello there!"] });
    assert.strictEqual(r2.body.t[0], "Dịch: Hello there!"); assert.strictEqual(seen.length, n);   // cache: không gọi LLM
  });
  await t("server: lang vi dịch sang Anh (prompt riêng)", async () => {
    seen.length = 0; routes.length = 0;
    mk(async (a) => (seen.push(a), { obj: { t: JSON.parse(a.messages[0].content).map(() => "Hello there, friend!") }, usage: {} }));
    const r = await call({ lang: "vi", sentences: ["Xin chào bạn!"] }, "ip4");
    assert.strictEqual(r.status, 200); assert.strictEqual(r.body.t[0], "Hello there, friend!");
    assert(/into natural, short, child-friendly English/.test(seen[0].system[0].text));
  });
  routes.length = 0; mk(async (a) => (seen.push(a), { obj: { t: JSON.parse(a.messages[0].content).map((s) => "Dịch: " + s) }, usage: {} }));
  await t("server: lang ja, giới hạn 6 câu, lang sai → 400, LLM lỗi → 502", async () => {
    const r = await call({ lang: "ja", sentences: Array(9).fill("元気ですか？") }, "ip2");
    assert.strictEqual(r.body.t.length, 6); assert(r.body.t[0].startsWith("Dịch"));
    assert.strictEqual((await call({ lang: "fr", sentences: ["x"] })).status, 400);
    routes.length = 0; mk(async () => { throw new Error("x"); });
    assert.strictEqual((await call({ lang: "en", sentences: ["Fresh line one."] })).status, 502);
    routes.length = 0; mk(async () => ({ obj: { t: ["chỉ một"] }, usage: {} }));
    assert.deepStrictEqual((await call({ lang: "en", sentences: ["Aaa bbb.", "Ccc ddd."] }, "ip3")).body.t, ["", ""]);   // sai độ dài: bỏ hết
  });
  console.log("rp-visub: " + ok + " ca đạt");
})().catch((e) => (console.error(e), process.exit(1)));
