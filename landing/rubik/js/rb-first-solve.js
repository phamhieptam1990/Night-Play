/* rb-first-solve.js - "Lần giải đầu tiên": một khối xáo thật, đi trọn 7 tầng KHÔNG đặt lại giữa các tầng; trợ giúp theo mức chắc tay của từng bài
 * (chắc tay 4/4 nhịp: khối thường · đã tự làm: sáng mảnh, chỉ nước khi hỏi · còn mới và chọn "Dìu": mũi tên từng nước). Không đếm lỗi, không giới hạn.
 * Cắm vào rb-lesson-run.js như bốn nhịp: createFirst(sh) -> { active, start(L, opts), exit, commit, act, hint, restart, tape, afterDemo, info }.
 * opts = { rec: { scr, now, hist, k, aid: 'full'|'ask'|null, ms, moves, hints, guided, done }, lessons: {1..7: bài}, tops(k) -> 0..4, save(rec), onStep(k), onFinish(rec) }. */
import { setMood, cheer } from './rb-mascot.js';
import { describe } from './rb-tape.js';
import { createMoveArrow } from './rb-move-arrow.js';
import { createChoices } from './rb-choices.js';
import { tr, pick } from './rb-lesson-run.js';

export function createFirst(sh) {
  const RB = window.RB, G = RB.practiceGuide, S = RB.state, N = RB.notation;
  const cfg = () => RB.practiceCfg || { stuckMs: 20000, lostMs: 10000 };
  const arrow = createMoveArrow(sh.scene), box = createChoices(sh);
  let L = null, o = null, rec = null, guide = null, view = '', card = '', hinting = false, assist = false, ok = '', okHist = [], off = 0, last = 0, tIdle = 0, token = 0;

  const say = (t, mood) => { sh.say(t); setMood(sh.mascot, mood || 'idle'); };
  const lesson = () => o.lessons[rec.k];
  const level = () => (o.tops(rec.k) >= 4 ? 'none' : rec.aid === 'full' && o.tops(rec.k) < 2 ? 'full' : 'ask');
  const guided = () => level() === 'full' || assist;
  const moveText = (m) => m + ': ' + describe(m) + '.';
  const nextText = () => { const n = guide && guide.next(); return n ? moveText(n.move) : ''; };
  const save = () => { if (L) o.save(rec); };
  const stop = () => clearTimeout(tIdle);
  const choices = (a, b) => box.show(a, b, card);
  function closeCard() { if (!card && !box.shown()) return; card = ''; choices('', ''); }
  function quiet() { stop(); closeCard(); hinting = false; arrow.hide(); sh.kp(null); sh.act.hidden = false; }

  function head() {
    const done = view === 'done' ? 7 : rec.k - 1;
    sh.eyebrow.innerHTML = '<span>' + tr('Tầng ', 'Floor ') + Math.min(7, done + 1) + '/7</span><span class="rb-beats seven" role="img" aria-label="' +
      tr('Đã xong ' + done + ' trên 7 tầng', done + ' of 7 floors done') + '">' + [1, 2, 3, 4, 5, 6, 7].map((n) => '<i class="' + (n <= done ? 'done' : n === done + 1 ? 'cur' : '') +
      '"></i>').join('') + '</span>';
  }
  function guides() {
    const l = lesson(), lv = level(), track = l.track || l.focus;
    if (lv === 'none' && !assist) { sh.hl.clear(); sh.tools.setLesson(null); guide = null; return; }
    sh.tools.setLesson(l); sh.hl.set(track, { state: rec.now, home: !!l.track, mark: l.mark, ori: l.markOri, noArrow: !guided() });
    guide = guided() ? G.create(rec.now, rec.k) : null; if (guided()) rec.guided = true;
  }
  function tape() {
    if (!L || view !== 'do') return;
    const seq = (guided() || hinting) && guide ? guide.seq() : [];
    if (seq.length) { sh.scroll.setSequence(seq); sh.scroll.setCurrent(guide.index() - 1); }
    else sh.scroll.setPlaceholder(pick(lesson().name));
    sh.scroll.onJump(() => {});
  }
  function show() {
    const n = view === 'do' && (guided() || hinting) && guide ? guide.next() : null;
    if (n) { arrow.show(n.move); sh.kp(n.move); } else { arrow.hide(); sh.kp(null); }
  }
  function arm() {
    stop(); if (view !== 'do' || card || (guided() && !off)) return;
    if (!guided() && off > G.limit(rec.k)) { lost(); return; }
    if (guided()) return;
    tIdle = setTimeout(() => {
      if (!L || view !== 'do') return;
      if (sh.anim.isBusy() || document.hidden) { arm(); return; }
      if (off > 0) lost(); else { card = 'hint'; say(tr('Bí rồi à? Cần mình gợi ý không?', 'Stuck? Want a hint?'), 'think'); choices(tr('Gợi ý', 'Hint'), tr('Để mình nghĩ', 'Let me think')); }
    }, off > 0 ? cfg().lostMs : cfg().stuckMs);
  }
  function lost() {
    stop(); card = 'lost'; arrow.hide(); sh.kp(null); const b = G.broken(rec.now);
    say(tr(b.vi + '. Không sao cả.', b.en + '. No worries.'), 'think'); choices(tr('Lùi lại', 'Step back'), tr('Dìu tiếp', 'Guide me'));
  }
  async function setCube() {
    const my = ++token; sh.setMode('load'); view = 'load';
    await sh.resetTo(rec.now); if (my !== token) return false;
    const c = RB.controls; if (c && c.reset) { c.reset(); if (rec.hist.length) c.setHistory(rec.hist); }
    return true;
  }
  function intro(text) {
    view = 'do'; sh.setMode('tay'); sh.ctl.hidden = false; sh.hintBtn.disabled = false; sh.tools.setHint(true); sh.undoBtn.disabled = !sh.undoable();
    guides(); head(); sh.labelAct(tr('Để sau', 'Later'), 'alt');
    say(text || (guided() ? tr('Mình dìu từng nước. ', 'I’ll guide each move. ') + nextText() : pick(lesson().say[1]))); tape(); show(); arm();
  }
  const fresh = () => ({ now: S.applySeq(S.SOLVED, rec.scr), hist: [], k: 1, ms: 0, moves: 0, hints: 0, guided: false, done: false, fs: null, per: null });
  async function play() {
    quiet(); sh.setWon(false); sh.win.hidden = true; if (sh.player.isActive()) sh.player.close();
    if (!(await setCube())) return;
    ok = rec.now; okHist = rec.hist.slice(); off = 0; assist = false; last = performance.now();
    if (rec.aid) { intro(); return; }
    view = 'ask'; sh.setMode('tay'); sh.ctl.hidden = true; head(); card = 'ask';
    say(tr('Khối xáo thật, đi cả 7 tầng. Bạn muốn mình giúp cỡ nào?', 'A real scramble, all 7 floors. How much help do you want?'), 'happy');
    choices(tr('Dìu từng nước', 'Guide each move'), tr('Tự thử trước', 'Let me try'));
  }
  function finish() {
    view = 'done'; rec.done = true; quiet(); save(); sh.setWon(true); sh.tools.closeKeys(); sh.hl.clear(); sh.undoBtn.disabled = true; sh.hintBtn.disabled = true;
    cheer(sh.mascot, 4000); sh.celebrate(); if (RB.fx) RB.fx.confetti(); head();
    say(tr('BẠN GIẢI ĐƯỢC CẢ KHỐI RUBIK RỒI!', 'YOU SOLVED THE WHOLE CUBE!'), 'happy'); sh.labelAct(tr('Ảnh khoe', 'Share card') + ' ›', 'go pulse'); sh.sheet.publish();
  }
  function commit(c) {
    if (!L || view !== 'do' || !/^(user|undo|redo)$/.test(c.source)) return;
    const st = c.state, ctl = RB.controls, t = performance.now(), stage = RB.lbl.stage(st);
    const dt = Math.min(t - last, 30000);
    if (!rec.per && !rec.moves) rec.per = [0, 0, 0, 0, 0, 0, 0].map(() => [0, 0]);   // thời gian + số nước từng tầng (lần giải cũ đang dở thì thôi)
    if (rec.per) { rec.per[rec.k - 1][0] += dt; rec.per[rec.k - 1][1]++; }
    rec.now = st; rec.hist = ctl && ctl.history ? ctl.history() : []; rec.moves++; rec.ms += dt; last = t;
    closeCard(); sh.act.hidden = false; sh.undoBtn.disabled = !sh.undoable();
    if (stage >= 7 && S.isSolved(st)) { o.onStep(7); finish(); return; }
    if (stage >= rec.k) {
      o.onStep(stage); rec.k = Math.min(7, stage + 1); rec.fs = { now: st, hist: rec.hist.slice() }; ok = st; okHist = rec.hist.slice(); off = 0; assist = false; hinting = false; save(); cheer(sh.mascot, 2000);
      sh.celebrate(); intro(tr('Xong tầng ' + stage + '! Tiếp: ', 'Floor ' + stage + ' done! Next: ') + pick(lesson().name) + '. ' + (guided() ? '' : pick(lesson().say[1])));
      if (guided()) say(tr('Xong tầng ' + stage + '! ', 'Floor ' + stage + ' done! ') + nextText(), 'happy');
      return;
    }
    if (G.lowerOk(st, rec.k)) { ok = st; okHist = rec.hist.slice(); off = 0; } else off++;
    if (guided()) {
      const r = guide.feed(st, c.move), n = guide.next();
      if (n) say((n.back ? tr('Chưa đúng nước, xoay lại. ', 'Not that one, turn it back. ') : r === 'half' ? tr('Thêm lần nữa. ', 'Once more. ') : '') + moveText(n.move),
        n.back ? 'think' : 'idle');
    } else { if (guide) guide.feed(st, c.move); if (hinting) { hinting = false; say(pick(lesson().say[1])); } }
    tape(); show(); save(); arm();
  }
  function hint() {
    if (!L || view !== 'do') return;
    closeCard();
    if (guided()) { say(pick(lesson().hint) + ' ' + nextText(), 'think'); show(); return; }
    if (!guide || (guide.offCount() && G.lowerOk(rec.now, rec.k)) || !guide.next()) guide = G.create(rec.now, rec.k);
    hinting = true; rec.hints++; save(); const n = guide.next();
    say(n ? (n.back ? tr('Xoay lại trước đã. ', 'Turn it back first. ') : pick(lesson().hint) + ' ') + moveText(n.move) : pick(lesson().hint), 'think');
    tape(); show(); arm();
  }
  async function rewind() {
    rec.now = ok; rec.hist = okHist.slice(); if (!(await setCube())) return; off = 0; save();
    intro(tr('Về lúc còn đúng rồi. Làm tiếp nhé.', 'Back to where it was right. Carry on.'));
  }
  box.onPick((n) => {
    if (!L) return;
    if (card === 'ask') { closeCard(); rec.aid = n === '1' ? 'full' : 'ask'; save(); intro(); return; }
    if (card === 'hint') { closeCard(); if (n === '1') hint(); else { say(pick(lesson().say[1])); arm(); } return; }
    if (card === 'lost') {
      closeCard(); if (n === '1') rewind(); else { assist = true; guides(); say(tr('Theo mũi tên nhé. ', 'Follow the arrow. ') + nextText()); tape(); show(); stop(); }
    }
  });
  return {
    active: () => !!L, commit, hint, tape, afterDemo() {},
    start(l, opts) {
      L = l; o = opts; rec = o.rec; view = ''; card = '';
      if (rec.done) Object.assign(rec, fresh(), { aid: null });
      rec.k = Math.max(1, Math.min(7, rec.k || RB.lbl.stage(rec.now) + 1)); save(); play();
    },
    exit() { token++; quiet(); sh.tools.setHint(true); L = null; guide = null; view = ''; },
    act() { if (!L) return; if (view === 'done') o.onFinish(rec); else sh.exit(); },
    restart() {   // làm lại TẦNG đang dở, không mất các tầng đã xong
      if (!L || view === 'done') return; const f = rec.fs || fresh(); rec.now = f.now; rec.hist = f.hist.slice(); save(); play();
    },
    info: () => (L ? { view, card, k: rec.k, state: rec.now, level: view === 'do' ? level() : '', assist, off, moves: rec.moves, hints: rec.hints, arrow: arrow.shown(),
      next: guide && guide.next() ? guide.next().move : null, done: rec.done } : null)
  };
}
