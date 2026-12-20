// Thuyền buồm nâu đỏ (dạng thuyền mành có buồm nan) + điều khiển thuyền của người chơi: cần ảo = hướng đi so với hướng nhìn, thuyền quay mượt, trôi có quán tính,
// dập dềnh theo sóng, né các đảo (đẩy ra khỏi vòng chân đảo), giới hạn vùng. Mọi hình dựng bằng thủ tục, dùng chung vật liệu "lit" của đá.
import * as THREE from 'three';
import { waveH } from './vt-halong-water.js';

const lin = (a) => a.map((v) => Math.pow(v, 2.2)), WOOD = lin([0.27, 0.18, 0.12]), WOOD2 = lin([0.42, 0.32, 0.23]), SAIL = [lin([0.36, 0.21, 0.13]), lin([0.3, 0.17, 0.1])], BATT = lin([0.18, 0.1, 0.06]);
function push(arr, c, k = 1) { arr.push(c[0] * k, c[1] * k, c[2] * k); }
export function makeJunk(scale = 1, sails = 3) { // trục dọc: -z = mũi; (0,0,0) giữa thân sát mặt nước
  const P = [], C = [], I = [], L = 12, ns = 9, secs = [];
  const prof = (u) => { const w = 2.2 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.94)), 0.6) * (u > 0.88 ? 0.85 : 1), hb = 1.1 + 1.1 * Math.pow(Math.abs(u - 0.5) * 2, 2.2); return { w, hb, deck: 0.9 + 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 2.2) }; };
  for (let s = 0; s <= ns; s++) { const u = s / ns, p = prof(u), z = -L / 2 + u * L, ring = [[-p.w, p.deck], [-p.w * 0.9, 0.15], [-p.w * 0.45, -0.45], [p.w * 0.45, -0.45], [p.w * 0.9, 0.15], [p.w, p.deck]]; secs.push({ z, ring }); }
  secs.forEach((sc, si) => sc.ring.forEach(([x, y], q) => { P.push(x, y, sc.z); push(C, q < 2 || q > 3 ? WOOD2 : WOOD, q > 3 || q < 1 ? (si % 2 ? 0.8 : 1.05) : 1); }));
  for (let s = 0; s < ns; s++) for (let q = 0; q < 5; q++) { const a = s * 6 + q, b = a + 1, c = a + 6, d = c + 1; I.push(a, b, c, b, d, c); }
  const box = (cx, cy, cz, sx, sy, sz, col) => { const b0 = P.length / 3; for (const [dx, dy, dz] of [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]) { P.push(cx + dx * sx / 2, cy + dy * sy / 2, cz + dz * sz / 2); push(C, col); }
    for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]]) I.push(b0 + f[0], b0 + f[1], b0 + f[2], b0 + f[0], b0 + f[2], b0 + f[3]); };
  for (let s2 = 0; s2 < ns; s2++) { const a = s2 * 6, b = (s2 + 1) * 6; I.push(a, a + 5, b, a + 5, b + 5, b); } // mặt sàn: nối hai mép thân
  box(0, 1.25, 1.6, 2.6, 1.3, 1.6, WOOD2); box(0, 1.95, 1.6, 2.9, 0.12, 1.9, WOOD); // nhà lái + mái
  const mast = (z, h) => { box(0, h / 2 + 1, z, 0.16, h, 0.16, WOOD); const sh = h * 0.86, sw = 3.1, ny = 7, nx = 5, b0 = P.length / 3, col = SAIL[(z * 7 | 0) & 1]; // buồm nan: lưới cong, nan ngang tối màu
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, bow = Math.sin(u * Math.PI) * 0.55 * (0.4 + v), y = 1.6 + v * sh; P.push(-sw * 0.1 + (u - 0.5) * sw * (0.8 + 0.5 * v) + 0.12 * v, y, z + 0.1 + bow); push(C, j % 2 ? BATT : col, 0.9 + 0.2 * Math.sin(i + j)); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b0 + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I.push(a, c, b, b, c, d); } };
  const zs = sails === 3 ? [0.4, 3, 5.2] : sails === 2 ? [-0.5, 3] : [0.8], hs = sails === 3 ? [9.4, 10.4, 7.2] : sails === 2 ? [8, 7] : [8.5]; zs.forEach((z, i) => mast(z, hs[i]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); g.scale(scale, scale, scale); return g;
}
export function createBoats(mat, tier, rand) { // đoàn thuyền thả neo / đi chậm quanh vịnh (không điều khiển)
  const geos = [makeJunk(1, 3), makeJunk(0.8, 2), makeJunk(0.65, 1)], list = [], spots = [[-120, -260, 0.3, 0], [210, -420, 2.4, 1], [-310, -520, 1.2, 0], [330, -120, 4.1, 2], [-60, -820, 0.8, 1], [90, -640, 5.4, 0], [-420, -250, 3.3, 2], [520, -700, 2, 1]];
  const n = tier === 0 ? 3 : spots.length, group = new THREE.Group();
  for (let i = 0; i < n; i++) { const [x, z, a, k] = spots[i], m = new THREE.Mesh(geos[k], mat); m.position.set(x, 0, z); m.rotation.y = a; group.add(m); list.push({ m, x, z, a, v: i % 3 === 0 ? 0 : 0.5 + (i % 4) * 0.2, ph: i * 1.7 }); }
  return { group, update(dt, t) { for (const b of list) { if (b.v) { b.x += Math.sin(b.a) * -b.v * dt * 0.8; b.z += -Math.cos(b.a) * b.v * dt * 0.8; if (Math.hypot(b.x, b.z) > 1500) b.a += Math.PI; b.m.position.x = b.x; b.m.position.z = b.z; }
      b.m.position.y = waveH(b.x, b.z, t + b.ph) * 2.2; b.m.rotation.z = Math.sin(t * 0.8 + b.ph) * 0.025; b.m.rotation.x = Math.sin(t * 0.6 + b.ph * 1.3) * 0.02; } },
    dispose() { geos.forEach((g) => g.dispose()); } };
}
// thuyền người chơi: trạng thái giống bộ đi bộ (x, z, yaw, pitch...) để vt-walk.js dùng chung; yaw = hướng NHÌN, hdg = hướng thân thuyền
export function createBoatCtl(world, mesh, opt) {
  const s = { x: 0, z: 0, y: 0, vx: 0, vz: 0, yaw: 0, pitch: -0.04, hdg: 0, air: false, edge: 0, dist: 0, step: false, landed: 0, bob: 0, sway: 0, t: 0 };
  const speed = opt.speed, lim = opt.limit, isl = opt.islands;
  function step(dt, input, motion) {
    s.t += dt; const lk = input.takeLook(), k = 0.0052; s.yaw -= lk.x * k; s.pitch = Math.max(-0.9, Math.min(0.9, s.pitch - lk.y * k)); input.takeJump();
    const a = input.axis(), fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw), rx = Math.cos(s.yaw), rz = -Math.sin(s.yaw), tx = (a.y * fx + a.x * rx) * speed, tz = (a.y * fz + a.x * rz) * speed;
    s.vx += (tx - s.vx) * Math.min(1, 0.9 * dt); s.vz += (tz - s.vz) * Math.min(1, 0.9 * dt); s.x += s.vx * dt; s.z += s.vz * dt; const sp = Math.hypot(s.vx, s.vz); s.dist += sp * dt;
    for (const c of isl) { const dx = s.x - c.x, dz = s.z - c.z, d = Math.hypot(dx, dz), m = c.r + 7; if (d < m) { const k2 = (m - d) / m; s.x += dx / (d || 1) * (m - d); s.z += dz / (d || 1) * (m - d); const vn = (s.vx * dx + s.vz * dz) / (d || 1); if (vn < 0) { s.vx -= dx / (d || 1) * vn * 1.1; s.vz -= dz / (d || 1) * vn * 1.1; } void k2; } }
    const r = Math.hypot(s.x, s.z); s.edge = Math.min(1, Math.max(0, r - lim) / 60); if (r > lim) { const e = (r - lim) * Math.min(1, dt * 3) + 0.01; s.x -= s.x / r * e; s.z -= s.z / r * e; s.vx *= 0.97; s.vz *= 0.97; }
    if (sp > 0.4) { let d = Math.atan2(-s.vx, -s.vz) - s.hdg; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; s.hdg += d * Math.min(1, dt * 0.9); }
    const w = waveH(s.x, s.z, s.t) * 2.2; s.y = w; s.bob = motion ? w : 0; s.sway = motion ? Math.sin(s.t * 0.9) * 0.012 + (s.vx * Math.cos(s.hdg) - s.vz * Math.sin(s.hdg)) * 0.0 : 0;
    mesh.position.set(s.x, w, s.z); mesh.rotation.set(motion ? Math.sin(s.t * 0.7) * 0.012 : 0, s.hdg, motion ? Math.sin(s.t * 0.9 + 1) * 0.02 : 0, 'YXZ'); return s;
  }
  // mắt đứng ở đuôi thuyền, trên sàn: lệch ra sau thân theo hướng thuyền
  const eye = opt.eye;
  function apply(cam) { const c = Math.cos(s.hdg), sn = Math.sin(s.hdg), ex = eye[0] * c + eye[2] * sn, ez = -eye[0] * sn + eye[2] * c; cam.position.set(s.x + ex, s.y * 0.9 + eye[1] + s.bob * 0.4, s.z + ez); cam.rotation.set(s.pitch, s.yaw, s.sway, 'YXZ'); }
  return { s, step, apply };
}
