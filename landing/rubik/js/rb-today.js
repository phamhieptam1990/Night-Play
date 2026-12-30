/* rb-today.js - phần đầu tab Học: nút "Học tiếp · 3 phút" + chuỗi ngày, khối của em (hình tĩnh, xáo mới có hỏi lại), đường đi 7 tầng + "Giải trọn khối",
 * huy hiệu kế tiếp. Không điểm, không khoá: tầng nào cũng chạm vào được. API: createToday(box, { lessons, prog(), session, openLesson(i) }) -> { render() }. */
import { tr, pick } from './rb-lesson-run.js';
import { cubeSvg } from './rb-mine-cube.js';
import { get as practiceOf } from './rb-practice-store.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BEATS = [['Xem', 'Watch'], ['Làm cùng', 'Together'], ['Tự làm', 'On your own'], ['Chắc tay', 'Master']];
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5h12l-3 4 3 4H6"/></svg>';
const FALLBACK = { U: '#f4f4ee', D: '#ffd60a', F: '#12a64a', B: '#1660d8', R: '#e01e2c', L: '#ff7410' };

export function createToday(box, d) {
  const RB = window.RB, J = RB.journey;
  let asking = false;
  box.innerHTML = '<div class="rb-td"><button type="button" class="rb-td-go" data-a="go"></button><p class="rb-td-streak"></p>' +
    '<div class="rb-mine"><div class="rb-mine-c"></div><div class="rb-mine-t"></div></div></div><button type="button" class="rb-td-real" data-a="real"></button>' +
    '<div class="rb-path"></div><button type="button" class="rb-td-next" data-a="badge"></button><button type="button" class="rb-td-next rb-td-tip" data-a="tip" hidden></button>';
  const realBtn = box.querySelector('.rb-td-real'), go = box.querySelector('.rb-td-go'), line = box.querySelector('.rb-td-streak'), cube = box.querySelector('.rb-mine-c'), txt = box.querySelector('.rb-mine-t');
  const path = box.querySelector('.rb-path'), next = box.querySelector('.rb-td-next'), tipBtn = box.querySelector('.rb-td-tip');
  const lessonOf = (k) => d.lessons.find((l) => l.practice === k);

  function what(it) {
    if (it.t === 'lesson') return tr('Làm quen với khối', 'Meet the cube');
    if (it.t === 'undo') return tr('Thử thách nhỏ xoay về', 'A small turn-it-back');
    const l = lessonOf(it.t === 'case' ? it.k : it.id);
    if (it.t === 'case') return (it.why === 'challenge' ? tr('Thử thách bài ', 'Challenge, lesson ') : tr('Ôn một thế bài ', 'Review, lesson ')) + l.n;
    const r = practiceOf(l.id), b = r ? (r.cs ? r.cs.b : r.b) : d.prog()[l.id] === 2 ? 2 : 0;
    return tr('Bài ', 'Lesson ') + l.n + ' · ' + pick(BEATS[b]);
  }
  function drawGo() {
    const s = d.session.peek(), mid = d.session.resuming(), it = s.items[s.i];
    go.innerHTML = '<b>' + tr('Học tiếp · 3 phút', 'Carry on · 3 min') + '</b><span>' + esc((mid && s.i ? tr('Đang dở: ', 'Paused at: ') : tr('Mở đầu: ', 'Next: ')) + what(it)) +
      '</span><span class="rb-td-dots" aria-hidden="true">' + s.items.map((x, i) => '<i class="' + (i < s.i ? 'done' : '') + '"></i>').join('') + '</span>';
    const k = J.current();
    line.textContent = !k.n ? tr('Hôm nay là một ngày đẹp để bắt đầu.', 'A good day to start.')
      : tr('Chuỗi ' + k.n + ' ngày', k.n + '-day streak') + (k.today ? tr(' · hôm nay xong rồi, giỏi quá', ' · done for today, nice')
        : k.rest ? tr(' · nghỉ một ngày vẫn ổn', ' · a rest day is fine') : tr(' · thêm hôm nay nữa nhé', ' · add today too'));
  }
  function drawMine() {
    const m = J.mine(), f = J.floor(d.prog()), st = J.mineState(m, f), colors = RB.themes ? RB.themes.colors() : FALLBACK;
    cube.innerHTML = cubeSvg(st, colors, tr('Khối của em: ' + f + ' trên 7 tầng', 'Your cube: ' + f + ' of 7 floors'));
    if (f > (m.seen || 0)) { cube.classList.remove('grow'); void cube.offsetWidth; cube.classList.add('grow'); }
    if (f !== m.seen) J.patch({ mine: Object.assign(m, { seen: f }) });
    txt.innerHTML = asking
      ? '<b>' + tr('Xáo khối khác?', 'New scramble?') + '</b><small>' + tr('Các tầng đã học vẫn giữ nguyên.', 'Floors you learned stay.') + '</small><span class="rb-mine-q">' +
        '<button type="button" data-a="yes">' + tr('Xáo mới', 'Scramble') + '</button><button type="button" data-a="no">' + tr('Giữ lại', 'Keep') + '</button></span>'
      : '<b>' + tr('Khối của em', 'Your cube') + '</b><small>' + (f === 7 ? tr('Trọn 7 tầng. Đẹp quá!', 'All 7 floors. Beautiful!')
        : f ? tr(f + '/7 tầng đã lên màu', f + '/7 floors built') : tr('Học xong tầng nào, tầng đó lên màu', 'Each lesson builds a floor')) + '</small>' +
        '<button type="button" class="rb-mine-new" data-a="ask">' + tr('Xáo khối mới', 'New scramble') + '</button>';
  }
  function drawPath() {
    const prog = d.prog(), cur = J.CORE.find((k) => prog[lessonOf(k).id] !== 2);
    path.innerHTML = J.CORE.map((k) => {
      const l = lessonOf(k), ok = prog[l.id] === 2, r = practiceOf(l.id), master = r && r.top >= 4;
      return '<button type="button" class="rb-node' + (ok ? ' done' : '') + (master ? ' master' : '') + (k === cur ? ' cur' : '') + '" data-k="' + k + '" aria-label="' +
        esc(tr('Tầng ', 'Floor ') + k + ': ' + pick(l.name) + (master ? tr(', chắc tay', ', mastered') : ok ? tr(', đã học', ', learned') : '')) + '"><i>' + (ok ? TICK : k) +
        '</i><span>' + esc(pick(l.name)) + '</span></button>';
    }).join('') + '<button type="button" class="rb-node goal' + ((J.read().solved || {}).n ? ' done' : '') + '" data-a="solve"><i>' + FLAG + '</i><span>' +
      tr('Giải trọn khối', 'Full solve') + '</span></button>';
  }
  function drawTip() {   // đủ 5 lần tự giải: Rubi chỉ bước tốn nhất, bấm là mở đúng bài Trung cấp
    const x = d.session.tip(), u = x && d.unit(RB.stepTip.UNIT[x.k - 1]);
    tipBtn.hidden = !u; if (!u) return false;
    const nm = RB.lbl.names[x.k - 1], sec = Math.round(x.ms / 1000);
    tipBtn.dataset.u = u.id;
    tipBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/></svg>' +
      '<span><small>' + esc(tr('Tốn sức nhất: ' + nm.vi, 'Costs you most: ' + nm.en)) + ' · ' +
      tr((sec ? sec + ' giây, ' : '') + x.mv + ' nước', (sec ? sec + ' s, ' : '') + x.mv + ' moves') +
      '</small>' + tr('Mở bài: ', 'Open: ') + esc(pick(u.name)) + '</span>';
    return true;
  }
  function drawNext() {
    const B = RB.badges; next.hidden = !B; if (!B) return;
    const u = B.unlocked(), b = B.DEFS.find((x) => x.near && !u[x.id] && !(/^f\d$/.test(x.id) && d.prog()[x.id.slice(1)] === 2)), lang = RB.i18n && RB.i18n.lang === 'en' ? 'en' : 'vi';
    next.hidden = !b; if (b) next.innerHTML = (RB.badgeIcon ? RB.badgeIcon(b.id) : '') + '<span><small>' + tr('Huy hiệu sắp tới', 'Next badge') + '</small>' + esc(b[lang][0]) + '</span>';
  }
  function drawReal() {
    realBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3"/></svg><span>' +
      tr('Làm cùng khối thật', 'Solve my real cube') + '</span>';
  }
  function render() { if (RB.dim.get() !== 3) return; drawGo(); drawMine(); drawReal(); drawPath(); if (drawTip()) next.hidden = true; else drawNext(); }
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (b.dataset.k) { d.openLesson(d.lessons.indexOf(lessonOf(+b.dataset.k))); return; }
    if (a === 'go') d.session.start(); else if (a === 'real') d.session.real(); else if (a === 'tip') d.openUnit(b.dataset.u);
    else if (a === 'solve') d.session.solve(); else if (a === 'badge') { if (RB.badgesUI) RB.badgesUI.open(); }
    else if (a === 'ask' || a === 'no') { asking = a === 'ask'; drawMine(); const f = txt.querySelector(asking ? '[data-a="no"]' : '[data-a="ask"]'); if (e.detail === 0) f.focus(); }
    else if (a === 'yes') { asking = false; J.newMine(); J.patch({ first: null }); drawMine(); }
  });
  ['rb:badge', 'rb:journey', 'rb:settings', 'rb:dim'].forEach((n) => addEventListener(n, () => { if (!document.body.classList.contains('rb-lesson')) render(); }));
  new MutationObserver(() => { if (document.body.dataset.tab === 'hoc') render(); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  return { render };
}
