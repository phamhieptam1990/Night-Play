/* rb-nxn-solver.js - cầu nối tới bộ giải 2×2 / 4×4 / 5×5 (rb-nxn.worker.js). 3×3 vẫn dùng RB.solver (Kociemba).
 * API: RB.nxnSolver = { init(n, onProgress) -> Promise, solve(n, state, onProgress) -> Promise<{ moves:[...], phases:[{ id, from, to }] }>, isReady(n) }.
 * Lỗi bộ giải (khối sai) = Error có message tiếng Việt. Không có Worker: báo lỗi rõ ràng (không lui về luồng chính vì 4×4/5×5 nặng). */
(function () {
  var base = '';
  try { var cs = document.currentScript; base = cs ? cs.src.replace(/[^\/]*$/, '') : ''; } catch (e) { base = ''; }
  var worker = null, ready = {}, initP = {}, pending = {}, seq = 0, listeners = [];
  function emit(p) { listeners.forEach(function (f) { try { f(p); } catch (e) { /* bỏ qua */ } }); }
  function start() {
    if (worker) return worker;
    if (typeof Worker === 'undefined') throw new Error('Trình duyệt chưa hỗ trợ bộ giải này.');
    worker = new Worker(base + 'rb-nxn.worker.js');
    worker.onmessage = function (ev) {
      var m = ev.data, p;
      if (m.cmd === 'progress') emit(m.p);
      else if (m.cmd === 'init' && pending['i' + m.n]) { p = pending['i' + m.n]; delete pending['i' + m.n]; p.res(); }
      else if (m.cmd === 'solve' && pending[m.id]) { p = pending[m.id]; delete pending[m.id]; if (m.error) p.rej(new Error(m.error)); else p.res({ moves: m.moves, phases: m.phases }); }
    };
    worker.onerror = function () {
      worker = null; initP = {}; ready = {};
      Object.keys(pending).forEach(function (k) { pending[k].rej(new Error('Bộ giải gặp lỗi, thử lại nhé.')); delete pending[k]; });
    };
    return worker;
  }
  function init(n, onProgress) {
    if (onProgress) listeners.push(onProgress);
    if (ready[n]) { if (onProgress) onProgress(1); return Promise.resolve(); }
    if (!initP[n]) initP[n] = new Promise(function (res, rej) { try { pending['i' + n] = { res: res, rej: rej }; start().postMessage({ cmd: 'init', n: n }); } catch (e) { rej(e); } })
      .then(function () { ready[n] = true; }, function (e) { initP[n] = null; throw e; });
    return initP[n];
  }
  function solve(n, state, onProgress) {
    var eng = window.RB.nxn.make(n);
    if (eng.isSolved(state)) return Promise.resolve({ moves: [], phases: [] });
    return init(n, onProgress).then(function () {
      return new Promise(function (res, rej) { var id = ++seq; pending[id] = { res: res, rej: rej }; worker.postMessage({ cmd: 'solve', id: id, n: n, state: state }); });
    });
  }
  window.RB = window.RB || {};
  RB.nxnSolver = { init: init, solve: solve, isReady: function (n) { return !!ready[n]; } };
})();
