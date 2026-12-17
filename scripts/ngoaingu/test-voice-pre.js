/* Test voice-pre: khoá khớp node↔trình duyệt (cùng một tệp UMD), index, has/play/stop với Audio + fetch giả. node scripts/ngoaingu/test-voice-pre.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const J = path.join(__dirname, "../../landing/ngoaingu/js/learn/");
const K = require(J + "voice-pre-key.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error("✗ " + m); } };
/* 1) khoá: chạy lại voice-pre-key.js trong ngữ cảnh "trình duyệt" (không có module) → cùng kết quả */
const ctx = { globalThis: null }; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync(J + "voice-pre-key.js", "utf8"), ctx);
const B = ctx.VoicePreKey;
for (const [l, t] of [["en", "Hello, World!"], ["en", "don’t"], ["vi", "Xin chào"], ["ja", "五歳です。"], ["ko", "안녕하세요"]]) {
  ok(B.hash(l, t) === K.hash(l, t), "hash lệch " + t); ok(B.file(l, null, t) === K.file(l, null, t), "file lệch " + t);
}
ok(K.hash("en", "Hello!") === K.hash("en", " hello "), "norm: Hello! = hello");
ok(K.hash("en", "a") !== K.hash("vi", "a"), "khác ngôn ngữ phải khác khoá");
ok(K.voiceFor("en") === "af_sarah" && K.voiceFor("en", "am_michael") === "am_michael" && K.voiceFor("en", "af_sarah") === "af_sarah" && K.voiceFor("vi", "Minh Quân") === "Minh Quân", "voiceFor cặp đã chốt");
ok(K.slug("Trúc Ly") === "truc-ly" && K.slug("af_sarah") === "af-sarah", "slug");
ok(K.file("en", "af_sarah", "cat") === "en/af-sarah/" + K.hash("en", "cat") + ".mp3", "đường dẫn tệp");
/* 2) module runtime với giả lập */
const files = ["cat", "Good morning!", "I like apples."], tok = files.map(t => K.token("en", t)).join("");
const listeners = []; let played = [];
class FakeAudio { constructor() { this.paused = true; } play() { played.push(this.src); this.paused = false; setTimeout(() => this.onplaying && this.onplaying(), 1); setTimeout(() => this.onended && this.onended(), 5); return Promise.resolve(); } pause() { this.paused = true; } }
const g = { fetch: async u => /index\.en\.af-sarah\.json\?v=/.test(u) ? { ok: true, json: async () => ({ v: 1, n: 3, h: tok }) } : { ok: false }, Audio: FakeAudio };
let src = fs.readFileSync(J + "voice-pre.js", "utf8").replace(/^import .*$/m, "").replace(/^export (const|function) /gm, "$1 ").replace("const K = globalThis.VoicePreKey;", "const K = VoicePreKey;");
const names = [...src.matchAll(/^(?:const|function) (setBase|setVoiceResolver|load|has|stop|play)\b/gm)].map(m => m[1]);
const M = new Function("VoicePreKey", "fetch", "Audio", "window", src + "\nreturn {" + names.join(",") + "};")(K, g.fetch, g.Audio, undefined);
(async () => {
  ok(!M.has("cat", "en"), "has trước khi nạp phải false"); ok(M.play("cat", "en") === false, "play khi chưa nạp phải false");
  await M.load("en");
  ok(M.has("cat", "en") && M.has("good morning", "en") && M.has("I like apples", "en"), "has sau khi nạp");
  ok(!M.has("dog", "en") && !M.has("x".repeat(300), "en"), "has false với chữ lạ/quá dài");
  let ev = []; const r = M.play("Good morning!", "en", { rate: 0.8, onstart: () => ev.push("s"), onend: () => ev.push("e") });
  ok(r === true && played[0].endsWith(K.file("en", "af_sarah", "Good morning!")), "play đúng URL: " + played[0]);
  await new Promise(r => setTimeout(r, 30)); ok(ev.join("") === "se", "sự kiện onstart/onend: " + ev.join(""));
  ev = []; M.play("cat", "en", { onstart: () => ev.push("s"), onend: () => ev.push("e") }); M.stop(); ok(ev.includes("e"), "stop gọi onend");
  M.setVoiceResolver(() => "am_adam"); await M.load("en"); ok(!M.has("cat", "en"), "đổi giọng → index giọng khác (chưa có) → false");
  console.log(bad ? "✗ " + bad + " lỗi" : "✓ test-voice-pre đạt"); process.exit(bad ? 1 : 0);
})();
