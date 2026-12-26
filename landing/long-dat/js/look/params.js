// Ánh sáng/không khí theo độ cao máy quay: mỗi tầng một mốc, chuyển mượt ở ranh giới; dưới mặt hồ đổi sang xanh ngọc.
import { ZH } from '../ld-zones.js';
import { WL } from '../env/shape.js';

const L = [
  // hang nông: đất ấm, còn ánh trời
  { fog: 0x1a0f07, dens: 0.022, hemiS: 0xffdcae, hemiG: 0x2a1608, hemi: 0.75, lamp: 2.6, col: 0xffdcaa, expo: 1.05, bloom: 0.55 },
  // hang sâu: gần như đen, ấm quanh đèn
  { fog: 0x0a0809, dens: 0.028, hemiS: 0x8f9ab8, hemiG: 0x1a100a, hemi: 0.45, lamp: 3.6, col: 0xffdfb0, expo: 1.1, bloom: 0.75 },
  // mặt hồ
  { fog: 0x04181a, dens: 0.022, hemiS: 0x86d8cc, hemiG: 0x08201e, hemi: 0.6, lamp: 3.4, col: 0xeaf6d8, expo: 1.1, bloom: 0.75 },
  // cột đá hoá thạch
  { fog: 0x120c08, dens: 0.018, hemiS: 0xffe0bd, hemiG: 0x2a1a10, hemi: 0.6, lamp: 3.0, col: 0xffd9a0, expo: 1.05, bloom: 0.5 }
];
const UNDER = { fog: 0x06393a, dens: 0.052, hemiS: 0x74f0d8, hemiG: 0x06302c, hemi: 1.05, lamp: 2.8, col: 0xd8ffe6, expo: 1.1, bloom: 1.0 };
const COLORS = ['fog', 'hemiS', 'hemiG', 'col'];
const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export function makeParams(THREE) {
  const conv = (o) => {
    const c = { ...o };
    for (const k of COLORS) c[k] = new THREE.Color(o[k]);
    return c;
  };
  const layers = L.map(conv), under = conv(UNDER), out = conv(L[0]);
  const lerp = (a, b, k) => {
    for (const key of Object.keys(out)) {
      if (COLORS.includes(key)) out[key].copy(a[key]).lerp(b[key], k);
      else out[key] = a[key] + (b[key] - a[key]) * k;
    }
  };
  return (camY) => {
    const d = -camY;
    const i = Math.min(2, Math.max(0, Math.floor((d - ZH + 2) / ZH)));
    lerp(layers[i], layers[i + 1], sm((i + 1) * ZH - 2, (i + 1) * ZH + 1.5, d));
    const water = sm(WL + 0.6, WL - 1.4, camY) * sm(-3 * ZH + 0.5, -3 * ZH + 2.5, camY);
    if (water > 0) lerp({ ...out, fog: out.fog.clone(), hemiS: out.hemiS.clone(), hemiG: out.hemiG.clone(), col: out.col.clone() }, under, water);
    out.water = water;
    return out;
  };
}
