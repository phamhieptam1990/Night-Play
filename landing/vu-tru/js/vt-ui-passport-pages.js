// Các trang của sổ hộ chiếu: bìa, Hệ Mặt Trời, từng châu lục, điểm đến, huy hiệu.
import { h } from './vt-ui-dom.js';
import { S, t, tr } from './vt-ui-state.js';
import { closeSheet } from './vt-ui-sheet.js';
import { passport } from './vt-passport.js';
import { BODY_IDS, CONTINENTS } from './vt-passport-badges.js';
import { stampSvg } from './vt-passport-stamps.js';
import { kindGlyph } from './vt-passport-glyphs.js';
import { mascotImg } from './vt-mascot.js';

const send = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
const fmtDate = (ts) => new Date(ts).toLocaleDateString(S.lang === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' });
const svgNode = (s) => { const d = document.createElement('div'); d.innerHTML = s; return d.firstChild; };
const GROUPS = [['star', ['mat-troi']], ['rocky', ['sao-thuy', 'sao-kim', 'trai-dat', 'sao-hoa']], ['moon', ['mat-trang', 'europa', 'io', 'titan', 'ganymede', 'callisto', 'enceladus', 'triton', 'charon', 'phobos', 'deimos']], ['giant', ['sao-moc', 'sao-tho', 'sao-thien-vuong', 'sao-hai-vuong']], ['small', ['ceres', 'vesta', 'bennu', 'sao-diem-vuong', 'eris', 'haumea', 'makemake', 'sao-choi-67p']]];

function cell({ svg, name, rec, go, sub }) {
  const on = !!rec;
  return h('figure', { class: 'vt-pp-cell' + (on ? ' is-on' : '') }, h('div', { class: 'vt-pp-imp' }, svgNode(svg)),
    h('figcaption', null, h('b', null, name), h('span', { class: 'vt-pp-d' }, on ? fmtDate(rec.t) + (rec.n > 1 ? ' · ' + t('pp.times', { n: rec.n }) : '') : (sub || t('pp.unvisited')))),
    !on && go ? h('button', { class: 'vt-pp-go', type: 'button', onclick: () => { closeSheet(); go(); } }, t('pp.go')) : null);
}
const head = (title, a, b) => h('header', { class: 'vt-pp-head' }, h('h3', null, title), a != null ? h('span', { class: 'vt-pp-cnt' }, a + '/' + b) : null);
const paper = (label, ...kids) => h('section', { class: 'vt-pp-page vt-pp-paper', 'data-float-panel': '1', 'aria-label': label, tabindex: '0' }, ...kids);

export function coverPage(ctx) {
  const pr = passport.progress(ctx.landingN), stat = (v, l) => h('div', { class: 'vt-pp-stat' }, h('b', null, v[0] + '/' + v[1]), h('span', null, l));
  const input = h('input', { class: 'vt-pp-name', type: 'text', maxlength: '28', value: passport.name, placeholder: t('pp.namePh'), autocomplete: 'off', 'aria-label': t('pp.nameLabel'), enterkeyhint: 'done' });
  input.addEventListener('input', () => passport.setName(input.value)); input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
  const emblem = svgNode('<svg viewBox="0 0 120 120" class="vt-pp-emblem" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4"/>'
    + '<g transform="translate(60 60)" fill="currentColor"><circle r="15"/><ellipse rx="40" ry="12" transform="rotate(-22)" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="31" cy="-19" r="4"/></g></svg>');
  return h('section', { class: 'vt-pp-page vt-pp-cover', 'data-float-panel': '1', 'aria-label': t('pp.cover'), tabindex: '0' }, emblem, mascotImg('main', 'vt-mc-cover'), h('h2', null, t('pp.cover')), h('p', { class: 'vt-pp-sub' }, t('pp.coverSub')),
    h('label', { class: 'vt-pp-nl' }, h('span', null, t('pp.nameLabel')), input),
    h('div', { class: 'vt-pp-stats' }, stat(pr.bodies, t('pp.bodies')), stat(pr.countries, t('pp.countries')), stat(pr.continents, t('pp.conts'))),
    h('p', { class: 'vt-pp-swipe' }, t('pp.total', { n: passport.total() }) + ' · ' + t('pp.swipe')));
}

export function systemPage(ctx) {
  const done = BODY_IDS.filter((i) => passport.has('body', i)).length, secs = [];
  for (const [g, ids] of GROUPS) {
    secs.push(h('h4', { class: 'vt-pp-grp' }, t('group.' + g)), h('div', { class: 'vt-pp-grid' }, ids.map((id) => { const b = ctx.bodies[id]; if (!b) return null;
      return cell({ svg: stampSvg({ kind: 'body', id, name: tr(b.name), date: passport.has('body', id) ? fmtDate(passport.get('body', id).t) : '', faded: !passport.has('body', id) }), name: tr(b.name), rec: passport.get('body', id), go: () => send('vt:go', { scene: 'pano', id }) }); })));
  }
  return paper(t('pp.pageSys'), head(t('pp.pageSys'), done, BODY_IDS.length), ...secs);
}

export function continentPage(ctx, cont) {
  const ids = ctx.countries.list.filter((c) => c.continent === cont && (ctx.countries.landing.has(c.id) || passport.has('country', c.id))).map((c) => c.id);
  ids.sort((a, b) => ctx.order(a) - ctx.order(b));
  const done = ids.filter((i) => passport.has('country', i)).length;
  return paper(t('ctry.cont.' + cont), head(t('ctry.cont.' + cont), done, ids.length), h('div', { class: 'vt-pp-grid' }, ids.map((id) => { const c = ctx.countries.byId[id], rec = passport.get('country', id);
    return cell({ svg: stampSvg({ kind: 'country', id, name: tr(c.name), cont, flag: c.flag && c.flag.emoji, date: rec ? fmtDate(rec.t) : '', faded: !rec }), name: tr(c.name), rec, go: () => send('vt:go', { scene: 'country', id }) }); })));
}

export function placesPage(ctx) {
  const cells = [], hl = passport.get('place', 'halong');
  cells.push(cell({ svg: stampSvg({ kind: 'place', id: 'halong', name: t('pp.halong'), date: hl ? fmtDate(hl.t) : '', faded: !hl }), name: t('pp.halong'), rec: hl, go: () => send('vt:go', { scene: 'walk', id: 'halong', from: 'country' }) }));
  const mly = passport.list('mly').slice(-12).reverse(), ev = passport.list('event');
  const kids = [head(t('pp.pagePlaces')), h('div', { class: 'vt-pp-grid' }, cells)];
  if (mly.length) kids.push(h('h4', { class: 'vt-pp-grp' }, t('pp.streets') + ' · ' + passport.count('mly')), h('div', { class: 'vt-pp-grid' }, mly.map((r) => {
    const c = r.m && r.m.iso && ctx.countries.byId[r.m.iso], ll = r.m && r.m.ll, nm = c ? tr(c.name) : ll ? Math.abs(ll[1]).toFixed(1) + (ll[1] < 0 ? 'S ' : 'N ') + Math.abs(ll[0]).toFixed(1) + (ll[0] < 0 ? 'W' : 'E') : t('pp.mlyLabel');
    return cell({ svg: stampSvg({ kind: 'mly', id: r.i, name: nm, date: fmtDate(r.t) }), name: nm, rec: r }); })));
  if (ev.length) kids.push(h('h4', { class: 'vt-pp-grp' }, t('pp.events')), h('div', { class: 'vt-pp-grid' }, ev.map((r) => { const nm = tr(r.m && r.m.name) || r.i;
    return cell({ svg: stampSvg({ kind: 'event', id: r.i, name: nm, glyph: r.m && r.m.glyph, date: fmtDate(r.t) }), name: nm, rec: r }); })));
  else if (!mly.length) kids.push(h('p', { class: 'vt-pp-empty' }, t('pp.emptyPlaces')));
  return paper(t('pp.pagePlaces'), ...kids);
}

const R = 38, C = 2 * Math.PI * R;
function medal(b) {
  const f = b.max ? b.cur / b.max : 0, col = b.done ? 'var(--pp-ink-' + (b.hue % 6) + ')' : 'var(--pp-faint)';
  return svgNode(`<svg class="vt-pp-medal" viewBox="0 0 120 120" aria-hidden="true" style="color:${col}"><circle cx="60" cy="60" r="${R + 10}" fill="none" stroke="currentColor" stroke-width="${b.done ? 3 : 1.6}"${b.done ? '' : ' stroke-dasharray="4 3"'}/>`
    + `<circle cx="60" cy="60" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="5"/><circle cx="60" cy="60" r="${R}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C}" transform="rotate(-90 60 60)"/>`
    + `<g transform="translate(60 60) scale(1.02)" opacity="${b.done ? 1 : .55}">${kindGlyph(b.icon)}</g></svg>`);
}
export function badgesPage() {
  const list = passport.badges(), n = list.filter((b) => b.done).length;
  return paper(t('pp.pageBadges'), head(t('pp.pageBadges'), n, list.length), h('div', { class: 'vt-pp-grid vt-pp-bgrid' }, list.map((b) => h('figure', { class: 'vt-pp-cell vt-pp-badge' + (b.done ? ' is-on' : '') },
    h('div', { class: 'vt-pp-imp' }, medal(b)), h('figcaption', null, h('b', null, t('pp.badge.' + b.id)[0]), h('span', { class: 'vt-pp-d' }, t('pp.badge.' + b.id)[1]),
      h('span', { class: 'vt-pp-d vt-pp-prog' }, b.done ? t('pp.earned', { date: fmtDate(b.at || Date.now()) }) : b.cur + '/' + b.max))))));
}
export const CONTS = CONTINENTS;
