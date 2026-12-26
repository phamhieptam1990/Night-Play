// Sổ tay nhà thám hiểm: nhớ qua localStorage (khoá riêng mỗi thế giới), mở khoá thẻ khi gặp loài, huy hiệu theo nhóm. UI danh sách cơ bản (sheet).
import { h, icon } from '../js/kp-dom.js';
import { t, tr } from '../js/kp-state.js';
import { openSheet } from '../js/kp-sheet.js';
import { cells, group } from '../js/kp-cells.js';
import { iucnCode, groupLabel } from './kp-species.js';

export function makeJournal(world, species) {
  const KEY = 'kp-journal-' + world;
  let met = {};
  try { met = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { met = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(met)); } catch (e) { /* riêng tư */ } };
  const groups = {};
  for (const s of species) (groups[s.group || '-'] ||= []).push(s);
  // huy hiệu: mỗi nhóm có ≥2 loài → gặp đủ min(5, số loài); thêm mốc 1 / 10 / tất cả
  const badges = () => {
    const list = [];
    for (const [g, arr] of Object.entries(groups)) if (arr.length >= 2) { const need = Math.min(5, arr.length), got = arr.filter((s) => met[s.id]).length; list.push({ id: 'g:' + g,
      label: t('journal.groupBadge', { n: need, g: groupLabel(g, t) }), got, need }); }
    const n = Object.keys(met).length;
    for (const m of [1, 10, species.length]) if (m > 0 && m <= species.length) list.push({ id: 'n:' + m, label: m === species.length ? t('journal.all', { n: m }) : t('journal.milestone', {
      n: m }), got: n, need: m });
    return list.map((b) => ({ ...b, done: b.got >= b.need }));
  };
  const api = {
    has: (id) => !!met[id], count: () => Object.keys(met).length, badges,
    // trả về true nếu là lần đầu gặp (để báo toast / huy hiệu mới)
    meet(id) {
      if (met[id]) return false;
      const before = new Set(badges().filter((b) => b.done).map((b) => b.id));
      met[id] = Date.now(); save();
      api.newBadges = badges().filter((b) => b.done && !before.has(b.id));
      window.dispatchEvent(new CustomEvent('kp:met', { detail: { id, badges: api.newBadges } }));
      return true;
    },
    newBadges: [],
    reset() { met = {}; save(); }
  };
  api.open = (opener, onPick) => openSheet({
    opener, cls: 'kp-sheet-journal', large: () => true, title: () => t('journal.title'),
    build: () => {
      const bs = badges(), sub = t('journal.found', { n: api.count(), total: species.length });
      const row = (s) => {
        const ok = !!met[s.id];
        return h('button', { class: 'kp-cell kp-jrow', type: 'button', 'data-met': ok ? '1' : '0', disabled: !ok, 'aria-label': ok ? tr(s.name) : t('journal.locked'),
          onclick: () => ok && onPick?.(s) },
          h('span', { class: 'kp-cell-l' }, ok ? tr(s.name) : '???', h('small', null, ok ? s.sci : t('journal.locked'))),
          ok ? h('span', { class: 'kp-jdot', 'data-iucn': iucnCode(s) }) : icon('lock'));
      };
      return h('div', null,
        h('p', { class: 'kp-sheet-hint' }, api.count() ? sub : t('journal.empty') + ' ' + sub),
        group(t('journal.badges'), cells(bs.map((b) => h('div', { class: 'kp-cell kp-badge', 'data-done': b.done ? '1' : '0' },
          h('span', { class: 'kp-cell-l' }, b.label, h('small', null, b.done ? t('journal.badgeGot') : `${Math.min(b.got, b.need)} / ${b.need}`)), b.done ? icon('check') : icon('lock'))))),
        ...Object.entries(groups).map(([g, arr]) => group(groupLabel(g, t), cells(arr.map(row)))));
    }
  });
  return api;
}
