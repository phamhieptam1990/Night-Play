// Sheet "Lên tàu": chọn vai → thẻ điểm dừng (sự thật + nguồn + nút bay tới) → màn kết thúc (tỉ lệ sống sót thật của nhóm) + khối "Qua mắt một hành khách" trong Đêm định mệnh.
import { h } from './tt-dom.js';
import { S } from './tt-state.js';
import { rt } from './tt-role-i18n.js';
import { pick } from './tt-places.js';
import { cells, group, infoRow } from './tt-cells.js';
import { hubIcon } from './tt-hub-icons.js';
import { closeSheet } from './tt-sheet.js';
import { row } from './tt-hub-zones.js';
import { loadRoles, roleById, zoneOf, srcOf } from './tt-role-data.js';
import { startRole, quitRole, finishRole, visit, isUnlocked, visitNight } from './tt-role.js';

let forcePick = false;
export const roleReset = (pickView = false) => { forcePick = pickView; };
export const roleTitle = () => rt('title');
const links = (d, ids) => h('p', { class: 'tt-role-src' }, h('span', null, rt('src') + ': '), srcOf(d, ids).map((s) => h('a', { class: 'tt-role-a', href: s.url, target: '_blank',
  rel: 'noopener' }, s.name)));
const again = (draw) => h('button', { class: 'tt-role-ghost', type: 'button', onclick: () => { quitRole(); forcePick = true; draw(); } }, rt('again'));
const tagline = (r) => h('p', { class: 'tt-role-tag' }, h('span', null, rt('tag')), ' · ', pick(r.name, S.lang));

function pickView(d, draw) {
  const rows = d.roles.map((r) => { const ok = isUnlocked(d, r.id), done = (S.rolesDone || []).includes(r.id);
    const b = row(ok ? r.icon : 'lock', pick(r.name, S.lang), ok ? (done ? rt('done') + ' · ' : '') + pick(r.who, S.lang) : rt('locked'),
      () => { if (ok) { startRole(r.id); forcePick = false; draw(); } });
    if (!ok) { b.setAttribute('aria-disabled', 'true'); b.classList.add('tt-role-lock'); } return b; });
  const cur = S.role && roleById(d, S.role.id);
  const resume = cur ? group(rt('cont'), cells(row(cur.icon, pick(cur.name, S.lang), rt('contS').replace('{a}', pick(cur.name, S.lang)).replace('{n}',
    S.role.i + '/' + cur.stops.length), () => { forcePick = false; draw(); }))) : null;
  return [resume, group(rt('pickT'), cells(rows), rt('pickS'))];
}
function stopView(d, r, draw) {
  const i = S.role.i, s = r.stops[i], z = zoneOf(d, s.zone), zn = z ? pick(z.name, S.lang) : s.zone;
  return [tagline(r), h('h3', { class: 'tt-role-h' }, rt('step', (i + 1) + '/' + r.stops.length) + ' · ' + pick(s.title, S.lang)), h('p', { class: 'tt-role-z' }, hubIcon('zones'), zn),
    group(rt('fact'), cells(infoRow(pick(s.fact, S.lang))), null), links(d, s.src),
    h('button', { class: 'tt-go tt-role-go', type: 'button', onclick: async () => { closeSheet(); await visit(); } }, rt('go') + ' · ' + zn), again(draw)];
}
function endView(d, r, draw) {
  const first = finishRole(), e = r.end, idx = d.roles.findIndex((q) => q.id === r.id), nx = d.roles[idx + 1], pc = Math.round((e.saved / e.aboard) * 100);
  const next = () => { quitRole(); startRole(nx.id); draw(); };
  return [tagline(r), h('h3', { class: 'tt-role-h' }, rt('endT')), h('p', { class: 'tt-grp-f' }, rt('endLead')),
    h('div', { class: 'tt-role-big', role: 'img', 'aria-label': e.range + ' ' + rt('saved') }, h('b', null, e.range), h('span', null, rt('saved'))),
    h('div', { class: 'tt-role-bar', 'aria-hidden': 'true' }, h('i', { style: 'width:' + pc + '%' })), group(null, cells(infoRow(pick(e.detail, S.lang)))),
    first && nx ? h('p', { class: 'tt-role-new', role: 'status' }, rt('unlocked').replace('{a}', pick(nx.name, S.lang))) : null,
    nx ? h('button', { class: 'tt-go tt-role-go', type: 'button', onclick: next }, rt('next') + ' · ' + pick(nx.name, S.lang)) : null,
    h('button', { class: 'tt-role-ghost', type: 'button', onclick: () => { quitRole(); closeSheet(); } }, rt('fin')), again(draw),
    h('p', { class: 'tt-grp-f' }, rt('endNote')), links(d, e.src)];
}
export function roleBody() {
  const box = h('div', { class: 'tt-role' }, h('p', { class: 'tt-grp-f' }, rt('loading')));
  const draw = () => loadRoles().then((d) => {
    const r = S.role && roleById(d, S.role.id);
    box.replaceChildren(...(forcePick || !r ? pickView(d, draw) : r.stops[S.role.i] ? stopView(d, r, draw) : endView(d, r, draw)).filter(Boolean));
  });
  draw(); return box;
}
export function roleNightBlock() {
  const box = h('div', { class: 'tt-role-night' });
  loadRoles().then((d) => box.replaceChildren(group(rt('nightT'), cells(d.roles.map((r) => row(r.icon, pick(r.name, S.lang), rt('nightGo') + ' · ' + pick(zoneOf(d,
    r.stops[r.night].zone)?.name, S.lang), () => visitNight(r.id)))), rt('nightS'))));
  return box;
}
