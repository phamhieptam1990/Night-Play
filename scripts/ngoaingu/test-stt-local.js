"use strict";
/* Test logic nghe trên máy (landing/ngoaingu/js/stt/local.js) bằng Node với micro + Whisper GIẢ: chữ hiện dần lúc nói, bấm gửi có chữ gần như tức thì khi bản chép tạm còn mới,
   chép lại phần cuối khi bản tạm đã cũ, quiet không chép tạm. Chạy: node scripts/ngoaingu/test-stt-local.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const js = path.join(__dirname, "../../landing/ngoaingu/js/stt/");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "stl-"));
fs.writeFileSync(path.join(dir, "local.mjs"), fs.readFileSync(js + "local.js", "utf8").replace("./capture.js", "./capture.mjs").replace("./engine.js", "./engine.mjs").replace("../learn/stt-bubble.js", "./bubble.mjs").replace("./clean.js", "./clean.mjs").replace("./typer.js", "./typer.mjs"));
fs.copyFileSync(js + "clean.js", path.join(dir, "clean.mjs"));
fs.copyFileSync(js + "typer.js", path.join(dir, "typer.mjs"));
fs.writeFileSync(path.join(dir, "bubble.mjs"), "export const open=()=>{},update=()=>{},close=()=>{globalThis.__closed=(globalThis.__closed||0)+1},setLevel=()=>{},setLabel=()=>{};");
fs.writeFileSync(path.join(dir, "capture.mjs"), "export const supported=()=>true; export const open=async(fn)=>{globalThis.__frame=fn;return()=>{}};");
fs.writeFileSync(path.join(dir, "engine.mjs"), `export const state=()=>({ready:true,fail:null,pct:100}),preload=()=>{},onProgress=()=>()=>{},supported=()=>true,whenReady=async()=>true;
let n=0;export const busy=()=>globalThis.__busy>0, transcribe=(pcm,lang)=>{globalThis.__calls.push(pcm.length);(globalThis.__langs=globalThis.__langs||[]).push(lang);globalThis.__busy++;return new Promise((r)=>setTimeout(()=>{globalThis.__busy--;r({text:"hello world "+(n++)})},globalThis.__delay));};`);
globalThis.document = { documentElement: { lang: "vi" } };
globalThis.navigator = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FR = 1360; // 85 ms ở 16 kHz
const frames = (n, rms) => { for (let i = 0; i < n; i++) globalThis.__frame(new Float32Array(FR), rms); };
let ok = 0;
const t = (n, c, m) => { assert.ok(c, n + (m ? " — " + m : "")); ok++; console.log("  ✓ " + n); };
(async () => {
  const { listenLocal } = await import(path.join(dir, "local.mjs"));
  const run = async (opt, body, lang) => {
    globalThis.__calls = []; globalThis.__busy = 0; globalThis.__delay = 20;
    const ev = { interim: [], text: null, textAt: 0, end: null, errors: [] };
    const stop = listenLocal(lang || "vi", { silenceMs: 60000, hold: true, ...opt, onInterim: (x) => ev.interim.push(x), onText: (x) => ((ev.text = x), (ev.textAt = performance.now())), onEnd: (g) => (ev.end = g), onError: (c) => ev.errors.push(c) });
    await sleep(5);
    frames(3, 0.002);   // nền yên tĩnh → đặt ngưỡng
    await body(ev, stop);
    return ev;
  };
  let ev = await run({}, async (e, stop) => {
    frames(9, 0.12);   // ~1.5 s nói → đúng lúc chép tạm lần đầu
    await sleep(250);
    t("chữ HIỆN DẦN khi đang nói (onInterim có chữ trước khi bấm gửi)", e.interim.length > 0 && /hello world/.test(e.interim[e.interim.length - 1]), JSON.stringify(e.interim));
    const calls = globalThis.__calls.length;
    frames(3, 0.12);   // nói thêm 0.25 s (≤ 0.3 s) rồi bấm gửi
    const t0 = performance.now(); stop(); await sleep(5);
    t("bấm gửi: bản chép tạm còn mới → có chữ gần như TỨC THÌ, không chép lại", e.text && e.textAt - t0 < 15 && globalThis.__calls.length === calls, "gọi chép: " + calls + "→" + globalThis.__calls.length + ", " + (e.textAt - t0).toFixed(1) + " ms");
    t("bấm gửi: onEnd(true), không lỗi", e.end === true && !e.errors.length);
  });
  ev = await run({}, async (e, stop) => {
    frames(9, 0.12); await sleep(80);
    frames(4, 0.002);   // người học im lặng 0.34 s rồi mới bấm gửi: đoạn im lặng KHÔNG làm bản tạm thành "cũ"
    const calls = globalThis.__calls.length; stop(); await sleep(5);
    t("im lặng cuối trước khi bấm gửi không bắt chép lại", !!e.text && globalThis.__calls.length === calls, "gọi chép: " + calls + "→" + globalThis.__calls.length);
  });
  ev = await run({}, async (e, stop) => {
    frames(9, 0.12); await sleep(80);
    frames(5, 0.12);   // nói thêm 0.43 s sau lần chép tạm cuối → bản tạm đã cũ
    const calls = globalThis.__calls.length; stop(); await sleep(80);
    t("bản chép tạm đã cũ (> 0.3 s tiếng nói mới) → chép lại phần cuối rồi mới gửi", globalThis.__calls.length === calls + 1 && !!e.text, "gọi chép: " + calls + "→" + globalThis.__calls.length);
  });
  ev = await run({}, async (e, stop) => {
    globalThis.__delay = 300;   // chép chậm 300 ms
    frames(9, 0.12); await sleep(450);
    frames(6, 0.12);   // nói thêm → bản tạm đã cũ, cần chép lại phần cuối
    globalThis.__closed = 0; stop();
    t("bấm dừng: bong bóng ĐÓNG NGAY (trước khi chép xong)", globalThis.__closed >= 1 && !e.text, "closed=" + globalThis.__closed);
    await sleep(500);
    t("bấm dừng: chép nền xong vẫn trả chữ qua onText", !!e.text && e.end === true);
  });
  t("typer: chữ hiện từng từ một rồi đủ câu", await (async () => {
    const { createTyper } = await import(path.join(dir, "typer.mjs")); const got = []; const ty = createTyper((x) => got.push(x), 10);
    ty.set("một hai ba bốn", 0); await sleep(80);
    ty.set("một hai ba bốn năm", 0); await sleep(60);
    ty.set("một sửa ba", 0); await sleep(60);
    ty.stop();
    return got[0] === "một" && got.includes("một hai ba bốn") && got.includes("một hai ba bốn năm") && got.includes("một sửa") && got[got.length - 1] === "một sửa ba";
  })());
  ev = await run({ quiet: true }, async (e, stop) => {
    frames(25, 0.12); await sleep(60);
    t("quiet: không chép tạm lúc đang nói", e.interim.length === 0 && globalThis.__calls.length === 0);
    stop(); await sleep(60);
    t("quiet: bấm gửi vẫn chép phần đã nói", !!e.text && globalThis.__calls.length === 1);
  });
  ev = await run({}, async (e, stop) => {
    stop(); await sleep(20);
    t("bấm gửi khi chưa nói gì → nospeech", e.errors.includes("nospeech") && e.end === false);
  });
  /* ngôn ngữ nhận dạng: ép đúng tiếng đang luyện, trừ khi cb.mixed (khung chat song ngữ / tìm từ "tất cả") thì để Whisper tự nhận */
  const langOf = async (lang, opt) => { globalThis.__langs = []; const e = await run(opt, async (x, stop) => { frames(9, 0.12); await sleep(60); stop(); await sleep(40); }, lang); return globalThis.__langs[0]; };
  t("trang luyện tiếng Nhật: ép 'japanese'", (await langOf("ja", {})) === "japanese");
  t("trang luyện tiếng Hàn: ép 'korean'", (await langOf("ko", {})) === "korean");
  t("trang luyện tiếng Anh: ép 'english'", (await langOf("en", {})) === "english");
  t("khung chat / tìm từ 'tất cả' (mixed): tự nhận tiếng (null)", (await langOf("en", { mixed: true })) === null);
  console.log("✓ tất cả đạt (" + ok + " kiểm)");
})().catch((e) => { console.log("✗", e.message); process.exit(1); });
