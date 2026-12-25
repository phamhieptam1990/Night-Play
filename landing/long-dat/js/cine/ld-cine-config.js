// Phim từng loài Lòng Đất: mỗi loài quay trên sân khấu nào (hang đào, hang đá, nước ngầm, vách đá hoá thạch), mô hình nào, chuỗi cú máy,
// và với hoá thạch: xương trong đá rồi tới cảnh "Dựng lại" của thời đại. Loài không có mô hình đạt: ảnh thật.
import { SHOTS, ease } from '../../../kham-pha/engine/cine/kp-cine-shots.js';
import { PHOTO_ONLY, LIVE, FOSSIL } from '../ld-cast.js';
import { modelId } from '../ld-data.js';

export const SIZE = 2;          // chiều dài chủ thể trên sân khấu (mọi loài: sân khấu co theo con vật, máy quay vào sát)
export const RECON_AT = 15;     // giây: hết xương thì dựng lại
export const BONE_PHOTO = 7.5;  // giây: ảnh xương thật mở đầu (loài không có xương 3D)

const L = (a, b, k) => a + (b - a) * k, D = Math.PI / 180;
// cú máy riêng của chuyến thám hiểm (bộ dùng chung chỉ đọc bảng SHOTS nên thêm mục là đủ)
Object.assign(SHOTS, {
  // chui khe: từ xa, thấp, len qua hai mỏm đá rồi áp sát
  ldSqueeze: { dur: 8.5, cut: 'fade', at: (u, c) => ({ yaw: L(74, 34, ease(u)) * D, pitch: c.floor ? 0.13 : L(-0.16, 0.02, u), part: 'all', fill: L(1.85, 1.04, ease(u)), minFit: 0.6 }) },
  // bò sát đất, lia dọc thân
  ldCrawl: { dur: 7.5, at: (u, c) => ({ yaw: L(108, 62, ease(u)) * D, pitch: c.floor ? 0.08 : -0.1, part: 'slab', pan: L(-0.24, 0.26, ease(u)), fill: 1.22 }) },
  // phiến đá phẳng: chỉ nhìn mặt có hoá thạch
  ldSlab: { dur: 8, cut: 'fade', at: (u) => ({ yaw: L(72, 108, ease(u)) * D, pitch: L(0.16, 0.06, u), part: 'all', fill: L(1.45, 1.06, ease(u)) }) }
});

// vòng chậm lúc kể: lùi đủ xa để con vật nằm trọn khung ở mọi góc (bản chung cho phép tràn khung khi nhìn ngang, màn dọc mất cả đầu)
const loop = SHOTS.loop.at;
SHOTS.loop = { dur: Infinity, at: (u, c, t) => ({ ...loop(u, c, t), minFit: 1 }) };

const WALK = ['ldSqueeze', 'ldCrawl', 'head', 'wide'];
const N = (vi, en) => ({ vi, en });
const TUNE = {
  'kien-cat-la': { set: 'burrow', habitat: 'ant', tiny: true, seq: ['ldSqueeze', 'ldCrawl', 'head', 'top'], note: N('Mô hình minh hoạ: kiến chúa Atta vollenweideri (loài gần)',
    'Illustrative model: an Atta vollenweideri queen (related species)') },
  'lung-chau-au': { set: 'burrow', habitat: 'badger', note: N('Bản quét mẫu tiêu bản bảo tàng (đã bỏ bệ trưng bày)', 'Scan of a museum mount (display base removed)') },
  'chuot-dong': { set: 'burrow', habitat: 'field', note: N('Mô hình minh hoạ (loài gần): chuột đen, đã chỉnh màu lông', 'Illustrative model (related species): black rat, fur recoloured'), clip: /Walk|Run|Idle/i },
  'te-te-java': { set: 'burrow', habitat: 'termite', note: N('Mô hình minh hoạ tê tê (không riêng loài Java)', 'Illustrative pangolin model (not specifically the Sunda pangolin)') },
  'doi-qua-hang': { set: 'cave', habitat: 'vault', fly: true, seq: ['ldSqueeze', 'front', 'ldCrawl', 'head', 'wide'], clip: /Flap/, note: N('Mô hình minh hoạ: dơi quả cùng họ, đã chỉnh màu lông',
    'Illustrative model: a fruit bat of the same family, fur recoloured'), light: [0.7, 2.4] },
  'khung-long-lung-kiem': { set: 'rock', badge: N('Bộ xương dựng lại bằng 3D', '3D-built skeleton') },
  archaeopteryx: { set: 'rock', slab: true, seq: ['ldSlab', 'ldSlab'], note: N('Bản quét bản đúc phiến đá hoá thạch', 'Scan of a cast of the fossil slab') },
  'bo-ba-thuy': { set: 'rock', tiny: true, seq: ['ldSqueeze', 'ldCrawl', 'head'], recon: true },
  'ca-ham-sat': { set: 'water', fly: true, recon: true, reconAt: BONE_PHOTO, bonePhoto: true, yaw: -0.4 },
  tiktaalik: { set: 'water', bonePhoto: true, badge: N('Hình dựng lại bằng 3D từ hoá thạch', '3D reconstruction from fossils') },
  'de-dui': { set: 'burrow', tiny: true },
  'kien-lua-nhiet-doi': { set: 'burrow', tiny: true, seq: ['ldSqueeze', 'ldCrawl', 'head', 'top'], note: N('Mô hình kiến lửa đỏ, cùng chi', 'A red imported fire ant, same genus') },
  'giun-que': { set: 'burrow', tiny: true, note: N('Mô hình tự dựng theo ảnh thật', 'Modelled by us after real photographs') },
  'giun-dat-lumbricus': { set: 'burrow', note: N('Mô hình tự dựng theo ảnh thật', 'Modelled by us after real photographs') },
  'kyong-mu-texas': { set: 'water', fly: true, tiny: true, note: N('Dựng từ mô hình kỳ giông Mexico (khác họ), chỉnh dáng và màu da.',
    'Built from an axolotl model (a different family), re-shaped and repainted.') },
  'olm': { set: 'water', fly: true, note: N('Dựng từ mô hình kỳ giông Mexico (khác họ), kéo dài thân, đổi màu da.',
    'Built from an axolotl model (a different family), body lengthened and repainted.') },
  'ca-mu-mexico': { set: 'water', fly: true, tiny: true, note: N('Dựng từ mô hình cá neon (cùng họ), bỏ hẳn hốc mắt và đổi màu.',
    'Built from a neon tetra model (same family), eye sockets removed and repainted.') },
  // nhện treo lơ lửng như trên mạng: phía sau là vách hang tối (nền hang đào màu nâu làm con nhện lẫn mất); quay sát
  'nhen-hang': { set: 'cave', tiny: true, fly: true, seq: ['ldSqueeze', 'top', 'head', 'top'], light: [0.9, 2.6], note: N('Dựng từ bản quét nhện vàng (họ gần), chỉnh bụng, chân và màu.',
    'Built from a golden orb weaver scan, a related spider, abdomen, legs and colours changed.') },
  'cho-dong-co': { set: 'burrow', note: N('Mô hình cầy thảo nguyên (đúng nhóm loài), giữ một tư thế đứng.',
    'Prairie dog model, held in a standing pose.') },
  'doi-nep-mui': { set: 'cave', habitat: 'vault', fly: true, tiny: true, seq: ['ldSqueeze', 'front', 'ldCrawl', 'head', 'wide'], light: [0.9, 2.6],
    note: N('Dựng từ mô hình dơi muỗi (khác họ), chỉnh tai, mũi, cánh và màu lông.',
      'Built from a small vesper bat model (another family), ears, nose, wings and fur changed.') },
  'doi-canh-dai': { set: 'cave', habitat: 'vault', fly: true, tiny: true, seq: ['ldSqueeze', 'front', 'ldCrawl', 'head', 'wide'], light: [0.9, 2.6],
    note: N('Dựng từ mô hình dơi muỗi (khác họ), chỉnh tai, mũi, cánh và màu lông.',
      'Built from a small vesper bat model (another family), ears, nose, wings and fur changed.') },
  'doi-duoi-tu-do': { set: 'cave', habitat: 'vault', fly: true, tiny: true, seq: ['ldSqueeze', 'front', 'ldCrawl', 'head', 'wide'], light: [0.9, 2.6],
    note: N('Dựng từ mô hình dơi muỗi (khác họ), chỉnh tai, mũi, cánh và màu lông.',
      'Built from a small vesper bat model (another family), ears, nose, wings and fur changed.') },
  'doi-stoliczka': { set: 'cave', habitat: 'vault', fly: true, tiny: true, seq: ['ldSqueeze', 'front', 'ldCrawl', 'head', 'wide'], light: [0.9, 2.6],
    note: N('Dựng từ mô hình dơi muỗi (khác họ), chỉnh tai, mũi, cánh và màu lông.',
      'Built from a small vesper bat model (another family), ears, nose, wings and fur changed.') },
  'yen-hang': { set: 'cave', habitat: 'vault', fly: true, tiny: true, seq: ['ldSqueeze', 'front', 'ldCrawl', 'head', 'wide'], light: [0.9, 2.6],
    note: N('Dựng từ mô hình chim sẻ (khác bộ), chỉnh cánh, đuôi và màu lông.',
      'Built from a sparrow model (another order), wings, tail and plumage changed.') },
  // loài chỉ có ảnh: chỉ chọn sân khấu (màu nền, tiếng giọt nước)
};

export const idOfSp = (sp) => (sp.id === 'ca-ham-sat' ? 'song-dunk' : sp.id === 'tiktaalik' ? 'tiktaalik' : PHOTO_ONLY.has(sp.id) || (sp.fossil && !FOSSIL[sp.id]) ? null : LIVE[sp.id] || modelId(sp));
const SET_OF = { 'hang-nong': 'burrow', 'hang-sau': 'cave', 'nuoc-ngam': 'water', 'hoa-thach': 'rock' };

export function planOf(sp) {
  const t = TUNE[sp.id] || {}, F = FOSSIL[sp.id], model = idOfSp(sp), fly = !!t.fly, recon = t.recon || F?.era ? F?.era || 'sea' : null;
  return {
    set: t.set || SET_OF[sp.zone], habitat: t.habitat || null, model, fossil: !!sp.fossil, bone: !!F && sp.id !== 'ca-ham-sat', recon, reconAt: t.reconAt || RECON_AT,
    badge: t.badge, bonePhoto: !!t.bonePhoto, slab: !!t.slab, tiny: !!t.tiny, note: t.note,
    depth: 0, wave: 'none', floor: !fly, seq: t.seq || WALK, clip: t.clip, light: t.light, tint: t.tint,
    // bay/bơi: lơ lửng giữa buồng; còn lại đứng trên nền. Cá, thú quay chếch 3/4 về phía máy
    spot: { x: 0, y: fly ? 2.1 : 0, z: 0, yaw: t.yaw ?? (t.slab ? 0 : sp.id === 'bo-ba-thuy' ? 0.3 : -0.45) }
  };
}
