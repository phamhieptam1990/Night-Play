// Động tác người trên tàu: tính bằng mã từ vị trí khớp (đứng thở, nói chuyện, đi bộ chân bám sàn, xúc than) rồi nướng thành texture xương.
// Người quay mặt về +z, bên trái là +x. Không dùng dữ liệu mocap ngoài.
import * as THREE from 'three';
import { sitting, carrying } from './tt-crowd-sit.js';
import { steering, cooking } from './tt-crowd-work.js';
import { FEMALE, KIDS } from './tt-crowd-looks.js';

export const CLIPS = { idle: { n: 96, sec: 8 }, talk: { n: 96, sec: 8 }, walk: { n: 40 }, shovel: { n: 64, sec: 3.2 },
  sit: { n: 96, sec: 9 }, sitkey: { n: 96, sec: 6 }, wheel: { n: 96, sec: 8 }, cook: { n: 96, sec: 6 },
    sittalk: { n: 96, sec: 8 }, sitdine: { n: 96, sec: 9 }, carry: { n: 48, sec: 8 }, carrywalk: { n: 40 } };
export const stride = (kind) => (KIDS.has(kind) ? 0.78 : FEMALE.has(kind) ? 0.92 : 1.1);                  // mét đi được trong một chu kỳ (hai bước)
export const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), TAU = Math.PI * 2;
const smooth = (t) => t * t * (3 - 2 * t), sin = Math.sin;

// khớp giữa của chuỗi hai đốt: a → giữa → b, gập về phía pole
function ik(a, b, l1, l2, pole) {
  const d = b.clone().sub(a), L = Math.min(Math.max(d.length(), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.001), n = d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = pole.clone().addScaledVector(n, -pole.dot(n)).normalize();
  return a.clone().addScaledVector(n, x).addScaledVector(p, h);
}
export function rigOf(bones) {
  const ix = Object.fromEntries(bones.map((b, i) => [b.n, i])), head = bones.map((b) => V(...b.h));
  const child = {}; bones.forEach((b) => { if (b.p >= 0 && !(bones[b.p].n in child)) child[bones[b.p].n] = b.n; });
  Object.assign(child, { spine_03: 'neck_01', hand_l: 'middle_01_l', hand_r: 'middle_01_r', foot_l: 'ball_l', foot_r: 'ball_r', pelvis: 'spine_01' });
  const len = (a, b) => head[ix[a]].distanceTo(head[ix[b]]);
  return { bones, ix, head, child, len };
}

const FINGER = { thumb: 1, index: 0.62, middle: 0.95, ring: 1.18, pinky: 1.35 }, BEND = [0.65, 1.15, 0.75];
// nửa phần vặn quanh trục cẳng tay, để cổ tay không bị thắt khi bàn tay xoay
function halfTwist(q, axis) {
  const a = axis.clone().normalize(), k = a.dot(V(q.x, q.y, q.z)) * Math.sign(q.w || 1), t = new THREE.Quaternion(a.x * k, a.y * k, a.z * k, Math.abs(q.w)).normalize();
  return Q().slerp(t, 0.5);
}
// Một khung: dir = hướng tuyệt đối của đốt, rot = xoay thêm (trục thế giới), pel = dịch hông
function solve(R, pose, out, row) {
  const W = [], P = [], { bones, head, ix, child } = R, stride4 = bones.length * 12;
  bones.forEach((b, i) => {
    const wp = b.p >= 0 ? W[b.p] : Q(), w = wp.clone(), name = b.n;
    const pos = b.p >= 0 ? head[i].clone().sub(head[b.p]).applyQuaternion(wp).add(P[b.p]) : head[i].clone();
    if (name === 'pelvis' && pose.pel) pos.add(pose.pel);
    if (pose.dir[name]) { const d0 = head[ix[child[name]]].clone().sub(head[i]).normalize().applyQuaternion(wp); w.premultiply(Q().setFromUnitVectors(d0, pose.dir[name].clone().normalize())); }
    const curl = /^(thumb|index|middle|ring|pinky)_0\d_(l|r)$/.exec(name);
    if (curl) {
      const s = curl[2] === 'l' ? 1 : -1, next = child[name] ? head[ix[child[name]]].clone().sub(head[i]) : head[i].clone().sub(head[b.p]);
      const axis = next.normalize().cross(V(-0.7 * s, -0.7, 0)).normalize().applyQuaternion(wp);
      // bàn tay thả lỏng: ngón trỏ duỗi hơn, ngón út co hơn, đốt giữa gập nhiều nhất
      const base = pose.curl?.[curl[2]] ?? 0.3, joint = +name.slice(-3, -2), relax = pose.grip ? 1 : FINGER[curl[1]] * BEND[joint - 1];
      w.premultiply(Q().setFromAxisAngle(axis, base * (curl[1] === 'thumb' ? 0.4 : relax)));
    }
    if (pose.rot[name]) w.premultiply(Q().setFromEuler(new THREE.Euler(...pose.rot[name], 'YXZ')));
    if (pose.abs?.[name]) { w.copy(pose.abs[name].q); pos.copy(pose.abs[name].p); }
    if (pose.turn?.[name]) w.copy(pose.turn[name]);
    const hand = name.startsWith('lowerarm') && pose.turn?.['hand' + name.slice(-2)];
    if (hand) w.premultiply(halfTwist(hand.clone().multiply(w.clone().invert()), pose.dir[name]));
    W.push(w); P.push(pos);
    const m = new THREE.Matrix4().compose(pos, w, V(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(-head[i].x, -head[i].y, -head[i].z)).elements;
    const o = row * stride4 + i * 12;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out[o + r * 4 + c] = m[c * 4 + r];
  });
  return { W, P };
}
// hông → cổ chân bằng IK, bàn chân giữ phẳng (hoặc nhấc gót)
export function legs(R, pose, ankle, pitch) {
  for (const s of ['l', 'r']) {
    const hip = R.head[R.ix['thigh_' + s]].clone().add(pose.pel), knee = ik(hip, ankle[s], R.len('thigh_' + s, 'calf_' + s), R.len('calf_' + s, 'foot_' + s), V(0, 0, 1));
    pose.dir['thigh_' + s] = knee.clone().sub(hip); pose.dir['calf_' + s] = ankle[s].clone().sub(knee);
    const rest = R.head[R.ix['ball_' + s]].clone().sub(R.head[R.ix['foot_' + s]]).normalize();
    pose.dir['foot_' + s] = rest.applyAxisAngle(V(1, 0, 0), pitch?.[s] || 0);
  }
}
export const ankleRest = (R, s, x, z) => { const a = R.head[R.ix['foot_' + s]].clone(); a.x = (s === 'l' ? 1 : -1) * x; a.z += z; return a; };
function arm(pose, s, up, low, hand) {
  const m = s === 'l' ? 1 : -1;
  pose.dir['upperarm_' + s] = V(up[0] * m, up[1], up[2]); pose.dir['lowerarm_' + s] = V(low[0] * m, low[1], low[2]);
  const h = hand || low; pose.dir['hand_' + s] = V(h[0] * m, h[1], h[2]);
}
function standing(R, kind, u, talk) {
  const a = u * TAU, pose = { dir: {}, rot: {}, pel: V(sin(a) * 0.012, -0.012, 0), curl: { l: 0.3, r: 0.3 } };
  legs(R, pose, { l: ankleRest(R, 'l', 0.1, 0.03), r: ankleRest(R, 'r', 0.11, -0.02) });
  const br = sin(a * 2);                                                    // thở: 2 nhịp mỗi vòng
  pose.rot.spine_02 = [br * 0.014, 0, 0]; pose.rot.spine_03 = [-br * 0.008, sin(a) * 0.04, -sin(a) * 0.012];
  pose.rot.neck_01 = [0.02 - br * 0.006, sin(a + 1) * 0.1, 0];
  pose.rot.head = [sin(a * 3) * 0.02 + (talk ? Math.max(0, sin(a * 5)) * 0.07 : 0), sin(a + 0.7) * 0.14 + sin(a * 2 + 2) * 0.05, sin(a * 2) * 0.025];
  const sw = sin(a + 2) * 0.02;
  if (FEMALE.has(kind)) { for (const s of ['l', 'r']) arm(pose, s, [0.2, -1, 0.04], [-0.42, -0.72 + br * 0.01, 0.5], [-0.75, -0.45, 0.35]); pose.curl = { l: 0.45, r: 0.45 }; }
  else for (const s of ['l', 'r']) arm(pose, s, [0.19 + br * 0.006, -1, -0.02 + sw], [0.05, -1, 0.17 + sw], [-0.02, -1, 0.2 + sw]);
  if (talk) {                                                               // tay phải đưa lên khi nói, hai nhịp mỗi vòng
    const g = smooth(Math.min(1, Math.max(0, sin(a * 2 - 0.6) * 1.6 + 0.4))), f = sin(a * 7) * g;
    const mix = (from, to) => from.map((v, i) => v + (to[i] - v) * g);
    const base = FEMALE.has(kind) ? [[0.2, -1, 0.04], [-0.42, -0.72, 0.5]] : [[0.17, -1, 0.02], [0.07, -1, 0.14]];
    arm(pose, 'r', mix(base[0], [0.24, -1, 0.14]), mix(base[1], [0.02 + f * 0.14, -0.2 + f * 0.12, 0.9]), mix(base[1], [0.16 + f * 0.1, 0.02 + f * 0.25, 0.9]));
    pose.curl.r = 0.3 - g * 0.14;
  }
  fingers(R, pose);
  return pose;
}
// khép các ngón theo hướng bàn tay (tư thế gốc xoè ngón), ngón cái áp nhẹ vào cạnh ngón trỏ
function fingers(R, pose) {
  for (const s of ['l', 'r']) {
    const hand = pose.dir['hand_' + s]; if (!hand || !R.ix['index_01_' + s]) continue;
    const h = hand.clone().normalize(), m = s === 'l' ? 1 : -1;
    for (const [n, z] of [['index', 0.07], ['middle', 0.01], ['ring', -0.04], ['pinky', -0.09]]) pose.dir[n + '_01_' + s] = h.clone().add(V(0, 0, z));
    pose.dir['thumb_01_' + s] = h.clone().add(V(-0.12 * m, 0, 0.42));
  }
}
// pha u: chân trái chạm đất ở 0; chống 62% chu kỳ (lùi đều đúng tốc độ tiến → không trượt), rồi vung
function walking(R, kind, u) {
  const L = stride(kind), ST = 0.62, pose = { dir: {}, rot: {}, pel: V(0, 0, 0), curl: { l: 0.25, r: 0.25 } };
  const ankle = {}, pitch = {};
  let lim = -0.018 - 0.012 * Math.cos(u * TAU * 2);
  for (const [s, off] of [['l', 0], ['r', 0.5]]) {
    const v = (u + off) % 1, a = ankleRest(R, s, 0.085, 0); let p = 0;
    if (v < ST) {
      a.z += L * ST * (0.5 - v / ST); const toe = Math.max(0, (v - 0.4) / (ST - 0.4));
      a.y += smooth(toe) * 0.075; p = smooth(toe) * 0.65 - (v < 0.08 ? (1 - v / 0.08) * 0.22 : 0);
    } else {
      const k = (v - ST) / (1 - ST); a.z += L * ST * (-0.5 + smooth(k)); a.y += 0.075 * (1 - k) + 0.055 * sin(k * Math.PI);
      p = 0.65 * (1 - smooth(Math.min(1, k * 1.6))) - 0.22 * smooth(Math.max(0, (k - 0.6) / 0.4));
    }
    ankle[s] = a; pitch[s] = p;
    const hip = R.head[R.ix['thigh_' + s]], reach = (R.len('thigh_' + s, 'calf_' + s) + R.len('calf_' + s, 'foot_' + s)) * 0.995;
    lim = Math.min(lim, a.y + Math.sqrt(Math.max(0.05, reach * reach - (a.z - hip.z) ** 2 - (a.x - hip.x) ** 2)) - hip.y);
  }
  pose.pel.set(sin(u * TAU) * 0.014, lim, 0);
  legs(R, pose, ankle, pitch);
  const s = Math.cos(u * TAU);
  pose.rot.pelvis = [0, -s * 0.05, 0]; pose.rot.spine_02 = [0.03, s * 0.07, 0]; pose.rot.head = [0, -s * 0.02, 0];
  const sw = FEMALE.has(kind) ? 0.18 : 0.34;
  arm(pose, 'l', [0.17, -1, -s * sw], [0.08, -1, -s * sw * 1.3 + 0.14]); arm(pose, 'r', [0.17, -1, s * sw], [0.08, -1, s * sw * 1.3 + 0.14]);
  fingers(R, pose);
  return pose;
}
// khoá xẻng: [pha, chuôi xẻng, hướng tới lưỡi, gập lưng, vặn người]
const KEYS = [[0, [-0.08, 0.74, -0.02], [0.3, -0.66, 0.72], 0.62, 0.22], [0.18, [-0.1, 0.72, 0.04], [0.26, -0.64, 0.74], 0.66, 0.22], [0.42, [-0.14, 0.94, -0.04], [0.06, -0.12, 1], 0.28, 0.02],
  [0.6, [-0.04, 1.14, 0.24], [-0.06, 0.3, 1], 0.34, -0.2], [0.74, [-0.08, 0.96, 0.14], [0, -0.04, 1], 0.3, -0.1], [1, [-0.08, 0.74, -0.02], [0.3, -0.66, 0.72], 0.62, 0.22]];
function shovelling(R, u) {
  let i = 0; while (u > KEYS[i + 1][0]) i++;
  const A = KEYS[i], B = KEYS[i + 1], t = smooth((u - A[0]) / (B[0] - A[0])), mix = (a, b) => a + (b - a) * t;
  // đẩy chuôi xẻng ra ngoài đùi phải và ra trước, để bàn tay không lún vào hông
  const grip = V(...A[1].map((v, k) => mix(v, B[1][k]))).add(V(-0.09, 0.09, 0.13));
  const D = V(...A[2].map((v, k) => mix(v, B[2][k]))).add(V(0.12, 0, 0)).normalize(), bend = mix(A[3], B[3]) * 1.12 + 0.06, tw = mix(A[4], B[4]);
  const pose = { dir: {}, rot: {}, pel: V(tw * 0.08, -0.1 - bend * 0.14, -bend * 0.07), curl: { l: 0.85, r: 0.85 } };
  legs(R, pose, { l: ankleRest(R, 'l', 0.2, 0.24), r: ankleRest(R, 'r', 0.2, -0.16) });
  pose.rot.spine_01 = [bend * 0.35, tw * 0.3, 0]; pose.rot.spine_02 = [bend * 0.38, tw * 0.35, 0]; pose.rot.spine_03 = [bend * 0.27, tw * 0.35, 0]; pose.rot.neck_01 = [-bend * 0.4, 0, 0];
  pose.abs = R.ix.prop === undefined ? null : { prop: { p: grip, q: Q().setFromUnitVectors(V(0, 0, 1), D) } };
  pose.grip = grip; pose.D = D;
  return pose;
}
// tay bám cán xẻng: bàn tay nằm ngang cán, lòng tay áp vào cán (ngón ôm vòng), cổ tay giải IK
function gripArms(R, pose, P, oneHand) {
  pose.turn = {};
  for (const [s, along, m] of oneHand ? [['r', 0, -1]] : [['r', 0.03, -1], ['l', 0.5, 1]]) {
    const sh = P[R.ix['upperarm_' + s]], palm = pose.grip.clone().addScaledVector(pose.D, along);
    // tay trước: trượt dọc cán về chỗ với tới được (tay không dài ra được, không thì bàn tay lơ lửng trên cán)
    if (s === 'l') { const max = R.len('upperarm_l', 'lowerarm_l') + R.len('lowerarm_l', 'hand_l') + 0.05;
      for (let a = along; a > 0.2 && palm.distanceTo(sh) > max; a -= 0.02) palm.copy(pose.grip).addScaledVector(pose.D, a); }
    let d, p;
    if (oneHand) { d = V(0, 0, 1); p = V(0, -1, 0); }                         // đặt úp lên chuôi chữ T
    else {
      d = palm.clone().sub(sh); d.addScaledVector(pose.D, -d.dot(pose.D)).normalize();
      p = pose.D.clone().cross(d).normalize();
      if ((p.x - p.y) * (s === 'r' ? 1 : -1) < 0) p.negate();                 // tay sau úp, tay trước ngửa
    }
    const wrist = palm.clone().addScaledVector(d, -0.075).addScaledVector(p, -0.025);
    const el = ik(sh, wrist, R.len('upperarm_' + s, 'lowerarm_' + s), R.len('lowerarm_' + s, 'hand_' + s), oneHand ? V(-0.5, -0.2, -1) : V(m, -0.45, -0.6));
    pose.dir['upperarm_' + s] = el.clone().sub(sh); pose.dir['lowerarm_' + s] = wrist.clone().sub(el);
    // khung bàn tay lúc nghỉ (hướng ngón, hướng lòng tay) quay sang khung đích
    const k = s === 'l' ? 1 : -1, d0 = R.head[R.ix['middle_01_' + s]].clone().sub(R.head[R.ix['hand_' + s]]).normalize(), p0 = V(-0.7 * k, -0.7, 0);
    p0.addScaledVector(d0, -p0.dot(d0)).normalize();
    const frame = (a, b) => new THREE.Matrix4().makeBasis(a, b, a.clone().cross(b));
    pose.turn['hand_' + s] = Q().setFromRotationMatrix(frame(d, p).multiply(frame(d0, p0).transpose()));
  }
}
// cổ tay giải IK tới đích (ngồi, bưng khay): cần vị trí vai nên làm sau lượt giải đầu
function reachArms(R, pose, P) {
  for (const s of ['l', 'r']) {
    const t = pose.reach[s]; if (!t) continue;
    const sh = P[R.ix['upperarm_' + s]], el = ik(sh, t.w, R.len('upperarm_' + s, 'lowerarm_' + s), R.len('lowerarm_' + s, 'hand_' + s), t.pole);
    pose.dir['upperarm_' + s] = el.clone().sub(sh); pose.dir['lowerarm_' + s] = t.w.clone().sub(el); pose.dir['hand_' + s] = t.h.clone();
  }
  fingers(R, pose);
}
function poseOf(R, kind, c, u, seat) {
  if (c.startsWith('sit')) return sitting(R, c, u, seat, FEMALE.has(kind));
  if (c === 'walk') return walking(R, kind, u);
  if (c === 'wheel') return steering(R, standing(R, kind, u, false), u);
  if (c === 'cook') return cooking(R, standing(R, kind, u, false), u);
  if (c === 'shovel') return shovelling(R, u);
  if (c === 'carry') return carrying(R, standing(R, kind, u, false));
  if (c === 'carrywalk') return carrying(R, walking(R, kind, u));
  return standing(R, kind, u, c === 'talk');
}
// nướng mọi động tác cần dùng: mỗi khung một hàng, mỗi xương 3 texel (3 hàng ma trận)
export function bake(R, kind, names, seat) {
  const rows = names.reduce((a, c) => a + CLIPS[c].n, 0);
  const data = new Float32Array(rows * R.bones.length * 12), at = {}; let row = 0;
  for (const c of names) {
    at[c] = { row, n: CLIPS[c].n };
    for (let f = 0; f < CLIPS[c].n; f++, row++) {
      const pose = poseOf(R, kind, c, f / CLIPS[c].n, seat);
      const rest = kind === 's' && c !== 'shovel' && R.ix.prop !== undefined;  // đứng nghỉ: tay phải tì lên chuôi xẻng dựng đứng
      if (rest) { pose.grip = V(-0.3, 1.1, 0.24); pose.D = V(0, -1, 0); pose.abs = { prop: { p: pose.grip, q: Q().setFromUnitVectors(V(0, 0, 1), pose.D) } }; }
      const first = solve(R, pose, data, row);
      if (c === 'shovel' || rest) { gripArms(R, pose, first.P, rest); solve(R, pose, data, row); }
      else if (pose.reach) { reachArms(R, pose, first.P); solve(R, pose, data, row); }
    }
  }
  const tex = new THREE.DataTexture(data, R.bones.length * 3, rows, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  return { tex, at };
}
