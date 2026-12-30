/* rb-kp-lesson.js - bàn phím trong bài học / khoá học: tự mở ở pha người học tự xoay, hàng nút hỗ trợ của bài thay hàng gợi ý công thức, nhớ lựa chọn ẩn (RB.set 'kp-lesson').
 * Nguồn trạng thái vẫn là nút của bài (#rb-lesson-ctl): hàng này bấm hộ và soi theo hidden/disabled/on. Cột phải thêm "Thẳng khối" (nút nhà ở rb-home.js).
 * API: createLessonKeys({ kp, panel, grid }) -> { want(ctx | null), reopen(), active() }. ctx = { kind: 'lesson'|'course', moves: [..], hint?, restart? }.
 * body.rb-kp-lsn = đang ở pha tự xoay (bàn phím mở hay ẩn). */
import { get, set } from './rb-set.js';
import { ICON } from './rb-lesson-tools.js';
import { ORIENT_ICON } from './rb-orient.js';

const UNDO = '<path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11"/>';
const HINT = '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>';
const RESET = '<path d="M20 12a8 8 0 11-2.5-5.8M20 4v5h-5"/>';
const HIDE = '<rect x="2.5" y="4" width="19" height="11" rx="2.5"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M7 11.5h10M9 18.5l3 2.5 3-2.5"/>';
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);
const svg = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';

export function createLessonKeys({ kp, panel, grid }) {
  const RB = window.RB, row = document.createElement('div');
  row.className = 'rb-kpl'; row.setAttribute('role', 'toolbar'); panel.insertBefore(row, grid);
  const ITEMS = [['undo', UNDO, 'Hoàn tác', 'Undo'], ['hint', HINT, 'Gợi ý', 'Hint'], ['restart', RESET, 'Làm lại', 'Restart'],
    ['glass', ICON.glass, 'Khối kính', 'Glass'], ['vs', ICON.vs, 'So sánh', 'Compare'], ['hide', HIDE, 'Ẩn phím', 'Hide keys']];
  const btns = {};
  ITEMS.forEach(([id, ic]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rb-kpb ' + id; b.innerHTML = svg(ic) + '<span></span>'; row.appendChild(b); btns[id] = b;
  });
  const top = document.getElementById('rb-top-tools') || document.body;
  const straight = document.createElement('button'); straight.type = 'button'; straight.className = 'rb-kt orient'; straight.innerHTML = svg(ORIENT_ICON) + '<small></small>';
  const open = document.createElement('button'); open.type = 'button'; open.id = 'rb-kp-open'; open.innerHTML = svg(ICON.keys) + '<span></span>';
  document.body.appendChild(open);
  let ctx = null;
  const $ = (id) => document.getElementById(id);
  const src = () => (ctx && ctx.kind === 'lesson' ? { undo: $('rb-l-undo'), hint: $('rb-l-hint'), restart: $('rb-l-reset'), glass: $('rb-l-glass'), vs: $('rb-l-vs') } : {});

  function labels() {
    ITEMS.forEach(([id, , vi, en]) => { btns[id].lastChild.textContent = tr(vi, en); btns[id].setAttribute('aria-label', tr(vi, en)); });
    row.setAttribute('aria-label', tr('Nút hỗ trợ của bài', 'Lesson tools'));
    straight.lastChild.textContent = tr('Xoay thẳng', 'Straighten'); straight.setAttribute('aria-label', tr('Về hướng chuẩn', 'Back to standard view'));
    open.lastChild.textContent = tr('Bàn phím', 'Keypad'); open.setAttribute('aria-label', tr('Mở bàn phím xoay', 'Show the keypad'));
  }
  function sync() {
    const s = src(), course = !!ctx && ctx.kind === 'course';
    btns.undo.disabled = s.undo ? s.undo.disabled : !(RB.controls && RB.controls.history().length);
    btns.hint.hidden = course ? !ctx.hint : !s.hint || s.hint.hidden; btns.hint.disabled = !!(s.hint && s.hint.disabled);
    btns.restart.hidden = course && !ctx.restart;
    ['glass', 'vs'].forEach((id) => { btns[id].hidden = !s[id] || s[id].hidden; });
    const on = !!(s.glass && s.glass.classList.contains('on')); btns.glass.classList.toggle('on', on); btns.glass.setAttribute('aria-pressed', String(on));
    straight.hidden = !!(RB.lessonNow && RB.lessonNow.noorient);
  }
  const act = {
    undo: () => { if (RB.controls) RB.controls.undo(2.8); }, hide: () => { set('kp-lesson', false); kp.hide(); },
    hint: () => (ctx.kind === 'course' ? ctx.hint() : $('rb-l-hint').click()),
    restart: () => (ctx.kind === 'course' ? ctx.restart() : $('rb-l-reset').click()),
    glass: () => $('rb-l-glass').click(), vs: () => $('rb-l-vs').click()
  };
  ITEMS.forEach(([id]) => btns[id].addEventListener('click', () => { if (ctx) { act[id](); sync(); } }));
  straight.addEventListener('click', () => { if (RB.orient) RB.orient.reset(); });
  function reopen() { set('kp-lesson', true); if (RB.sheet) RB.sheet.setDetent('peek'); kp.show(); }
  open.addEventListener('click', reopen);
  const mo = new MutationObserver(() => { if (ctx) sync(); });
  let watched = false;

  function movesOf(list) {
    const out = [];
    (list || []).forEach((x) => { if (!x) return; try { out.push(...(Array.isArray(x) ? x : RB.notation.parse(x))); } catch (e) { /* chuỗi không phải nước */ } });
    return out;
  }
  function want(c) {
    if (!c) {
      if (!ctx) return;
      ctx = null; document.body.classList.remove('rb-kp-lsn'); kp.hide(); kp.setLayout(null); straight.remove(); return;
    }
    const first = !ctx; ctx = c; document.body.classList.add('rb-kp-lsn'); if (!straight.isConnected) top.appendChild(straight);
    kp.setLayout(movesOf(c.moves));
    if (!watched && $('rb-lesson-ctl')) { watched = true; mo.observe($('rb-lesson-ctl'), { subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled', 'class'] }); }
    if (get('kp-lesson', true)) { if (!kp.isOpen()) { if (RB.sheet) RB.sheet.setDetent('peek'); kp.show(); } } else if (first) kp.hide();
    sync();
  }
  if (RB.anim) RB.anim.on('commit', () => { if (ctx) requestAnimationFrame(sync); });
  labels(); addEventListener('rb:lang', labels);
  const api = { want, reopen, active: () => !!ctx };
  RB.lessonKeys = api; return api;
}
