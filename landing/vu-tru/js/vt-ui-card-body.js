// Dựng nội dung thẻ thông tin: tóm tắt, 4 ô số liệu, phần chi tiết đầy đủ.
import { h } from './vt-ui-dom.js';
import { S, t, tr } from './vt-ui-state.js';
import * as F from './vt-ui-fmt.js';
import { countUp, stagger } from './vt-ui-fx.js';
import { weightBox } from './vt-ui-weight.js';
import { mascotImg, exprFor } from './vt-mascot.js';

const tile = (label, value, fmt, unit) => {
  const v = h('b', { class: 'vt-tv' }, value == null ? '—' : fmt(value));
  if (value != null) v.dataset.to = String(value), v._fmt = fmt;
  return h('div', { class: 'vt-tile' }, h('span', { class: 'vt-tl' }, label), h('div', { class: 'vt-tvl' }, v, value == null || !unit ? null : h('span', { class: 'vt-tu' }, unit)));
};
export function tiles(b) {
  const n = b.num;
  return h('div', { class: 'vt-tiles' },
    tile(t('card.diameter'), n.diaKm, F.diaVal, F.diaUnit(n.diaKm)),
    tile(t('card.gravity'), n.g, F.gVal, t('unit.ms2')),
    tile(t('card.day'), n.dayH, F.dayVal, F.dayUnit(n.dayH)),
    tile(t('card.temp'), n.tMean, (v) => F.num(v, 0), t('unit.c')));
}
export function runCounts(root) {
  root.querySelectorAll('.vt-tv[data-to]').forEach((el) => countUp(el, +el.dataset.to, el._fmt));
}
const row = (k, v) => (v ? h('div', { class: 'vt-row' }, h('dt', null, k), h('dd', null, v)) : null);

function rows(b, byId, meta) {
  const n = b.num, isMoon = b.group === 'moon', parent = b.parent && byId[b.parent];
  const gx = F.gVal(n.g) + ' ' + t('unit.ms2') + ' (×' + F.gFactor(n.g) + ')';
  const temps = [n.tMin != null ? t('card.tempMin') + ' ' + F.temp(n.tMin) : '', n.tMax != null ? t('card.tempMax') + ' ' + F.temp(n.tMax) : ''].filter(Boolean).join(' · ');
  const orbit = isMoon || (b.parent && b.parent !== 'mat-troi');
  return h('dl', { class: 'vt-rows' },
    n.dist ? row(n.distRef === 'mat-troi' ? t('card.distSun') : t('card.distParent', { name: tr(byId[n.distRef].name) }), F.dist(n.dist)) : null,
    row(t('card.diameter'), F.dia(n.diaKm) + (n.diaEarth !== 1 ? ' (' + t('card.times', { n: F.earthX(n.diaEarth) }) + ')' : '')),
    row(t('card.mass'), F.massX(n.massEarth)),
    row(t('card.gravity'), gx + (b.group === 'giant' ? ' · ' + t('weight.giant') : '')),
    row(t('card.day'), F.day(n.dayH)),
    n.yearD ? row(orbit ? t('card.orbit') : t('card.year'), F.year(n.yearD)) : null,
    n.tMean != null ? row(t('card.temp'), F.temp(n.tMean) + (temps ? ' · ' + temps : '')) : null,
    n.moons != null && !isMoon ? row(t('card.moons'), n.moons === 0 ? t('card.none') : F.num(n.moons, 0) + ' (' + t('card.moonsNote', { year: n.moonsYear || meta.asOf }) + (n.moonsNote ? ' · ' + tr(n.moonsNote) : '') + ')') : null,
    row(t('card.atmo'), tr(b.atmo)));
}
export function detail(b, byId, meta) {
  const sec = (title, ...kids) => h('section', { class: 'vt-sec' }, h('h3', { class: 'vt-h3' }, title), ...kids);
  const missions = b.missions.map((m) => h('li', null, h('span', null, tr(m.n)), h('b', null, String(m.y))));
  const parts = [
    sec(t('card.stats'), rows(b, byId, meta)),
    b.surface ? null : sec(t('card.noSurface'), h('div', { class: 'vt-cells-b' }, h('p', { class: 'vt-p' }, tr(b.noSurface)))),
    weightBox(b),
    sec(t('card.facts'), h('ul', { class: 'vt-list' }, b.facts[S.lang].map((f) => h('li', { class: 'vt-fact' }, f)))),
    sec(t('card.missions'), h('ul', { class: 'vt-list' }, missions)),
    sec(t('card.sky'), h('div', { class: 'vt-cells-b' }, h('p', { class: 'vt-p' }, tr(b.sky)))),
    h('p', { class: 'vt-src' }, t('card.source') + ': ' + meta.sources.join(' · '))
  ].filter(Boolean);
  return h('div', { class: 'vt-more', id: 'vt-more' }, parts);
}
// tên + dòng loại (nấc nhỏ) và đoạn tóm tắt
export function head(b) {
  const name = h('h2', { class: 'vt-name vt-name-fx' }, tr(b.name)), kind = h('p', { class: 'vt-kind' }, tr(b.kind));
  stagger([kind], 1);
  return h('header', { class: 'vt-sh-head' }, h('div', { class: 'vt-sh-txt' }, name, kind), mascotImg(exprFor(b)));
}
export function summary(b) { const p = h('p', { class: 'vt-sum' }, tr(b.summary)); stagger([p], 3); return p; }
