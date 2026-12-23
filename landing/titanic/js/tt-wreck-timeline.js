// Dòng thời gian xác tàu 1985 đến nay (data/wreck-timeline.json): mỗi mốc có mức chắc chắn, ghi chú điều chưa chắc và nguồn đầy đủ.
import { h } from './tt-dom.js';
import { ta, bi } from './tt-act-i18n.js';
import { jsonOf, loadSources } from './tt-act-ui.js';

export default async function build() {
  const d = await jsonOf('data/wreck-timeline.json'), m = await loadSources(), root = h('ol', { class: 'ta-tl' });
  (d?.events || []).forEach((e) => root.append(h('li', { class: 'ta-tli' }, h('span', { class: 'ta-tly' }, bi(e.date)), h('div', { class: 'ta-card' }, h('b', null, bi(e.title)), h('p', null, bi(e.body)), e.note ? h('p', { class: 'ta-tln' }, bi(e.note)) : null,
    h('div', { class: 'ta-meta' }, h('span', { class: 'ta-badge', 'data-c': e.certainty }, ta('cert.' + e.certainty)), h('span', null, ta('src') + ': ' + e.sources.map((k) => (m[k] ? bi(m[k].name) + ' (' + k + ')' : k)).join('; ')))))));
  return { title: () => ta('tl.t'), el: root };
}
