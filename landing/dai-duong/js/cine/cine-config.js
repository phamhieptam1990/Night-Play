// Cấu hình phim từng loài: dáng cơ thể → chuỗi cú máy + kiểu uốn thân; ghi đè riêng từng loài (mô hình, dáng đặt, đàn, thợ lặn, độ sâu quay).
import { depthRange } from '../../../kham-pha/engine/fauna/kp-species.js';
import { aliasOf } from '../dd-alias.js';

// seq: cú đầu LUÔN là 'explore' (lượn 360°). wave: fish = quẫy ngang, whale = quẫy dọc, flap = vỗ cánh, soft = phập phồng, none.
export const BODIES = {
  whale: { seq: ['explore', 'track', 'head', 'scale', 'low', 'pass', 'wide'], wave: 'whale' },
  shark: { seq: ['explore', 'track', 'head', 'scale', 'front', 'low', 'wide'], wave: 'fish' },
  fish: { seq: ['explore', 'head', 'track', 'front', 'wide'], wave: 'fish' },
  flat: { seq: ['explore', 'top', 'front', 'low', 'head', 'wide'], wave: 'flap' },
  bottom: { seq: ['explore', 'head', 'track', 'wide'], wave: 'none' },
  soft: { seq: ['explore', 'low', 'head', 'wide'], wave: 'soft' },
  animal: { seq: ['explore', 'pass', 'head', 'low', 'wide'], wave: 'fish' }
};
const BY_GROUP = { 'ca-voi': 'whale', 'ca-heo': 'whale', ca: 'fish', 'ca-duoi': 'flat', 'muc-bach-tuoc': 'soft', chim: 'animal', 'thu-bien': 'animal',
  'bo-sat': 'animal', giun: 'bottom', 'giap-xac': 'bottom', tao: 'bottom' };

const A = { clip: /swim/i };
// model: mô hình riêng cho phim; rot: [x,y,z] rad chỉnh dáng đã chuẩn hoá mũi +x; len: hệ số cỡ; tint: nhân màu; school: số con đi cùng.
export const SPECIES = {
  'ca-he-ocellaris': { school: 2, depth: 8, floor: true, host: 'anemone' },   // cá hề ở sát bụi hải quỳ
  'rua-bien-xanh': { depth: 8 }, 'rua-do-mi': { depth: 10 },
  'manta-rif': { depth: 12 }, 'manta-khong-lo': { depth: 25 },
  'ca-heo-mui-chai': { school: 3 },
  'ca-heo-trang': { model: 'ca-heo-mui-chai', school: 2,
    note: { vi: 'Dựng từ mô hình cá heo mũi chai (họ gần), tô màu trắng hồng.', en: 'Built from a bottlenose dolphin model (a close relative), tinted pinkish white.' } },
  'ca-voi-sat-orca': { school: 2, diver: true }, 'ca-voi-lung-gu': { diver: true }, 'ca-voi-xanh': { diver: true, depth: 20 },
  'ca-nha-tang': { diver: true, depth: 420, light: [2.4, 4.5] }, 'ca-map-trang': { diver: true, depth: 14 },
  'ca-map-chop-den': { depth: 6 },
  'bach-tuoc-thuong': { body: 'bottom', floor: true, depth: 10 },
  'bo-bien': { body: 'animal', depth: 9 },
  'rai-ca-bien': { model: 'rai-ca-bien', depth: 5, rough: 0.9, note: { vi: 'Mô hình minh hoạ rái cá biển.', en: 'Illustrative sea otter model.' } },
  'hai-cau-weddell': { depth: 7 }, 'hai-cau-bao': { depth: 7 },
  'chim-canh-cut-hoang-de': { school: 2, pitch: -1.45, depth: 7, smooth: true },
  'chim-canh-cut-adelie': { school: 3, pitch: -1.45, depth: 7 },
  'chim-canh-cut-chau-phi': { school: 2, clip: A.clip, depth: 8 },
  'ca-ngua-kuda': { body: 'bottom', hover: true, depth: 8 },
  'ca-mat-thung': { depth: 700 },   // dải sống rộng 16–1.267 m nhưng là loài vùng chạng vạng
  'ca-bo-lieu': { depth: 12 }, 'ca-thien-than': { depth: 10,
    note: { vi: 'Mô hình minh hoạ: bản quét cá thiên thần họ gần, vẽ lại hoa văn cá hoàng đế.',
      en: 'Illustrative model: a scan of a related angelfish, repainted with the emperor pattern.' } },
  'ca-ba-chan': { body: 'bottom', floor: true, depth: 4500 },
  // cá ốc: mô hình minh hoạ dựng thủ tục (scripts/daiduong/build-snailfish.js)
  'ca-oc-mariana': { depth: 7000, rough: 0.85 }, 'ca-oc-kermadec': { depth: 6700, rough: 0.85 },
  'ca-chuot-vuc': { nearFloor: true, depth: 4500 },
  // cá nước giữa: quay giữa nước, không đặt cạnh ống khói đáy
  'ca-ran-viper': { depth: 1500 }, 'ca-rang-nanh': { depth: 1500 }, 'bach-tuoc-dumbo': { depth: 4500 },
  'muc-khong-lo': { smooth: true, depth: 920 },   // quay gần đáy dải sống: nước tối, con mực nổi nhờ đèn và viền
  'giun-ong-khong-lo': { floor: true, school: 3, depth: 2500, tint: [0.72, 0.66, 0.64] },
  'ca-quy-den': { depth: 1500, clip: /defualt|default/i },
  'muc-ma-ca-rong': { body: 'soft' },
  'ca-nuot-chung': { depth: 1800, light: [4.6, 7] },
  'tom-mu-thuy-nhiet': { nearFloor: true, depth: 2500, smooth: true, rough: 0.85, light: [2.4, 4.5], note: { vi: 'Dựng từ bản quét tôm càng nước ngọt (họ xa hơn), chỉnh giáp, càng và màu.',
    en: 'Built from a freshwater prawn scan (a more distant relative), re-shaped and repainted.' } },
  'tao-be-khong-lo': { floor: true, depth: 14, note: { vi: 'Mô hình minh hoạ tảo bẹ khổng lồ (cây non, thu nhỏ).',
    en: 'Illustrative giant kelp model (a young plant).' } }
};

export function planOf(sp) {
  const c = SPECIES[sp.id] || {}, body = c.body || BY_GROUP[sp.group] || 'fish', d = depthRange(sp);
  // độ sâu quay: loài vùng sáng quay gần mặt nước cho đủ nắng; loài sâu quay giữa dải sống
  const depth = c.depth ?? (d.min < 40 && d.max <= 1300 ? Math.max(d.min, Math.min(14, d.max)) : Math.round((d.min + d.max) / 2));
  const seq = BODIES[body].seq.filter((s) => s !== 'scale' || c.diver);
  // biome (species.json): 'polar' | 'temperate' | 'open'; không ghi = rạn/biển ấm
  return { ...c, biome: sp.biome || null, body, depth: Math.max(d.min, Math.min(d.max, depth)), wave: c.wave || BODIES[body].wave, seq, floor: !!c.floor, scaleRef: !!c.diver };
}
// có mô hình 3D (riêng cho phim hoặc theo bảng bí danh) không; loài không có nằm ở "Xem thêm" và phim dùng ảnh thật
export const has3d = (sp) => !!(SPECIES[sp.id]?.model || aliasOf(sp).model);
