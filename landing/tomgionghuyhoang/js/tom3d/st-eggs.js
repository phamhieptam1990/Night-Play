// Chùm trứng ôm giữa chân bơi: cam -> nâu -> xám nâu; trứng già thấy chấm mắt.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { patch, rng, lerp } from './shared.js';

export function makeEggs() {
  const fade = { value: 1 }, r = rng(17), N = 620;
  const mat = patch(new THREE.MeshStandardMaterial({ color: 0xf0901c, roughness: 0.22, metalness: 0.05, emissive: 0x3a1a02, envMapIntensity: 1.6 }), fade, { key: 'egg', rim: 0.8 });
  const eyeM = patch(new THREE.MeshStandardMaterial({ color: 0x0c0806, roughness: 0.3 }), fade, { key: 'eye', rim: 0 });
  const eggG = new THREE.IcosahedronGeometry(1, 2);
  const eggs = new THREE.InstancedMesh(eggG, mat, N), eyes = new THREE.InstancedMesh(eggG, eyeM, 130);
  const d = new THREE.Object3D(), tint = new THREE.Color(), list = [];
  // 4 chùm dọc bụng (giữa các đôi chân bơi), trứng xếp sát mặt ngoài của chùm
  for (let i = 0; i < N; i++) {
    const c = i % 4, cz = 0.54 + c * 0.2, cy = -0.27 - c * 0.03 - (c === 3 ? 0.04 : 0);
    const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1), k = 0.72 + r() * 0.34;
    const x = Math.sin(b) * Math.cos(a) * 0.19 * k, y = cy + Math.cos(b) * 0.15 * k, z = cz + Math.sin(b) * Math.sin(a) * 0.14 * k;
    d.position.set(x, y, z); d.scale.setScalar(0.026 + r() * 0.006);
    d.updateMatrix(); eggs.setMatrixAt(i, d.matrix);
    eggs.setColorAt(i, tint.setRGB(0.85 + r() * 0.3, 0.8 + r() * 0.35, 0.8 + r() * 0.3));
    if (x < -0.08) list.push([x - 0.024, y + (r() - 0.5) * 0.02, z]);
  }
  eyes.count = Math.min(130, list.length);
  for (let i = 0; i < eyes.count; i++) {
    d.position.set(...list[i]); d.scale.setScalar(0.0085); d.updateMatrix(); eyes.setMatrixAt(i, d.matrix);
  }
  const group = new THREE.Group();
  group.add(eggs, eyes);
  const orange = new THREE.Color(0xf0901c), brown = new THREE.Color(0x8c4a18), grey = new THREE.Color(0x6e6252);
  return {
    group,
    set(show, age) {
      fade.value = show;
      group.visible = show > 0.01;
      if (age < 0.5) mat.color.copy(orange).lerp(brown, age * 2);
      else mat.color.copy(brown).lerp(grey, age * 2 - 1);
      mat.emissive.setHex(0x3a1a02).multiplyScalar(1 - age * 0.8);
      eyes.visible = age > 0.35;
      group.scale.setScalar(lerp(0.9, 1, show));
    },
  };
}
