// Điều phối "đặt chân thật sự" bằng ảnh 360° Mapillary: chạm-giữ / nút "Đặt chân tại đây" / hàng "Dạo phố 360°" -> tìm ảnh -> hạ cánh -> cảnh 'mly'.
// Sự kiện: UI->3D vt:mly-go {lat,lon,from?}, vt:mly-here, vt:mly-earth, vt:mly-near-go {lat,lon}; 3D->UI vt:mly-loading, vt:mly-none, vt:mly-error, vt:mly-near, vt:mly-photo, vt:mly-view, vt:mly-end.
import { findNearest, findRing, neighborsOf, MlyError, stats } from './vt-mly-api.js';
import { createMlyScene } from './vt-mly-scene.js';
import { descend, release, veilOn, veilOff } from './vt-mly-land.js';
import { loadWorld, buildIndex } from './vt-countries-data.js';
import { distM } from './vt-mly-geo.js';

export function initMly(vt) {
  const { scenes, rig, emit } = vt, sc = createMlyScene(vt), cv = document.getElementById('vt-canvas'); let busy = false, idx = null, near = false;
  const motion = () => !(document.documentElement.dataset.vtMotion === 'reduce') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  loadWorld().then((w) => { idx = buildIndex(w); }).catch(() => 0);
  const kind = (e) => (e instanceof MlyError ? e.kind : 'net');
  async function run(lat, lon, from) {
    if (busy || document.body.classList.contains('vt-cine-on')) return; busy = true; emit('vt:mly-loading', { on: true });
    try {
      const photo = await findNearest(lon, lat);
      if (!photo) { const r = await findRing(lon, lat).catch(() => null); emit('vt:mly-none', { lat, lon, near: r ? { lon: r.ll[0], lat: r.ll[1], dist: r.d } : null }); return; }
      const iso = from || (idx && idx.at(photo.ll[0], photo.ll[1])) || null; emit('vt:mly-loading', { on: true, found: true });
      const load = Promise.all([sc.loadTex(photo.url), neighborsOf(photo).catch(() => [])]);
      load.catch(() => 0); await descend(vt, lon, lat, motion());
      let tex, nbs; try { [tex, nbs] = await load; } catch (e) { rig.to({ r: 2.6 }, 0.8, 'io'); throw e; }
      await scenes.go('mly', { photo, tex, neighbors: nbs, from: iso }); await new Promise((r) => setTimeout(r, motion() ? 120 : 0));
    } catch (e) { emit('vt:mly-error', { kind: kind(e) }); } finally { busy = false; emit('vt:mly-loading', { on: false }); release(); }
  }
  addEventListener('vt:mly-go', (e) => { const d = e.detail || {}; if (isFinite(d.lat) && isFinite(d.lon)) run(+d.lat, +d.lon, d.from); });
  addEventListener('vt:mly-here', () => { const E = window.__vtEarth; if (!E || !E.center || scenes.active !== 'earth') return; const c = E.center(); if (c) run(c.lat, c.lon); });
  // thoát cảnh: ← về nước/địa cầu; "Về địa cầu"; hoặc thanh đáy (vt-main sẽ không rời được khi state='pano' nên rời trước)
  const out = (to) => { veilOn(); setTimeout(veilOff, 600); return scenes.go('earth', to); };
  // Đăng ký qua vt-earth-guard (bộ nghe đăng ký TRƯỚC vt-main) chứ không addEventListener(…, true): trên window, bộ nghe capture không chạy trước bộ nghe thường,
  // nên vt-main sẽ thấy state='pano' và chạy fromPano() song song -> rời luôn cảnh Trái Đất vừa dựng lại -> khung 3D đen.
  const G = window.__vtEarthGuard || { go: null, back: null }, prevBack = G.back, prevGo = G.go;
  G.back = (e) => { if (scenes.active === 'mly') { e.stopImmediatePropagation(); out(sc.from ? { id: sc.from } : {}); return; } if (prevBack) prevBack(e); };
  addEventListener('vt:mly-earth', () => { if (scenes.active === 'mly') out({}); });
  G.go = (e) => { if (scenes.active === 'mly') { const d = e.detail || {}; if (d.scene !== 'mly') { veilOn(); setTimeout(veilOff, 700); scenes.leave(); } } if (prevGo) prevGo(e); };
  setInterval(() => { // nút "Đặt chân tại đây" chỉ hiện khi đã zoom gần
    const on = scenes.active === 'earth' && !document.body.classList.contains('vt-cine-on') && rig.s.r < vt.sys.byId['trai-dat'].size * 1.9;
    if (on !== near) { near = on; emit('vt:mly-near', { on }); } }, 400);
  const m = /^mly-(-?[\d.]+),(-?[\d.]+)$/.exec(location.hash.slice(1)); // #mly-lat,lon: vào thẳng (kiểm thử/chụp ảnh)
  if (m) { let asked = false; const w = setInterval(() => { const L = document.getElementById('vt-load'); if (L && !L.classList.contains('vt-done')) return;
    if (scenes.active !== 'earth') { if (!asked) { asked = true; emit('vt:go', { scene: 'earth' }); } return; }
    if (document.body.classList.contains('vt-cine-on')) return; clearInterval(w); run(+m[1], +m[2]); }, 400); }
  window.__vtMly = { stats, run, step: (id) => emit('vt:mly-step', { id }), get cur() { return sc.cur; }, get nbs() { return sc.nbs; }, ready: () => scenes.active === 'mly' && !!sc.cur, get moving() { return sc.moving; } };
}
