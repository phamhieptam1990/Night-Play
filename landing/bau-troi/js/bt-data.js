// Dữ liệu loài/tầng của Bầu Trời: nạp zones.json, chuẩn hoá loài (move theo kiểu bay, height cho thẻ), hàm tiện ích chung (sải cánh, giờ hoạt động, kích thước hiển thị).
export const FLIGHT_MOVE = { 'vo-canh': 'flap', luon: 'glide', 'bo-nhao': 'dive', 'lo-lung': 'hover', luot: 'skim' };
export const PERSON_M = 1.7;
export async function loadZones() {
  try { const j = await (await fetch('data/zones.json')).json(); return { zones: j.zones, byId: Object.fromEntries(j.zones.map((z) => [z.id, z])), encounters: j.encounters || [] }; }
  catch (e) { return { zones: [], byId: {}, encounters: [] }; }
}
export function prepare(list) {
  for (const sp of list) { sp.move = FLIGHT_MOVE[sp.flight] || 'flap'; sp.height = { min: sp.altitude.min, max: sp.altitude.max }; }
  return list;
}
export const range = (sp) => ({ min: +sp.altitude.min, max: +sp.altitude.max });
export const wingM = (sp) => sp.size?.wingspan_m || sp.size?.len_m || 0.3;
// chiều dài hiển thị (đơn vị cảnh): hàm ĐƠN ĐIỆU TĂNG theo sải cánh thật nên loài nhỏ không to hơn loài lớn
export const displayLen = (m) => Math.max(0.55, Math.min(3.6, 2.1 * Math.pow(Math.max(m, 0.005), 0.33)));
// chạng vạng hiện cả ngày lẫn đêm; ngày = loài ban ngày, đêm = loài ban đêm
export const activeNow = (sp, night) => sp.active === 'chang-vang' || (night ? sp.active === 'dem' : sp.active === 'ngay');
export const modelId = (sp) => (sp.model ? sp.model.replace(/\.glb$/, '') : null);
// tốc độ phát clip theo mô hình: clip gốc vỗ 6-7 nhịp/giây, ở 60 khung/giây nhìn như run. Đưa về 3-4 nhịp; chim lượn thì rất chậm.
export const CLIP_SPEED = { 'en-nha': 0.36, 'yen-hang': 0.36, 'yen-himalaya': 0.36, 'yen-thuong': 0.36, 'chim-se': 0.3, 'chim-ruoi': 0.38, 'ong-mat': 0.33,
  'buom-vua': 0.3, 'hai-au-lon': 0.3, 'dai-bang-dau-trang': 0.5, 'mong-bien': 0.7, 'ngong-dau-soc': 0.8, 'doi-la-mui-lon': 0.6, 'doi-duoi-tu-do': 0.6, 'doi-muoi': 0.6 };
// phần biên độ vỗ giữ lại: hải âu lượn hàng giờ, cánh gần như giữ yên
export const CLIP_KEEP = { 'hai-au-lon': 0.25 };
export const FLY_STYLES = ['vo-canh', 'luon', 'bo-nhao', 'lo-lung'];
export const canFly = (sp) => !!sp.model && !sp.stand && FLY_STYLES.includes(sp.flight);
// loài đi đàn: chữ V hoặc đàn lỏng; n = [ít, nhiều] (chỉ loài có mô hình)
export const FLOCKS = {
  'ngong-dau-soc': { n: [7, 11], f: 'v' }, 'nhan-bien-bac-cuc': { n: [4, 7], f: 'cloud' }, 'doi-duoi-tu-do': { n: [5, 12], f: 'cloud' },
  'doi-ngua-lyle': { n: [3, 5], f: 'cloud' }, 'doi-la-mui-lon': { n: [4, 6], f: 'cloud' }, 'chim-se': { n: [4, 6], f: 'cloud' }, 'choc-nui-alpine': { n: [4, 7], f: 'cloud' },
  'buom-vua': { n: [2, 4], f: 'cloud' }, 'ong-mat-chau-a': { n: [3, 5], f: 'cloud' }, 'chuon-chuon-ngo': { n: [2, 4], f: 'cloud' }, 'ca-chuon': { n: [3, 5], f: 'cloud' }
};
