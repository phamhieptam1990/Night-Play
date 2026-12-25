// Tôm con cận cảnh (ruột đầy, ruột đứt quãng) và ba tư thế nhỏ để trang tự xếp đàn.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { plGeoK, bend } from './pl-geo.js';
import { glassMat } from './mat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function shoot(K, geo, { rot = [0, 0, 0], W = 2800, H = 1800, boost = 0, points = {}, ...opt }) {
  const { scene } = K.stage(W, H);
  const m = new THREE.Mesh(geo, glassMat(boost));
  m.rotation.set(rot[0], rot[1], rot[2], 'YZX');
  scene.add(m);
  scene.updateMatrixWorld(true);
  const cam = K.camera(W, H, { hw: 1.05, hh: 0.68, pitch: 0.04, target: [0.02, -0.02, 0] });
  const pts = Object.fromEntries(Object.entries(points).map(([k, v]) => [k, m.localToWorld(v.clone())]));
  return K.finish(K.grab(scene, cam), { cam, points: pts, ...opt });
}

// đầu quay trái, hơi xoay cho thấy đủ hai mắt và chân
const SIDE = [0, Math.PI + 0.26, -0.03];
const POINTS = {
  ruot: V(-0.19, 0.047, 0), ruotSau: V(-0.4, 0.015, 0), gan: V(0.215, 0.012, 0.05), mat: V(0.448, 0.052, 0.14),
  chuy: V(0.64, 0.094, 0), rau: V(0.78, 0.172, 0.096), cang: V(0.7, -0.2, 0.16), chan: V(0.17, -0.14, 0.1), duoi: V(-0.7, -0.074, 0),
};

export const items = {
  'pl-lon': async (K) => ({
    'pl-lon': shoot(K, plGeoK({ day: true }), { rot: SIDE, boost: 0.22, points: POINTS, out: 1600, small: 760, moTa: 'Tôm con (PL) cận cảnh, nhìn nghiêng, ruột đầy liền một đường (hình minh hoạ)' }),
  }),
  'pl-ruot-rong': async (K) => ({
    'pl-ruot-rong': shoot(K, plGeoK({ day: false }), { rot: SIDE, boost: 0.22, points: POINTS, out: 1600, small: 760, moTa: 'Tôm con ruột đứt quãng, cùng tư thế để so sánh (hình minh hoạ)' }),
  }),
  'pl-nho': async (K) => {
    const out = {}, base = plGeoK({ day: true, lod: 1 });
    const poses = [[0, [0, Math.PI + 0.2, -0.05]], [0.55, [0.12, Math.PI + 0.75, -0.28]], [-0.45, [-0.08, Math.PI - 0.1, 0.22]]];
    poses.forEach(([k, rot], i) => {
      out[`pl-nho-${i + 1}`] = shoot(K, bend(base, k), { rot, W: 1400, H: 900, boost: 0.35, out: 420, small: 200, kb: 40, kbS: 14,
        moTa: `Tôm con nhỏ, tư thế ${i + 1}, đầu quay trái (để xếp đàn)` });
    });
    return out;
  },
};
