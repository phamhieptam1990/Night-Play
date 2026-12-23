/* rb-recipes.js - "Công thức nhanh" kiểu hàng gợi ý của bàn phím điện thoại, ngay trên bàn phím ký hiệu (không mở sheet). Hiện công thức ĐÚNG LÚC NÀY:
 * RB.suggest.analyse(trạng thái) = bước hiện tại (RB.lbl.stage) + ca cụ thể nhìn trước bằng mô phỏng (tầng giữa trái/phải, chữ thập vàng, Sune/Antisune, hoán góc, U-perm a/b), nút = hình mặt trên của khối đang có + tên + chuỗi nước (gồm U xoay trước).
 * Thứ tự: ★ ghim (từ thư viện) -> công thức của bài đang học -> gợi ý theo khối -> (chưa chắc) cụm hay dùng + Hoàn tác -> "⋯ Thư viện" (rb-recipes-lib.js, chọn bằng hình).
 * Chạm 1 lần = chạy cả chuỗi từng nước (hoạt cảnh, RB.input.userMove giữ bộ lọc bài/hẹn giờ); chạm lại khi đang chạy = dừng; chạy xong thanh tự cập nhật; cả chuỗi = MỘT bước hoàn tác (RB.controls.group). Giữ chạm = ký hiệu + Chạy chậm/Đảo/×2 ×3 ×6.
 * API: createRecipes({ panel, grid, speed }) -> { refresh(), apply(moves), openPop(alg, anchor) }. */
import { stateChart } from './rb-alg-chart.js';
import { createLibrary } from './rb-recipes-lib.js';

const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);
const pk = (o) => (o ? o[lang() === 'en' ? 'en' : 'vi'] : '');
const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
const esc = (x) => String(x).replace(/</g, '&lt;');
const rd = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export { tr, pk, $, esc, rd };

export function createRecipes({ panel, grid, speed }) {
  const RB = window.RB, N = RB.notation, row = $('div', 'rb-rc'), pop = $('div', 'rb-rc-pop');
  const l = $('link'); l.rel = 'stylesheet'; l.href = new URL('../css/rb-recipes.css', import.meta.url).href; document.head.appendChild(l);
  row.setAttribute('role', 'toolbar'); row.setAttribute('aria-label', tr('Công thức gợi ý', 'Suggested algorithms')); pop.hidden = true; panel.insertBefore(row, grid); document.body.appendChild(pop);
  let running = false, stop = false, curBtn = null, timer = 0;

  async function apply(moves, o = {}) {
    if (running) { stop = true; return; } if (!moves.length || !RB.input) return;
    running = true; stop = false; row.classList.add('run'); const C = RB.controls, before = C ? C.history().length : 0, sp = o.slow ? { speed: 0.7 } : {};
    for (const m of moves) {
      if (stop) break; for (let i = 0; i < 200 && RB.anim.pending() > 0 && !stop; i++) await wait(20);
      if (stop || !RB.input.userMove(m, 'keypad', Object.assign({}, speed.opts(), sp))) break;
    }
    for (let i = 0; i < 400 && RB.anim.isBusy(); i++) await wait(25);
    if (C && C.group) C.group(C.history().length - before);
    const rec = rd('rb-recent-algs').filter((a) => a !== moves.join(' ')); rec.unshift(moves.join(' ')); try { localStorage.setItem('rb-recent-algs', JSON.stringify(rec.slice(0, 8))); } catch (e) { /* bỏ qua */ }
    running = false; stop = false; row.classList.remove('run'); refresh();
  }
  const seqOf = (s, o = {}) => { let m = typeof s === 'string' ? N.parse(s) : s.slice(); if (o.inv) m = N.invert(m); const out = []; for (let i = 0; i < (o.rep || 1); i++) out.push(...m); return out; };

  function bind(b, moves) {   // chạm = chạy / dừng; giữ = bảng ký hiệu
    let t = 0, long = false, sx = 0;
    b.addEventListener('pointerdown', (e) => { long = false; sx = e.clientX; clearTimeout(t); t = setTimeout(() => { long = true; openPop(moves.join(' '), b); }, 450); });
    b.addEventListener('pointermove', (e) => { if (Math.abs(e.clientX - sx) > 8) clearTimeout(t); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => b.addEventListener(ev, () => clearTimeout(t)));
    b.addEventListener('click', () => { if (long) { long = false; return; } apply(moves); });
  }
  function openPop(alg, anchor) {
    const bt = (id, txt) => '<button type="button" data-a="' + id + '">' + txt + '</button>';
    pop.innerHTML = '<p class="rb-rc-alg" role="text">' + esc(alg) + '</p><div>' + bt('run', tr('Chạy', 'Run')) + bt('slow', tr('Chạy chậm', 'Slow')) + bt('inv', tr('Đảo ngược', 'Reverse')) + '</div><div>' + [2, 3, 6].map((n) => bt('r' + n, '×' + n)).join('') + bt('x', tr('Đóng', 'Close')) + '</div>';
    pop.hidden = false; const r = anchor.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left)) + 'px'; pop.style.bottom = (innerHeight - r.top + 8) + 'px';
    pop.onclick = (e) => { const a = e.target.closest('button') && e.target.closest('button').dataset.a; if (!a) return; pop.hidden = true;
      if (a === 'run') apply(seqOf(alg)); else if (a === 'slow') apply(seqOf(alg), { slow: 1 }); else if (a === 'inv') apply(seqOf(alg, { inv: true })); else if (/^r\d$/.test(a)) apply(seqOf(alg, { rep: +a[1] })); };
  }
  addEventListener('pointerdown', (e) => { if (!pop.hidden && !pop.contains(e.target)) pop.hidden = true; }, true);

  function item(o) {   // o = { thumb(svg), name, sub, moves, cls, label }
    const b = $('button', 'rb-rc-it ' + (o.cls || ''), (o.thumb ? '<span class="th">' + o.thumb + '</span>' : '') + '<span class="tx"><b>' + esc(o.name) + '</b><small>' + esc(o.sub || o.moves.join(' ')) + '</small></span>');
    b.type = 'button'; b.setAttribute('aria-label', o.name + ': ' + o.moves.join(' ') + tr('. Chạm để chạy, giữ để xem thêm.', '. Tap to run, hold for more.')); bind(b, o.moves); return b;
  }
  const lib = createLibrary({ apply, seqOf, openPop, bind, item });
  function refresh() {
    clearTimeout(timer); row.innerHTML = ''; const cols = RB.themes && RB.themes.colors(), seen = new Set(), add = (o) => { const k = o.moves.join(' '); if (seen.has(k)) return; seen.add(k); row.appendChild(item(o)); };
    lib.pinned().slice(0, 2).forEach((p) => add({ thumb: p.svg, name: '★ ' + p.name, moves: seqOf(p.alg), cls: 'pin' }));
    const L = RB.lessonNow; if (L) (L.recipes || (L.alg ? [L.alg] : [])).forEach((a) => add({ name: tr('Bài học', 'Lesson'), moves: seqOf(a), cls: 'ctx' }));
    let an = null; if (RB.suggest && RB.dim.get() === 3) { try { an = RB.suggest.analyse(RB.anim.getState()); } catch (e) { an = null; } }
    if (an && an.stage >= 0 && an.stage < 7) an.items.forEach((s) => add({ thumb: an.sure && an.top ? stateChart(an.top, { size: 44, colors: cols, pll: an.stage >= 5 }) : '', name: pk(s.name) + (s.note ? ' · ' + pk(s.note) : '') + (s.step ? ' · 1/2' : ''), sub: (s.prefix.length ? s.prefix.join(' ') + ' → ' : '') + s.frame.slice(s.prefix.length).join(' '), moves: s.moves, cls: an.sure ? 'sug' : '' }));
    else if (an && an.stage === 7) row.appendChild($('span', 'rb-rc-done', tr('Khối đã giải xong!', 'Solved!')));
    if (an && !an.sure && an.stage >= 0 && an.stage < 7) { const u = $('button', 'rb-rc-it undo', '<span class="tx"><b>' + tr('Hoàn tác', 'Undo') + '</b></span>'); u.type = 'button'; u.addEventListener('click', () => { if (RB.controls) RB.controls.undo(2.4); }); row.appendChild(u); }
    const all = $('button', 'rb-rc-all', '⋯ ' + tr('Thư viện', 'Library')); all.type = 'button'; all.addEventListener('click', () => lib.open()); row.appendChild(all);
  }
  if (!RB.suggest) { const sc = document.createElement('script'); sc.src = new URL('rb-suggest-logic.js', import.meta.url).href; sc.onload = () => { if (document.body.classList.contains('rb-kp-on')) refresh(); }; document.head.appendChild(sc); }   // UMD cổ điển, cần RB.lbl đã nạp
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (document.body.classList.contains('rb-kp-on')) refresh(); }, 160); };
  RB.anim.on('idle', later); addEventListener('rb:lang', refresh); addEventListener('rb:dim', later); addEventListener('storage', later); addEventListener('rb:alg-pins', refresh);
  return { refresh, apply, openPop };
}
