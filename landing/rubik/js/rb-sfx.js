/* rb-sfx.js - tiếng theo việc đang xảy ra trên khối: lướt + tách khi xoay lớp, nước đôi, xoay cả khối, hoàn tác, xáo, mảnh vào chỗ, xong một tầng, giải xong.
 * Làm sai không có tiếng phạt. "Vào chỗ/xong tầng/giải xong" chỉ kêu khi VƯỢT mức tốt nhất kể từ lần xáo/đặt lại (R rồi R' không kêu).
 * API: createSfx(anim) -> { stats(state), last() } · RB.sfx = { preview() (nút Nghe thử), play, last() }. */
import { play, unlock, voices, state } from './rb-audio.js';

export function createSfx(anim) {
  const RB = window.RB, S = RB.state, N = RB.notation, log = [];
  const emit = (name, o) => { const ok = play(name, o); log.push(name); if (log.length > 40) log.shift(); return ok; };
  const pieces = S.CUBIES.filter((c) => c.type !== 'center');
  const centreOf = {}; S.CUBIES.filter((c) => c.type === 'center').forEach((c) => { centreOf[S.FACELETS[c.facelets[0]].face] = c.facelets[0]; });
  function stats(st) {
    const ok = pieces.map((c) => c.facelets.every((i) => st.charAt(i) === st.charAt(centreOf[S.FACELETS[i].face])));
    const layers = 'URFDLB'.split('').filter((f) => pieces.every((c, i) => ok[i] || !c.facelets.some((k) => S.NORMAL[f].every((v, a) => !v || c.pos[a] === v)))).length;
    return { count: ok.filter(Boolean).length, layers };
  }
  let prev = null, best = null, lastScramble = -1e9;
  function progress(c) {   // trả true nếu đã kêu tiếng thưởng
    if (c.state.length !== 54 || /^[xyz]/.test(c.move)) { prev = c.state; return false; }
    const before = S.applySeq(c.state, N.invert([c.move]));
    if (!best || before !== prev) best = stats(before);   // xoay cả khối đặt prev mà chưa có best: thiếu dòng này thì ném lỗi, khối đứng hình
    prev = c.state; const now = stats(c.state);
    if (c.source === 'scramble') { best = now; return false; }
    const name = now.count > best.count && S.isSolved(c.state) ? 'solved' : now.layers > best.layers ? 'layer' : now.count > best.count ? 'place' : null;
    best = { count: Math.max(best.count, now.count), layers: Math.max(best.layers, now.layers) };
    if (name) emit(name, { delay: 0.06 });
    return !!name;
  }
  anim.on('start', (job) => {
    if (!job || !job.move || job.source === 'scramble' || job.source === 'undo') return;
    emit(/^[xyz]/.test(job.move) ? 'rotate' : 'turn', { vol: job.source === 'player' ? 0.6 : 1 });
  });
  anim.on('commit', (c) => {
    const soft = c.source === 'player' ? 0.6 : 1;
    if (c.source === 'scramble') {
      const now = performance.now(); if (now - lastScramble > 700) emit('scramble'); else emit('snap', { vol: 0.35 }); lastScramble = now; progress(c); return;
    }
    if (c.source === 'undo') { emit('undo'); emit('snap', { vol: 0.6, delay: 0.1 }); }
    else if (/^[xyz]/.test(c.move)) emit('snap', { vol: 0.45 * soft });
    else { emit('snap', { vol: soft }); if (/2/.test(c.move)) emit('snap', { vol: 0.75 * soft, delay: 0.075 }); }
    progress(c);
  });
  const api = { preview() { unlock(); emit('turn'); emit('snap', { delay: 0.14 }); emit('place', { delay: 0.3 }); }, play: emit, stats,
    last: () => log.slice(), clear: () => { log.length = 0; }, voices, state };
  RB.sfx = api;
  return api;
}
