// Hiện tượng "Thời tiết thật": đứng ở một thành phố, bầu trời theo giờ thật, thời tiết thật từ Open-Meteo (tuyết, mưa, giông, sương). Góc nhìn "Thật | Tuyết | Mưa | Giông | Sương" = nút thử (mô phỏng).
import * as THREE from 'three';
import { fx } from './vt-fx.js';
import { createGround } from './vt-fx-ground.js';
import { horiz, dirAzAlt } from './vt-fx-astro.js';
import { createWeather } from './vt-fx-weather-gl.js';
import { fetchWeather, CITY_LIST, KINDS } from './vt-fx-weather-api.js';
import { mountPanel, stampEvent } from './vt-fx-weather-ui.js';
import { L } from './vt-fx-i18n.js';
import { getLevel } from './vt-quality.js';

const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const MODES = [['real', { vi: 'Thật', en: 'Real' }], ['snow', { vi: 'Tuyết', en: 'Snow' }], ['rain', { vi: 'Mưa', en: 'Rain' }], ['storm', { vi: 'Giông', en: 'Storm' }], ['fog',
  { vi: 'Sương', en: 'Fog' }]];
const SIM_K = { snow: 0.85, rain: 0.8, storm: 0.9, fog: 0.8 };
const STAMP = { snow: ['tuyet-roi', 'Tuyết rơi', 'Snowfall'], rain: ['mua-roi', 'Mưa rơi', 'Rainfall'], storm: ['giong-set', 'Giông sét', 'Thunderstorm'], fog: ['suong-mu', 'Sương mù',
  'Fog'] };
export const _state = () => S;
const T = { cities: { vi: 'Chọn nơi', en: 'Choose a place' },
  off: { vi: 'Không lấy được thời tiết thật (mất kết nối).', en: 'Real weather unavailable (offline).' } };
let S = null;
const nameOf = (c) => ({ vi: c.name.vi, en: c.name.en });

function applyWeather() {
  const w = S.real, sim = S.mode !== 'real'; S.seen = 0;
  if (sim) S.wx.set({ kind: S.mode, k: SIM_K[S.mode], day: S.dayAstro, wind: S.mode === 'storm' ? 14 : 5 });
  else S.wx.set(w ? { kind: w.kind, k: w.k, day: w.isDay, wind: w.wind } : { kind: 'clear', k: 0, day: S.dayAstro, wind: 0 });
}
const statusText = () => { if (!S) return ''; const w = S.real, where = L(nameOf(S.city));
  if (S.mode !== 'real') return where + ' · ' + L({ vi: 'Mô phỏng: ', en: 'Simulated: ' }) + L(KINDS[S.mode]) + ' (' + L({ vi: 'không phải thời tiết hiện tại',
    en: 'not the current weather' }) + ')';
  return w ? where + ' · ' + Math.round(w.temp) + '°C · ' + L(w.label) + ' (' + L({ vi: 'thật', en: 'real' }) + ')' : where + ' · ' + L(T.off); };
async function loadReal() { const s0 = S; if (!s0) return; const w = await fetchWeather(s0.city.lat, s0.city.lon); if (S !== s0) return; s0.real = w; applyWeather();
  fx.status({ text: statusText(), time: fx.clock.date.getTime() }); }
function pickCity(id) { if (!S) return; const c = CITY_LIST.find((x) => x.name.en === id) || S.city; if (c === S.city) return; S.city = c; rebuildSky(); S.real = null; applyWeather();
  loadReal(); S.panel.setChip(nameOf(c)); S.panel.select(c.name.en); }
function rebuildSky() { const ctx = S.ctx; S.wx.group.removeFromParent(); if (S.g) S.g.dispose(); S.g = createGround(ctx, { lat: S.city.lat, lon: S.city.lon, fov: 62 });
  S.g.bindLook(ctx.canvas); S.g.look.alt = 14; S.g.view.scene.add(S.wx.group); }

fx.register('thoi-tiet', {
  group: 'weather', real: true, title: { vi: 'Thời tiết thật', en: 'Real weather' },
  blurb: { vi: 'Đứng ở một thành phố, xem đúng thời tiết lúc này: tuyết rơi, mưa, giông, sương mù. Có nút thử để xem khi tuyết rơi (mô phỏng).',
    en: 'Stand in a city and see its weather right now: snow, rain, thunderstorm, fog. Buttons let you try them (simulated).' },
  async items() { return CITY_LIST.map((c) => ({ date: new Date(Date.now() + 60000), real: true, title: nameOf(c), sub: null, opts: { lat: c.lat, lon: c.lon } })); },
  views: () => MODES.map(([id, label]) => ({ id, label })),
  setView(id) { if (!S) return; S.mode = id; applyWeather(); fx.status({ text: statusText(), time: fx.clock.date.getTime() }); },
  async enter(ctx, opts) {
    const lat = opts.lat != null ? +opts.lat : 21.03, lon = opts.lon != null ? +opts.lon : 105.85;
    const city = CITY_LIST.find((c) => Math.abs(c.lat - lat) < 0.2 && Math.abs(c.lon - lon) < 0.2) || { name: { vi: lat.toFixed(1) + '°, ' + lon.toFixed(1) + '°',
      en: lat.toFixed(1) + '°, ' + lon.toFixed(1) + '°' }, lat, lon };
    const wx = createWeather(THREE, { tier: getLevel(), ground: true });
      S = { ctx, city, wx, real: null, mode: ['snow', 'rain', 'storm', 'fog'].includes(opts.view) ? opts.view : 'real', dayAstro: true, seen: 0, stamped: new Set(), g: null };
    rebuildSky(); S.panel = mountPanel({ title: T.cities, onPick: pickCity }); S.panel.show(true); S.panel.setChip(nameOf(city));
    S.panel.setRows([{ sec: T.cities }, ...CITY_LIST.map((c) => ({ id: c.name.en, title: nameOf(c) }))], city.name.en); applyWeather(); loadReal();
    if (S.mode !== 'real') setTimeout(() => fx.setView(S && S.mode), 120);
  },
  update(dt, t, ctx, clock) {
    if (!S || !S.g) return; const g = S.g, o = S.city, Sn = horiz('Sun', clock.date, o), sd = dirAzAlt(Sn.az, Sn.alt), day = sstep(-8, 4, Sn.alt);
    S.dayAstro = Sn.alt > -4; const U = g.U; U.uSun.value.copy(sd); U.uDay.value = day; U.uSunVis.value = S.wx.kind === 'clear' ? 1 : 0.25;
      U.uGlow.value = sstep(8, -2, Sn.alt) * sstep(-14, -2, Sn.alt) * 0.7; U.uGlowCol.value.set(1, 0.55, 0.25); U.uTime.value += dt;
    g.setSky(clock.date, 1 - sstep(-2, 0.3, day * 1.2)); S.wx.update(dt, g.view.camera, ctx.R.size, ctx.motion() === false);
    if (S.mode === 'real' && S.real && S.wx.kind !== 'clear' && S.real.isDay !== undefined) S.wx.set({ day: S.real.isDay });
    S.seen += dt; const k = S.wx.kind; if (S.seen > 6 && !S.stamped.has(k) && STAMP[k]) { S.stamped.add(k); stampEvent(STAMP[k][0], STAMP[k][1], STAMP[k][2]); }
  },
  render() { return S && S.g ? S.g.render() : false; },
  status: statusText,
  exit() { if (!S) return; S.panel.dispose(); S.wx.dispose(); if (S.g) S.g.dispose(); S = null; }
});
