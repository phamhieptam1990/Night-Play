// Trình phát tường thuật: đọc mp3 tải sẵn (data/narration-<lang>.json → audio/<lang>/<id>.mp3), KHÔNG dùng speechSynthesis. Thiếu mp3 thì chỉ hiện phụ đề.
// Một tiếng tại một thời điểm (mới thay cũ), bỏ qua khi đổi cảnh nhanh (chờ 0,8 s), mỗi khu chỉ đọc một lần mỗi phiên, giảm nhạc khi đọc, tải trước 2 khu gần nhất.
// Nguồn kích: tt:zone, tt:voyage-scene, mốc Đêm (tt-night-clock.js, chỉ đọc), tt:dive-depth, tt:narrate {id}. Cài đặt: S.narr (đọc + phụ đề), S.audio (tắt = chỉ phụ đề).
import { S, onChange } from './tt-state.js';
import * as bus from './tt-audio-bus.js';
import { createCaption } from './tt-narrate-ui.js';
import { split } from './tt-sentence.js';
import { audioFetch } from './tt-audio-url.js';

const data = {}, heard = new Set((() => { try { return JSON.parse(sessionStorage.getItem('tt-heard') || '[]'); } catch { return []; } })());
let cap = null, cur = null, token = 0, pend = 0, zones = null;
const load = (lang) => (data[lang] ||= fetch('data/narration-' + lang + '.json').then((r) => (r.ok ? r.json() : { items: [] })).then((d) => Object.fromEntries((d.items
  || []).map((i) => [i.id, i]))).catch(() => ({})));
const chunks = (t) => split(t, 90);
const est = (s) => Math.max(3200, s.length * 70);
const save = () => { try { sessionStorage.setItem('tt-heard', JSON.stringify([...heard])); } catch { /* riêng tư */ } };
function stop(hide = true) {
  token++; clearTimeout(pend); if (cur) { try { cur.src?.stop(); } catch { /* đã dừng */ } clearTimeout(cur.timer); (cur.tm || []).forEach(clearTimeout); cur = null; }
  bus.duck(false); if (hide) cap?.hide(0);
}
async function play(item, tk) {
  const text = item.text, b = S.audio !== false && bus.hasCtx() ? bus.getBus() : null; let buf = null;
  if (b && item.file) {
    try { const r = await audioFetch(item.file); if (r.ok && /audio|octet/.test(r.headers.get('content-type') || 'audio')) buf = await b.ctx.decodeAudioData(await r.arrayBuffer()); } catch { buf = null; }
  }
  if (tk !== token) return;
  const dur = buf ? buf.duration * 1000 : est(text), parts = chunks(text), tot = text.length, tm = []; let acc = 0;
if (!item.nocap) parts.forEach((p, i) => { const at = (acc / tot) * dur; acc += p.length + 1; tm.push(setTimeout(() => { if (tk === token) cap.show(p); },
  i ? at : 0)); });   // phụ đề theo từng câu, chia thời lượng theo số chữ
  const done = () => { if (tk !== token) return; tm.forEach(clearTimeout); cur = null; bus.duck(false); cap.hide(900); };
  if (buf && b.ctx.state === 'running') {
    const src = b.ctx.createBufferSource(); src.buffer = buf; src.connect(b.narr); bus.duck(true); src.onended = done; cur = { src, id: item.id, tm }; src.start();
  } else cur = { id: item.id, tm, timer: setTimeout(done, dur) };   // không có mp3 / không có âm: giữ phụ đề đủ lâu để đọc
}
export async function narrate(id, { delay = 0, once = false } = {}) {
  if (S.narr === false) return; if (once && heard.has(id)) return;
  stop(false); const tk = token, items = await load(S.lang); const item = items[id]; if (!item || tk !== token) return;
  if (once) { heard.add(id); save(); }
  clearTimeout(pend); pend = setTimeout(() => play(item, tk), delay);
}
const near = async (id) => {   // tải trước mp3 của 2 khu gần nhất (bộ nhớ đệm HTTP)
  try {
    zones ||= await fetch('data/zones.json').then((r) => r.json()).then((d) => d.zones || []); const z = zones.find((q) => q.id === id); if (!z) return; const items = await load(S.lang);
    zones.filter((q) => q.id !== id).sort((a, b) => dist(a, z) - dist(b, z)).slice(0, 2).forEach((q) => { const f = items['zone-' + q.id]?.file; if (f) audioFetch(f,
      { priority: 'low' }).catch(() => {}); });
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
  import('./tt-night-clock.js').then((m) => { m.onMarker((i, ev) => { if (m.clock.on && ev?.id) narrate('night-' + ev.id,
    { delay: m.clock.speed >= 60 && m.clock.playing ? 1500 : 700 }); }); }).catch(() => {});
  window.TTNarrate = { narrate, stop, caption: () => cap.text(), heard: () => [...heard], load };
}
