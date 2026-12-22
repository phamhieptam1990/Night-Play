/* rb-solver.js - cầu nối tới bộ giải Kociemba (chạy trong Worker, lui về luồng chính nếu Worker lỗi).
 * API: RB.solver = { init(onProgress)->Promise, solve(state,onProgress)->Promise<moves[]>, hint(state)->Promise<nước đầu|null>,
 *   isReady() }. state = 54 ký tự URFDLB. Bảng tra sinh ~1-2 s lần đầu mỗi lần mở trang (không lưu IndexedDB vì nhanh
 * hơn cả đọc bảng vài MB). Khối có tâm lệch (đã x/y/z/M…) được xoay chuẩn hoá (RB.state.normalize), giải, rồi lời giải
 * được đổi về hệ nước của khối hiện tại (RB.state.mapMoves): áp lên khối người chơi -> mỗi mặt một màu. Khối sai bị từ chối bằng Error có thông báo tiếng Việt (RB.validate). */
(function () {
  var base = '';
  try { var cs = document.currentScript; base = cs ? cs.src.replace(/[^\/]*$/, '') : ''; } catch (e) { base = ''; }
  var worker = null, workerFailed = false, ready = false, initP = null, listeners = [], pending = {}, seq = 0, fallback = null;

  function emit(p) { listeners.forEach(function (f) { try { f(p); } catch (e) { /* bỏ qua */ } }); }

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Không tải được bộ giải')); };
      document.head.appendChild(s);
    });
  }
  function startFallback() {
    if (fallback) return fallback;
    fallback = loadScript(base + '../lib/cubejs/cube.js').then(function () { return loadScript(base + '../lib/cubejs/solve.js'); })
      .then(function () {
        return new Promise(function (res) {
          setTimeout(function () { window.Cube.initSolver(); emit(1); res(); }, 30);
        });
      });
    return fallback;
  }
  function fallbackSolve(state) {
    return startFallback().then(function () {
      return new window.Cube(window.Cube.fromString(state).toJSON()).solve(25).split(' ').filter(Boolean);
    });
  }

  function startWorker() {
    return new Promise(function (resolve, reject) {
      try { worker = new Worker(base + 'rb-solver.worker.js'); } catch (e) { return reject(e); }
      worker.onmessage = function (ev) {
        var m = ev.data;
        if (m.cmd === 'progress') emit(m.p);
        else if (m.cmd === 'init') resolve();
        else if (m.cmd === 'solve' && pending[m.id]) {
          var p = pending[m.id]; delete pending[m.id];
          if (m.error) p.rej(new Error(m.error)); else p.res(m.moves);
        }
      };
      worker.onerror = function (ev) { worker = null; reject(ev && ev.message ? new Error(ev.message) : new Error('worker')); };
      worker.postMessage({ cmd: 'init' });
    });
  }

  function init(onProgress) {
    if (onProgress) listeners.push(onProgress);
    if (ready) { if (onProgress) onProgress(1); return Promise.resolve(); }
    if (!initP) {
      initP = (workerFailed || typeof Worker === 'undefined' ? Promise.reject(new Error('no worker')) : startWorker())
        .catch(function () { workerFailed = true; worker = null; return startFallback(); })
        .then(function () { ready = true; });
    }
    return initP;
  }

  function solve(state, onProgress) {
    var v = RB.validate(state);
    if (!v.ok) { var er = new Error(v.message); er.validation = v; return Promise.reject(er); }
    if (RB.state.isSolved(state)) return Promise.resolve([]);
    var nz = RB.state.normalize(state);
    return init(onProgress).then(function () {
      if (workerFailed || !worker) return fallbackSolve(nz.state);
      return new Promise(function (res, rej) {
        var id = ++seq; pending[id] = { res: res, rej: rej };
        worker.postMessage({ cmd: 'solve', id: id, state: nz.state });
      });
    }).then(function (moves) { return nz.rot.length ? RB.state.mapMoves(nz.rot, moves) : moves; });
  }
  function hint(state) { return solve(state).then(function (m) { return m.length ? m[0] : null; }); }

  window.RB = window.RB || {};
  RB.solver = { init: init, solve: solve, hint: hint, isReady: function () { return ready; } };
})();
