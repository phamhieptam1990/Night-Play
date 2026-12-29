// Trình phát tường thuật: đọc mp3 tải sẵn (data/narration-<lang>.json → audio/<lang>/<id>.mp3 hoặc audio/ke/… theo giọng), KHÔNG dùng speechSynthesis. Thiếu mp3 thì chỉ hiện phụ đề.
// Một tiếng tại một thời điểm (mới thay cũ), bỏ qua khi đổi cảnh nhanh (chờ 0,8 s), mỗi khu chỉ đọc một lần mỗi phiên, giảm nhạc khi đọc, tải trước 2 khu gần nhất.
// Nguồn kích: tt:zone, tt:voyage-scene, mốc Đêm (tt-night-clock.js, chỉ đọc), tt:dive-depth, tt:narrate {id}. Cài đặt: S.narr (đọc + phụ đề), S.audio (tắt = chỉ phụ đề).
import { S, onChange } from './tt-state.js';
import * as bus from './tt-audio-bus.js';
import { createCaption } from './tt-narrate-ui.js';
import { split } from './tt-sentence.js';
import { audioFetch } from './tt-audio-url.js';
import { mocCau, phuDe, chayPhuDe, onDoi } from '../../giong-ke/giong-ke.js';
import { prefs } from '../../kham-pha/engine/js/kp-subs.js';
import { lichHai } from './tt-narrate-sub2.js';

// now: mục đang kể/đang chờ kể (để đọc lại khi đổi giọng); onEnd: báo nút nghe thử khi tiếng dừng.
const data = {}, heard = new Set((() => { try { return JSON.parse(sessionStorage.getItem('tt-heard') || '[]'); } catch { return []; } })());
let cap = null, cur = null, token = 0, pend = 0, zones = null, now = null, onEnd = null;
const load = (lang) => (data[lang] ||= fetch('data/narration-' + lang + '.json').then((r) => (r.ok ? r.json() : { items: [] })).then((d) => Object.fromEntries((d.items
  || []).map((i) => [i.id, i]))).catch(() => ({})));
// đoạn phụ đề ngắn lại khi cỡ chữ lớn / màn hẹp (khoảng 2–4 dòng), vẫn chạy theo mốc câu thật
const chunks = (t) => {
  const fz = parseFloat(cap && getComputedStyle(cap.el).fontSize) || 17, dong = Math.min(30 * fz, innerWidth - 44) / (fz * 0.5);
  const di = document.querySelector('.tt-walking, .tt-wreckmode');   // đang tự đi/lái: đoạn ngắn hơn để chừa tầm nhìn
  return split(t, Math.round(di ? Math.min(36, Math.max(24, dong * .7)) : Math.min(90, Math.max(40, dong * 1.8))));
};
const ended = () => { const f = onEnd; onEnd = null; f?.(); };
const est = (s) => Math.max(3200, s.length * 70);
const SAMPLE = 'zone-grand-staircase';   // mục dùng để nghe thử
const save = () => { try { sessionStorage.setItem('tt-heard', JSON.stringify([...heard])); } catch { /* riêng tư */ } };
function stop(hide = true) {
  token++; clearTimeout(pend); if (cur) { try { cur.src?.stop(); } catch { /* đã dừng */ } clearTimeout(cur.timer); cur.subs?.(); cur = null; }
  now = null; bus.duck(false); ended(); if (hide) cap?.hide(0);
}
// tải + giải mã mp3 theo giọng đang chọn (thiếu thì giọng kia); không được thì null → chỉ phụ đề
async function loadClip(file, b, opt) {
  try {
    const got = await audioFetch(file, opt); if (!got) return null;
    const [buf, moc] = await Promise.all([got.res.arrayBuffer().then((a) => b.ctx.decodeAudioData(a)), mocCau(file, got.giong)]); return { buf, moc };
  } catch { return null; }
}
function start(b, buf, id, done) {
  const src = b.ctx.createBufferSource(); src.buffer = buf; src.connect(b.narr); bus.duck(true); src.onended = done; cur = { src, id }; src.start();
  return b.ctx.currentTime;
}
async function play(item, tk) {
  const b = S.audio !== false && bus.hasCtx() ? bus.getBus() : null;
  const clip = b && item.file ? await loadClip(item.file, b) : null;
  if (tk !== token) return;
  const buf = clip?.buf, dur = buf ? buf.duration * 1000 : est(item.text);
  const other = (await load(S.lang === 'vi' ? 'en' : 'vi'))[item.id]?.text || '';
  if (tk !== token) return;
  const done = () => { if (tk !== token) return; cur?.subs?.(); cur = null; now = null; bus.duck(false); cap.hide(900); };
  let clock;
  if (buf && b.ctx.state === 'running') { const t0 = start(b, buf, item.id, done); clock = () => b.ctx.currentTime - t0; }
  else { const t0 = performance.now(); clock = () => (performance.now() - t0) / 1000; cur = { id: item.id, timer: setTimeout(done, dur) }; }   // không có mp3/âm: giữ phụ đề đủ lâu
  if (item.nocap) return;
  cur.again = () => {   // dựng lại lịch phụ đề (lúc bắt đầu, hoặc khi bật/tắt hai ngôn ngữ giữa chừng)
    cur.subs?.();
    const hai = prefs.sub2 && other ? lichHai(item.text, other, dur, clip?.moc, cap.el) : null;
    const lich = hai ? hai.lich : phuDe(item.text, dur, clip?.moc, chunks);
    cur.subs = chayPhuDe(lich, clock, (p, i) => { if (tk === token) cap.show(p, hai ? hai.dich[i] : ''); });
  };
  cur.again();
}
export const subsChanged = () => cur?.again?.();
// Nghe thử một giọng trong Cài đặt (đúng giọng đó, không lùi, không phụ đề). Thay lời đang đọc. → 'phat' | 'thieu' | 'huy'
export async function preview(giong, end) {
  stop(); const tk = token;
  if (S.audio === false || !bus.ensure()) return 'huy';
  bus.resume(); bus.apply();   // gọi ngay trong cử chỉ bấm (iOS)
  const item = (await load(S.lang))[SAMPLE]; if (tk !== token) return 'huy';
  const b = bus.getBus(), clip = item && await loadClip(item.file, b, { giong, chiGiong: true });
  if (tk !== token) return 'huy';
  if (!clip) return 'thieu';
  if (b.ctx.state !== 'running') await b.ctx.resume().catch(() => {});
  if (tk !== token || b.ctx.state !== 'running') return 'huy';
  onEnd = end; start(b, clip.buf, 'preview-' + giong, () => { if (tk !== token) return; cur = null; bus.duck(false); ended(); });
  return 'phat';
}
export const stopVoice = () => stop();
// đổi giọng khi đang kể: dừng, đọc lại đúng mục đó; chờ 0,15 s để bấm đổi liên tục chỉ còn một lần đọc
function revoice() {
  const item = now; if (!item) return;
  stop(false); now = item; const tk = token; pend = setTimeout(() => play(item, tk), 150);
}
export async function narrate(id, { delay = 0, once = false } = {}) {
  if (S.narr === false) return; if (once && heard.has(id)) return;
  stop(false); const tk = token, items = await load(S.lang); const item = items[id]; if (!item || tk !== token) return;
  if (once) { heard.add(id); save(); }
  now = item; clearTimeout(pend); pend = setTimeout(() => play(item, tk), delay);
}
const near = async (id) => {   // tải trước mp3 của 2 khu gần nhất (bộ nhớ đệm HTTP)
  try {
    zones ||= await fetch('data/zones.json').then((r) => r.json()).then((d) => d.zones || []); const z = zones.find((q) => q.id === id); if (!z) return; const items = await load(S.lang);
    zones.filter((q) => q.id !== id).sort((a, b) => dist(a, z) - dist(b, z)).slice(0, 2).forEach((q) => { const f = items['zone-' + q.id]?.file; if (f) audioFetch(f,
      { init: { priority: 'low' } }).catch(() => {}); });
  } catch { /* bỏ qua */ }
};
const dist = (a, b) => Math.hypot(a.entry.x - b.entry.x, a.entry.y - b.entry.y, a.entry.z - b.entry.z);
let depthStep = 0;
export function initNarrate(root) {
  cap = createCaption(root, () => stop());
  addEventListener('tt:zone', (e) => { const id = e.detail?.id; if (id) { if (!S.role) narrate('zone-' + id, { delay: 800, once: true }); near(id); } else stop(); });
  addEventListener('tt:voyage-scene', (e) => { const id = e.detail?.id; if (id) narrate('voyage-' + id, { delay: 500 }); else stop(); });
  addEventListener('tt:narrate', (e) => { if (e.detail?.id) narrate(e.detail.id, { delay: e.detail.delay ?? 300, once: !!e.detail.once }); });
  addEventListener('tt:dive-depth', (e) => {   // 0 → bắt đầu lặn, ≥1000 m, ≥3750 m
    const d = e.detail?.depth; if (d == null || d < 5) { depthStep = 0; return; }
    const step = d >= 3750 ? 3 : d >= 1000 ? 2 : 1; if (step > depthStep) { depthStep = step; narrate(['', 'wreck-dive-start', 'wreck-dive-1000', 'wreck-dive-3800'][step], { delay: 400 }); }
  });
  addEventListener('tt:night-mark', (e) => { if (e.detail?.id) narrate('night-' + e.detail.id, { delay: 700 }); });
  onChange((p) => { if ('lang' in p) { stop(); cap.relabel(); } if ('narr' in p && S.narr === false) stop(); if ('audio' in p && S.audio === false) stop(); if ('vNarr' in p) bus.apply(); });
  onDoi(revoice);
  import('./tt-night-clock.js').then((m) => { m.onMarker((i, ev) => { if (m.clock.on && ev?.id) narrate('night-' + ev.id,
    { delay: m.clock.speed >= 60 && m.clock.playing ? 1500 : 700 }); }); }).catch(() => {});
  window.TTNarrate = { narrate, stop, preview, now: () => now?.id || null, caption: () => cap.text(), heard: () => [...heard], load };
}
