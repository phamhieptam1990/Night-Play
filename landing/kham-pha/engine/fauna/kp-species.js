// Nạp dữ liệu loài của một thế giới (data/species.json) và các hàm tiện ích dùng chung (độ sâu, màu IUCN, nguồn).
// Schema mỗi loài: id, name{vi,en}, sci, group, depth{min,max} (m) hoặc height{min,max} (m, trên cạn) hoặc zone, size, diet, iucn, vnRedList, move, facts{vi,en}[], sources[].
// Tệp có thể là mảng, hoặc {species:[…]}. Thử lần lượt các URL (vd [species.json, species.sample.json]).
export async function loadSpecies(urls) {
  for (const u of [].concat(urls)) {
    try {
      const r = await fetch(u); if (!r.ok) continue;
      const j = await r.json(), list = Array.isArray(j) ? j : j.species || [];
      if (list.length) return { list, byId: Object.fromEntries(list.map((s) => [s.id, s])), url: u, meta: Array.isArray(j) ? {} : j };
    } catch (e) { /* thử URL kế */ }
  }
  return { list: [], byId: {}, url: null, meta: {} };
}
export function depthRange(sp) {
  const d = sp.depth || sp.depthM || sp.height || sp.zone;   // height = độ cao (m) cho thế giới trên cạn (Rừng Xanh)
  if (d && typeof d === 'object' && d.min != null) return { min: +d.min, max: +(d.max ?? d.min) };
  if (Array.isArray(d)) return { min: +d[0], max: +d[1] };
  return { min: 0, max: 0 };
}
export const inDepth = (sp, m) => { const r = depthRange(sp); return m >= r.min - 1 && m <= r.max + 1; };
// màu chuẩn IUCN Red List + màu chữ đạt ≥4.5:1
export const IUCN = {
  EX: ['#000000', '#ffffff'], EW: ['#542344', '#ffffff'], CR: ['#d81e05', '#ffffff'], EN: ['#fc7f3f', '#000000'], VU: ['#f9e814', '#000000'],
  NT: ['#cce226', '#000000'], LC: ['#60c659', '#000000'], DD: ['#d1d1c6', '#000000'], NE: ['#ffffff', '#000000']
};
export const iucnCode = (sp) => String(sp.iucn?.code || sp.iucn || 'NE').toUpperCase().slice(0, 2);
// giá trị có thể là chuỗi, số, {vi,en} → chuỗi theo tr()
export const text = (v, tr) => (v == null ? '' : typeof v === 'object' && !Array.isArray(v) ? tr(v) : Array.isArray(v) ? v.map((x) => text(x, tr)).join(', ') : String(v));
export function sourceLabel(s) {
  if (typeof s === 'string') return { title: s, url: /^https?:/.test(s) ? s : null };
  return { title: s.title || s.name || s.url || '', url: s.url || null };
}
// tên hiển thị của nhóm: từ điển group.<id> của thế giới, thiếu thì làm đẹp slug (ca-rạn → Ca rạn)
export function groupLabel(g, t) {
  const k = t('group.' + g);
  if (k !== 'group.' + g) return k;
  const s = String(g).replace(/-/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1);
}
// kích thước: {len_m, mass_kg, note} (species.json) hoặc chuỗi / {vi,en}; trả chuỗi hiển thị ("11 cm", "30 m ≈ 150 tấn")
export function sizeText(sp, tr, lang = 'vi') {
  const z = sp.size; if (!z) return '';
  if (typeof z === 'string' || z.vi || z.en) return text(z, tr);
  const f = (n) => n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 });
  const len = z.len_m == null ? '' : z.len_m < 1 ? f(z.len_m * 100) + ' cm' : f(z.len_m) + ' m';
  const mass = z.mass_kg == null ? '' : z.mass_kg >= 1000 ? f(z.mass_kg / 1000) + (lang === 'vi' ? ' tấn' : ' t') : f(z.mass_kg) + ' kg';
  return [len, mass].filter(Boolean).join(' · ');
}
