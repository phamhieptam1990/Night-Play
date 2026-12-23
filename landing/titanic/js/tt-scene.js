// Cảnh 3D: trời, biển, tàu Titanic dựng thủ tục, khói, camera quanh tàu + 3 góc đặt sẵn. Trần FPS theo Tiết kiệm pin; đứng yên thì quay nhẹ. ?scene=iceberg xem tảng băng.
import * as THREE from 'three';
import { panel, sceneAspect } from './tt-panel.js';
import { buildSky } from './tt-sky.js';
import { makeTodState } from './tt-tod.js';
import { buildShip } from './tt-ship.js';
import { buildSea } from './tt-sea.js';
import { buildSmoke } from './tt-smoke.js';
import { buildIceberg } from './tt-iceberg.js';
import { makeQuality, makeAdapt } from './tt-quality.js';
import { makeCam, fitDist } from './tt-cam.js';
import { bindOrbit } from './tt-orbit.js';
import { loadShipModel, wantNear } from './tt-model.js';
import { attachCine } from './tt-cine.js';

export function createScene(canvas, host, opts) {
  const q = makeQuality(opts.battery()), only = opts.scene === 'iceberg';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !q.mobile && q.tier === 'off', powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 2, 7000);
  const sky = buildSky(scene, q), ship = buildShip(q), sea = buildSea(scene, q, ship.lamps, sky.u.mw.value), smoke = buildSmoke(q);
  const lights = { sun: new THREE.DirectionalLight('#ffffff', 1), hemi: new THREE.HemisphereLight('#ffffff', '#222233', 1) };
  scene.add(lights.sun, lights.hemi, ship.ship, smoke.object);
  if (only) { sea.u.uShip.value = 0; ship.ship.visible = false; smoke.object.visible = false; const b = buildIceberg(q.mobile ? 10 : 16); scene.add(b); }
  if (!only && opts.model !== '0') loadShipModel(q, ship.lit, wantNear(q, opts.qs), opts.progress).then((m) => { ship.useModel(m.group); cine.attach(m.group); smoke.setSources(m.funnelTops); opts.loaded && opts.loaded(true); })
    .catch((e) => { console.warn('Mô hình 3D lỗi, dùng tàu dựng sẵn', e); opts.loaded && opts.loaded(false); });
  else opts.loaded && opts.loaded(false);
  const tod = makeTodState(scene, sky, lights, sea, ship, smoke); tod.set(opts.tod(), true);
  const ext = { drive: null, tick: null, after: null, hold: false, render: null };           // móc cho đi bộ/dịch chuyển (tt-nav.js): drive thay camera, tick chạy mỗi khung, after sau khi áp Ngày/Đêm
  const cine = attachCine({ renderer, scene, cam, lights, tod, q, ext, sky });
  const st = { yaw: 1.2, pitch: 0.13, dist: 560, vy: 0, vp: 0, zoomed: false }, target = new THREE.Vector3(0, 14, 0);
  let w = 1, h = 1, last = 0, running = true, idle = 0, shift = 0, shiftTo = 0, timeS = 0, sx = 0, sxTo = 0, lastPx = 0;
  const fit = (yaw, pitch, t) => fitDist(cam.fov, sceneAspect(cam.aspect, w), yaw, pitch, t);   // vùng cảnh = phần không bị bảng bên phải che
  const camc = makeCam(st, target, fit, () => cam.aspect);
  const applyInset = (now) => {                                                    // ảnh nằm giữa vùng còn thấy (dưới mép trên 54px, trên tab bar/sheet)
    if (ext.drive) { cam.clearViewOffset(); cam.updateProjectionMatrix(); return; }
    shiftTo = (Math.max(0, opts.inset ? opts.inset() : 0) - 54) / 2; sxTo = panel.px / 2; if (now) { shift = shiftTo; sx = sxTo; }
    if (panel.px !== lastPx) { lastPx = panel.px; if (!st.zoomed && !only) st.dist = fit(st.yaw, st.pitch, target); }
    cam.setViewOffset(w, h, sx, shift, w, h); cam.updateProjectionMatrix();
  };
  const resize = () => {
    const r = host.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height);
    renderer.setPixelRatio(q.dpr(opts.battery())); renderer.setSize(w, h, false); cam.aspect = w / h;
    cine.resize(w, h, renderer.getPixelRatio()); if (!q.forced) cine.setTier(opts.battery() ? 'low' : q.base);
    smoke.setScale(h * renderer.getPixelRatio(), cam.fov); if (only) { st.dist = 330; st.zoomed = true; } else if (!st.zoomed) st.dist = fit(st.yaw, st.pitch, target);
    applyInset(true);
  };
  new ResizeObserver(resize).observe(host); resize();
  const adapt = makeAdapt(q, cine, () => resize());
  const orbit = bindOrbit(canvas, st, camc, () => { idle = 0; });
  if (only) { target.set(0, 22, 0); st.yaw = 0.7; st.pitch = 0.18; st.dist = 330; st.zoomed = true; } else camc.go(opts.cam || 'side', true);
  const frame = (now) => {
    if (!running) return;
    requestAnimationFrame(frame);
    const gap = opts.battery() ? 1000 / 30 : 0; if (now - last < gap - 1) return;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; idle += dt;
    const reduce = opts.reduce(); timeS += reduce ? dt * 0.15 : dt;
    if (!orbit.dragging() && !camc.busy() && !ext.drive && !ext.hold) { st.yaw += st.vy; st.pitch += st.vp; st.vy *= 0.92; st.vp *= 0.92; if (!reduce && idle > 3) st.yaw += dt * 0.04; orbit.clampD(); }
    camc.step(dt, reduce); ext.tick && ext.tick(dt, reduce);
    if (!ext.drive && (Math.abs(shiftTo - shift) > 0.3 || Math.abs(sxTo - sx) > 0.3)) { const k = reduce ? 1 : Math.min(1, dt * 9); shift += (shiftTo - shift) * k; sx += (sxTo - sx) * k; cam.setViewOffset(w, h, sx, shift, w, h); cam.updateProjectionMatrix(); }
    const flick = reduce ? 1 : 1 + 0.035 * Math.sin(timeS * 7.3) * Math.sin(timeS * 2.9 + 1) + 0.02 * Math.sin(timeS * 17);
    tod.step(dt, reduce, flick); ext.after && ext.after();
    sea.u.uTime.value = timeS; sea.u.uFlow.value = ext.flow != null ? ext.flow : reduce ? 0 : timeS * 11.3; sky.u.time.value = timeS; smoke.u.uTime.value = timeS;
    if (!ext.shipPose) { ship.ship.rotation.z = reduce ? 0 : Math.sin(now / 2400) * 0.0035; ship.ship.position.y = reduce ? 0 : Math.sin(now / 1900) * 0.2; }   // shipPose: tt-night-sink.js tự đặt dáng tàu
    if (ext.drive) { ext.drive(dt, reduce, timeS); if (ext.render) ext.render(renderer, cam); else cine.draw('int', reduce, timeS); cine.tick(dt, timeS); adapt(dt); return; }  // ext.render: chế độ Xác tàu tự vẽ Scene riêng
    if (!only && cine.lens(ext.hold ? 48 : 42) && !st.zoomed) { st.dist = fit(st.yaw, st.pitch, target); smoke.setScale(h * renderer.getPixelRatio(), cam.fov); }
    const cp = Math.cos(st.pitch);
    cam.position.set(target.x + Math.cos(st.yaw) * cp * st.dist, Math.max(3, target.y + Math.sin(st.pitch) * st.dist), target.z + Math.sin(st.yaw) * cp * st.dist);
    cam.lookAt(target); cine.handheld(timeS, reduce || ext.hold || orbit.dragging() || camc.busy() ? 0 : Math.min(1, idle * 0.7));
    cine.draw('ext', reduce, timeS); cine.tick(dt, timeS); adapt(dt);
  };
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) last = 0; });
  return { ext, cine, lights, ship, smoke, sea, tod, q, resetView: () => applyInset(true), setInset: () => applyInset(false), setTod: (n) => tod.set(n, opts.reduce()), resize, camera: camc, renderer, scene, st, target, cam, dispose() { running = false; renderer.dispose(); } };
}
