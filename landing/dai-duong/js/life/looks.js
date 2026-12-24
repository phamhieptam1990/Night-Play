// Chất da theo loài (đọc bởi look/patch): mat = [bóng ướt, viền sáng, tán xạ mềm, trong mờ]; desat = khử màu ảnh; mottle = loang đốm; tint = nhuộm.
import { lookOf } from '../look/patch.js';

const BASE = { mat: [0.6, 1, 0.2, 0] };
const PENGUIN = { mat: [0.45, 3.2, 0.25, 0] };
const PALE = { mat: [0.1, 2.3, 0.95, 0], mottle: 0.09, sss: 0.2 };   // cá ốc (màu nằm sẵn ở đỉnh): da mềm không bóng, trong mờ
export const LOOKS = {
  sua: { mat: [0.3, 1.4, 0.7, 1], desat: 0.2 },
  'bach-tuoc-dumbo': { mat: [0.15, 1.3, 0.9, 0], tint: [0.74, 0.55, 0.52], mottle: 0.12, sss: 0.1 },
  'bo-bien': { mat: [0.25, 0.8, 0.4, 0], desat: 0.55, tint: [1.02, 0.94, 0.86], mottle: 0.16 },
  'muc-ma-ca-rong': { mat: [0.45, 3, 0.6, 0], desat: 0.15, tint: [1.1, 0.42, 0.4], mottle: 0.25 },
  'muc-khong-lo': { mat: [0.45, 5, 0.6, 0], desat: 0.18, mottle: 0.5, tint: [1.05, 0.9, 0.9] },
  'chim-canh-cut-hoang-de': PENGUIN, 'chim-canh-cut-adelie': PENGUIN, 'chim-canh-cut-chau-phi': PENGUIN,
  'ca-ba-chan': { mat: [0.35, 0.7, 0.5, 0], desat: 0.9, tint: [0.66, 0.6, 0.55], mottle: 0.14 },
  'ca-oc-mariana': PALE, 'ca-oc-kermadec': PALE,
  'ca-nha-tang': { mat: [0.35, 1.6, 0.3, 0], mottle: 0.2 }
};
export function applyLook(THREE, material, id) {
  const l = LOOKS[id] || BASE, L = lookOf(THREE, material);
  L.mat.set(...l.mat); L.fx.set(l.desat || 0, l.mottle || 0, 0); L.tint.set(...(l.tint || [1, 1, 1])); L.sss.value = l.sss || 0;
}
