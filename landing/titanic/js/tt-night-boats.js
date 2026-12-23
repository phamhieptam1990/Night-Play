// Đêm định mệnh: xuồng cứu sinh hạ từ boong thuyền theo GIỜ GHI NHẬN (tt-night-boats-data.js: 14 xuồng gỗ, 2 cutter, 4 xuồng gấp Engelhardt A-D), chèo ra xa, mỗi xuồng một đèn nhỏ.
// Không vẽ người. A và B trôi khỏi nóc nhà sĩ quan lúc tàu chìm (B úp). Bình minh các xuồng chèo tới mạn Carpathia theo thứ tự ƯỚC TÍNH (xuồng 2 đầu tiên ~04:10, xuồng 12 cuối ~08:30).
import * as THREE from 'three';
import { glowTexture } from './tt-tex.js';
import { FINAL } from './tt-carpathia.js';
import { BOAT_DATA, LEN, arriveAt, DUR, slotXZ, stateAt } from './tt-night-boats-data.js';
export { ARRIVE_ORDER, stateAt } from './tt-night-boats-data.js';

const hash = (n) => { const s = Math.sin(n * 91.7 + 13.3) * 43758.5453; return s - Math.floor(s); };
export const BOATS = BOAT_DATA.map((b, i) => ({ ...b, local: new THREE.Vector3(slotXZ(b)[0], b.roof ? 22.2 : 19.5, slotXZ(b)[1]), far: 70 + 190 * hash(i + 1), ang: (hash(i + 7) - 0.5) * 1.4, i,
  len: LEN[b.type], arrive: arriveAt(b.id) }));
const TINT = { boat: '#e9e4d2', cutter: '#d9d2bc', collapsible: '#cfc9b4' };

export function createBoats(app, sink) {
  const n = BOATS.length, geo = new THREE.SphereGeometry(1, 14, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) * (1 - 0.7 * Math.pow(Math.abs(x), 2.3))); }
  geo.computeVertexNormals();
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, emissive: '#2a2418', emissiveIntensity: 0.6 }), n); im.frustumCulled = false; im.count = 0;
  BOATS.forEach((b, i) => im.setColorAt(i, new THREE.Color(TINT[b.type])));
  const lamp = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: glowTexture(), color: '#ffd9a0', size: app.q.mobile ? 5 : 4.2,
    sizeAttenuation: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  lamp.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); lamp.frustumCulled = false;
  const g = new THREE.Group(); g.add(im, lamp); app.scene.add(g);
  const o = new THREE.Object3D(), a = new THREE.Vector3(), pos = lamp.geometry.attributes.position, start = BOATS.map(() => new THREE.Vector3());
  const ease = (k) => k * k * (3 - 2 * k);
  return {
    group: g,
    positionOf(i, T, out) {                                                         // vị trí thế giới của xuồng i tại giờ T (hoặc null nếu chưa hạ / đã lên Carpathia)
      const B = BOATS[i]; if (T < B.T) return null;
      sink.toWorld(B.local, B.T, start[i]); const lz = B.side * 12.8, dur = B.roof ? 0.5 : DUR;
      if (T < B.T + dur) { const k = ease((T - B.T) / dur); return out.set(start[i].x, start[i].y + (0.3 - start[i].y) * k, start[i].z + (lz - start[i].z) * k); }
      const d = Math.min(B.far, 66 * (T - B.T - dur)); out.set(start[i].x + Math.sin(B.ang) * d * 0.8, 0.3, lz + B.side * Math.cos(B.ang) * d);
      const t0 = B.arrive; if (t0 == null || T < t0) return out; if (T > t0 + 50) return null;
      const k = ease(Math.min(1, (T - t0) / 24)); return out.set(out.x + (FINAL.x + ((i % 9) - 4) * 12 - out.x) * k, 0.3, out.z + (FINAL.z - 12 - (i % 2) * 6 - out.z) * k);
    },
    update(T, ts) {
      let c = 0;
      BOATS.forEach((B, i) => {
        if (!this.positionOf(i, T, a)) return;
        const bob = 0.18 * Math.sin(ts * 1.3 + i * 1.7), low = T < B.T + (B.roof ? 0.5 : DUR), up = B.id === 'B' ? Math.PI : 0;
        o.position.set(a.x, a.y + bob, a.z); o.rotation.set(0.05 * Math.sin(ts * 0.9 + i), B.side * -0.3 + (low ? 0 : B.ang), 0.04 * Math.cos(ts * 1.1 + i) + up);
        o.scale.set(B.len / 2, B.type === 'collapsible' ? 0.8 : 1.05, 1.3); o.updateMatrix(); im.setMatrixAt(c, o.matrix); im.setColorAt(c, TINT_C[B.type]);
        pos.setXYZ(c, a.x, a.y + bob + 1.6, a.z); c++;
      });
      im.count = c; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; pos.needsUpdate = true; lamp.geometry.setDrawRange(0, c); g.visible = c > 0;
    },
    reset() { im.count = 0; g.visible = false; }, dispose() { app.scene.remove(g); geo.dispose(); }
  };
}
const TINT_C = Object.fromEntries(Object.entries(TINT).map(([k, v]) => [k, new THREE.Color(v)]));
