/* rb-alg-drill.js - "Tự bấm theo": đặt ca lên khối rồi người chơi tự bấm đúng từng nước; phím kế tiếp sáng, sai thì chặn + rung đỏ, xong chấm giờ/TPS/chính xác.
 * API: createDrill({ anim, tape, input }) -> { start(alg, cb{onStep,onBad,onDone}), stop(), active(), next() (nước kế hoặc null), progress() -> {i,n,mistakes} }
 *      placeCase(anim, input, alg) -> Promise (đặt khối vào ca của công thức) · stats = { get(id), record(id, res) -> newBest } (localStorage 'rb-alg-stats').
 * Chặn nước sai bằng RB.input.setFilter(fn(move,source)) nếu có; không có thì cho đi rồi hoàn tác. Tiến theo bước, hoàn tất khi nước cuối được commit.
 * Nước X2 chấp nhận X2 hoặc hai lần X/X' cùng chiều. Bàn phím chạm (RB.keypad) nếu có: highlight/flash. Nhập tay kéo hoặc phím máy cũng được. */
import { caseState } from './rb-alg-chart.js';

const KEY = 'rb-alg-stats', INTERNAL = ['player', 'scramble', 'lesson', 'undo', 'redo', 'solve', 'setup', 'drill'];
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
export const stats = {
  get: (id) => read()[id] || null,
  record(id, r) {
    const d = read(), s = d[id] || { runs: 0, best: null }; s.runs += 1;
    const nb = !!r.ok && (!s.best || r.ms < s.best.ms); if (nb) s.best = { ms: Math.round(r.ms), tps: +r.tps.toFixed(2) };
    d[id] = s; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* bỏ qua */ }
    return nb;
  }
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function placeCase(anim, input, alg, faces) {
  if (input.setEnabled) input.setEnabled(false);
  anim.clear(); for (let i = 0; i < 80 && anim.isBusy(); i++) await wait(30);
  anim.setState(caseState(alg, faces)); if (input.setEnabled) input.setEnabled(true);
}

export function createDrill({ anim, tape, input }) {
  const N = window.RB.notation, K = () => window.RB.keypad;
  let alg = null, seq = [], idx = 0, part = null, t0 = 0, bad = 0, cb = {}, on = false, hasFilter = false, done = false;
  const nextMove = () => (part ? part : idx < seq.length ? seq[idx] : null);
  function judge(m) {   // 'ok' | 'half' | 'bad'
    const e = seq[idx]; if (e === undefined) return 'bad';
    if (part) return m === part ? 'ok' : 'bad';
    if (m === e) return 'ok';
    const ps = N.split(e), pm = N.split(m);
    return ps.turns === 2 && pm.face === ps.face && pm.turns !== 2 ? 'half' : 'bad';
  }
  function show() {
    const k = K(); tape.setSequence(seq); tape.setCurrent(idx - 1); if (k && k.highlight) k.highlight(done ? null : nextMove());
    if (cb.onStep) cb.onStep(api.progress(), nextMove());
  }
  function accept(m, r) {
    if (!t0) t0 = performance.now();
    if (r === 'half') part = m; else { part = null; idx++; }
    const k = K(); if (k && k.flash) k.flash(m, 'ok');
    show();
  }
  function reject(m) {
    bad++; const k = K(); if (k && k.flash) k.flash(m, 'bad');
    if (cb.onBad) cb.onBad(m, nextMove(), bad);
  }
  const filter = (m, src) => {
    if (!on || done || INTERNAL.indexOf(src) >= 0) return true;
    const r = judge(m); if (r === 'bad') { reject(m); return false; }
    accept(m, r); return true;
  };
  function finish() {
    done = true; const ms = Math.max(1, performance.now() - t0), n = seq.length, tps = n / (ms / 1000), acc = Math.round(100 * n / (n + bad));
    const k = K(); if (k && k.highlight) k.highlight(null);
    const res = { ok: true, ms, tps, acc, n, mistakes: bad }; res.newBest = stats.record(alg.id, res);
    if (window.RB.srs) window.RB.srs.review(alg.id, window.RB.srs.quality({ ok: true, tps, target: Math.max(2, n / 4), mistakes: bad }));
    if (cb.onDone) cb.onDone(res);
  }
  function settle() {   // chờ hàng đợi xoay xong rồi mới chấm
    if (done) return; if (anim.isBusy() || (anim.pending && anim.pending())) { setTimeout(settle, 40); return; }
    finish();
  }
  anim.on('commit', (c) => {
    if (!on || done || c.source === 'drill' || INTERNAL.indexOf(c.source) >= 0) return;
    if (!hasFilter) {   // không có bộ lọc: nước đã đi, kiểm sau rồi hoàn tác nếu sai
      const r = judge(c.move); if (r === 'bad') { reject(c.move); anim.move(N.invert([c.move])[0], { speed: 3, noHistory: true, source: 'drill' }); return; }
      accept(c.move, r);
    }
    if (idx >= seq.length && !part) settle();
  });
  const api = {
    active: () => on, next: nextMove, progress: () => ({ i: idx, n: seq.length, mistakes: bad }),
    start(a, c = {}) {
      alg = a; seq = N.parse(a.alg); idx = 0; part = null; t0 = 0; bad = 0; cb = c; on = true; done = false;
      hasFilter = !!(input.setFilter); if (hasFilter) input.setFilter(filter);
      if (window.RB.srs) window.RB.srs.add(a.id);
      show();
    },
    stop() { on = false; done = false; if (input.setFilter) input.setFilter(null); const k = K(); if (k && k.highlight) k.highlight(null); },
    elapsed: () => (t0 ? performance.now() - t0 : 0), isDone: () => done
  };
  return api;
}
