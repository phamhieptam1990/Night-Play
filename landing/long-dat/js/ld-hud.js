// Bảng số nhỏ: độ sâu hiện tại + tên tầng; ở tầng hoá thạch thì tuổi (triệu năm) + tên kỷ, ghi "minh hoạ vị trí".
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { depthAt } from './ld-zones.js';
import { maAt, periodAt } from './ld-eras.js';
import { fmtDepth, fmtMa } from './ld-data.js';

export function createHud(root, zones) {
  const row = (k) => {
    const d = h('dd'),
      l = h('dt', { 'data-k': k });
    return [h('div', null, l, d), l, d];
  };
  const [r1, l1, v1] = row('a'),
    [r2, l2, v2] = row('b'),
    [r3, l3, v3] = row('c');
  const el = h('dl', { class: 'ld-hud', role: 'group' }, r1, r2, r3);
  root.append(el);
  // điện thoại dọc: bảng số nằm ngang dưới các chip, thanh độ sâu bắt đầu dưới bảng (chữ lớn thì bảng cao hơn, đo lại)
  const top = root.ownerDocument, css = top.documentElement.style;
  const place = () => {
    const chips = top.querySelector('.ld-top')?.getBoundingClientRect();
    if (chips?.height) css.setProperty('--ld-under-chips', Math.round(chips.bottom + 8) + 'px');
    const r = el.getBoundingClientRect();
    if (r.height) css.setProperty('--ld-under-hud', Math.round(r.bottom + 20) + 'px');
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(place));
  ro.observe(el);
  requestAnimationFrame(() => {
    const chips = top.querySelector('.ld-top');
    if (chips) ro.observe(chips);
    place();
  });
  addEventListener('resize', () => requestAnimationFrame(place));
  let pos = 0;
  const paint = () => {
    const { zone, d } = depthAt(pos),
      z = zones.find((x) => x.id === zone.id),
      fossil = zone.kind === 'fossil';
    el.setAttribute('aria-label', t('ld.hudLabel'));
    if (fossil) {
      const ma = maAt(d);
      l1.textContent = t('ld.hudAge');
      v1.textContent = '≈ ' + fmtMa(ma);
      l2.textContent = t('ld.hudPeriod');
      v2.textContent = tr(periodAt(ma).name);
      l3.textContent = t('ld.hudColumn');
      v3.textContent = t('ld.illustrative');
    } else {
      l1.textContent = t('ld.hudDepth');
      v1.textContent = fmtDepth(d);
      l2.textContent = t('ld.hudZone');
      v2.textContent = z ? tr(z.name) : '';
      l3.textContent = t('ld.hudData');
      v3.textContent = z?.estimate ? t('ld.estimate') : t('ld.measured');
    }
  };
  paint();
  return {
    set(p) {
      pos = p;
      paint();
    },
    refresh: paint
  };
}
