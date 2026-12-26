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
export const FLY_STYLES = ['vo-canh', 'luon', 'bo-nhao', 'lo-lung'];
export const canFly = (sp) => !!sp.model && FLY_STYLES.includes(sp.flight);
// loài đi đàn: kiểu chữ V (instanced) hoặc đàn lỏng; n = [ít, nhiều]
// đàn chữ V dùng chung mô hình ngỗng thật (loài gần: ghi chú trên thẻ) cho các loài chưa có .glb riêng
export const FLOCK_MODEL = 'ngong-dau-soc';
export const FLOCKS = {
  'ngong-dau-soc': { n: [7, 11], f: 'v' }, 'seu-co-dau': { n: [6, 9], f: 'v' }, 'sau-dau-do': { n: [3, 4], f: 'v' }, 'thien-nga-hu': { n: [5, 7], f: 'v' },
  'choat-moi-thang-duoi-van': { n: [8, 12], f: 'v' }, 'co-thia-mat-den': { n: [4, 6], f: 'v' }, 'nhan-bien-bac-cuc': { n: [5, 7], f: 'cloud' }, 'en-nha': { n: [5, 8], f: 'cloud' },
  'yen-hang': { n: [6, 9], f: 'cloud' }, 'yen-himalaya': { n: [5, 8], f: 'cloud' }, 'yen-thuong': { n: [5, 8], f: 'cloud' }, 'doi-duoi-tu-do': { n: [8, 12], f: 'cloud' },
  'doi-ngua-lyle': { n: [4, 6], f: 'cloud' }, 'doi-la-mui-lon': { n: [4, 6], f: 'cloud' }, 'chim-se': { n: [4, 6], f: 'cloud' }, 're-mo-thia': { n: [5, 7], f: 'cloud' },
  'buom-vua': { n: [3, 5], f: 'cloud' }, 'ong-mat-chau-a': { n: [4, 6], f: 'cloud' }, 'chuon-chuon-ngo': { n: [3, 5], f: 'cloud' }
};
