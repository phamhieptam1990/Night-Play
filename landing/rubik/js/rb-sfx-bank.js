/* rb-sfx-bank.js - tổng hợp sẵn các tiếng nhựa/chuông thành mảng mẫu (không tệp âm). Toán thuần, chạy một lần khi mở khoá âm (vài ms).
 * makeBank(sampleRate) -> { tên: [Float32Array, …biến thể] }. Đỉnh mỗi tiếng ≤ PEAK nên chồng vài tiếng vẫn còn đầu trống cho bộ nén. */
export const PEAK = 0.6;

function rng(seed) { let s = seed % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 1073741823.5 - 1; }
function make(sr, sec, fn) { const d = new Float32Array(Math.ceil(sr * sec)); for (let i = 0; i < d.length; i++) d[i] = fn(i / sr, i); return d; }
function norm(d, peak) {
  let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
  const k = m ? peak / m : 0, tail = Math.min(200, d.length);
  for (let i = 0; i < d.length; i++) d[i] *= k;
  for (let i = 0; i < tail; i++) d[d.length - 1 - i] *= i / tail;   // đuôi về 0: không lụp bụp
  return d;
}
const TAU = Math.PI * 2;
// tiếng lướt: nhiễu lọc thông dải quét tần số, phồng rồi xẹp
function swish(sr, seed, sec, f0, f1) {
  const n = rng(seed); let low = 0, band = 0;
  return make(sr, sec, (t) => {
    const p = t / sec, f = 2 * Math.sin(Math.PI * (f0 + (f1 - f0) * p) / sr);
    low += f * band; const high = n() - low - 0.9 * band; band += f * high;
    return band * Math.pow(Math.sin(Math.PI * p), 1.6);
  });
}
// "tách" khớp: nhiễu rất ngắn + thân cộc trầm + vang nhựa
function snap(sr, seed, hz) {
  const n = rng(seed); let prev = 0;
  return make(sr, 0.07, (t) => {
    const w = n(), hp = w - prev; prev = w;
    return hp * 0.7 * Math.exp(-t / 0.004) + Math.sin(TAU * hz * t) * 0.5 * Math.exp(-t / 0.012) + Math.sin(TAU * (190 - 1200 * t) * t) * 0.8 * Math.exp(-t / 0.018);
  });
}
// chuỗi nốt chuông (mảnh vào chỗ, xong tầng, giải xong)
function chime(sr, notes, gap, len) {
  return make(sr, gap * (notes.length - 1) + len, (t) => {
    let v = 0;
    notes.forEach((f, i) => { const u = t - i * gap; if (u < 0) return;
      v += (Math.sin(TAU * f * u) + 0.3 * Math.sin(TAU * 2.01 * f * u)) * Math.min(1, u / 0.004) * Math.exp(-u / (len * 0.32)); });
    return v;
  });
}

export function makeBank(sr) {
  const clack = [snap(sr, 11, 1900), snap(sr, 29, 2250), snap(sr, 47, 2050), snap(sr, 71, 1750)];
  const rattle = make(sr, 0.5, () => 0);
  [0, 0.07, 0.13, 0.21, 0.27, 0.34, 0.42].forEach((at, i) => { const c = clack[i % 4], o = Math.floor(at * sr); for (let k = 0; k < c.length && o + k < rattle.length; k++) rattle[o + k] += c[k]; });
  return {
    turn: [swish(sr, 3, 0.13, 900, 2600), swish(sr, 5, 0.12, 1100, 3000), swish(sr, 9, 0.14, 800, 2300)].map((d) => norm(d, PEAK * 0.45)),
    snap: clack.map((d) => norm(d, PEAK)),
    rotate: [norm(swish(sr, 13, 0.3, 350, 1500), PEAK * 0.55)],
    undo: [norm(swish(sr, 17, 0.16, 2800, 700), PEAK * 0.6)],
    scramble: [norm(rattle, PEAK * 0.9)],
    place: [norm(chime(sr, [880, 1318.5], 0.07, 0.22), PEAK * 0.6)],
    layer: [norm(chime(sr, [659.3, 830.6, 987.8, 1318.5], 0.08, 0.34), PEAK * 0.7)],
    solved: [norm(chime(sr, [523.3, 659.3, 784, 1046.5, 784, 1318.5], 0.11, 0.6), PEAK * 0.8)]
  };
}
