// Thời tiết thật phủ lên cảnh 360° (Mapillary / Commons) và đi bộ Hạ Long: tải Open-Meteo theo toạ độ, hiện tuyết/mưa/giông/sương, chip "Hà Nội · 18°C · Mưa nhẹ (thật)" + nút thử mô phỏng.
// Móc: attach(scene, camera, lat, lon) khi vào cảnh, move(lat, lon) khi đổi ảnh, detach() khi thoát. Lỗi mạng -> không hiệu ứng.
import * as THREE from 'three';
import { createWeather } from './vt-fx-weather-gl.js';
import { fetchWeather, placeName, KINDS, overcastOf } from './vt-fx-weather-api.js';
import { mountPanel, stampEvent } from './vt-fx-weather-ui.js';
import { L } from './vt-fx-i18n.js';
import { getLevel, onQuality } from './vt-quality.js';

const T = { real: { vi: 'Thời tiết thật', en: 'Real weather' }, tryH: { vi: 'Thử (mô phỏng)', en: 'Try (simulated)' }, off: { vi: 'Thời tiết (không có kết nối)', en: 'Weather (offline)' },
  realTag: { vi: 'thật', en: 'real' }, simTag: { vi: 'mô phỏng', en: 'simulated' }, simNote: { vi: 'Đây là mô phỏng, không phải thời tiết hiện tại.',
    en: 'This is a simulation, not the current weather.' } };
const STAMP = { snow: ['tuyet-roi', 'Tuyết rơi', 'Snowfall'], rain: ['mua-roi', 'Mưa rơi', 'Rainfall'], storm: ['giong-set', 'Giông sét', 'Thunderstorm'], fog: ['suong-mu', 'Sương mù',
  'Fog'] };
const SEE = { snow: { vi: 'Xem khi tuyết rơi', en: 'See it snowing' }, rain: { vi: 'Xem khi mưa', en: 'See it raining' }, storm: { vi: 'Xem khi giông', en: 'See a thunderstorm' },
  fog: { vi: 'Xem khi sương mù', en: 'See it foggy' } };
const SIMS = [['snow', 0.8], ['rain', 0.8], ['storm', 0.9], ['fog', 0.8]];
let S = null, qInit = false;
const motionReduce = () => document.documentElement.dataset.vtMotion === 'reduce';

export function attach(scene, camera, lat, lon, bottom, sky) {
  detach(); const wx = createWeather(THREE, { tier: getLevel() }); scene.add(wx.group);
  S = { sky, over: 0, overT: 0, wx, camera, lat, lon, real: null, mode: 'real', t: performance.now(), seen: 0, stamped: new Set(), gone: false, seq: 0 };
  S.panel = mountPanel({ cls: bottom ? 'vt-fxg-bot' : '', title: T.real, onPick: (id) => pick(id) }); S.panel.show(true); S.panel.setChip(L(T.off));
  const rows = () => [{ id: 'real', title: T.real }, { sec: T.tryH }, ...SIMS.map(([k]) => ({ id: k, title: SEE[k] }))];
  S.panel.setRows(rows(), 'real'); S.rows = rows; load();
  const loop = () => { if (!S || S.gone) return; const n = performance.now(), dt = Math.min(0.1, (n - S.t) / 1000); S.t = n; const cv = document.getElementById('vt-canvas');
    S.wx.update(dt, S.camera, { h: cv ? cv.clientHeight : innerHeight }, motionReduce()); tick(dt); fadeOver(dt); S.raf = requestAnimationFrame(loop); };
  S.raf = requestAnimationFrame(loop);
  if (!qInit) { qInit = true; onQuality((l) => S && S.wx.setTier(l)); addEventListener('vt:settings', () => { if (S) { S.panel.setRows(S.rows()); refreshChip(); } }); }
}
async function load() {
  if (!S) return; const s0 = S, w = await fetchWeather(s0.lat, s0.lon); if (S !== s0) return; s0.real = w; if (s0.mode === 'real') apply(); refreshChip();
}
function fadeOver(dt) {
  if (!S.sky || Math.abs(S.over - S.overT) < 0.002) return; S.over += (S.overT - S.over) * Math.min(1, dt * 1.6); S.sky(S.over);
}
function apply() {
  if (!S) return; const w = S.real; S.overT = S.mode === 'real' ? overcastOf(w) : overcastOf({ kind: S.mode, k: SIMS.find((x) => x[0] === S.mode)[1], code: 0, cloud: 0 });
  if (S.mode === 'real') S.wx.set(w ? { kind: w.kind, k: w.k, day: w.isDay, wind: w.wind } : { kind: 'clear', k: 0, day: true, wind: 0 });
  else { const sim = SIMS.find((x) => x[0] === S.mode); S.wx.set({ kind: sim[0], k: sim[1], day: w ? w.isDay : true, wind: sim[0] === 'storm' ? 14 : 5 }); }
  S.seen = 0;
}
function refreshChip() {
  if (!S) return; const w = S.real, name = placeName(S.lat, S.lon), p = S.panel;
  if (S.mode !== 'real') { p.setChip(L({ vi: 'Mô phỏng: ' + KINDS[S.mode].vi, en: 'Simulated: ' + KINDS[S.mode].en })); p.setNote(T.simNote); }
  else if (!w) { p.setChip(T.off); p.setNote(''); }
  else { p.setChip(L(name) + ' · ' + Math.round(w.temp) + '°C · ' + L(w.label) + ' (' + L(T.realTag) + ')'); p.setNote(''); }
  p.select(S.mode);
}
function pick(id) { if (!S) return; S.mode = id; apply(); refreshChip(); }
function tick(dt) {
  if (!S) return; const k = S.wx.kind; if (k === 'clear' || S.stamped.has(k)) return; S.seen += dt;
  if (S.seen > 5) { S.stamped.add(k); const st = STAMP[k]; if (st) stampEvent(st[0], st[1], st[2], 'spark'); }
}
export function move(lat, lon) {
  if (!S) return; if (Math.abs(lat - S.lat) < 0.05 && Math.abs(lon - S.lon) < 0.05) return; S.lat = lat; S.lon = lon; load(); refreshChip();
}
export function detach() { if (!S) return; if (S.sky) S.sky(0); S.gone = true; cancelAnimationFrame(S.raf); S.wx.dispose(); S.panel.dispose(); S = null; }
export const attachPano = (pano, ll) => attach(pano.scene, pano.camera, ll[1], ll[0], false, (o) => pano.setTint && pano.setTint(o));
export const attachWalk = (world, lat, lon) => attach(world.scene, world.camera, lat, lon, true, (o) => world.setOvercast && world.setOvercast(o));
export const _state = () => S;
