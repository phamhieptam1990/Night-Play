/* rb-solver.worker.js - chạy bộ giải Kociemba (cubejs, MIT) ngoài luồng chính.
 * Nhận {cmd:'init'} -> báo {cmd:'progress',p:0..1} rồi {cmd:'init',status:'ok'}.
 * Nhận {cmd:'solve',id,state} -> {cmd:'solve',id,moves:[...]} hoặc {cmd:'solve',id,error}. */
importScripts('../lib/cubejs/cube.js', '../lib/cubejs/solve.js');
var ready = false;
function init() {
  if (ready) return;
  var mt = Object.keys(Cube.moveTables), pt = Object.keys(Cube.pruningTables), total = mt.length + pt.length, done = 0;
  mt.forEach(function (n) { Cube.computeMoveTables(n); self.postMessage({ cmd: 'progress', p: ++done / total }); });
  pt.forEach(function (n) { Cube.computePruningTables(n); self.postMessage({ cmd: 'progress', p: ++done / total }); });
  ready = true;
}
function solve(state) {
  if (/^(U{9}R{9}F{9}D{9}L{9}B{9})$/.test(state)) return [];
  var s = new Cube(Cube.fromString(state).toJSON()).solve(25);
  return s.split(' ').filter(Boolean);
}
self.onmessage = function (e) {
  var a = e.data;
  try {
    if (a.cmd === 'init') { init(); self.postMessage({ cmd: 'init', status: 'ok' }); }
    else if (a.cmd === 'solve') { init(); self.postMessage({ cmd: 'solve', id: a.id, moves: solve(a.state) }); }
  } catch (err) { self.postMessage({ cmd: 'solve', id: a.id, error: String(err && err.message || err) }); }
};
