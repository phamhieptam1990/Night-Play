// HUD không khí: nhiệt độ, áp suất, oxy riêng phần ở độ cao đang đứng (nội suy trong tầng theo zones.json, ước tính theo khí quyển chuẩn). Nhãn trên thẻ là ước tính.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, S } from '../../kham-pha/engine/js/kp-state.js';
import { atmosphere } from './bt-zones.js';

export function createHud(root, zones) {
  const row = (k) => { const d = h('dd'), r = h('div', null, h('dt', { 'data-k': k }), d); return [r, d]; };
  const [r1, vT] = row('hudT'), [r2, vP] = row('hudP'), [r3, vO] = row('hudO');
  const el = h('dl', { class: 'bt-hud', role: 'group' }, r1, r2, r3); root.append(el);
  const f = (n, d = 0) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  let hh = 0;
  const paint = () => { const a = atmosphere(zones, hh);
    el.querySelector('[data-k=hudT]').textContent = t('bt.hudT'); el.querySelector('[data-k=hudP]').textContent = t('bt.hudP'); el.querySelector('[data-k=hudO]').textContent = t('bt.hudO');
    vT.textContent = `${f(a.c)} °C`; vP.textContent = `${f(a.kpa, a.kpa < 100 ? 1 : 0)} kPa`; vO.textContent = `${f(a.o2, 1)} kPa`; el.setAttribute('aria-label', t('bt.hudLabel')); };
  paint();
  return { set(m) { hh = m; paint(); }, refresh: paint };
}
