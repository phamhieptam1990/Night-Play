/* rb-recipes-lib.js - "⋯ Thư viện" của Công thức nhanh: sheet chọn bằng HÌNH (mỗi ca = hình mặt trên/khối 3 mặt của rb-alg-chart.js + tên nhỏ), tab ngang theo bước, ★ ghim (ghim lên đầu thanh gợi ý),
 * kính lúp ở góc mở ô tìm (KHÔNG tự focus khi mở sheet). Chạm thẻ = chạy luôn + đóng sheet để thấy khối; giữ = bảng ký hiệu. Dữ liệu js/data/algs.json (chỉ đọc), ghim lưu 'rb-alg-fav' (cùng khoá với ★ trong tab Công thức).
 * API: createLibrary({ apply, seqOf, bind }) -> { open(), pinned() -> [{ id, name, alg, svg }] }. */
import { chart } from './rb-alg-chart.js';
import { tr, $, esc, rd } from './rb-recipes.js';

const plain = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();
const GN = { trigger: ['Cụm', 'Triggers'], f2l: ['F2L', 'F2L'], oll: ['OLL', 'OLL'], pll: ['PLL', 'PLL'], oll2: ['OLL 2 bước', '2-look OLL'], pll2: ['PLL 2 bước', '2-look PLL'], coll: ['COLL', 'COLL'], pattern: ['Mẫu đẹp', 'Patterns'], blind: ['Bịt mắt', 'Blind'] };
const ORDER = ['trigger', 'oll2', 'pll2', 'oll', 'pll', 'f2l', 'coll', 'pattern', 'blind'];
let DATA = null;
const load = () => (DATA ? Promise.resolve(DATA) : fetch(new URL('data/algs.json', import.meta.url)).then((r) => r.json()).then((d) => (DATA = d)).catch(() => (DATA = { algs: [], groups: [] })));

export function createLibrary({ apply, seqOf, bind }) {
  const RB = window.RB, sheet = $('div', 'rb-rc-sheet'), lang = () => (RB.i18n && RB.i18n.lang) || document.documentElement.lang || 'vi';
  sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', tr('Thư viện công thức', 'Algorithm library')); document.body.appendChild(sheet);
  load();   // nạp sớm để ghim hiện ngay trên thanh
  const cols = () => RB.themes && RB.themes.colors(), nm = (a) => (lang() === 'en' ? a.en : a.vi);
  const favs = () => rd('rb-alg-fav');
  function toggle(id) {
    const f = favs(), i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.unshift(id);
    if (RB.algFav && RB.algFav.toggle && (RB.algFav.list().indexOf(id) >= 0) !== (i < 0)) RB.algFav.toggle(id); else try { localStorage.setItem('rb-alg-fav', JSON.stringify(f)); } catch (e) { /* bỏ qua */ }
    dispatchEvent(new Event('rb:alg-pins'));
  }
  function card(a) {
    const c = $('div', 'rb-rc-card'), b = $('button', 'main', '<span class="ch">' + chart(a, { size: 60, colors: cols() }) + '</span><b>' + esc(a.name) + '</b>'), pin = favs().indexOf(a.id) >= 0;
    b.type = 'button'; b.setAttribute('aria-label', a.name + ': ' + a.alg); bind(b, seqOf(a.alg)); b.addEventListener('click', () => { if (document.querySelector('.rb-rc-pop[hidden]')) sheet.hidden = true; });
    const s = $('button', 'star' + (pin ? ' on' : ''), pin ? '★' : '☆'); s.type = 'button'; s.setAttribute('aria-pressed', String(pin)); s.setAttribute('aria-label', pin ? tr('Bỏ ghim', 'Unpin') : tr('Ghim lên thanh gợi ý', 'Pin to the suggestion bar'));
    s.addEventListener('click', (e) => { e.stopPropagation(); toggle(a.id); s.classList.toggle('on'); const on = s.classList.contains('on'); s.textContent = on ? '★' : '☆'; s.setAttribute('aria-pressed', String(on)); });
    c.append(b, s); return c;
  }
  function open() {
    const ic = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>';
    sheet.innerHTML = '<div class="rb-rc-h"><h3>' + tr('Thư viện công thức', 'Algorithm library') + '</h3><button type="button" class="s" aria-label="' + tr('Tìm công thức', 'Search') + '" aria-expanded="false">' + ic +
      '</button><button type="button" class="x" aria-label="' + tr('Đóng', 'Close') + '">×</button></div><div class="rb-rc-q" hidden><input type="search" inputmode="search" autocomplete="off" aria-label="' + tr('Tìm công thức', 'Search') +
      '" placeholder="' + tr('Tên, OLL, PLL, F2L…', 'Name, OLL, PLL, F2L…') + '"></div><div class="rb-rc-seg" role="tablist"></div><div class="rb-rc-body"></div>';
    sheet.hidden = false; const body = sheet.querySelector('.rb-rc-body'), seg = sheet.querySelector('.rb-rc-seg'), q = sheet.querySelector('.rb-rc-q'), inp = q.querySelector('input'), sb = sheet.querySelector('.s');
    sheet.querySelector('.x').onclick = () => { sheet.hidden = true; };
    let grp = 'trigger', A = [], G = [];
    sb.onclick = () => { q.hidden = !q.hidden; sb.setAttribute('aria-expanded', String(!q.hidden)); if (!q.hidden) inp.focus(); else { inp.value = ''; draw(); } };
    function draw() {
      const k = plain(inp.value).split(/\s+/).filter(Boolean); body.innerHTML = ''; seg.hidden = !!k.length;
      const g = $('div', 'rb-rc-cards'); let list;
      if (k.length) list = A.filter((a) => { const h = plain([a.name, a.vi, a.en, a.id, a.group, a.alg].join(' ')); return k.every((w) => h.indexOf(w) >= 0); }).slice(0, 36);
      else { seg.innerHTML = ''; G.forEach((x) => { const b = $('button', x.id === grp ? 'on' : '', esc((GN[x.id] || [x.id, x.id])[lang() === 'en' ? 1 : 0]) + '<small>' + x.count + '</small>'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(x.id === grp)); b.onclick = () => { grp = x.id; draw(); }; seg.appendChild(b); }); list = A.filter((a) => a.group === grp); }
      list.forEach((a) => g.appendChild(card(a))); body.appendChild(list.length ? g : $('p', 'rb-rc-none', tr('Không thấy công thức nào.', 'No algorithm found.')));
    }
    load().then((d) => { A = d.algs; G = d.groups.slice().sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)); inp.addEventListener('input', draw); draw(); });
  }
  const pinned = () => (DATA ? favs().map((id) => DATA.algs.find((a) => a.id === id)).filter(Boolean).map((a) => ({ id: a.id, name: nm(a), alg: a.alg, svg: chart(a, { size: 38, colors: cols() }) })) : []);
  return { open, pinned };
}
