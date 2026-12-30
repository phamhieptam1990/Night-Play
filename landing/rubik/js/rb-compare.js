/* rb-compare.js - màn "so sánh hai thế" (VS): hai khối cạnh nhau (khung hẹp: trên dưới), kéo một khối thì cả hai cùng xoay, chạm một bên để xem lời giải của thế đó.
 * Dữ liệu: lesson.compare = [{ title:[vi,en], sides:[{ name, note, solve, track, mark }] }] (scripts/rubik/lessons-compare.js). Phần 3D: rb-compare-view.js.
 * API: openCompare(pairs, { ori }) · RB.compare = { close(), isOpen(), view() }. Bàn phím: 1 / 2 xem giải, mũi tên xoay, Esc đóng. */
import { createCompareView } from './rb-compare-view.js';

const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);
const pick = (p) => p[lang() === 'en' ? 1 : 0];
let ui = null;

function build() {
  const root = document.createElement('div'); root.id = 'rb-vs'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  root.innerHTML = '<div class="rb-vs-head"><h2 id="rb-vs-title"></h2><button type="button" class="rb-vs-x"><svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="rb-vs-tabs" role="tablist"></div><div class="rb-vs-stage"><canvas aria-hidden="true"></canvas>' +
    [0, 1].map((i) => '<button type="button" class="rb-vs-side" data-i="' + i + '"><span class="rb-vs-view"></span><span class="rb-vs-cap"><b></b><small></small>' +
      '<em></em></span></button>').join('') + '<span class="rb-vs-badge" aria-hidden="true">VS</span></div>';
  root.setAttribute('aria-labelledby', 'rb-vs-title');
  document.body.appendChild(root);
  const q = (s) => root.querySelector(s), sides = Array.from(root.querySelectorAll('.rb-vs-side')), stage = q('.rb-vs-stage'), canvas = q('canvas');
  let view = null;
  try { view = createCompareView(canvas); } catch (e) { console.warn('Không tạo được khối so sánh', e); }
  return { root, sides, stage, canvas, view, title: q('h2'), tabs: q('.rb-vs-tabs'), x: q('.rb-vs-x') };
}

export function openCompare(pairs, o = {}) {
  const RB = window.RB; if (!ui) ui = wire(build());
  if (!ui.view) return;
  ui.pairs = pairs; ui.opts = o; ui.last = document.activeElement;
  ui.x.setAttribute('aria-label', tr('Đóng so sánh', 'Close comparison'));
  ui.root.hidden = false; document.body.classList.add('rb-vs-on'); if (RB.scene) RB.scene.setActive(false);
  ui.tabs.innerHTML = ''; ui.tabs.hidden = pairs.length < 2;
  pairs.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = pick(p.title); b.addEventListener('click', () => show(i));
    ui.tabs.appendChild(b);
  });
  show(0); ui.sides[0].focus({ preventScroll: true });
}

function label(i) {
  const b = ui.sides[i], sd = ui.pairs[ui.cur].sides[i], playing = ui.view.playing(i);
  b.querySelector('b').textContent = pick(sd.name); b.querySelector('small').textContent = pick(sd.note);
  const act = playing ? tr('Đang giải…', 'Solving…') : ui.done[i] ? tr('Xem lại ↺', 'Replay ↺') : tr('Xem cách giải ▶', 'Watch solve ▶');
  b.querySelector('em').textContent = act;
  b.setAttribute('aria-label', pick(sd.name) + '. ' + pick(sd.note) + ' ' + act);
}

function fit() {
  if (ui.root.hidden) return;
  const s = ui.stage.getBoundingClientRect(); ui.stage.classList.toggle('row', s.width > s.height * 1.05);
  ui.view.layout(ui.sides.map((b) => b.querySelector('.rb-vs-view').getBoundingClientRect()));
}

function show(i) {
  ui.cur = i; ui.done = [false, false];
  const p = ui.pairs[i]; ui.title.textContent = pick(p.title);
  Array.from(ui.tabs.children).forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
  ui.view.load(p.sides, ui.opts); ui.sides.forEach((b, k) => label(k)); fit();
}

export function closeCompare() {
  if (!ui || ui.root.hidden) return;
  ui.view.stop(); ui.root.hidden = true; document.body.classList.remove('rb-vs-on');
  const sc = window.RB.scene; if (sc) { sc.setActive(true); sc.resize(); }
  if (ui.last && ui.last.focus) ui.last.focus({ preventScroll: true });
}

function wire(u) {
  if (!u.view) return u;
  let drag = null, swallow = false;
  u.view.onDone((i) => { u.done[i] = true; label(i); });
  const play = (i) => { u.done[i] = false; u.view.play(i); label(i); };
  u.stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false }; swallow = false; });
  u.stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return;
    if (!drag.moved) { drag.moved = true; try { u.stage.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }
    u.view.rotate(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY;
  });
  const up = () => { if (drag && drag.moved) swallow = true; drag = null; };
  u.stage.addEventListener('pointerup', up); u.stage.addEventListener('pointercancel', up);
  u.sides.forEach((b, i) => b.addEventListener('click', (e) => { if (swallow && e.detail) { swallow = false; return; } play(i); }));
  u.x.addEventListener('click', closeCompare);
  addEventListener('keydown', (e) => {
    if (u.root.hidden || e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') { if (!u.root.hidden) e.stopPropagation(); return; }
    e.stopPropagation();
    const rot = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (e.key === 'Escape') closeCompare(); else if (e.key === '1' || e.key === '2') play(+e.key - 1); else if (rot) { u.view.rotate(rot[0], rot[1]); e.preventDefault(); }
  }, true);
  new ResizeObserver(fit).observe(u.stage);
  addEventListener('rb:lang', () => { if (!u.root.hidden) show(u.cur); });
  window.RB.compare = { close: closeCompare, isOpen: () => !u.root.hidden, view: () => u.view };
  return u;
}
