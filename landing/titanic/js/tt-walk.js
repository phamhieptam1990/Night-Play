// Đi bộ góc nhìn thứ nhất: mắt cao 1,65 m, va chạm theo các hình chữ nhật `walk` của khu (trượt dọc tường), nhìn bằng vuốt/kéo chuột,
// đi bằng cần ảo (tt-walk-ui.js) hoặc WASD/mũi tên. Quy ước yaw: hướng nhìn trong mặt phẳng ngang = (cos yaw, sin yaw) theo (x, z) tàu, yaw=0 nhìn về mũi (+x).
import { applyRefcam } from './tt-refcam.js';
export const EYE = 1.65, RADIUS = 0.28, SPEED = 2.0;
const GAP = 0.06;                                                                  // nở mỗi hình chữ nhật 6 cm để khe hở nhỏ giữa các khối kề nhau không chặn người đi
const norm = (r) => ({ x0: Math.min(r.x0, r.x1) - GAP, x1: Math.max(r.x0, r.x1) + GAP, z0: Math.min(r.z0, r.z1) - GAP, z1: Math.max(r.z0, r.z1) + GAP, y: r.y || 0 });
const hit = (rs, x, z) => rs.filter((r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1);
// thân người (đường tròn bán kính RADIUS) lấy 4 mẫu: hợp nhiều hình chữ nhật kề nhau vẫn đi qua mối nối mượt
const fits = (rs, x, z) => !rs.length || [[x, z], [x + RADIUS, z], [x - RADIUS, z], [x, z + RADIUS], [x, z - RADIUS]].every(([a, b]) => hit(rs, a, b).length);

export function createWalk({ cam, canvas, scene, reduce, onExit }) {
  const S = { on: false, rects: [], x: 0, z: 0, y: 0, floor: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, ax: 0, ay: 0, phase: 0 }, keys = new Set(), ptr = new Map();
  const floorAt = (x, z) => { const hs = hit(S.rects, x, z); if (!hs.length) return null; return hs.reduce((b, r) => (Math.abs(r.y - S.floor) < Math.abs(b.y - S.floor) ? r : b)).y; };
  function snap() {                                                                // điểm xuất phát bị vật chặn/ngoài vùng: tìm điểm đi được gần nhất (vòng tròn mở rộng)
    if (!S.rects.length || fits(S.rects, S.x, S.z)) return;
    const x = S.x, z = S.z;
    for (let r = 0.15; r <= 8; r += 0.15) for (let a = 0; a < 24; a++) { const px = x + Math.cos((a / 24) * 6.2832) * r, pz = z + Math.sin((a / 24) * 6.2832) * r; if (fits(S.rects, px, pz)) { S.x = px; S.z = pz; return; } }
  }
  function start(spawn, walk) {
    S.rects = (walk || []).map(norm); S.x = spawn.x; S.z = spawn.z; S.yaw = spawn.yaw || 0; S.pitch = spawn.pitch || 0; S.vx = S.vz = 0; S.ax = S.ay = 0; keys.clear(); ptr.clear();
    snap(); S.floor = floorAt(S.x, S.z) ?? (spawn.y || 0) - EYE; S.y = S.floor; S.on = true; S.dist = 0;
    cam.fov = 72; cam.near = 0.05; cam.far = 7000; cam.updateProjectionMatrix(); cam.rotation.order = 'YXZ';
    scene.ext.drive = drive; scene.resetView();
  }
  function stop() {
    if (!S.on) return; S.on = false; scene.ext.drive = null; keys.clear(); ptr.clear(); S.ax = S.ay = 0;
    cam.fov = 48; cam.near = 2; cam.far = 7000; cam.rotation.order = 'XYZ'; cam.updateProjectionMatrix(); scene.resetView();
  }
  function drive(dt, red) {
    let kx = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0), ky = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    if (keys.has('arrowleft')) S.yaw -= dt * 1.6; if (keys.has('arrowright')) S.yaw += dt * 1.6;
    let ax = S.ax + kx, ay = S.ay + ky; const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; }
    const sp = SPEED * (keys.has('shift') ? 1.7 : 1), c = Math.cos(S.yaw), s = Math.sin(S.yaw);
    const tx = (c * ay - s * ax) * sp, tz = (s * ay + c * ax) * sp, k = 1 - Math.exp(-dt * 10);   // vận tốc mượt, không giật khi thả cần
    S.vx += (tx - S.vx) * k; S.vz += (tz - S.vz) * k;
    const nx = S.x + S.vx * dt, nz = S.z + S.vz * dt;
    if (fits(S.rects, nx, nz)) { S.x = nx; S.z = nz; }
    else if (fits(S.rects, nx, S.z)) { S.x = nx; S.vz = 0; }                       // trượt dọc tường
    else if (fits(S.rects, S.x, nz)) { S.z = nz; S.vx = 0; }
    else { S.vx = S.vz = 0; }
    const f = floorAt(S.x, S.z); if (f != null) S.floor = f;
    S.y += (S.floor - S.y) * Math.min(1, dt * (red ? 40 : 9));
    const v = Math.hypot(S.vx, S.vz), ph0 = Math.floor(S.phase / Math.PI); S.phase += v * dt * 4.2;
    if (v > 0.4 && Math.floor(S.phase / Math.PI) !== ph0) window.dispatchEvent(new CustomEvent('tt:step', { detail: { v, run: v > SPEED * 1.2 } }));
    const bob = red ? 0 : Math.sin(S.phase) * 0.022 * Math.min(1, v / SPEED);
    cam.position.set(S.x, S.y + EYE + bob, S.z); cam.rotation.set(S.pitch, -S.yaw - Math.PI / 2, 0); applyRefcam(cam);
  }
  const look = (dx, dy) => { S.yaw += dx * 0.0046; S.pitch = Math.max(-1.2, Math.min(1.2, S.pitch - dy * 0.0046)); };
  const stopEv = (e) => { if (S.on) e.stopImmediatePropagation(); };
  canvas.addEventListener('pointerdown', (e) => { if (!S.on) return; stopEv(e); canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); }, true);
  canvas.addEventListener('pointermove', (e) => { const p = ptr.get(e.pointerId); if (!S.on || !p) return; stopEv(e); look(e.clientX - p[0], e.clientY - p[1]); p[0] = e.clientX; p[1] = e.clientY; }, true);
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, (e) => { if (!S.on) return; stopEv(e); ptr.delete(e.pointerId); }, true));
  canvas.addEventListener('wheel', (e) => { if (S.on) { stopEv(e); e.preventDefault(); } }, { capture: true, passive: false });
  addEventListener('keydown', (e) => {
    if (!S.on || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') { e.stopImmediatePropagation(); onExit(); return; }
    if (['w', 'a', 's', 'd', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', '1', '2', '3', 'c'].includes(k)) { e.stopImmediatePropagation(); e.preventDefault(); keys.add(k); }
  }, true);
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
  return { start, stop, on: () => S.on, axis(x, y) { S.ax = x; S.ay = y; }, pos: () => ({ x: S.x, y: S.y, z: S.z, yaw: S.yaw }), state: S, fits: (x, z) => fits(S.rects, x, z), look };
}
