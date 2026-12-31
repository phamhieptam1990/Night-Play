/* Dải điều khiển 1 tay (dưới, trên thanh tab): Xáo · Hoàn tác · Làm lại · Giải giúp; chế độ Player: ✕ ⏮ ▶/⏸ ⏭ tốc độ.
 * Lịch sử hoàn tác/làm lại: chỉ nước TAY của người chơi (nước từ player/xáo không vào lịch sử). Băng ký hiệu ở chế độ chơi tự do
 * hiện lịch sử và chạm ký hiệu = hoàn tác/làm lại tới đó. reset() / sự kiện 'rb:state-set' xoá lịch sử.
 * Giải giúp: mở tờ rb-help.js (gợi ý 1 nước / giải cả khối) dùng RB.solver. */
import { createHelp } from './rb-help.js';
import { createPhase } from './rb-phase.js';
const $ = (id) => document.getElementById(id);
const PLAY = '<path d="M8 5.2v13.6a.6.6 0 00.9.5l10.8-6.8a.6.6 0 000-1L8.9 4.7a.6.6 0 00-.9.5z" fill="currentColor" stroke="none"/>';
const PAUSE = '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>';

export function createControls({ anim, tape, player, scene, input }) {
  const N = window.RB.notation, S = { isSolved: (st) => window.RB.dim.eng().isSolved(st), scramble: () => window.RB.dim.eng().scramble() };   // theo cỡ khối đang chơi
  let hist = [], redo = [];
  const el = { scr: $('rb-b-scramble'), undo: $('rb-b-undo'), redo: $('rb-b-redo'), solve: $('rb-b-solve'), play: $('rb-b-play'),
    prev: $('rb-b-prev'), next: $('rb-b-next'),
    close: $('rb-b-close'), speed: $('rb-b-speed'), barP: $('rb-bar-play'), barR: $('rb-bar-player') };
  const dis = (b, v) => { b.disabled = !!v; };
  const placeholder = 'Kéo vào khối để xoay lớp';

  function refresh() {
    dis(el.undo, !hist.length); dis(el.redo, !redo.length);
    const solver = !!(window.RB.solver && typeof window.RB.solver.solve === 'function');
    el.solve.setAttribute('aria-disabled', solver ? 'false' : 'true'); el.solve.classList.toggle('soon', !solver);
    el.solve.querySelector('small').textContent = solver ? '' : 'Sắp có';
    if (player.isActive()) return;
    const all = hist.concat(redo);
    if (all.length) { tape.setSequence(all); tape.setCurrent(hist.length - 1, true); } else tape.setPlaceholder(placeholder);
  }
  const reset = () => { hist = []; redo = []; refresh(); };   // xoá lịch sử hoàn tác/làm lại (thoát bài học, đặt khối từ tab Giải)
  addEventListener('rb:state-set', reset);
  function pushUser(m) {   // gộp nước liền kề cùng lớp trên băng: R R -> R2, R2 R -> R', R R' -> (bỏ)
    const last = hist[hist.length - 1];
    if (last) {
      const a = N.split(last), b = N.split(m);
      if (a.face === b.face) { const j = N.join(a.face, a.turns + b.turns); hist.pop(); if (j) hist.push(j); return; }
    }
    hist.push(m);
  }
  let focusT = 0;   // chế độ tập trung: nước tay đầu tiên ẩn tab bar; hiện lại sau ~2 s không xoay, khi chạm vùng trống hoặc khi khối xong
  const unfocus = () => { clearTimeout(focusT); document.body.classList.remove('rb-focus'); };
  addEventListener('pointerdown', (e) => { if (!e.target.closest || !e.target.closest('#rb-canvas')) return; if (!anim.isBusy()) unfocus(); }, true);
  anim.on('commit', (c) => {
    if (c.source !== 'user' || document.body.classList.contains('rb-kp-on')) return;
    document.body.classList.add('rb-focus'); clearTimeout(focusT); focusT = setTimeout(unfocus, 2000); if (S.isSolved(c.state)) unfocus();
  });
  anim.on('commit', (c) => { if (!c.noHistory && (c.source === 'user' || c.source === 'hold')) { pushUser(c.move); redo = []; if (!player.isActive()) refresh(); } });
  let groups = [];   // công thức áp một lần (rb-recipes.js) = một bước hoàn tác: { end: độ dài hist sau khi áp, n: số mục }
  function undo(sp) {
    if (!hist.length || player.isActive()) return; while (groups.length && groups[groups.length - 1].end > hist.length) groups.pop();
    const g = groups[groups.length - 1], n = g && g.end === hist.length ? g.n : 1; if (n > 1) groups.pop();
    for (let i = 0; i < n && hist.length; i++) { const m = hist.pop(); redo.push(m); anim.move(N.invert([m])[0], { speed: (sp || 1.4) * (n > 1 ? 1.8 : 1), noHistory: true, source: 'undo' }); }
    refresh(); }
  function redoMove(sp) { if (!redo.length || player.isActive()) return; const m = redo.pop(); hist.push(m); anim.move(m, { speed: sp || 1.4, noHistory: true, source: 'redo' }); refresh(); }
  function scramble() {   // xáo luôn bắt đầu từ khối đã giải ở hướng chuẩn (vàng trên)
    if (anim.isBusy()) return; if (player.isActive()) player.close();
    anim.setState(window.RB.home.state(window.RB.dim.eng())); dispatchEvent(new CustomEvent('rb:state-set', { detail: {} }));
    S.scramble().forEach((m) => anim.move(m, { speed: 3.4, noHistory: true, source: 'scramble' }));
  }
  tape.onJump((i) => { const want = i + 1; while (hist.length > want) undo(2.6); while (hist.length < want && redo.length) redoMove(2.6); });

  const phase = createPhase(player);
  const help = createHelp({
    isSolved: () => S.isSolved(anim.getState()),
    onHint(m) {   // làm sáng nước đó trên băng rồi chạy 1 nước (vào lịch sử như nước tay, hoàn tác được)
      if (player.isActive()) player.close();
      redo = []; tape.setSequence(hist.concat([m])); tape.setCurrent(hist.length);
      anim.move(m, { speed: 1.1, source: 'user' });
    },
    onSolve: (moves, phases) => playSolution(moves, phases)
  });
  function playSolution(moves, phases) {   // phases (2×2/4×4/5×5): chia nhóm trên băng ký hiệu theo pha + thanh pha rb-phase.js; tab Giải cũng gọi (RB.playSolution)
    hist = []; redo = [];
    const grouped = phases && phases.length > 1 ? phases.map((p) => '(' + moves.slice(p.from, p.to).join(' ') + ')').join(' ') : moves;
    phase.set(phases);
    player.load(grouped, { autoplay: true, onDone: () => { if (S.isSolved(anim.getState())) { help.toast('Giải xong rồi!'); if (window.RB.fx) window.RB.fx.confetti(); } } });
  }
  window.RB.playSolution = playSolution;
  function solve() { if (player.isActive() || anim.isBusy()) return; help.isOpen() ? help.close() : help.open(); }
  const icon = (b, p) => { b.querySelector('svg').innerHTML = p; };
  function syncPlayer(st) {
    el.barP.hidden = st.active; el.barR.hidden = !st.active; document.body.classList.toggle('rb-player-on', st.active);
    icon(el.play, st.playing ? PAUSE : PLAY); el.play.setAttribute('aria-label', st.playing ? 'Tạm dừng' : (st.pos >= st.n && st.n ? 'Phát lại' : 'Phát'));
    dis(el.prev, st.pos <= 0); dis(el.next, st.pos >= st.n);
    el.speed.textContent = st.speed + '×'; el.speed.setAttribute('aria-label', 'Tốc độ ' + st.speed + ' lần, bấm để đổi');
    if (!st.active) refresh();
  }
  player.onChange(syncPlayer);
  el.scr.addEventListener('click', scramble);
  el.undo.addEventListener('click', () => undo());
  el.redo.addEventListener('click', () => redoMove());
  el.solve.addEventListener('click', solve);
  el.play.addEventListener('click', () => player.toggle());
  el.prev.addEventListener('click', () => player.prev());
  el.next.addEventListener('click', () => player.next());
  el.speed.addEventListener('click', () => player.cycleSpeed());
  el.close.addEventListener('click', () => player.close());
  addEventListener('rb:solver-ready', refresh);
  syncPlayer(player.state()); refresh();
  return { group(n) { if (n > 1) groups.push({ end: hist.length, n }); }, undo, redo: redoMove, scramble, refresh, reset, history: () => hist.slice(), setHistory(h) { hist = h.filter((m) => typeof m === 'string').slice(-200); redo = []; refresh(); } };
}
