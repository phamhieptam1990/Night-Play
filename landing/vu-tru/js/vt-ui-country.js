// Sheet thông tin quốc gia (3 nấc như thẻ thiên thể): cờ, tên, tóm tắt Wikipedia, 4 widget, danh sách chi tiết, bản đồ nước, nút Đặt chân.
import { foldButton, scrolledAt, syncFold } from './vt-ui-fold.js';
import { h, icon } from './vt-ui-dom.js';
import { S, t, tr, onLang } from './vt-ui-state.js';
import { loadCountries, panoFor } from './vt-countries-data.js';
import { stagger, countUp } from './vt-ui-fx.js';
import { initDetents } from './vt-ui-detent.js';
import { rows, popCompact, areaFmt } from './vt-ui-country-rows.js';
import { buildMap } from './vt-ui-country-map.js';
import { placeGroup } from './vt-ui-mly-place.js';
import { panoGroup, creditText } from './vt-ui-panolist.js';
import { spotsOf, dupOfSpots } from './vt-pano-spots.js';
import { initWalkUi } from './vt-ui-walk.js';
import { voiceBtn } from './vt-ui-voice.js';

let el, dt, data, curId = null, moreBtn = null, timer = 0;
const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
const FLAG = (c) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(c.flag.file) + '?width=160';

function flag(c) { // emoji luôn có; ảnh cờ SVG thay thế khi tải được (máy không có emoji cờ)
  const w = h('span', { class: 'vt-flag', role: 'img', 'aria-label': t('ctry.flag', { name: tr(c.name) }) }, h('span', { class: 'vt-flag-e', 'aria-hidden': 'true' }, c.flag && c.flag.emoji || ''));
  if (c.flag && c.flag.file) { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.onload = () => { w.classList.add('vt-flag-img'); w.append(im); }; im.src = FLAG(c); }
  return w;
}
function tile(label, value, unit, raw) {
  const v = h('b', { class: 'vt-tv' }, value); if (raw != null) { v.dataset.to = String(raw); v._fmt = (n) => popCompact(n); }
  return h('div', { class: 'vt-tile' }, h('span', { class: 'vt-tl' }, label), h('div', { class: 'vt-tvl' }, v, unit ? h('span', { class: 'vt-tu' }, unit) : null));
}
function summaryOf(c) { // chỉ ngôn ngữ đang chọn: thiếu thì ẩn, không trộn ngôn ngữ khác
  const a = data.text[S.lang][c.id]; return { text: a && a.summary, wiki: a && a.summary ? a.wiki : null, facts: (a && a.facts) || [], lang: S.lang };
}
function render() {
  const c = data.byId[curId]; if (!c) return; const s = summaryOf(c), p = panoFor(data, c.id), landing = data.landing.has(c.id) || c.landing;
  moreBtn = h('button', { class: 'vt-b vt-b-tint vt-more-btn', type: 'button', 'aria-controls': 'vt-cmore', 'aria-expanded': 'false', onclick: () => dt.set(dt.idx === 2 ? 1 : 2) }, h('span', null, t('ctry.more')), icon('chevron'));
  const land = p ? h('button', { class: 'vt-b vt-b-fill vt-land-btn', type: 'button', onclick: () => send('vt:go', { scene: 'pano', id: c.id, pano: p }) }, t(p.type === 'nature' ? 'ctry.landNature' : 'ctry.land'))
    : landing ? h('button', { class: 'vt-b vt-b-tint vt-land-btn', type: 'button', disabled: true, 'aria-disabled': 'true' }, t('ctry.soon')) : null;
  const act = h('div', { class: 'vt-card-act' }, land, moreBtn, voiceBtn('c-' + c.id)); stagger([act], 2);
  const onPlaces = (all) => { // nước chưa có ảnh Commons nhưng có điểm Mapillary: nút Đặt chân mở điểm đầu tiên
    if (p || !all.length || curId !== c.id) return; const b = h('button', { class: 'vt-b vt-b-fill vt-land-btn', type: 'button', onclick: () => send('vt:mly-go', { lon: all[0].p[0], lat: all[0].p[1], from: c.id }) }, t('ctry.land'));
    const old = act.querySelector('.vt-land-btn'); if (old) old.replaceWith(b); else act.prepend(b); };
  const cont = t('ctry.cont.' + c.continent), nat = c.official && c.official.n && ![c.name.vi, c.name.en].includes(c.official.n) ? c.official.n : null;
  const head = h('header', { class: 'vt-sh-head vt-chead' }, flag(c), h('div', { class: 'vt-chead-t' },
    h('h2', { class: 'vt-name vt-name-fx' }, tr(c.name)), h('p', { class: 'vt-kind' }, nat ? h('span', { lang: c.official.l }, nat) : null, nat ? ' · ' : null, cont, c.territory ? ' · ' + t('ctry.territory') : '')));
  const sum = s.text ? h('p', { class: 'vt-sum', lang: s.lang }, s.text) : null; if (sum) stagger([sum], 3);
  const src = s.wiki ? h('p', { class: 'vt-srcw' }, h('a', { href: s.wiki, target: '_blank', rel: 'noopener noreferrer' }, t('ctry.src'))) : null;
  const tiles = h('div', { class: 'vt-tiles vt-tiles-c' }, c.capital ? tile(t('ctry.capital'), c.capital[S.lang] || c.capital.en) : null,
    c.pop ? tile(t('ctry.pop'), popCompact(c.pop), c.popYear ? t('ctry.popYear', { year: c.popYear }) : '', c.pop) : null,
    c.area ? tile(t('ctry.area'), areaFmt(c.area), t('ctry.unit.km2')) : null, tile(t('ctry.continent'), cont));
  stagger([tiles], 4);
  const mapBox = h('div', { class: 'vt-map-box', 'aria-busy': 'true' }); const id = c.id;
  buildMap(c, S.lang).then((svg) => { if (curId !== id) return; mapBox.removeAttribute('aria-busy'); if (svg) mapBox.append(svg); else mapBox.closest('.vt-sec') && mapBox.closest('.vt-sec').remove(); }).catch(() => mapBox.closest('.vt-sec') && mapBox.closest('.vt-sec').remove());
  const sec = (title, ...k) => h('section', { class: 'vt-sec' }, h('h3', { class: 'vt-h3' }, title), ...k);
  const facts = s.facts.length ? sec(t('ctry.facts'), h('ul', { class: 'vt-list' }, s.facts.map((f) => h('li', { class: 'vt-fact' }, f)))) : null;
  const more = h('div', { class: 'vt-more', id: 'vt-cmore' }, sec(t('ctry.map'), h('div', { class: 'vt-cells-b' }, mapBox), h('p', { class: 'vt-grp-f' }, t('ctry.mapNote'))),
    sec(t('ctry.stats'), rows(c)), facts, h('p', { class: 'vt-src' }, t('ctry.srcData')));
  const body = h('div', { class: 'vt-card-body' }, head, act, sum, src, tiles, placeGroup(c, onPlaces, dupOfSpots(spotsOf(data, c.id))), panoGroup(data, c), more);
  const grip = h('button', { class: 'vt-grip', type: 'button', 'aria-label': t('a11y.sheetDrag'), onclick: () => { if (!el._swallow) dt.cycle(); } }, h('span'));
  const nav = h('div', { class: 'vt-card-nav', 'aria-hidden': 'true' }, tr(c.name));
  body.addEventListener('scroll', () => { el.dataset.scrolled = body.scrollTop > scrolledAt() ? '1' : '0'; }, { passive: true });
  el.replaceChildren(grip, nav, foldButton(), body); el.dataset.scrolled = '0'; el.setAttribute('aria-label', t('ctry.sheet', { name: tr(c.name) }));
  syncFold(); syncMore(dt.idx); body.querySelectorAll('.vt-tv[data-to]').forEach((n) => countUp(n, +n.dataset.to, n._fmt));
  clearInterval(timer); const tick = body.querySelector('.vt-ltime'); if (tick) timer = setInterval(() => { if (document.hidden) return; tick._tick(); }, 15000);
  requestAnimationFrame(() => dt.refresh());
}
function syncMore(i) { if (moreBtn) { const open = i === 2; moreBtn.setAttribute('aria-expanded', String(open)); moreBtn.firstChild.textContent = open ? t('ctry.less') : t('ctry.more'); } }
function show(id) {
  const fresh = id !== curId; curId = id; el.hidden = false; document.documentElement.dataset.vtCard = '1'; document.documentElement.dataset.vtCountry = '1'; render();
  if (fresh) { el.classList.remove('vt-in'); void el.offsetWidth; if (!el.inert) el.classList.add('vt-in'); dt.set(1, true); }
}
function hide() { curId = null; clearInterval(timer); if (!el) return; el.hidden = true; el.classList.remove('vt-in'); if (document.documentElement.dataset.vtCountry) { delete document.documentElement.dataset.vtCountry; delete document.documentElement.dataset.vtCard; } syncFold(); }

export async function initCountry(root) {
  data = await loadCountries();
  initWalkUi(root);
  el = h('aside', { class: 'vt-card vt-ccard', id: 'vt-country', 'data-float-panel': true, 'data-detent': '1', hidden: true }); root.append(el);
  dt = initDetents(el, syncMore);
  window.addEventListener('vt:ccard-peek', () => { if (curId) dt.set(0); });
  const hint = h('div', { class: 'vt-ehint', role: 'status', hidden: true }, h('span')); root.append(hint);
  const credit = h('div', { class: 'vt-pcredit', hidden: true }); root.append(credit); let hintT = 0;
  const showHint = (on) => { clearTimeout(hintT); hint.hidden = !on; if (on) { hint.firstChild.textContent = t('ctry.hint'); hint.classList.remove('vt-in'); void hint.offsetWidth; hint.classList.add('vt-in'); hintT = setTimeout(() => { hint.hidden = true; }, 7000); } };
  window.addEventListener('vt:scene', (e) => { const d = e.detail || {}; if (d.scene === 'country' && data.byId[d.id]) { show(d.id); showHint(false); } else { hide(); showHint(d.scene === 'earth'); } });
  window.addEventListener('vt:pano-credit', (e) => { const d = e.detail; credit.hidden = !d; if (!d) return; credit.replaceChildren(d.url ? h('a', { href: d.url, target: '_blank', rel: 'noopener noreferrer' }, creditText(d)) : creditText(d)); });
  onLang(() => { if (curId) render(); if (!hint.hidden) hint.firstChild.textContent = t('ctry.hint'); });
  window.addEventListener('vt:settings', () => requestAnimationFrame(() => { if (curId) dt.refresh(); }));
}
