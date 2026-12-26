// Chặng 4: tôm con đóng bao bơm oxy, xếp thùng xốp, xe chờ đi. Sớm mai bên bờ kênh; bao tôm là chủ thể.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, patch, smooth } from './shared.js';
import { makeBag, labelTexture } from './bag.js';
import { makeTruck } from './truck.js';
import { shadow, grass, rbox } from './props.js';
import { backdrop } from './backdrop.js';
import { makeYard } from './yard.js';

const G = -1.55, HAZE = [12, 40];

function foamBox(fade) {
  const g = new THREE.Group();
  const foam = patch(new THREE.MeshStandardMaterial({ color: 0xd9d5c6, roughness: 0.82, emissive: 0x16120c }), fade, { key: 'foam2', rim: 0.2, caustic: 0 });
  const add = (w, h, d, x, y, z) => { const m = new THREE.Mesh(rbox(w, h, d, 0.035), foam); m.position.set(x, y, z); g.add(m); return m; };
  add(1.34, 0.1, 0.86, 0, 0.05, 0);
  for (const z of [0.39, -0.39]) add(1.34, 0.42, 0.09, 0, 0.31, z);
  for (const x of [0.625, -0.625]) add(0.09, 0.42, 0.7, x, 0.31, 0);
  const lid = add(1.4, 0.09, 0.9, 0.9, 0.39, -0.05);
  lid.rotation.z = 1.18;
  return g;
}

export function* makeTransport(fade) {
  const group = new THREE.Group();
  group.add(makeYard(fade, G), yield* backdrop(fade, G, -15.5));

  const truck = makeTruck(fade);
  yield;
  const tShadow = shadow(4.6, 2.4, fade, 0.6);
  group.add(truck.group, tShadow);

  // bao chính và bóng phản chiếu trên nền ướt
  const print = labelTexture();
  const big = makeBag(fade, 190, 5, 0, print), mirrorFade = { value: 0 };
  big.group.position.set(-0.3, G + 0.01, 0.55);
  big.group.scale.setScalar(1.5);
  yield;
  const mirror = makeBag(mirrorFade, 60, 5, 0, print);
  mirror.group.position.copy(big.group.position);
  mirror.group.scale.set(1.5, -1.0, 1.5);
  mirror.group.traverse((o) => { if (o.material) { o.material.depthTest = false; o.material.depthWrite = false; } });
  mirror.depth.visible = false;
  yield;
  const fbox = foamBox(fade);
  fbox.rotation.y = -0.34;
  const small = [];
  for (const seed of [8, 9, 10, 11, 12]) { yield; small.push(makeBag(fade, 30, seed, 0.3, print)); }
  small.forEach((b, i) => {
    b.group.scale.set(0.45, 0.56 + (i % 3) * 0.03, 0.45);
    b.group.position.set((i - 2) * 0.23, 0.1, i % 2 ? -0.16 : 0.14);
    b.group.rotation.set((i % 2 ? -1 : 1) * 0.05, i * 1.9, (i - 2) * -0.05);
    fbox.add(b.group);
  });
  const s1 = shadow(2.0, 1.5, fade, 0.5), s2 = shadow(2.1, 1.6, fade);
  s1.position.set(-0.3, G + 0.006, 0.55);
  group.add(s2, s1, mirror.group, big.group, fbox);

  yield;
  const tufts = [[-7, -6.8], [-4.2, -7], [-2, -6.9], [1.5, -7.1], [3.8, -6.8], [6.5, -7], [9, -6.7], [-10, -7]];
  group.add(grass(tufts.map(([x, z]) => [x - 0.8, x + 0.8, z - 0.25, z + 0.2, G]), 1100, fade, HAZE));

  return {
    group,
    update(dt, p, show, portrait) {
      const t = U.uTime.value;
      // xe lùi xa phía sau, chạy vào rồi dừng; màn dọc đỗ hẳn sang phải để không chồng sau bao
      const come = 1 - smooth(3.35, 4.1, p);
      const x = (portrait ? 2.25 : 2.1) + come * 6;
      truck.group.position.set(x, G, portrait ? -6.6 : -5.6);
      truck.group.scale.setScalar(portrait ? 0.85 : 1);
      for (const w of truck.wheels) w.rotation.z = -x / 0.36;
      truck.body.position.y = Math.sin(t * 17) * 0.006 * (1 + come * 2) + Math.sin(t * 2.1) * 0.004;
      tShadow.position.set(x, G + 0.008, truck.group.position.z);
      fbox.position.set(portrait ? 0.85 : 1.25, G, portrait ? -0.9 : -0.35);
      s2.position.set(fbox.position.x, G + 0.004, fbox.position.z);
      mirrorFade.value = fade.value * 0.16;
      big.update(); mirror.update(); small.forEach((b) => b.update());
      big.group.rotation.y = mirror.group.rotation.y = Math.sin(t * 0.3) * 0.12;
    },
  };
}
