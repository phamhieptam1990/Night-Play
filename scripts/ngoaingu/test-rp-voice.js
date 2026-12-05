"use strict";
/* Test logic tách câu + hàng đợi đọc (landing/ngoaingu/js/rp/rp-voice.js) bằng Node, không cần trình duyệt. Chạy: node scripts/ngoaingu/test-rp-voice.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const src = fs.readFileSync(path.join(__dirname, "../../landing/ngoaingu/js/rp/rp-voice.js"), "utf8").replace(/import \* as Speech from "[^"]+";/, "const Speech = { canListen: () => false, speak: () => false, listen: () => () => {} };");
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "rpv-")), "rp-voice.mjs");
fs.writeFileSync(f, src);
let ok = 0;
const t = (n, fn) => (fn(), ok++, console.log("  ✓ " + n));
import(f).then(({ splitSentences: S, createSpeaker }) => {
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
  t("song ngữ: tách 'Bạn thử nói nhé:' khỏi câu Anh trong ngoặc để mỗi câu một giọng", () => {
    const r = S('Chào bạn! Bạn thử nói nhé: "Can I have a coffee, please?" Mình sẽ phục vụ bạn ngay.', true);
    assert.deepStrictEqual(r.sents, ["Chào bạn!", "Bạn thử nói nhé:", '"Can I have a coffee, please?"', "Mình sẽ phục vụ bạn ngay."]);
  });
  t("dấu hai chấm thường (không ngoặc kép) không bị tách", () => assert.deepStrictEqual(S("Menu today: soup and salad.", true).sents, ["Menu today: soup and salad."]));
  console.log("✓ " + ok + " ca đạt");
}).catch((e) => (console.error("✗", e), process.exit(1)));
