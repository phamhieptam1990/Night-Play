// Bản đồ boong thuyền + bảng giờ hạ 20 xuồng (W6): mặt bằng nhìn từ trên (mũi bên trái, mạn phải ở trên), mỗi xuồng đổi trạng thái theo đồng hồ Đêm
// (trên giá / đang hạ / đã xuống nước kèm số người ước tính / đã tới Carpathia). Dữ liệu và nguồn: tt-night-boats-data.js. Số người là ƯỚC TÍNH, hiện dải khi nguồn lệch.
import { h } from './tt-dom.js';
import { S } from './tt-state.js';
import * as C from './tt-night-clock.js';
import { BOAT_DATA, BOAT_COUNTS, stateAt, slotXZ, LEN } from './tt-night-boats-data.js';
import { BOAT_NOTE, BT } from './tt-night-boats-i18n.js';

const NS = 'http://www.w3.org/2000/svg';
const tx = (k) => BT[S.lang === 'en' ? 'en' : 'vi'][k];
const mk = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); parent?.append(e); return e; };
const X = (x) => (134.5 - x) / 0.269, Y = (z) => 110 - z / 0.269;                  // toạ độ tàu -> bản đồ 2D (cùng quy ước tt-map.js: mũi x=0)
const fmtP = (b) => (b.p == null ? tx('unk') : '~' + (b.pr[0] === b.pr[1] ? b.p : b.pr[0] + '–' + b.pr[1]));
const hh = (T) => C.hhmm(T);

export function boatMapBlock() {
  const svg = mk('svg', { viewBox: '225 36 450 148', role: 'img', 'aria-label': tx('k'), class: 'tt-bm-svg' });
  mk('path', { class: 'tt-w-hull', d: 'M20 110 C 60 52, 150 40, 260 38 L 900 38 C 960 44, 985 80, 985 110 C 985 140, 960 176, 900 182 L 260 182 C 150 180, 60 168, 20 110 Z' }, svg);
  [64, 36, 8, -20].forEach((x) => mk('ellipse', { class: 'tt-w-fun', cx: X(x), cy: 110, rx: 20, ry: 17 }, svg));   // 4 ống khói (vị trí gần đúng)
  const nodes = BOAT_DATA.map((b) => {
    const [lx, lz] = slotXZ(b), cx = X(lx), cy = b.roof ? 110 - b.side * 16 : Y(lz), w = (LEN[b.type] / 0.269) * 0.9, g = mk('g', { 'data-id': b.id }, svg);
    const r = mk('rect', { class: 'tt-bm-b', x: cx - w / 2, y: cy - 10, width: w, height: 20, rx: 9, 'stroke-dasharray': b.roof ? '4 3' : '0' }, g);
    const t = mk('text', { class: 'tt-bm-t', x: cx, y: cy + 5, 'text-anchor': 'middle' }, g); t.textContent = b.id;
    const n = mk('text', { class: 'tt-bm-n', x: cx, y: cy + (b.side > 0 ? -15 : 27), 'text-anchor': 'middle' }, g);
    return { b, r, n };
  });
  const legend = h('p', { class: 'tt-nnote' }), table = h('ul', { class: 'tt-nnote tt-bm-l' }), note = h('p', { class: 'tt-nnote' }), tot = h('p', { class: 'tt-nnote' });
  const box = h('details', { class: 'tt-nmore tt-bmap' }, h('summary', null, tx('sum')), h('p', { class: 'tt-nnote' }, tx('k')), h('div', { class: 'tt-why-svg' }, svg), legend, table, tot, note);
  function paint() {
    const T = C.clock.T, c = { rack: 0, low: 0, away: 0, rescued: 0 }; let ppl = 0;
    nodes.forEach(({ b, r, n }) => {
      const st = stateAt(b, T), k = st === 'lowering' ? 'low' : st === 'alongside' || st === 'rescued' ? 'rescued' : st; c[k]++; r.setAttribute('data-s', k);
      n.textContent = k === 'away' || k === 'rescued' ? (b.p == null ? '' : '~' + b.p) : ''; if (k !== 'rack' && b.p) ppl += b.p;
    });
    legend.textContent = `${tx('rack')}: ${c.rack} · ${tx('low')}: ${c.low} · ${tx('away')}: ${c.away} · ${tx('rescued')}: ${c.rescued}`;
    tot.textContent = '';
  }
  const nm = (b) => tx(b.type) + b.id;
  table.append(...[...BOAT_DATA].sort((a, b) => a.T - b.T).map((b) => h('li', null, h('b', null,
    hh(b.T) + ' · ' + nm(b) + ': '), fmtP(b) + (b.p == null ? '' : ' ' + tx('p')) + (b.roof ? ' (' + tx('roof') + ')' : '')
    + (b.tr[0] !== b.tr[1] ? ' · ' + hh(b.tr[0]) + '–' + hh(b.tr[1]) : ''))));
  const sum = BOAT_DATA.reduce((a, b) => a + (b.pr ? b.pr[0] : 0), 0), sumHi = BOAT_DATA.reduce((a, b) => a + (b.pr ? b.pr[1] : 0), 0);
  note.textContent = BOAT_NOTE[S.lang === 'en' ? 'en' : 'vi']
    + ` (${BOAT_COUNTS.boat} + ${BOAT_COUNTS.cutter} + ${BOAT_COUNTS.collapsible}) · ${tx('src')}: UK-INQ, US-INQ, ET. ${tx('tot')} ${sum}–${sumHi} ${tx('ppl')}.`;
  const off = C.onTick(() => { if (!box.isConnected) { off(); return; } paint(); }); paint();
  return box;
}
