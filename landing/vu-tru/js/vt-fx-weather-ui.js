// Giao diện nhỏ dùng chung cho thời tiết / mùa / núi lửa / động đất: một chip (bấm mở danh sách kiểu sheet iOS của trang) + ghi chú 1 dòng. Token iOS, vùng chạm >= 44px.
import { h, icon } from './vt-ui-dom.js';
import { openSheet, closeSheet } from './vt-ui-sheet.js';
import { cells, group } from './vt-ui-cells.js';
import { L } from './vt-fx-i18n.js';

// rows: [{ id, title, sub?, val?, sec? }]; sec = tiêu đề nhóm (đứng trước các hàng của nhóm)
export function mountPanel({ onPick, cls = '', title = '' } = {}) {
  const root = document.querySelector('.vt-ui2') || document.body;
  const chip = h('button', { class: 'vt-fxg-chip', type: 'button', 'aria-haspopup': 'dialog' }, h('span', null, ''), icon('chev'));
  const note = h('p', { class: 'vt-fxg-note', hidden: true }), box = h('div', { class: 'vt-fxg ' + cls, hidden: true }, chip, note); root.append(box);
  let rows = [], sel = null;
  const rowEl = (r) => h('button', { class: 'vt-cell vt-fxrow', type: 'button', role: 'option', 'aria-selected': String(r.id === sel), onclick: () => { closeSheet();
    onPick && onPick(r.id, r); } },
    h('span', { class: 'vt-cell-l' }, L(r.title), r.sub ? h('small', null, L(r.sub)) : null), r.val ? h('span', { class: 'vt-cell-v' }, L(r.val)) : null, r.id === sel ? h('span',
      { class: 'vt-ck' }, icon('check')) : null);
  const build = () => { const out = []; let sec = null, acc = []; const flush = () => { if (acc.length) out.push(group(sec ? L(sec) : null, cells(acc))); acc = []; };
    for (const r of rows) { if (r.sec) { flush(); sec = r.sec; } else acc.push(rowEl(r)); } flush(); return h('div', null, out); };
  const H = document.documentElement; // ẩn thanh điều khiển hiện tượng khi sheet mở để không chồng chữ
  chip.addEventListener('click', () => { H.classList.add('vt-fxg-sh');
    openSheet({ opener: chip, cls: 'vt-sheet-set', large: () => true, title: () => L(title) || chip.firstChild.textContent, build, onClose: () => H.classList.remove('vt-fxg-sh') }); });
  // đặt ngay dưới thanh tiêu đề của hiện tượng (cao thay đổi theo cỡ chữ), không đè lên nhau ở fs lớn
  const place = () => { if (cls.includes('vt-fxg-bot')) return; const t = document.querySelector('.vt-fxh-title'), r = t && !t.hidden ? t.getBoundingClientRect() : null;
    box.style.top = r && r.height ? Math.round(r.bottom + 8) + 'px' : ''; };
  const pl = () => requestAnimationFrame(place); ['resize', 'vt:settings', 'vt:fx-start'].forEach((e) => addEventListener(e, pl));
  return {
    box, chip,
    show(v = true) { box.hidden = !v; if (!v) closeSheet(); else { place(); setTimeout(place, 400); } },
    setChip(t) { chip.firstChild.textContent = L(t); },
    setNote(t) { note.hidden = !t; note.textContent = L(t); },
    setRows(r, s) { rows = r; if (s != null) sel = s; }, select(s) { sel = s; }, close: closeSheet,
    dispose() { closeSheet(); H.classList.remove('vt-fxg-sh'); ['resize', 'vt:settings', 'vt:fx-start'].forEach((e) => removeEventListener(e, pl)); box.remove(); }
  };
}
export const stampEvent = (id, vi, en, glyph = 'spark') => { const p = window.vtPassport; if (p && p.stamp) try { p.stamp('event', id, { name: { vi, en }, glyph });
  } catch (e) { /* bỏ qua */ } };
