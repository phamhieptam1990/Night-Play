// Tôm lớn từ mô hình thật: tôm đực (nghiêng, 3/4 trước) và tôm mẹ ôm trứng.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { loadShrimp, PARTS } from '/tomgionghuyhoang/js/tom3d/shrimp-load.js';
import { makeRig } from '/tomgionghuyhoang/js/tom3d/shrimp-rig.js';
import { makeEggs } from '/tomgionghuyhoang/js/tom3d/st-eggs.js';

const BASE = { swim: 0.35, female: 0, reach: 0.45, walk: 0, flex: 0.18, tuck: 0.3, asym: 0.7, spread: 0.55 };

/** vị trí thế giới của từng đỉnh, gom theo bộ phận */
function partVerts(shrimp) {
  const out = {}, v = new THREE.Vector3();
  for (const m of shrimp.meshes) {
    const pos = m.geometry.attributes.position, part = m.geometry.attributes.aPart;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld);
      (out[PARTS[part.getX(i)]] ||= []).push(v.clone());
    }
  }
  return out;
}
/** điểm chỉ dẫn luôn nằm trên một đỉnh thật, ưu tiên phía gần máy quay */
function anchors(parts, head) {
  const mean = (a) => a.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(a.length);
  const near = (a) => { const z = a.map((v) => v.z).sort((x, y) => x - y)[a.length >> 1]; return a.filter((v) => v.z >= z); };
  const snap = (a, p) => a.reduce((b, v) => (v.distanceTo(p) < b.distanceTo(p) ? v : b));
  const rank = (a, from, q) => [...a].sort((x, y) => x.distanceTo(from) - y.distanceTo(from))[Math.floor((a.length - 1) * q)];
  const eyes = near(parts.mat), eye = snap(eyes, mean(eyes)), body = mean(parts.giap);
  return {
    mat: eye,
    chuy: snap(parts.chuy, mean(parts.chuy)),
    rau: rank(near(parts.rau), eye, 0.7),
    cang: rank(near(parts.cang), body, 0.8),
    duoi: snap(near(parts.duoi), mean(parts.duoi)),
    giap: snap(near(parts.giap), mean(near(parts.giap)).addScaledVector(head, 0.3)),
    'chan-bo': rank(near(parts['chan-bo']), body, 0.8),
    'chan-boi': snap(near(parts['chan-boi']), mean(parts['chan-boi'])),
  };
}

async function shoot(K, { yaw, pitch = 0.05, roll = 0.04, pose, eggs, camPitch = 0.09, ...opt }) {
  const W = 3600, H = 2500, { scene } = K.stage(W, H);
  const fade = { value: 1 }, shrimp = await loadShrimp(fade, { uHi: { value: 0 }, uHiK: { value: 0 } });
  const group = new THREE.Group(), tilt = new THREE.Group();
  shrimp.root.position.set(-2.1, 9.0, 7.0);
  tilt.add(shrimp.root); group.add(tilt); scene.add(group);
  const rig = makeRig(shrimp);
  rig.update(0.016, { ...BASE, ...pose });
  if (eggs) { const e = makeEggs(); tilt.add(e.group); e.set(1, 0.05); }
  group.rotation.y = yaw; tilt.rotation.set(pitch, 0, roll);
  scene.updateMatrixWorld(true);
  const cam = K.camera(W, H, { hw: 2.9, hh: 2.02, pitch: camPitch, target: [-0.35, 0, 0] });
  const head = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const points = anchors(partVerts(shrimp), head);
  if (eggs) points.trung = tilt.localToWorld(new THREE.Vector3(-0.19, -0.3, 0.85));
  return K.finish(K.grab(scene, cam), { cam, points, ...opt });
}

export const items = {
  'tom-duc': async (K) => ({
    'tom-duc': await shoot(K, { yaw: 1.72, out: 1800, small: 760, moTa: 'Tôm càng xanh đực trưởng thành, nhìn nghiêng, đầu quay trái (mô hình 3D, hình minh hoạ)' }),
  }),
  'tom-duc-34': async (K) => ({
    'tom-duc-34': await shoot(K, { yaw: 2.5, camPitch: 0.16, pose: { reach: 0.3, asym: 0.45, spread: 0.7 }, out: 1600, small: 700,
      moTa: 'Tôm càng xanh đực, góc 3/4 trước (mô hình 3D, hình minh hoạ)' }),
  }),
  'me-trung': async (K) => ({
    'me-trung': await shoot(K, { yaw: 1.7, pitch: 0.02, eggs: true, pose: { female: 1, reach: 0.2, flex: 0.16, tuck: 0.6, asym: 0.1, spread: 0.4, swim: 0.55 },
      out: 1600, small: 700, moTa: 'Tôm mẹ ôm trứng dưới bụng, trứng mới đẻ màu cam (hình minh hoạ)' }),
  }),
};
