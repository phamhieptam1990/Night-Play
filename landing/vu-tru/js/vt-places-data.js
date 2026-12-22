// Điểm đặt chân của từng nước (sinh bằng scripts/vutru/b-places.js): tải THEO NƯỚC khi mở sheet, chỉ mục nhỏ tải một lần.
// Mỗi điểm: { n:{vi,en}, k:'cap'|'whs'|'city', id (ảnh Mapillary), p:[lon,lat] (vị trí ảnh), d (m từ địa danh), by (tác giả), at (ms) }.
const memo = new Map(); let idx = null;
export const loadPlaceIndex = () => idx || (idx = fetch('data/places/index.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
export function loadPlaces(iso) {
  if (!memo.has(iso)) memo.set(iso, fetch('data/places/' + iso + '.json').then((r) => (r.ok ? r.json() : null)).then((j) => (j && j.places) || []).catch(() => []));
  return memo.get(iso);
}
