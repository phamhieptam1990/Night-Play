/* GIỌNG ĐỌC STREAM TỪ MÁY CHỦ (Kokoro tiếng Anh + VieNeu tiếng Việt qua /api/roleplay/tts), có dự phòng giọng máy. rp-voice.js dùng speak() ở đây thay cho Speech.speak.
   - Mỗi câu = một Clip: tải PCM 16-bit 24 kHz theo MẨU (mẩu đầu tới là phát ngay bằng WebAudio, các mẩu sau nối liền không khe).
   - prefetch(text, lang): xin clip ngay khi câu vào hàng đợi → câu sau đã có sẵn âm thanh khi câu trước đọc xong. Cache theo (tiếng+giọng+chữ), tối đa 24 clip.
   - Dự phòng: chưa có mẩu nào sau 4,5 s / lỗi trước khi có tiếng / AudioContext bị chặn → Speech.speak (giọng máy) NGAY. Lỗi liên tiếp 3 lần hoặc máy chủ báo không có giọng → tắt 5 phút.
   - Hàng đợi tải: tối đa MAXP stream cùng lúc (chia băng thông máy chủ giọng thì câu đầu chậm/giật); clip speak() cần phát được ƯU TIÊN (chạy ngay); warm() nhường câu thật.
   - Câu đệm (speak với o.filler): kênh riêng, stop() KHÔNG cắt; câu AI tới sau chờ câu đệm xong tối đa FL_WAIT ms rồi mới phát (stop(true) cắt cả câu đệm).
   - unlock(): gọi trong cử chỉ người dùng để AudioContext chung chạy được (iPhone).
   - stop(): dừng phát, HUỶ các clip đang tải dở (huỷ cả kết nối tới máy chủ giọng). */
import * as Speech from "../learn/speech.js";
import { streamBinary, getJson } from "./rp-api.js";
import { getPersona } from "./rp-persona.js";
import { chosen, chosenDevice } from "./rp-voice-pick.js";
import { mode } from "./rp-voice-mode.js";
import { voiceSegs } from "./rp-tags.js";
import { segments } from "./rp-lang-seg.js";
import { restAfter, expectSec } from "../learn/speak-split.js";   // bé tự chọn giọng (ưu tiên hơn giọng gán theo linh vật)

/* giọng theo tính cách (bảng giọng đã duyệt: docs/PLAN-NGOAINGU-TTS-GIONG-THAT.md mục 2); tiếng Việt: nữ Trúc Ly, nam theo VI_MALE */
const EN = { buddy: "af_heart", "cafe-order": "af_bella", "new-friend": "am_fenrir", "lost-toy": "af_sarah", "shop-clothes": "bf_alice", "ask-way": "am_adam", "pet-shop": "am_liam", "school-lunch": "af_sarah", "rainy-day": "am_liam" };
const VI_FEMALE = { "cafe-order": "Mỹ Duyên", "lost-toy": "Thùy Dung", "shop-clothes": "Kim Thanh", "school-lunch": "Thục Đoan" };   // còn lại (Bubi) = Trúc Ly
const VI_MALE = { "new-friend": "Hải Đăng", "ask-way": "Quốc Tuấn", "pet-shop": "Thái Sơn", "rainy-day": "Hải Đăng" };   // giọng nam tiếng Việt chủ site chọn: Hải Đăng, Quốc Tuấn, Thái Sơn
export const voiceFor = (lang, persona) => {
  const mine = chosen(lang);
  if (mine) return mine;
  const p = persona === undefined ? getPersona() : persona;
  return lang === "vi" ? VI_MALE[p] || VI_FEMALE[p] || "Trúc Ly" : lang === "ja" ? "jf_alpha" : lang === "ko" ? "KR" : EN[p] || EN.buddy;
};
/* MỘT GIỌNG: VieNeu đọc được cả tiếng Anh xen trong câu Việt → mọi đoạn (Việt lẫn Anh) gửi lên giọng VieNeu của linh vật, hết xen kẽ hai chất giọng và hết khe giữa các đoạn.
   Chế độ do người học chọn trong menu ⋯ (rp-voice-mode.js); "device" = không gọi máy chủ, dùng giọng máy. */
const one = () => mode() === "one";   // popup "Kiểu giọng" (rp-voice-mode.js): split | one | device
const srvLang = (lang) => (lang === "en" && one() ? "vi" : lang);   // "một giọng" chỉ áp cho tiếng Anh (VieNeu đọc được Anh); Nhật/Hàn không có
const srvVoice = (lang) => voiceFor(srvLang(lang));
const SR = 24000, WAIT = 4500, MAX = 48, MINBUF = 1.0, MINBUF_SHORT = 0.4;   // MINBUF: giây âm thanh phải có sẵn mới bắt đầu phát (máy chủ chỉ nhanh ~1,5× thời gian thực → phát ngay mẩu đầu thì mẩu sau tới trễ, giọng giật)
const STALL = 5000, TRUNC = 0.45;   // STALL: đã phát hết mẩu có mà máy chủ im quá STALL ms → đọc nốt phần còn lại bằng giọng máy; TRUNC: stream đóng sớm với <45% thời lượng dự kiến = bị cắt
const MAXP = 2, FL_WAIT = 1200, RESUME_WAIT = 800, SLOT_MAX = 20000;   // SLOT_MAX: stream treo quá lâu thì trả suất tải cho câu khác
let avail = null, off = 0, fails = 0, gen = 0, cur = null, ctx = null, fcur = null, fgen = 0, fl = 0, flW = [];   // fcur/fgen/fl/flW: kênh câu đệm
let active = 0, waitQ = [];   // hàng đợi tải
const cache = new Map();   // key → Clip
const langs = new Set(["en", "vi"]);   // ngôn ngữ máy chủ giọng đọc được (cập nhật từ tts/status)
const usable = (lang) => !!(typeof window !== "undefined" && mode() !== "device" && (window.AudioContext || window.webkitAudioContext) && langs.has(lang) && Date.now() > off);
const bad = () => { if (++fails >= 3) { off = Date.now() + 300000; fails = 0; } };
const audio = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)());
/* gọi TRONG cử chỉ người dùng: tạo/mở AudioContext CHUNG + phát một mẫu im (iPhone chỉ mở khoá ctx đã được chạm trong cử chỉ) */
export function unlock() {
  try {
    if (!(window.AudioContext || window.webkitAudioContext)) return;
    const a = audio();
    a.resume && a.resume().catch(() => {});
    const s = a.createBufferSource();
    s.buffer = a.createBuffer(1, 1, SR);
    s.connect(a.destination);
    s.start(0);
  } catch (e) {}
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (!document.hidden && ctx && ctx.state !== "running") ctx.resume().catch(() => {}); });
/* hàng đợi tải: run = bắt đầu tải ngay; pump = lấp suất trống (clip speak() cần > câu thường > câu đệm warm) */
function run(c) {
  const i = waitQ.indexOf(c);
  if (i >= 0) waitQ.splice(i, 1);
  if (c.running || c.done) return;
  c.running = true;
  active++;
  c.slotT = setTimeout(() => c.free(), SLOT_MAX);
  c.go();
}
function pump() {
  waitQ = waitQ.filter((c) => !c.done);
  while (active < MAXP && waitQ.length) run(waitQ.find((c) => c.prio) || waitQ.find((c) => !c.warm) || waitQ[0]);
}
function enqueue(c) {
  if (active < MAXP && !(c.warm && waitQ.some((x) => !x.warm))) run(c);
  else waitQ.push(c);
}
const promote = (c) => { c.prio = true; if (!c.running && !c.done) run(c); };   // câu sắp phát: bắt đầu ngay, kể cả khi đủ MAXP stream
async function status() {
  if (avail === null) avail = getJson("tts/status").then((j) => (j && Array.isArray(j.langs) && j.langs.forEach((l) => langs.add(l)), !!(j && j.tts)), () => false);
  const ok = await avail;
  if (!ok) off = Date.now() + 300000;
  return ok;
}
if (typeof window !== "undefined") setTimeout(() => mode() !== "device" && status(), 0);   // hỏi sớm máy chủ đọc được ngôn ngữ nào (tiếng Nhật), để câu đầu không phải dùng giọng máy

/* một câu đang tải/đã tải: bufs = các mẩu Float32; subs = người đang nghe mẩu mới */
class Clip {
  constructor() { this.bufs = []; this.subs = new Set(); this.done = false; this.err = false; this.carry = null; this.keep = false; this.warm = false; this.prio = false; this.running = false; this.slotT = 0; this.go = null; this.ctl = new AbortController(); }
  push(u8) {
    if (this.carry) { const m = new Uint8Array(this.carry.length + u8.length); m.set(this.carry); m.set(u8, this.carry.length); u8 = m; this.carry = null; }
    if (u8.length % 2) { this.carry = u8.slice(-1); u8 = u8.subarray(0, u8.length - 1); }
    if (!u8.length) return;
    const n = u8.length / 2, f = new Float32Array(n), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    for (let i = 0; i < n; i++) f[i] = dv.getInt16(i * 2, true) / 32768;
    this.bufs.push(f);
    this.subs.forEach((fn) => fn());
  }
  free() { if (this.running) { this.running = false; active--; clearTimeout(this.slotT); pump(); } }
  finish(err) { this.done = true; this.free(); this.err = err; this.subs.forEach((fn) => fn()); }
  abort() { if (!this.done) { this.ctl.abort(); this.finish(true); } }
}
function clip(text, lang, keep, warmed) {
  const key = srvLang(lang) + "|" + srvVoice(lang) + "|" + text;
  let c = cache.get(key);
  if (c && c.done && c.err) { cache.delete(key); c = null; }
  if (c && keep) c.keep = true;
  if (!c) {
    c = new Clip();
    c.warm = !!warmed;
    c.keep = !!keep;   // keep: câu đệm/đáp án dự kiến → KHÔNG bị huỷ khi dừng lượt
    cache.set(key, c);
    c.key = key;
    const mine = c;
    c.go = () => status().then((ok) => (mine.done ? 0 : ok ? streamBinary("tts", { text, lang: srvLang(lang), voice: srvVoice(lang) }, { signal: mine.ctl.signal, onChunk: (u) => mine.push(u) }).then(() => (fails = 0, mine.finish(false))) : mine.finish(true)))
      .catch(() => { if (!mine.ctl.signal.aborted) bad(); mine.finish(true); });
    enqueue(c);
    if (cache.size > MAX) { const k = cache.keys().next().value; cache.get(k).abort(); cache.delete(k); }
  }
  return c;
}
export function prefetch(text, lang, keep) { if (usable(lang) && text && text.length <= 300) { kickWarm(); clip(text, lang, keep); } }
/* tải sẵn các đoạn của CẢ MỘT câu trả lời dự kiến (đường nhanh theo kịch bản: biết trước AI sẽ nói gì) */
export function prefetchReply(text, target) { voiceSegs(text, { stack: [], seen: false }, target || "en", segments).forEach((s) => prefetch(s.text, s.lang, true)); }
/* clip đã có mẩu âm thanh đầu → phát gần như tức thì */
export const isReady = (text, lang) => { const c = cache.get(srvLang(lang) + "|" + srvVoice(lang) + "|" + text); return !!(c && c.bufs.length); };
/* clip đã tải xong nhưng lỗi (máy chủ 5xx/hết hạn mức…) → nơi gọi lùi giọng máy ngay, khỏi chờ (js/learn/speak-best.js) */
export const failed = (text, lang) => { const c = cache.get(srvLang(lang) + "|" + srvVoice(lang) + "|" + text); return !!(c && c.done && c.err); };
/* giọng máy chủ đang dùng được (chưa tắt, chưa biết là không có) → các câu đệm chưa tải sẵn thì BỎ QUA thay vì đọc giọng máy lệch giọng */
export const serverOn = (lang) => { if (avail === null) status(); return usable(lang) && avail !== false; };
/* khởi động nóng các câu đệm cho giọng hiện tại (danh sách do rp-react.js đăng ký): tải TUẦN TỰ, chậm rãi, để không chen câu đang đọc */
let listFn = null, warmedFor = "", warmGen = 0;
export const setWarmList = (f) => { listFn = f; };
function kickWarm(delay) {
  const id = srvVoice("en") + "|" + srvVoice("vi");
  if (!listFn || warmedFor === id) return;
  warmedFor = id;   // đổi giọng → bộ câu đệm của giọng mới được tải lại (vòng tải cũ tự dừng)
  setTimeout(() => warm(listFn()), delay === undefined ? 1500 : delay);
}
export async function warm(items) {
  const my = ++warmGen;
  if (!(await status())) return;
  for (const [text, lang] of items) {
    if (my !== warmGen || !usable(lang)) break;
    const c = clip(text, lang, true, true);
    await new Promise((res) => { if (c.done) return res(); const f = () => { if (c.done) { c.subs.delete(f); res(); } }; c.subs.add(f); });
    await new Promise((r) => setTimeout(r, 250));
  }
}
/* màn chào: bắt đầu tải NGAY và đợi tới khi có ít nhất `min` câu đệm sẵn (hoặc hết `ms`, hoặc không có giọng máy chủ) rồi mới coi là xong; phần còn lại tải tiếp nền */
export function warmNow(min, ms) {
  const t0 = Date.now();
  return new Promise((res) => {
    const tick = async () => {
      if (!listFn || !usable("en") || !(await status())) return res();
      kickWarm(0);
      const items = listFn(), n = items.filter(([t, l]) => isReady(t, l)).length;
      if (n >= Math.min(min || 6, items.length) || Date.now() - t0 > (ms || 25000)) return res();
      setTimeout(tick, 300);
    };
    tick();
  });
}
export function stop(hard) {
  gen++;
  if (hard) { fgen++; if (fcur) { fcur(); fcur = null; } fl = 0; flW = []; }   // hard: cắt cả câu đệm (kết thúc cuộc gọi)
  if (cur) { cur(); cur = null; }
  for (const [k, c] of cache) if (!c.done && !c.keep) { c.abort(); cache.delete(k); }   // huỷ cả kết nối tới máy chủ giọng
}

/* cùng chữ ký Speech.speak(text, lang, {rate, pitch, onstart, onboundary, onend}) → true nếu đã nhận lệnh đọc */
const flEnd = () => { fl = 0; const w = flW; flW = []; w.forEach((f) => f()); };
/* nhận lệnh đọc: câu đệm (o.filler) đi kênh riêng; câu AI đang có câu đệm thì chờ nó xong (tối đa FL_WAIT ms) */
export function speak(text, lang, o) {
  o = o || {};
  if (o.filler) {
    const me = ++fgen, on = o.onend;
    fl = me;
    const ft = setTimeout(() => fl === me && flEnd(), 6000);   // an toàn: câu đệm không báo xong
    const ok = play(text, lang, { ...o, onend: () => { clearTimeout(ft); if (fl === me) flEnd(); on && on(); } });
    if (!ok) { clearTimeout(ft); if (fl === me) flEnd(); }
    return ok;
  }
  if (!fl) return play(text, lang, o);
  const g = gen;
  let go = () => {};
  const t = setTimeout(() => go(), FL_WAIT);   // chờ quá FL_WAIT: cắt mềm câu đệm
  go = () => {
    clearTimeout(t);
    flW = flW.filter((f) => f !== go);
    if (g !== gen) return;
    if (fl) { fgen++; if (fcur) { fcur(); fcur = null; } fl = 0; }
    if (!play(text, lang, o)) o.onend && o.onend();
  };
  flW.push(go);
  if (usable(lang) && text.length <= 300) promote(clip(text, lang));   // trong lúc chờ: tải câu này ngay
  return true;
}
function play(text, lang, o) {
  o = { ...(o || {}), voiceName: chosenDevice(lang) || undefined };   // mọi đường lui về giọng máy đều dùng giọng máy người học đã chọn cho môn này
  if (!usable(lang) || text.length > 300) return Speech.speak(text, lang, o);
  kickWarm();
  if (o.filler) { if (fcur) { fcur(); fcur = null; } } else if (cur) { cur(); cur = null; }   // như cancel() của giọng máy: câu mới cắt câu/đệm đang phát (không chồng tiếng)
  const my = o.filler ? fgen : ++gen, live = () => my === (o.filler ? fgen : gen), c = clip(text, lang), rate = Math.max(0.5, Math.min(1.5, o.rate || 1));
  let mode = "wait", done = false, idx = 0, at = 0, started = false, force = false, srcs = [];
  let stallT = 0;
  const fin = () => { if (!done) { done = true; clearTimeout(stallT); c.subs.delete(sched); o.onend && o.onend(); } };
  /* giọng thật dừng GIỮA CHỪNG (máy chủ treo / stream đóng sớm): bỏ clip hỏng khỏi cache (lần bấm sau tải lại) và chỉ đọc PHẦN CHƯA ĐỌC bằng giọng máy, không đọc lại từ đầu, không im */
  const rest = () => {
    if (mode === "fb" || done) return;
    mode = "fb"; clearTimeout(stallT); c.subs.delete(sched); c.abort(); if (cache.get(c.key) === c) cache.delete(c.key);
    const sec = c.bufs.reduce((n, f) => n + f.length, 0) / SR, r = restAfter(text, sec);
    srcs.forEach((x) => { x.onended = null; });   // âm đã xếp lịch cứ phát nốt; giọng máy nối sau khi chúng hết
    const go = () => { if (!live()) return; if (!r || !Speech.speak(r, lang, { ...o, onstart: undefined })) fin(); };
    const left = Math.max(0, (at - audio().currentTime) * 1000);
    setTimeout(go, left + 80);
  };
  const fall = () => { if (mode === "fb") return; mode = "fb"; c.subs.delete(sched); stopSrc(); if (!Speech.speak(text, lang, o)) fin(); };
  const stopSrc = () => { srcs.forEach((s) => { try { s.onended = null; s.stop(); } catch (e) {} }); srcs = []; };
  const check = () => {
    if (mode === "fb") return;
    if (c.done && idx >= c.bufs.length && !srcs.length) {
      if (c.err && !started) return fall();
      const got = c.bufs.reduce((n, f) => n + f.length, 0) / SR;
      return started && text.length >= 50 && got < TRUNC * expectSec(text) ? rest() : fin();   // stream đóng "bình thường" nhưng thiếu quá nhiều → bị cắt
    }
    if (started && !c.done && !srcs.length && !stallT) stallT = setTimeout(rest, STALL);
  };
  function sched() {
    if (!live() || mode === "fb") return;
    clearTimeout(stallT); stallT = 0;
    const a = audio();
    if (a.state !== "running") return;   // ctx chưa chạy (chưa mở khoá/đang resume): KHÔNG xếp lịch + báo onstart (nút sáng mà im); resume xong sẽ gọi lại sched()
    if (!started && !force && !c.done) {   // đệm trước: chưa đủ MINBUF giây thì đợi thêm mẩu (hết WAIT thì force phát luôn)
      let n = 0;
      for (let i = idx; i < c.bufs.length; i++) n += c.bufs[i].length;
      if (n / SR / rate < (text.length <= 40 ? MINBUF_SHORT : MINBUF)) return;   // clip ngắn: đệm ít để phát sớm
    }
    while (idx < c.bufs.length) {
      const f = c.bufs[idx++], b = a.createBuffer(1, f.length, SR);
      b.copyToChannel(f, 0);
      const s = a.createBufferSource();
      s.buffer = b;
      s.playbackRate.value = rate;
      s.connect(a.destination);
      const t = Math.max(a.currentTime + 0.04, at);
      s.start(t);
      at = t + f.length / SR / rate;
      if (!started) { started = true; mode = "play"; clearTimeout(wait); setTimeout(() => live() && o.onstart && o.onstart(), Math.max(0, (t - a.currentTime) * 1000)); }
      srcs.push(s);
      s.onended = () => { srcs = srcs.filter((x) => x !== s); if (live()) check(); };
    }
    check();
  }
  const wait = setTimeout(() => { if (mode !== "wait" || started) return; if (c.bufs.length) { force = true; sched(); } else { bad(); c.abort(); fall(); } }, WAIT);
  let guard = 0;
  const mine = () => { clearTimeout(wait); clearTimeout(guard); clearTimeout(stallT); c.subs.delete(sched); stopSrc(); mode = "fb"; };
  if (o.filler) fcur = mine; else cur = mine;
  try {
    const a = audio(), bad_ = () => live() && !started && mode !== "fb" && a.state !== "running" && (clearTimeout(guard), fall());
    guard = setTimeout(bad_, RESUME_WAIT);   // resume() có thể treo (iPhone chưa được chạm): không phát được sau ~0,8 s thì dùng giọng máy
    a.resume().then(() => { clearTimeout(guard); bad_(); sched(); }, () => { clearTimeout(guard); bad_(); });
  } catch (e) { clearTimeout(wait); return Speech.speak(text, lang, o); }
  c.subs.add(sched);
  promote(c);   // câu sắp phát: tải ưu tiên, không xếp hàng
  sched();
  return true;
}
