// Giọng đọc lời kể: phát mp3 sinh sẵn (Kokoro/VieNeu), KHÔNG dùng speechSynthesis (lag iPhone). mp3 lỗi -> im lặng + chỉ phụ đề.
// API: voice.play(id) / stop() / has(id) / prefs; sự kiện phát: vt:voice-state {id, playing, silent}, vt:voice-sub {text|null}, vt:voice-prefs.
// id: 'b-<thiên thể>' | 'c-<ISO3>' | 'x-intro' | 'x-walk-<halong|mat-trang|sao-hoa>'. Tệp: audio/<lang>/<id>.mp3 + audio/<lang>/manifest.json (d giây, m mốc câu).
import './vt-remote.js';
import { S } from './vt-ui-state.js';

const KEY = 'vt-voice', CPS = 14; // CPS: ước lượng ký tự/giây khi thiếu mốc thời gian
// Phiên bản manifest: R2/CDN giữ bản cũ theo từng địa chỉ (có Origin, cache 1 năm). Tải manifest mới lên R2 thì TĂNG SỐ này.
const MAN_V = 2;
const base = () => (window.__vtVoiceBase || 'audio/'); // lúc deploy có thể trỏ sang R2
const emit = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
const cache = {}; // địa chỉ -> Promise(JSON)
export const prefs = { auto: true, subs: true, sub2: true }; // sub2: dòng phụ đề thứ 2 (bản dịch)
try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* riêng tư */ }
export function setPref(patch) {
  Object.assign(prefs, patch); try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* riêng tư */ }
  emit('vt:voice-prefs', { ...prefs }); if (patch.subs === false) emit('vt:voice-sub', { text: null });
}
// Chỉ nhớ kết quả tải được; lỗi mạng/HTTP thì trả {} cho lần này, lần sau tải lại.
function get(u) {
  if (!cache[u]) cache[u] = fetch(u).then((r) => (r.ok ? r.json() : Promise.reject())).catch(() => { delete cache[u]; return {}; });
  return cache[u];
}
async function load(lang) {
  const [text, man] = await Promise.all([get('data/narration-' + lang + '.json'), get(base() + lang + '/manifest.json?v=' + MAN_V)]);
  return { text, man };
}
export const has = async (id) => { const c = await load(S.lang); return !!c.text[id]; };

// ---- trạng thái phát
const st = { id: null, token: 0, audio: null, timer: 0, t0: 0, marks: null, lines: null, silent: true, idx: -1, dur: 0, playing: false };
const played = new Set(); // mỗi id chỉ tự đọc một lần mỗi phiên (nút loa đọc lại được)
let autoT = 0;

function duck(on) { const a = window.__vt && window.__vt.cine && window.__vt.cine.audio; if (a && a.duck) a.duck(on ? 0.3 : 1, 'voice'); }
function estimateMarks(lines) { let t = 0; return lines.map((s) => { const d = Math.max(1.2, s.length / CPS); const m = [t, t + d]; t += d + 0.3; return m; }); }
function fitMarks(sec) { // mốc ước lượng co theo thời lượng thật của mp3
  if (!(sec > 0 && Number.isFinite(sec)) || !st.marks) return;
  const k = sec / st.dur; st.marks = st.marks.map(([x, y]) => [x * k, y * k]); st.dur = sec;
}
function chunk(sentence, frac) { // câu dài > 2 dòng: tách theo dấu phẩy, hiện từng đoạn theo tỉ lệ ký tự (cỡ chữ lớn -> đoạn ngắn hơn)
  const LIM = [84, 84, 66, 52, 42][+document.documentElement.dataset.vtFs || 1] || 84;
  if (sentence.length <= LIM) return sentence;
  const parts = []; let cur = '';
  for (const w of sentence.split(/(?<=[,;:])\s+/)) { if (cur && (cur + ' ' + w).length > LIM) { parts.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  if (cur) parts.push(cur); const tot = sentence.length; let acc = 0;
  for (const p of parts) { acc += p.length; if (frac <= acc / tot) return p; }
  return parts[parts.length - 1];
}
function subAt(sec) {
  const { marks, lines } = st; if (!marks) return null;
  for (let i = 0; i < marks.length; i++) {
    const [a, b] = marks[i];
    if (sec < b + (i < marks.length - 1 ? 0.15 : 0.5)) {
      if (sec < a - 0.05) return null; const f = Math.min(1, Math.max(0, (sec - a) / Math.max(0.1, b - a)));
      return { text: chunk(lines[i], f), trans: st.tlines && st.tlines[i] || '' }; // dòng trên: ngôn ngữ chính; dòng dưới: bản dịch trọn câu (không cắt đoạn vì hai ngôn ngữ ngắt dấu phẩy khác nhau)
    }
  }
  return null;
}
function tick(tok) {
  if (tok !== st.token) return;
  const sec = st.silent ? (performance.now() - st.t0) / 1000 : st.audio.currentTime;
  if (sec > st.dur + 0.6 || (!st.silent && st.audio.ended)) { finish(tok); return; }
  const s = prefs.subs ? subAt(sec) : null, k = s ? s.text + '|' + s.trans : null; if (k !== st.sub) { st.sub = k; emit('vt:voice-sub', { text: s && s.text, trans: s && s.trans }); }
  st.timer = requestAnimationFrame(() => tick(tok));
}
function finish(tok) { if (tok === st.token) stop(); }
export function stop() {
  st.token++; cancelAnimationFrame(st.timer); clearTimeout(autoT);
  if (st.audio) { try { st.audio.pause(); } catch (e) { /* đã dừng */ } st.audio.removeAttribute('src'); st.audio.load(); }
  const was = st.id; Object.assign(st, { id: null, audio: null, marks: null, lines: null, tlines: null, sub: null, playing: false }); duck(false);
  if (was) { emit('vt:voice-sub', { text: null }); emit('vt:voice-state', { id: null, was, playing: false }); }
}
// explicit=true: người dùng bấm nút (hiện phụ đề kể cả khi không phát được tiếng); false: tự đọc (không phát được tiếng thì thôi hẳn)
export async function play(id, explicit = true) {
  stop(); const tok = ++st.token, lang = S.lang, c = await load(lang); if (tok !== st.token) return false;
  const lines = c.text[id]; if (!lines || !lines.length) return false;
  const oc = await load(lang === 'vi' ? 'en' : 'vi'); if (tok !== st.token) return false;
  const tl = oc.text[id]; st.tlines = tl && tl.length === lines.length ? tl : null; // bản dịch chỉ dùng khi khớp từng câu
  const info = c.man[id], marks = info ? info.m : estimateMarks(lines);
  Object.assign(st, { id, lines, marks, dur: info ? info.d : marks[marks.length - 1][1], silent: true, t0: performance.now(), sub: null, playing: true });
  if (S.sound !== false) { // id thiếu trong manifest (bản cũ còn trong cache) vẫn thử phát mp3
    const a = new Audio(); a.preload = 'auto'; st.audio = a;
    if (!info) a.addEventListener('loadedmetadata', () => { if (tok === st.token) fitMarks(a.duration); });
    a.addEventListener('error', () => { if (tok === st.token && !st.silent) { st.silent = true; st.t0 = performance.now() - a.currentTime * 1000; } });
    a.src = base() + lang + '/' + id + '.mp3';
    try { await a.play(); if (tok !== st.token) return false; st.silent = false; }
    catch (e) { if (tok !== st.token) return false; st.audio = null; if (!explicit) { stop(); return false; } }
  } else if (!explicit) { stop(); return false; }
  if (!st.silent) { duck(true); emit('vt:media-play', { src: 'voice' }); }
  st.t0 = performance.now(); emit('vt:voice-state', { id, playing: true, silent: st.silent }); tick(tok); return true;
}
export const state = () => ({ id: st.id, playing: st.playing, silent: st.silent });

// ---- tự đọc theo cảnh
function idFor(d) {
  if (!d || !d.scene) return null;
  if (d.scene === 'body' && d.id) return 'b-' + d.id;
  if (d.scene === 'country' && d.id) return 'c-' + d.id;
  if (d.scene === 'walk' && d.id) return 'x-walk-' + d.id;
  if (d.scene === 'intro') return 'x-intro';
  return null;
}
export function initVoice() {
  window.addEventListener('vt:scene', (e) => {
    const d = e.detail || {}, id = idFor(d); if (st.id !== id) stop(); clearTimeout(autoT);
    if (!id || !prefs.auto || S.sound === false || played.has(id) || document.hidden) return;
    autoT = setTimeout(async () => { if (!(await has(id))) return; played.add(id); play(id, false); }, d.scene === 'intro' ? 6000 : d.scene === 'walk' ? 1800 : 800);
  });
  window.addEventListener('vt:go', () => stop()); window.addEventListener('vt:back', () => stop());
  window.addEventListener('vt:media-play', (e) => { if (((e.detail || {}).src) !== 'voice') stop(); }); // quốc ca/tiếng thật phát thì lời kể dừng
  let lastLang = S.lang;
  window.addEventListener('vt:settings', (e) => { const d = e.detail || {}; if (st.id && (d.sound === false || d.lang !== lastLang)) stop(); lastLang = d.lang || lastLang; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.__vtVoice = { play, stop, state, has, prefs, setPref };
}
