// Hậu cảnh đáy sông: rong lá dài có gân uốn theo dòng (thưa, lùi vào sương) và đáy bùn.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, patch, rng } from './shared.js';
import { bladeTex, mudTex } from './tex.js';

function bladeGeo() {
  const g = new THREE.PlaneGeometry(0.2, 4, 3, 24);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), k = (p.getY(i) + 2) / 4;
    const tw = k * 2.6;   // lá xoắn dần
    p.setXYZ(i, x * Math.cos(tw) + 0.7 * k * k, k * 4 - 0.25 * k * k * k, x * Math.sin(tw) + Math.abs(x) * 0.3);
  }
  g.computeVertexNormals();
  return g;
}

/* chiTrai (trang Bệnh): bỏ rong phía phải để không chạy sau chữ */
export function makeScenery(fade, chiTrai) {
  const group = new THREE.Group(), r = rng(31);
  const map = bladeTex();
  const mat = patch(new THREE.MeshStandardMaterial({
    map, alphaTest: 0.5, roughness: 0.7, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.1,
  }), fade, {
    key: 'weed', rim: 0.18, uniforms: { uT: U.uTime },
    vsHead: 'uniform float uT;\n',
    vsMain: `{ float k = clamp(transformed.y/4., 0., 1.); float ph = instanceMatrix[3].x*1.7 + instanceMatrix[3].z;
      float w = sin(uT*.9 + ph - transformed.y*1.5);
      transformed.x += (w*.20 + .55 + sin(uT*.31+ph)*.18) * k*k; transformed.z += cos(uT*.7+ph - transformed.y) * .16 * k; }`,
  });
  // cụm: [x, y gốc, z, số lá, cao]
  const clumps = [[-6.5, -4.3, -7, 9, 1.15], [-3.6, -4.6, -12, 11, 0.95], [6.4, -4.4, -8.5, 10, 1.25], [3.4, -4.7, -14, 9, 1.1], [9, -4.2, -13, 8, 1.3], [-9.5, -4.4, -13, 8, 1.2], [-2.6, -4.6, -8, 5, 0.6], [2.3, -4.7, -9.5, 4, 0.55]].filter((c) => !chiTrai || c[0] < 0);
  const inst = new THREE.InstancedMesh(bladeGeo(), mat, clumps.reduce((s, c) => s + c[3], 0));
  const d = new THREE.Object3D(), tint = new THREE.Color();
  let i = 0;
  for (const [x, y, z, n, hk] of clumps) {
    for (let k = 0; k < n; k++) {
      d.position.set(x + (r() - 0.5) * 1.1, y + (r() - 0.5) * 0.3, z + (r() - 0.5) * 1.4);
      d.rotation.set((r() - 0.5) * 0.25, (r() - 0.5) * 1.6, (r() - 0.5) * 0.4);
      d.scale.set(0.7 + r() * 0.7, hk * (0.4 + r() * 0.8), 1);
      d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
      inst.setColorAt(i++, tint.setScalar(0.45 + r() * 0.6));
    }
  }
  inst.frustumCulled = false;
  group.add(inst);

  const bedG = new THREE.PlaneGeometry(70, 46, 120, 80).rotateX(-Math.PI / 2);
  const p = bedG.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j), z = p.getZ(j);
    p.setY(j, Math.sin(x * 0.55 + Math.sin(z * 0.4)) * 0.3 + Math.sin(z * 0.9 + x * 0.3) * 0.18 + Math.sin(x * 2.3 + z * 1.9) * 0.06);
  }
  bedG.computeVertexNormals();
  const mud = mudTex();
  mud.repeat.set(14, 9);
  const bed = new THREE.Mesh(bedG, patch(new THREE.MeshStandardMaterial({ map: mud, bumpMap: mud, bumpScale: 2.5, roughness: 0.95, color: 0x767a60 }), fade, { key: 'bed', rim: 0, caustic: 0.5, tint: true }));
  bed.position.set(0, -4.6, -10);
  group.add(bed);
  return group;
}
