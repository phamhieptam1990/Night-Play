// Chế độ So sánh 1912/2026: hai Scene (1912 sáng, 2026 tối + đèn ROV) cùng một camera, vẽ chia đôi bằng scissor theo thanh trượt; mặc định bắt đầu ở chế độ lặn (nút trong tab Xác tàu).
import * as THREE from 'three';
import { panel } from './tt-panel.js';
import { makeQuality } from './tt-quality.js';
import { S } from './tt-state.js';
import { tw } from './tt-wreck-i18n.js';
import { createCmpUi } from './tt-wreck-cmp-ui.js';
import { buildStair } from './tt-wreck-cmp-stair.js';
import { buildBow, buildProps2, buildBridge } from './tt-wreck-cmp-scenes.js';
import { buildBoat, buildFunnel } from './tt-wreck-cmp-deck.js';

const PLACES = ['stair', 'bridge', 'bow', 'boat', 'funnel', 'props'], BUILD = { stair: async (q) => buildStair(THREE, q), bow: (q) => buildBow(THREE, q), props: (q) => buildProps2(THREE, q),
  bridge: (q) => buildBridge(THREE, q), boat: (q) => buildBoat(THREE, q), funnel: (q) => buildFunnel(THREE, q) };
let live = null;
export const cmpActive = () => !!live;
export const exitCompare = () => live?.exit();
const dispose = (g) => g.traverse((o) => { o.geometry?.dispose?.(); [].concat(o.material || []).forEach((m) => m.dispose?.()); });

export async function startCompare(ctx, o = {}) {
  if (live) return;
  const { root, scene, closeSheet, navt } = ctx, ext = scene.ext, cam = scene.cam, rd = scene.renderer, q = makeQuality(S.battery);
  const reduce = () => document.documentElement.dataset.ttMotion === 'reduce', saved = { fov: cam.fov, near: cam.near, far: cam.far, exp: rd.toneMappingExposure };
  closeSheet(); navt.style.display = 'none'; root.classList.add('tt-wreckmode', 'tt-cmpmode');
  const L = (live = { exit }), sA = new THREE.Scene(), sB = new THREE.Scene(), cache = {}, data = await fetch('data/wreck.json').then((r) => r.json()).catch(() => ({ compare: [] }));
  const hemA = new THREE.HemisphereLight('#cfe6ff', '#8a7a5a', 1.15), sun = new THREE.DirectionalLight('#fff1d6', 2.5); sun.position.set(-60, 120, 80); sA.add(hemA, sun);
  const hemB = new THREE.HemisphereLight('#456088', '#06080a', 0.12); sB.add(hemB);
  const spots = [-0.62, 0.62].map((x) => { const s = new THREE.SpotLight('#eaf4ff', 300, 260, 0.5, 0.6, 1.0); sB.add(s, s.target); return { s, x }; });
  const fill = new THREE.PointLight('#bcd8ff', 40, 60, 1.2); sB.add(fill);
  sB.fog = new THREE.FogExp2('#02060a', 0.0045); sB.background = new THREE.Color('#02060a');
  let cur = null, curId = null, split = 0.5, t = 0, busy = false, lastOff = 1e9;
  const ui = createCmpUi(root, { exit, split: (v) => { split = v; }, pick: (id) => show(id) }, PLACES);
  const fade = document.createElement('div'); fade.className = 'tt-cmpfade'; root.append(fade);
  cam.fov = 58; cam.near = 0.1; cam.far = 4000; cam.updateProjectionMatrix(); rd.toneMappingExposure = 1;
  async function show(id) {
    if (busy || id === curId) return; busy = true; fade.style.opacity = '1';
    try {
      const b = cache[id] || (cache[id] = await BUILD[id](q)); if (live !== L) return;
      if (cur) { sA.remove(cur.a); sB.remove(cur.b); }
      cur = b; curId = id; cam.fov = b.cam.fov || 58; cam.updateProjectionMatrix(); hemB.intensity = b.ambB || 0.12; sA.add(b.a); sB.add(b.b); sA.background = new THREE.Color(b.bgA || '#a9cbe6');
        sA.fog = null;
      ui.place(id, data.compare.find((c) => c.id === id)); st.fixed = false; if (location.search.includes('dbg')) window.__ttc = { cam, cur, ui, id };
    } catch (e) { console.warn('So sánh lỗi', id, e); }
    setTimeout(() => { fade.style.opacity = '0'; busy = false; }, reduce() ? 0 : 160);
  }
  const tgt = new THREE.Vector3(), st = { fixed: false };
  ext.drive = (dt, red, timeS) => {
    t += dt; if (!cur) return;
    const c = cur.cam, sw = red ? 0 : c.sway * Math.sin(timeS * 0.35), p = new THREE.Vector3(...c.pos), lk = new THREE.Vector3(...c.look), d = p.clone().sub(lk);
    d.applyAxisAngle(THREE.Object3D.DEFAULT_UP, sw); cam.position.copy(lk).add(d); cam.up.set(0, 1, 0); cam.lookAt(lk); tgt.copy(lk);
    const k = Math.max(25, 3.0 * d.length());
      spots.forEach(({ s, x }) => { s.intensity = k; s.distance = Math.max(60, d.length() * 4); s.position.copy(cam.position).add(new THREE.Vector3(x, -0.4, 0).applyQuaternion(cam.quaternion));
        s.target.position.copy(tgt); });
      fill.position.copy(cam.position); fill.intensity = k * 0.12; fill.distance = Math.max(20, d.length() * 1.2);
    const off = Math.round((ui.insetPx() - 54) / 2); const px = Math.round(panel.px / 2) + off * 1000; if (px !== lastOff) { lastOff = px; const W = rd.domElement.clientWidth, H = rd.domElement.clientHeight; cam.setViewOffset(W, H, panel.px / 2, off, W, H); }
  };
  ext.render = (r, c) => {
    const W = r.domElement.clientWidth, H = r.domElement.clientHeight, x = Math.round(split * W);
    r.setScissorTest(true); r.setViewport(0, 0, W, H);
    r.setScissor(0, 0, x, H); r.toneMappingExposure = 1.0; r.render(sA, c);
    r.setScissor(x, 0, W - x, H); r.toneMappingExposure = 1.6; r.render(sB, c);
    r.setScissorTest(false);
  };
  scene.resetView(); ui.texts();
  const onKey = (e) => { if (e.key === 'Escape' && !e.defaultPrevented) { e.stopImmediatePropagation(); exit(); } }; addEventListener('keydown', onKey, true);
  const onLang = setInterval(() => {}, 1e9); clearInterval(onLang);
  await show(PLACES.includes(o.place) ? o.place : 'stair');
  function exit() {
    if (live !== L) return; live = null; removeEventListener('keydown', onKey, true);
    ext.drive = null; ext.render = null; cam.fov = saved.fov; cam.near = saved.near; cam.far = saved.far; cam.updateProjectionMatrix(); rd.toneMappingExposure = saved.exp;
      rd.setScissorTest(false); cam.clearViewOffset();
    Object.values(cache).forEach((b) => { dispose(b.a); dispose(b.b); }); ui.dispose(); fade.remove(); root.classList.remove('tt-wreckmode', 'tt-cmpmode'); navt.style.display = ''; scene.resetView();
  }
}
