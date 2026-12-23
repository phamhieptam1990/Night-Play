// Đêm định mệnh: xuồng cứu sinh hạ từ boong thuyền rồi chèo ra xa, mỗi xuồng một đèn nhỏ (nguồn sáng còn lại sau khi điện tắt). Giờ hạ là ƯỚC TÍNH theo lời khai 1912; không vẽ người.
import * as THREE from 'three';
import { glowTexture } from './tt-tex.js';
import { FINAL } from './tt-carpathia.js';

// [số hiệu, mạn (+1 phải/-1 trái), ô trên boong 0..9 từ mũi, giờ hạ (phút từ 00:00 14/4), quãng chèo xa tối đa (m), hướng lệch]
const hash = (n) => { const s = Math.sin(n * 91.7 + 13.3) * 43758.5453; return s - Math.floor(s); };
const RAW = [[7, 1, 4, 1480], [5, 1, 3, 1495], [3, 1, 2, 1500], [1, 1, 0, 1510], [9, 1, 5, 1530], [11, 1, 6, 1535], [13, 1, 7, 1540], [15, 1, 8, 1545], ['C', 1, 1, 1562],
  [6, -1, 3, 1495], [8, -1, 4, 1500], [16, -1, 8, 1520], [14, -1, 7, 1525], [12, -1, 6, 1530], [10, -1, 5, 1555], [4, -1, 2, 1550], [2, -1, 0, 1545], ['D', -1, 1, 1565]];
export const BOATS = RAW.map(([id, side, slot, T], i) => ({ id, side, T, local: new THREE.Vector3(58 - slot * 9.7, 19.5, side * 11.4), far: 70 + 190 * hash(i + 1), ang: (hash(i + 7) - 0.5) * 1.4, i }));
const DUR = 1.3;                                                                   // phút mô phỏng để hạ xuống mặt nước

export function createBoats(app, sink) {
  const n = BOATS.length, geo = new THREE.SphereGeometry(1, 14, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) * (1 - 0.7 * Math.pow(Math.abs(x), 2.3))); }
  geo.computeVertexNormals();
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#e9e4d2', roughness: 0.8, emissive: '#2a2418', emissiveIntensity: 0.6 }), n); im.frustumCulled = false; im.count = 0;
  const lamp = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: glowTexture(), color: '#ffd9a0', size: app.q.mobile ? 5 : 4.2, sizeAttenuation: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  lamp.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); lamp.frustumCulled = false;
  const g = new THREE.Group(); g.add(im, lamp); app.scene.add(g);
  const o = new THREE.Object3D(), a = new THREE.Vector3(), b = new THREE.Vector3(), pos = lamp.geometry.attributes.position, start = BOATS.map(() => new THREE.Vector3());
  const ease = (k) => k * k * (3 - 2 * k);
  return {
    group: g,
    positionOf(i, T, out) {                                                         // vị trí thế giới của xuồng i tại giờ T (hoặc null nếu chưa hạ)
      const B = BOATS[i]; if (T < B.T) return null;
      sink.toWorld(B.local, B.T, start[i]); const lz = B.side * 12.8;
      if (T < B.T + DUR) { const k = ease((T - B.T) / DUR); return out.set(start[i].x, start[i].y + (0.3 - start[i].y) * k, start[i].z + (lz - start[i].z) * k); }
      const d = Math.min(B.far, 66 * (T - B.T - DUR)); out.set(start[i].x + Math.sin(B.ang) * d * 0.8, 0.3, lz + B.side * Math.cos(B.ang) * d);
      const t0 = 1686 + i * 8;                                                       // lúc bình minh các xuồng chèo tới mạn Carpathia (giờ ƯỚC TÍNH), lên tàu rồi rời cảnh
      if (T < t0) return out; if (T > t0 + 50) return null;
      const k = ease(Math.min(1, (T - t0) / 24)); return out.set(out.x + (FINAL.x + ((i % 9) - 4) * 12 - out.x) * k, 0.3, out.z + (FINAL.z - 12 - (i % 2) * 6 - out.z) * k);
    },
    update(T, ts) {
      let c = 0;
      BOATS.forEach((B, i) => {
        if (!this.positionOf(i, T, a)) return;
        const bob = 0.18 * Math.sin(ts * 1.3 + i * 1.7), low = T < B.T + DUR;
        o.position.set(a.x, a.y + bob + (low ? 0 : 0), a.z); o.rotation.set(0.05 * Math.sin(ts * 0.9 + i), B.side * -0.3 + (low ? 0 : B.ang), 0.04 * Math.cos(ts * 1.1 + i)); o.scale.set(4.55, 1.05, 1.3); o.updateMatrix(); im.setMatrixAt(c, o.matrix);
        pos.setXYZ(c, a.x, a.y + bob + 1.6, a.z); c++;
      });
      im.count = c; im.instanceMatrix.needsUpdate = true; pos.needsUpdate = true; lamp.geometry.setDrawRange(0, c); g.visible = c > 0;
    },
    reset() { im.count = 0; g.visible = false; }, dispose() { app.scene.remove(g); geo.dispose(); }, b
  };
}
