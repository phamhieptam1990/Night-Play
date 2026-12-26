// Chỗ đứng theo lịch cho đám đông: rải trong các hình chữ nhật ĐI ĐƯỢC của khu (đã loại đồ đạc), chừa lối quanh cửa và điểm vào.
// Chỉ tính toạ độ; người 3D do tt-crowd-live.js vẽ.
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rectsArea = (rs) => rs.map((r) => Math.max(0.01, r.x1 - r.x0) * Math.max(0.01, r.z1 - r.z0));

// chỗ đứng theo lịch (dùng chung cho bóng người cũ và người 3D ở tt-crowd-live.js)
export function placePeople(plan, ctx) {
  const areas = rectsArea(ctx.rects), tot = areas.reduce((a, b) => a + b, 0); if (tot < 1.2) return null;
  const people = [], free = (x, z) => !(ctx.doors || []).some((d) => Math.hypot(d.x - x, d.z - z) < 1.7) && Math.hypot(ctx.spawn.x - x,
    ctx.spawn.z - z) > 3.6 && people.every((p) => Math.hypot(p.x - x,
    p.z - z) > 0.75);
  const seed = [...plan.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
  for (let i = 0; i < plan.count; i++) {
    let placed = false;
    for (let t = 0; t < 24 && !placed; t++) {
      let r = hash(seed + i * 13 + t * 7.1) * tot, k = 0; while (k < areas.length - 1 && r > areas[k]) { r -= areas[k]; k++; }
      const R = ctx.rects[k], x = R.x0 + hash(seed + i * 3.3 + t) * (R.x1 - R.x0), z = R.z0 + hash(seed + i * 5.9 + t * 2) * (R.z1 - R.z0);
      if (!(ctx.fits ? ctx.fits(x, z) : true) || !free(x, z)) continue; placed = true;
      const kind = plan.kind === 'g' ? (hash(seed + i * 17) < plan.fem ? 'f' : (hash(seed + i * 19) < 0.16 ? 'c' : 'm')) : plan.kind, long = R.x1 - R.x0 > R.z1 - R.z0;
      people.push({ x, z, y: R.y, kind, ry: hash(seed + i * 23) * 6.283, ph: hash(i + 5) * 6.283, walker: hash(seed + i * 29) < 0.3 && Math.max(R.x1 - R.x0,
        R.z1 - R.z0) > 3.2 && Math.min(R.x1 - R.x0, R.z1 - R.z0) > 1.1, long,
        r: R, a: hash(i + 1) * 6.283, col: hash(seed + i * 37), sc: 0.95 + hash(seed + i * 41) * 0.1, k: 0 });
    }
  }
  return people;
}
