// Tưởng nhớ: chỉ thống kê theo nguồn công khai (data/act.json stats), có mức chắc chắn; không danh sách tên, không bình luận cá nhân.
import { h } from './tt-dom.js';
import { ta, bi } from './tt-act-i18n.js';
import { loadAct, loadSources } from './tt-act-ui.js';

export default async function build() {
  const act = await loadAct(), s = act.stats, nf = (n) => n.toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'vi-VN'), root = h('div', { class: 'ta-mem' });
  const big = (t, n) => h('div', { class: 'ta-stat' }, h('b', null, nf(n)), h('small', null, t));
  const src = h('p', { class: 'ta-hint' }, ta('src') + ': ' + s.sources.join(', ') + ' · ' + ta('cert.' + s.cert));
    loadSources().then((m) => { src.textContent = ta('src') + ': ' + s.sources.map((k) => (m[k] ? bi(m[k].name) + ' (' + k + ')' : k)).join('; ') + ' · ' + ta('cert.' + s.cert); });
  root.append(h('p', { class: 'ta-lead' }, ta('mem.lead')), h('div', { class: 'ta-stats' }, big(ta('mem.aboard'), s.aboard), big(ta('mem.died'), s.died), big(ta('mem.saved'), s.saved), big(ta('mem.boats'), s.boats), big(ta('mem.cap'), s.boatCap)),
    h('h3', { class: 'ta-grp' }, ta('mem.cls')), h('div', { class: 'ta-list' }, s.classes.map((c) => h('div', { class: 'ta-row ta-crow' }, h('span', { class: 'ta-rt' }, bi(c), h('small', null, nf(c.saved) + ' ' + ta('mem.of') + ' ' + nf(c.aboard))), h('div', { class: 'ta-bar ta-cbar', 'aria-hidden': 'true' }, h('i', { style: 'width:' + Math.round((100 * c.saved) / c.aboard) + '%' }))))),
    h('p', { class: 'ta-hint' }, ta('mem.note')), src);
  return { title: () => ta('mem.t'), el: root };
}
