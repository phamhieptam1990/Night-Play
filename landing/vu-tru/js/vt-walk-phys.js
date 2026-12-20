// Vật lý đi bộ trên địa hình: bước đi theo hướng nhìn, trượt trên dốc, trọng lực theo hành tinh (Mặt Trăng nhảy cao và chậm), độ cao mắt 1,7 m,
// bước chân lắc nhẹ (tắt khi Giảm chuyển động), chạm biên thì đẩy nhẹ lại. Toạ độ: x đông, z nam; yaw 0 nhìn về phía -z.
export function createWalker(world, opt) {
  const s = { x: world.spawn[0], z: world.spawn[1], y: 0, vy: 0, vx: 0, vz: 0, yaw: opt.yaw || 0, pitch: 0, air: false, phase: 0, bob: 0, edge: 0, dist: 0, step: false, landed: 0 };
  s.y = world.heightAt(s.x, s.z); const cfg = world.cfg, lim = world.limit;
  function slope(dx, dz) { const e = 1.5; return (world.heightAt(s.x + dx * e, s.z + dz * e) - world.heightAt(s.x - dx * e, s.z - dz * e)) / (2 * e); }
  function step(dt, input, motion) {
    const lk = input.takeLook(), k = 0.0052; s.yaw -= lk.x * k; s.pitch = Math.max(-1.35, Math.min(1.35, s.pitch - lk.y * k));
    const a = input.axis(), fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw), rx = Math.cos(s.yaw), rz = -Math.sin(s.yaw);
    let tx = a.y * fx + a.x * rx, tz = a.y * fz + a.x * rz; const m = Math.hypot(tx, tz);
    if (m > 0.01) { const sl = slope(tx / m, tz / m); const f = 1 / (1 + 2.4 * Math.max(0, sl - 0.18)); tx *= cfg.speed * f; tz *= cfg.speed * f; } else { tx = tz = 0; }
    const kk = s.air ? 1.2 : 9; s.vx += (tx - s.vx) * Math.min(1, kk * dt); s.vz += (tz - s.vz) * Math.min(1, kk * dt);
    s.x += s.vx * dt; s.z += s.vz * dt; s.dist += Math.hypot(s.vx, s.vz) * dt;
    const ox = Math.max(0, Math.abs(s.x) - lim), oz = Math.max(0, Math.abs(s.z) - lim); s.edge = Math.min(1, Math.max(ox, oz) / 40); // biên: đẩy nhẹ lại, không chặn cứng
    if (ox > 0) { s.x -= Math.sign(s.x) * Math.min(ox, ox * dt * 4 + 0.02); s.vx *= 0.9; } if (oz > 0) { s.z -= Math.sign(s.z) * Math.min(oz, oz * dt * 4 + 0.02); s.vz *= 0.9; }
    const h = world.heightAt(s.x, s.z); s.step = false; s.landed = 0;
    if (input.takeJump() && !s.air) { s.vy = cfg.jumpV; s.air = true; s.y += 0.02; }
    if (!s.air && s.y - h > 0.35) s.air = true; // bước hụt khỏi vách
    if (s.air) { s.vy -= cfg.g * dt; s.y += s.vy * dt; if (s.y <= h) { s.landed = Math.min(1, -s.vy / (cfg.jumpV * 1.2)); s.y = h; s.vy = 0; s.air = false; } }
    else { s.y += (h - s.y) * Math.min(1, dt * 22); if (h > s.y) s.y = h; }
    const sp = Math.hypot(s.vx, s.vz);
    if (!s.air && sp > 0.25) { const p0 = s.phase; s.phase += sp * dt * (cfg.g < 2 ? 0.34 : 0.5); if (Math.floor(p0 * 2) !== Math.floor(s.phase * 2)) s.step = true; } else s.phase += (Math.round(s.phase * 2) / 2 - s.phase) * Math.min(1, dt * 6) * 0.5;
    s.bob = motion ? (s.air ? 0 : Math.sin(s.phase * Math.PI * 2) * 0.035 * Math.min(1, sp / cfg.speed) + Math.sin(s.phase * Math.PI) * 0.01 * Math.min(1, sp / cfg.speed)) : 0;
    s.sway = motion ? Math.sin(s.phase * Math.PI) * 0.006 * Math.min(1, sp / cfg.speed) : 0;
    return s;
  }
  function apply(cam) { cam.position.set(s.x, s.y + cfg.eye + s.bob, s.z); cam.rotation.set(s.pitch, s.yaw, s.sway || 0, 'YXZ'); }
  return { s, step, apply };
}
