// Khối Rubik 3x3 đang xáo: 27 khối con bo góc, nhãn màu chuẩn, một lớp đang xoay dở.
import * as THREE from 'three';

const COLORS = ['#d5121f', '#ff7300', '#f7f8fa', '#ffd800', '#00a345', '#0a55d6'];   // +x -x +y -y +z -z

function rounded(size, r) {
  const g = new THREE.BoxGeometry(size, size, size, 10, 10, 10), p = g.attributes.position, n = g.attributes.normal;
  const v = new THREE.Vector3(), c = new THREE.Vector3(), h = size / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.set(...v.toArray().map((a) => Math.max(-h, Math.min(h, a))));
    v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
function sticker() {
  const s = new THREE.Shape(), a = 0.4, r = 0.12;
  s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r);
  s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r);
  s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a);
  return new THREE.ShapeGeometry(s, 8);
}
export function buildRubik() {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const all = new THREE.Group(), top = new THREE.Group(); all.add(top);
  const body = new THREE.MeshStandardMaterial({ color: '#10121a', roughness: 0.38 });
  const box = rounded(0.98, 0.11), st = sticker();
  const bag = []; COLORS.forEach((_, i) => { for (let k = 0; k < 9; k++) bag.push(i); });
  bag.sort(() => rnd() - 0.5);
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let n = 0;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const cube = new THREE.Mesh(box, body); cube.position.set(x, y, z);
    dirs.forEach((d) => {
      if (d[0] * x + d[1] * y + d[2] * z !== 1) return;
      const s = new THREE.Mesh(st, new THREE.MeshBasicMaterial({ color: COLORS[bag[n++]], toneMapped: false }));
      s.userData.sticker = true;
      s.position.set(...d).multiplyScalar(0.503); s.lookAt(s.position.clone().multiplyScalar(2)); cube.add(s);
    });
    (y === 1 ? top : all).add(cube);
  }
  top.rotation.y = 0.3;
  return all;
}

// Nhãn giữ đúng sáu màu: chỉ chỉnh độ sáng nhẹ theo hướng mặt (không nhuộm màu đèn).
export function shadeRubik(cube) {
  cube.updateMatrixWorld(true);
  const light = new THREE.Vector3(0.45, 0.6, 0.65).normalize(), n = new THREE.Vector3(), q = new THREE.Quaternion();
  cube.traverse((o) => {
    if (!o.userData.sticker) return;
    n.set(0, 0, 1).applyQuaternion(o.getWorldQuaternion(q));
    o.material.color.multiplyScalar(0.80 + 0.20 * Math.max(n.dot(light), 0));
  });
}
