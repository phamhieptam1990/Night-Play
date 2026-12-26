// Khung tìm kiếm kiểu command-palette: gợi ý nhanh, tìm gần đây, kết quả nhóm theo loại có làm nổi phần khớp. Mở bằng openFind() (np-nav-overlay.js nạp trễ).
import { NAV, QUICK, tx, pick } from './np-nav-i18n.js';
import { icon, iconOrGlyph } from './np-nav-icons.js';
import { mount, closeOv } from './np-nav-overlay.js';

const R = document.documentElement, KEY = 'np-recent';
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const lng = () => ((R.lang || 'vi').toLowerCase().startsWith('en') ? 'en' : 'vi');
const recent = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]').slice(0, 5); } catch (e) { return []; } };
const store = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { /* riêng tư */ } };
const byId = (id) => NAV.flatMap((m) => (m.columns || []).flatMap((c) => c.items.map((i) => ({ ...i, g: m.id })))).find((i) => i.id === id);
const GRP = { explore: 'explore', learn: 'hoc', ngoaingu: 'ngoaingu', game: 'game' };

function hl(name, q) { // làm nổi phần khớp (bỏ dấu), giữ nguyên chữ gốc
  const map = []; let n = '';
  [...name].forEach((ch, i) => { const x = norm(ch); for (let k = 0; k < x.length; k++) { n += x[k]; map.push(i); } });
  const at = n.indexOf(q); if (!q || at < 0) return esc(name);
  const chars = [...name], a = map[at], b = map[at + q.length - 1] + 1;
  return esc(chars.slice(0, a).join('')) + '<mark class="np-hl">' + esc(chars.slice(a, b).join('')) + '</mark>' + esc(chars.slice(b).join(''));
}
function chips(L) { // gợi ý nhanh: chỉ liên kết có thật trong nav-data/QUICK
  const q = (k) => QUICK.find((x) => x.k.includes(k));
  const list = [byId('sys'), q('sao hoa'), q('viet nam'), byId('hv'), byId('en'), byId('pop')].filter(Boolean);
  return list.map((x) => {
    const g = x.g || (/^\/(vu-tru|titanic|dai-duong|rung-xanh|bau-troi|long-dat|rubik)/.test(x.href.vi) ? 'explore' : ''), ic = x.ic || (x.href.vi.includes('country') ? 'pin' : 'vutru');
    return '<a class="np-chip" data-m="' + g + '" href="' + esc(pick(x.href, L)) + '"><span class="np-ci">' + iconOrGlyph(ic) + '</span>' + esc(pick(x.label || x.name, L)) + '</a>';
  }).join('');
}

export function openFind() {
  const L = lng(), opener = document.activeElement;
  const el = mount('search', '<div class="np-panel np-find" role="search"><div class="np-grab" aria-hidden="true"></div><div class="np-fh"><span class="np-fi">' + icon('search') + '</span>'
    + '<input type="search" class="np-in" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-expanded="true" aria-controls="np-fres" aria-label="' + tx(L, 'sTitle') + '" placeholder="' + tx(L, 'sPh') + '">'
    + '<button type="button" class="np-fc" hidden aria-label="' + tx(L, 'clearIn') + '">' + icon('close') + '</button><button type="button" class="np-esc" data-x="1" aria-label="' + tx(L, 'close') + '"><span>esc</span></button>'
    + '<button type="button" class="np-x np-fx" data-x="1" aria-label="' + tx(L, 'close') + '">' + icon('close') + '</button></div>'
    + '<div class="np-res" id="np-fres" role="listbox" aria-live="polite"></div>'
    + '<div class="np-ff" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> ' + tx(L, 'hSel') + '</span><span><kbd>↵</kbd> ' + tx(L, 'hOpen') + '</span><span><kbd>esc</kbd> ' + tx(L, 'hClose') + '</span></div></div>', opener);
  const inp = el.querySelector('input'), res = el.querySelector('.np-res'), clr = el.querySelector('.np-fc'), panel = el.querySelector('.np-find');
  let S = null, sel = 0, last = '';
  const rows = () => [...res.querySelectorAll('.np-fr')];
  const mark = () => rows().forEach((r, i) => { r.classList.toggle('np-sel', i === sel); r.setAttribute('aria-selected', String(i === sel)); if (i === sel) r.scrollIntoView({ block: 'nearest' }); });
  const remember = (q) => { if (q) store([q, ...recent().filter((x) => x !== q)].slice(0, 5)); };
  const empty = () => {
    const rc = recent();
    res.innerHTML = (rc.length ? '<div class="np-gh"><span>' + tx(L, 'sRec') + '</span><button type="button" class="np-gc" data-clear="1">' + tx(L, 'sClear') + '</button></div><div class="np-chips">'
      + rc.map((x) => '<button type="button" class="np-chip" data-q="' + esc(x) + '"><span class="np-ci">' + icon('clock') + '</span>' + esc(x) + '</button>').join('') + '</div>' : '')
      + '<div class="np-gh"><span>' + tx(L, 'sSug') + '</span></div><div class="np-chips">' + chips(L) + '</div>';
  };
  const found = (raw, q) => {
    const list = S.search(raw, L); if (!list.length) { res.innerHTML = '<div class="np-none2"><span class="np-nic">' + icon('search') + '</span><b>' + tx(L, 'sNone') + ' “' + esc(raw) + '”</b><span>' + tx(L, 'sTry') + '</span></div><div class="np-gh"><span>' + tx(L, 'sSug') + '</span></div><div class="np-chips">' + chips(L) + '</div>'; return; }
    let h = '', cur = '';
    list.forEach((r) => {
      if (r.label !== cur) { cur = r.label; h += '<div class="np-gh"><span>' + esc(cur) + '</span></div>'; }
      h += '<a class="np-fr" role="option" data-m="' + r.g + '" href="' + esc(r.href) + '"><span class="np-fic">' + iconOrGlyph(r.ic) + '</span><span class="np-rt">' + hl(r.name, q) + '</span><span class="np-ftag">' + esc(r.label) + '</span><span class="np-ent">' + icon('enter') + '</span></a>';
    });
    res.innerHTML = h; sel = 0; mark();
  };
  const draw = () => {
    const raw = inp.value.trim(), q = norm(raw); clr.hidden = !inp.value; last = raw;
    if (!q) { empty(); return; }
    if (S) return found(raw, q);
    import('./np-nav-search.js').then((m) => { S = m; return m.loadSpace(); }).then(() => { if (inp.value.trim() === last) draw(); });
  };
  const go = (r) => { remember(inp.value.trim()); location.href = r.href; };
  inp.addEventListener('input', draw); draw();
  inp.addEventListener('keydown', (e) => {
    const rs = rows();
    if (e.key === 'ArrowDown' && rs.length) { e.preventDefault(); sel = (sel + 1) % rs.length; mark(); } else if (e.key === 'ArrowUp' && rs.length) { e.preventDefault(); sel = (sel + rs.length - 1) % rs.length; mark(); }
    else if (e.key === 'Enter' && rs[sel]) { e.preventDefault(); go(rs[sel]); }
  });
  res.addEventListener('click', (e) => {
    const c = e.target.closest('[data-q]'); if (c) { inp.value = c.dataset.q; draw(); inp.focus(); return; }
    if (e.target.closest('[data-clear]')) { store([]); draw(); return; }
    const r = e.target.closest('.np-fr'); if (r) remember(inp.value.trim());
  });
  res.addEventListener('pointermove', (e) => { const r = e.target.closest('.np-fr'); if (r && e.pointerType === 'mouse') { const i = rows().indexOf(r); if (i !== sel) { sel = i; mark(); } } });
  clr.addEventListener('click', () => { inp.value = ''; draw(); inp.focus(); });
  // điện thoại: giữ khung trong vùng nhìn thấy khi bàn phím ảo bật; vuốt xuống ở đầu khung để đóng
  const vv = window.visualViewport, fit = () => { if (vv) el.style.setProperty('--np-vh', vv.height + 'px'); };
  if (vv) { fit(); vv.addEventListener('resize', fit); }
  const fh = el.querySelector('.np-fh'), grab = el.querySelector('.np-grab'); let y0 = null, dy = 0;
  [fh, grab].forEach((t) => {
    t.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; dy = 0; panel.style.transition = 'none'; }, { passive: true });
    t.addEventListener('touchmove', (e) => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); panel.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    t.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; panel.style.transition = ''; if (dy > 70) closeOv(); else panel.style.transform = ''; });
  });
  setTimeout(() => inp.focus(), 30);
}
