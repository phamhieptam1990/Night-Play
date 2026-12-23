// Đạo diễn Đêm định mệnh: nối đồng hồ với cảnh 3D. Mỗi khung hình (qua scene.ext.after): đồng hồ chạy, dáng tàu (chúi/chìm/gãy), trời (không trăng, rạng sáng), đèn tắt,
// tảng băng, xuồng, pháo hiệu, nước trong khu đi bộ, và camera theo góc máy của mốc hiện tại (người dùng kéo vuốt thì camera nhường, chỉ còn bám theo tàu).
import * as THREE from 'three';
import { panel, sceneAspect } from './tt-panel.js';
import { TOD } from './tt-tod.js';
import { S, setSetting } from './tt-state.js';
import * as C from './tt-night-clock.js';
import { createInteriorWater, mapOverlay } from './tt-night-flood.js';
import { createSink } from './tt-night-sink.js';
import { createWorld, speedRatio } from './tt-night-world.js';
import { createBoats } from './tt-night-boats.js';
import { createTilt } from './tt-night-tilt.js';
import { createRealSky } from './tt-sky-real.js';
import { createFx } from './tt-night-fx.js';
import { SHOTS, ALTS, fitDist } from './tt-night-shots.js';
import { POV, povKind } from './tt-carpathia-pov.js';
import { createCarpTouch } from './tt-carpathia-touch.js';
import { setMapOverlay, refreshMapOverlay } from './tt-map.js';
import { loadZones } from './tt-zones.js';

const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const COLS = ['top', 'hor', 'sea', 'sun', 'hemiS', 'hemiG', 'cloudCol'], NUMS = ['sunI', 'hemiI', 'win', 'stars', 'mw', 'sunVis', 'moon', 'fog', 'cloud', 'calm', 'glint'];
const DAWN = { top: '#16264f', hor: '#b07258', sea: '#142a48', sun: '#ffb070', sunI: 0.8, dir: [-0.9, 0.02, 0.35], hemiS: '#8aa0d8', hemiG: '#1c2540', hemiI: 0.95, win: 1, stars: 0.25, mw: 0.1, sunVis: 0.5, moon: 0, fog: 0.00028, cloud: 0.15, cloudCol: '#6a6f94', calm: 0.1, glint: 0.5 };
const mixCol = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
function blend(out, A, B, k) {
  COLS.forEach((c) => { out[c] = mixCol(A[c], B[c], k); }); NUMS.forEach((c) => { out[c] = A[c] + (B[c] - A[c]) * k; }); out.dir = A.dir.map((v, i) => v + (B.dir[i] - v) * k);
}
const altsOf = (sh) => ALTS.concat(sh?.x || []);
const dAng = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export async function createDirector(app, { root, ui, closeSheet }) {
  const F = await C.loadFlood(); if (!F) throw new Error('flood.json');
  const sink = createSink(app, F), world = createWorld(app), boats = createBoats(app, sink), fx = createFx(app, sink), ext = app.ext, st = app.st, target = app.target;
  const NIGHT = TOD.night, DAY = TOD.day, FATE = (TOD.fate = { ...NIGHT });
  let touch3 = null, nav = null, water = null, tilt = null, rsky = null, on = false, last = 0, ts = 0, prevAfter = null, prevTod = 'night', prevT = 0, shot = null, alt = 0, userCtl = false, tw = null, lastTgt = new THREE.Vector3(), shake = 0, mapAcc = 0, flow = 0;
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), reduce = () => document.documentElement.dataset.ttMotion === 'reduce';
  const unsub = [], canvas = app.renderer.domElement, touch = () => { userCtl = true; tw = null; };
  const adj = (a) => { const T = C.clock.T; if (a[3] === 'w' || !sink.broken(T) || a[0] <= sink.pivot) return a; const k = Math.min(1, (T - 1578) / 1.2); return [a[0] + (-75 - a[0]) * k, a[1] + (Math.max(a[1], 22) - a[1]) * k, a[2], a[3]]; };   // sau khi gãy: camera bám nửa đuôi
  const pt = (p, fw) => (p === 'carp' ? (world.carp()?.position.clone().add(v2.set(0, panel.px ? 14 : -34, 0)) || v1.set(-80, 14, 300)) : p[3] === 's' ? ((p = adj(p)), sink.toWorld(v1.set(p[0], p[1], p[2]), C.clock.T, new THREE.Vector3())) : new THREE.Vector3(p[0], p[1], p[2] === 'Z' ? fw : p[2]));
  function resolve(sh, a) {
    const T = C.clock.T, asp = sceneAspect(app.cam.aspect, innerWidth), fw = fitDist(asp, sh.z || 1), dm = panel.px ? 1.12 * Math.max(1, app.cam.aspect / asp) : 1, fo = sink.toWorld(v1.set(...adj([...sh.focus, 's'])), T, new THREE.Vector3());
    const look = (cam, at) => { const d = cam.clone().sub(at), dist = d.length(); return { yaw: Math.atan2(d.z, d.x), pitch: Math.asin(d.y / dist), dist, tgt: at }; };
    const base = sh.look ? look(pt(sh.look.cam, fw), pt(sh.look.at)) : { yaw: sh.yaw, pitch: sh.pitch, dist: (sh.dist ? sh.dist * dm : fitDist(asp, sh.wide || 1)), tgt: fo };
    const A = altsOf(sh)[a || 0]; if (!A || !A[1] && A[0] === 'v_main') return base;
    if (A[1] === 'cpov' && world.carp()) { const P = POV[A[2]], c = world.carp(); c.updateMatrixWorld(true); return look(c.localToWorld(new THREE.Vector3(...P.cam)), c.localToWorld(new THREE.Vector3(...P.at))); }
    if (A[1] === 'boat') return look(new THREE.Vector3(fo.x - 25, 2.4, Math.max(130, base.dist * 1.2)), fo);
    return { yaw: A[1], pitch: A[2], dist: base.dist * A[3], tgt: fo };
  }
  function setShot(i, e) {
    shot = SHOTS[e?.scene] || SHOTS['lifeboat-view']; alt = 0; userCtl = false; const r = resolve(shot, 0);
    if (reduce()) { tw = null; return; } tw = { k: 0, f: { yaw: st.yaw, pitch: st.pitch, dist: st.dist, tgt: target.clone() }, to: r };
    app.camera.cancel();
    if (e && e.t === 1420) shake = 1.4;
  }
  function altView() {
    const L = altsOf(shot); alt = (alt + 1) % L.length; userCtl = false; const r = resolve(shot, alt);
    tw = reduce() ? null : { k: 0, f: { yaw: st.yaw, pitch: st.pitch, dist: st.dist, tgt: target.clone() }, to: r }; return L[alt][0];
  }
  function camera(dt) {
    if (ext.drive || !shot) return; ext.hold = true; st.zoomed = true;
    const to = resolve(shot, alt);
    if (userCtl) { v1.copy(to.tgt).sub(lastTgt); if (lastTgt.lengthSq() > 0) target.add(v1); lastTgt.copy(to.tgt); return; }
    if (tw) {
      tw.k = Math.min(1, tw.k + dt / 1.8); const e = ss(tw.k);
      st.yaw = tw.f.yaw + dAng(tw.f.yaw, to.yaw) * e; st.pitch = tw.f.pitch + (to.pitch - tw.f.pitch) * e; st.dist = tw.f.dist + (to.dist - tw.f.dist) * e; target.lerpVectors(tw.f.tgt, to.tgt, e);
      if (tw.k >= 1) tw = null;
    } else { st.yaw = to.yaw; st.pitch = to.pitch; st.dist = to.dist; target.copy(to.tgt); }
    lastTgt.copy(to.tgt);
    if (shake > 0 && !reduce()) { shake -= dt; const k = Math.max(0, shake) / 1.4; st.yaw += (Math.random() - 0.5) * 0.006 * k; st.pitch += (Math.random() - 0.5) * 0.004 * k; }
  }
  function sky(T) {                                                                 // đêm không trăng → rạng sáng (~03:50) → ban ngày (08:30)
    const tmp = {}; blend(tmp, NIGHT, DAWN, ss((T - 1650) / 100)); blend(FATE, tmp, DAY, ss((T - 1790) / 160)); FATE.moon = 0; FATE.calm = Math.min(FATE.calm, 0.12);
    app.tod.set('fate', false);
  }
  function lights(T, flick) {
    const pw = sink.power(T); if (pw < 1) { app.ship.lit.forEach((l) => { if (l.fn) l.fn(pw * FATE.win, flick); else if (l.mat) l.mat.emissiveIntensity = pw * FATE.win * l.k * flick; }); app.sea.u.uLamp.value *= pw; app.lights.hemi.intensity *= 0.55 + 0.45 * pw; }
    return pw;
  }
  function frame() {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; ts += dt;
    if (!on) return;
    if (S.tod !== 'night') setSetting({ tod: 'night' });
    C.step(dt); const T = C.clock.T;
    const A = altsOf(shot)[alt], pk = A && A[1] === 'cpov' ? povKind(A[2], T) : null; world.setPov(pk);
    sink.apply(T); sky(T); const flick = 1 + 0.03 * Math.sin(ts * 7.3), pw = lights(T, flick);
    flow += dt * 11.3 * (pk === 'far' ? 0.77 : speedRatio(T)); ext.flow = flow % 4000; app.sea.u.uMove && (app.sea.u.uMove.value = Math.pow(pk === 'far' ? 0.77 : speedRatio(T), 0.5));
    world.update(T, ts); boats.update(T, ts); if (pk === 'far') boats.group.visible = false; fx.update(dt, T, ts); water?.update(T, ts, dt, pw); tilt?.update(T); rsky?.update(T, 1 - ss((T - 1640) / 120));
    fx.setScale(app.renderer.domElement.height / (2 * Math.tan((24 * Math.PI) / 180)));
    if (T >= 1579) app.smoke.object.visible = false; else if (prevT >= 1579) app.smoke.object.visible = true;
    if (prevT < 1420 && T >= 1420 && Math.abs(T - prevT) < 1) shake = 1.4; prevT = T;
    camera(dt);
    mapAcc += dt; if (mapAcc > 0.5) { mapAcc = 0; refreshMapOverlay(); }
  }
  async function start() {
    if (on) return; await world.load(); on = true; prevTod = S.tod === 'night' ? prevTod : S.tod; if (S.tod !== 'night') setSetting({ tod: 'night' });
    touch3 ||= createCarpTouch({ canvas, cam: app.cam, root, getCarp: () => world.carp() });
    rsky ||= createRealSky(app.scene); rsky.setPx(app.q.mobile ? 1.3 : 1); rsky.show(true);
    nav = app.nav; if (nav) { water = createInteriorWater(nav, app, sink, F, (k) => ui.water(k)); tilt = createTilt(nav, sink, F); }
    prevAfter = ext.after; ext.after = () => { prevAfter && prevAfter(); frame(); };
    ext.shipPose = true; ext.hold = true; app.tod.setMoon(false); world.show(); boats.group.visible = true; setMapOverlay(mapOverlay(F, sink, () => C.clock.T));
    sky(C.clock.T); app.tod.set('fate', true); canvas.addEventListener('pointerdown', touch); canvas.addEventListener('wheel', touch, { passive: true });
    last = performance.now(); prevT = C.clock.T; C.setOn(true); const e = C.current(); if (e) setShot(C.clock.idx, e);
    unsub.push(C.onMarker((i, ev) => setShot(i, ev)));
  }
  function stop() {
    if (!on) return; on = false; unsub.splice(0).forEach((f) => f()); C.setOn(false); canvas.removeEventListener('pointerdown', touch); canvas.removeEventListener('wheel', touch);
    ext.after = prevAfter; ext.shipPose = false; ext.flow = null; ext.hold = false; sink.reset(); boats.reset(); fx.reset(); world.reset(); water?.clear(); water = null; tilt?.clear(); tilt = null; rsky?.show(false); touch3?.dispose(); touch3 = null; ui.water(0); setMapOverlay(null);
    app.tod.setMoon(true); app.sea.u.uMove && (app.sea.u.uMove.value = 1); app.smoke.object.visible = true; app.ship.ship.visible = !app.nav?.host.active(); if (S.tod !== prevTod) setSetting({ tod: prevTod }); else app.setTod(S.tod);
    if (!ext.drive) { app.camera.go('side'); } shot = null; world.root.visible = false;
  }
  async function enterZone(id) {
    const z = (await loadZones()).find((q) => q.id === id); if (!z || !app.nav?.travel) return false; closeSheet(); app.nav.travel.goZone(z); return true;
  }
  return { start, stop, altView, enterZone, isOn: () => on, flood: F, sink, resize: (s) => fx.setScale(s) };
}
