// Quỹ đạo bay theo kiểu `flight` của loài, trong toạ độ cảnh: vỗ cánh (cắt ngang), lượn vòng luồng nhiệt, bổ nhào (cắt lớn), lơ lửng (chim ruồi), lướt (cá chuồn, sóc bay).
// path.pos = vị trí (y là độ lệch quanh độ cao nhà của loài), path.dir = hướng mũi, path.roll = nghiêng cánh, path.visible = đang hiện.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
// o: { z, halfW(z) → nửa bề rộng nhìn thấy, speed (đơn vị/giây), y (độ lệch độ cao nhà), seed }
export function makePath(flight, o) {
  const p = { pos: new THREE.Vector3(0, o.y || 0, o.z), dir: new THREE.Vector3(1, 0, 0), roll: 0, visible: true, kind: flight }, v = new THREE.Vector3(1, 0, 0);
  const W = () => o.halfW(p.pos.z) + 2.5, ph = rnd(0, TAU), s0 = o.speed;
  let sx = Math.random() < 0.5 ? 1 : -1, yb = o.y || 0, vz = rnd(-0.3, 0.3), age = rnd(0, 20), yaw = 0, ph2 = 0, st = {};
  const respawn = (first) => { sx = first ? sx : -sx; p.pos.x = first ? rnd(-W(), W()) * 0.8 : -sx * W(); yb = (o.y || 0) + rnd(-1.5, 1.5); vz = rnd(-0.3, 0.3); };
  respawn(true);
  const fns = {
    'vo-canh'(dt) { p.pos.x += sx * s0 * dt; p.pos.z += vz * dt; p.pos.y = yb + 0.28 * Math.sin(age * 1.9 + ph); v.set(sx * s0, 0.28 * 1.9 * Math.cos(age * 1.9 + ph), vz);
      if (Math.abs(p.pos.x) > W() && p.pos.x * sx > 0) respawn(false); },
    luon(dt) {
      if (!st.R) { st.R = rnd(2.4, 4.4); st.cx = rnd(-W() * 0.4, W() * 0.4); st.cz = p.pos.z; st.a = rnd(0, TAU); st.s = Math.random() < 0.5 ? 1 : -1; st.w = (s0 * 0.7) / st.R; }
      st.a += st.s * st.w * dt; st.cx += 0.25 * dt * sx; if (Math.abs(st.cx) > W() * 0.5) sx = -sx;
      p.pos.set(st.cx + st.R * Math.cos(st.a), yb + 1.3 * Math.sin(age * 0.18 + ph) + 0.4 * Math.sin(st.a * 0.5), st.cz + st.R * 0.75 * Math.sin(st.a));
      v.set(-st.s * st.R * Math.sin(st.a) * st.w, 0.12, st.s * st.R * 0.75 * Math.cos(st.a) * st.w); },
    'bo-nhao'(dt) {
      st.ph = st.ph || 'patrol'; st.t = (st.t || 0) + dt;
      if (st.ph === 'patrol') { p.pos.x += sx * s0 * dt; p.pos.y = yb + 1.6 + 0.2 * Math.sin(age * 1.5); v.set(sx * s0, 0, vz * 0.4);
        if (st.t > 3.5 && Math.abs(p.pos.x) < W() * 0.35 && Math.random() < dt * 1.2) { st.ph = 'dive'; st.t = 0; st.vz = rnd(0.5, 1.4); }
        if (Math.abs(p.pos.x) > W() && p.pos.x * sx > 0) respawn(false); }
      else if (st.ph === 'dive') { const k = 1 + st.t * 2; v.set(sx * s0 * 1.3, -s0 * 3.2 * k * 0.55, st.vz * s0); p.pos.addScaledVector(v, dt); if (st.t > 0.9) { st.ph = 'pull'; st.t = 0; } }
      else { const k = Math.min(1, st.t / 1.3); v.set(sx * s0 * 1.6, -s0 * 2.2 * (1 - k) + s0 * 1.7 * k * k, -st.vz * s0 * 0.45); p.pos.addScaledVector(v, dt);
        if (st.t > 1.5 || p.pos.y > yb + 1.5) { st.ph = 'patrol'; st.t = 0; p.pos.y = Math.min(p.pos.y, yb + 1.6); } }
      if (Math.abs(p.pos.x) > W() + 2 || p.pos.z > 5) { p.pos.z = o.z; respawn(false); p.pos.y = yb + 1.6; st.ph = 'patrol'; st.t = 0; } },
    transit(dt) {   // đàn chữ V bay chéo ra xa máy quay (nhìn từ dưới lên thấy rõ chữ V)
      if (!st.d) { st.d = new THREE.Vector3(0.42 * sx, 0.03, -1).normalize(); p.pos.set(-sx * W() * 0.3, yb + 3, o.z + 1); }
      p.pos.addScaledVector(st.d, s0 * dt); v.copy(st.d); p.pos.y = yb + 3 + Math.sin(age * 0.5 + ph) * 0.3;
      if (p.pos.z < o.z - 30 || Math.abs(p.pos.x) > W() + 8) { st.d = null; sx = -sx; } },
    'lo-lung'(dt) {
      if (!st.tg) { st.tg = new THREE.Vector3(); st.n = 0; st.v = new THREE.Vector3(); }
      st.n -= dt; if (st.n <= 0) { st.n = rnd(2.2, 4); st.tg.set(rnd(-W() * 0.5, W() * 0.5), yb + rnd(-2, 2), p.pos.z + rnd(-1.5, 1.5)); }
      const d = st.tg.clone().sub(p.pos), k = 1 - Math.exp(-dt * 2.4); st.v.lerp(d.multiplyScalar(2.2), k).clampLength(0, s0 * 1.6);
      p.pos.addScaledVector(st.v, dt); p.pos.y += Math.sin(age * 9 + ph) * 0.004; v.copy(st.v).setY(0);
      if (v.lengthSq() < 0.02) v.copy(p.dir).setY(0); },
    luot(dt) {
      st.t = (st.t || -rnd(0, 3)) + dt; const D = 3.2;
      if (st.t < 0) { p.visible = false; return; }
      if (st.t > D + rnd(2, 4)) { st.t = 0; sx = -sx; yb = (o.y || 0) + rnd(-1, 2); }
      if (st.t > D) { p.visible = false; return; }
      p.visible = true; const u = st.t / D; p.pos.x = sx * (-W() + 2 * W() * u); p.pos.y = yb + 2.2 - 3.6 * u * u * 0.8 - 1.2 * u; v.set(sx * 2 * W() / D, -2 * 3.6 * u * 0.8 / D - 1.2 / D, 0); }
  };
  const fn = fns[flight] || fns['vo-canh'];
  p.step = (dt) => {
    dt = Math.min(dt, 0.05); age += dt; fn(dt);
    if (v.lengthSq() > 1e-5) p.dir.lerp(v.clone().normalize(), 1 - Math.exp(-dt * 6)).normalize();
    const y = Math.atan2(-p.dir.z, p.dir.x), dy = Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw)); yaw = y;
    const want = flight === 'luon' ? -st.s * 0.55 : clamp(-dy / Math.max(dt, 1e-3) * 0.25, -0.7, 0.7);
    p.roll += ((flight === 'lo-lung' || flight === 'luot' ? 0 : want) - p.roll) * (1 - Math.exp(-dt * 4));
  };
  return p;
}
// đàn chữ V hoặc đàn lỏng quanh đầu đàn: trả toạ độ nhỏ của cá thể i (đơn vị cảnh), theo hệ trục của đầu đàn (x = hướng bay)
export function vOffset(i, unit) { const k = Math.ceil(i / 2), side = i % 2 ? 1 : -1; return i === 0 ? [0, 0, 0] : [-k * 1.15 * unit, k * 0.1 * unit, side * k * 0.9 * unit]; }
export function cloudOffset(i, unit, t) { const a = i * 2.399, r = Math.sqrt(i + 0.5) * 0.7 * unit; return [Math.cos(a) * r + Math.sin(t * 0.9 + i) * 0.25 * unit,
  Math.sin(a * 1.3) * r * 0.55 + Math.sin(t * 1.3 + i * 2) * 0.2 * unit,
  Math.sin(a) * r * 0.9]; }
