// Bản đồ tàu cắt dọc 2D (SVG) vừa chiều ngang + chip lọc nhóm + thẻ tên + danh sách. Mũi bên trái. Trục y vẽ giãn K lần (thấp để bản đồ gọn ở nấc vừa).
// Chấm chỉ để nhìn; chạm bản đồ chọn chấm GẦN NHẤT của nhóm đang lọc (trong 44px thật), nên vùng chạm luôn >=44px.
import { h, icon } from './tt-dom.js';
import { t } from './tt-i18n.js';
import { S } from './tt-state.js';
import { cells, group } from './tt-cells.js';
import { loadPlaces, pick } from './tt-places.js';
import { canGo, goTo } from './tt-travel.js';

const NS = 'http://www.w3.org/2000/svg', K = 1.25, Y = (y) => +(y * K).toFixed(1), VW = 1060;
const GROUPS = ['ngoai-that', 'dieu-khien', 'hang-nhat', 'hang-nhi', 'hang-ba', 'ha-tang', 'hai-trinh', 'xac-tau'];
const DECKS = [104, 114, 124, 134, 144, 154, 164], FUN = [300, 420, 540, 660];
let places = [], sel = null, grp = 'ngoai-that', gopen = false, overlay = null, curSvg = null, curOv = null;
// Đêm định mệnh (tt-night-flood.js) đăng ký lớp phủ khoang ngập: fn(g, Y) vẽ vào nhóm SVG; refreshMapOverlay vẽ lại chỉ lớp này
export const setMapOverlay = (fn) => { overlay = fn; refreshMapOverlay(); };
export function refreshMapOverlay() { if (!curOv || !curSvg?.isConnected) return; curOv.replaceChildren(); overlay?.(curOv, Y); }
const el = (tag, a, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a || {})) e.setAttribute(k, v); e.append(...kids); return e; };
const deckName = (p) => (p.deck ? (p.deck.length === 1 ? 'Deck ' + p.deck : p.deck) : '');
const onMap = (p) => p.map && Number.isFinite(p.map.x);

function ship() {
  const g = el('g');
  g.append(el('path', { class: 'tt-m-hull', d: `M4 ${Y(106)} L990 ${Y(104)} L990 ${Y(150)} Q984 ${Y(188)} 930 ${Y(190)} L190 ${Y(190)} Q40 ${Y(178)} 4 ${Y(106)} Z` }));
  g.append(el('rect', { class: 'tt-m-hull', x: 100, y: Y(90), width: 720, height: Y(14), rx: 6 }));
  for (const x of FUN) g.append(el('rect', { class: 'tt-m-fun', x: x - 34, y: 6, width: 68, height: Y(90) - 6, rx: 8 }));
  g.append(el('path', { class: 'tt-m-deck', d: `M110 ${Y(30)} V${Y(90)}`, 'stroke-width': 3 }));
  for (const y of DECKS) g.append(el('line', { class: 'tt-m-deck', x1: 10, x2: 984, y1: Y(y), y2: Y(y) }));
  g.append(el('line', { class: 'tt-m-wl', x1: 0, x2: 1000, y1: Y(148), y2: Y(148), 'stroke-width': 2 }));
  const lab = (x, anchor, txt) => g.append(el('text', { class: 'tt-m-lbl', x, y: Y(204) - 4, 'text-anchor': anchor }, txt));
  lab(4, 'start', t('map.bow')); lab(996, 'end', t('map.stern'));
  return g;
}
function dots() {
  const g = el('g');
  for (const p of places.filter(onMap)) {
    const on = p.group === grp, s = p.id === sel, c = { cx: p.map.x, cy: Y(p.map.y) };
    if (s) g.append(el('circle', { ...c, r: 20, class: 'tt-m-sel' }));
    else g.append(el('circle', { ...c, r: on ? 10 : 5, class: on ? 'tt-m-dot' : 'tt-m-bg' }));
  }
  return g;
}
function card(p) {
  const lang = S.lang, n = places.filter((q) => q.group === grp).length;
  return p ? [h('b', null, pick(p.name, lang)), h('span', null, [deckName(p), pick(p.desc, lang)].filter(Boolean).join(' · ')),
    canGo(p) ? h('button', { class: 'tt-go', type: 'button', onclick: () => goTo(p) }, t('wk.go')) : null]
    : [h('span', null, places.length ? t('map.pick') : t('map.empty'))];
}
export const mapTitle = () => t('map.title');
export function mapBody() {
  const root = h('div', null), cardEl = h('div', { class: 'tt-pcard', 'aria-live': 'polite' });
  const svg = el('svg', { viewBox: `0 0 ${VW} ${Y(206)}`, role: 'img', 'aria-label': t('map.a11y') });
  const mapEl = h('div', { class: 'tt-map' }, svg), chips = h('div', { class: 'tt-chips', role: 'group' }), listBox = h('div');
  const draw = () => { const ov = el('g', { 'aria-hidden': 'true' }); svg.replaceChildren(ship(), ov, dots()); curSvg = svg; curOv = ov; overlay?.(ov, Y); };
  const choose = (p) => { if (p && p.id === sel && canGo(p)) { goTo(p); return; } sel = p?.id ?? null; if (p && p.group !== grp) grp = p.group; refresh(); };
  const refresh = () => {
    draw(); cardEl.replaceChildren(...card(places.find((p) => p.id === sel)));
    if (sel) cardEl.scrollIntoView({ block: 'nearest' });
    const gs = GROUPS.filter((g) => places.some((p) => p.group === g));
    chips.replaceChildren(h('button', { class: 'tt-gsel', type: 'button', 'aria-expanded': String(gopen), onclick: () => { gopen = !gopen; refresh(); } },
      h('span', null, t('map.group') + ': ', h('b', null, t('g.' + grp))), icon('chev')),
      ...(gopen ? [cells(gs.map((g) => h('button', { class: 'tt-cell', type: 'button', role: 'radio', 'aria-checked': String(g === grp), onclick: () => { grp = g; sel = null; gopen = false; refresh(); } },
        h('span', { class: 'tt-cell-l' }, t('g.' + g)), g === grp ? icon('check') : null)))] : []));
    const list = places.filter((p) => p.group === grp);
    listBox.replaceChildren(...(list.length ? [group(`${t('g.' + grp)} · ${list.length} ${t('map.count')}`, cells(list.map((p) => h('button', { class: 'tt-cell', type: 'button',
      'aria-current': String(p.id === sel), onclick: () => choose(p) }, h('span', { class: 'tt-cell-l' }, pick(p.name, S.lang), h('small', null, deckName(p) || (onMap(p) ? '' : ''))))))) ] : []));
  };
  mapEl.addEventListener('click', (e) => {
    const r = svg.getBoundingClientRect(), k = r.width / VW; let best = null, bd = 44;
    for (const p of places.filter((q) => onMap(q) && q.group === grp)) {
      const d = Math.hypot(r.left + p.map.x * k - e.clientX, r.top + Y(p.map.y) * k - e.clientY); if (d < bd) { bd = d; best = p; }
    }
    if (best) choose(best);
  });
  root.append(mapEl, chips, cardEl, listBox); refresh();
  loadPlaces().then((l) => { if (l.length !== places.length) { places = l; refresh(); } });
  return root;
}
