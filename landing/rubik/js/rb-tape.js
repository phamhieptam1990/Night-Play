/* Băng ký hiệu ở #rb-band: nhóm ngoặc (…), ký hiệu hiện tại bôi pill tint, tự cuộn, chạm ký hiệu = nhảy tới bước đó.
 * API: RB.tape = createTape(el) -> { setSequence(src), setCurrent(i) (i = ký hiệu đang chạy/vừa xong, -1 = chưa có),
 *   setPlaceholder(text), onJump(fn(i)), count(), describe(move) }. src = chuỗi có ngoặc hoặc mảng nước. */
import { createTapeStyle } from './rb-tape-style.js';
const FACE_VI = { U: 'trên', D: 'dưới', L: 'trái', R: 'phải', F: 'trước', B: 'sau' };
const FACE_EN = { U: 'top', D: 'bottom', L: 'left', R: 'right', F: 'front', B: 'back' };
const SLICE = { M: ['giữa (theo hướng mặt trái)', 'middle slice (follows L)'], E: ['giữa ngang (theo hướng mặt dưới)', 'equator slice (follows D)'],
  S: ['giữa đứng (theo hướng mặt trước)', 'standing slice (follows F)'] };
const ROT = { x: ['theo hướng mặt phải (R)', 'like R'], y: ['theo hướng mặt trên (U)', 'like U'], z: ['theo hướng mặt trước (F)', 'like F'] };
export function describe(m) {
  const p = window.RB.notation.split(m), en = window.RB.i18n && window.RB.i18n.lang === 'en', f = p.face, up = f.toUpperCase();
  const dir = p.turns === 1 ? (en ? ' clockwise' : ' theo chiều kim đồng hồ') : p.turns === 3 ? (en ? ' counterclockwise' : ' ngược chiều kim đồng hồ') : (en ? ' a half turn' : ' nửa vòng');
  if (SLICE[f]) return en ? 'Turn the ' + SLICE[f][1] + dir : 'Xoay lát ' + SLICE[f][0] + dir;
  if (ROT[f]) return en ? 'Rotate the whole cube ' + ROT[f][1] + dir : 'Xoay cả khối ' + ROT[f][0] + dir;
  if (f.length > 1 || f !== up) return en ? 'Turn the ' + FACE_EN[up] + ' two layers' + dir : 'Xoay 2 lớp mặt ' + FACE_VI[up] + dir;
  return en ? 'Turn the ' + FACE_EN[f] + ' face' + dir : 'Xoay mặt ' + FACE_VI[f] + dir;
}
function tree(tk) {   // token -> cây nhóm
  let i = 0;
  const seq = () => {
    const out = [];
    while (i < tk.length && tk[i] !== ')') {
      const t = tk[i++];
      if (t === '(') {
        const g = seq(); i++; let n = 1, inv = false;
        while (i < tk.length && (tk[i] === "'" || /^[0-9]$/.test(tk[i]))) { if (tk[i] === "'") inv = !inv; else n = +tk[i]; i++; }
        out.push({ g, n, inv });
      } else out.push({ m: t });
    }
    return out;
  };
  return seq();
}
const invM = (m) => { const p = window.RB.notation.split(m); return window.RB.notation.join(p.face, 4 - p.turns); };
const inverse = (nodes) => nodes.slice().reverse().map((x) => (x.m ? { m: invM(x.m) } : { g: x.g, n: x.n, inv: !x.inv }));
function flatten(nodes, out) {   // trùng thứ tự với RB.notation.parse
  nodes.forEach((x) => {
    if (x.m) out.push({ m: x.m }); else {
      const body = x.inv ? inverse(x.g) : x.g;
      for (let r = 0; r < x.n; r++) { out.push({ o: 1 }); flatten(body, out); out.push({ c: 1 }); }
    }
  });
  return out;
}
export function createTape(band) {
  const N = window.RB.notation, scroller = document.createElement('div'), list = document.createElement('div');
  scroller.className = 'rb-tape'; list.className = 'rb-tape-list'; list.setAttribute('role', 'list');
  scroller.appendChild(list); band.appendChild(scroller); band.removeAttribute('aria-hidden');
  let btns = [], jump = null, cur = -1;
  function setPlaceholder(t) { btns = []; cur = -1; list.innerHTML = ''; const s = document.createElement('span'); s.className = 'rb-tape-ph'; s.textContent = t || ''; list.appendChild(s);
    band.classList.add('empty'); }
  function setSequence(src) {
    let items;
    try { items = typeof src === 'string' ? flatten(tree(N.tokens(src)), []) : N.parse(src).map((m) => ({ m })); } catch (e) { items = []; }
    const moves = items.filter((x) => x.m), total = N.parse(src).length;
    if (moves.length !== total) items = N.parse(src).map((m) => ({ m }));
    list.innerHTML = ''; btns = []; band.classList.toggle('empty', !items.length);
    let grp = null, depth = 0, loose = 0;   // mỗi nhóm ngoặc = một khối không ngắt; nước ngoài ngoặc gom 4 nước/nhóm (chỉ để giãn khoảng cách)
    const open = (cls) => { grp = document.createElement('span'); grp.className = 'rb-grp ' + cls; grp.setAttribute('role', 'presentation'); list.appendChild(grp); };
    items.forEach((x) => {
      if (x.o && depth === 0) { open('paren'); loose = 0; }
      if (x.m && depth === 0 && (!grp || grp.classList.contains('paren') || loose >= 4)) { open('loose'); loose = 0; }
      if (x.m && depth === 0) loose++;
      if (x.o) depth++;
      if (x.m) {
        const b = document.createElement('button'), i = btns.length; b.type = 'button'; b.className = 'rb-sym'; b.textContent = x.m; b.setAttribute('role', 'listitem');
        b.setAttribute('aria-label', 'Bước ' + (i + 1) + ': ' + describe(x.m)); b.addEventListener('click', () => { if (jump) jump(i); });
        grp.appendChild(b); btns.push(b);
      } else { const s = document.createElement('span'); s.className = x.o ? 'rb-par op' : 'rb-par cl'; s.textContent = x.o ? '(' : ')'; s.setAttribute('aria-hidden', 'true');
        grp.appendChild(s); }
      if (x.c) { depth--; if (depth === 0) grp = null; }
    });
    cur = -1; setCurrent(-1, true); return btns.length;
  }
  function setCurrent(i, instant) {
    cur = i;
    btns.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const b = btns[i] || btns[0]; if (!b) return;
    if (getComputedStyle(list).flexWrap === 'wrap') {   // kiểu 2 dòng: cuộn dọc tới hàng của ký hiệu hiện tại
      const g = b.parentElement; scroller.scrollTo({ top: i < 0 ? 0 : Math.max(0, g.offsetTop - 4), behavior: 'auto' }); return;
    }
    const g = b.parentElement, fits = g.offsetWidth <= scroller.clientWidth - 24;   // căn giữa cả nhóm chứa nước hiện tại (nhóm quá dài: căn theo nước)
    const target = i < 0 ? 0 : fits ? g.offsetLeft - scroller.clientWidth / 2 + g.offsetWidth / 2 : b.offsetLeft + g.offsetLeft - scroller.clientWidth / 2 + b.offsetWidth / 2;
    scroller.scrollTo({ left: Math.max(0, target), behavior: instant || window.RB.scene && window.RB.scene.reduce ? 'auto' : 'smooth' });
  }
  setPlaceholder(''); if (!window.RB.tapeStyle) createTapeStyle();   // kiểu băng (màu/cỡ/2 dòng) lưu ở RB.set 'tape'
  return { setSequence, setCurrent, setPlaceholder, onJump(f) { jump = f; }, count: () => btns.length, current: () => cur, describe };
}
