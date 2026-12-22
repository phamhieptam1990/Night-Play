/* rb-nxn.worker.js - bộ giải 2×2 (tối ưu) và 4×4 / 5×5 (rút gọn) chạy ngoài luồng chính.
 * Nhận {cmd:'init', n} -> {cmd:'progress', p:0..1} rồi {cmd:'init', n}. Nhận {cmd:'solve', id, n, state} -> {cmd:'solve', id, moves, phases} hoặc {cmd:'solve', id, error}.
 * phases = [{ id:'opt'|'centers'|'edges'|'parity'|'cube3', from, to }] (chỉ số nước). 4×4/5×5 cần bảng Kociemba cho pha 3×3 (cubejs, ~1,3 s lần đầu). */
importScripts('rb-notation.js', 'rb-nxn.js', 'rb-state.js', 'rb-validate.js', 'rb-nxn-sim.js', 'rb-nxn-lib.js', 'rb-nxn-greedy.js', 'rb-nxn-solve.js', 'rb-solve2.js',
  '../lib/cubejs/cube.js', '../lib/cubejs/solve.js');
var cubeReady = false, SOLVED54 = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';
function progress(p) { self.postMessage({ cmd: 'progress', p: p }); }
function initCube(lo, hi) {
  if (cubeReady) return;
  var mt = Object.keys(Cube.moveTables), pt = Object.keys(Cube.pruningTables), total = mt.length + pt.length, done = 0;
  mt.forEach(function (n) { Cube.computeMoveTables(n); progress(lo + (hi - lo) * ++done / total); });
  pt.forEach(function (n) { Cube.computePruningTables(n); progress(lo + (hi - lo) * ++done / total); });
  cubeReady = true;
}
function init(n) {
  progress(0);
  if (n === 2) RB.solve2.init();
  else { RB.nxnLib.make(RB.nxnSim.make(n)); progress(0.3); initCube(0.3, 1); }
}
function solve3(s) { return s === SOLVED54 ? [] : new Cube(Cube.fromString(s).toJSON()).solve(25).split(' ').filter(Boolean); }
function solve(n, state) {
  if (n === 2) { var mv = RB.solve2.solve(state); return { moves: mv, phases: mv.length ? [{ id: 'opt', from: 0, to: mv.length }] : [] }; }
  init(n);
  return RB.nxnSolve.solve(n, state, { validate: RB.validate, solve3: solve3 });
}
self.onmessage = function (e) {
  var a = e.data;
  try {
    if (a.cmd === 'init') { init(a.n); self.postMessage({ cmd: 'init', n: a.n }); }
    else if (a.cmd === 'solve') { var r = solve(a.n, a.state); self.postMessage({ cmd: 'solve', id: a.id, moves: r.moves, phases: r.phases }); }
  } catch (err) { self.postMessage({ cmd: 'solve', id: a.id, error: String(err && err.message || err) }); }
};
