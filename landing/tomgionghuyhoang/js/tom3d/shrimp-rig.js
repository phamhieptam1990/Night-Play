// Chuyển động tôm lớn: chuyển động gốc "Idle" + râu đong đưa có trễ, càng vươn, chân bò, búng đuôi.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { boneNo } from './shrimp-load.js';
import { U, smooth, lerp } from './shared.js';

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

export function makeRig(shrimp) {
  const { root, clip, pleo } = shrimp;
  root.updateMatrixWorld(true);
  const bones = {}, rootQ = root.getWorldQuaternion(new THREE.Quaternion()).invert();
  root.traverse((o) => {
    if (!o.isBone) return;
    const pq = o.parent.getWorldQuaternion(new THREE.Quaternion()).premultiply(rootQ);
    bones[boneNo(o)] = { o, pq, pqi: pq.clone().invert(), base: o.quaternion.clone(), scale: o.scale.clone() };
  });
  const mixer = new THREE.AnimationMixer(root);
  if (clip) mixer.clipAction(clip).play();
  const q = new THREE.Quaternion(), qa = new THREE.Quaternion();
  // quay xương n quanh trục tính theo hệ mô hình
  const turn = (n, axis, ang) => {
    const b = bones[n];
    if (!b || !ang) return;
    qa.setFromAxisAngle(axis, ang);
    q.copy(b.pqi).multiply(qa).multiply(b.pq);
    b.o.quaternion.premultiply(q);
  };
  const chain = (from, to, fn) => { for (let n = from; n <= to; n++) fn(n, (n - from) / Math.max(1, to - from), n - from); };
  const antennae = [[10, 14, 1], [15, 20, -1], [21, 28, 1], [29, 35, -1]];
  const legs = [[51, 54, 1, 0], [55, 58, -1, 3.1], [60, 63, 1, 2.1], [64, 67, -1, 5.2], [69, 72, 1, 4.2], [73, 76, -1, 1]];
  let flickT = -1, beat = 0;

  return {
    flick() { if (flickT < 0 || flickT > 0.5) flickT = 0; },
    /** s: { swim, female, reach, walk, flex (cong bụng), tuck (khép chân), asym (càng lệch), spread (xoè đuôi) } */
    update(dt, s) {
      const t = U.uTime.value;
      // xương không có rãnh chuyển động phải trả về tư thế gốc, nếu không góc cộng dồn mãi
      for (const n in bones) bones[n].o.quaternion.copy(bones[n].base);
      mixer.update(dt * 0.9);
      let curl = 0, back = 0;
      if (flickT >= 0) {
        flickT += dt;
        curl = flickT < 0.12 ? flickT / 0.12 : Math.max(0, 1 - (flickT - 0.12) / 0.55);
        back = smooth(0, 0.18, flickT) * (1 - smooth(0.35, 1.5, flickT));
        if (flickT > 1.6) flickT = -1;
      }
      // râu: quét ngang chậm, đốt ngoài trễ pha hơn đốt trong
      for (const [a, b, side] of antennae) chain(a, b, (n, k, i) => {
        turn(n, Y, side * Math.sin(t * 1.15 - i * 0.55 + a) * (0.026 + 0.040 * k) - side * curl * 0.05);
        turn(n, X, Math.sin(t * 0.8 - i * 0.6 + a * 2) * 0.028 * (0.4 + k));
      });
      const reach = s.reach || 0, asym = s.asym || 0, tuck = s.tuck || 0, spread = s.spread || 0;
      for (const [r0, side] of [[37, 1], [43, -1]]) {
        turn(r0, X, Math.sin(t * 0.9 + side) * 0.05 - reach * 0.05);
        turn(r0, Y, side * (Math.sin(t * 0.7) * 0.04 + reach * 0.10 - curl * 0.22));
        turn(r0 + 2, X, Math.sin(t * 1.1 + side * 2) * 0.05 + reach * 0.05);
      }
      // càng lệch: một càng (phía xa) vươn cao, càng phía gần hạ thấp và gập khuỷu
      turn(37, X, asym * 0.20); turn(37, Y, asym * 0.10); turn(40, X, -asym * 0.14);
      turn(43, X, -asym * 0.42); turn(43, Y, -asym * 0.16);
      turn(46, X, asym * (0.80 + Math.sin(t * 0.8) * 0.08)); turn(48, X, asym * 0.18);
      // tôm mẹ: càng nhỏ và ngắn hơn hẳn tôm đực
      if (bones[36]) bones[36].o.scale.copy(bones[36].scale).multiplyScalar(lerp(1, 0.56, s.female || 0));
      // chân bò: khi bơi khép gọn xuống bụng và xuôi ra sau; khi bò thì bước lần lượt
      for (const [a, , side, ph] of legs) {
        const w = t * (3 + (s.walk || 0) * 7) + ph;
        turn(a, Z, -side * tuck * 0.62 + side * Math.sin(w * 0.5) * 0.02);
        turn(a, X, -(s.swim || 0) * 0.55 + Math.sin(w) * (0.04 + (s.walk || 0) * 0.22));
        turn(a + 2, X, -(s.swim || 0) * 0.35 + Math.cos(w) * (0.05 + (s.walk || 0) * 0.18));
        turn(a + 2, Z, -side * tuck * 0.18);
      }
      // thân cong nhẹ, thở; búng đuôi thì gập bụng xuống dưới
      chain(77, 83, (n, k, i) => turn(n, X, Math.sin(t * 1.5 - i * 0.5) * 0.014 + curl * 0.24 + (s.flex || 0) * (k - 0.22) * 0.22));
      // quạt đuôi xoè
      for (const [a, side] of [[84, 1], [87, -1]]) { turn(a, Y, side * spread * 0.30); turn(a + 1, Y, side * spread * 0.14); turn(a, X, curl * 0.1); }
      beat += dt * (2.2 + (s.swim || 0) * 7 + curl * 6);
      for (const p of pleo) { p.u.uBeat.value = beat; p.u.uAmp.value = 0.3 + 0.7 * (s.swim || 0); }
      return { back, curl };
    },
    dispose() { mixer.stopAllAction(); mixer.uncacheRoot(root); },
  };
}
