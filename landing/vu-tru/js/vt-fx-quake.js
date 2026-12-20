// Hiện tượng "Động đất gần đây" (THẬT): USGS GeoJSON, mọi trận M>=4,5 trong 7 ngày qua. Gợn sóng tròn lan trên địa cầu theo cường độ + danh sách 10 trận gần nhất (nơi, M, giờ).
import { THREE, llToLocal } from './vt-fx-view.js';
import { fx } from './vt-fx.js';
import { createGlobeScene } from './vt-fx-season-globe.js';
import { mountPanel, stampEvent } from './vt-fx-weather-ui.js';
import { L, fmtDT, lang } from './vt-fx-i18n.js';

const URL_Q = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson';
const VS = `attribute float aM, aPh, aSel; uniform float uT, uPx, uDist; varying float vT, vM, vSel; void main(){ vM = aM; vSel = aSel; vT = fract(uT * (0.28 + 0.03 * aM) + aPh);
  float big = 12.0 + (aM - 4.4) * 26.0 + aSel * 18.0; gl_PointSize = clamp(big * (0.25 + 0.75 * vT) * uPx * 3.4 / uDist, 3.0, 150.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = `varying float vT, vM, vSel; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float ring = smoothstep(0.22, 0.0, abs(r - 0.84)), core = smoothstep(0.34, 0.0, r) * 0.55;
  float k = clamp((vM - 4.5) / 3.0, 0.0, 1.0); vec3 col = mix(vec3(1.0, 0.85, 0.25), vec3(1.0, 0.18, 0.1), k); float a = ring * (1.0 - vT) * (0.9 + vSel) + core * (0.4 + 0.6 * vSel);
    gl_FragColor = vec4(col * (a * 2.0), a); }`;
let S = null, cache = null;
const T = { chip: { vi: 'Động đất', en: 'Earthquakes' }, last: { vi: '10 trận gần nhất', en: '10 most recent' }, off: { vi: 'Không tải được dữ liệu USGS (mất kết nối).',
  en: 'Could not load USGS data (offline).' }, tap: { vi: 'Chạm một vòng sóng hoặc chọn trong danh sách.', en: 'Tap a ripple or pick from the list.' } };
async function load() { if (cache && Date.now() - cache.t < 300000) return cache.v; const ac = new AbortController(), to = setTimeout(() => ac.abort(), 9000);
  try { const j = await (await fetch(URL_Q, { signal: ac.signal })).json();
    const v = j.features.filter((f) => f.geometry && f.properties.mag != null).map((f) => ({ id: f.id, m: f.properties.mag, place: f.properties.place || '', t: f.properties.time,
    ll: [f.geometry.coordinates[1], f.geometry.coordinates[0]], depth: f.geometry.coordinates[2] })).sort((a, b) => b.t - a.t);
    cache = { t: Date.now(), v }; return v; } catch (e) { return null; } finally { clearTimeout(to); } }
const ago = (ms) => { const m = Math.max(0, Math.round((Date.now() - ms) / 60000)); if (m < 60) return L({ vi: m + ' phút trước', en: m + ' min ago' }); const h = Math.round(m / 60);
  if (h < 48) return L({ vi: h + ' giờ trước', en: h + ' h ago' }); const d = Math.round(h / 24); return L({ vi: d + ' ngày trước', en: d + ' days ago' }); };
const mag = (q) => 'M' + q.m.toFixed(1).replace('.', lang() === 'en' ? '.' : ',');
const rows = () => [{ sec: T.last }, ...S.list.slice(0, 10).map((q) => ({ id: q.id, title: q.place || '—', sub: ago(q.t) + ' · ' + L({ vi: 'sâu ',
  en: 'depth ' }) + Math.round(q.depth) + ' km', val: mag(q) }))];
function select(q) { if (!S || !q) return; S.sel = q; S.sels.fill(0); const i = S.list.indexOf(q); if (i >= 0) { S.sels[i] = 1; S.geo.attributes.aSel.needsUpdate = true; }
  S.g.fly(q.ll[0], q.ll[1], 1.9); S.panel.setNote({ vi: q.place + ' · ' + mag(q) + ' · ' + fmtDT(new Date(q.t)) + ' · sâu ' + Math.round(q.depth) + ' km',
    en: q.place + ' · ' + mag(q) + ' · ' + fmtDT(new Date(q.t)) + ' · depth ' + Math.round(q.depth) + ' km' });
  S.panel.select(q.id); stampEvent('dong-dat', 'Động đất', 'Earthquakes', 'globe'); fx.status({ text: statusText(), time: Date.now() }); }
function statusText() { if (!S) return ''; if (!S.list.length) return L(T.off); const top = S.list.reduce((a, b) => (b.m > a.m ? b : a));
  return L({ vi: S.list.length + ' trận M≥4,5 trong 7 ngày · mạnh nhất ' + mag(top) + ' ở ' + top.place + ' · nguồn USGS (thật)',
    en: S.list.length + ' quakes M≥4.5 in 7 days · strongest ' + mag(top) + ' at ' + top.place + ' · source USGS (real)' }); }
fx.register('dong-dat', {
  group: 'geo', real: true, title: { vi: 'Động đất gần đây', en: 'Recent earthquakes' },
  blurb: { vi: 'Mọi trận động đất từ M4,5 trở lên trong 7 ngày qua (USGS) hiện thành gợn sóng trên địa cầu: càng mạnh, vòng sóng càng lớn.',
    en: 'Every M4.5+ earthquake in the past 7 days (USGS) as ripples on the globe: the stronger, the bigger.' },
  async enter(ctx) {
    S = { ctx, list: [], sel: null, seen: 0 }; S.g = await createGlobeScene(ctx, { dist: 3.4, pitch: 0.35 });
      S.panel = mountPanel({ title: T.chip, onPick: (id) => select(S.list.find((q) => q.id === id)) }); S.panel.show(true); S.panel.setChip({ vi: 'Đang tải…', en: 'Loading…' });
    const v = await load(); if (!S) return; S.list = v || []; if (!v) { S.panel.setChip(T.chip); S.panel.setNote(T.off); return; }
    const n = S.list.length, pos = new Float32Array(n * 3), M = new Float32Array(n), Ph = new Float32Array(n); S.sels = new Float32Array(n);
      S.dirs = S.list.map((q, i) => { const p = llToLocal(q.ll[0], q.ll[1], 1.004); pos.set([p.x, p.y, p.z], i * 3); M[i] = q.m; Ph[i] = Math.random(); return p.clone().normalize(); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aM', new THREE.BufferAttribute(M, 1));
      g.setAttribute('aPh', new THREE.BufferAttribute(Ph, 1)); g.setAttribute('aSel', new THREE.BufferAttribute(S.sels, 1)); S.geo = g;
    S.U = { uT: { value: 0 }, uPx: { value: Math.min(devicePixelRatio || 1, 2) }, uDist: { value: 3.4 } };
      S.pts = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: S.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    S.pts.frustumCulled = false; S.pts.renderOrder = 6; S.g.globe.earth.add(S.pts);
    S.panel.setChip({ vi: T.chip.vi + ' (' + n + ')', en: T.chip.en + ' (' + n + ')' }); S.panel.setNote(T.tap); S.panel.setRows(rows(), null);
    S.g.tap((p) => { let b = -1, bd = Math.cos(Math.max(0.04, 0.014 * S.g.st.dist)); S.dirs.forEach((d, i) => { const c = d.dot(p); if (c > bd) { bd = c; b = i; } });
      if (b >= 0) select(S.list[b]); });
    S.g.fly(15, 110, 3.5); fx.status({ text: statusText(), time: Date.now() });
  },
  update(dt) { if (!S) return; S.g.setDate(new Date()); S.g.update(dt); if (S.U) { S.U.uT.value += dt; S.U.uDist.value = S.g.st.dist; } },
  render() { return S ? S.g.render() : false; },
  status: statusText,
  exit() { if (!S) return; if (S.pts) { S.geo.dispose(); S.pts.material.dispose(); } S.g.dispose(); S.panel.dispose(); S = null; }
});
export const _quake = () => S;
