// Sổ hộ chiếu vũ trụ (sheet iOS lớn): bìa + trang lật (vuốt ngang) + thước trang. Mở từ Cài đặt hoặc từ thông báo dấu mới.
import { h, icon } from './vt-ui-dom.js';
import { t } from './vt-ui-state.js';
import { openSheet } from './vt-ui-sheet.js';
import { loadCountries } from './vt-countries-data.js';
import { passport } from './vt-passport.js';
import { coverPage, systemPage, continentPage, placesPage, badgesPage, CONTS } from './vt-ui-passport-pages.js';
import { initStampFx, playUnseen } from './vt-ui-passport-fx.js';

let data = null, idx = 0;
async function ensure() {
  if (data) return data;
  const [countries, pn] = await Promise.all([loadCountries(), fetch('data/panos.json').then((r) => r.json()).catch(() => ({}))]);
  const order = (id) => { const i = (pn.landing || []).indexOf(id); return i < 0 ? 99 : i; };
  data = { countries, order, landingN: countries.landing.size || 23 }; return data;
}
const bodiesOf = () => (window.vtUi && window.vtUi.data ? window.vtUi.data.byId : {});
const pageList = (ctx) => [['cover', () => coverPage(ctx), t('pp.title')], ['sys', () => systemPage(ctx), t('pp.pageSys')],
  ...CONTS.map((c) => [c, () => continentPage(ctx, c), t('ctry.cont.' + c)]), ['places', () => placesPage(ctx), t('pp.pagePlaces')], ['badges', () => badgesPage(ctx), t('pp.pageBadges')]];

function book(ctx, startKey) {
  const pages = pageList(ctx), nodes = pages.map(([, f]) => f()), reduce = document.documentElement.dataset.vtMotion === 'reduce';
  const track = h('div', { class: 'vt-pp-track', role: 'group', 'aria-roledescription': 'carousel', 'aria-label': t('pp.book') }, nodes);
  const dots = h('div', { class: 'vt-pp-dots', 'aria-hidden': 'true' }, pages.map(() => h('i')));
  const title = h('div', { class: 'vt-pp-ptitle', 'aria-live': 'polite' });
  const go = (i) => { i = Math.max(0, Math.min(pages.length - 1, i)); track.scrollTo({ left: nodes[i].offsetLeft - nodes[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); };
  const prev = h('button', { class: 'vt-pp-nav', type: 'button', 'aria-label': t('pp.prev'), onclick: () => go(idx - 1) }, icon('back'));
  const next = h('button', { class: 'vt-pp-nav vt-pp-next', type: 'button', 'aria-label': t('pp.next'), onclick: () => go(idx + 1) }, icon('back'));
  const sync = () => {
    const w = nodes[0].offsetWidth + 12; idx = Math.max(0, Math.min(pages.length - 1, Math.round(track.scrollLeft / Math.max(1, w))));
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === idx)); title.textContent = pages[idx][2] + ' · ' + t('pp.page', { a: idx + 1, b: pages.length });
    prev.disabled = idx === 0; next.disabled = idx === pages.length - 1;
  };
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  track.addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); } });
  const start = Math.max(0, pages.findIndex((p) => p[0] === startKey));
  requestAnimationFrame(() => { track.scrollLeft = nodes[start].offsetLeft - nodes[0].offsetLeft; sync(); });
  return h('div', { class: 'vt-pp-book' }, track, h('div', { class: 'vt-pp-pager' }, prev, h('div', { class: 'vt-pp-mid' }, title, dots), next));
}

export async function openPassport(opener, startKey) {
  const ctx = { ...(await ensure()), bodies: bodiesOf() }; let key = startKey || 'cover';
  const r = openSheet({ opener, cls: 'vt-sheet-pass', title: () => t('pp.title'), build: () => { const b = book(ctx, key); key = null; return b; } });
  setTimeout(playUnseen, 350); return r;
}
export const passportSummary = () => { const p = passport.progress(); return p.bodies[0] + '/' + p.bodies[1]; };
const ROUGH = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="vt-pp-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>'
  + '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="2" seed="3" result="t"/>'
  + '<feColorMatrix in="t" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 2.3" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>';
export function initPassportUi(root) { document.body.insertAdjacentHTML('beforeend', ROUGH); initStampFx(root, (key) => openPassport(null, key), ensure); }
