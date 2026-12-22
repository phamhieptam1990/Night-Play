// Chi tiết thủ tục theo số đo công bố (ước tính): 3 chân vịt (2 cánh bên 3 lá ~7,2 m, giữa 4 lá ~5 m), bánh lái ~23,8 m cao, neo mũi. mode 'clean' = đồng bóng 1912, 'wreck' = xỉn, rêu đồng, gỉ.
import { rustMat } from './tt-wreck-mat.js';

export function propeller(THREE, R, blades, mat) {
  const g = new THREE.Group(), hub = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.13, R * 0.1, R * 0.34, 10).rotateZ(Math.PI / 2), mat); g.add(hub);
  for (let i = 0; i < blades; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(R * 0.05, R * 0.86, R * 0.3), mat); b.geometry.translate(0, R * 0.5, 0); b.geometry.rotateY(0.62);          // lá cánh vặn (độ nghiêng bước)
    b.rotation.x = (i / blades) * Math.PI * 2; g.add(b);
  }
  return g;
}
export function buildProps(THREE, mode) {
  const g = new THREE.Group(), wreck = mode === 'wreck';
  const bronze = wreck ? rustMat(THREE, { color: new THREE.Color('#9a8a60') }, { brass: true }) : new THREE.MeshStandardMaterial({ color: '#c79a4a', metalness: 0.85, roughness: 0.28 });
  const steel = wreck ? rustMat(THREE, { color: new THREE.Color('#888') }, { holes: false }) : new THREE.MeshStandardMaterial({ color: '#4a4f58', roughness: 0.6, metalness: 0.4 });
  [[-121.5, -6.3, -10.7, 3.58, 3], [-121.5, -6.3, 10.7, 3.58, 3], [-128, -6.4, 0, 2.5, 4]].forEach(([x, y, z, R, n], i) => { const p = propeller(THREE, R, n, bronze); p.position.set(x, y, z);
    p.rotation.x = i * 0.7; g.add(p); });
  const rud = new THREE.Mesh(new THREE.BoxGeometry(4.4, 23.8, 0.62), steel); rud.position.set(-135.6, 1.4, 0); rud.rotation.y = wreck ? 0.05 : 0; g.add(rud);
  const anchor = new THREE.Group(), sh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 5.6, 0.38), steel); anchor.add(sh);
  [-1, 1].forEach((s) => { const a = new THREE.Mesh(new THREE.BoxGeometry(0.34, 2.6, 0.5), steel); a.position.set(s * 1.05, -2.5, 0); a.rotation.z = s * 0.95; anchor.add(a); });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 6, 12), steel); ring.position.y = 2.9; anchor.add(ring);
  anchor.position.set(118, 5.5, -7.6); anchor.rotation.set(0.15, 0.3, 0.12); anchor.name = 'anchor'; g.userData.anchor = anchor; g.add(anchor);
  return g;
}
