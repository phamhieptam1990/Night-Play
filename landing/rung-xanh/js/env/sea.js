// Tầng vượt tán: biển ngọn cây (một chỏm lá dùng chung, rải tới chân trời), thảm lá tối bên dưới và vài cây vượt tán.
import { rng, placer, noise } from './util.js';
import { cardGeometry, CELL } from './cards.js';

function crown(THREE, R, n) {
  const base = cardGeometry(THREE, 0.2), P = [], N = [], UV = [], I = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1);
  const v = new THREE.Vector3(), dir = new THREE.Vector3(), at = new THREE.Vector3(), s = new THREE.Vector3(), roll = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, t = (i + 0.5) / n, el = Math.acos(1 - t * 1.05);       // chỏm cầu dẹt
    dir.set(Math.sin(el) * Math.cos(a), Math.cos(el), Math.sin(el) * Math.sin(a));
    q.setFromUnitVectors(up, dir).multiply(roll.setFromAxisAngle(up, R(0, 6.28)));
    const k = R(0.5, 0.75); at.set(dir.x, dir.y * 0.6, dir.z).multiplyScalar(R(0.8, 1));
    m.compose(at.sub(v.set(0, k * 0.5, 0).applyQuaternion(q)), q, s.setScalar(k));
    const b = P.length / 3, p = base.attributes.position, uv = base.attributes.uv, cell = i % 4 === 0 ? CELL.broad : CELL.clump;
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(m); P.push(v.x, v.y, v.z); N.push(dir.x, dir.y + 0.25, dir.z);
      UV.push((uv.getX(j) + (cell % 4)) / 4, (uv.getY(j) + 1 - Math.floor(cell / 4)) / 2);
    }
    for (const x of base.index.array) I.push(b + x);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return g;
}

export function createSea(THREE, scene, A, quality) {
  const mob = quality.mobile, R = rng(9), set = placer(THREE), col = new THREE.Color(), group = new THREE.Group(); scene.add(group);
  const mat = new THREE.MeshLambertMaterial({ map: A.leaves, side: THREE.DoubleSide, alphaTest: 0.45, emissive: 0x000000 }); mat.userData.leaf = true;
  const NA = mob ? 70 : 150, NB = mob ? 170 : 420;
  const near = new THREE.InstancedMesh(crown(THREE, R, 34), mat, NA), far = new THREE.InstancedMesh(crown(THREE, R, 11), mat, NB);
  const fill = (im, n, zmin, zmax, hmin, hmax) => {
    for (let i = 0; i < n; i++) {
      const z = -(zmin + (zmax - zmin) * Math.pow(R(), 1.3)), x = R(-1, 1) * (10 - z * 0.85), k = R(2, 4.6) * (z < -45 ? 1.5 : 1);
      const y = hmin + noise(x * 0.09, z * 0.09) * (hmax - hmin) + (R() < 0.05 ? R(2, 5) : 0);
      set(im, i, x, y, z, R(-0.1, 0.1), R(0, 6.28), R(-0.1, 0.1), k, k * R(0.7, 1.1), k);
      im.setColorAt(i, col.setRGB(R(0.55, 1.25), R(0.75, 1.15), R(0.45, 0.8)));
    }
    im.computeBoundingSphere(); im.userData.full = n; group.add(im);
  };
  fill(near, NA, 7, 30, 27, 34); fill(far, NB, 30, 150, 24, 35);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 220).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x1f3a1a }));
  floor.position.set(0, 24, -115); group.add(floor);
  return { group, meshes: [near, far] };
}
