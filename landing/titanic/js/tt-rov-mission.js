// Nhiệm vụ ROV "Tìm 8 hiện vật": vòng sáng nhỏ đánh dấu mỗi hiện vật (xem data/rov-items.json, mô tả theo ghi chú công khai của NOAA); lái tới gần (≤ 9 m) là tìm thấy: thẻ có nguồn + ghi vào Sổ hành trình.
// Nút "Dò" báo hiện vật gần nhất còn lại (khoảng cách, phía mũi hay đuôi). Gọi update(dt, pos) mỗi khung khi đang lái.
import { h } from './tt-dom.js';
import { ta, bi } from './tt-act-i18n.js';
import { TTHud } from './tt-hud.js';
import { stamp, has } from './tt-log-store.js';
import { loadSources, jsonOf, ensureCss } from './tt-act-ui.js';

const RAD = 9, SEE = 90;
function ringTex(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.strokeStyle = '#7fe0ff'; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 46, 0, Math.PI * 2); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 22, 0, Math.PI * 2); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export async function createMission(THREE, { world, wscene, root, toast }) {
  await ensureCss(); const data = await jsonOf('data/rov-items.json'), srcs = await loadSources(), items = data?.items || [], tex = ringTex(THREE), V = new THREE.Vector3();
  const mk = items.map((it) => {
    const v = new THREE.Vector3(...it.pos); if (it.host === 'bow') world.bowG.localToWorld(v); else if (it.host === 'stern') world.sternG.localToWorld(v);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, fog: false, toneMapped: false })); sp.scale.setScalar(3);
      sp.position.copy(v); sp.renderOrder = 8; wscene.add(sp);
    return { it, pos: v, sp, found: has('item', it.id) };
  });
  const n = () => mk.filter((m) => m.found).length, chip = h('button', { class: 'tt-mis-chip tt-glass', type: 'button', 'aria-haspopup': 'dialog' }), ping = h('button', { class: 'tt-mis-chip tt-glass', type: 'button' }, ta('rov.ping'));
  const bar = h('div', { class: 'tt-mis', hidden: true }, chip, ping), card = h('div', { class: 'tt-mis-card tt-glass', role: 'dialog', hidden: true }), list = h('div', { class: 'tt-mis-card tt-mis-list tt-glass', role: 'dialog', hidden: true });
  root.append(bar, card, list); TTHud.slot('TR', bar);
  const upd = () => { chip.textContent = ta('rov.prog') + ' ' + n() + '/' + mk.length; };
  const showList = () => { list.hidden = !list.hidden; card.hidden = true; if (list.hidden) return;
    list.replaceChildren(h('b', null, ta('rov.list') + ' · ' + n() + '/' + mk.length), ...mk.map((m) => h('p', { class: m.found ? 'ta-f' : '' }, (m.found ? '✓ ' : '○ ') + (m.found ? bi(m.it.name) : '???') + ' · ' + ta('rov.where') + ': ' + ta('rv.' + m.it.area))), h('button', { class: 'ta-btn ta-alt', type: 'button', onclick: () => { list.hidden = true; } }, ta('close')));
      };
  chip.addEventListener('click', showList);
  ping.addEventListener('click', () => { const R = world._rovPos; if (!R) return; let best = null; mk.forEach((m) => { if (!m.found) { const d = R.distanceTo(m.pos); if (!best || d < best.d) best = { d, m }; } });
    if (!best) { toast?.(ta('rov.all'), 2400); return;
      } toast?.(ta('rov.near') + ' ' + Math.round(best.d) + ' ' + ta('rov.m') + ' · ' + (best.m.pos.x > R.x ? ta('rv.bowSide') : ta('rv.sternSide')), 2600); });
  function found(m) {
    m.found = true; stamp('item', m.it.id); m.sp.material.opacity = 0; upd(); list.hidden = true;
    card.replaceChildren(h('b', null, ta('rov.found') + ': ' + bi(m.it.name)), h('p', null, bi(m.it.body)),
      h('div', { class: 'ta-meta' }, h('span', { class: 'ta-badge', 'data-c': m.it.certainty }, ta('cert.' + m.it.certainty)), h('span', null, ta('src') + ': ' + m.it.sources.map((k) => (srcs[k] ? bi(srcs[k].name) + ' (' + k + ')' : k)).join('; '))),
      h('p', { class: 'ta-hint' }, n() >= mk.length ? ta('rov.all') : ta('rov.ok')), h('button', { class: 'ta-btn', type: 'button', onclick: () => { card.hidden = true; } }, ta('close'))); card.hidden = false;
  }
  return {
    show(v) { bar.hidden = !v; if (!v) { card.hidden = true; list.hidden = true; } upd(); },
    update(dt, pos, t) { world._rovPos = pos;
      mk.forEach((m) => { if (m.found) return; const d = pos.distanceTo(m.pos); m.sp.material.opacity = d < SEE ? 0.35 + 0.35 * Math.sin(t * 3) : 0; m.sp.scale.setScalar(2.4 + 0.6 * Math.sin(t * 3 + 1)); if (d < RAD) found(m); });
      },
    dispose() { mk.forEach((m) => { wscene.remove(m.sp); m.sp.material.dispose(); }); tex.dispose(); bar.remove(); card.remove(); list.remove(); }
  };
}
