// Đàn tôm con: bơi ngược dòng (nền trong suốt) và bám thành bể (cảnh đầy khung).
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { patch, rng } from '/tomgionghuyhoang/js/tom3d/shared.js';
import { makeWater } from '/tomgionghuyhoang/js/tom3d/water.js';
import { plGeoK, bend } from './pl-geo.js';
import { glassMat } from './mat.js';

/** mặt xi măng quét sơn: lấm tấm mịn, vài vệt chảy dọc */
function concreteTex(K, r) {
  const c = K.canvas2d(512, 512), g = c.getContext('2d');
  g.fillStyle = '#8ca89c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(20,45,38,.2)' : 'rgba(220,235,215,.18)'; g.fillRect(r() * 512, r() * 512, 1 + r() * 2.5, 1 + r() * 2.5); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(30,62,48,${0.04 + r() * 0.06})`; g.fillRect(r() * 512, 0, 4 + r() * 26, 512); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** items: [{pos, quat, s}] chia đều cho ba dáng đuôi */
function school(scene, list, boost) {
  const base = plGeoK({ day: true, lod: 0 }), mat = glassMat(boost), d = new THREE.Object3D();
  [0, 0.35, -0.3].forEach((k, g) => {
    const mine = list.filter((_, i) => i % 3 === g);
    const m = new THREE.InstancedMesh(bend(base, k), mat, mine.length);
    mine.forEach((it, i) => { d.position.copy(it.pos); d.quaternion.copy(it.quat); d.scale.setScalar(it.s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.frustumCulled = false; scene.add(m);
  });
}
const quat = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YZX'));

/** rải thưa, không cho hai con đè nhau nhiều */
function scatter(r, n, make, gap) {
  const out = [];
  for (let tries = 0; out.length < n && tries < n * 60; tries++) {
    const it = make(r);
    if (out.every((o) => Math.hypot(o.pos.x - it.pos.x, (o.pos.y - it.pos.y) * 1.8) > gap * (o.s + it.s))) out.push(it);
  }
  return out;
}

export const items = {
  'dan-nguoc-dong': async (K) => {
    const W = 2600, H = 1500, { scene } = K.stage(W, H), r = rng(12);
    const list = scatter(r, 54, () => {
      const x = (r() - 0.5) * 7, y = (r() - 0.5) * 3 * (1 - Math.pow(Math.abs(x) / 4.6, 2)) + Math.sin(x * 0.9) * 0.3, z = -r() * 2.2;
      // cùng quay đầu sang trái (đón dòng chảy từ trái sang), đuôi lệch chút cho sống
      return { pos: new THREE.Vector3(x, y, z), quat: quat((r() - 0.5) * 0.25, Math.PI + 0.25 + (r() - 0.5) * 0.3, -0.05 + (r() - 0.5) * 0.22), s: 0.34 + r() * 0.22 };
    }, 0.42);
    school(scene, list, 0.8);
    const cam = K.camera(W, H, { hw: 4.4, hh: 2.2, pitch: 0.02 });
    return { 'dan-nguoc-dong': K.finish(K.grab(scene, cam), { cam, out: 1500, small: 700, moTa: 'Đàn tôm con bơi ngược dòng, đầu quay trái: dòng nước chảy từ trái sang (hình minh hoạ)',
      extra: { huongDong: 'trai-sang-phai' } }) };
  },
  'dan-bam-thanh': async (K) => {
    const W = 1600, H = 1200, box = { x: 0, y: 0, w: W, h: H }, r = rng(33);
    const cam = K.camera(W, H, { hw: 3, hh: 2.25, pitch: 0.02, fov: 34, target: [-0.6, 0, -0.6] });
    const back = K.stage(W, H);
    makeWater(back.scene).bubbles.visible = false;
    const water = K.grab(back.scene, cam);
    const { scene } = K.stage(W, H);
    // thành bể xi măng quét xanh, hơi cong, chiếm bên trái
    const tex = concreteTex(K, r); tex.repeat.set(1, 3);
    const R = 7, a0 = -0.12, a1 = 0.95;
    const geo = new THREE.CylinderGeometry(R, R, 14, 90, 1, true, Math.PI + a0, a1 - a0);
    const wall = new THREE.Mesh(geo, patch(new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1, roughness: 0.9, color: 0x9ab3a8, side: THREE.DoubleSide }), { value: 1 },
      { key: 'wall', rim: 0, caustic: 0.8 }));
    wall.position.set(0, 0, R - 1.2);
    scene.add(wall);
    const onWall = scatter(r, 24, () => {
      const a = a0 + 0.14 + r() * 0.48, y = (r() - 0.5) * 4, lift = 0.16;
      const pos = new THREE.Vector3(Math.sin(Math.PI + a) * (R - lift), y, Math.cos(Math.PI + a) * (R - lift) + R - 1.2);
      // đầu hướng lên, nghiêng người cho thấy cả sườn lẫn lưng
      const n = new THREE.Vector3(-Math.sin(Math.PI + a), 0, -Math.cos(Math.PI + a));
      const fwd = new THREE.Vector3((r() - 0.5) * 0.8, 1, 0).addScaledVector(n, -((r() - 0.5) * 0.8 * n.x)).normalize();
      const side = new THREE.Vector3().crossVectors(fwd, n).normalize();
      const up = new THREE.Vector3().crossVectors(side, fwd).applyAxisAngle(fwd, (r() < 0.5 ? -1 : 1) * (1 + r() * 0.35));
      const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(fwd, up, new THREE.Vector3().crossVectors(fwd, up)));
      return { pos, quat: q, s: 0.55 + r() * 0.2 };
    }, 0.55);
    school(scene, onWall, 0.9);
    const front = K.grab(scene, cam);
    // mép thành tan dần vào nước
    const fg = front.getContext('2d'), fadeX = fg.createLinearGradient(W * 0.48, 0, W * 0.72, 0);
    fadeX.addColorStop(0, 'rgba(0,0,0,0)'); fadeX.addColorStop(1, 'rgba(0,0,0,1)');
    fg.globalCompositeOperation = 'destination-out'; fg.fillStyle = fadeX; fg.fillRect(W * 0.48, 0, W * 0.52, H);
    const g = water.getContext('2d');
    g.drawImage(front, 0, 0);
    const shade = g.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, K.sau(0, 0.6)); shade.addColorStop(1, K.sau(0.6, 0.6));
    g.fillStyle = shade; g.fillRect(0, 0, W, H);
    const best = onWall.reduce((b, o) => (Math.hypot(o.pos.x + 1.6, o.pos.y) < Math.hypot(b.pos.x + 1.6, b.pos.y) ? o : b));
    return { 'dan-bam-thanh': K.finish(water, { cam, box, out: 1400, small: 720, kb: 120, kbS: 55, moTa: 'Tôm con bám thành bể (hình minh hoạ)', points: { bam: best.pos } }) };
  },
};
