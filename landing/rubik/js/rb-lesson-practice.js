/* rb-lesson-practice.js - bài Cơ bản 1-7 theo bốn nhịp: Xem (khối tự làm 1 thế) -> Làm cùng (thế khác, mũi tên từng nước)
 * -> Tự làm (3 thế, kính + dấu mắt + bóng đích)
 * -> Chắc tay (1 thế hay nhầm, khối thường). Kiểm theo trạng thái khối (RB.lbl.stage). Bí: Rubi hỏi có cần gợi ý; lạc tầng đã xong: lùi lại hoặc dìu tiếp.
 * Dùng chung thẻ/linh vật/nút của rb-lesson-run.js qua `sh`. API: createPractice(sh) -> { active(), start(lesson, opts), exit(), commit(c), act(), hint(), restart(),
 *   afterDemo(), tape(), info() }. RB.practiceCfg = { stuckMs, lostMs, seed }. Trạng thái dở lưu ở rb-practice-store.js (đúng nhịp, đúng thế, đúng nước).
 * opts.single = { b, why, rec, save(rec) }: đúng một thế ở nhịp b, không đụng tiến độ bài (buổi 3 phút). opts.stepDone(): xong một nhịp thì nút chính gọi hàm này. */
import { setMood, cheer } from './rb-mascot.js';
import { describe } from './rb-tape.js';
import { createMoveArrow } from './rb-move-arrow.js';
import { get as load, put } from './rb-practice-store.js';
import { tr, pick } from './rb-lesson-run.js';
import { createChoices } from './rb-choices.js';

const BEATS = [['Xem', 'Watch'], ['Làm cùng', 'Together'], ['Tự làm', 'On your own'], ['Chắc tay', 'Master']];

export function createPractice(sh) {
  const RB = window.RB, G = RB.practiceGuide, C = RB.caseGen, N = RB.notation;
  const cfg = RB.practiceCfg = Object.assign({ stuckMs: 20000, lostMs: 10000, seed: null }, RB.practiceCfg);
  const arrow = createMoveArrow(sh.scene);
  const box = createChoices(sh);
  let L = null, k = 0, one = false, opts = {}, rec = null, cs = null, guide = null, view = '', card = '', hinting = false, back = null, token = 0, tIdle = 0;

  const say = (t, mood) => { sh.say(t); setMood(sh.mascot, mood || 'idle'); };
  const guided = () => !!cs && (cs.b === 1 || cs.assist);
  const stage = (st) => RB.lbl.stage(st);
  const save = () => { if (!L) return; if (one) opts.single.save(rec); else put(L.id, rec); };
  const moveText = (m) => m + ': ' + describe(m) + '.';

  function head() {
    if (!L) return;
    if (one) {
      sh.eyebrow.innerHTML = '<span>' + (opts.single.why === 'challenge' ? tr('Thử thách nhỏ', 'Small challenge') : tr('Ôn lại', 'Review')) + ' · ' + tr('Bài ', 'Lesson ') + L.n + '</span>';
      return;
    }
    const b = view === 'demo' ? 0 : cs.b, name = pick(BEATS[b]) + (b === 2 ? ' ' + (cs.i + 1) + '/3' : '');
    const pips = [0, 1, 2, 3].map((n) => {
      const part = n === 2 && rec.b === 2 && rec.top < 3 ? rec.i / 3 : 0;
      return '<i class="' + (n < rec.top ? 'done' : '') + (n === b ? ' cur' : '') + '"' + (part ? ' style="--f:' + Math.round(part * 100) + '%"' : '') + '></i>';
    }).join('');
    sh.eyebrow.innerHTML = '<span>' + tr('Bài ', 'Lesson ') + (L.n != null ? L.n : L.id) + ' · ' + name + '</span><span class="rb-beats" role="img" aria-label="' +
      tr('Nhịp ' + (b + 1) + ' trong 4, đã xong ' + rec.top, 'Beat ' + (b + 1) + ' of 4, ' + rec.top + ' done') + '">' + pips + '</span>';
  }
  const choices = (a, b) => box.show(a, b, card);
  function closeCard() { if (!card && !box.shown()) return; card = ''; choices('', ''); }
  const stop = () => clearTimeout(tIdle);

  function newCase(b, i) {
    const sp = C.spec(k, b, i, rec.round || 0), seed = cfg.seed == null ? null : cfg.seed + L.id * 1000 + (rec.round || 0) * 100 + b * 10 + i;
    const c = C.make(k, { left: sp.left, kind: sp.kind, avoid: rec.sigs, seed });
    rec.sigs = rec.sigs.concat(c.sig).slice(-10);
    return { b, i, seed: c.seed, kind: c.kind, state: c.state, solution: c.solution, now: c.state, hist: [], trail: [], ok: c.state, okLen: 0, okHist: [], off: 0,
      assist: false, done: false };
  }
  function go(b, i) {
    rec.b = b; rec.i = i;
    cs = rec.cs && rec.cs.b === b && rec.cs.i === i && !rec.cs.done ? rec.cs : newCase(b, i);
    rec.cs = cs; save();
    return b === 0 ? demo(cs) : play(cs);
  }
  function guides(c) {   // mức trợ giúp giảm dần theo nhịp
    const track = L.track || L.focus;
    if (c.b === 3) { sh.hl.clear(); sh.tools.setLesson(null); return; }
    sh.tools.setLesson(L); sh.hl.set(track, { state: c.state, home: !!L.track, mark: L.mark, ori: L.markOri, noArrow: c.b === 2 });
  }
  function quiet() { stop(); closeCard(); hinting = false; arrow.hide(); sh.kp(null); sh.act.hidden = false; }

  async function demo(c) {
    const my = ++token; view = 'demo'; quiet(); sh.setMode('load'); sh.setWon(false); sh.win.hidden = true; sh.ctl.hidden = true; sh.tools.closeKeys();
    if (sh.player.isActive()) sh.player.close();
    await sh.resetTo(c.state); if (my !== token) return;
    sh.setMode('xem'); guides({ b: 0, state: c.state }); head(); say(pick(L.name) + '. ' + pick(L.say[0])); sh.labelAct((back ? tr('Tiếp tục', 'Resume') : tr('Làm cùng', 'Together')) + ' ›', 'go');
    sh.player.load(c.solution, { autoplay: true, onDone: () => {
      if (my === token && view === 'demo') { say(tr('Xong một thế! Giờ tới lượt bạn.', 'One case done! Your turn now.'), 'happy'); sh.act.classList.add('pulse'); }
    } });
  }
  async function play(c) {
    const my = ++token; view = 'load'; quiet(); sh.setMode('load'); sh.setWon(false); sh.win.hidden = true;
    if (sh.player.isActive()) sh.player.close();
    await sh.resetTo(c.now); if (my !== token) return;
    const ctl = RB.controls; if (ctl && ctl.reset) { ctl.reset(); if (c.hist.length) ctl.setHistory(c.hist); }
    view = 'do'; sh.setMode('tay'); sh.ctl.hidden = false; sh.hintBtn.disabled = false; sh.tools.setHint(true); sh.undoBtn.disabled = !sh.undoable();
    guides(c); guide = guided() ? G.create(c.now, k) : null; head(); sh.labelAct(tr('Xem lại', 'Watch again'), 'alt');
    say(c.b === 1 ? tr('Làm cùng mình nhé. ', 'Let’s do it together. ') + nextText()
      : c.b === 3 ? tr('Thế hay nhầm. Bí thì bấm bóng đèn.', 'A tricky one. Stuck? Tap the bulb.')
        : c.assist ? nextText() : pick(L.say[1]));
    tape(); show(); arm();
  }
  function nextText() { const n = guide && guide.next(); return n ? moveText(n.move) : ''; }

  function tape() {
    if (!L || view !== 'do') return;
    const seq = (guided() || hinting) && guide ? guide.seq() : [];
    if (seq.length) { sh.scroll.setSequence(seq); sh.scroll.setCurrent(guide.index() - 1); }
    else if (cs.b === 2 && L.alg) { sh.scroll.setSequence(L.alg); sh.scroll.setCurrent(-1); }   // công thức của bài để tham khảo (không chỉ nước)
    else sh.scroll.setPlaceholder(cs.b === 3 ? tr('Không dấu chỉ', 'No guides') : tr('Tới bạn', 'Your turn'));
    sh.scroll.onJump(() => {});
  }
  function show() {
    const n = view === 'do' && (guided() || hinting) && guide ? guide.next() : null;
    if (n) { arrow.show(n.move); sh.kp(n.move); } else { arrow.hide(); sh.kp(null); }
  }
  function arm() {
    stop(); if (view !== 'do' || guided() || card) return;
    if (cs.off > G.limit(k)) { lost(); return; }
    tIdle = setTimeout(() => {
      if (!L || view !== 'do') return;
      if (sh.anim.isBusy() || (RB.compare && RB.compare.isOpen()) || document.hidden) { arm(); return; }
      if (cs.off > 0) lost(); else offer();
    }, cs.off > 0 ? cfg.lostMs : cfg.stuckMs);
  }
  function offer() {
    card = 'hint'; say(tr('Bí rồi à? Cần mình gợi ý không?', 'Stuck? Want a hint?'), 'think'); choices(tr('Gợi ý', 'Hint'), tr('Để mình nghĩ', 'Let me think'));
  }
  function lost() {
    stop(); card = 'lost'; arrow.hide(); sh.kp(null);
    say(pick([G.broken(cs.now).vi, G.broken(cs.now).en]) + tr('. Không sao cả.', '. No worries.'), 'think');
    choices(tr('Lùi lại', 'Step back'), tr('Dìu tiếp', 'Guide me'));
  }
  async function rewind() {
    const my = token, moves = N.invert(cs.trail.slice(cs.okLen)); view = 'load'; arrow.hide();
    if (sh.input.setEnabled) sh.input.setEnabled(false);
    if (moves.length <= 14) for (const m of moves) { if (my !== token) break; await sh.anim.move(m, { speed: 2.4, noHistory: true, source: 'lesson' }); }
    if (sh.input.setEnabled) sh.input.setEnabled(true);
    if (my !== token) return;
    if (sh.anim.getState() !== cs.ok) sh.anim.setState(cs.ok);
    cs.now = cs.ok; cs.trail = cs.trail.slice(0, cs.okLen); cs.off = 0; cs.hist = cs.okHist.slice(); view = 'do';
    const ctl = RB.controls; if (ctl && ctl.setHistory) ctl.setHistory(cs.hist);
    guide = null; sh.undoBtn.disabled = !sh.undoable(); say(tr('Về lúc còn đúng rồi. Làm tiếp nhé.', 'Back to where it was right. Carry on.')); tape(); save(); arm();
  }
  box.onPick((n) => {
    if (!L) return;
    if (card === 'hint') { closeCard(); if (n === '1') hint(); else { say(pick(L.say[1])); arm(); } return; }
    if (card === 'lost') {
      closeCard();
      if (n === '1') rewind(); else { cs.assist = true; guide = G.create(cs.now, k); say(tr('Theo mũi tên nhé. ', 'Follow the arrow. ') + nextText()); tape(); show(); save(); stop(); }
      return;
    }
    if (opts.onNext) opts.onNext(L.id + 1);   // "Bài tiếp" sau Làm cùng
  });

  function hint() {
    if (!L || view !== 'do') return;
    closeCard(); cs.hinted = true;
    if (guided()) { say(pick(L.hint) + ' ' + nextText(), 'think'); show(); return; }
    if (!guide || (guide.offCount() && G.lowerOk(cs.now, k)) || !guide.next()) guide = G.create(cs.now, k);
    hinting = true; const n = guide.next();
    say(n ? (n.back ? tr('Xoay lại trước đã. ', 'Turn it back first. ') : pick(L.hint) + ' ') + moveText(n.move) : pick(L.hint), 'think');
    tape(); show(); arm();
  }

  function finish() {
    view = 'done'; stop(); closeCard(); arrow.hide(); sh.kp(null); sh.act.hidden = false; cs.done = true; hinting = false;
    sh.setWon(true); sh.tools.closeKeys(); sh.undoBtn.disabled = true; sh.hintBtn.disabled = true; cheer(sh.mascot, 2500);
    const last = L.last || L.id === 7, b = cs.b; rec.cs = null;
    if (opts.onBeat) opts.onBeat({ k, beat: b, clean: !cs.assist && !cs.hinted });
    if (one) {
      save(); sh.celebrate(); say(tr('Được rồi! Tay vẫn nhớ.', 'Nice! Your hands remember.'), 'happy'); sh.labelAct(tr('Tiếp', 'Continue') + ' ›', 'go pulse');
    } else if (b === 1) {
      rec.top = Math.max(rec.top, 2); rec.b = 2; rec.i = 0; save(); if (opts.onProgress) opts.onProgress(L.id, 'done');
      sh.celebrate(); say(tr('Bạn làm được rồi! Bài sau đã mở.', 'You did it! The next lesson is open.'), 'happy'); sh.labelAct(tr('Tự làm', 'On my own') + ' ›', 'go pulse');
      if (!last && !opts.stepDone) choices('', tr('Bài tiếp', 'Next lesson'));
    } else if (b === 2) {
      const more = 2 - cs.i;
      if (more > 0) rec.i = cs.i + 1; else { rec.b = 3; rec.i = 0; rec.top = Math.max(rec.top, 3); }
      save(); say(more > 0 ? tr('Tốt lắm! Còn ' + more + ' thế.', 'Nice! ' + more + ' to go.')
        : tr('Xong cả ba! Thử một thế hay nhầm nhé.', 'All three! Now a tricky one.'), 'happy');
      sh.labelAct((more > 0 ? tr('Thế tiếp', 'Next case') : tr('Chắc tay', 'Master')) + ' ›', 'go pulse');
    } else {
      rec.top = 4; rec.b = 2; rec.i = 0; rec.round = (rec.round || 0) + 1; save(); if (opts.onProgress) opts.onProgress(L.id, 'master');
      sh.celebrate(); say(L.id === 7 ? tr('Bạn đã tự giải được cả khối! Tuyệt vời!', 'You solved the whole cube! Amazing!')
        : tr('Chắc tay rồi! Giỏi quá.', 'Mastered! Brilliant.'), 'happy');
      sh.labelAct(last ? tr('Về danh sách', 'Back to list') : tr('Bài tiếp', 'Next') + ' ›', 'go pulse');
    }
    if (opts.stepDone && !one) sh.labelAct(tr('Tiếp', 'Continue') + ' ›', 'go pulse');
    head(); sh.sheet.publish();
  }

  function commit(c) {
    if (!L || view !== 'do' || (c.source !== 'user' && c.source !== 'undo' && c.source !== 'redo')) return;
    const st = c.state, ctl = RB.controls;
    cs.now = st; cs.trail = cs.trail.concat(c.move); cs.hist = ctl && ctl.history ? ctl.history() : [];
    closeCard(); sh.act.hidden = false; sh.undoBtn.disabled = !sh.undoable();
    if (stage(st) >= k) { finish(); return; }
    if (G.lowerOk(st, k)) { cs.ok = st; cs.okLen = cs.trail.length; cs.okHist = cs.hist.slice(); cs.off = 0; } else cs.off++;
    if (guided()) {
      const r = guide.feed(st, c.move), n = guide.next();
      if (n) say((r === 'replan' ? tr('Mình tính lại từ đây. ', 'Let’s go on from here. ') : n.back ? tr('Chưa đúng nước, xoay lại. ', 'Not that one, turn it back. ')
        : r === 'half' ? tr('Thêm lần nữa. ', 'Once more. ') : tr('Đúng rồi. ', 'Good. ')) + moveText(n.move), n.back ? 'think' : 'happy');
    } else {
      if (guide) guide.feed(st, c.move);   // đang theo gợi ý: nhớ đường để gợi ý tiếp không bảo làm ngược công thức
      if (hinting) { hinting = false; say(pick(L.say[1])); }
    }
    tape(); show(); save(); arm();
  }
  function act() {
    if (!L) return;
    if (view === 'demo') {
      if (back) { const c = back; back = null; cs = c; rec.cs = c.done ? null : c; if (c.done) go(rec.b, rec.i); else play(c); return; }
      rec.top = Math.max(rec.top, 1); rec.cs = null; go(1, 0); return;
    }
    if (view === 'done') {
      if (opts.stepDone) { opts.stepDone(); return; }
      if (cs.b === 3) { if (L.last || L.id === 7) sh.exit(); else if (opts.onNext) opts.onNext(L.id + 1); return; }
      go(rec.b, rec.i); return;
    }
    if (view === 'do') { if (cs.b === 0) return; back = cs; demo(newCase(0, 0)); }
  }
  function restart() {
    if (!L || !cs) return;
    if (view === 'demo') { sh.player.close(); return; }
    Object.assign(cs, { now: cs.state, hist: [], trail: [], ok: cs.state, okLen: 0, okHist: [], off: 0, assist: false, done: false });
    rec.b = cs.b; rec.i = cs.i; rec.cs = cs; save(); play(cs);
  }
  return {
    active: () => !!L,
    start(lesson, o = {}) {
      L = lesson; k = lesson.practice; opts = o; back = null; view = ''; one = !!o.single;
      rec = one ? o.single.rec || { b: o.single.b, i: Math.floor(Math.random() * 3), top: 4, round: Math.floor(Math.random() * 9), sigs: [], cs: null }
        : load(L.id) || { b: o.done ? 2 : 0, i: 0, top: o.done ? 2 : 0, round: 0, sigs: [], cs: null };
      if (rec.cs && !rec.cs.done) go(rec.cs.b, rec.cs.i); else { rec.cs = null; go(rec.b, rec.i); }
    },
    exit() { token++; quiet(); arrow.hide(); sh.tools.setHint(true); L = null; cs = null; guide = null; back = null; view = ''; },
    commit, act, hint, restart, tape, afterDemo: () => { if (view === 'demo') act(); },
    info: () => (L ? { id: L.id, view, card, beat: view === 'demo' ? 0 : cs.b, i: cs.i, top: rec.top, state: cs.now, start: cs.state, seed: cs.seed, kind: cs.kind,
      off: cs.off, assist: cs.assist, arrow: arrow.shown(), next: guide && guide.next() ? guide.next().move : null } : null)
  };
}
