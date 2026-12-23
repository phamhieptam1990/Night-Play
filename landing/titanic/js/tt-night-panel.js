// Sheet "Đêm định mệnh": đồng hồ + thanh mốc, thẻ thông tin (độ chắc chắn, nguồn, "Xem từ vị trí khác"), danh sách mốc, vào khoang ngập, "Tại sao tàu chìm?", "Tưởng nhớ", Chế độ nhẹ nhàng.
// DOM dựng một lần rồi cập nhật tại chỗ theo đồng hồ (không dựng lại cả sheet mỗi khung).
import { h, icon } from './tt-dom.js';
import { S, setSetting } from './tt-state.js';
import { cells, group, switchRow } from './tt-cells.js';
import { pick } from './tt-places.js';
import { wideMode } from './tt-panel.js';
import { loadZones } from './tt-zones.js';
import { nt, certLabel } from './tt-night-i18n.js';
import { nicon } from './tt-night-hud.js';
import { carpBlock } from './tt-carpathia-i18n.js';
import { buildWhy } from './tt-night-why.js';
import { ZONE } from './tt-night-shots.js';
import { roleNightBlock } from './tt-role-ui.js';
import { boatMapBlock } from './tt-night-boatmap.js';
import { skyNote } from './tt-sky-i18n.js';
import * as C from './tt-night-clock.js';
import * as A from './tt-night-app.js';

const BOATMAP = new Set(['t-15-0045', 't-15-0130', 't-15-0205', 't-15-0217', 't-15-0220', 't-15-0400']), EXTRA = { 't-15-0035': 'n_carp', 't-15-0217': 'n_lights', 't-15-0220': 'n_sea' }, ACK = 'tt-night-ack';
let view = 'main', cur = null, src = null, flood = null, acked = false, altName = '';
try { acked = localStorage.getItem(ACK) === '1'; } catch { /* riêng tư */ }
const loadSrc = () => (src ||= fetch('data/sources.json').then((r) => r.json()).then((d) => Object.fromEntries(d.sources.map((s) => [s.code, s]))).catch(() => ({})));
const reduce = () => document.documentElement.dataset.ttMotion === 'reduce';
const dateTxt = (T) => nt(C.dayOf(T) === 15 ? 'day15' : 'day14') + ' · ' + nt('ship');
export const nightTitle = () => nt('title');

function card() {
  const e = C.current(), box = h('div', { class: 'tt-ncard' }); if (!e) return box;
  const zone = ZONE[e.scene], extra = EXTRA[e.id] ? nt(EXTRA[e.id]) : e.id === 't-15-0218' && flood ? pick(flood.breakup.note, S.lang) : '';
  const lang = S.lang, names = (e.sources || []).map((c) => (src?.[c] ? pick(src[c].name, lang) : c)).join(' · ');
  box.append(...[h('div', { class: 'tt-nrow' }, h('span', { class: 'tt-ntime' }, C.hhmm(e.t)), h('span', { class: 'tt-nbadge', 'data-c': e.certainty }, certLabel(e.certainty))),
    h('h3', { class: 'tt-ntitle' }, pick(e.title, lang)), h('p', { class: 'tt-ndesc' }, pick(e.desc, lang)), (extra || names) ? h('details', { class: 'tt-nmore', open: !wideMode() }, h('summary', null, nt('more')), extra ? h('p', { class: 'tt-nnote' }, extra) : null, names ? h('p', { class: 'tt-nsrc' }, nt('src') + ': ' + names) : null) : null,
    h('div', { class: 'tt-nbtns' }, h('button', { class: 'tt-go', type: 'button', onclick: () => { altName = A.altView(); if (altName) cur?.alt.replaceChildren(nt(altName)); } }, nt('other')),
      zone ? h('button', { class: 'tt-go tt-go2', type: 'button', onclick: () => A.enterZone(zone) }, nt('inside')) : null), h('p', { class: 'tt-nalt', 'aria-live': 'polite' }, altName ? nt(altName) : '')].filter((x) => x != null && x !== false));
  const cb = carpBlock(e.id, lang); if (cb) box.querySelector('.tt-nbtns')?.before(cb);
  if (e.id === 't-14-2340' || e.id === 't-15-0220') { const sp = h('p', { class: 'tt-nnote tt-nsky' }); box.querySelector('.tt-nbtns')?.before(sp); skyNote(e.t, lang).then((x) => { if (x) sp.textContent = x; }).catch(() => 0); }   // bầu trời thật theo giờ
  if (BOATMAP.has(e.id)) box.querySelector('.tt-nbtns')?.before(boatMapBlock());   // 00:45 trở đi: bản đồ + giờ hạ 20 xuồng
  if (e.id === 't-14-2340') box.append(roleNightBlock());   // 23:40: "Qua mắt một hành khách" theo lộ trình vai (tt-role-ui.js)
  cur.alt = box.querySelector('.tt-nalt'); return box;
}
function speeds() {
  return h('div', { class: 'tt-seg tt-nspd', role: 'group', 'aria-label': nt('speed') }, C.SPEEDS.map((v) => h('button', { class: 'tt-segb', type: 'button', 'data-v': v, 'aria-pressed': String(C.clock.speed === v), title: v === 1 ? nt('realtime') : null, onclick: () => C.setSpeed(v) }, v + '×')));
}
function clockBlock() {
  const time = h('b', { class: 'tt-nbig' }), date = h('small'), n = C.clock.events.length, now = h('p', { class: 'tt-ncur' });
  const bar = h('input', { class: 'tt-nbar', type: 'range', min: 0, max: Math.max(1, (n - 1) * 100), step: 1, value: 0, 'aria-label': nt('scrub'),
    oninput: (e) => { C.seek(C.barTime(+e.target.value / 100)); }, onpointerdown: () => { cur.drag = true; }, onpointerup: () => { cur.drag = false; }, onchange: () => { cur.drag = false; } });
  const play = h('button', { class: 'tt-nb tt-nplay', type: 'button', onclick: () => { acked = true; C.toggle(); } });
  const exit = h('button', { class: 'tt-nb', type: 'button', onclick: () => A.stopNight(), 'aria-label': nt('close'), title: nt('close') }, nicon('close'));
  const mv = (d) => h('button', { class: 'tt-nb', type: 'button', onclick: () => C.jump(C.clock.idx + d), 'aria-label': nt(d < 0 ? 'prev' : 'next') }, nicon(d < 0 ? 'prev' : 'next'));
  cur.time = time; cur.date = date; cur.now = now; cur.bar = bar; cur.play = play; cur.spd = speeds();
  return h('div', { class: 'tt-nclock' }, h('div', { class: 'tt-ntop' }, h('div', { class: 'tt-nt' }, time, date), h('div', { class: 'tt-nctl' }, mv(-1), play, mv(1), exit)), now, cur.spd, bar);
}
function markers() {
  const items = C.clock.events.map((e, i) => h('button', { class: 'tt-cell tt-nmk', type: 'button', 'aria-current': String(i === C.clock.idx), onclick: () => C.jump(i) },
    h('span', { class: 'tt-cell-l' }, C.hhmm(e.t) + ' · ' + pick(e.title, S.lang), h('small', null, certLabel(e.certainty) + (e.soft ? ' · ' + nt('mem') : '')))));
  cur.items = items; return group(nt('markers'), cells(items));
}
function zonesGroup() {
  const box = h('div'); Promise.all([C.loadFlood(), loadZones()]).then(([F, zs]) => {
    if (!F || !box.isConnected && !cur) return;
    box.replaceChildren(group(nt('flood'), cells(F.zones.map((z) => { const zz = zs.find((q) => q.id === z.id); return zz ? h('button', { class: 'tt-cell', type: 'button', onclick: () => A.enterZone(z.id) },
      h('span', { class: 'tt-cell-l' }, pick(zz.name, S.lang), h('small', null, pick(z.note, S.lang))), icon('chev')) : null; })), nt('floodNote')));
  }); return box;
}
const cellBtn = (t1, t2, fn) => h('button', { class: 'tt-cell', type: 'button', onclick: fn }, h('span', { class: 'tt-cell-l' }, t1, t2 ? h('small', null, t2) : null), icon('chev'));
function main() {
  const out = [];
  if (!acked) out.push(h('div', { class: 'tt-nnotice', role: 'note' }, h('p', null, nt('notice')), h('button', { class: 'tt-go', type: 'button', onclick: () => { acked = true; try { localStorage.setItem(ACK, '1'); } catch { /* riêng tư */ } render(); } }, nt('ack'))));
  const pin = h('div', { class: 'tt-npin' }, clockBlock(), card()), list = h('div', { class: 'tt-nlist' }, markers(), zonesGroup());
  cur.list = list; out.push(pin, list);
  list.append(group(null, cells(cellBtn(nt('why'), nt('whyS'), () => go('why')), cellBtn(nt('mem'), nt('memS'), () => go('mem')))),
    group(null, cells(switchRow(nt('gentle'), !!S.gentle, () => { setSetting({ gentle: !S.gentle }); C.emitSoft(); render(); }, nt('gentleNote')), h('button', { class: 'tt-cell tt-nend', type: 'button', onclick: () => { A.stopNight(); } }, h('span', { class: 'tt-cell-l' }, nt('end')))), nt('model')));
  return out;
}
function memView() {
  return [h('button', { class: 'tt-cell', type: 'button', onclick: () => go('main') }, h('span', { class: 'tt-cell-l' }, '‹ ' + nt('back'))),
    h('h3', { class: 'tt-ntitle' }, nt('mem')), h('p', { class: 'tt-lead' }, nt('mem1')), h('p', { class: 'tt-lead' }, nt('mem2')), h('p', { class: 'tt-lead' }, nt('mem3'))];
}
function go(v) { view = v; render(); }
export const setNightView = (v) => { view = v; };                                              // hub chọn mở thẳng 'why' / 'mem' / 'main'
function render() {
  if (!cur) return; const root = cur.root; loadSrc().then(() => { if (view === 'main') { const c = root.querySelector('.tt-ncard'); if (c && cur?.root === root) { const n = card(); c.replaceWith(n); } } });
  cur.alt = null; root.classList.toggle('tt-nmain', view === 'main');
  root.replaceChildren(...(view === 'why' ? [buildWhy({ onBack: () => go('main'), reduce })] : view === 'mem' ? memView() : main())); upd('all');
}
let last = 0;
function syncPlay() {                                                                   // nút giữa luôn theo trạng thái phát thật: ⏸ khi đang chạy, ▶ khi dừng
  if (!cur?.play) return; const on = !!C.clock.playing; if (cur.play.dataset.on === String(on) && cur.play.firstChild) return;
  cur.play.dataset.on = String(on); cur.play.replaceChildren(nicon(on ? 'pause' : 'play')); cur.play.setAttribute('aria-label', on ? nt('pause') : nt('play')); cur.play.setAttribute('aria-pressed', String(on));
}
function upd(kind) {
  if (!cur || (kind !== 'all' && !cur.root.isConnected)) return; const now = performance.now(); if (kind === 'tick' && now - last < 90) return; last = now;
  if (view !== 'main') return; const T = C.clock.T;
  cur.time.textContent = C.hhmm(T, C.clock.speed === 1); cur.date.textContent = dateTxt(T); if (!cur.drag) cur.bar.value = String(Math.round(C.barPos(T) * 100));
  syncPlay();
  cur.spd.querySelectorAll('.tt-segb').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === C.clock.speed)));
  if (kind === 'marker' || kind === 'all') {
    cur.items?.forEach((b, i) => b.setAttribute('aria-current', String(i === C.clock.idx))); altName = '';
    const ev = C.current(); if (ev && cur.now) cur.now.textContent = C.hhmm(ev.t) + ' · ' + pick(ev.title, S.lang);
    const l = cur.list, it = cur.items?.[C.clock.idx];                                    // desktop: danh sách mốc cuộn trong bảng, mốc hiện tại vào giữa
    if (l && it && l.scrollHeight > l.clientHeight + 4 && getComputedStyle(l).overflowY === 'auto') l.scrollTop = it.offsetTop - l.offsetTop - (l.clientHeight - it.offsetHeight) / 2;
    const c = cur.root.querySelector('.tt-ncard'); if (c) c.replaceWith(card());
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) upd('all'); });
C.onTick(() => upd('tick')); C.onState(() => upd('state')); C.onMarker(() => upd('marker'));
export function nightBody() {
  A.startNight(); C.loadFlood().then((F) => { flood = F; }); loadSrc();
  cur = { root: h('div', { class: 'tt-night' }), drag: false }; const root = cur.root;
  if (C.clock.events.length) render(); else C.loadEvents().then(() => { if (cur?.root === root) render(); });
  return root;
}
