/* Player: phát một chuỗi nước trên khối, đồng bộ với băng ký hiệu.
 * API: RB.player = createPlayer(anim, tape)
 *   load(moves, { onDone, autoplay, label }) (moves = chuỗi có ngoặc hoặc mảng; trạng thái hiện tại là điểm bắt đầu)
 *   play() pause() toggle() next() prev() seek(pos) (pos = số nước đã áp, 0..n) setSpeed(0.5|1|2|4) close()
 *   state() -> { active, playing, pos, n, speed } · onChange(fn) · isActive()
 * Khoá kéo lớp bằng tay khi đang active (opts.lock(bool)). Nước đi của player không vào lịch sử hoàn tác (noHistory). */
const SPEEDS = [0.5, 1, 2, 4];
export function createPlayer(anim, tape, opts = {}) {
  const N = window.RB.notation, listeners = [];
  let moves = [], pos = 0, active = false, mode = 'idle', target = 0, driving = false, speed = 1, onDone = null, running = false;
  const reduce = () => !!(window.RB.scene && window.RB.scene.reduce);
  const state = () => ({ active, playing: mode === 'play', pos, n: moves.length, speed });
  const emit = () => listeners.forEach((f) => f(state()));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const hl = () => tape.setCurrent(running ? pos : pos - 1);
  async function step(dir, sp) {
    const m = dir > 0 ? moves[pos] : N.invert([moves[pos - 1]])[0];
    running = true; if (dir < 0) tape.setCurrent(pos - 1); else hl();
    await anim.move(m, { speed: sp, noHistory: true, source: 'player' });
    running = false; pos += dir; hl(); emit();
  }
  async function drive() {
    if (driving) return; driving = true;
    for (;;) {
      if (mode === 'play') {
        if (pos >= moves.length) { mode = 'idle'; const cb = onDone; emit(); if (cb) cb(); break; }
        await step(1, speed); if (mode === 'play') await sleep((reduce() ? 450 : 120) / speed);
      } else if (mode === 'seek') {
        if (pos === target) { mode = 'idle'; break; }
        await step(target > pos ? 1 : -1, Math.max(3, speed * 2));
      } else break;
    }
    driving = false; emit();
  }
  function seek(p) { if (!active) return; target = Math.max(0, Math.min(moves.length, p)); mode = 'seek'; emit(); drive(); }
  function load(src, o = {}) {
    const arr = N.parse(src); if (!arr.length) return false;
    moves = arr; pos = 0; active = true; mode = 'idle'; onDone = o.onDone || null; running = false;
    tape.setSequence(src); tape.onJump((i) => seek(i + 1)); if (opts.lock) opts.lock(true);
    emit(); if (o.autoplay) play(); return true;
  }
  function play() {
    if (!active) return;
    if (pos >= moves.length) { target = 0; mode = 'seek'; drive().then(() => { if (active) { mode = 'play'; drive(); } }); return; }
    mode = 'play'; emit(); drive();
  }
  function pause() { if (mode === 'play') { mode = 'idle'; emit(); } }
  return {
    load, play, pause, seek, toggle() { mode === 'play' ? pause() : play(); },
    next() { pause(); seek(pos + 1); }, prev() { pause(); seek(pos - 1); },
    setSpeed(s) { speed = SPEEDS.includes(s) ? s : 1; emit(); }, cycleSpeed() { this.setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]); },
    close() { mode = 'idle'; active = false; moves = []; pos = 0; onDone = null; if (opts.lock) opts.lock(false); emit(); if (opts.onClose) opts.onClose(); },
    state, isActive: () => active, onChange(f) { listeners.push(f); }, SPEEDS
  };
}
