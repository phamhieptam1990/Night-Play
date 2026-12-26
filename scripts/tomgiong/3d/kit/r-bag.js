// Bao tôm chặng 4 rời nền: hình gộp và bốn lớp cùng khung (nước, tôm, vỏ bao, đá lạnh) để hiện dần theo cuộn.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { makeBag, labelTexture } from '/tomgionghuyhoang/js/tom3d/bag.js';
import { rng } from '/tomgionghuyhoang/js/tom3d/shared.js';
import { iceCubes } from './solids.js';
import { plGeoK } from './pl-geo.js';
import { glassMat } from './mat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// đàn tôm con thân trong rải đều phần nước: chia ô theo mặt nhìn (ngang x cao) rồi xê dịch nhẹ, không dồn đáy
function danTom(cot = 9, hang = 7, seed = 7) {
  const r = rng(seed), mesh = new THREE.InstancedMesh(plGeoK({ day: true, lod: 0 }), glassMat(1.1), cot * hang), d = new THREE.Object3D();
  for (let j = 0, n = 0; j < hang; j++) for (let i = 0; i < cot; i++, n++) {
    const y = 0.06 + ((j + 0.2 + r() * 0.6) / hang) * 0.36, ban = y < 0.14 ? 0.4 : 0.47;   // đáy bo nên hẹp lại
    const x = (((i + (j % 2) * 0.5 + r() * 0.5) / cot) * 2 - 0.98) * ban;
    const sau = Math.sqrt(Math.max(0, ban * ban - x * x)) * 0.8;
    d.position.set(x, y, (r() * 2 - 1) * sau);
    d.rotation.set(0, (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 0.7, (r() - 0.5) * 0.5);
    d.scale.setScalar(0.07 + r() * 0.016);
    d.updateMatrix();
    mesh.setMatrixAt(n, d.matrix);
  }
  mesh.renderOrder = 2;
  mesh.frustumCulled = false;
  return mesh;
}
const MO_TA = {
  bao: 'Bao tôm giống: khoảng 1/3 nước, 2/3 oxy, đá lạnh chèn bên ngoài bao (hình minh hoạ)',
  'bao-nuoc': 'Lớp nước trong bao (khoảng 1/3)', 'bao-tom': 'Lớp tôm con trong bao', 'bao-vo': 'Lớp vỏ bao buộc túm', 'bao-da': 'Lớp đá lạnh chèn ngoài bao',
};

export const items = {
  bao: async (K) => {
    const W = 2200, H = 2400, { scene } = K.stage(W, H);
    const print = labelTexture();
    await print.userData.ready;
    const fade = { value: 1 }, bag = makeBag(fade, 260, 5, 0.55, print);
    bag.update();
    // đàn của phim dồn nhiều ở đáy, nhìn xa thành mảng nâu: thay bằng đàn rải đều
    const cu = bag.group.children.find((o) => o.isInstancedMesh);
    bag.group.remove(cu);
    bag.group.add(danTom());
    // nhận lớp theo loại, không theo thứ tự con
    const layer = (o) => (o.isInstancedMesh ? 'bao-tom' : o.isGroup ? 'bao-vo' : o === bag.depth ? 'sau' : o.renderOrder >= 6 ? 'bao-vo' : 'bao-nuoc');
    const parts = bag.group.children.map((o) => [o, layer(o)]);
    for (const [o, l] of parts) {
      const u = o.material?.uniforms;
      if (!u?.uBase) continue;
      // đậm hơn phim một chút để còn thấy trên nền ngà
      if (l === 'bao-nuoc') { u.uBase.value.setRGB(0.3, 0.5, 0.4); u.uA.value += 0.1; }
      else { u.uBase.value.setRGB(0.5, 0.68, 0.61); u.uA.value += 0.02; }
    }
    const ice = iceCubes([[-0.55, 0.075, 0.34, 0.17], [-0.34, 0.07, 0.56, 0.15], [-0.1, 0.06, 0.62, 0.13], [0.2, 0.072, 0.6, 0.16], [0.45, 0.075, 0.46, 0.17],
      [0.64, 0.066, 0.2, 0.14], [-0.68, 0.06, 0.08, 0.13], [-0.45, 0.19, 0.43, 0.11], [0.52, 0.2, 0.34, 0.11]]);
    scene.add(bag.group, ice);
    scene.updateMatrixWorld(true);
    const cam = K.camera(W, H, { target: [0, 0.66, 0], hw: 0.95, hh: 0.88, pitch: 0.13 });
    const points = { day: V(0, 1.15, 0.08), oxy: V(0, 0.75, 0.3), mucNuoc: V(0.3, 0.46, 0.4), nuoc: V(-0.34, 0.33, 0.34), tom: V(0.05, 0.13, 0.36), da: V(0.45, 0.1, 0.56), vo: V(-0.5, 0.62, 0.1) };
    const show = (name) => {
      for (const [o, l] of parts) o.visible = name === 'bao' || l === name || (l === 'sau' && name === 'bao-vo');
      ice.visible = name === 'bao' || name === 'bao-da';
      return K.grab(scene, cam);
    };
    const shots = ['bao', 'bao-nuoc', 'bao-tom', 'bao-vo', 'bao-da'].map((n) => [n, show(n)]);
    const box = K.alphaBox(shots[0][1], 0.02);
    // năm hình phải cùng khổ để chồng khít: hình nào phải thu nhỏ để lọt trần thì hạ khổ cả bộ
    let bw = 1100, sw = 600, out;
    for (;;) {
      out = Object.fromEntries(shots.map(([n, c]) => [n, K.finish(c, { cam, points, box, out: bw, small: sw, moTa: MO_TA[n], kb: 150, kbS: 56, extra: n === 'bao' ? {} : { cungKhung: 'bao' } })]));
      const w = Math.min(...Object.values(out).map((r) => r.lon.w)), s = Math.min(...Object.values(out).map((r) => r.nho.w));
      if (w === bw && s === sw) break;
      bw = w; sw = s;
    }
    return out;
  },
};
