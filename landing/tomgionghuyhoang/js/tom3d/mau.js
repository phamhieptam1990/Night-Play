// Bốn bộ màu nước của phim (PLAN §14). Mọi giá trị màu theo bộ nằm ở đây.
// Chỉ đổi nước, tia nắng, sương, đáy, nền đậm; tôm, trứng, bao, chữ in, cảnh trên bờ giữ màu thật.
import * as THREE from '/vu-tru/lib/three.module.min.js';

// màu nước: [sâu (= --sau), giữa, trên, sát mặt]; số 0..1 theo sRGB
const sau = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
export const BO_MAU = {
  duong: {
    uSau: sau('#06203d'), uMid: [0.035, 0.225, 0.43], uUp: [0.11, 0.40, 0.66], uTop: [0.42, 0.66, 0.84],
    uRay: [0.72, 0.86, 1.0], uGlow: [0.30, 0.46, 0.62], uLineCol: [0.64, 0.82, 0.96],
    uRimLo: [0.05, 0.20, 0.40], uGlassLo: [0.56, 0.76, 1.0], uGlassHi: [0.94, 0.97, 1.0], uMote: [0.80, 0.90, 1.0],
    uBed: [0.55, 0.80, 1.45], uPondFar: [0.52, 0.66, 0.74], uPondNear: [0.12, 0.33, 0.44], uPondTop: [0.20, 0.45, 0.56], uPondMid: [0.05, 0.21, 0.31],
    rim: 0x9fd0ff, sky: 0xc4ddf5, gnd: 0x0a1626,
  },
  ngoc: {
    uSau: sau('#04262e'), uMid: [0.020, 0.255, 0.29], uUp: [0.07, 0.45, 0.46], uTop: [0.40, 0.70, 0.66],
    uRay: [0.70, 0.95, 0.90], uGlow: [0.28, 0.52, 0.46], uLineCol: [0.62, 0.90, 0.86],
    uRimLo: [0.04, 0.33, 0.36], uGlassLo: [0.55, 0.85, 0.85], uGlassHi: [0.94, 1.0, 0.95], uMote: [0.78, 0.95, 0.90],
    uBed: [0.65, 0.98, 1.2], uPondFar: [0.55, 0.68, 0.66], uPondNear: [0.11, 0.36, 0.36], uPondTop: [0.20, 0.47, 0.45], uPondMid: [0.05, 0.23, 0.23],
    rim: 0x8fe8e0, sky: 0xbfe6e2, gnd: 0x08191a,
  },
  la: {
    uSau: sau('#06251c'), uMid: [0.035, 0.27, 0.20], uUp: [0.15, 0.45, 0.31], uTop: [0.46, 0.62, 0.36],
    uRay: [0.70, 0.66, 0.32], uGlow: [0.40, 0.37, 0.15], uLineCol: [0.55, 0.66, 0.46],
    uRimLo: [0.05, 0.34, 0.27], uGlassLo: [0.55, 0.85, 0.66], uGlassHi: [1.0, 0.95, 0.62], uMote: [0.84, 0.92, 0.66],
    uBed: [1, 1, 1], uPondFar: [0.55, 0.66, 0.60], uPondNear: [0.13, 0.36, 0.31], uPondTop: [0.22, 0.47, 0.38], uPondMid: [0.055, 0.225, 0.185],
    rim: 0x8fe8c8, sky: 0xbfe6c8, gnd: 0x0c1a12,
  },
  dem: {
    uSau: sau('#0a1a2f'), uMid: [0.065, 0.16, 0.29], uUp: [0.15, 0.28, 0.46], uTop: [0.42, 0.40, 0.50],
    uRay: [1.0, 0.72, 0.60], uGlow: [0.52, 0.28, 0.22], uLineCol: [0.86, 0.68, 0.68],
    uRimLo: [0.22, 0.16, 0.30], uGlassLo: [0.66, 0.70, 0.95], uGlassHi: [1.0, 0.88, 0.80], uMote: [0.95, 0.84, 0.82],
    uBed: [0.90, 0.80, 1.2], uPondFar: [0.60, 0.60, 0.68], uPondNear: [0.14, 0.29, 0.41], uPondTop: [0.22, 0.40, 0.52], uPondMid: [0.06, 0.18, 0.29],
    rim: 0xffb09a, sky: 0xc9cfe6, gnd: 0x121422,
  },
};
export const MAC_DINH = 'duong';
export const chuanMau = (id) => (Object.hasOwn(BO_MAU, id) ? id : MAC_DINH);
const TEN = Object.keys(BO_MAU[MAC_DINH]).filter((k) => k[0] === 'u');
const DEN = ['rim', 'sky', 'gnd'];

/** uniform màu cho shader, gộp vào U */
export const uniformMau = () => Object.fromEntries(TEN.map((k) => [k, { value: new THREE.Vector3(...BO_MAU[MAC_DINH][k]) }]));

/** chuyển màu mềm: set(id) rồi gọi step(dt) mỗi khung; den = { rim, sky, gnd } (THREE.Color) được đổi theo */
export function makeDoiMau(U) {
  const den = Object.fromEntries(DEN.map((k) => [k, new THREE.Color()]));
  const from = {}, to = new THREE.Vector3(), toC = new THREE.Color();
  let id = MAC_DINH, t = 1;
  const apply = (k) => {
    const c = BO_MAU[id];
    for (const n of TEN) U[n].value.lerpVectors(from[n], to.set(...c[n]), k);
    for (const n of DEN) den[n].lerpColors(from[n], toC.set(c[n]), k);
  };
  return {
    den,
    set(next, ngay) {
      id = chuanMau(next);
      for (const n of TEN) from[n] = U[n].value.clone();
      for (const n of DEN) from[n] = den[n].clone();
      t = ngay ? 1 : 0;
      if (ngay) apply(1);
    },
    step(dt) {
      if (t >= 1) return;
      t = Math.min(1, t + dt / 0.5);
      apply(t * t * (3 - 2 * t));
    },
  };
}
