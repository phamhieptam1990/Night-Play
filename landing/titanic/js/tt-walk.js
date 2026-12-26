// Đi bộ góc nhìn thứ nhất: mắt cao 1,65 m, va chạm theo các hình chữ nhật `walk` của khu (phần tính ở tt-walk-core.js), nhìn bằng vuốt/kéo chuột,
// đi bằng cần ảo (tt-walk-ui.js) hoặc W/S đi, A/D quay, Q/E đi ngang (tt-walk-steer.js). Quy ước yaw: hướng nhìn trong mặt phẳng ngang = (cos yaw, sin yaw) theo (x, z) tàu, yaw=0 nhìn về mũi (+x).
import { applyRefcam } from './tt-refcam.js';
import { EYE, RADIUS, SPEED, makeWorld, place, fitsAt, fitsFlat } from './tt-walk-core.js';
import { steer } from './tt-walk-steer.js';
import { S as SET } from './tt-state.js';
export { EYE, RADIUS, SPEED };

export function createWalk({ cam, canvas, scene, reduce, onExit }) {
  const S = { on: false, rects: [], side: 1, x: 0, z: 0, y: 0, floor: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, ax: 0, ay: 0, phase: 0 }, keys = new Set(), ptr = new Map();
  let W = makeWorld();
  function start(spawn, walk) {
    W = makeWorld(walk); S.rects = W.rs; S.yaw = spawn.yaw || 0; S.pitch = spawn.pitch || 0; S.vx = S.vz = 0; S.ax = S.ay = 0; S.wz = S.quiet = S.stall = S.help = S.free = 0; keys.clear(); ptr.clear();
    place(W, S, spawn.x, spawn.z, spawn.y ?? 0); S.on = true; S.dist = 0;
    cam.fov = 72; cam.near = 0.05; cam.far = 7000; cam.updateProjectionMatrix(); cam.rotation.order = 'YXZ';
    scene.ext.drive = drive; scene.resetView();
  }
  function stop() {
    if (!S.on) return; S.on = false; scene.ext.drive = null; keys.clear(); ptr.clear(); S.ax = S.ay = 0;
    cam.fov = 48; cam.near = 2; cam.far = 7000; cam.rotation.order = 'XYZ'; cam.updateProjectionMatrix(); scene.resetView();
  }
  const key = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  function drive(dt, red) {
    const inp = { sx: S.ax, sy: S.ay, drag: ptr.size > 0, turn: key('d', 'arrowright') - key('a', 'arrowleft'), fwd: key('w', 'arrowup') - key('s', 'arrowdown'), side: key('e') - key('q') };
    const moved = steer(W, S, inp, dt, red, SET.walkSpeed, keys.has('shift'));
    const v = dt > 0 ? Math.min(moved / dt, Math.hypot(S.vx, S.vz)) : 0, ph0 = Math.floor(S.phase / Math.PI); S.phase += Math.min(v * 4.2, 11) * dt;           // nhịp bước tối đa 3,5 lần/giây
    if (v > 0.4 && Math.floor(S.phase / Math.PI) !== ph0) window.dispatchEvent(new CustomEvent('tt:step', { detail: { v, run: v > 5.5 } }));
    const bob = red ? 0 : Math.sin(S.phase) * 0.022 * Math.min(v / SPEED, SPEED / Math.max(v, 0.1));   // đi nhanh: đầu bớt nhấp nhô
    cam.position.set(S.x, S.y + EYE + bob, S.z); cam.rotation.set(S.pitch, -S.yaw - Math.PI / 2, 0); applyRefcam(cam);
  }
  const look = (dx, dy) => { S.quiet = 0.8; S.wz = 0; S.yaw += dx * 0.0046; S.pitch = Math.max(-1.2, Math.min(1.2, S.pitch - dy * 0.0046)); };
  const stopEv = (e) => { if (S.on) e.stopImmediatePropagation(); };
  canvas.addEventListener('pointerdown', (e) => { if (!S.on) return; stopEv(e); canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); }, true);
  canvas.addEventListener('pointermove', (e) => { const p = ptr.get(e.pointerId); if (!S.on || !p) return; stopEv(e); look(e.clientX - p[0], e.clientY - p[1]); p[0] = e.clientX; p[1] = e.clientY; }, true);
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, (e) => { if (!S.on) return; stopEv(e); ptr.delete(e.pointerId); }, true));
  canvas.addEventListener('wheel', (e) => { if (S.on) { stopEv(e); e.preventDefault(); } }, { capture: true, passive: false });
  addEventListener('keydown', (e) => {
    if (!S.on || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') { e.stopImmediatePropagation(); onExit(); return; }
    if (['w', 'a', 's', 'd', 'q', 'e', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', '1', '2', '3', 'c'].includes(k)) { e.stopImmediatePropagation(); e.preventDefault(); keys.add(k); }
  }, true);
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
  return { start, stop, on: () => S.on, axis(x, y) { S.ax = x; S.ay = y; }, pos: () => ({ x: S.x, y: S.y, z: S.z, yaw: S.yaw }), state: S,
    fits: (x, z, y) => (y === undefined ? fitsFlat(W, x, z) : !Number.isNaN(fitsAt(W, x, z, y))), look };
}
