// Tấm lá: mặt cong nhỏ (8 tam giác), gốc cuống ở (0,0), dài 1 theo +y; mỗi bản sao chọn một ô atlas (aCell). Gom theo băng độ cao để bật/tắt khi leo.
import { placer } from './util.js';

export const CELL = { broad: 0, lance: 1, heart: 2, vine: 3, clump: 4, blade: 5, dead: 6, litter: 7 };
export function cardGeometry(THREE, cup = 0.22) {
  const g = new THREE.PlaneGeometry(1, 1, 2, 2); g.translate(0, 0.5, 0);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, cup * (x * x * 1.6 - y * y)); n.setXYZ(i, x * 0.5, 0.55, 0.75); }
  return g;
}
export function makeLeafMaterial(THREE, map, color = 0xffffff) {
  const m = new THREE.MeshLambertMaterial({ map, color, side: THREE.DoubleSide, alphaTest: 0.5 }); m.userData.leaf = true; m.userData.cell = true; return m;
}
// gom: add(x, y, z, rx, ry, rz, cỡ, ô, sắc) rồi build() → các InstancedMesh theo băng cao BAND m
export function cardBands(THREE, parent, material, { band = 12, cup } = {}) {
  const list = new Map(), meshes = [], col = new THREE.Color(), set = placer(THREE);
  return {
    add(x, y, z, rx, ry, rz, size, cell, tint) {
      const k = Math.floor(y / band); if (!list.has(k)) list.set(k, []);
      list.get(k).push([x, y, z, rx, ry, rz, size, cell, tint]);
    },
    build() {
      for (const [k, items] of list) {
        const geo = cardGeometry(THREE, cup), cells = new Float32Array(items.length);
        const mesh = new THREE.InstancedMesh(geo, material, items.length);
        items.forEach(([x, y, z, rx, ry, rz, size, cell, tint], i) => {
          set(mesh, i, x, y, z, rx, ry, rz, size); cells[i] = cell; mesh.setColorAt(i, col.setRGB(...(tint || [1, 1, 1])));
        });
        geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 1));
        mesh.computeBoundingSphere(); mesh.userData.band = [k * band - 4, (k + 1) * band + 4]; mesh.userData.full = items.length; parent.add(mesh); meshes.push(mesh);
      }
      return meshes;
    }
  };
}
