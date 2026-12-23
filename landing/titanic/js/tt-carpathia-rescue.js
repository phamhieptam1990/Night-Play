// Cảnh bình minh bên mạn Carpathia (W6): thang dây thả xuống mặt nước, ghế đu (bosun's chair) và túi bạt kéo người lên bằng dây (theo lời khai: trẻ em được kéo lên bằng túi bạt, người yếu
// bằng ghế đu), bóng người đứng dọc lan can nhìn xuống. Chỉ có bóng người đứng, không có cảnh đau thương. Số người ở lan can tăng dần từ ~04:10. Giờ ƯỚC TÍNH, hình dạng minh hoạ.
// Nguồn: US-INQ (Rostron, Cottam, Moore), UK-INQ; ảnh docs/titanic-ref/carpathia-lifeboats.jpg (xuồng cập mạn Carpathia, Wikimedia Commons, phạm vi công cộng).
import * as THREE from 'three';
import { figure } from './tt-crowd-mesh.js';

const T0 = 1690, WL = 2.2, LAD = [-28, -6, 16, 38], SLING = [[-16, 0], [6, 1.9], [27, 3.8]];
export function createRescue({ dm, B, prof, mobile, low }) {
  const g = new THREE.Group(); g.name = 'carp-rescue'; g.visible = false; if (low) return { group: g, update() {} };
  const zr = (x) => B * prof((x + 82.5) / 165) + 0.12, line = [], rungs = [];
  LAD.forEach((x) => { const z = zr(x); line.push(x - 0.3, dm + 1.2, z + 0.2, x - 0.3, WL + 0.2, z + 0.9, x + 0.3, dm + 1.2, z + 0.2, x + 0.3, WL + 0.2, z + 0.9);
    for (let k = 0; k <= 14; k++) { const f = k / 14, y = dm + 1.2 + (WL + 0.2 - dm - 1.2) * f, zz = z + 0.2 + 0.7 * f; rungs.push(x - 0.3, y, zz, x + 0.3, y, zz); } });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(line.concat(rungs), 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#9a8a68', transparent: true, opacity: 0.85 })));
  const mat = new THREE.MeshStandardMaterial({ color: '#4a3f33', roughness: 0.9, emissive: '#2c261e', emissiveIntensity: 0.7 }), bagMat = new THREE.MeshStandardMaterial({ color: '#8b7a55',
    roughness: 0.95, emissive: '#3a3020', emissiveIntensity: 0.6 });
  const slings = SLING.map(([x, kind], i) => {                                                          // [x, 0 ghế đu | >0 túi bạt] — xuống rồi kéo lên, lệch pha nhau
    const m = new THREE.Mesh(kind > 1 ? new THREE.BoxGeometry(0.7, 0.6, 0.5) : new THREE.BoxGeometry(0.55, 0.12, 0.5), kind > 1 ? bagMat : mat), rope = new THREE.BufferGeometry();
    rope.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
    const ln = new THREE.Line(rope, new THREE.LineBasicMaterial({ color: '#cbb98f', transparent: true, opacity: 0.9 }));
    ln.frustumCulled = false; g.add(m, ln); return { m, ln, x, z: zr(x) + 1.2, ph: i * 2.1 };
  });
  const n = mobile ? 18 : 30, sy = [], o = new THREE.Object3D(), nF = Math.floor(n / 3), nM = n - nF;
  for (let i = 0; i < n; i++) { const x = -38 + (i / n) * 90 + Math.sin(i * 7.3) * 1.2; sy.push({ x, z: zr(x) - 0.55 - (i % 2) * 0.5, y: dm + 0.25, ph: i * 1.3, w: i % 3 === 2 ? 1 : 0 }); }
  const body = new THREE.MeshLambertMaterial({ color: '#2a2a2e', emissive: '#1b1712', emissiveIntensity: 0.6 }), seg = mobile ? 6 : 8;
  const imM = new THREE.InstancedMesh(figure('m', seg), body, nM), imF = new THREE.InstancedMesh(figure('f', seg), body, nF); imM.frustumCulled = imF.frustumCulled = false; g.add(imM, imF);
  const tmp = new THREE.Vector3();
  return { group: g, update(T, ts) {
    g.visible = T >= T0 - 2; if (!g.visible) return;
    slings.forEach((s) => {
      const k = 0.5 - 0.5 * Math.cos(ts * 0.35 + s.ph), y = WL + 0.6 + (dm + 1.1 - WL - 0.6) * k, top = dm + 9.5;
      s.m.position.set(s.x, y, s.z + 0.5 * (1 - k));
      s.m.rotation.z = 0.15 * Math.sin(ts + s.ph);
      const a = s.ln.geometry.attributes.position; a.setXYZ(0, s.x, top, zr(s.x) + 0.6); a.setXYZ(1, s.x, y + 0.4, s.z + 0.5 * (1 - k)); a.needsUpdate = true;
    });
    const show = Math.min(1, Math.max(0, (T - T0 - 5) / 50)); let m = 0, f = 0;
    sy.forEach((p, i) => { const on = i < n * show; o.position.copy(tmp.set(p.x, p.y, p.z)); o.rotation.set(0, Math.PI / 2 + 0.2 * Math.sin(ts * 0.3 + p.ph),
      0); const sc = on ? 1 : 0.001; o.scale.setScalar(sc); o.updateMatrix();
      if (p.w) { if (f < imF.count) imF.setMatrixAt(f++, o.matrix); } else if (m < imM.count) imM.setMatrixAt(m++, o.matrix); });
    imM.instanceMatrix.needsUpdate = imF.instanceMatrix.needsUpdate = true;
  } };
}
