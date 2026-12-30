/* rb-session.js - "Học tiếp · 3 phút" (1 thế ôn + 1 nhịp mới + 1 thử thách nhỏ) và "Lần giải đầu tiên": chạy từng việc qua rb-lesson-run.js, nhớ đúng chỗ đang dở
 * (rb-journey.js), ghi ngày luyện + thẻ ôn 'step:<k>'. API: createSession({ run, lessons, prog(), onProgress, render }) -> { peek(), start(), solve(), onBeat(info) }. */
import './rb-srs.js';
import { tr } from './rb-lesson-run.js';
import { get as practiceOf } from './rb-practice-store.js';

export function createSession({ run, lessons, prog, onProgress, render }) {
  const RB = window.RB, J = RB.journey, S = RB.state, byId = (id) => lessons.find((l) => l.id === id), byK = (k) => lessons.find((l) => l.practice === k);
  const tops = (k) => { const l = byK(k), r = l && practiceOf(l.id); return r ? r.top || 0 : 0; };
  const ping = () => dispatchEvent(new CustomEvent('rb:journey'));
  const done = () => { J.touch(); ping(); };

  function build() {
    const t = {}; lessons.forEach((l) => { if (l.practice) t[l.id] = tops(l.practice); });
    const items = J.plan({ prog: prog(), tops: t, due: RB.srs.due('step').map((id) => +id.slice(5)), n: J.read().n || 0 });
    items.forEach((it) => {   // thử thách "hoàn lại": xáo vài nước từ khối xong
      if (it.t === 'undo') it.scr = RB.stats.scramble(it.n).join(' ');
    });
    return { items, i: 0 };
  }
  const saved = () => { const s = J.read().ses; return s && Array.isArray(s.items) && s.i >= 0 && s.i < s.items.length ? s : null; };
  const peek = () => saved() || build();

  function onBeat({ k, beat, clean }) {
    if (beat < 1) return;
    RB.srs.add('step:' + k); RB.srs.review('step:' + k, clean ? 4 : 3); done();
  }
  function undoLesson(it) {
    const scr = it.scr, inv = (seq) => RB.notation.invert(RB.notation.parse(seq));
    return { id: 'mini', icon: 'cube', eyebrow: ['Thử thách nhỏ', 'Small challenge'], name: ['Xoay về như cũ', 'Turn it back'], short: ['Máy vừa xáo vài nước', 'A few moves were made'],
      body: [['Máy vừa xáo khối đã giải vài nước. Đưa khối về như cũ, cách nào cũng được.'], ['A solved cube was turned a few times. Make it solved again, any way you like.']],
      setup: scr, goal: 'solved', focus: '', demo: '', say: [['Đưa khối về đã giải.', 'Make it solved.'], ['Đưa khối về đã giải. Mỗi mặt một màu.', 'Make it solved: one colour per face.']],
      hint: ['Làm ngược lại từng nước máy đã xoay.', 'Undo the machine’s moves one by one.'],
      hintFn: (hist) => { const left = inv(RB.caseGen.merge(RB.notation.parse([scr].concat(hist || []).join(' '))).join(' ')); return tr('Thử nước này: ', 'Try this move: ') + left[0] + '.'; } };
  }
  function advance(s, i) { if (s.i !== i) return; s.i = i + 1; delete s.rec; delete s.now; delete s.hist; J.patch({ ses: s }); done(); }
  function finish() {
    J.patch({ ses: null, n: (J.read().n || 0) + 1 }); done(); render();
    if (RB.panel) RB.panel.toast('Xong buổi 3 phút hôm nay. Hay lắm!', 'Today’s 3 minutes done. Well played!');
  }
  function runItem() {
    const s = saved(); if (!s) { finish(); return; }
    const i = s.i, it = s.items[i], keep = () => { if (s.i === i) J.patch({ ses: s }); };
    const o = { onExit: render, stepDone: () => { run.exit().then(() => { if (s.i >= s.items.length) finish(); else runItem(); }); } };
    let l;
    if (it.t === 'case') {
      l = byK(it.k); o.done = true; o.single = { b: it.b, why: it.why, rec: s.rec, save(rec) { s.rec = rec; keep(); } };
      o.onBeat = (x) => { onBeat(x); advance(s, i); };
    } else if (it.t === 'beat') {
      l = byId(it.id); o.done = prog()[it.id] === 2; o.onProgress = onProgress; o.onBeat = (x) => { onBeat(x); advance(s, i); };
    } else if (it.t === 'lesson') {
      l = byId(it.id); o.onProgress = (id, kind) => { onProgress(id, kind); if (kind === 'done') advance(s, i); };
    } else {
      l = undoLesson(it); if (s.now) o.resume = { now: s.now, hist: s.hist || [] };
      o.onState = (now, hist) => { s.now = now; s.hist = hist.slice(-60); keep(); };
      o.onProgress = (id, kind) => { if (kind === 'done') advance(s, i); };
    }
    run.start(l, o);
  }
  function start() {
    if (run.isActive()) return;
    if (RB.dim) RB.dim.set(3);
    if (!saved()) J.patch({ ses: build() });
    runItem();
  }
  function solve() {
    if (run.isActive()) return;
    if (RB.dim) RB.dim.set(3);
    const m = J.mine(); let rec = J.read().first;
    if (!rec || rec.scr !== m.scr) rec = { scr: m.scr, now: S.applySeq(S.SOLVED, m.scr), hist: [], k: 1, aid: null, ms: 0, moves: 0, hints: 0, guided: false, done: false };
    const map = {}; lessons.forEach((l) => { if (l.practice) map[l.practice] = l; });
    run.start({ id: 'first', solveRun: true, eyebrow: ['Lần giải đầu tiên', 'First full solve'], name: ['Giải trọn khối', 'Solve the whole cube'], short: ['7 tầng', '7 floors'],
      body: [['Đi lần lượt 7 tầng trên cùng một khối xáo. Dừng lúc nào cũng được, mở lại đúng chỗ.'], ['Seven floors on one scrambled cube. Stop any time and carry on later.']],
      focus: '', goal: 'solved', say: [['', ''], ['', '']], hint: ['', ''] }, {
      rec, lessons: map, tops, onExit: render, save: (r) => J.patch({ first: r }),
      onStep(floor) {
        if (floor >= 7) {
          const p = J.read().solved || { n: 0, best: 0, solo: false };
          J.patch({ solved: { n: p.n + 1, best: p.best ? Math.min(p.best, rec.ms) : rec.ms, solo: p.solo || (!rec.guided && !rec.hints) } });
          if (!rec.guided && rec.per) addSplit({ ms: rec.per.map((x) => x[0]), mv: rec.per.map((x) => x[1]) });
        }
        done();
      },
      onFinish(r) { run.exit().then(() => import('./rb-first-card.js')).then((m2) => m2.open(r)); }
    });
  }
  function realCube(scanned) {   // "Làm cùng khối thật" (rb-real.js); nhập tay đi nhờ lưới tab Giải rồi quay lại đây với màu đã nhập
    if (run.isActive()) return;
    if (RB.dim) RB.dim.set(3);
    run.start({ id: 'real', realRun: true, eyebrow: ['Khối thật', 'Real cube'], name: ['Làm cùng khối thật', 'Solve your real cube'], short: ['', ''],
      body: [['Quét khối trên tay, lật trắng xuống đáy, rồi làm theo từng nước. Lỡ sai thì quét lại, mình tính tiếp.'],
        ['Scan the cube in your hands, flip white to the bottom, then follow each move. If you slip, scan again and we carry on.']],
      focus: '', goal: 'solved', say: [['', ''], ['', '']], hint: ['', ''] }, {
      scanned, onExit: render,
      onManual(letters) {
        run.exit().then(() => {
          const si = RB.solveInput; if (!si || !RB.ui) return;
          RB.ui.select('giai'); if (letters) si.set(letters);
          si.forReal((s) => { RB.ui.select('hoc'); RB.scene.setActive(true); realCube(s); });
        });
      }
    });
  }
  function addSplit(sp) {   // một lần TỰ giải: nhớ 10 lần gần nhất để Rubi chỉ ra bước tốn nhất
    if (!sp) return;
    J.patch({ splits: (J.read().splits || []).concat(sp).slice(-10) }); render();
  }
  addEventListener('rb:rec-done', (e) => {   // tự giải trên tab Chơi / Hẹn giờ (rb-solve-rec.js), khối 3×3
    const r = e.detail; if (!r || r.kind === 'cross' || (r.n || 3) !== 3 || document.body.classList.contains('rb-lesson')) return;
    addSplit(RB.stepTip.split(r.scr, r.m, r.w, r.total));
  });
  const tip = () => RB.stepTip.judge(J.read().splits);
  return { peek, start, solve, tip, real: realCube, onBeat, tops, resuming: () => !!saved() };
}
