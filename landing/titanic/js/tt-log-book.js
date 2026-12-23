// Sổ hành trình: dấu các khu đã đến, 6 tương tác, 8 hiện vật ROV, vai đã đi (từ data/roles.json khi có), ảnh ROV; nút tạo thẻ chia sẻ. Dữ liệu lưu trên máy (tt-log-store.js).
import { h } from './tt-dom.js';
import { S } from './tt-state.js';
import { ta, bi } from './tt-act-i18n.js';
import { has, count, ids, photos, reset } from './tt-log-store.js';
import { jsonOf, tell } from './tt-act-ui.js';
import { shareCard, cardInfo } from './tt-log-share.js';

const ACTS = ['tel', 'mor', 'nest', 'boil', 'door', 'lab'];
export default async function build() {
  const [zones, rov, roles] = await Promise.all([jsonOf('data/zones.json'), jsonOf('data/rov-items.json'), jsonOf('data/roles.json')]);
  const root = h('div', { class: 'ta-log' }), zs = zones?.zones || [], items = rov?.items || [], rl = roles?.roles || [];
  const head = (t, n, m) => h('h3', { class: 'ta-grp' }, t + (m ? ' · ' + n + ' ' + ta('log.of') + ' ' + m : ''));
  const chip = (txt, on) => h('span', { class: 'ta-stamp', 'data-on': on ? '1' : '0' }, on ? h('b', { 'aria-hidden': 'true' }, '✓') : null, txt, h('i', { class: 'ta-vh' }, on ? ' (' + ta('done') + ')' : ''));
  root.append(head(ta('log.zones'), ids('zone').filter((i) => zs.some((z) => z.id === i)).length, zs.length), h('div', { class: 'ta-stamps' }, zs.map((z) => chip(z.name?.[S.lang] || z.name?.vi || z.id, has('zone', z.id)))));
  root.append(head(ta('log.acts'), count('act'), ACTS.length), h('div', { class: 'ta-stamps' }, ACTS.map((k) => chip(ta(k), has('act', k)))));
  root.append(head(ta('log.items'), count('item'), items.length || 8), h('div', { class: 'ta-stamps' }, items.map((i) => chip(bi(i.name), has('item', i.id)))));
  root.append(head(ta('log.roles'), count('role'), rl.length), rl.length ? h('div', { class: 'ta-stamps' }, rl.map((r) => chip(bi(r.name), has('role', r.id)))) : h('p', { class: 'ta-hint' }, ta('log.noRole')));
  const ph = photos();
    root.append(head(ta('log.photos')), ph.length ? h('div', { class: 'ta-photos' }, ph.map((p) => h('figure', null, h('img', { src: p.u, alt: ta('log.photos') + ' ' + p.d + ' m' }), h('figcaption', null, p.d + ' m')))) : h('p', { class: 'ta-hint' }, ta('log.noPhoto')));
  const roleName = (() => { const r = rl.find((q) => has('role', q.id)); return r ? bi(r.name) : ''; })();
  const share = h('button', { class: 'ta-btn', type: 'button', onclick: async () => { const r = await shareCard(cardInfo(roleName)); if (r && r !== 'cancel') tell(ta('log.shared')); } }, ta('log.share'));
  const rs = h('button', { class: 'ta-btn ta-alt', type: 'button', onclick: () => { if (confirm(ta('log.reset') + '?')) { reset(); root.replaceWith(h('div')); } } }, ta('log.reset'));
  root.append(h('div', { class: 'ta-row2 ta-logbtns' }, share, rs), h('p', { class: 'ta-hint' }, ta('log.local')));
  return { title: () => ta('log'), el: root };
}
