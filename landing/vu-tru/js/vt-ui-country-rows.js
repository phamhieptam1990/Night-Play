// Hàng chi tiết của sheet quốc gia (inset grouped list): thiếu trường thì ẩn hàng, không bao giờ hiện "null".
import { h } from './vt-ui-dom.js';
import { S, t, tr } from './vt-ui-state.js';
import { tzOf, localTime } from './vt-countries-data.js';

const nf = (n, o) => new Intl.NumberFormat(S.lang, o).format(n);
export const row = (k, v, cls) => (v == null || v === '' ? null : h('div', { class: 'vt-row' + (cls ? ' ' + cls : '') }, h('dt', null, k), h('dd', null, v)));
export const popCompact = (n) => new Intl.NumberFormat(S.lang, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: n >= 1e7 && n < 1e9 ? 0 : 1 }).format(n);
export const areaFmt = (n) => nf(n, { maximumFractionDigits: n < 100 ? 1 : 0 });
const list = (a, lim = 6) => { const x = (a || []).map(tr).filter(Boolean); return x.length ? x.slice(0, lim).join(', ') + (x.length > lim ? '…' : '') : null; };

export function localTimeNode(c) {
  const z = tzOf(c); if (!z) return null; const out = h('span', { class: 'vt-ltime' }, localTime(z.min, S.lang));
  out._tick = () => { out.textContent = localTime(z.min, S.lang); }; return out;
}
export function rows(c) {
  const z = tzOf(c), cur = (c.currency || []).map((x) => tr(x) + (x.code ? ' (' + x.code + ')' : '')).join(', '), g = c.gdp;
  const lt = localTimeNode(c), same = c.official && c.official.n && [c.name.vi, c.name.en].includes(c.official.n);
  return h('dl', { class: 'vt-rows' },
    c.official && c.official.n && !same ? row(t('ctry.native'), h('span', { lang: c.official.l }, c.official.n)) : null,
    row(t('ctry.langs'), list(c.langs)), row(t('ctry.currency'), cur || null),
    z ? row(t('ctry.tz'), z.label + (z.n > 1 ? ' · ' + t('ctry.tzMore', { n: z.n - 1 }) : '')) : null,
    lt ? row(t('ctry.localTime'), lt, 'vt-row-time') : null,
    row(t('ctry.call'), (c.call || []).join(', ') || null), row(t('ctry.tld'), c.tld || null),
    c.pop ? row(t('ctry.pop'), nf(c.pop) + (c.popYear ? ' (' + c.popYear + ')' : '')) : null,
    c.density ? row(t('ctry.density'), t('ctry.densityV', { n: nf(c.density, { maximumFractionDigits: 1 }) })) : null,
    g && g.v ? row(t('ctry.gdp'), t(g.est ? 'ctry.gdpEst' : 'ctry.gdpAt', { v: nf(g.v, { maximumFractionDigits: 0 }) + ' USD', year: g.y })) : null,
    c.greeting && c.greeting.t ? row(t('ctry.greeting'), h('span', { lang: c.greeting.l }, c.greeting.t)) : null);
}
