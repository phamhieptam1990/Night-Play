// Điều phối chế độ Xác tàu: lặn xuống (mặt biển → 3.800 m) rồi lái ROV quanh xác tàu. Vẽ bằng Scene riêng của module (scene.ext.render) nên không đụng cảnh tàu/biển chính;
// thoát là trả lại camera, tỉ lệ, độ phơi sáng. Chế độ so sánh 1912/2026 ở tt-wreck-cmp.js.
import * as THREE from 'three';
import { makeQuality } from './tt-quality.js';
import { S } from './tt-state.js';
import { tw } from './tt-wreck-i18n.js';
import { buildWorld } from './tt-wreck-world.js';
import { buildWater, waterAt, SEABED_DEPTH } from './tt-wreck-water.js';
import { createRov } from './tt-rov.js';
import { createRovUi } from './tt-rov-ui.js';

let live = null;
const audio = (state, depth) => {   // móc cũ tt-wreck-audio + sự kiện chung của T7 (tt:dive-depth, tt:narrate)
  document.dispatchEvent(new CustomEvent('tt-wreck-audio', { detail: { state, depth: Math.round(depth) } }));
  dispatchEvent(new CustomEvent('tt:dive-depth', { detail: { depth: state === 'exit' ? null : Math.round(depth) } }));
  if (state === 'rov') dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'wreck-site', delay: 600, once: true } }));
};   // móc cho T7: start | depth (mỗi ~100 m) | rov | exit
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wreckActive = () => !!live;
export function exitWreck() { live?.exit(); }

export async function startDive(ctx, o = {}) {
  if (live) return;
  const { root, canvas, scene, closeSheet, navt } = ctx, ext = scene.ext, cam = scene.cam, rd = scene.renderer;
  const reduce = () => document.documentElement.dataset.ttMotion === 'reduce', q = makeQuality(S.battery);
  const saved = { fov: cam.fov, near: cam.near, far: cam.far, exp: rd.toneMappingExposure };
  closeSheet(); navt.style.display = 'none';
  const st = { phase: 'load', t: 0, T: reduce() ? 8 : 27, travel: null, lastA: -999, shot: false, skipT: -1, prof: {} }, L = (live = { exit });
  let world = null, water = null, rov = null, ui = null, mission = null, wscene = null, hemi = null, ending = false, onKey = null, bg = null;
  const fadeTo = (a, ms) => new Promise((ok) => { const f0 = +ui.fxVal || 0, t0 = performance.now(); const f = (n) => { const k = clamp((n - t0) / ms, 0, 1); ui.fxVal = f0 + (a - f0) * k;
    ui.fx(ui.fxVal, 0); k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
  ui = createRovUi(root, {
    axis: (x, y) => rov?.axis(x, y), exit, skip: () => { st.skipT = 0; }, vert: (v) => rov?.vertical(v), boost: (v) => rov?.boost(v), lamps: (v) => rov?.setLamps(v),
    go: (id) => travel(id), photo: (v) => { ui.photoMode(v); if (rov) rov.state.manual = true; }, shot: () => { st.shot = true; }
  });
  ui.fxVal = 0; ui.show(true, tw('dive')); ui.controls(false); ui.hudSet(0);
  await fadeTo(1, reduce() ? 1 : 650);
  try { world = await buildWorld(THREE, q); } catch (e) { console.warn('Xác tàu lỗi', e); L.exit(); return; }
  if (live !== L) return;
  wscene = new THREE.Scene(); wscene.fog = new THREE.FogExp2('#000', 0.01);
  hemi = new THREE.HemisphereLight('#6fa0d0', '#0a0f14', 0.4); wscene.add(world.root, hemi);
  bg = new THREE.Mesh(new THREE.SphereGeometry(5500, 16, 10), new THREE.MeshBasicMaterial({ color: '#000', side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
    bg.renderOrder = -10; bg.frustumCulled = false; wscene.add(bg);
  water = buildWater(THREE, q, reduce()); wscene.add(water.group);
  rov = createRov(THREE, { cam, canvas, world, reduce }); rov.attach(wscene);
  import('./tt-rov-mission.js').then((m) => m.createMission(THREE, { world, wscene, root, toast: (a, b) => ui.toast(a, b) })).then((ms) => { if (live !== L) { ms.dispose(); return; } mission = ms; if (st.phase === 'rov') ms.show(true); });   // nhiệm vụ 8 hiện vật
  ui.setSpots([['bow', tw('sp.bow')], ['tip', tw('sp.tip')], ['field', tw('sp.field')], ['stern', tw('sp.stern')], ['props', tw('sp.props')]]);
  cam.fov = 62; cam.near = 0.2; cam.far = 6500; cam.updateProjectionMatrix(); rd.toneMappingExposure = 1.55;
  const E = world.spots.bow, W = { col: new THREE.Color(), dens: 0, amb: 0, k: 0 }, fwd = new THREE.Vector3(), R = rov.state;
  rov.place(E.pos, E.look); R.manual = false; const endYaw = R.yaw, endPitch = R.pitch, endPos = R.pos.clone(); R.pos.y = SEABED_DEPTH - 4;
  rov.setLamps(true); rov.beamIntensity(0);
  const env = (depth) => {
    waterAt(THREE, depth, W); bg.material.color.copy(W.col); bg.position.copy(cam.position); wscene.fog.color.copy(W.col); wscene.fog.density = depth > 3000 ? 0.0085 : W.dens;
    hemi.intensity = 0.035 + W.amb * 0.9 + (st.ambBoost || 0); ui.hudSet(depth);
  };
  function travel(id) {
    const sp = world.spots[id]; if (!sp || st.travel) return; st.travel = { id, t: 0, did: false }; R.manual = false;
  }
  ext.drive = (dt, red, timeS) => {
    st.t += dt; let depth;
    if (st.phase === 'dive') {
      if (st.skipT >= 0) { st.skipT += dt; ui.fx(clamp(st.skipT / 0.35, 0, 1), 0); if (st.skipT > 0.35) { st.t = st.T; st.skipT = -1; } }
      const p = clamp(st.t / st.T, 0, 1), sw = red ? 0 : 1, u = clamp((p - 0.22) / 0.78, 0, 1), endD = SEABED_DEPTH - endPos.y;
      const d = p < 0.22 ? 300 * Math.pow(p / 0.22, 1.7) : 300 + (endD - 300) * (1 - Math.pow(1 - u, 2.6)), k = 1 - d / endD, pe = sm(0.62, 1, p);
      R.pos.set(endPos.x + Math.sin(timeS * 0.4) * 3 * sw * k, SEABED_DEPTH - d, endPos.z + Math.cos(timeS * 0.33) * 3 * sw * k);
      R.pitch = THREE.MathUtils.lerp(0.5, -0.42, sm(0.04, 0.3, p)) * (1 - pe) + endPitch * pe; R.yaw = endYaw + (1 - pe) * Math.sin(timeS * 0.25) * 0.25 * sw;
      rov.apply(); depth = SEABED_DEPTH - R.pos.y; rov.beamIntensity(sm(120, 800, depth));
      if (p >= 1) { st.phase = 'rov'; R.vel.set(0, 0, 0); R.manual = true; ui.controls(true); mission?.show(true); ui.hint(true); setTimeout(() => ui.hint(false), 8000); ui.fx(0, 0); audio('rov', depth);
        import('./tt-cine-title.js').then((m) => m.showTitle({ kicker: 'RMS TITANIC · 2026', title: tw('wt'), sub: tw('lead'), mood: 'soft', dur: 6500 })); }
    } else {
      if (st.travel) {
        const tr = st.travel; tr.t += dt;
        if (tr.t < 0.4) ui.fx(tr.t / 0.4, 0); else { if (!tr.did) { tr.did = true; const sp = world.spots[tr.id]; rov.place(sp.pos, sp.look); } ui.fx(clamp(1 - (tr.t - 0.4) / 0.5, 0, 1), 0);
          if (tr.t > 0.9) { st.travel = null; R.manual = true; } }
      }
      rov.step(dt, red); depth = SEABED_DEPTH - R.pos.y; mission?.update(dt, R.pos, timeS);
    }
    world.root.visible = cam.position.y < 520; if (Math.abs(depth - st.lastA) > 100) { st.lastA = depth; audio('depth', depth); } env(depth); cam.getWorldDirection(fwd); water.update(cam, fwd,
      timeS, depth, W, rd.getPixelRatio());
  };
  ext.render = (r, c) => {
    r.render(wscene, c);
    if (st.shot) { st.shot = false; capture(canvas, ui, SEABED_DEPTH - R.pos.y); }
  };
  scene.resetView(); st.phase = 'dive'; st.t = 0; ui.fx(1, 0);
  onKey = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); exit(); } };
  addEventListener('keydown', onKey, true);
  if (o.skip) { st.t = st.T; }
  fadeTo(0, reduce() ? 1 : 900);
  audio('start', SEABED_DEPTH - R.pos.y);
  if (location.search.includes('dbg')) window.__ttw = { world, rov, st, ui, wscene, travel, cam };
  function exit() {
    if (ending) return; ending = true; onKey && removeEventListener('keydown', onKey, true);
    audio('exit', 0); dispatchEvent(new Event('tt-cine-clear')); ext.drive = null; ext.render = null; cam.fov = saved.fov; cam.near = saved.near; cam.far = saved.far; cam.rotation.order = 'XYZ';
      cam.updateProjectionMatrix(); rd.toneMappingExposure = saved.exp;
    mission?.dispose(); mission = null; rov?.detach(wscene); ui.fx(0, 0); ui.show(false); navt.style.display = '';
    world?.root.traverse((o) => { o.geometry?.dispose?.(); [].concat(o.material || []).forEach((m) => m.dispose?.()); });
    scene.resetView(); live = null;
  }
}
function capture(canvas, ui, depth) {
  const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; const x = c.getContext('2d'); x.drawImage(canvas, 0, 0);
  const fs = Math.max(12, Math.round(c.width / 46)); x.font = `600 ${fs}px -apple-system, system-ui, sans-serif`; x.fillStyle = 'rgba(255,255,255,.88)'; x.shadowColor = 'rgba(0,0,0,.8)';
    x.shadowBlur = 6;
  x.fillText('RMS Titanic · ROV · ' + Math.round(depth).toLocaleString('vi-VN') + ' m · nightplay.vn', fs, c.height - fs);
  c.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'titanic-rov-' + Math.round(depth) + 'm.png'; document.body.append(a);
    a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); window.__ttShot = b.size; }, 'image/png');
  const th = document.createElement('canvas'); th.width = 240; th.height = Math.round((240 * c.height) / c.width); th.getContext('2d').drawImage(c, 0, 0, th.width, th.height);      // ảnh nhỏ vào Sổ hành trình
  import('./tt-log-store.js').then((m) => m.addPhoto(th.toDataURL('image/jpeg', 0.6), Math.round(depth)));
  ui.flash(); ui.toast(tw('saved'), 1800);
}
