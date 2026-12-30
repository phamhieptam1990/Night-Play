/* Bàn phím thật của máy tính kiểu cstimer: ngón phải J/F=U/U', I/K=R/R', H/G=F/F'; ngón trái D/E=L/L', S/L=D/D'; ;=y, A=y', T/Y=x, B/N=x',
 * P/Q=z/z', U/M=r/r', V/R=l/l', W/O=B/B', 5/6=M/M', 7/8=E/E', 9/0=S/S'. Backspace = hoàn tác, Shift+Backspace = làm lại, ? = bảng gợi ý.
 * Chỉ chạy ở tab Chơi, khi không gõ trong ô nhập, không Ctrl/Alt/Cmd. Mọi nước qua RB.input.userMove (bộ lọc + sự kiện rb:user-move).
 * API: RB.keymap = { MAP, showHint(v), toggleHint() }. Bảng gợi ý có chip "Phím tắt" chỉ hiện trên máy có chuột. */
const MAP = {
  j: 'U', f: "U'", i: 'R', k: "R'", h: 'F', g: "F'", d: 'L', e: "L'", s: 'D', l: "D'", w: 'B', o: "B'", ';': 'y', a: "y'", t: 'x', y: 'x',
  b: "x'", n: "x'", p: 'z', q: "z'", u: 'r', m: "r'", v: 'l', r: "l'", 5: 'M', 6: "M'", 7: 'E', 8: "E'", 9: 'S', 0: "S'"
};
const ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm'];
const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };

export function createKeymap({ input, speed }) {
  const RB = window.RB, hint = $('div', 'rb-kh'), chip = $('button', 'rb-kh-chip', '<b>⌨</b><span>Phím tắt</span>');
  hint.id = 'rb-keyhint'; hint.hidden = true; hint.setAttribute('role', 'dialog'); hint.setAttribute('aria-label', 'Phím tắt trên bàn phím máy tính');
  const body = $('div', 'rb-kh-rows'); hint.appendChild(body);
  ROWS.forEach((row, i) => {
    const r = $('div', 'rb-kh-row'); r.style.marginLeft = i * 12 + 'px';
    row.split('').forEach((ch) => { const mv = MAP[ch]; r.appendChild($('span', 'rb-kh-k' + (mv ? ' on' : ''), '<i>' + ch.toUpperCase() + '</i><b>' + (mv || '') + '</b>')); });
    body.appendChild(r);
  });
  hint.appendChild($('p', 'rb-kh-note', 'Bấm ? để mở/tắt bảng phím tắt. Backspace = hoàn tác.'));
  const sp = $('button', 'rb-kh-speed', 'Tốc độ'); sp.type = 'button'; sp.title = 'Chế độ Tốc độ: 70 ms mỗi nước, góc nhìn cố định';
  sp.addEventListener('click', () => { speed.toggle(); sp.classList.toggle('on', speed.isOn()); sp.setAttribute('aria-pressed', String(speed.isOn())); });
  const x = $('button', 'rb-kh-x', 'Đóng'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng phím tắt'); x.addEventListener('click', () => showHint(false));
  const bar = $('div', 'rb-kh-bar'); bar.append(sp, x); hint.appendChild(bar);
  chip.type = 'button'; chip.addEventListener('click', () => toggleHint());
  document.body.append(hint, chip);
  function showHint(v) { hint.hidden = !v; chip.setAttribute('aria-expanded', String(!!v)); }
  const toggleHint = () => showHint(hint.hidden);

  let pre = 0;
  function onKey(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    if (document.body.dataset.tab !== 'choi' && !document.body.classList.contains('rb-kp-lsn')) return;   // bài học ở pha tự xoay cũng dùng phím thật
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    const k = e.key;
    if (k === '?' || (k === '/' && e.shiftKey)) { e.preventDefault(); toggleHint(); return; }
    if (k === 'Escape' && !hint.hidden) { showHint(false); return; }
    if (k === 'Backspace') { e.preventDefault(); if (RB.controls) (e.shiftKey ? RB.controls.redo : RB.controls.undo)(2.8); return; }
    if (RB.dim.get() >= 4 && /^[2-4]$/.test(k)) { pre = +k; return; }   // 4×4/5×5: số 2-4 rồi phím mặt = lớp thứ n (2R); giữ Shift = rộng (3Rw)
    let mv = MAP[k.toLowerCase()]; if (!mv || e.repeat) return;
    if (RB.dim.get() >= 4 && /^[URFDLBurfdlb]'?$/.test(mv)) {
      const p = RB.notation.split(mv), up = p.face.toUpperCase(), wide = e.shiftKey || p.face !== up;
      mv = RB.notation.join((pre > 1 ? pre : '') + up + (wide ? 'w' : ''), p.turns); if (wide && pre < 2) mv = RB.notation.join(up + 'w', p.turns);
    }
    pre = 0;
    e.preventDefault(); input.userMove(mv, 'keyboard', speed.opts());
    const key = [...body.querySelectorAll('.rb-kh-k')].find((n) => n.firstChild.textContent === k.toUpperCase());
    if (key) { key.classList.add('hit'); setTimeout(() => key.classList.remove('hit'), 140); }
  }
  addEventListener('keydown', onKey);
  const api = { MAP, showHint, toggleHint };
  RB.keymap = api; return api;
}
