"use strict";
/* Cổng giọng đọc cho Học thử: POST /api/roleplay/tts {text, lang:"en"|"vi"|"ja"|"ko", voice?, stream?} → stream:true: audio/L16 (PCM 16-bit mono 24 kHz) CHUNKED, mẩu nào xong là gửi ngay; không: một tệp audio/wav.
   Nhà cung cấp: dịch vụ tự chạy `tts-server/` (Kokoro tiếng Anh + VieNeu tiếng Việt) qua TTS_SERVER_URL (+ TTS_SERVER_KEY gửi ở header x-tts-key). Chưa đặt URL → {fallback:true,error:"no_provider"} và trình duyệt dùng giọng máy.
   Cùng token phiên như /turn; text ≤ 300 ký tự, bỏ thẻ {vi}/{en}, qua lọc đầu ra; hạn mức theo giờ + trần ký tự/ngày; CACHE theo hash(giọng+chữ) bằng Cache API của Cloudflare (+ bộ nhớ tạm).
   Env: TTS_ENABLED=off (tắt), TTS_SERVER_URL, TTS_SERVER_KEY, ROLEPLAY_TTS_PER_HOUR (400), ROLEPLAY_TTS_CHARS_DAY (60000/IP/ngày), ROLEPLAY_TTS_DAILY_CAP (20000 đơn vị 100 ký tự/ngày toàn site).
   Mọi lỗi → {fallback:true,error}. Không lưu gì ngoài bộ nhớ đệm âm thanh (không gắn với người dùng). */
const F = require("./roleplay-filter");
const { strip } = require("./roleplay-tags");

const WC = globalThis.crypto || require("crypto").webcrypto;
const MAXC = 300;
const mem = new Map();   // bộ nhớ tạm trong một instance (tối đa 60 câu)
const DEFAULT = { en: "af_heart", vi: "Trúc Ly", ja: "jf_alpha", ko: "KR" };
const LANGS = (env) => String(env("TTS_LANGS", "en,vi,ja,ko")).split(",").map((x) => x.trim()).filter(Boolean);   // ngôn ngữ dịch vụ giọng đọc được (mặc định en,vi,ja,ko; bớt ngôn ngữ nào dịch vụ chưa chạy bằng biến TTS_LANGS)
const OKVOICE = /^[\p{L}\p{N}_ -]{2,30}$/u;

const pcmToWav = (pcm) => {
  const h = new Uint8Array(44), v = new DataView(h.buffer), w = (o, t) => [...t].forEach((c, i) => (h[o + i] = c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.length, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 24000, true); v.setUint32(28, 48000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length, true);
  const o = new Uint8Array(44 + pcm.length); o.set(h); o.set(pcm, 44); return o;
};
const cat = (parts) => { const n = parts.reduce((a, p) => a + p.length, 0), o = new Uint8Array(n); let k = 0; parts.forEach((p) => (o.set(p, k), (k += p.length))); return o; };

async function sha(s) {
  const d = await WC.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}
module.exports = function install({ route, out, limited, env, hash }, { noSession, num, log, tts, ttsStream, whoOf }) {
  const url = () => String(env("TTS_SERVER_URL", "")).replace(/\/+$/, "");
  const ready = () => (env("TTS_ENABLED", "on") === "off" ? "off" : !tts && !url() ? "no_provider" : null);
  const day = () => new Date().toISOString().slice(0, 10);
  const fb = (s, e) => out(s, { fallback: true, error: e });
  /* gọi dịch vụ giọng (hoặc hàm giả khi thử): trả Uint8Array WAV */
  const synth = tts || (async ({ text, lang, voice }) => {
    const r = await fetch(url() + "/tts.wav", { method: "POST", headers: { "content-type": "application/json", "x-tts-key": env("TTS_SERVER_KEY", "") }, body: JSON.stringify({ text, lang, voice }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw Object.assign(new Error("tts_" + r.status), { code: "tts_" + r.status });
    return new Uint8Array(await r.arrayBuffer());
  });

  /* stream: async generator Uint8Array PCM (mẩu nào xong là trả ngay) + abort() huỷ kết nối tới dịch vụ giọng */
  const openStream = ttsStream || (async ({ text, lang, voice }) => {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 20000);
    const r = await fetch(url() + "/tts", { method: "POST", headers: { "content-type": "application/json", "x-tts-key": env("TTS_SERVER_KEY", "") }, body: JSON.stringify({ text, lang, voice }), signal: ctl.signal });
    clearTimeout(to);
    if (!r.ok || !r.body) throw Object.assign(new Error("tts_" + r.status), { code: "tts_" + r.status });
    const rd = r.body.getReader();
    return { abort: () => ctl.abort(), async *[Symbol.asyncIterator]() { for (;;) { const { value, done } = await rd.read(); if (done) return; if (value && value.length) yield value; } } };
  });

  route("GET", /^\/api\/roleplay\/tts\/status$/, async () => out(200, { tts: !ready(), langs: LANGS(env) }));

  route("POST", /^\/api\/roleplay\/tts$/, async ({ body, ip, headers }) => {
    const t0 = Date.now(), why = ready();
    if (why) return fb(503, why);
    const ns = await noSession(headers, "tts");
    if (ns) return ns;
    const lang = ["vi", "ja", "ko"].includes(body.lang) ? body.lang : "en";
    if (!LANGS(env).includes(lang)) return fb(400, "lang");   // dịch vụ giọng chưa đọc được ngôn ngữ này → trình duyệt lui về giọng máy
    const text = strip(String(body.text || "")).replace(/\s+/g, " ").trim().slice(0, MAXC + 1);
    if (!text || text.length > MAXC) return out(400, { fallback: true, error: text ? "too_long" : "empty" });
    if (!F.checkOutput(text, lang).ok) return fb(422, "filtered");   // câu không qua lọc thì không đọc
    const voice = OKVOICE.test(String(body.voice || "")) ? String(body.voice) : DEFAULT[lang];
    const who = whoOf ? whoOf(headers, ip) : hash(ip);
    const key = await sha([lang, voice, text].join("|"));
    const cacheReq = new Request("https://tts.cache.local/" + key);
    const hit = mem.get(key) || (typeof caches !== "undefined" && caches.default ? await caches.default.match(cacheReq).then((r) => (r ? r.arrayBuffer().then((b) => new Uint8Array(b)) : null)).catch(() => null) : null);
    if (hit) {
      log({ tts: "hit", ms: Date.now() - t0 });
      if (body.stream === true) return { status: 200, type: "audio/L16; rate=24000", stream: (async function* () { yield hit.slice(44); })() };   // bỏ đầu WAV 44 byte → PCM
      return out(200, hit, "audio/wav");
    }   // câu có sẵn: không tốn hạn mức
    if (await limited("rp:tts:" + who, num("ROLEPLAY_TTS_PER_HOUR", 400), 3600000)) return fb(429, "rate_limited");
    const units = Math.ceil(text.length / 100);
    for (let i = 0; i < units; i++) if (await limited("rp:ttsc:" + who + ":" + day(), Math.ceil(num("ROLEPLAY_TTS_CHARS_DAY", 60000) / 100), 86400000)) return fb(429, "time_limit");
    for (let i = 0; i < units; i++) if (await limited("rp:ttsd:" + day(), num("ROLEPLAY_TTS_DAILY_CAP", 20000), 86400000)) return fb(503, "budget");
    const store = (audio) => {
      if (mem.size >= 60) mem.delete(mem.keys().next().value);
      mem.set(key, audio);
      try { if (typeof caches !== "undefined" && caches.default) { const p = caches.default.put(cacheReq, new Response(audio, { headers: { "Content-Type": "audio/wav", "Cache-Control": "public, max-age=2592000" } })); globalThis.__cfCtx && globalThis.__cfCtx.waitUntil ? globalThis.__cfCtx.waitUntil(p) : p.catch(() => {}); } } catch (e) {}
    };
    if (body.stream === true) {   // STREAM: mẩu PCM đầu ra là gửi ngay; ghép đủ thì lưu cache (dạng WAV)
      let up;
      try { up = await openStream({ text, lang, voice }); }
      catch (e) { log({ tts: "error", code: String((e && e.code) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - t0 }); return fb(502, "tts_failed"); }
      async function* gen() {
        const parts = []; let first = 0, ok = false;
        try {
          for await (const c of up) { if (!first) first = Date.now() - t0; parts.push(c); yield c; }
          ok = parts.length > 0;
        } finally {
          if (!ok && up.abort) up.abort();
          if (ok) { store(pcmToWav(cat(parts))); log({ tts: "stream", first, ms: Date.now() - t0, chars: text.length }); }
        }
      }
      return { status: 200, type: "audio/L16; rate=24000", stream: gen(), cancel: () => up.abort && up.abort() };
    }
    let audio;
    try { audio = await synth({ text, lang, voice }); }
    catch (e) { log({ tts: "error", code: String((e && e.code) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - t0 }); return fb(502, "tts_failed"); }
    store(audio);
    log({ tts: "ok", ms: Date.now() - t0, chars: text.length, bytes: audio.length });
    return out(200, audio, "audio/wav");
  });
};
