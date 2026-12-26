// Động tác ngồi và bưng khay: thân đặt đúng mặt ghế, chân gập bằng IK chạm sàn, cổ tay giải IK tới đùi / mặt bàn / miệng / khay.
// Gốc toạ độ = tâm ghế trên sàn, mặt quay +z. Tự viết, không dùng mocap.
import * as THREE from 'three';
import { V, legs, ankleRest } from './tt-crowd-poses.js';

const TAU = Math.PI * 2, sin = Math.sin, ss = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const TABLE = 0.755;                                                   // mặt bàn ăn (tt-int-w0b.js rectTable)
// reach: tay giải IK sau khi biết vai: w = chỗ cổ tay, h = hướng bàn tay, pole = hướng khuỷu
const reach = (w, h, pole) => ({ w: V(...w), h: V(...h), pole: V(...pole) });

export function sitting(R, clip, u, seat, female) {
  const a = u * TAU, br = sin(a * 2), hip = R.head[R.ix.thigh_l];
  const pose = { dir: {}, rot: {}, curl: { l: 0.32, r: 0.32 }, pel: V(sin(a) * 0.006, seat + 0.095 - hip.y, -0.07 - hip.z), reach: {} };
  const len = R.len('thigh_l', 'calf_l'), z = len - 0.07 + 0.05;
  legs(R, pose, { l: ankleRest(R, 'l', female ? 0.075 : 0.13, z), r: ankleRest(R, 'r', female ? 0.085 : 0.14, z - 0.05) });
  const dine = clip === 'sitdine', talk = clip === 'sittalk';
  pose.rot.spine_01 = [dine ? 0.08 : 0.02, 0, 0];
  pose.rot.spine_02 = [(dine ? 0.05 : 0.015) + br * 0.012, sin(a) * 0.03, 0];
  pose.rot.spine_03 = [-br * 0.008, sin(a) * 0.04, 0];
  pose.rot.neck_01 = [0.02, sin(a + 1) * 0.09, 0];
  pose.rot.head = [sin(a * 3) * 0.02 + (talk ? Math.max(0, sin(a * 5)) * 0.07 : 0), sin(a + 0.7) * (talk ? 0.22 : 0.16), sin(a * 2) * 0.025];
  for (const [s, m] of [['l', 1], ['r', -1]]) {
    const lap = female ? [m * 0.045, seat + 0.225, 0.17 + (m > 0 ? 0.015 : 0)] : [m * 0.135, seat + 0.215, 0.14];
    pose.reach[s] = reach(lap, female ? [-m * 0.8, -0.2, 0.6] : [-m * 0.1, -0.22, 1], [m, -0.35, -0.55]);
    if (dine) pose.reach[s] = reach([m * 0.17, TABLE + 0.045, 0.25], [-m * 0.3, -0.12, 1], [m, -0.75, -0.25]);
  }
  if (dine) {                                                                 // tay phải đưa thìa lên miệng hai lần mỗi vòng
    const k = ss(sin(a * 2 - 1.2) * 2.2 - 0.6), sh = R.head[R.ix.upperarm_r].y + pose.pel.y;
    const from = [-0.17, TABLE + 0.045, 0.25];
    pose.reach.r = reach(lerp(from, [-0.085, sh - 0.055, 0.17], k), lerp([0.3, -0.12, 1], [0.55, 0.75, 0.1], k), [-1, -0.75, -0.1]);
    pose.rot.head = [0.1 * k + 0.05, pose.rot.head[1] * (1 - k), 0];
  }
  if (clip === 'sitkey') {                                                    // điện báo viên: tay trái đặt mép bàn, tay phải gõ khoá
    const tap = Math.max(0, sin(a * 17)) * ss(sin(a * 3) * 2 + 0.8);
    pose.reach.l = reach([0.17, 0.92, 0.36], [-0.2, -0.1, 1], [1, -0.7, -0.2]);
    pose.reach.r = reach([-0.2, 0.945 + tap * 0.022, 0.46], [0.05, -0.12 - tap * 0.3, 1], [-1, -0.7, -0.2]);
    pose.rot.head = [0.16, sin(a) * 0.06, 0];
  }
  if (talk) {
    const k = ss(sin(a * 2 - 0.6) * 1.6 + 0.4), f = sin(a * 7) * k, lap = pose.reach.r;
    pose.reach.r = reach(lerp(lap.w.toArray(), [-0.21 - f * 0.05, seat + 0.42 + f * 0.04, 0.24], k), lerp(lap.h.toArray(), [-0.2, 0.3 + f * 0.3, 0.9], k), [-1, -0.6, -0.3]);
    pose.curl.r = 0.32 - k * 0.16;
  }
  return pose;
}
// phục vụ: tay trái đỡ khay trước vai, khuỷu khép sát sườn
export function carrying(R, pose) {
  const y = R.head[R.ix.upperarm_l].y + (pose.pel?.y || 0);
  const w = V(0.25, y - 0.2, 0.22);
  pose.reach = { l: { w, h: V(0.05, 0.05, 1), pole: V(0.6, -1, -0.5) } };
  if (R.ix.prop !== undefined) pose.abs = { prop: { p: w.clone().add(V(0.02, 0.035, 0.11)), q: new THREE.Quaternion() } };
  return pose;
}
