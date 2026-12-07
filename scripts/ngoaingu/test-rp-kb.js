"use strict";
/* Test KHO TRI THỨC TẠI CHỖ (landing/ngoaingu/js/rp/rp-kb.js): dạy từ, từ theo chủ đề, chuyển tình huống, lưu/lấy câu hỏi hay gặp; không gọi AI khi đã có.
   Chạy: node scripts/ngoaingu/test-rp-kb.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpkb-"));
fs.writeFileSync(path.join(dir, "package.json"), '{"type":"module"}');
fs.copyFileSync(path.join(__dirname, "../../landing/ngoaingu/js/rp/rp-kb.js"), path.join(dir, "rp-kb.js"));
let ok = 0;
const t = (n, c, m) => { assert.ok(c, n + (m ? " — " + m : "")); ok++; console.log("  ✓ " + n); };
const mem = { _: {}, getItem(k) { return this._[k] || null; }, setItem(k, v) { this._[k] = String(v); } };
(async () => {
  const K = await import(path.join(dir, "rp-kb.js"));
  t("hỏi nghĩa: what does cook mean / cook là gì / how do you say quả táo", K.wordAsked("What does cook mean?") === "cook" && K.wordAsked("cook là gì") === "cook" && K.wordAsked("How do you say quả táo in English?") === "quả táo");
  t("không nhầm: câu thường / từ vựng theo chủ đề", K.wordAsked("I like to cook dinner") === null && K.wordAsked("teach me words about food") === null);
  const topics = [{ id: "food", title: { vi: "Đồ ăn thức uống", en: "Food and drink" }, words: { en: [["bread", "noun", "bánh mì", "x"], ["rice", "noun", "cơm", "y"], ["soup", "noun", "súp", "z"], ["egg", "noun", "trứng", "w"]] } },
    { id: "travel", title: { vi: "Du lịch", en: "Travel" }, words: { en: [["ticket", "noun", "vé", "a"]] } }];
  const ta = K.topicAsked("Can you teach me words about travel?", topics);
  t("từ theo chủ đề: about travel → Travel", ta && ta.topic.id === "travel");
  t("từ theo chủ đề: tiếng Việt 'dạy mình từ vựng về đồ ăn'", (K.topicAsked("dạy mình từ vựng về đồ ăn", topics) || {}).topic?.id === "food");
  t("chủ đề lạ → hỏi lại (topic null), không có chủ đề → chọn ngẫu nhiên", K.topicAsked("teach me words about dragons", topics).topic === null && !!K.topicAsked("teach me new words", topics).topic);
  const scenes = [{ id: "restaurant", te: "Ordering at a restaurant", ste: "You walk into a restaurant and order dinner.", t: "Gọi món ở nhà hàng", st: "" }, { id: "doctor", te: "Seeing a doctor", ste: "You have a fever.", t: "Khám bệnh", st: "" }];
  t("chuyển tình huống: let's practise seeing a doctor", (K.sceneAsked("Let's practice seeing a doctor", scenes) || {}).scene?.id === "doctor");
  t("chuyển tình huống: không có từ 'practise' thì không chuyển (tránh nhầm)", K.sceneAsked("I saw a doctor yesterday", scenes) === null);
  t("liệt kê tình huống", (K.sceneAsked("What situations do you have?", scenes) || {}).list === true);
  const e = { lang: "en", w: "cook", vi: "nấu ăn", gloss: "To prepare food; to heat food.", ex: "I can cook rice." };
  t("câu dạy từ: giao diện Việt có {vi} nghĩa + ví dụ", /\{vi\}.*nghĩa là “nấu ăn”/.test(K.wordReply(e, { ui: "vi" }).reply) && /I can cook rice/.test(K.wordReply(e, { ui: "vi" }).reply));
  t("câu dạy từ: giao diện Anh dùng nghĩa tiếng Anh", /"cook" means To prepare food/.test(K.wordReply(e, { ui: "en" }).reply));
  const bank = JSON.parse(fs.readFileSync(path.join(__dirname, "../../landing/ngoaingu/data/roleplay/grammar.json"), "utf8")).list;
  t("ngữ pháp: difference between much and many / when do I use an", (K.grammarAsked("What's the difference between much and many?", bank) || {}).k?.join() === "much,many" && (K.grammarAsked("When do I use a or an?", bank) || {}).k?.join() === "a,an");
  t("ngữ pháp: câu thường chứa 'do' 'does' không bị bắt nhầm", K.grammarAsked("Do you like pizza or does she?", bank) === null && K.grammarAsked("I have much work", bank) === null);
  t("cụm hữu ích: what can I say → lấy từ tips của tình huống", !!K.tipAsked("What can I say here?", { tips: [["Table for two, please.", "Cho bàn hai người."]] }) && K.tipAsked("What can I say here?", { tips: [] }) === null);
  /* câu hỏi hay gặp */
  const k = K.faqKey("What do you like to eat for breakfast?", { sit: "free-chat", level: "A2", ui: "vi" });
  t("faqKey: câu hỏi độc lập có khoá; câu phụ thuộc ngữ cảnh / thông tin riêng thì không", !!k && !K.faqKey("Why?") && !K.faqKey("What about that one?") && !K.faqKey("My name is Lan and I am twelve?") && !K.faqKey("Hello there"));
  /* withKb: dạy từ không gọi AI; câu hỏi lần 1 gọi AI + lưu; lần 2 lấy từ kho */
  let aiCalls = 0;
  const base = { async postStream(p, b, d) { aiCalls++; d("I like eggs for breakfast."); return { reply: "I like eggs for breakfast.", mood: "happy", done: false }; }, post: async () => ({}) };
  const api = K.withKb(base, { storage: mem, rnd: () => 0.1, topics: async () => topics, grammar: async () => bank, scene: () => ({ tips: [["Table for two, please.", "Cho bàn hai người."]] }), scenes: async () => scenes, word: async (q) => (q === "cook" ? e : null) });
  const turn = (userText, extra) => { let out = ""; return api.postStream("turn", { userText, ui: "vi", lang: "en", level: "A2", scenarioId: "free-chat", history: [], ...extra }, (d) => (out += d)).then((r) => ({ ...r, out })); };
  let r = await turn("What does cook mean?");
  t("dạy từ: trả ngay, không gọi AI", r.fast && r.intent === "kb-word" && aiCalls === 0 && /cook/.test(r.out));
  r = await turn("teach me words about food");
  t("từ theo chủ đề: 3 từ có nghĩa Việt, không gọi AI", r.intent === "kb-topic" && aiCalls === 0 && /bánh mì|cơm|súp|trứng/.test(r.out));
  r = await turn("Let's practice seeing a doctor");
  t("tình huống: trả switch=doctor", r.intent === "kb-scene" && r.switch === "doctor" && aiCalls === 0);
  r = await turn("What is the difference between much and many?");
  t("ngữ pháp trả ngay, không gọi AI", r.intent === "kb-grammar" && aiCalls === 0 && /countable|count/i.test(r.out));
  r = await turn("What can I say here?");
  t("cụm hữu ích trả ngay, không gọi AI", r.intent === "kb-tip" && aiCalls === 0 && /Table for two/.test(r.out));
  r = await turn("What do you like to eat for breakfast?");
  t("câu hỏi lần 1: gọi AI", !r.fast && aiCalls === 1);
  r = await turn("What do you like to eat for breakfast?");
  t("câu hỏi lần 2: lấy từ kho đã lưu, KHÔNG gọi AI", r.fast && r.intent === "kb-faq" && aiCalls === 1 && /eggs/.test(r.out));
  r = await turn("Hello can we talk about my day");
  t("câu thường vẫn qua AI", aiCalls === 2 && !r.fast);
  const jp = await api.postStream("turn", { userText: "What does cook mean?", ui: "vi", lang: "ja", scenarioId: "free-chat", history: [] }, () => {});
  t("tiếng Nhật/Hàn: không dùng dạy từ tiếng Anh (qua AI)", !jp.fast);
  /* AI báo lỗi (login / hết giờ / quá tải): ném ra đúng một lần, KHÔNG gọi AI lần hai */
  let tries = 0;
  const bad = K.withKb({ postStream: async () => { tries++; throw Object.assign(new Error("http 401"), { status: 401, code: "login" }); } }, { storage: mem, rnd: () => 0.1, topics: async () => topics, grammar: async () => bank, scene: () => ({ tips: [] }), scenes: async () => scenes, word: async () => null });
  let thrown = null;
  try { await bad.postStream("turn", { userText: "A completely new unusual sentence here", ui: "vi", lang: "en", scenarioId: "free-chat", history: [] }, () => {}); } catch (e) { thrown = e; }
  t("AI báo lỗi: ném đúng mã (login) và chỉ gọi AI MỘT lần", thrown && thrown.code === "login" && tries === 1, "tries=" + tries);
  console.log("✓ tất cả đạt (" + ok + " kiểm)");
})().catch((e) => { console.error("✗ " + e.message); process.exit(1); });
