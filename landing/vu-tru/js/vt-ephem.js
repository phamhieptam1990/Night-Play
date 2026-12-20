// Vị trí thật theo ngày giờ: kinh độ hoàng đạo nhật tâm từ astronomy-engine (MIT, lib/astronomy.browser.min.js); lỗi tải thì dùng kinh độ trung bình J2000.
// Khoảng cách KHÔNG đúng tỉ lệ: nén log (xem distLog) để nhìn được cả Sao Thuỷ lẫn Hải Vương.
const NAME = { 'sao-thuy': 'Mercury', 'sao-kim': 'Venus', 'trai-dat': 'Earth', 'sao-hoa': 'Mars', 'sao-moc': 'Jupiter', 'sao-tho': 'Saturn',
  'sao-thien-vuong': 'Uranus', 'sao-hai-vuong': 'Neptune', 'sao-diem-vuong': 'Pluto' };
const MEAN = { 'sao-thuy': [252.25, 4.0923], 'sao-kim': [181.98, 1.6021], 'trai-dat': [100.46, 0.9856], 'sao-hoa': [355.45, 0.524], 'sao-moc': [34.4, 0.0831],
  'sao-tho': [49.94, 0.0335], 'sao-thien-vuong': [313.23, 0.01173], 'sao-hai-vuong': [304.88, 0.00598], 'sao-diem-vuong': [238.93, 0.00396] };
export const AU = { 'sao-thuy': 0.387, 'sao-kim': 0.723, 'trai-dat': 1, 'sao-hoa': 1.524, 'sao-moc': 5.203, 'sao-tho': 9.537, 'sao-thien-vuong': 19.19, 'sao-hai-vuong': 30.07, 'sao-diem-vuong': 39.48 };
// AU -> đơn vị cảnh: Sao Thuỷ 7, Hải Vương ~47 (log), Diêm Vương ngoài cùng
export const distLog = au => 7 + Math.log10(au / 0.387) * 21.2;
let A = null; const ready = new Promise(res => {
  const s = document.createElement('script'); s.src = 'lib/astronomy.browser.min.js'; s.onload = () => { A = window.Astronomy || null; res(!!A); }; s.onerror = () => res(false); document.head.appendChild(s);
});
export const ephemReady = ready;
const rad = d => ((d % 360) + 360) % 360 * Math.PI / 180;
// trả {id: góc rad} (trục: x = cos, z = -sin) cho thời điểm date; kèm moon (góc quanh Trái Đất)
export function anglesAt(date = new Date()) {
  const out = {}, days = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  Object.keys(NAME).forEach(id => {
    let lon = MEAN[id][0] + MEAN[id][1] * days;
    if (A) { try { lon = A.EclipticLongitude(A.Body[NAME[id]], date); } catch (e) { /* dùng trung bình */ } }
    out[id] = rad(lon);
  });
  let m = 218.32 + 13.176396 * days; if (A) { try { m = A.EclipticGeoMoon(date).lon; } catch (e) { /* bỏ qua */ } } out['mat-trang'] = rad(m);
  return out;
}
export const sceneXZ = (ang, r) => [Math.cos(ang) * r, -Math.sin(ang) * r];
