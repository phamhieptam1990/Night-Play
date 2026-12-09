"use strict";
/* Test logic tách câu + hàng đợi đọc (landing/ngoaingu/js/rp/rp-voice.js) bằng Node, không cần trình duyệt. Chạy: node scripts/ngoaingu/test-rp-voice.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const src = fs.readFileSync(path.join(__dirname, "../../landing/ngoaingu/js/rp/rp-voice.js"), "utf8").replace(/import \* as Speech from "[^"]+";/, "const Speech = { canListen: () => false, speak: () => false, listen: () => () => {} };").replace(/import \{ isTeen \} from "[^"]+";/, "const isTeen = () => false;").replace(/import \{ silenceMs, isOn as autoOn \} from "[^"]+";/, "const silenceMs = () => 800, autoOn = () => true;").replace(/import \* as TTS from "[^"]+";/, "const TTS = { speak: () => false, stop: () => {}, prefetch: () => {} };");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpv-")), f = path.join(dir, "rp-voice.mjs");
fs.writeFileSync(f, src.replace("./rp-lang-seg.js", "./rp-lang-seg.mjs").replace("./rp-tags.js", "./rp-tags.mjs"));
fs.writeFileSync(path.join(dir, "rp-tags.mjs"), fs.readFileSync(path.join(__dirname, "../../landing/ngoaingu/js/rp/rp-tags.js"), "utf8").replace("./rp-lang-seg.js", "./rp-lang-seg.mjs"));
fs.copyFileSync(path.join(__dirname, "../../landing/ngoaingu/js/rp/rp-lang-seg.js"), path.join(dir, "rp-lang-seg.mjs"));
let ok = 0;
const t = (n, fn) => (fn(), ok++, console.log("  ✓ " + n));
import(f).then(async ({ splitSentences: S, createSpeaker }) => {
  const { segments: G } = await import(path.join(dir, "rp-lang-seg.mjs"));
  const L = (x, tg = "en") => G(x, tg).map((s) => s.lang + ":" + s.text.trim());
  t("câu thuần Anh → 1 đoạn en", () => assert.deepStrictEqual(L("Can I have a coffee, please?"), ["en:Can I have a coffee, please?"]));
  t("câu thuần Việt → 1 đoạn vi", () => assert.deepStrictEqual(L("Bạn muốn uống gì nhỉ?"), ["vi:Bạn muốn uống gì nhỉ?"]));
  t("Anh + Việt trong cùng câu", () => assert.deepStrictEqual(L("Itinerary là lịch trình."), ["en:Itinerary", "vi:là lịch trình."]));
  t("Việt rồi Anh trong ngoặc kép", () => assert.deepStrictEqual(L('Bạn thử nói "Table for two" nhé.'), ["vi:Bạn thử nói", 'en:"Table for two"', "vi:nhé."]));
  t("âm tiết Việt không dấu (cho, con) không bị tách sang giọng Anh", () => assert.deepStrictEqual(L("Bạn cho con mèo ăn nhé."), ["vi:Bạn cho con mèo ăn nhé."]));
  t("từ trung tính đứng trước chữ Anh đi theo giọng Anh", () => assert.deepStrictEqual(L("Hãy nói no, thank you nhé."), ["vi:Hãy nói", "en:no, thank you", "vi:nhé."]));
  t("âm tiết Việt không dấu (xin, em, anh, nam) KHÔNG bị đọc giọng Anh", () => {
    assert.deepStrictEqual(L("Xin chào, em khỏe không?"), ["vi:Xin chào, em khỏe không?"]);
    assert.deepStrictEqual(L("Anh Nam ăn cơm chưa?"), ["vi:Anh Nam ăn cơm chưa?"]);
  });
  t("Anh + Việt: 'em' không dấu đi theo tiếng Việt đứng sau", () => assert.deepStrictEqual(L("Hello em, tôi là Nam."), ["en:Hello", "vi:em, tôi là Nam."]));
  t("từ Anh có f,w,z,j là tiếng Anh rõ ràng: cụm liền nhau đổi giọng, từ lẻ theo giọng Việt", () => {
    assert.deepStrictEqual(L("Bạn thử nói coffee with milk nhé."), ["vi:Bạn thử nói", "en:coffee with milk", "vi:nhé."]);
    assert.deepStrictEqual(L("Bạn thử nói coffee và with nhé."), ["vi:Bạn thử nói coffee và with nhé."]);
  });
  /* thẻ ngôn ngữ AI đánh dấu {vi}…{/vi} (rp-tags.js) */
  const { runs: R, strip: ST, createStripper: CS, hasTags, voiceSegs: VS } = await import(path.join(dir, "rp-tags.mjs"));
  /* TỐC ĐỘ: feed(d, whole=true) = d là một CÂU hoàn chỉnh (server trẻ < 13) → nói NGAY, không đợi câu sau */
  const mkSp = () => { const spoken = [], sp = createSpeaker((text, r, onend) => (spoken.push(text), true), { state() {} }, { set: () => 0, clear: () => {} }); return { sp, spoken }; };
  t("học tiếng Nhật: cụm tiếng Anh chen trong câu đọc bằng giọng Anh, không phải giọng Việt", () => {
    const L = (x) => VS(x, { stack: [], seen: false }, "ja", G).map((s) => s.lang + ":" + s.text);
    assert.deepStrictEqual(L("Hãy nói: How are you? bằng tiếng Nhật."), ["vi:Hãy nói: ", "en:How are you? ", "vi:bằng tiếng Nhật."]);
    assert.ok(L("Xin chao ban, 私は学生です。")[0].startsWith("vi:Xin chao ban"));
  });
  t("xả sớm: câu đầu chưa hết đã đọc vế đầu ở dấu phẩy (≥ 14 ký tự), câu sau theo luật cũ", () => {
    const a = mkSp(); a.sp.open();
    ["Great choice today,", " what would you", " like to drink? Hot", " or iced?"].forEach((d) => a.sp.feed(d));
    assert.deepStrictEqual(a.spoken, ["Great choice today,"]);
    const b = mkSp(); b.sp.open(); ["Sure, ", "one coffee coming up."].forEach((d) => b.sp.feed(d));
    assert.deepStrictEqual(b.spoken, []);   // vế ngắn (< 14 ký tự) không cắt
    const c = mkSp(); c.sp.open(); ["It costs 1,000 dong in total", " today."].forEach((d) => c.sp.feed(d));
    assert.deepStrictEqual(c.spoken, []);   // số có dấu phẩy không phải chỗ ngắt
  });
  t("tốc độ: feed(câu, true) nói ngay; mặc định (false) vẫn đợi câu sau như cũ", () => {
    const a = mkSp(); a.sp.open(); a.sp.feed("Hi, I'm Bubi!", true);
    assert.deepStrictEqual(a.spoken, ["Hi, I'm Bubi!"]);
    const b = mkSp(); b.sp.open(); b.sp.feed("Hi, I'm Bubi!");
    assert.deepStrictEqual(b.spoken, []);
  });
  t("tốc độ: câu nói ngay không bị đọc lại ở finish (fed là chữ thật)", () => {
    const a = mkSp(); a.sp.open(); a.sp.feed("Hi, I'm Bubi!", true); a.sp.feed(" What would you like?", true);
    a.sp.finish("Hi, I'm Bubi! What would you like?", false);
    assert.deepStrictEqual(a.spoken.length, 1);   // câu 1 đang đọc (say chưa gọi onend) → hàng đợi giữ câu 2; không có bản đọc lại câu 1
    assert.ok(!a.spoken.slice(1).includes("Hi, I'm Bubi!"));
  });
  t("tốc độ: mảnh kết thúc bằng thẻ đóng sau dấu chấm cũng coi là hết câu", () => {
    const a = mkSp(); a.sp.open(); a.sp.feed("{vi}Chào bạn!{/vi}", true);
    assert.deepStrictEqual(a.spoken, ["{vi}Chào bạn!{/vi}"]);
  });
  t("thẻ: strip bỏ thẻ + mẩu thẻ dở ở cuối", () => { assert.strictEqual(ST("{vi}Xin chào.{/vi} Hello"), "Xin chào. Hello"); assert.strictEqual(ST("Hello {v"), "Hello "); assert.strictEqual(ST("Hi {/vi"), "Hi "); });
  t("thẻ: hasTags", () => { assert(hasTags("a {vi}b{/vi}")); assert(!hasTags("a b")); });
  t("thẻ: bộ bỏ thẻ cho luồng ghép được thẻ bị cắt giữa hai mảnh", () => { const c = CS(); const out = ["{v", "i}Xin ", "chào.{/", "vi} Hel", "lo"].map((d) => c.push(d)).join(""); assert.strictEqual(out, "Xin chào. Hello"); });
  t("thẻ: runs tách đoạn Việt / mặc định, at khớp chữ đã bỏ thẻ", () => {
    const st = { stack: [], seen: false }, r = R("{vi}Bạn thử nói nhé.{/vi} Can I have a coffee, please?", st);
    assert.deepStrictEqual(r.runs.map((x) => (x.lang || "def") + ":" + x.text.trim()), ["vi:Bạn thử nói nhé.", "def:Can I have a coffee, please?"]);
    assert.ok(r.runs.every((x) => r.plain.slice(x.at, x.at + x.text.length) === x.text));
    assert.strictEqual(st.stack.length, 0);
  });
  t("thẻ: mở ở câu này đóng ở câu sau (trạng thái mang sang)", () => {
    const st = { stack: [], seen: false };
    assert.strictEqual(R("{vi}Xin chào.", st).runs[0].lang, "vi"); assert.strictEqual(st.stack.length, 1);
    assert.strictEqual(R("Bạn khỏe không?{/vi}", st).runs[0].lang, "vi"); assert.strictEqual(st.stack.length, 0);
    assert.strictEqual(R("Fine, thanks.", st).runs[0].lang, null);
  });
  t("thẻ: dấu câu đứng riêng gộp vào đoạn trước (không đọc 'chấm' bằng giọng khác)", () => assert.deepStrictEqual(R("{vi}Xin chào{/vi}.", { stack: [], seen: false }).runs.map((x) => x.text), ["Xin chào."]));
  t("thẻ: tách câu không cắt ngang thẻ đóng ngay sau dấu chấm", () => assert.deepStrictEqual(S("{vi}Bạn thử nói nhé.{/vi} Can I have a coffee, please?", true).sents, ["{vi}Bạn thử nói nhé.{/vi}", "Can I have a coffee, please?"]));
  /* kế hoạch đọc một câu (voiceSegs): thẻ + đoán cho phần không thẻ */
  const V = (x, st = { stack: [], seen: false }) => VS(x, st, "en", G).map((s) => s.lang + ":" + s.text.trim());
  t("AI dùng {en} nhưng QUÊN {vi}: phần Việt không thẻ vẫn giọng Việt (không bị đọc giọng Anh)", () => assert.deepStrictEqual(V("Bạn có thể chọn {en}one{/en}, {en}two{/en} hoặc {en}three{/en}."), ["vi:Bạn có thể chọn", "en:one, two", "vi:hoặc", "en:three."]));
  t("không thẻ nào: đoán như cũ", () => assert.deepStrictEqual(V("Bạn có thể chọn one, two hoặc three."), ["vi:Bạn có thể chọn", "en:one, two", "vi:hoặc three."]));
  t("đủ thẻ: theo thẻ", () => assert.deepStrictEqual(V("{vi}Bạn có thể chọn {en}one{/en}, {en}two{/en} hoặc {en}three{/en}.{/vi}"), ["vi:Bạn có thể chọn", "en:one, two", "vi:hoặc", "en:three."]));
  t("câu Anh thuần có {en} thừa: vẫn Anh", () => assert.deepStrictEqual(V("What would you like? {en}Coffee{/en} or tea?"), ["en:What would you like?", "en:Coffee", "en:or tea?"]));
  t("thẻ {en} lồng trong {vi}: từ đang giải nghĩa đọc giọng Anh, phần còn lại giọng Việt", () => {
    const st = { stack: [], seen: false }, r = R("{vi}{en}Itinerary{/en} là lịch trình.{/vi} It is a plan.", st);
    assert.deepStrictEqual(r.runs.map((x) => (x.lang || "def") + ":" + x.text.trim()), ["en:Itinerary", "vi:là lịch trình.", "def:It is a plan."]);
    assert.ok(r.runs.every((x) => r.plain.slice(x.at, x.at + x.text.length) === x.text));
    assert.strictEqual(st.stack.length, 0);
  });
  t("thẻ {en}: trạng thái lồng mang sang câu sau (en mở ở câu này, đóng ở câu sau)", () => {
    const st = { stack: [], seen: false };
    assert.strictEqual(R("{vi}Bạn nói {en}thank", st).runs[1].lang, "en"); assert.deepStrictEqual(st.stack, ["vi", "en"]);
    assert.strictEqual(R("you very much{/en} nhé.{/vi}", st).runs[0].lang, "en"); assert.deepStrictEqual(st.stack, []);
  });
  t("thẻ: strip/stripper hiểu cả {en}, mẩu thẻ dở {e / {/en", () => {
    assert.strictEqual(ST("{vi}{en}Itinerary{/en} là lịch trình.{/vi}"), "Itinerary là lịch trình.");
    assert.strictEqual(ST("Hi {/en"), "Hi "); assert.strictEqual(ST("Hi {e"), "Hi ");
    const c = CS(); assert.strictEqual(["{vi}{e", "n}Hel", "lo{/e", "n}"].map((d) => c.push(d)).join(""), "Hello");
  });
  t("thẻ: tách câu không cắt ngang {/en} / {/vi} đứng ngay sau dấu chấm", () => assert.deepStrictEqual(S("{vi}Nói {en}Thank you.{/en}{/vi} Next one here.", true).sents, ["{vi}Nói {en}Thank you.{/en}{/vi}", "Next one here."]));
  t("thẻ: từ Việt KHÔNG dấu trong thẻ vẫn đọc giọng Việt (không còn đoán theo chữ cái)", () => {
    const r = R("{vi}Xin chào em{/vi} nice to meet you", { stack: [], seen: false });
    assert.deepStrictEqual(r.runs.map((x) => (x.lang || "def") + ":" + x.text.trim()), ["vi:Xin chào em", "def:nice to meet you"]);
  });
  t("từ Anh LẺ giữa câu Việt (latte, menu) KHÔNG cắt vụn sang giọng Anh", () => {
    assert.deepStrictEqual(L("Bạn muốn uống latte hay cappuccino nào?"), ["vi:Bạn muốn uống latte hay cappuccino nào?"]);
    assert.deepStrictEqual(L("Mình có sẵn menu đây."), ["vi:Mình có sẵn menu đây."]);
    assert.deepStrictEqual(L("Bạn thử dùng email để gửi nhé."), ["vi:Bạn thử dùng email để gửi nhé."]);
  });
  t("cụm Anh liền nhau (≥ 2 từ rõ ràng) giữa câu Việt vẫn giọng Anh", () => assert.deepStrictEqual(L("Hãy nói thank you với cô ấy nhé."), ["vi:Hãy nói", "en:thank you", "vi:với cô ấy nhé."]));
  t("các đoạn ghép lại đúng bằng câu gốc, at khớp vị trí", () => {
    const x = 'Từ "apple" nghĩa là quả táo, còn "banana" là quả chuối.', g = G(x, "en");
    assert.strictEqual(g.map((s) => s.text).join(""), x);
    assert.ok(g.every((s) => x.slice(s.at, s.at + s.text.length) === s.text) && g[0].at === 0);
  });
  t("ngôn ngữ đang học là tiếng Nhật: chữ Nhật theo giọng ja", () => assert.deepStrictEqual(L("Bạn thử nói こんにちは nhé.", "ja"), ["vi:Bạn thử nói", "ja:こんにちは", "vi:nhé."]));
  t("tách câu thường, giữ phần dở", () => {
    const r = S("Hi there. How are you? I am", false);
    assert.deepStrictEqual(r.sents, ["Hi there.", "How are you?"]);
    assert.strictEqual(r.rest.trim(), "I am");
  });
  t("dấu chấm cuối bộ đệm chưa đủ (có thể là 3.5)", () => assert.deepStrictEqual(S("It costs 3.", false).sents, []));
  t("số thập phân và viết tắt không cắt", () => {
    assert.deepStrictEqual(S("It is 3.5 dollars. Mr. Lee waits. ok", false).sents, ["It is 3.5 dollars.", "Mr. Lee waits."]);
  });
  t("CJK cắt ngay tại 。！？", () => assert.deepStrictEqual(S("こんにちは。元気ですか？はい", false).sents, ["こんにちは。", "元気ですか？"]));
  t("final đọc nốt phần còn lại", () => assert.deepStrictEqual(S("Nice to meet you", true).sents, ["Nice to meet you"]));
  t("câu quá ngắn gộp với câu sau", () => assert.deepStrictEqual(S("Hi. Nice to see you again. ", false).sents, ["Hi. Nice to see you again."]));
  t("đoạn dài không dấu câu bị ngắt", () => {
    const r = S("word ".repeat(60), true);
    assert.ok(r.sents.length >= 2 && r.sents.every((x) => x.length <= 150));
  });
  // hàng đợi
  const mk = () => {
    const log = [], ends = [], st = [], timers = [];
    let playing = 0, overlap = false;
    const say = (text, rate, onend) => ((playing++ > 0 && (overlap = true)), log.push([text, rate]), ends.push(() => (playing--, onend())), true);
    const T = { set: (fn) => (timers.push(fn), timers.length), clear: () => {} };
    let idle = 0;
    const sp = createSpeaker(say, { state: (v) => st.push(v), idle: () => idle++ }, T);
    return { sp, log, ends, st, timers, get overlap() { return overlap; }, get idle() { return idle; }, flush: () => timers.splice(0).forEach((x) => x()) };
  };
  t("đọc từng câu theo thứ tự, không chồng, idle một lần khi hết", () => {
    const m = mk();
    m.sp.open();
    ["Hello the", "re. How are", " you today? Fin", "e."].forEach((d) => m.sp.feed(d));
    assert.deepStrictEqual(m.log.map((x) => x[0]), ["Hello there."]);   // câu 2 phải chờ câu 1
    m.ends.shift()();
    assert.deepStrictEqual(m.log.map((x) => x[0]), ["Hello there.", "How are you today?"]);
    m.sp.finish("Hello there. How are you today? Fine.", false);
    m.ends.shift()();
    m.ends.shift()();
    assert.deepStrictEqual(m.log.map((x) => x[0]), ["Hello there.", "How are you today?", "Fine."]);
    assert.ok(!m.overlap);
    m.flush();
    assert.strictEqual(m.idle, 1);
    assert.strictEqual(m.sp.busy, false);
  });
  t("replace: dừng cũ, đọc bản an toàn, không đọc phần dở", () => {
    const m = mk();
    m.sp.open();
    m.sp.feed("Bad words here. More bad");
    m.sp.finish("Let us talk about something else.", true);
    assert.strictEqual(m.log[m.log.length - 1][0], "Let us talk about something else.");
    m.ends[0]();   // onend của lệnh đã bị huỷ không được làm hỏng hàng
    assert.ok(m.sp.busy);
  });
  t("stop xoá hàng; onend muộn không phát câu kế; idle không bắn", () => {
    const m = mk();
    m.sp.open();
    m.sp.feed("One sentence here. Two sentence here. Three sentence here. ");
    m.sp.stop();
    m.ends.forEach((e) => e());
    m.flush();
    assert.strictEqual(m.log.length, 1);
    assert.strictEqual(m.idle, 0);
    assert.strictEqual(m.sp.busy, false);
  });
  t("nói chậm 0.7 áp cho câu sau", () => {
    const m = mk();
    m.sp.setSlow(true);
    m.sp.say("Hello there my friend.");
    assert.strictEqual(m.log[0][1], 0.7);
    m.sp.stop();
    m.sp.setSlow(false);
    m.sp.say("Hello there my friend.");
    assert.strictEqual(m.log[1][1], 1);
  });
  t("không có giọng (say=false): vẫn xong, bắn idle", () => {
    const log = [], timers = [];
    let idle = 0;
    const sp = createSpeaker(() => false, { idle: () => idle++ }, { set: (f) => timers.push(f), clear() {} });
    sp.say("No voice available here.");
    timers.splice(0).forEach((f) => f());
    assert.strictEqual(idle, 1);
  });
  t("watchdog: máy không báo onend vẫn sang câu kế", () => {
    const timers = [], log = [];
    const sp = createSpeaker((x) => (log.push(x), true), {}, { set: (f) => timers.push(f), clear() {} });
    sp.say("First sentence is here. Second sentence is here.");
    assert.strictEqual(log.length, 1);
    timers[0]();
    assert.strictEqual(log.length, 2);
  });
  t("watchdog: trước khi có tiếng chờ lâu (9 s), có tiếng rồi mới tính lại hạn ngắn", () => {
    const tm = [], log = [];
    let hk;
    const sp = createSpeaker((x, r, d, h) => (hk = h, log.push(x), true), { sent: () => ({ start() {} }) }, { set: (f, ms) => { const o = { f, ms, off: false }; tm.push(o); return o; }, clear: (o) => { if (o) o.off = true; } });
    sp.say("Hi there. Next one is here.");
    assert.strictEqual(tm[tm.length - 1].ms, 9000);
    hk.start();
    const last = tm[tm.length - 1];
    assert.ok(tm[0].off && last.ms >= 4500 && last.ms < 9000, "ms=" + last.ms);
    last.f();
    assert.strictEqual(log.length, 2);
  });
  t("song ngữ: tách 'Bạn thử nói nhé:' khỏi câu Anh trong ngoặc để mỗi câu một giọng", () => {
    const r = S('Chào bạn! Bạn thử nói nhé: "Can I have a coffee, please?" Mình sẽ phục vụ bạn ngay.', true);
    assert.deepStrictEqual(r.sents, ["Chào bạn!", "Bạn thử nói nhé:", '"Can I have a coffee, please?"', "Mình sẽ phục vụ bạn ngay."]);
  });
  t("dấu hai chấm thường (không ngoặc kép) không bị tách", () => assert.deepStrictEqual(S("Menu today: soup and salad.", true).sents, ["Menu today: soup and salad."]));
  console.log("✓ " + ok + " ca đạt");
}).catch((e) => (console.error("✗", e), process.exit(1)));
