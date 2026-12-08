"use strict";
/* Test NGÂN HÀNG Ý ĐỊNH (landing/ngoaingu/js/rp/rp-intents.js): câu quen thuộc trả lời ngay không gọi AI; có nội dung thật thì giao AI; xưng đúng tên linh vật; "nói lại" lấy lời AI vừa nói;
   thống kê. Chạy: node scripts/ngoaingu/test-rp-intents.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const js = path.join(__dirname, "../../landing/ngoaingu/js/");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpi-"));
fs.writeFileSync(path.join(dir, "package.json"), '{"type":"module"}');
fs.copyFileSync(js + "learn/scoring.js", path.join(dir, "scoring.js"));
fs.copyFileSync(js + "rp/rp-vi-sub.js", path.join(dir, "rp-vi-sub.js"));
fs.cpSync(js + "learn/lang-rules", path.join(dir, "lang-rules"), { recursive: true });
fs.writeFileSync(path.join(dir, "rp-fast.js"), fs.readFileSync(js + "rp/rp-fast.js", "utf8").replace("../learn/scoring.js", "./scoring.js"));
fs.copyFileSync(js + "rp/rp-intents.js", path.join(dir, "rp-intents.js"));
let ok = 0;
const t = (n, c, m) => { assert.ok(c, n + (m ? " — " + m : "")); ok++; console.log("  ✓ " + n); };
globalThis.localStorage = { _: {}, getItem(k) { return this._[k] || null; }, setItem(k, v) { this._[k] = String(v); } };
(async () => {
  const { intentReply, withIntents } = await import(path.join(dir, "rp-intents.js"));
  const { withStats, withFast, stats } = await import(path.join(dir, "rp-fast.js"));
  const I = (s, c = {}) => intentReply(s, { persona: "Quinn", ui: "en", level: "B1", free: true, history: [], ...c });
  const hit = (s, id, c) => { const r = I(s, c); return !!r && r.intent === id; };
  /* khớp đúng ý định */
  t("chào: hello / Hi there! / good morning / Hey Quinn", hit("Hello", "greet") && hit("Hi there!", "greet") && hit("Good morning.", "greet") && hit("hey quinn", "greet"));
  t("cảm ơn: thanks / Thank you very much / thanks a lot", hit("Thanks", "thanks") && hit("Thank you very much.", "thanks") && hit("OK, thanks a lot!", "thanks"));
  t("How are you? (cả 'how's it going')", hit("How are you?", "how") && hit("How's it going?", "how") && hit("how are you today", "how"));
  t("hỏi tên: what's your name / Who are you? → xưng đúng tên linh vật (Quinn)", /Quinn/.test(I("What's your name?").reply) && hit("Who are you?", "nameAsk") && !/Bubi/.test(I("what is your name please").reply));
  t("tạm biệt kết thúc phiên (done=true)", I("Bye!").done === true && I("See you later").done === true && I("Good night").done === true);
  t("nice to meet you (too) / xin lỗi", hit("Nice to meet you too", "niceMeet") && hit("I'm sorry", "apology"));
  t("'my name is X' → không lặp tên thật, nhắc dùng biệt danh", /nickname/.test(I("My name is Hiep").reply) && !/Hiep/.test(I("My name is Hiep").reply));
  t("không biết / xin gợi ý → chỉ menu gợi ý", hit("I don't know", "dontKnow") && hit("Hint please", "dontKnow") && /menu/i.test(I("help me").reply));
  /* KHÔNG khớp: có nội dung thật */
  t("KHÔNG chặn khi có nội dung thật (giao AI)", ["Thank you, and can I have the bill?", "Hello, I would like a table for two", "Hi, my name is Hiep and I live in Hanoi", "How are you and what is the weather today", "Thanks but I want a refund", "Bye the way, what time is it?"].every((x) => I(x) === null));
  t("KHÔNG chặn câu dài / rỗng / chỉ 'yes' 'ok' (cần ngữ cảnh)", I("") === null && I("yes") === null && I("okay") === null && I("I would like a latte please") === null && I("I am tired") === null && I("I am Hiep") === null);
  /* ngữ cảnh */
  t("'I'm fine' chỉ khớp khi AI vừa hỏi thăm sức khoẻ", I("I'm fine, thank you", { history: [{ r: "a", t: "Hi! How are you today?" }] })?.intent === "fine" && I("I'm fine, thank you", { history: [{ r: "a", t: "What would you like to drink?" }] }) === null && I("good", { history: [] }) === null);
  /* nói lại */
  const h = [{ r: "a", t: "Welcome! What would you like to drink?" }, { r: "b", t: "water" }, { r: "a", t: "Sure. Hot or cold?" }];
  const rp = I("Sorry?", { history: h });
  t("'Sorry?' / 'say that again' → lặp lại lời AI vừa nói", rp.intent === "repeat" && rp.reply.endsWith("Sure. Hot or cold?") && I("Can you repeat that please?", { history: h }).intent === "repeat");
  t("nói lại mà chưa có lời AI nào → giao AI", I("Sorry?", { history: [] }) === null);
  t("nói lại bỏ thẻ ngôn ngữ trong lời AI cũ", !/\{\/?vi\}/.test(I("again please", { history: [{ r: "a", t: "{vi}Chào bạn!{/vi} What is your name?" }] }).reply));
  /* tiếng Việt */
  t("tiếng Việt: xin chào / cảm ơn / bạn tên gì / nói lại / tạm biệt (kèm {vi}lời dịch ở giao diện Việt)", (() => {
    const c = { ui: "vi", level: "A2", history: [{ r: "a", t: "Hello there!" }] };
    const a = I("Xin chào", c), b = I("Cảm ơn bạn", c), n = I("Bạn tên gì?", c), r = I("Nói lại đi", c), x = I("Tạm biệt", c);
    return a.intent === "greetVi" && /\{vi\}/.test(a.reply) && b.intent === "thanksVi" && /Quinn/.test(n.reply) && /\{vi\}.*Quinn/.test(n.reply) && r.intent === "repeatVi" && x.done === true;
  })());
  t("lời dịch {vi}: tình huống (không free) người mới giao diện Việt có, trình độ cao KHÔNG; trò chuyện tự do KHÔNG dịch lại; giao diện Anh không bao giờ; câu người học NÓI tiếng Việt thì luôn có", /\{vi\}/.test(I("Thank you", { ui: "vi", level: "A1", free: false }).reply) && !/\{vi\}/.test(I("Thank you", { ui: "vi", level: "B2", free: false }).reply) && !/\{vi\}/.test(I("Thank you", { ui: "vi", level: "A1", free: true }).reply) && !/\{vi\}/.test(I("Hello", { ui: "vi", level: "A2", free: true }).reply) && !/\{vi\}/.test(I("Thank you", { ui: "en", level: "A1", free: false }).reply) && /\{vi\}/.test(I("Xin chào", { ui: "vi", level: "B2", free: true }).reply));
  /* chất lượng câu trả lời */
  t("câu nối tiếp: trò chuyện tự do hỏi chủ đề; tình huống hỏi cần gì", /talk|chat|mind/.test(I("Hello", { free: true }).reply) && /help|do for you|would you like/i.test(I("Hello", { free: false }).reply));
  t("không lặp liền nhau: 30 lần chào/cảm ơn không có hai câu giống nhau liên tiếp", (() => { for (const w of ["Hello", "Thanks"]) { let prev = ""; for (let i = 0; i < 30; i++) { const r = I(w).reply; if (r === prev) return false; prev = r; } } return true; })());
  t("mọi câu trả lời: ngắn, không số/link/email", (() => { const w = ["Hello", "Thanks", "How are you", "What is your name", "Bye", "I'm sorry", "I don't know", "Nice to meet you", "Xin chào", "Cảm ơn"]; for (const x of w) for (let i = 0; i < 12; i++) { const r = I(x, { ui: "vi", level: "A1" }).reply; if (/https?:|@|\d/.test(r) || r.length > 220) return false; } return true; })());
  /* api bọc */
  const calls = [];
  const base = { post: async () => ({ ok: 1 }), postStream: async (p, b, d) => { calls.push(b.userText); d("AI"); return { reply: "AI", mood: "neutral" }; } };
  const api = withIntents(base);
  const run = async (a, body) => { const got = { d: "", m: "" }; const r = await a.postStream("turn", { turn: 1, persona: "Misty", ui: "en", level: "B1", scenarioId: "free-chat", history: [], ...body }, (x) => (got.d += x), (m) => (got.m = m)); return { r, got }; };
  let x = await run(api, { userText: "Hello" });
  t("api: ý định → trả ngay, onDelta + onMood, KHÔNG gọi base", x.r.fast === true && x.r.intent === "greet" && x.got.d === x.r.reply && x.got.m === "happy" && calls.length === 0);
  x = await run(api, { userText: "Hello, I want a coffee" });
  t("api: có nội dung thật → chuyển base (AI)", !x.r.fast && calls.length === 1);
  t("api: post (báo cáo) và lượt mở đầu (không userText) đi thẳng base", (await api.post("report", {})).ok === 1 && !(await run(api, { userText: "" })).r.fast);
  x = await run(api, { userText: "What is your name?" });
  t("api: xưng đúng tên linh vật gửi trong body (Misty)", /Misty/.test(x.r.reply));
  /* thứ tự với đường nhanh kịch bản + thống kê */
  const sit = { d: [["A", "Good evening! Table for how many?", "Chào!"], ["B", "Thank you.", "Cảm ơn."], ["A", "Right this way.", "Mời đi lối này."]] };
  const full = withStats(withFast(sit, "en", "B1", withIntents(base)));
  calls.length = 0;
  x = await run(full, { userText: "Thank you", turn: 1 });
  t("ưu tiên: đúng câu KỊCH BẢN (kể cả trùng ý định 'Thank you') → trả lời theo kịch bản", x.r.fast === true && !x.r.intent && x.r.reply === "Right this way.");
  x = await run(full, { userText: "Hello", turn: 2 });
  t("lệch kịch bản nhưng là ý định → vẫn trả ngay (ý định)", x.r.fast === true && x.r.intent === "greet");
  x = await run(full, { userText: "I would like to change the date of my booking", turn: 3 });
  const st = stats();
  t("thống kê: ghi script / intent / ai và tổng lượt", st.turns === 3 && st.script === 1 && st.intentTotal === 1 && st.intent.greet === 1 && st.ai === 1, JSON.stringify(st));
  console.log("✓ tất cả đạt (" + ok + " kiểm)");
})().catch((e) => { console.log("✗", e.message); process.exit(1); });
