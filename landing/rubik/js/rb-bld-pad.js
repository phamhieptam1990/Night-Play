/* rb-bld-pad.js - bàn chữ A-X để gõ chuỗi chữ ghi nhớ (không dùng bàn phím hệ thống: khỏi che màn hình, một tay bấm được). Hai dòng: Cạnh / Góc, hiện theo cặp 2 chữ.
 * API: createPad() -> { el, values() -> {E:'AB..',C:'..'}, clear(), row() , setRow('E'|'C'), onChange(fn), setLabels() }. Gắn el vào bảng dưới; phím >= 44px. */
const tr = (vi, en) => (window.RB.i18n && window.RB.i18n.lang === 'en' ? en : vi);
const LET = 'ABCDEFGHIJKLMNOPQRSTUVWX'.split('');
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5H9l-6 7 6 7h11a1 1 0 001-1V6a1 1 0 00-1-1zM17 9.5l-5 5M12 9.5l5 5"/></svg>';
export const pairs = (s) => s.replace(/(..)(?=.)/g, '$1 ');

export function createPad() {
  const el = document.createElement('div'); el.className = 'rb-pad'; let row = 'E', v = { E: '', C: '' }, cb = null;
  function render() {
    const nm = { E: tr('Cạnh', 'Edges'), C: tr('Góc', 'Corners') };
    el.innerHTML = '<div class="rb-pad-rows">' + ['E', 'C'].map((k) => '<button type="button" class="rb-pad-row" data-row="' + k + '" aria-pressed="' + (k === row) + '" aria-label="' +
      nm[k] + ': ' + (v[k] || tr('trống', 'empty')) + '">' +
      '<small>' + nm[k] + '</small><span>' + (pairs(v[k]) || '&nbsp;') + '</span></button>').join('') + '</div><div class="rb-pad-keys">' +
      LET.map((l) => '<button type="button" class="rb-pad-k" data-l="' + l + '">' + l + '</button>').join('') +
      '<button type="button" class="rb-pad-k back" data-back="1" aria-label="' + tr('Xoá chữ cuối', 'Delete last letter') + '">' + BACK + '</button></div>';
  }
  el.addEventListener('click', (e) => {
    const r = e.target.closest('[data-row]'), k = e.target.closest('[data-l]'), b = e.target.closest('[data-back]');
    if (r) row = r.dataset.row; else if (k && v[row].length < 40) v[row] += k.dataset.l; else if (b) v[row] = v[row].slice(0, -1); else return;
    render(); if (cb) cb(); if (r || k || b) { const f = el.querySelector(r ? '[data-row="' + row + '"]' : b ? '[data-back]' : '[data-l="' + k.dataset.l + '"]'); if (f &&
      document.activeElement !== f) f.focus({ preventScroll: true }); }
  });
  render(); addEventListener('rb:lang', render);
  return { el, values: () => ({ E: v.E, C: v.C }), clear() { v = { E: '', C: '' }; row = 'E'; render(); }, row: () => row, setRow(k) { row = k; render(); }, onChange(f) { cb = f; } };
}
