// Mô phỏng ngập minh hoạ cho phòng thí nghiệm "Tại sao tàu chìm?": 16 khoang; khoang thủng đầy nước dần; nếu thủng từ 5 khoang trở lên, mũi chúi đủ sâu để nước tràn qua đỉnh vách
// (vách chỉ cao tới boong E) sang khoang kế, lần lượt về phía đuôi cho tới khi mũi chìm. Thủng ≤4 khoang: nước dừng ở vách, tàu nổi nghiêng.
// KHÔNG phải tính toán kỹ thuật: thông số làm tròn và chỉnh để khớp mốc lịch sử (5 khoang, va sượt, 22 hải lý/giờ → chìm sau ~2 giờ 40 phút). Hàm thuần, chạy được trên Node.
export const N = 16, LEN = [10, 13, 13, 15, 17, 17, 18, 17, 17, 16, 20, 14, 18, 18, 13, 9];             // chiều dài khoang (m) từ mũi, chỉ để minh hoạ
const TAPER = [0.45, 0.6, 0.78, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 0.95, 0.85, 0.7, 0.5];
export const PARAMS = { tau: 15, t0: 75, d: 40, tc: 50, deck: 15, frac: 0.4 };                                          // đã chỉnh để khớp mốc lịch sử
const X0 = LEN.reduce((a, b) => a + b, 0) / 2, BEAM = 24, AWP = 5600, DISP = 52000, GML = 330, RHO = 1.025, LMAX = 11;
export const centers = (() => { let s = 0; return LEN.map((l) => { const c = s + l / 2 - X0; s += l; return -c; }); })();      // +x về phía mũi
const CAP = LEN.map((l, i) => l * BEAM * 0.75 * TAPER[i] * LMAX), CAPSUM = CAP.reduce((a, b) => a + b, 0);
/** o = { n: khoang thủng 1-6, speed: hải lý/giờ, mode: 'side' | 'head' } → { frames (mỗi 1 phút): {t, p:[16 tỉ lệ đầy], trim (rad), sink (m, mũi chìm)}, sunkAt (phút|null), eff, cascade } */
export function simulate(o, maxMin = 360, P = PARAMS) {
  const v = Math.max(6, Math.min(24, o.speed || 22)), n = Math.max(1, Math.min(6, o.n | 0));
  const eff = o.mode === 'head' ? Math.min(n, 2) : Math.max(1, Math.min(6, Math.round(n * Math.pow(v / 22, 0.6))));       // tốc độ thấp → vết rách ngắn hơn
  const rate = Math.pow(v / 22, 1.3) * (o.mode === 'head' ? 0.7 : 1), tau = (P.tau * Math.sqrt(eff)) / rate, cascade = eff >= 5, frames = []; let sunkAt = null;
  for (let t = 0; t <= maxMin; t += 1) {
    const p = new Array(N).fill(0);
    for (let i = 0; i < eff; i++) p[i] = 1 - Math.exp(-t / tau);
    if (cascade) for (let j = eff; j < N; j++) { const s = P.t0 / rate + (j - eff) * (P.d / rate); p[j] = Math.max(0, Math.min(1, (t - s) / (P.tc / rate))); p[j] = p[j] * p[j] * (3 - 2 * p[j]); }
    let W = 0, M = 0; for (let i = 0; i < N; i++) { const V = p[i] * CAP[i]; W += V; M += V * centers[i]; }
    const trim = (M * RHO) / (DISP * GML), sink = W / AWP + trim * (X0 + 5);
    frames.push({ t, p, trim, sink });
    if (sink >= P.deck || W / CAPSUM >= P.frac) { sunkAt = t; break; }
  }
  const last = frames[frames.length - 1];
  return { frames, sunkAt, eff, cascade, sinkEnd: last.sink, trimEnd: last.trim };
}
