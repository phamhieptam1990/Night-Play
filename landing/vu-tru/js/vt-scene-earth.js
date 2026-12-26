// Cảnh 'earth': địa cầu lớn có biên giới quốc gia, chạm chọn nước (tra polygon), máy quay bay tới nước, ghim thủ đô/thành phố, "Đặt chân" bằng ảnh 360° có sẵn.
// Phát vt:scene {scene:'earth'|'country'|'pano', id}. Nghe vt:go {scene:'earth'|'country'|'pano', id:ISO3} + vt:back (capture) + vt:settings.
import * as THREE from 'three';
import { flatTexture, kindOf } from './vt-pano-spots.js';
import { loadCountries, loadWorld, loadDetail, buildIndex, geomPolys, topoGeoms, panoFor } from './vt-countries-data.js';
import { createGlobeLayers, ll2v, v2ll } from './vt-globe-lines.js';
import { createPins, dotTexture } from './vt-globe-pins.js';
import { loadIslands } from './vt-ui-country-vn.js';
import { bindGlobeInput } from './vt-globe-input.js';
import { syncSun, setCloudSpin } from './vt-globe-sun.js';
import { earthFill } from './vt-planet.js';

const ROLL = 1, D = Math.PI / 180, SIDE = '(orientation: landscape) and (max-height: 500px), (min-width: 900px) and (min-height: 501px)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const V = () => new THREE.Vector3();

export function initEarthScene(vt) {
  const { scenes, sys, rig, camera } = vt, canvas = document.getElementById('vt-canvas'), emit = vt.emit;
  let ctx = null, data = null, world = null, idx = null, layers = null, pins = null, smalls = [], isl = null, vnIsl = null, dots = null, inp = null, prep = null;
  let autoR = true, sel = null, mode = 'earth', lang = document.documentElement.lang || 'vi', sunT = 0, detT = 0, zoomedAt = 0;
  const eb = () => sys.byId['trai-dat'], E = V(), P = V();
  const motion = () => (ctx ? ctx.motion() : true); let bz = false;
  const setBz = (v) => { bz = v; ctx.setBusy(v); }, isBusy = () => bz || document.body.classList.contains('vt-cine-on');

  async function prepare() {
    [data, world] = await Promise.all([loadCountries(), loadWorld()]); idx = buildIndex(world); const b = eb();
    for (let i = 0; i < 60 && !(b.mesh && b.clouds); i++) await sleep(100);
    layers = createGlobeLayers(b.mesh, b.size, world); pins = createPins(b.mesh, b.size); layers.setVisible(false);
    const vi = await loadIslands(); if (vi && vi.islands) { isl = vi.islands; vnIsl = isl.flatMap((i) => i.polys); layers.islands(vnIsl); pins.islands(isl);
      isl.forEach((i) => smalls.push({ id: 'VNM', v: ll2v(i.center[0], i.center[1], b.size * 1.013) })); }
    const have = new Set(topoGeoms(world).map((g) => g.id)); const pos = [];
    data.list.forEach((c) => { const sm = !have.has(c.id) || (c.bbox && Math.max(c.bbox[2] - c.bbox[0], c.bbox[3] - c.bbox[1]) < 2.4); if (!sm) return;
      const ll = c.capital && c.capital.ll || c.center; if (!ll) return; const v = ll2v(ll[0], ll[1], b.size * 1.013); smalls.push({ id: c.id, v }); pos.push(v.x, v.y, v.z); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    dots = new THREE.Points(g, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, map: dotTexture(), color: 0xbfe6ff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    dots.renderOrder = 6; dots.frustumCulled = false; layers.group.add(dots);
    inp = bindGlobeInput(canvas, rig, { size: b.size, height: () => innerHeight, active: () => scenes.active === 'earth' && mode === 'earth' && ctx.state === 'earth', tap, hold, zoomed: () => { zoomedAt = performance.now(); autoR = false; } });
  }
  const ready = () => (prep = prep || prepare());

  // Việt Nam trên màn dọc: khung ôm cả hai quần đảo để đất liền và nhãn đảo cùng nằm trong màn
  const VN_PHONE = [102, 8.3, 115.9, 23.4], bbOf = (id) => (id === 'VNM' && vnIsl && !matchMedia(SIDE).matches ? VN_PHONE : data.byId[id].bbox);
  // chiều cao phụ đề lớn nhất đã gặp (theo nước + trạng thái nút) để địa cầu không nhấp nhô theo từng câu
  let subKey = '', subH = 0, peeked = null;
  function subRoom() {
    const e = document.querySelector('.vt-vsub:not([hidden]):not(.vt-vsub-low) span'), key = sel + document.documentElement.classList.contains('pd-an') + innerWidth + lang;
    if (key !== subKey || !e) { subKey = key; subH = 0; } return (subH = Math.max(subH, e ? e.offsetHeight : 0));
  }

  // ---- khung: chừa chỗ cho sheet (dọc: nửa trên; ngang/máy tính: bên trái)
  function frame() {
    const el = document.getElementById('vt-country'), W = innerWidth, H = innerHeight; if (!sel || !el || el.hidden || el.inert) return { fx: 0, fy: 0, aw: W, ah: H };
    const an = document.documentElement.classList.contains('pd-an'), side = matchMedia(SIDE).matches;
    if (an) { const sh = side ? 0 : subRoom(), ah = H - Math.max(150, H * 0.24, sh ? sh + 30 : 0); return { fx: 0, fy: 1 - ah / H, aw: W, ah }; } // nút đang mờ: chỉ chừa chỗ phụ đề
    const rc = el.getBoundingClientRect();
    if (!side) { const sh = subRoom(), top = 62, bot = Math.max(top + (sh ? 90 : 120), rc.top - 6 - (sh ? sh + 10 : 0)); return { fx: 0, fy: 1 - (top + bot) / H, aw: W, ah: bot - top }; }
    return { fx: -(rc.width + 12) / W, fy: 0, aw: W - rc.width - 24, ah: H - 24 };
  }
  const fitR = (bb, f) => { // r để nước chiếm ~80% vùng nhìn còn trống (chừa sheet)
    const tv = Math.tan(21 * D), a = innerWidth / innerHeight, tvh = tv * f.ah / innerHeight, thh = tv * a * f.aw / innerWidth, mid = bb ? (bb[1] + bb[3]) / 2 : 0;
    const dx = bb ? (bb[2] - bb[0]) * Math.cos(mid * D) : 6, dy = bb ? bb[3] - bb[1] : 6, ch = (s) => Math.sin(Math.min(s, 150) * D / 2);
    return Math.min(4.6, Math.max(1.32, 1 + Math.max(ch(dx) / (thh * 0.8), ch(dy) / (tvh * 0.8))));
  };
  const overviewR = () => { const a = Math.min(1, innerWidth / innerHeight), h = Math.atan(0.78 * a * Math.tan(21 * D)); return Math.max(2.9, 1 / Math.sin(h)); };
  function lookAt(lon, lat) { // hướng từ tâm Trái Đất tới điểm, trong toạ độ thế giới -> yaw/pitch của rig
    const b = eb(); b.mesh.updateWorldMatrix(true, false); ll2v(lon, lat, 1, P); b.mesh.localToWorld(P); sys.worldPos('trai-dat', E); P.sub(E).normalize();
    let yaw = Math.atan2(P.x, P.z); const y0 = rig.s.yaw; while (yaw - y0 > Math.PI) yaw -= 2 * Math.PI; while (y0 - yaw > Math.PI) yaw += 2 * Math.PI;
    const d = P.clone(), ax = V().set(0, 1, 0).transformDirection(b.tilt.matrixWorld), up = V().set(0, 1, 0); // trục quay Trái Đất trong thế giới
    const n = ax.addScaledVector(d, -ax.dot(d)).normalize(), u = up.addScaledVector(d, -up.dot(d)).normalize(), ang = Math.atan2(d.dot(V().crossVectors(u, n)), u.dot(n));
    return { yaw, pitch: Math.max(-1.4, Math.min(1.4, Math.asin(P.y))), roll: ang * ROLL };
  }

  // ---- chọn nước
  async function select(id) {
    const c = data.byId[id]; if (!c) return; sel = id;
    const polys = layers.polysOf(id); layers.select(polys, id === 'VNM' ? vnIsl : null); pins.set(c, lang);
    emit('vt:scene', { scene: 'country', id }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (sel !== id) return; const bb = bbOf(id), ll = bb ? [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2] : c.center || (c.capital && c.capital.ll) || [0, 0];
    rig.to({ ...lookAt(ll[0], ll[1]), r: fitR(bb, frame()), ...frame() }, 1.5, 'io'); autoR = true;
    loadDetail(id).then((d) => { if (!d || sel !== id) return; const g = topoGeoms(d.topo, 'c').find((x) => x.id === id); if (g) layers.select(geomPolys(d.topo, g), id === 'VNM' ? vnIsl : null); });
  }
  function overview(keepView) {
    sel = null; peeked = null; pins.clear(); layers.clear(); emit('vt:scene', { scene: 'earth' });
    if (!keepView) rig.to({ r: Math.max(rig.s.r, overviewR()), fx: 0, fy: 0, roll: 0 }, 1.1, 'io');
  }
  const ray = (x, y) => { // điểm chạm trên cầu (toạ độ cục bộ của vỏ Trái Đất) hoặc null
    const b = eb(), r = canvas.getBoundingClientRect(), inv = new THREE.Matrix4().copy(b.mesh.matrixWorld).invert();
    const o = camera.position.clone(), d = V().set(((x - r.left) / r.width) * 2 - 1, -(((y - r.top) / r.height) * 2 - 1), 0.5).unproject(camera).sub(o).normalize();
    o.applyMatrix4(inv); d.transformDirection(inv); const bq = o.dot(d), disc = bq * bq - (o.lengthSq() - b.size * b.size); if (disc < 0) return null;
    return o.addScaledVector(d, -bq - Math.sqrt(disc));
  };
  function tap(x, y) {
    if (!layers || !ctx || ctx.state !== 'earth' || isBusy()) return; const hit = ray(x, y); if (!hit) return;
    const r = canvas.getBoundingClientRect(); let best = null, bd = 24;
    for (const m of smalls) { P.copy(m.v); eb().mesh.localToWorld(P); sys.worldPos('trai-dat', E); if (P.clone().sub(E).dot(camera.position.clone().sub(P)) <= 0) continue;
      P.project(camera); const d = Math.hypot((P.x * 0.5 + 0.5) * r.width + r.left - x, (-P.y * 0.5 + 0.5) * r.height + r.top - y); if (d < bd) { bd = d; best = m.id; } }
    const ll = v2ll(hit), id = best || idx.at(ll.lon, ll.lat); if (id && data.byId[id] && id !== sel) select(id);
  }

  function hold(x, y) { // chạm-giữ: đặt chân thật sự (Mapillary) tại điểm chạm
    if (!layers || !ctx || ctx.state !== 'earth' || isBusy()) return; const hit = ray(x, y); if (!hit) return; const ll = v2ll(hit);
    if (navigator.vibrate) navigator.vibrate(12); emit('vt:mly-go', { lat: ll.lat, lon: ll.lon, from: idx.at(ll.lon, ll.lat) || undefined }); }

  // ---- 360° của nước (ảnh có sẵn)
  async function enterPano(id, i = 0) {
    const c = data.byId[id], p = c && panoFor(data, id, i | 0); if (!p || !ctx || mode !== 'earth') return;
    setBz(true); ctx.fade(true); await sleep(motion() ? 380 : 0);
    try { const flat = p.type === 'flat', tex = flat ? await flatTexture(THREE, p.src, p.fov) : p.src; await ctx.pano.enter(tex, 'c:' + id + ':' + (i | 0), 0.1); ctx.setState('pano'); mode = 'pano'; emit('vt:scene', { scene: 'pano', id }); emit('vt:pano-credit', { id, author: p.author, license: p.license, url: p.page || p.licenseUrl, kind: kindOf(p), name: p.name });
    } catch (e) { console.error('pano', e); } finally { ctx.fade(false); setBz(false); }
  }
  async function leavePano() {
    setBz(true); ctx.fade(true); await sleep(motion() ? 380 : 0); ctx.pano.setGyro(false); ctx.setState('earth'); mode = 'earth';
    emit('vt:pano-credit', null); emit('vt:gyro-state', { on: false }); emit('vt:scene', sel ? { scene: 'country', id: sel } : { scene: 'earth' }); ctx.fade(false); setBz(false);
  }

  scenes.register('earth', {
    async enter(c, d) {
      ctx = c; await ready(); const b = eb(), cine = vt.cine, prevFocus = c.focus, wasBody = c.state === 'body' && prevFocus === 'trai-dat';
      layers.setVisible(true); layers.clear(); if (b._spin0 == null) b._spin0 = b.spin; b.spin = 0; mode = 'earth'; sel = null;
      rig.setLink(null); sys.setOrbits(false); sys.setBeltVisible(false); c.post.grade('neutral'); c.setState('earth');
      rig.s.minR = b.size * 1.28; rig.s.maxR = b.size * 7; rig.pitchMin = -1.45; rig.pitchMax = 1.45; rig.drift = { yaw: 0.014, pitch: 0, r: 0 };
      syncSun(sys, b, 1); earthFill.value = 1; const home = d.id && data.byId[d.id] && data.byId[d.id].center || [106, 16]; // mở đầu hướng về Việt Nam; ban đêm vẫn có ánh phụ nhẹ (earthFill)
      const goal = { ...lookAt(home[0], home[1]), roll: 0, r: overviewR(), fov: 42, fx: 0, fy: 0, follow: (o) => sys.worldPos('trai-dat', o) };
      setBz(true); sys.showOnly(null); sys.setBeltVisible(!wasBody);
      try {
        if (motion()) await cine.fly(goal, { id: 'trai-dat', far: !wasBody });
        else { c.fade(true); await sleep(360); rig.set({ ...goal, target: sys.worldPos('trai-dat', V()) }); rig.follow = goal.follow; c.fade(false); await sleep(250); } // giảm chuyển động: chỉ mờ, không bay
      } finally { setBz(false); }
      sys.showOnly('trai-dat'); sys.byId['mat-trang'].holder.visible = false; sys.setBeltVisible(false);
      emit('vt:scene', { scene: 'earth' }); if (d.id && data.byId[d.id]) select(d.id);
    },
    exit(c) {
      earthFill.value = 0; const b = eb(); if (b._spin0 != null) { b.spin = b._spin0; b._spin0 = null; } setCloudSpin(b, null); sys.byId['mat-trang'].holder.visible = true;
      if (mode === 'pano') { c.pano.setGyro(false); bz = false; c.setBusy(false); } mode = 'earth'; sel = null;
      if (layers) { layers.clear(); layers.setVisible(false); } if (pins) pins.clear(); emit('vt:pano-credit', null);
    },
    update(dt, t, c) {
      if (!layers || c.state === 'pano') return; layers.update(dt, t); inp && inp.step(dt); const now = performance.now();
      const zk = Math.max(0, Math.min(1, (2.6 - rig.s.r) / 1.2)); layers.zoom(zk); if (dots) dots.material.opacity = (sel ? 0.7 : 0.7 * zk) * (1 - 0.6 * (rig.s.r > 2.6 ? 1 : 0));
      if (now - sunT > 3000) { sunT = now; syncSun(sys, eb(), 0); }
      pins.update(camera, innerWidth, innerHeight, sys.worldPos('trai-dat', E), c.state === 'earth' && !isBusy());
      if (!sel && zoomedAt && now - zoomedAt > 500 && rig.s.r < 2.0 * eb().size) { zoomedAt = 0; const f = v2ll(eb().mesh.worldToLocal(P.copy(camera.position)));
        const id = idx.at(f.lon, f.lat); if (id && id !== detT) { detT = id; loadDetail(id).then((d) => { const g = d && topoGeoms(d.topo, 'c').find((x) => x.id === id); if (g && !sel) layers.detail(geomPolys(d.topo, g)); }); } }
    }
  });

  // ---- sự kiện (capture để chặn bộ xử lý mặc định của vt-main khi là việc của cảnh này)
  const G = window.__vtEarthGuard || { go: null, back: null }; if (!window.__vtEarthGuard) { addEventListener('vt:go', (e) => G.go(e), true); addEventListener('vt:back', (e) => G.back(e), true); }
  G.go = (e) => { const d = e.detail || {}; if (!data && d.scene !== 'country') { if (d.scene === 'pano' && /^[A-Z]{3}$/.test(d.id || '')) e.stopImmediatePropagation(); return; }
    const isC = d.id && data && data.byId[d.id];
    if (d.scene === 'country' && isC) { e.stopImmediatePropagation(); if (scenes.active === 'earth' && mode === 'earth' && ctx.state === 'earth') select(d.id); else if (!isBusy()) scenes.go('earth', d); }
    else if (d.scene === 'earth' && scenes.active === 'earth') { e.stopImmediatePropagation(); if (mode === 'earth' && sel && ctx.state === 'earth') overview(); }
    else if (d.scene === 'pano' && isC) { e.stopImmediatePropagation(); enterPano(d.id, d.i); } };
  G.back = (e) => { if (scenes.active !== 'earth' || !ctx) return; if (isBusy()) { if (mode === 'pano' || ctx.state === 'pano') e.stopImmediatePropagation(); return; } // đang chuyển cảnh: nuốt ←, tránh vt-main chạy fromPano() rời mất cảnh Trái Đất
   
    if (mode === 'pano') { e.stopImmediatePropagation(); leavePano(); } else if (sel) { e.stopImmediatePropagation(); overview(); } };
  addEventListener('vt:settings', (e) => { const l = e.detail && e.detail.lang; if (l && l !== lang) { lang = l; if (sel && pins) pins.set(data.byId[sel], lang); } });
  setInterval(() => { // sheet đổi nấc/xoay màn -> dựng lại khung
    if (!sel || !ctx || scenes.active !== 'earth' || mode !== 'earth' || ctx.state !== 'earth') return;
    // màn dọc thấp/cỡ chữ lớn: thẻ + phụ đề không còn chỗ cho bản đồ -> thu thẻ về nấc nhỏ một lần (kéo lên lại được)
    const card = document.getElementById('vt-country');
    if (peeked !== sel && subRoom() && !document.documentElement.classList.contains('pd-an') && !matchMedia(SIDE).matches && card && card.dataset.detent === '1'
      && innerHeight - card.offsetHeight - 57 - subH - 78 < 150) { peeked = sel; dispatchEvent(new CustomEvent('vt:ccard-peek')); }
    if (rig.tween) return; const f = frame();
    if (Math.abs(f.fy - rig.s.fy) > 0.012 || Math.abs(f.fx - rig.s.fx) > 0.012) rig.to(autoR ? { ...f, r: fitR(bbOf(sel), f) } : f, 0.6, 'io'); }, 420);
  import('./vt-mly.js').then((m) => m.initMly(vt)).catch((e) => console.error('vt-mly', e));
  ready(); const hash = location.hash.slice(1), L = document.getElementById('vt-load');
  if (hash === 'earth' || /^country-[A-Z]{3}$/.test(hash)) { // #earth, #country-VNM: mở thẳng (dùng để chụp/kiểm)
    const w = setInterval(() => { if (L && !L.classList.contains('vt-done')) return; clearInterval(w);
      setTimeout(() => dispatchEvent(new CustomEvent('vt:go', { detail: hash === 'earth' ? { scene: 'earth' } : { scene: 'country', id: hash.slice(8) } })), 400); }, 300); }
  window.__vtEarth = { lookAt, center: () => (eb().mesh ? v2ll(eb().mesh.worldToLocal(P.copy(camera.position))) : null), select: (id) => { if (scenes.active !== 'earth') return scenes.go('earth', { id }); return select(id); }, get sel() { return sel; }, get mode() { return mode; } };
}
