// Ô "Cân nặng của bạn ở đây": nhập kg trên Trái Đất -> kg theo trọng lực thiên thể.
import { h } from './vt-ui-dom.js';
import { S, t } from './vt-ui-state.js';
import { num, gFactor } from './vt-ui-fmt.js';

const LS = 'vt-kg';
export function weightBox(body) {
  const g = body.num.g;
  let saved = ''; try { saved = localStorage.getItem(LS) || ''; } catch (e) { saved = ''; }
  const out = h('p', { class: 'vt-w-out', 'aria-live': 'polite' });
  const err = h('p', { class: 'vt-w-hint' }, t('weight.hintEarth'));
  const inp = h('input', { class: 'vt-w-in', type: 'text', inputmode: 'decimal', autocomplete: 'off', id: 'vt-kg', 'aria-describedby': 'vt-kg-out', placeholder: '50', value: saved });
  out.id = 'vt-kg-out';
  const note = body.group === 'giant' ? t('weight.giant') : body.group === 'star' ? t('weight.star') : '';
  const calc = () => {
    const v = parseFloat(String(inp.value).replace(',', '.'));
    if (!inp.value.trim()) { out.textContent = ''; err.textContent = t('weight.hintEarth'); inp.removeAttribute('aria-invalid'); return; }
    if (!(v >= 1 && v <= 300)) { out.textContent = ''; err.textContent = t('weight.invalid'); inp.setAttribute('aria-invalid', 'true'); return; }
    inp.removeAttribute('aria-invalid'); err.textContent = note;
    try { localStorage.setItem(LS, String(v)); } catch (e) { /* bỏ qua */ }
    const kg = v * g / 9.80665;
    out.textContent = t('weight.result', { kg: num(kg, kg < 10 ? 2 : kg < 1 ? 4 : 1) }) + ' (×' + gFactor(g) + ')';
  };
  inp.addEventListener('input', calc); calc();
  return h('section', { class: 'vt-sec vt-weight' },
    h('h3', { class: 'vt-h3' }, t('weight.title')),
    h('div', { class: 'vt-cells-b' }, h('label', { class: 'vt-w-row', for: 'vt-kg' }, h('span', { class: 'vt-w-lab' }, t('weight.label')), inp), out),
    err);
}
