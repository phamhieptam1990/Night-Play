// Nhạc nền ambient điện ảnh TỰ TẠO bằng code (không bản quyền, không giọng): pad hợp âm chậm + bass sâu + chuông lấp lánh + tiếng "vút" dâng trước mỗi lần cắt cảnh, kết thúc lắng xuống.
// mk(dur, cuts[]) -> Buffer WAV 16-bit stereo 44100 Hz (cuts = giây xảy ra chuyển cảnh)
const SR = 44100, TAU = Math.PI * 2, mid = (m) => 440 * Math.pow(2, (m - 69) / 12);
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const CH = [[45, 52, 57, 60, 64, 67], [41, 48, 53, 57, 60, 64], [48, 55, 60, 64, 67, 71], [43, 50, 55, 59, 62, 66]];   // Am9, Fmaj7, Cmaj7, Gadd
const PENT = [69, 72, 74, 76, 79, 81, 84];
function mk(dur, cuts, bpm = 96) {
  const n = Math.floor(dur * SR), L = new Float32Array(n), R = new Float32Array(n), seg = 6.6;
  const addTone = (t0, f, d, vol, att, pan) => { const i0 = Math.floor(t0 * SR), len = Math.floor(d * SR);
    for (let i = 0; i < len && i0 + i < n; i++) { if (i0 + i < 0) continue; const x = i / SR, e = Math.min(1, x / att) * Math.pow(Math.max(0, 1 - x / d), 1.6);
      const v = (Math.sin(TAU * f * x) + 0.45 * Math.sin(TAU * f * 2.003 * x + 1) + 0.2 * Math.sin(TAU * f * 3.01 * x)) * e * vol; L[i0 + i] += v * (1 - pan); R[i0 + i] += v * (1 + pan); } };
  for (let c = 0, t = 0; t < dur; c++, t += seg) CH[c % 4].forEach((m, k) => { [-0.7, 0.7].forEach((dt, j) => addTone(t - 0.8, mid(m) * (1 + dt * 0.0035), seg + 1.6, k === 0 ? 0.11 : 0.05, 1.8, (j ? 1 : -1) * 0.35)); });
  for (let t = 0.6; t < dur - 1.5; t += 0.55 + rnd() * 0.9) { const f = mid(PENT[Math.floor(rnd() * PENT.length)]); addTone(t, f, 2.4, 0.05, 0.004, rnd() * 1.2 - 0.6); }
  const sw = (t0, d, vol, up) => { let y = 0, y2 = 0; const i0 = Math.floor(t0 * SR), len = Math.floor(d * SR);   // vút: tiếng ồn lọc, dâng dần (up) hoặc tắt dần
    for (let i = 0; i < len && i0 + i < n; i++) { if (i0 + i < 0) continue; const k = i / len, w = up ? k * k : Math.pow(1 - k, 2), a = 0.02 + 0.5 * k; y += a * ((rnd() * 2 - 1) - y); y2 += a * (y - y2); const v = y2 * 3.2 * w * vol; L[i0 + i] += v; R[i0 + i] -= v * 0.6; } };
  const hit = (t0, vol) => { const i0 = Math.floor(t0 * SR), len = Math.floor(2.2 * SR); for (let i = 0; i < len && i0 + i < n; i++) { const x = i / SR, v = Math.sin(TAU * (38 + 55 * Math.exp(-x * 6)) * x) * Math.exp(-x * 2.1) * vol; L[i0 + i] += v; R[i0 + i] += v; } };
  const B = 60 / bpm, kick = (t0, vol) => { const i0 = Math.floor(t0 * SR), len = Math.floor(0.3 * SR); for (let i = 0; i < len && i0 + i < n; i++) { const x = i / SR, v = Math.sin(TAU * (46 + 110 * Math.exp(-x * 30)) * x) * Math.exp(-x * 9) * vol; L[i0 + i] += v; R[i0 + i] += v; } };
  const tick = (t0, vol) => { let p = 0; const i0 = Math.floor(t0 * SR), len = Math.floor(0.05 * SR); for (let i = 0; i < len && i0 + i < n; i++) { const x = rnd() * 2 - 1, v = (x - p) * Math.exp(-i / SR * 70) * vol; p = x; L[i0 + i] += v; R[i0 + i] += v * 0.8; } };
  hit(0.05, 0.7); for (let t = B * 1.5, k = 0; t < dur - 3; t += B, k++) { kick(t, k % 2 ? 0.2 : 0.3); tick(t + B / 2, 0.05); }   // nhịp trống trầm vào sau hook, tắt khi tới thẻ kết
  cuts.forEach((c, i) => { sw(c - 0.75, 0.85, 0.6, true); hit(c, i === cuts.length - 1 ? 0.55 : 0.38); });
  // vang (reverb) đơn giản: 4 đường trễ hồi tiếp
  const rev = (src, dst) => { [[0.071, 0.42], [0.113, 0.36], [0.157, 0.3], [0.211, 0.24]].forEach(([d, g]) => { const ds = Math.floor(d * SR); for (let i = ds; i < n; i++) dst[i] += src[i - ds] * g; }); };
  const rL = new Float32Array(n), rR = new Float32Array(n); rev(L, rL); rev(R, rR); for (let i = 0; i < n; i++) { L[i] += rL[i] * 0.55 + rR[i] * 0.2; R[i] += rR[i] * 0.55 + rL[i] * 0.2; }
  let pk = 0; for (let i = 0; i < n; i++) { const t = i / SR, g = Math.min(1, t / 0.4) * Math.min(1, Math.max(0, (dur - t) / 1.8)); L[i] *= g; R[i] *= g; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
  const out = Buffer.alloc(44 + n * 4), k = 0.89 / pk; out.write('RIFF', 0); out.writeUInt32LE(36 + n * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
  out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * k)) * 32767), 44 + i * 4); out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * k)) * 32767), 46 + i * 4); }
  return out;
}
module.exports = { mk };
