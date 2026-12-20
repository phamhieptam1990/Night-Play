// Mapillary Graph API (ảnh 360° cộng đồng, CC BY-SA 4.0). Token client chỉ quyền READ lấy từ data/config.json (không ghi/log ở chỗ khác).
import { bboxOf, distM, pickNeighbors } from './vt-mly-geo.js';

const FIELDS = 'id,geometry,thumb_2048_url,thumb_1024_url,computed_compass_angle,sequence,captured_at,creator';
const stats = { requests: 0, images: 0, errors: 0 }; export { stats };
let tokP = null; const memo = new Map();
const token = () => (tokP = tokP || fetch('data/config.json').then((r) => r.json()).then((c) => c.mapillaryToken || '').catch(() => ''));
export class MlyError extends Error { constructor(kind) { super(kind); this.kind = kind; } }

async function get(path) {
  if (memo.has(path)) return memo.get(path);
  const tk = await token(); if (!tk) throw new MlyError('token');
  stats.requests++; let r;
  try { r = await fetch('https://graph.mapillary.com/' + path, { headers: { Authorization: 'OAuth ' + tk } }); } catch (e) { stats.errors++; throw new MlyError('net'); }
  if (r.status === 401 || r.status === 403) { stats.errors++; throw new MlyError('token'); }
  if (!r.ok) { stats.errors++; throw new MlyError('net'); }
  const j = await r.json(); memo.set(path, j); if (memo.size > 80) memo.delete(memo.keys().next().value); return j;
}
const norm = (d) => d && d.geometry && (d.thumb_2048_url || d.thumb_1024_url) ? {
  id: d.id, ll: d.geometry.coordinates, url: d.thumb_2048_url || d.thumb_1024_url, compass: d.computed_compass_angle || 0, seq: d.sequence,
  at: d.captured_at, creator: d.creator && d.creator.username || '' } : null;
const q = async (b, limit, fields = FIELDS) => ((await get('images?fields=' + fields + '&is_pano=true&limit=' + limit + '&bbox=' + b.map((x) => x.toFixed(6)).join(','))).data || []);

// Tìm ảnh pano gần (lon,lat) nhất: mở rộng bbox 200 m -> 2 km -> ~5 km. Trả ảnh hoặc null; ném MlyError khi mạng/token lỗi.
export async function findNearest(lon, lat) {
  for (const half of [200, 2000, 5000]) {
    const list = (await q(bboxOf(lon, lat, half), 100)).map(norm).filter(Boolean); stats.images += list.length;
    if (list.length) return list.map((p) => ({ ...p, d: distM([lon, lat], p.ll) })).sort((a, b) => a.d - b.d)[0];
  }
  return null;
}
// Ảnh kề của một ảnh: một request (bbox ~70 m)
export async function neighborsOf(cur) {
  const list = (await q(bboxOf(cur.ll[0], cur.ll[1], 70), 100)).map(norm).filter(Boolean); stats.images += list.length;
  return pickNeighbors(cur, list);
}
// Điểm gần nhất có ảnh trong vòng 8 ô lân cận (mỗi ô ~0.1°): chỉ lấy toạ độ. Null nếu không có.
export async function findRing(lon, lat) {
  const s = 0.098, ck = Math.cos(lat * Math.PI / 180), out = [];
  const tiles = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (i || j) tiles.push([lon + (j * s) / Math.max(0.2, ck), lat + i * s]);
  const rs = await Promise.all(tiles.map(([x, y]) => q(bboxOf(x, y, 5400), 5, 'id,geometry,thumb_2048_url').catch(() => [])));
  rs.forEach((a) => a.forEach((d) => { if (d.geometry) out.push({ ll: d.geometry.coordinates, d: distM([lon, lat], d.geometry.coordinates) }); }));
  return out.sort((a, b) => a.d - b.d)[0] || null;
}
export const prefetch = (url) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = url; };
// Ảnh gốc (chất lượng Cao): 1 request lấy URL
export async function originalUrl(id) { const j = await get(id + '?fields=thumb_original_url'); return j.thumb_original_url || null; }
