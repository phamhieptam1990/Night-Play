// Nạp data/places.json (do pha dữ liệu tạo). Thiếu/lỗi tệp thì trả danh sách rỗng, không ném lỗi. map.x: 0 mũi - 1000 đuôi; map.y: 0 đỉnh ống khói - 200 keel; map=null: ngoài tàu.
let cache = null;
export function loadPlaces() {
  cache ||= fetch('data/places.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((d) => (Array.isArray(d?.places) ? d.places : Array.isArray(d) ? d : [])).catch(() => []);
  return cache;
}
export const pick = (o, lang) => (o && typeof o === 'object' ? o[lang] || o.vi || o.en || '' : o || '');
