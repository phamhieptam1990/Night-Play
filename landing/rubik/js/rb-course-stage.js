/* rb-course-stage.js - ba màn của MỘT ca công thức trong khoá học: Nhận dạng (chọn tên đúng), Tự bấm theo (rb-alg-drill), Áp vào khối xáo (ca đặt bằng nghịch đảo + AUF ngẫu nhiên).
 * API: createStages({ anim, tape, input, scene, byId, hands }) -> { recog(alg, pool, info), drill(alg, info, withHands), apply(alg, info),
 *   done(unit, text, mood), hide(), abort(), mode(m), begin(resolve), watch(fn), setCube(state), publish(), panel, hud, x }
 * Mọi hàm trả Promise<'done'|'skip'|'exit'>; abort() kết thúc bước đang chờ bằng 'exit'. Ghi tiến độ ca vào rb-course-store.js (r = nhận dạng, d = tự bấm, a = áp vào khối).
 * Bảng: #rb-cr-panel (nhận dạng/kết quả), #rb-cr-hud (tự bấm + áp vào khối, bàn phím RB.keypad mở), #rb-cr-x (đóng). Lớp body: rb-crs, rb-crs-play. */
import { createDrill, placeCase } from './rb-alg-drill.js';
import { chart } from './rb-alg-chart.js';
import { createMascot, setMood, cheer } from './rb-mascot.js';
import { store } from './rb-course-store.js';
import { tr, pick } from './rb-lesson-run.js';

const LL = new Set(['oll', 'oll2', 'coll', 'pll', 'pll2']), AUF = ['', 'U', "U'", 'U2'], INTERNAL = ['player', 'scramble', 'lesson', 'undo', 'redo', 'solve', 'setup', 'drill'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fmt = (ms) => (ms / 1000).toFixed(2) + 's';
const X = '<path d="M6 6l12 12M18 6L6 18"/>';

export function createStages({ anim, tape, input, scene, byId, hands }) {
  const RB = window.RB, N = RB.notation, S = RB.state, drill = createDrill({ anim, tape, input }), root = document.documentElement.style;
  const panel = document.createElement('div'), hud = document.createElement('div'), x = document.createElement('button');
  panel.id = 'rb-cr-panel'; panel.hidden = true; panel.setAttribute('role', 'region'); hud.id = 'rb-cr-hud'; hud.hidden = true;
  x.id = 'rb-cr-x'; x.type = 'button'; x.hidden = true; x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + X + '</svg>';
  document.body.append(panel, hud, x);
  let cur = null, solveFn = null, watch = null, timer = 0, token = 0;
  const colors = () => (RB.themes && RB.themes.colors ? RB.themes.colors() : null), kp = () => RB.keypad;
  const publish = () => requestAnimationFrame(() => { root.setProperty('--cr-h', (panel.hidden ? 0 : panel.offsetHeight) + 'px'); if (scene.resize) scene.resize(); });
  const hudFlash = (c) => { hud.classList.remove(c); void hud.offsetWidth; hud.classList.add(c); };
  const sheetOf = (el, show) => { el.hidden = !show; };
  function mode(m) {   // 'panel' = bảng dưới, 'play' = HUD trên + bàn phím, null = ẩn hết
    sheetOf(panel, m === 'panel'); sheetOf(hud, m === 'play'); x.hidden = m === null; document.body.classList.toggle('rb-crs-play',
      m === 'play'); document.body.classList.toggle('rb-crs-full', m !== null);
    if (m !== 'play') { if (RB.lessonKeys) RB.lessonKeys.want(null); const k = kp(); if (k && k.hide) k.hide(); }
    publish();
  }
  function clean() { clearInterval(timer); drill.stop(); solveFn = null; watch = null; }
  function begin(resolve) { clean(); cur = { end(v) { cur = null; clean(); resolve(v); } }; return cur; }
  async function setCube(state) {
    if (input.setEnabled) input.setEnabled(false); anim.clear(); for (let i = 0; i < 80 && anim.isBusy(); i++) await wait(30);
    anim.setState(state); if (input.setEnabled) input.setEnabled(true);
  }
  const dots = (step) => '<span class="rb-cr-dots" aria-hidden="true">' + [1, 2, 3].map((n) => '<i class="' + (n < step ? 'on' : n === step ? 'cur' : '') + '"></i>').join('') + '</span>';
  const STEP = () => [tr('Nhận dạng', 'Recognise'), tr('Tự bấm theo', 'Type it'), tr('Áp vào khối', 'Apply')];
  const head = (alg, title, step, info) => '<div class="rb-ad-top"><span class="rb-ad-ch">' + chart(alg, { size: 56, colors: colors(),
    faces: RB.home.LESSON }) + '</span><div class="rb-ad-nm"><b>' + title
    + '</b><small>' +
    tr('Ca ' + info.i + '/' + info.n, 'Case ' + info.i + '/' + info.n) + ' · ' + STEP()[step - 1] + '</small></div>' + dots(step) + '</div>';
  const peerNames = (alg, pool) => { const same = Object.keys(byId).map((k) => byId[k]).filter((a) => a.group === alg.group && a.id !== alg.id), mine = pool.filter((a) => a.id !== alg.id);
    return shuffle(mine).concat(shuffle(same.filter((a) => mine.indexOf(a) < 0))).slice(0, 3); };

  async function recog(alg, pool, info) {
    return new Promise(async (resolve) => {
      const my = ++token, c = begin(resolve); await placeCase(anim, input, alg, RB.home.LESSON); if (my !== token) return;
      tape.setPlaceholder(tr('Ca này tên gì?', 'Which case is this?')); mode('panel');
      const opts = shuffle([alg].concat(peerNames(alg, pool)));
      panel.setAttribute('aria-label', tr('Nhận dạng ca', 'Recognise the case'));
      panel.innerHTML = head(alg, tr('Đây là ca nào?', 'Which case is this?'), 1, info) + '<div class="rb-cr-opts" role="group">'
        + opts.map((o) => '<button type="button" class="rb-cr-opt" data-id="' + o.id + '">' +
        esc(o.group === 'f2l' ? o.name : pick([o.vi, o.en])) + '</button>').join('')
          + '</div><div class="rb-cr-ft2"><p class="rb-cr-fb" aria-live="polite"></p><button type="button" class="rb-cr-skip" data-skip>' + tr('Bỏ qua', 'Skip') + '</button></div>';
      publish(); const fb = panel.querySelector('.rb-cr-fb'); let locked = false;
      panel.onclick = async (e) => {
        if (e.target.closest('[data-skip]')) { c.end('skip'); return; }
        const b = e.target.closest('.rb-cr-opt'); if (!b || locked || b.disabled) return; const rec = alg.rec ? pick([alg.rec.vi, alg.rec.en]) : '';
        if (b.dataset.id === alg.id) {
          locked = true; b.classList.add('ok'); fb.className = 'rb-cr-fb ok'; fb.textContent = tr('Đúng! ', 'Correct! ') + rec; store.setCase(alg.id,
            'r'); await wait(rec ? 1700 : 900); if (my === token) c.end('done');
        } else { b.classList.add('bad'); b.disabled = true; fb.className = 'rb-cr-fb bad'; fb.textContent = tr('Chưa đúng. Gợi ý: ', 'Not quite. Hint: ') + rec; }
      };
    });
  }
  const handLine = (nx) => { const h = hands.find((o) => o.move === nx); return h ? '<span class="rb-hd-hand"><b>' + pick(h.hand) + '</b> · ' + pick(h.how) + '</span>' : ''; };
  function drillHud(p, nx, withHands) {
    return '<span class="rb-hd-nx" aria-label="' + tr('Nước kế tiếp ', 'Next move ') + (nx || '') + '">' + (nx || '✓') + '</span><span class="rb-hd-pg">' + p.i + '/' + p.n
      + '</span><span class="rb-hd-tm">' +
      fmt(drill.elapsed()) + '</span><button class="rb-hd-x" data-a="skip" type="button">' + tr('Bỏ qua', 'Skip') + '</button>' + (withHands ? handLine(nx) : '');
  }
  async function drillStage(alg, info, withHands) {
    return new Promise(async (resolve) => {
      const my = ++token, c = begin(resolve); await placeCase(anim, input, alg, RB.home.LESSON); if (my !== token) return; tape.setSequence(alg.alg); tape.setCurrent(-1);
      hud.className = 'rb-cr-hud'; hud.setAttribute('aria-label', tr('Tự bấm theo ', 'Type it ') + info.i + '/' + info.n); mode('play');
      drill.start(alg, { onStep: (p, nx) => { hud.innerHTML = drillHud(p, nx, withHands); }, onBad: () => hudFlash('bad'),
        onDone: async (r) => { store.setCase(alg.id, 'd'); hud.innerHTML = '<span class="rb-hd-ok">✓ ' + fmt(r.ms) + ' · ' + r.tps.toFixed(1)
          + ' TPS</span>'; await wait(900); if (my === token) c.end('done'); } });
      timer = setInterval(() => { const tm = hud.querySelector('.rb-hd-tm'); if (tm) tm.textContent = fmt(drill.elapsed()); }, 120);
      hud.onclick = (e) => { if (e.target.closest('[data-a="skip"]')) c.end('skip'); };
      keys(alg, { restart: () => c.end('redo') });
    });
  }
  function keys(alg, extra) {   // bàn phím trong khoá học: cùng hàng nút hỗ trợ như bài học (rb-kp-lesson.js)
    if (RB.controls) RB.controls.reset();
    if (RB.lessonKeys) RB.lessonKeys.want(Object.assign({ kind: 'course', moves: [alg.alg] }, extra)); else { const k = kp(); if (k && k.show) k.show(); }
  }
  function applyState(alg) {   // người chơi giải bằng AUF + công thức + AUF: khối bắt đầu = nghịch đảo của đúng chuỗi đó áp lên khối xong
    const ll = LL.has(alg.group), pre = ll ? AUF[Math.floor(Math.random() * 4)] : '', post = ll ? AUF[Math.floor(Math.random() * 4)] : '';
    return RB.home.apply(N.invert(N.parse((pre + ' ' + alg.alg + ' ' + post).trim())), null, RB.home.LESSON);
  }
  async function applyStage(alg, info) {
    return new Promise(async (resolve) => {
      const my = ++token, c = begin(resolve); let st = applyState(alg); if (st === RB.home.state(null, RB.home.LESSON)) st = RB.home.apply(N.invert(N.parse(alg.alg)), null, RB.home.LESSON);
      await setCube(st); if (my !== token) return; tape.setPlaceholder(tr('Giải khối này', 'Solve this cube'));
      const base = '<span class="rb-hd-t">' + tr('Áp vào khối ', 'Apply ') + info.i + '/' + info.n + '</span><button class="rb-hd-x" data-a="hint" type="button">' + tr('Gợi ý', 'Hint') +
        '</button><button class="rb-hd-x" data-a="skip" type="button">' + tr('Bỏ qua', 'Skip') + '</button>';
      hud.className = 'rb-cr-hud'; hud.innerHTML = base + (LL.has(alg.group) ? '<span class="rb-hd-hand">' + tr('Có thể cần xoay U trước/sau công thức.',
        'You may need a U turn before/after the algorithm.') + '</span>' : '');
      hud.setAttribute('aria-label', tr('Áp vào khối', 'Apply to the cube')); mode('play');
      solveFn = async (cm) => { if (cm.source === 'undo' || !S.isSolved(cm.state)) return; solveFn = null; store.setCase(alg.id, 'a'); hud.innerHTML = '<span class="rb-hd-ok">✓ '
        + tr('Giải được rồi!', 'Solved it!') + '</span>'; hudFlash('good');
        await wait(900); if (my === token) c.end('done'); };
      hud.onclick = (e) => { const a = e.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'skip') c.end('skip'); else { tape.setSequence(alg.alg); tape.setCurrent(-1); hud.innerHTML = base + '<span class="rb-hd-hand"><b>' + esc(pick([alg.vi, alg.en]))
          + '</b> · ' + esc(alg.alg) + '</span>'; } };
      keys(alg, { hint: () => { const h = hud.querySelector('[data-a="hint"]'); if (h) h.click(); },
        restart: async () => { await setCube(st); if (RB.controls) RB.controls.reset(); } });
    });
  }
  anim.on('commit', (cm) => { if (watch) watch(cm); if (solveFn && INTERNAL.indexOf(cm.source) < 0) solveFn(cm); });
  function done(unit, text, mood) {
    return new Promise((resolve) => {
      const c = begin(resolve), m = createMascot(56); setMood(m, mood || 'happy'); mode('panel'); cheer(m, 4000);
      panel.setAttribute('aria-label', tr('Hoàn thành', 'Complete'));
      panel.innerHTML = '<div class="rb-cr-fin"></div><div class="rb-cr-ft"><b>' + esc(unit) + '</b><small>' + esc(text)
        + '</small></div><button class="rb-ad-go" data-a="end" type="button"><span>' + tr('Xong', 'Done') + '</span></button>';
      panel.querySelector('.rb-cr-fin').appendChild(m); publish(); panel.onclick = (e) => { if (e.target.closest('[data-a="end"]')) c.end('done'); };
    });
  }
  return { recog, drill: drillStage, apply: applyStage, done, hide() { mode(null); }, abort() { token++; if (cur) cur.end('exit'); mode(null); }, mode, panel, hud, x, hudFlash, begin,
    setCube, publish, watch: (f) => { watch = f; } };
}
