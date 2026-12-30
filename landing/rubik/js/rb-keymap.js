/* Bàn phím thật của máy tính. Hai kiểu (RB.set 'kb-map', nhớ lại; đổi ở Cài đặt hoặc ngay trong bảng gợi ý):
 * 'letters' (mặc định, "Đúng chữ"): R L U D F B M E S X Y Z = nước cùng tên, Shift = nước ngược (R'), 2 ngay sau một nước = xoay thêm lần nữa (R2),
 *   W rồi chữ = nước rộng (r / Rw). 4×4/5×5: số 2-4 rồi chữ = lớp trong (2R), muốn R2 thì bấm chữ hai lần.
 * 'cstimer' ("Chơi tốc độ"): J/F=U/U', I/K=R/R', H/G=F/F', D/E=L/L', S/L=D/D', ;=y, A=y', T/Y=x, B/N=x', P/Q=z/z', U/M=r/r', V/R=l/l', W/O=B/B',
 *   5/6=M/M', 7/8=E/E', 9/0=S/S'; 4×4/5×5: số 2-4 rồi phím = lớp, Shift = rộng.
 * Chung: Backspace = hoàn tác, Shift+Backspace = làm lại, ? = bảng gợi ý, Escape = đóng bảng. Chạy ở tab Chơi, trong bài và mọi nơi bàn phím xoay đang mở;
 * không chạy khi gõ trong ô nhập, có hộp thoại đè lên, ở tab Hẹn giờ, hay giữ Ctrl/Alt/Cmd. Bộ gõ Telex ('Process'/'Dead') thì đọc e.code.
 * Mọi nước qua RB.input.userMove (bộ lọc + sự kiện rb:user-move). API: RB.keymap = { MAP, showHint(v), toggleHint() }. */
import { get, set } from './rb-set.js';

const MAP = {   // kiểu cstimer
  j: 'U', f: "U'", i: 'R', k: "R'", h: 'F', g: "F'", d: 'L', e: "L'", s: 'D', l: "D'", w: 'B', o: "B'", ';': 'y', a: "y'", t: 'x', y: 'x',
  b: "x'", n: "x'", p: 'z', q: "z'", u: 'r', m: "r'", v: 'l', r: "l'", 5: 'M', 6: "M'", 7: 'E', 8: "E'", 9: 'S', 0: "S'"
};
const LETTERS = { r: 'R', l: 'L', u: 'U', d: 'D', f: 'F', b: 'B', m: 'M', e: 'E', s: 'S', x: 'x', y: 'y', z: 'z' };
const ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm'];
const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
const tr = (vi, en) => (((window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang) === 'en' ? en : vi);
const style = () => (get('kb-map', 'letters') === 'cstimer' ? 'cstimer' : 'letters');

/* Ký tự của phím: ưu tiên chữ Latinh thật (đúng cả bàn phím AZERTY), không có thì theo vị trí phím (e.code) - bộ gõ tiếng Việt trả 'Process', 'Dead', 'ư'... */
function charOf(e) {
  const code = e.code || '', d = /^(?:Digit|Numpad)([0-9])$/.exec(code); if (d) return d[1];
  if (/^[a-z0-9;]$/i.test(e.key)) return e.key.toLowerCase();
  const l = /^Key([A-Z])$/.exec(code); return l ? l[1].toLowerCase() : code === 'Semicolon' ? ';' : '';
}
const modal = () => [...document.querySelectorAll('[role="dialog"]:not(#rb-keyhint):not(#rb-help), [role="alertdialog"]')]
  .some((d) => !d.closest('[hidden]') && d.getClientRects().length && getComputedStyle(d).visibility !== 'hidden');

export function createKeymap({ input, speed }) {
  const RB = window.RB, hint = $('div', 'rb-kh'), chip = $('button', 'rb-kh-chip', '<b>⌨</b><span>Phím tắt</span>');
  hint.id = 'rb-keyhint'; hint.hidden = true; hint.setAttribute('role', 'dialog'); hint.setAttribute('aria-label', 'Phím tắt trên bàn phím máy tính');
  const seg = $('div', 'rb-kh-seg'), body = $('div', 'rb-kh-rows'), note = $('p', 'rb-kh-note');
  seg.setAttribute('role', 'radiogroup');
  const opts = ['letters', 'cstimer'].map((v) => {
    const b = $('button'); b.type = 'button'; b.dataset.v = v; b.setAttribute('role', 'radio'); b.addEventListener('click', () => set('kb-map', v)); seg.appendChild(b); return b;
  });
  const sp = $('button', 'rb-kh-speed'); sp.type = 'button';
  sp.addEventListener('click', () => { speed.toggle(); render(); });
  const x = $('button', 'rb-kh-x'); x.type = 'button'; x.addEventListener('click', () => showHint(false));
  const bar = $('div', 'rb-kh-bar'); bar.append(sp, x); hint.append(seg, body, note, bar);
  chip.type = 'button'; chip.addEventListener('click', () => toggleHint());
  document.body.append(hint, chip);

  function render() {
    const letters = style() === 'letters', big = RB.dim.get() >= 4;
    seg.setAttribute('aria-label', tr('Kiểu phím máy tính', 'Computer key style'));
    opts.forEach((b) => {
      const on = b.dataset.v === style(); b.setAttribute('aria-checked', String(on)); b.classList.toggle('on', on);
      b.textContent = b.dataset.v === 'letters' ? tr('Đúng chữ', 'Letters') : tr('Chơi tốc độ', 'Speed');
    });
    body.textContent = '';
    ROWS.forEach((row, i) => {
      const r = $('div', 'rb-kh-row'); r.style.marginLeft = i * 12 + 'px';
      row.split('').forEach((ch) => {
        const mv = letters ? (ch === 'w' ? tr('rộng', 'wide') : LETTERS[ch]) : MAP[ch], k = $('span', 'rb-kh-k' + (mv ? ' on' : ''), '<i>' + ch.toUpperCase() + '</i><b>' + (mv || '') + '</b>');
        k.dataset.ch = ch; r.appendChild(k);
      });
      body.appendChild(r);
    });
    const own = !letters ? (big ? tr('Số 2-4 rồi phím = lớp trong; giữ Shift = nước rộng.', 'Digit 2-4 then key = inner layer; hold Shift = wide.')
      : tr('Số 5-0 = M, E, S.', 'Digits 5-0 = M, E, S.'))
      : big ? tr('Shift = nước ngược (R\'). W rồi chữ = nước rộng. Số 2-4 rồi chữ = lớp trong. R2: bấm R hai lần.',
        'Shift = reverse (R\'). W then letter = wide. Digit 2-4 then letter = inner layer. R2: press R twice.')
        : tr('Shift = nước ngược (R\'). Số 2 ngay sau một nước = R2. W rồi chữ = nước rộng.', 'Shift = reverse (R\'). 2 right after a move = R2. W then letter = wide.');
    note.textContent = own + ' ' + tr('Backspace = hoàn tác. ? = mở/tắt bảng này.', 'Backspace = undo. ? = show/hide this map.');
    sp.textContent = tr('Xoay nhanh 70 ms', '70 ms turns'); sp.classList.toggle('on', speed.isOn()); sp.setAttribute('aria-pressed', String(speed.isOn()));
    sp.title = tr('Mỗi nước xoay trong 70 ms, góc nhìn cố định', 'Each move turns in 70 ms, fixed view');
    x.textContent = tr('Đóng', 'Close'); x.setAttribute('aria-label', tr('Đóng phím tắt', 'Close shortcuts'));
  }
  function showHint(v) { if (v) render(); hint.hidden = !v; chip.setAttribute('aria-expanded', String(!!v)); }
  const toggleHint = () => showHint(hint.hidden);

  let pre = 0, wide = false, last = null;   // số lớp đang chờ, W đang chờ, nước phím vừa bấm (cho phím 2)
  const forget = () => { pre = 0; wide = false; last = null; };
  addEventListener('rb:state-set', forget);
  addEventListener('rb:user-move', (e) => { if (e.detail.source !== 'keyboard') last = null; });
  addEventListener('rb:set', (e) => { const k = e.detail && e.detail.key; if (k === 'kb-map' || k === '*') { forget(); if (!hint.hidden) render(); } });
  addEventListener('rb:lang', () => { if (!hint.hidden) render(); });
  addEventListener('rb:dim', () => { forget(); if (!hint.hidden) render(); });

  function send(mv, ch) {
    if (!input.userMove(mv, 'keyboard', speed.opts())) return false;
    if (RB.keypad && RB.keypad.isOpen()) RB.keypad.flash(mv, 'ok');
    const key = body.querySelector('[data-ch="' + ch + '"]'); if (key) { key.classList.add('hit'); setTimeout(() => key.classList.remove('hit'), 140); }
    return true;
  }
  function moveFor(ch, shift) {
    const big = RB.dim.get() >= 4, N = RB.notation;
    if (style() === 'letters') {
      const f = LETTERS[ch]; if (!f) return null;
      const turns = shift ? 3 : 1;
      if (!/^[URFDLB]$/.test(f)) return N.join(f, turns);
      return N.join(big ? (pre > 1 ? pre : '') + f + (wide ? 'w' : '') : wide ? f.toLowerCase() : f, turns);
    }
    let mv = MAP[ch]; if (!mv) return null;
    if (big && /^[URFDLBurfdlb]'?$/.test(mv)) {
      const p = N.split(mv), up = p.face.toUpperCase(), w = shift || p.face !== up;
      mv = N.join((pre > 1 ? pre : '') + up + (w ? 'w' : ''), p.turns); if (w && pre < 2) mv = N.join(up + 'w', p.turns);
    }
    return mv;
  }
  function onKey(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    const c = document.body.classList, tab = document.body.dataset.tab;
    if (e.key === 'Escape') { if (!hint.hidden) showHint(false); return; }
    if (tab === 'gio' || !(tab === 'choi' || c.contains('rb-kp-lsn') || c.contains('rb-kp-on')) || modal()) return;
    if (e.key === '?' || (e.code === 'Slash' && e.shiftKey)) { e.preventDefault(); toggleHint(); return; }
    if (e.key === 'Backspace') {
      e.preventDefault(); forget(); if (c.contains('rb-algd-drill')) return;   // luyện công thức: bộ chấm không lùi bước
      if (RB.controls) (e.shiftKey ? RB.controls.redo : RB.controls.undo)(2.8); return;
    }
    const ch = charOf(e); if (!ch) return;
    const letters = style() === 'letters';
    if (RB.dim.get() >= 4 && /^[2-4]$/.test(ch)) { e.preventDefault(); pre = +ch; last = null; return; }
    if (letters && ch === 'w') { e.preventDefault(); wide = true; return; }
    if (letters && ch === '2') {
      e.preventDefault(); if (!e.repeat && last && RB.notation.split(last).turns !== 2 && send(last, ch)) last = null; return;
    }
    if (e.repeat) return;
    const mv = moveFor(ch, e.shiftKey); if (!mv) return;
    e.preventDefault(); pre = 0; wide = false; last = send(mv, ch) ? mv : null;
  }
  addEventListener('keydown', onKey);
  const api = { MAP, showHint, toggleHint };
  RB.keymap = api; return api;
}
