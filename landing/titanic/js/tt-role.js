// Tour theo vai: logic (bắt đầu, bay tới điểm kế, hoàn thành, mở khoá vai kế) + chip "Vai · i/n" khi đang đi. UI sheet ở tt-role-ui.js.
// Trạng thái S.role = { id, i } (i = số điểm đã qua), S.rolesDone = [id...]; nhớ qua tt-set. Lời kể: tt-narrate (id role-<vai>-<n>), tắt lời kể khu khi đang đi vai.
import { h } from './tt-dom.js';
import { S, setSetting, onChange } from './tt-state.js';
import { rt } from './tt-role-i18n.js';
import { pick } from './tt-places.js';
import { loadRoles, roleById, zoneOf } from './tt-role-data.js';
import { hubIcon } from './tt-hub-icons.js';
import { TTHud } from './tt-hud.js';
import { audioFetch } from './tt-audio-url.js';

let act = {}, pending = null, chip = null, data = null;
export const setRoleActions = (a) => { act = a; };
export const unlockedAll = () => new URLSearchParams(location.search).get('roles') === 'all';
export const isUnlocked = (d, id) => unlockedAll() || d.roles.findIndex((r) => r.id === id) <= (S.rolesDone || []).length;
export const current = () => (S.role && data ? roleById(data, S.role.id) : null);
export const startRole = (id) => setSetting({ role: { id, i: 0 } });
export const quitRole = () => { pending = null; setSetting({ role: null }); };
export function finishRole() {
  if (!S.role) return null; const id = S.role.id, done = S.rolesDone || [], first = !done.includes(id);
  if (first) setSetting({ rolesDone: [...done, id] });
  dispatchEvent(new CustomEvent('tt:role-done', { detail: { id } }));   // sổ hành trình (tt-log-store) ghi dấu vai đã đi
  return first;
}
const arrive = (p) => {
  if (S.role && S.role.id === p.id && S.role.i === p.i) setSetting({ role: { id: p.id, i: p.i + 1 } });
  window.TTNarrate?.narrate(p.voice, { delay: 900 }); prefetchNext(p);
};
// tải trước khu + lời kể của điểm kế tiếp trên lộ trình vai (khi đang đứng ở điểm hiện tại)
const prefetchNext = async (p) => {
  try { const d = await loadRoles(), r = roleById(d, p.id), s = r?.stops[p.i + 1]; if (!s) return; import('./tt-int-' + s.zone + '.js').catch(() => {});
    const lang = S.lang === 'en' ? 'en' : 'vi'; audioFetch('audio/' + lang + '/' + s.voice + '.mp3', { init: { priority: 'low' } }).catch(() => {}); } catch { /* bỏ qua */ }
};
export async function visit() {   // bay tới điểm kế tiếp của vai; lời kể phát khi tt:zone tới (đang đứng sẵn trong khu đó thì phát luôn)
  const d = await loadRoles(), r = S.role && roleById(d, S.role.id), s = r?.stops[S.role.i], z = s && zoneOf(d, s.zone); if (!z) return false;
  const p = { zone: s.zone, voice: s.voice, id: r.id, i: S.role.i };
  if (S.lastZone === s.zone && document.getElementById('tt-ui')?.classList.contains('tt-walking')) { arrive(p); return true; }
  pending = p; act.zone?.(z); return true;
}
export async function visitNight(id) {   // Đêm định mệnh 23:40: đứng ở điểm "23:40" của vai
  const d = await loadRoles(), r = roleById(d, id), s = r?.stops[r.night]; if (!s) return false;
  const ok = await act.nightEnter?.(s.zone); if (ok !== false) window.TTNarrate?.narrate(s.voice, { delay: 1400 }); return ok !== false;
}
addEventListener('tt:zone', (e) => {
  const z = e.detail?.id; if (z) setSetting({ lastZone: z });
  if (!pending || z !== pending.zone) return; const p = pending; pending = null; arrive(p);
});
export function initRoleChip(root, onOpen) {
  const lab = h('span', { class: 'tt-rc-t' }), n = h('b', { class: 'tt-rc-n' });
  chip = h('button', { class: 'tt-rolechip tt-glass', type: 'button', hidden: true, onclick: onOpen }, hubIcon('people'), lab, n, hubIcon('chev'));
  root.append(chip); TTHud.slot('R2', chip, 3);
  const upd = async () => {
    data = await loadRoles(); const r = S.role && roleById(data, S.role.id); chip.hidden = !r; if (!r) return;
    const k = S.role.i, tot = r.stops.length; lab.textContent = pick(r.name, S.lang); n.textContent = k >= tot ? rt('chipEnd') : k + '/' + tot;
    chip.setAttribute('aria-label', rt('chip', k).replace('{a}', pick(r.name, S.lang)));
  };
  upd(); onChange((p) => { if ('role' in p || 'lang' in p) upd(); }); return chip;
}
