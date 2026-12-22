// Nạp mô hình RMS Titanic thật (glb nén meshopt, ghi nguồn ở nguon/): bậc xa cho điện thoại, bậc gần cho máy mạnh; lỗi/offline thì giữ tàu thủ tục.
// Hệ trục khớp tàu thủ tục: 1 đơn vị = 1 m, mực nước y = 0, mũi ở +x. Cửa sổ ('lights') phát sáng theo Ngày/Hoàng hôn/Đêm qua danh sách `lit`.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';
import { detailHull } from './tt-hull-detail.js';

const BASE = new URL('../models/', import.meta.url).href;
const SIZES = { 'hull-far': 330, 'hull-near': 710, 'boats-near': 260, 'rig-near': 80 };       // KB, để tính thanh tiến độ
const FILES = (near) => (near ? ['hull-near', 'boats-near', 'rig-near'] : ['hull-far']);

export function wantNear(q, qs) {
  const f = qs.get('lod'); if (f) return f === 'near';
  return !q.mobile && (navigator.hardwareConcurrency || 4) >= 6;
}
function load(loader, name, onBytes) {
  return new Promise((ok, no) => {
    let last = 0;
    loader.load(BASE + name + '.glb', ok, (e) => { if (e.total || e.loaded) { onBytes(e.loaded - last); last = e.loaded; } }, no);
  });
}
function tune(root, lit, q) {
  const wins = new Set();
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = true; o.matrixAutoUpdate = false; o.updateMatrix();
    const m = o.material; if (!m) return;
    if (m.name === 'lights') { m.emissive.set('#ffa44a'); m.emissiveIntensity = 0; wins.add(m); }
    if (m.map) m.map.anisotropy = q.mobile ? 2 : 8;
    m.envMapIntensity = 0;
  });
  wins.forEach((mat) => lit.push({ mat, k: 2.6 }));
  detailHull(root, q);
}
export async function loadShipModel(q, lit, near, onProgress) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), names = FILES(near), total = names.reduce((a, n) => a + SIZES[n], 0) * 1024;
  let got = 0; const bump = (d) => { got += d; onProgress && onProgress(Math.min(1, got / total)); };
  const [meta, ...gl] = await Promise.all([fetch(BASE + 'ship-meta.json').then((r) => r.json()), ...names.map((n) => load(loader, n, bump))]);
  const group = new THREE.Group(); group.name = 'titanic-model';
  gl.forEach((g) => group.add(g.scene));
  tune(group, lit, q); onProgress && onProgress(1);
  return { group, funnelTops: meta.funnelTops };
}
