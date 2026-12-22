// Kiểm bộ giải 2×2 (tối ưu), 4×4, 5×5 (rút gọn): node scripts/rubik/check-nxn-solve.js [số lần mỗi cỡ=100]. Xáo -> giải -> áp lời giải -> isSolved; in thời gian + độ dài TB/max. Chỉ in lỗi + 1 dòng tóm tắt mỗi cỡ.
const path = require('path'), R = path.join(__dirname, '../../landing/rubik/');
const X = require(R + 'js/rb-nxn.js'), V = require(R + 'js/rb-validate.js'), S2 = require(R + 'js/rb-solve2.js'), NS = require(R + 'js/rb-nxn-solve.js');
const Cube = require(R + 'lib/cubejs/cube.js'); require(R + 'lib/cubejs/solve.js'); Cube.initSolver();
const K = +process.argv[2] || 100, errs = [], SOLVED54 = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';
const io = { validate: V, solve3: (s) => (s === SOLVED54 ? [] : new Cube(Cube.fromString(s).toJSON()).solve(25).split(' ').filter(Boolean)) };
const LIM = { 2: { avgMs: 200, max: 11 }, 4: { avgMs: 2500, avg: 200, max: 260 }, 5: { avgMs: 3500, avg: 300, max: 340 } };
for (const N of [2, 4, 5]) {
  const E = X.make(N); let sum = 0, max = 0, ts = 0, tmax = 0, ok = 0, t0 = Date.now(), seed = 11 * N;
  const rng = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  if (N === 2) S2.init(); else { try { NS.solve(N, E.applySeq(E.SOLVED, E.scramble(30, rng).join(' ')), io); } catch (e) { /* khởi động bảng */ } }
  const init = Date.now() - t0;
  for (let i = 0; i < K; i++) {
    const sc = E.scramble(null, rng), st = E.applySeq(E.SOLVED, sc.join(' ')), t = Date.now();
    try {
      const r = N === 2 ? { moves: S2.solve(st) } : NS.solve(N, st, io), dt = Date.now() - t;
      if (!E.isSolved(E.applySeq(st, r.moves))) { errs.push(`${N}x${N} #${i}: áp lời giải chưa xong khối`); continue; }
      if (r.phases) { let e = 0; r.phases.forEach((p) => { if (p.from !== e) errs.push(`${N}x${N} #${i}: pha ${p.id} không liền mạch`); e = p.to; }); if (e !== r.moves.length) errs.push(`${N}x${N} #${i}: pha không phủ hết nước`); }
      ok++; sum += r.moves.length; max = Math.max(max, r.moves.length); ts += dt; tmax = Math.max(tmax, dt);
    } catch (e) { errs.push(`${N}x${N} #${i}: ${e.message}`); }
  }
  const avg = sum / Math.max(1, ok), lim = LIM[N];
  console.log(`${N}x${N}: ${ok}/${K} xong · độ dài TB ${avg.toFixed(1)} max ${max} · thời gian TB ${(ts / Math.max(1, ok)).toFixed(0)} ms max ${tmax} ms · khởi động ${init} ms`);
  if (ok < K) errs.push(`${N}x${N}: ${K - ok} khối không giải được`);
  if (max > lim.max) errs.push(`${N}x${N}: lời giải dài nhất ${max} > ${lim.max}`);
  if (lim.avg && avg > lim.avg) errs.push(`${N}x${N}: độ dài TB ${avg.toFixed(1)} > ${lim.avg}`);
  if (ts / Math.max(1, ok) > lim.avgMs) errs.push(`${N}x${N}: thời gian TB > ${lim.avgMs} ms`);
}
if (errs.length) { console.log(errs.slice(0, 40).join('\n')); process.exit(1); }
console.log('check-nxn-solve ✓');
