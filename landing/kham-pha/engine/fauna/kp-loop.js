// Sửa clip hoạt ảnh cho êm. Khép vòng: tư thế cuối lệch tư thế đầu thì mỗi vòng giật một cái. Trộn dần đoạn cuối về tư thế đầu (sửa ngay trên clip).
import { Quaternion, InterpolateLinear } from '../lib/three.module.min.js';

// fade = số giây cuối được trộn (không quá 30% clip)
export function closeLoop(clip, fade = 0.3) {
  const span = Math.min(fade, clip.duration * 0.3), from = clip.duration - span;
  for (const tr of clip.tracks) {
    const n = tr.getValueSize(), v = tr.values, T = tr.times, quat = tr.ValueTypeName === 'quaternion' && n === 4;
    const first = v.slice(0, n), end = T[T.length - 1];
    for (let i = 1; i < T.length; i++) {
      // đường nào dừng sớm hơn clip thì khoá cuối của nó cũng phải về tư thế đầu
      const u = Math.min(1, (T[i] - from) / Math.max(Math.min(end, clip.duration) - from, 1e-6));
      if (u <= 0) continue;
      const w = u * u * (3 - 2 * u);
      if (quat) Quaternion.slerpFlat(v, i * n, v, i * n, first, 0, w);
      else for (let k = 0; k < n; k++) v[i * n + k] += (first[k] - v[i * n + k]) * w;
    }
  }
  return clip;
}

// Làm mịn clip vỗ cánh chỉ có 3-4 khoá mỗi nhịp (cánh đổi chiều gãy góc, nhìn như giật): đường cong B-spline bậc ba qua các khoá,
// chèn thêm khoá ở giữa. Đường cong đi "gần" khoá chứ không qua đúng khoá nên gọt góc nhọn, biên độ vỗ quá lớn cũng dịu lại;
// clip đủ khoá (30 hình/giây, chuyển động chậm) thì gần như không đổi. Phải gọi TRƯỚC khi tạo AnimationMixer (bộ nội suy giữ mảng khoá cũ).
export function smoothClip(clip, parts = 4) {
  for (const tr of clip.tracks) {
    const n = tr.getValueSize(), T = tr.times, v = tr.values, m = T.length, quat = tr.ValueTypeName === 'quaternion' && n === 4;
    if (m < 3 || v.length !== m * n || tr.getInterpolation() !== InterpolateLinear) continue;
    let gap = 0;
    for (let k = 0; k < n; k++) gap = Math.max(gap, Math.abs(v[k] - v[(m - 1) * n + k]));
    const cyc = gap < 0.02, at = (i) => (i < 0 ? (cyc ? m - 2 : 0) : i >= m ? (cyc ? 1 : m - 1) : i);
    const times = new Float32Array((m - 1) * parts + 1), out = new Float32Array(times.length * n), P = [[], [], [], []];
    for (let s = 0; s < times.length; s++) {
      const i = Math.min(m - 2, Math.floor(s / parts)), u = s / parts - i, w = 1 - u;
      const B = [w * w * w / 6, (3 * u * u * u - 6 * u * u + 4) / 6, (-3 * u * u * u + 3 * u * u + 3 * u + 1) / 6, u * u * u / 6];
      for (let a = 0; a < 4; a++) for (let k = 0; k < n; k++) P[a][k] = v[at(i + a - 1) * n + k];
      if (quat) for (const a of [0, 2, 3]) {   // cùng một nửa mặt cầu với khoá gốc, không thì đường cong đi vòng xa
        const ref = a === 3 ? P[2] : P[1];
        if (P[a].reduce((t, x, k) => t + x * ref[k], 0) < 0) for (let k = 0; k < n; k++) P[a][k] = -P[a][k];
      }
      const o = s * n;
      for (let k = 0; k < n; k++) out[o + k] = B[0] * P[0][k] + B[1] * P[1][k] + B[2] * P[2][k] + B[3] * P[3][k];
      if (quat) { const l = Math.hypot(out[o], out[o + 1], out[o + 2], out[o + 3]) || 1; for (let k = 0; k < 4; k++) out[o + k] /= l; }
      times[s] = T[i] + (T[i + 1] - T[i]) * u;
    }
    tr.times = times; tr.values = out;
  }
  return clip;
}

// Thu nhỏ biên độ clip về quanh tư thế trung bình (cho chim lượn: cánh gần như giữ yên, chỉ khẽ nhịp). keep = phần biên độ còn lại.
export function calmClip(clip, keep = 0.2) {
  for (const tr of clip.tracks) {
    const n = tr.getValueSize(), v = tr.values, m = tr.times.length, quat = tr.ValueTypeName === 'quaternion' && n === 4, mid = new Array(n).fill(0);
    for (let i = 0; i < m; i++) {
      const sign = quat && mid.reduce((s, x, k) => s + x * v[i * n + k], 0) < 0 ? -1 : 1;
      for (let k = 0; k < n; k++) mid[k] += sign * v[i * n + k];
    }
    const l = quat ? Math.hypot(...mid) || 1 : m;
    for (let k = 0; k < n; k++) mid[k] /= l;
    for (let i = 0; i < m; i++) {
      if (quat) Quaternion.slerpFlat(v, i * n, mid, 0, v, i * n, keep);
      else for (let k = 0; k < n; k++) v[i * n + k] = mid[k] + (v[i * n + k] - mid[k]) * keep;
    }
  }
  return clip;
}

// chuẩn bị clip của một tệp đúng một lần, TRƯỚC khi tạo mixer: khép vòng (chỉ khi clip hở), làm mịn
export function prepClips(gltf, { loop = false } = {}) {
  if (gltf.userData.prepped) return;
  gltf.userData.prepped = true;
  for (const c of gltf.animations) { if (loop) closeLoop(c); smoothClip(c); }
}
