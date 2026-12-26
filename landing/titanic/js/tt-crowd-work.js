// Động tác làm việc đứng tại chỗ (tự viết): cầm bánh lái, làm bếp / phân loại thư trên mặt bàn. Nhận tư thế đứng rồi đặt tay bằng IK.
// Người quay mặt về +z, bên trái là +x, gốc ở chỗ đứng trên sàn.
import { V } from './tt-crowd-poses.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const reach = (w, h, pole) => ({ w: V(...w), h: V(...h), pole: V(...pole) });

// bánh lái tâm cao 0,53 m, bán kính ~0,42 m, cách người 0,4 m: hai tay nắm vành hai bên, thỉnh thoảng bẻ lái nhẹ
export function steering(R, pose, u) {
  const turn = sin(u * TAU) * 0.07;
  for (const [s, m] of [['l', 1], ['r', -1]]) pose.reach = { ...pose.reach, [s]: reach([m * 0.29, 0.83 - m * turn, 0.3], [-m * 0.25, -0.25, 1], [m, -0.8, -0.35]) };
  pose.curl = { l: 0.85, r: 0.85 };
  pose.rot.head = [-0.03, sin(u * TAU * 2) * 0.1, 0];
  return pose;
}
// mặt bàn cao ~0,97 m: tay trái giữ nồi / thư, tay phải khuấy vòng tròn
export function cooking(R, pose, u) {
  const a = u * TAU * 3;
  pose.rot.spine_02 = [0.1, 0, 0]; pose.rot.neck_01 = [0.14, 0, 0]; pose.rot.head = [0.18, sin(u * TAU) * 0.1, 0];
  pose.reach = {
    l: reach([0.21, 1.04, 0.28], [-0.25, -0.2, 1], [1, -0.5, -0.4]),
    r: reach([-0.13 + cos(a) * 0.07, 1.1, 0.3 + sin(a) * 0.06], [0.2, -0.45, 0.85], [-1, -0.5, -0.4])
  };
  pose.curl = { l: 0.55, r: 0.8 };
  return pose;
}
