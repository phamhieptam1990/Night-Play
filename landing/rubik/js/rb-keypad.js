/* Bàn phím hai ngón cái (V2 §3): chia theo tay thật (tay phải R R' F F' + ngón trỏ U; tay trái L L' D D' + trỏ U'), cột giữa M M' x y [Shift] [2].
 * ↶ và Tốc độ là hai nút nhỏ dưới ô giờ/TPS (cột #rb-kp-tools); Tay trái và Cỡ phím nằm ở Cài đặt > Bàn phím (RB.set kp-lefty, kp-size).
 * Phím tô theo màu tâm mặt (RB.themes), mũi tên đúng hướng lớp chạy TRÊN MÀN HÌNH theo góc nhìn hiện tại (rb-keypad-arrows.js), ghi nhận ở
 * pointerdown (mỗi phím một con trỏ -> đa chạm), rung nhẹ. Lớp Shift (giữ, hoặc chạm nhanh = chốt cho 1 phím): B B' E S + chữ thường wide.
 * [2] = lặp nước vừa nhập (băng tự gộp R R -> R2). Tay trái = lật gương cột; cỡ S/M/L; Tốc độ (rb-speed.js). Mũi tên: thẳng hoặc vòng cw/ccw.
 * Mở: thanh tab ẩn, nút ← thoát, khối ~45% cao. API: RB.keypad = { show(), hide(), isOpen(), highlight(move|null), flash(move,'ok'|'bad') }.
 *  highlight(move): phím của nước đó phát sáng (tự bật lớp Shift nếu cần); với X2 sáng phím X và [2] (người dùng bấm X rồi X/[2]; filter nên chấp nhận X).
 *  Mọi nước đi qua RB.input.userMove -> sự kiện 'rb:user-move' + RB.input.setFilter. */
import { arrowAngle } from './rb-keypad-arrows.js';
import { get, set } from './rb-set.js';
import { tick } from './rb-haptic.js';
import './rb-keypad-i18n.js';
import { createRecipes } from './rb-recipes.js';
import { toast } from './rb-toast.js';
import { kpLayout } from './rb-kp-layout.js';
import { createLessonKeys } from './rb-kp-lesson.js';

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const UNDO = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ic"><path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11"/></svg>';
const CIRC = '<svg viewBox="0 0 24 24" aria-hidden="true" class="circ"><path d="M21 12a9 9 0 1 1-9-9c2.5 0 4.9 1 6.7 2.7L21 8M21 3v5h-5"/></svg>';
const BOLT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12L13 2z"/></svg>';
const FACE = 'URFDLB';
const K = (b, a, c, r, w) => ({ b, a, c, r, w: w || 1 });
const KEYS = [   // b = nước ở lớp thường, a = nước ở lớp Shift, c = cột 1..6, r = hàng, w = số cột
  K("U'", "u'", 1, 1, 2), K('M', 'B', 3, 1), K("M'", "B'", 4, 1), K('U', 'u', 5, 1, 2),
  K("L'", "l'", 1, 2), K('D', 'd', 2, 2), K('x', 'E', 3, 2), K('y', 'S', 4, 2), K('F', 'f', 5, 2), K('R', 'r', 6, 2),
  K('L', 'l', 1, 3), K("D'", "d'", 2, 3), K("S'", "z'", 3, 3), K('2', "E'", 4, 3), K("F'", "f'", 5, 3), K("R'", "r'", 6, 3)
];
const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
const lin = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return .2126 * lin(n >> 16) + .7152 * lin((n >> 8) & 255) + .0722 * lin(n & 255); };
const hex2 = (n) => '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function fitKey(hex) {   // chữ đen/trắng tương phản hơn; nếu cả hai < 4.6:1 thì làm tối nền (giữ sắc độ) tới khi đạt
  let n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255], k = 0;
  const cr = (h) => { const L = lum(h); return [(L + .05) / .0557, 1.05 / (L + .05)]; };   // [chữ đen, chữ trắng]
  while (Math.max(...cr(hex2((c[0] << 16) | (c[1] << 8) | c[2]))) < 4.6 && k++ < 40) c = c.map((v) => v * .97);
  const out = hex2((c[0] << 16) | (c[1] << 8) | c[2]), r = cr(out);
  return { bg: out, fg: r[0] >= r[1] ? '#101218' : '#fff' };
}

export function createKeypad({ scene, input, speed }) {
  const RB = window.RB, N = RB.notation, panel = $('div', 'rb-kp'), grid = $('div', 'rb-kp-grid');
  panel.id = 'rb-keypad'; panel.hidden = true; panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', 'Bàn phím xoay nhanh'); panel.appendChild(grid);
  let open = false, shift = false, latched = false, hlGen = 0, held = false, downAt = 0, last = null, hlMv = null, view = '';
  const keys = KEYS.map((k) => { const el = $('button', 'rb-k'); el.type = 'button'; return Object.assign({ el }, k); });
  let need = null;   // nước bài học cần (null = bố cục tab Chơi), xem rb-kp-layout.js
  const layoutKeys = () => kpLayout(KEYS, need, N).forEach((p, i) => { keys[i].b = p[0]; keys[i].a = p[1]; });
  function setLayout(moves) { need = moves; layoutKeys(); if (open) render(); }
  let depth = 1;   // 4×4/5×5: nút "Lớp" ở vị trí M chọn lớp sâu cho phím mặt: R -> 2R, r (rộng) -> 3Rw
  const big = () => RB.dim.get() >= 4, maxDepth = () => Math.ceil(RB.dim.get() / 2);
  function deep(m, key) {
    if (!big()) return m;
    if (key.b === 'M') return '#d';
    if (key.b === "M'") m = shift ? "B'" : 'B';   // lát giữa M' thừa ở cỡ lớn: phím này thành B / B'
    if (depth < 2) return m;
    if (/^[URFDLB]$/.test(m)) return depth + m;
    return /^[urfdlb]$/.test(m) ? Math.min(depth + 1, RB.dim.get() - 1) + m.toUpperCase() + 'w' : m;
  }
  const mvOf = (k) => deep(shift ? k.a : k.b, k), isMove = (m) => N.isMove(m);
  const lefty = () => !!get('kp-lefty', false), size = () => get('kp-size', 'M');
  const col = (c, w) => (lefty() ? 7 - c - w + 1 : c);

  // Màu phím mặt = màu đang nằm ở mặt đó (anim.faces: cỡ lẻ đọc tâm, cỡ chẵn theo dõi hướng cầm; đổi theo x/y/z, z2, Về hướng chuẩn).
  function centerOf(face) { const a = RB.anim; return (a && a.faces && a.faces()[FACE.indexOf(face)]) || RB.home.colour(face); }
  const centerSig = () => FACE.split('').map(centerOf).join('');
  let sig = '';
  const recolor = () => { if (!open) return; const s2 = centerSig() + RB.dim.get(); if (s2 !== sig) { sig = s2; keys.forEach(paintKey); } };
  function paintKey(k) {
    const m = mvOf(k), el = k.el, face = isMove(m) && FACE.includes(m[0].toUpperCase()) ? m[0].toUpperCase() : null;
    el.dataset.mv = m; el.className = 'rb-k' + (m === '2' || m === '#d' ? ' fn' : '') + (isMove(m) && 'urfdlb'.includes(m[0]) ? ' wide' : '');
    el.style.gridColumn = col(k.c, k.w) + ' / span ' + k.w; el.style.gridRow = k.r; el.style.visibility = k.c === 3 && k.r === 3 ? 'hidden' : '';   // ô nằm dưới Shift
    const cols = RB.themes && RB.themes.colors();
    if (face && cols && RB.set.get('keycolor', 'cube') !== 'one') { const fk = fitKey(cols[centerOf(face)] || cols[face]); el.style.background = fk.bg; el.style.color = fk.fg;
      el.classList.add('face'); } else { el.style.background = el.style.color = ''; }
    if (m === '#d') { el.innerHTML = '<b>' + depth + '</b><small>Lớp</small>'; el.setAttribute('aria-label', 'Lớp sâu ' + depth + ': bấm để đổi'); return; }
    if (m === '2') { el.innerHTML = '<b>2</b>'; el.setAttribute('aria-label', 'Lặp nước vừa rồi: R R thành R2'); return; }
    el.innerHTML = '<b>' + m + '</b>' + ARROW + CIRC; el.setAttribute('aria-label', RB.tape ? RB.tape.describe(m) : m);
  }
  function arrows() {
    const v = scene.view, id = [v.yaw, v.pitch, v.zoom].map((x) => x.toFixed(3)).join();
    if (id === view) return; view = id;
    keys.forEach((k) => { const m = mvOf(k), sv = k.el.querySelector('svg:not(.ic):not(.circ)'), ci = k.el.querySelector('svg.circ'); if (!sv || !isMove(m)) return;
      const a = arrowAngle(scene, m), turn = typeof a === 'string';
      sv.style.display = a == null || turn ? 'none' : ''; ci.style.display = turn ? '' : 'none';
      if (turn) ci.style.transform = a === 'ccw' ? 'scaleX(-1)' : ''; else if (a != null) sv.style.transform = 'rotate(' + a + 'rad)'; });
  }
  function render() { sig = centerSig() + RB.dim.get(); keys.forEach(paintKey); view = ''; arrows(); opt.shift.classList.toggle('on', shift); opt.shift.setAttribute('aria-pressed', String(shift)); mark(); }
  function find(move) {   // phím (ở lớp hiện tại) ứng với nước; X2 -> phím X
    const m = isMove(move) && N.split(move).turns === 2 ? N.join(N.split(move).face, 1) : move;
    return keys.filter((k) => mvOf(k) === m);
  }
  function mark() {
    keys.forEach((k) => k.el.classList.remove('hl'));
    if (!hlMv) return;
    find(hlMv).forEach((k) => k.el.classList.add('hl'));
    if (N.split(hlMv).turns === 2) keys.filter((k) => mvOf(k) === '2').forEach((k) => k.el.classList.add('hl'));
  }
  function highlight(m) {
    hlMv = m && isMove(m) ? m : null; hlGen++;
    if (hlMv) {   // tự chuyển lớp để phím nước đó hiện ra
      const b = N.split(hlMv).turns === 2 ? N.join(N.split(hlMv).face, 1) : hlMv;
      if (need && !keys.some((k) => k.b === b)) { need = need.concat(b); layoutKeys(); }   // trong bài: đổi nước đó vào ô rảnh (lớp thường, phím [2] vẫn còn)
      const inBase = keys.some((k) => k.b === b), inAlt = keys.some((k) => k.a === b);
      if (!inBase && inAlt) { shift = true; latched = true; } else if (inBase && shift && !held) { shift = false; latched = false; }
    }
    render();
  }
  function flash(m, kind) {
    const list = find(m); if (!list.length && shift) return;
    (list.length ? list : keys.filter((k) => k.b === m)).forEach((k) => {
      k.el.classList.remove('ok', 'bad'); void k.el.offsetWidth; k.el.classList.add(kind === 'bad' ? 'bad' : 'ok'); setTimeout(() => k.el.classList.remove('ok', 'bad'), 240);
    });
  }
  function unlatch() { if (latched && !held) { latched = false; shift = false; render(); } }
  function send(m) {
    tick(10);
    const gen = hlGen;
    if (!RB.input.userMove(m, 'keypad', speed.opts())) return false;
    flash(m, 'ok'); if (gen === hlGen) unlatch(); return true;   // nước xong ngay (giảm chuyển động) có thể đã chọn lớp cho nước KẾ: giữ nguyên
  }
  function press(k) {
    const m = mvOf(k);
    if (m === '#d') { depth = depth % maxDepth() + 1; tick(10); render(); return; }
    if (m === '2') { const p = last && N.split(last); if (!p || p.turns === 2) { flash('2', 'bad'); tick(30); return; } if (send(last)) flash('2', 'ok'); return; }
    send(m);
  }
  keys.forEach((k) => {
    k.el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); k.el.dataset.p = '1'; press(k); });
    k.el.addEventListener('click', (e) => { if (e.detail === 0) press(k); });   // bàn phím/đọc màn hình: Enter, Space
    grid.appendChild(k.el);
  });
  addEventListener('rb:dim', () => { depth = 1; if (open) render(); });
  if (RB.anim) { RB.anim.on('commit', recolor); RB.anim.on('idle', recolor); RB.anim.on('rebuild', recolor); RB.anim.on('paint', recolor); }
  addEventListener('rb:set', (e) => { const k = e.detail && e.detail.key; if (open && (k === 'keycolor' || k === '*')) keys.forEach(paintKey); });
  addEventListener('rb:state-set', () => setTimeout(recolor, 0));
  addEventListener('rb:user-move', (e) => { last = e.detail.move; });

  // Shift (nhỏ, ô giữa-trái hàng 3), ↶ và Tốc độ (cột nút nhỏ dưới ô giờ/TPS); Tay trái + Cỡ phím nằm trong Cài đặt
  const opt = { shift: $('button', 'rb-ko', '<b>Shift</b>') }, tools = $('div', 'rb-kp-tools');
  const tb = (cls, label, html) => { const b = $('button', 'rb-kt ' + cls, html); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; return b; };
  const undoB = tb('undo', 'Hoàn tác', UNDO), speedB = tb('speed', 'Chế độ Tốc độ: 70 ms mỗi nước, góc nhìn cố định', BOLT + '<small>Tốc độ</small>');
  tools.hidden = true; tools.append(undoB, speedB); opt.shift.type = 'button'; panel.dataset.size = 'M';
  function layoutOpts() {
    opt.shift.style.gridColumn = col(3, 1) + ' / span 1'; opt.shift.style.gridRow = 3;
    panel.dataset.size = size(); speedB.classList.toggle('on', speed.isOn()); speedB.setAttribute('aria-pressed', String(speed.isOn()));
  }
  speedB.addEventListener('click', () => {
    speed.toggle(); layoutOpts(); const en = (RB.i18n && RB.i18n.lang) === 'en';
    toast(speed.isOn() ? (en ? 'Speed: on' : 'Tốc độ: bật') : (en ? 'Speed: off' : 'Tốc độ: tắt'));
  });
  undoB.addEventListener('pointerdown', (e) => { e.preventDefault(); if (RB.controls) RB.controls.undo(2.8); tick(10); unlatch(); });
  undoB.addEventListener('click', (e) => { if (e.detail === 0 && RB.controls) RB.controls.undo(2.8); });
  opt.shift.setAttribute('aria-label', 'Lớp Shift: B, E, S và nước rộng'); opt.shift.setAttribute('aria-pressed', 'false');
  opt.shift.addEventListener('pointerdown', (e) => {
    e.preventDefault(); tick(8);
    if (latched) { latched = false; shift = false; render(); return; }
    held = true; downAt = performance.now(); shift = true; render();
  });
  const shiftUp = () => { if (!held) return; held = false; if (performance.now() - downAt < 260) latched = true; else { shift = false; } render(); };
  opt.shift.addEventListener('pointerup', shiftUp); opt.shift.addEventListener('pointercancel', shiftUp);
  opt.shift.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shift = !shift; latched = shift; render(); } });
  grid.appendChild(opt.shift); (document.getElementById('rb-top-tools') || document.body).appendChild(tools);
  speed.onChange(layoutOpts);

  const recipes = createRecipes({ panel, grid, speed });   // Công thức nhanh: hàng chip trên lưới phím (rb-recipes.js)
  function measure() {
    document.documentElement.style.setProperty('--kp-h', (panel.offsetHeight + 14) + 'px'); scene.resize();
  }
  function show() {
    if (open) return; open = true; panel.hidden = false; tools.hidden = false; document.body.classList.add('rb-kp-on'); scene.setSpin(false);
    layoutOpts(); render(); recipes.refresh(); measure();
  }
  function hide() {
    if (!open) return; open = false; panel.hidden = true; tools.hidden = true; document.body.classList.remove('rb-kp-on'); speed.set(false); hlMv = null; shift = latched = held = false;
    document.documentElement.style.removeProperty('--kp-h'); scene.resize();
  }
  document.body.appendChild(panel); scene.addTicker(() => { if (open) arrows(); return false; });
  document.getElementById('rb-back').addEventListener('click', (e) => {   // trong bài: ← đóng BÀI (rb-lessons.js), không chỉ đóng bàn phím
    if (open && !document.body.matches('.rb-lesson, .rb-crs')) { e.preventDefault(); hide(); }
  });
  new MutationObserver(() => { if (open && document.body.dataset.tab !== 'choi') hide(); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  addEventListener('rb:set', (e) => { const k = e.detail.key; if (open && k === 'color') render(); if (open && (k === 'kp-lefty' || k === 'kp-size' || k === '*')) { layoutOpts(); render();
    measure(); } });
  addEventListener('resize', () => { if (open) measure(); });

  const ico = '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>';
  const btn = $('button', 'rb-cb rb-round', '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico + '</svg>');
  btn.type = 'button'; btn.id = 'rb-b-keys'; btn.setAttribute('aria-label', 'Bàn phím xoay nhanh bằng hai ngón cái'); btn.title = 'Bàn phím xoay nhanh'; btn.dataset.label = 'Bàn phím';
  const solve = document.getElementById('rb-b-solve'); solve.parentNode.insertBefore(btn, solve.nextSibling);
  btn.addEventListener('click', () => (open ? hide() : show()));
  const api = { show, hide, isOpen: () => open, highlight, flash, toggle: () => (open ? hide() : show()), setLayout };
  RB.keypad = api; createLessonKeys({ kp: api, panel, grid }); return api;
}
