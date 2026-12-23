/* Clip giọng thật SINH SẴN cho nút loa (scripts/ngoaingu/voice-pre-gen.py). speak-best.js gọi: has(text, lang) → play(text, lang, {rate, onstart, onend}).
   - load(lang[, voice]): nạp index.<lang>.<giọng>.json (lười, cache). has(): đồng bộ, false nếu chưa nạp / chưa có clip / chữ > 280 ký tự.
   - play(): true nếu đã nhận lệnh phát mp3 qua MỘT thẻ <audio> dùng lại (iPhone: thẻ được mở khoá ở cử chỉ đầu tiên rồi dùng mãi). onstart khi thật sự phát, onend khi hết/lỗi; lỗi tải/phát → onerror() (nếu có) rồi onend().
   - Giọng: opts.voice > setVoiceResolver(fn(lang)) > giọng bé chọn (localStorage ng-rp-voice-<lang>) nếu nằm trong cặp đã chốt > mặc định (cấu hình MỘT nơi: voice-pre-key.js). Giọng linh vật không ảnh hưởng. Khoá/hash dùng chung với bộ sinh (voice-pre-key.js).
   - Gốc URL: window.NG_VOICE_PRE_BASE hoặc setBase(); mặc định R2 (không precache trong sw.js). */
import "./voice-pre-key.js";
import { getEl, markUsed } from "./audio-el.js";
const K = globalThis.VoicePreKey;
let base = (typeof window !== "undefined" && window.NG_VOICE_PRE_BASE) || "https://voice.nightplay.vn/ngoaingu/";
const pick = (lang) => {   // nam/nữ (menu 'Giọng đọc' dưới 'Giọng thật', real-voice-set.js) ưu tiên; không có cặp nam/nữ (ja/ko) thì theo giọng bé chọn
  try { const vs = K.VOICES[lang] || []; if (vs.length > 1 && localStorage.getItem("ng-real-gender") === "m") return vs[1]; return localStorage.getItem("ng-rp-voice-" + lang) || ""; } catch (e) { return ""; }
};   // cùng khoá với rp-voice-pick.js chosen(); "" = mặc định
let resolver = null, cur = null;
const idx = new Map();   // "<lang>/<slug>" → Set(token) | Promise | false
export const setBase = (b) => { base = b.endsWith("/") ? b : b + "/"; idx.clear(); };
export const setVoiceResolver = (fn) => { resolver = fn; };
const voiceOf = (lang, v) => v || (resolver && resolver(lang)) || K.voiceFor(lang, pick(lang));
export const otherVoice = (lang) => { const vs = K.VOICES[lang] || [], cur = voiceOf(lang); return vs.length > 1 ? (vs[0] === cur ? vs[1] : vs[0]) : ""; };   // giọng còn lại của cặp nam/nữ (người nói B)
const idKey = (lang, v) => lang + "/" + K.slug(v);
export function load(lang, voice) {
  const v = voiceOf(lang, voice), k = idKey(lang, v), c = idx.get(k);
  if (c instanceof Promise) return c;
  if (c instanceof Set) return Promise.resolve(c);
  const p = fetch(base + K.indexUrl(lang, v)).then((r) => (r.ok ? r.json() : null)).then((j) => {
    const s = new Set();
    if (j && j.h) for (let i = 0; i + 8 <= j.h.length; i += 8) s.add(j.h.slice(i, i + 8));
    idx.set(k, s); return s;
  }, () => (idx.set(k, false), new Set()));   // lỗi mạng: nhớ false (không thử lại liên tục), has() = false
  idx.set(k, p);
  return p;
}
export const ready = (lang, voice) => { const c = idx.get(idKey(lang, voiceOf(lang, voice))); return c instanceof Set || c === false; };   // index đã nạp xong (has() đáng tin)
export function has(text, lang, voice) {
  if (!text || text.length > K.MAXLEN) return false;
  const s = idx.get(idKey(lang, voiceOf(lang, voice)));
  return s instanceof Set && s.has(K.token(lang, text));
}
const url = (text, lang, voice) => base + K.file(lang, voiceOf(lang, voice), text);
export function stop() {
  const c = cur; cur = null;
  const el = getEl();
  if (el) { try { el.pause(); } catch (e) {} }
  if (c && !c.fin) { c.fin = true; try { c.o.onend && c.o.onend(); } catch (e) {} }
}
export function play(text, lang, o) {
  o = o || {};
  if (typeof Audio === "undefined" || !has(text, lang, o.voice)) return false;
  stop();
  const el = getEl();   // một thẻ dùng chung (audio-el.js, speak-best đã mở khoá ở cú bấm) dùng lại cho các lần sau (iPhone)
  markUsed();
  const me = (cur = { o, fin: false }), a = el;
  const end = (err) => { if (me.fin) return; me.fin = true; if (cur === me) cur = null; a.onplaying = a.onended = a.onerror = null; try { err && o.onerror && o.onerror(err); o.onend && o.onend(); } catch (e) {} };
  a.onplaying = () => { if (cur === me && !me.started) { me.started = true; try { o.onstart && o.onstart(); } catch (e) {} } };
  a.onended = () => end();
  a.onerror = () => end("error");
  a.src = url(text, lang, o.voice);
  a.defaultPlaybackRate = a.playbackRate = Math.max(0.5, Math.min(2, o.rate || 1));   // defaultPlaybackRate: src mới không đặt lại tốc độ
  a.preservesPitch = true;
  try { const p = a.play(); p && p.catch && p.catch((e) => { if (e && e.name === "AbortError") return; end(e || "error"); }); } catch (e) { end(e); }
  return true;
}
