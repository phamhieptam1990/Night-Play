/* Bộ dựng hàng cho Cài đặt kiểu iOS: hàng có ô icon màu bo vuông, phân đoạn, công tắc, thanh trượt, hàng điều hướng, bảng màu chọn.
 * createKit() -> { $, ico(tên, màu), group(cha, tiêu đề, chú thích, ...hàng), seg, sw, rng, nav, swatches, sync(), syncs }.
 * Mỗi bộ dựng đăng ký một hàm đọc lại giá trị vào syncs; sync() gọi tất cả (khi RB.set / ngôn ngữ đổi). */
import { get, set } from './rb-set.js';

const P = {
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  palette: 'M12 3a9 9 0 100 18c1.6 0 2.2-1.1 1.6-2.2-.6-1 0-2.3 1.4-2.3H17a4 4 0 004-4c0-5-4-9.5-9-9.5zM7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  tape: 'M3 7.5A2.5 2.5 0 015.5 5h13A2.5 2.5 0 0121 7.5v9a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 16.5zM7 12h2.5M12.5 12H15M17.5 12h.01',
  touch: 'M5 3l14 7-6 2-2 6z',
  kbd: 'M5 7h14a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2zM7 11h.01M11 11h.01M15 11h.01M8 14h8',
  hand: 'M9 11V5.5a1.5 1.5 0 013 0V10M12 10V4.5a1.5 1.5 0 013 0V11M15 11V6.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-1a6 6 0 01-5-2.7L4 15.5a1.5 1.5 0 012.3-1.9L9 16z',
  size: 'M4 17h16M7 12h10M10 7h4',
  sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11',
  haptic: 'M8 4h8v16H8zM4.5 8v8M19.5 8v8',
  tilt: 'M7 3h10a1 1 0 011 1v16a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zM10 18h4',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4',
  motion: 'M5 12h13M14 8l4 4-4 4',
  access: 'M12 3.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM5 9l7 1.5L19 9M12 10.5V15M9 21l3-6 3 6',
  text: 'M3.5 18l5-12 5 12M5.3 14h6.4M16 18v-5.5a2.5 2.5 0 015 0V18M16 15.5h5',
  gauge: 'M4 16a8 8 0 1116 0M12 16l4-5M7 16h.01M12 8v.01M17 16h.01',
  phone: 'M8 3h8a1.5 1.5 0 011.5 1.5v15A1.5 1.5 0 0116 21H8a1.5 1.5 0 01-1.5-1.5v-15A1.5 1.5 0 018 3zM11 18h2',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
  help: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 114 2c-.8.6-1.5 1-1.5 2M12 16.8h.01',
  gap: 'M6 5v14M18 5v14M10 12h4',
  round: 'M5 19V11a6 6 0 016-6h8'
};
const CHEV = '<svg class="rbst-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
export const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

export function createKit() {
  const syncs = []; let gid = 0;
  const sync = () => syncs.forEach((f) => f());
  const ico = (n, color) => '<span class="rbst-ic" style="background:' + color + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + P[n] + '"/></svg></span>';
  const labelOf = (ic, label, sub) => (ic ? ico(ic[0], ic[1]) : '') + '<span class="rbst-lab">' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span>';
  function group(parent, title, foot, ...rows) {
    const id = 'rbst-g' + (++gid), g = $('section', 'rbst-sec');
    if (title) { const h = $('h3', 'rbst-gh', title); h.id = id; g.setAttribute('aria-labelledby', id); g.appendChild(h); }
    const box = $('div', 'rbst-group'); rows.forEach((r) => r && box.appendChild(r)); g.appendChild(box);
    if (foot) g.appendChild($('p', 'rbst-foot', foot));
    parent.appendChild(g); return g;
  }
  function seg(label, opts, read, pick, ic) {   // phân đoạn; chật thì xếp dọc (CSS theo cỡ chữ)
    const row = $('div', 'rbst-row col'), lab = $('div', 'rbst-rl', labelOf(ic, label)), box = $('div', 'rbst-seg'); box.setAttribute('role', 'radiogroup');
    const id = 'rbst-s' + (++gid); lab.id = id; box.setAttribute('aria-labelledby', id);
    const bs = opts.map((o) => {
      const b = $('button', 'rbst-sg', o.label); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = o.v;
      b.addEventListener('click', () => { pick(o.v); sync(); }); box.appendChild(b); return b;
    });
    row.append(lab, box); syncs.push(() => { const v = String(read()); bs.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === v))); });
    return row;
  }
  function sw(label, sub, read, toggle, disabled, ic) {   // UISwitch: cả hàng là một nút role=switch
    const b = $('button', 'rbst-row rbst-swrow', labelOf(ic, label, sub) + '<span class="rbst-sw" aria-hidden="true"><i></i></span>');
    b.type = 'button'; b.setAttribute('role', 'switch'); if (disabled) b.disabled = true;
    b.addEventListener('click', () => { toggle(!read()); sync(); });
    syncs.push(() => b.setAttribute('aria-checked', String(!!read()))); return b;
  }
  function rng(label, lo, hi, step, key, defv, ic) {
    const row = $('div', 'rbst-row col'), id = 'rbst-r' + (++gid);
    row.innerHTML = '<div class="rbst-rl" id="' + id + '">' + labelOf(ic, label) + '</div><div class="rbst-rg"><span>Thấp</span><input type="range" min="' + lo + '" max="' + hi + '" step="' + step +
      '" aria-labelledby="' + id + '"><span>Cao</span></div>';
    const inp = row.querySelector('input'), vt = () => inp.setAttribute('aria-valuetext', Math.round(+inp.value * 100) + '%');
    inp.addEventListener('input', () => { set(key, +inp.value); vt(); });
    syncs.push(() => { inp.value = get(key, defv); vt(); }); return row;
  }
  function nav(ic, label, value, onClick, tag) {   // hàng điều hướng: icon + nhãn + giá trị hiện tại + ›
    const b = $(tag || 'button', 'rbst-row rbst-nav', labelOf(ic, label) + '<span class="rbst-val"></span>' + CHEV); if (!tag) b.type = 'button';
    const v = b.querySelector('.rbst-val'); if (onClick) b.addEventListener('click', onClick);
    if (value) syncs.push(() => { v.textContent = value(); }); return b;
  }
  function swatches(label, colors, read, pick, extra, ic) {   // hàng chấm màu + ô tự chọn <input type=color>
    const row = $('div', 'rbst-row col'), lab = $('div', 'rbst-rl', labelOf(ic, label)), box = $('div', 'rbst-swatch'); box.setAttribute('role', 'radiogroup'); const id = 'rbst-w' + (++gid);
    lab.id = id; box.setAttribute('aria-labelledby', id);
    const mk = (c, name) => {
      const b = $('button', 'rbst-dot' + (c && c !== 'none' && c !== 'auto' ? '' : ' ' + (c || 'def')), c === 'auto' ? 'A' : '');
      b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = c || ''; b.setAttribute('aria-label', name || c);
      if (c && c !== 'none' && c !== 'auto') b.style.background = c; b.addEventListener('click', () => { pick(c); sync(); }); box.appendChild(b); return b;
    };
    const dots = (extra || []).map((e) => mk(e.v, e.name)).concat(colors.map((c) => mk(c, c)));
    const cl = $('label', 'rbst-dot custom'), inp = $('input'); inp.type = 'color'; inp.setAttribute('aria-label', 'Tự chọn màu'); cl.appendChild(inp);
    inp.addEventListener('input', () => { pick(inp.value); sync(); }); box.appendChild(cl);
    row.append(lab, box);
    syncs.push(() => { const v = String(read() == null ? '' : read()).toLowerCase(); let hit = false;
      dots.forEach((d) => { const on = d.dataset.v.toLowerCase() === v; hit = hit || on; d.setAttribute('aria-checked', String(on)); });
      cl.classList.toggle('on', !hit && /^#/.test(v)); if (/^#[0-9a-f]{6}$/.test(v)) inp.value = v; });
    return row;
  }
  return { $, ico, group, seg, sw, rng, nav, swatches, sync, syncs, CHEV };
}
