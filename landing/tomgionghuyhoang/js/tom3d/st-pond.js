// Chặng 5: ao cắt lớp: bờ đất, bùn đáy, mặt nước, quạt nước, giá thể; bao còn buộc miệng thả nổi (ngâm 15–20 phút),
// vài đàn tôm con thả trước đó ở gần đáy và giá thể.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { U, patch, rng, smooth, lerp } from './shared.js';
import { makeBag, labelTexture } from './bag.js';
import { makeFry } from './pond-fry.js';
import { grass } from './props.js';
import { backdrop } from './backdrop.js';
import { branch } from './st-pl.js';
import { makePaddle } from './paddle.js';
import { terrain, section, waterTop, pebbles, height, profile, BOTTOM } from './pond-land.js';

const HAZE = [9, 22];
const FLOAT = 0.42;   // phần đáy bao chìm dưới mặt nước (theo chiều cao riêng của bao, cao 1,3)

function brushPile(fade) {
  const group = new THREE.Group(), r = rng(83);
  const wood = patch(new THREE.MeshStandardMaterial({ color: 0x6a4a22, roughness: 0.85, emissive: 0x0c0702 }), fade, { key: 'wood', rim: 0.6, caustic: 0.9 });
  for (const [cx, cz] of [[-1.15, -0.45], [1.2, -0.8], [0.2, -2.2]]) {
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.28, len = 0.45 + r() * 0.45, base = [cx + (r() - 0.5) * 0.2, BOTTOM - 0.1, cz + (r() - 0.5) * 0.2];
      const mid = [base[0] + Math.cos(a) * len * 0.3, base[1] + len * 0.55, base[2] + Math.sin(a) * len * 0.2];
      group.add(branch([base, mid, [base[0] + Math.cos(a) * len * 0.8, base[1] + len * (0.65 + r() * 0.45), base[2] + Math.sin(a) * len * 0.4]], 0.03, wood).mesh);
    }
  }
  return group;
}

export function* makePond(fade) {
  const group = new THREE.Group(), r = rng(83);
  // phần dời theo màn: dọc chỉ lộ bờ trái, ao tràn mép phải
  const land = new THREE.Group();
  const top = waterTop(fade), brush = brushPile(fade);
  yield;
  const cut = section(fade);
  land.add(yield* terrain(fade), cut, brush, pebbles(fade));
  group.add(top.mesh);
  yield;
  group.add(land, yield* backdrop(fade, 0.2, -9, true));

  // cỏ mọc trên đỉnh bờ
  const areas = [];
  for (const s of [-1, 1]) for (const [a, z0, z1] of [[3.7, -0.9, -0.06], [3.8, -2.4, -1], [3.8, -4.4, -2.6]]) {
    const x0 = s * a, x1 = s * (a + 2.6);
    areas.push([Math.min(x0, x1), Math.max(x0, x1), z0, z1, height(s * (a + 0.6), z0) - 0.05]);
  }
  areas.push([-6, -1.5, -6.4, -5.2, 0.32], [1.5, 6, -6.4, -5.2, 0.32], [-1.5, 1.5, -6.6, -5.4, 0.32]);
  const tufts = grass(areas, 1500, fade, HAZE, 13);
  land.add(tufts);
  yield;

  const paddle = makePaddle(fade);
  group.add(paddle.group);

  yield;
  const surface = { value: 0 };
  const bag = makeBag(fade, 150, 5, 0.6, labelTexture(), surface), fry = makeFry(fade);
  group.add(bag.group, fry.mesh);

  return {
    group,
    update(dt, p, show, portrait) {
      const t = U.uTime.value, down = smooth(4.5, 4.98, p);
      const sy = portrait ? 1.25 : 1, shift = portrait ? 1.35 : -0.25;
      land.scale.set(1, sy, 1);
      land.position.x = shift;
      top.mesh.position.x = shift;
      // màn dọc: đất bên dưới ngả sớm về --sau
      cut.userData.foot.set(portrait ? 1.3 : 2.1, portrait ? 3.2 : 4.0, portrait ? 0.8 : 0.35);
      const wx = portrait ? -1.55 : -1.9, wz = portrait ? -3.7 : -3.3;
      paddle.group.position.set(wx, 0.03, wz);
      paddle.group.scale.setScalar(portrait ? 0.55 : 0.85);
      paddle.update(dt);
      // bao hạ xuống ao rồi nổi, hơi nghiêng, nhấp nhô
      const k = portrait ? 1.68 : 1.78, bx = portrait ? 0.14 : 0.3, bz = portrait ? -1.25 : -1.35;
      const bob = Math.sin(t * 1.25) * 0.035;
      surface.value = group.position.y;   // cảnh có thể đang trượt vào: mặt nước đi theo cảnh
      bag.group.scale.setScalar(k);
      bag.group.position.set(bx, lerp(0.5, -FLOAT * k, down) + bob * down, bz);
      bag.group.rotation.set(-0.04 + Math.sin(t * 0.8) * 0.02, Math.sin(t * 0.33) * 0.06, lerp(0, 0.085, down) + Math.sin(t * 0.95) * 0.025);
      bag.update();
      top.bag.value.set(bx, bz);
      top.size.value = 0.54 * k;
      top.wheel.value.set(wx, wz + 0.2);
      fry.update((x) => profile(x - shift) * sy + 0.14, shift, sy);
    },
  };
}
