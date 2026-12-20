// Hình học nhỏ cho Mapillary: khoảng cách, hướng (độ, theo chiều kim đồng hồ từ Bắc), chọn ảnh kề.
const R = Math.PI / 180;
export const distM = (a, b) => { const dx = (b[0] - a[0]) * 111320 * Math.cos(((a[1] + b[1]) / 2) * R), dy = (b[1] - a[1]) * 110574; return Math.hypot(dx, dy); };
export const bearing = (a, b) => { const dx = (b[0] - a[0]) * Math.cos(((a[1] + b[1]) / 2) * R), dy = b[1] - a[1]; return ((Math.atan2(dx, dy) / R) % 360 + 360) % 360; };
export const angDiff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
// bbox [w,s,e,n] tâm (lon,lat), nửa cạnh half mét, diện tích không quá 0.0098 độ² (giới hạn của Graph API)
export function bboxOf(lon, lat, half) {
  let dl = half / 110574, dn = half / (111320 * Math.cos(lat * R)); const k = Math.sqrt(0.0098 / (4 * dl * dn)); if (k < 1) { dl *= k; dn *= k; }
  return [lon - dn, lat - dl, lon + dn, lat + dl];
}
// Từ danh sách ảnh trong ~70 m: chọn tối đa 6 ảnh kề, mỗi hướng một ảnh (cách nhau ≥28°), ưu tiên cùng sequence.
export function pickNeighbors(cur, list) {
  const here = cur.ll, c = [];
  for (const p of list) {
    if (p.id === cur.id) continue; const d = distM(here, p.ll), same = p.seq === cur.seq;
    if (d < 2.5 || d > (same ? 60 : 30)) continue; c.push({ ...p, dist: d, bearing: bearing(here, p.ll), score: d * (same ? 0.6 : 1) });
  }
  c.sort((a, b) => a.score - b.score); const out = [];
  for (const p of c) if (out.every((q) => angDiff(q.bearing, p.bearing) >= 28)) { out.push(p); if (out.length >= 6) break; }
  return out;
}
