import { first } from './tt-sentence.js';
// Giao diện phim: nút vào (góc trên trái), gợi ý lần đầu, nút Bỏ qua, thẻ chú thích (ngày + mức chắc chắn + câu), thanh điều khiển (trước/tạm dừng/sau/tiếng), bảng bản đồ hải trình.
import { h } from './tt-dom.js';
import { vt, pickLang } from './tt-voyage-i18n.js';
import { prefs } from '../../kham-pha/engine/js/kp-subs.js';
import { buildMap } from './tt-voyage-map.js';
import { TTHud } from './tt-hud.js';

const IC = {
  ship: '<path d="M2.5 15.500h19l-2.600 4.200H5.400z"/><path d="M6 15.500V11h12v4.500M9 11V7.500h6V11"/><path d="m16 3 4 2-4 2z" fill="currentColor"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', prev: '<path d="m15 5.500-7 6.500 7 6.500M6 5.500v13"/>', next: '<path d="m9 5.500 7 6.500-7 6.500M18 5.500v13"/>',
  pause: '<path d="M8 5.500v13M16 5.500v13"/>', play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',
  snd: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>'
};
const ico = (n) => {
  const s = h('span', { class: 'tt-ic', 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`; return s;
};
const btn = (cls, ic, fn) => h('button', { class: cls, type: 'button', onclick: fn }, ico(ic));

export function createVoyageUi(root, cb) {
  const entry = btn('tt-vy-btn tt-glass', 'ship', () => cb.start()), hint = h('div', { class: 'tt-vy-hint tt-glass', role: 'status', hidden: true });
  const x = btn('tt-vy-x tt-glass', 'x', () => cb.end()), segs = h('div', { class: 'tt-vy-segs', 'aria-hidden': 'true' });
  const count = h('span', { class: 'tt-vy-count pd-chu' });
  const date = h('b', { class: 'tt-vy-date pd-chu' }), chips = h('span', { class: 'tt-vy-chips' }), cap = h('p', { class: 'tt-vy-cap pd-chu' });
  const card = h('div', { class: 'tt-vy-card', role: 'status', 'aria-live': 'polite' }, segs, h('div', { class: 'tt-vy-meta' }, date, chips, count), cap);
  const prev = btn('tt-vy-b', 'prev', () => cb.step(-1)), pp = btn('tt-vy-b tt-vy-pp', 'pause', () => cb.toggle()), next = btn('tt-vy-b', 'next', () => cb.step(1)),
    snd = btn('tt-vy-b', 'snd', () => cb.sound());
  const bar = h('div', { class: 'tt-vy-bar' }, prev, pp, next, snd);
  const mapT = h('b', { class: 'tt-vy-mapt' }), legend = h('ol', { class: 'tt-vy-leg' }), mapBox = h('div', { class: 'tt-vy-map tt-glass', hidden: true });
  const fade = h('div', { class: 'tt-vy-fade', 'aria-hidden': 'true' }), film = h('div', { class: 'tt-vy', hidden: true }, fade, x, mapBox, card, bar);
  entry.setAttribute('aria-haspopup', 'true'); root.append(entry, hint, film);
  TTHud.slot('TL', entry, 3); TTHud.slot('TL', x, 5); TTHud.slot('BB2', card, 4); TTHud.slot('BB', bar, 4);
  let map = null, sc = null, n = 0, i = 0, lastSegs = -1;
  const label = (e, k) => { e.setAttribute('aria-label', vt(k)); e.title = vt(k); };
  const texts = () => {
    label(entry, 'btn'); label(x, 'skip'); label(prev, 'prev'); label(next, 'next'); mapT.textContent = vt('mapT');
    const li = (m, k) => h('li', null, h('b', { 'aria-hidden': 'true' }, m), ' ' + vt(k));
    legend.replaceChildren(li('1', 'p1'), li('2', 'p2'), li('3', 'p3'), li('×', 'hit'), li('●', 'ny'));
    if (map) map.svg.setAttribute('aria-label', vt('mapT'));
  };
  // chú thích phim = phụ đề của lời kể hải trình: bật "hai ngôn ngữ" thì thêm câu tương ứng của bản kia
  const capHai = (c) => {
    const vi = document.documentElement.lang !== 'en', other = c?.[vi ? 'en' : 'vi'];
    if (prefs.sub2 && other) cap.append(h('i', { class: 'tt-vy-cap2', lang: vi ? 'en' : 'vi' }, first(other)));
  };
  const ui = {
    texts,
    open() { film.hidden = false; film.dataset.paused = '0'; root.classList.add('tt-film'); hint.hidden = true; },
    close() { film.hidden = true; root.classList.remove('tt-film'); mapBox.hidden = true; },
    setReduce(r) { pp.hidden = r; film.classList.toggle('tt-vy-still', r); },
    setPaused(p) { film.dataset.paused = p ? '1' : '0'; pp.replaceChildren(ico(p ? 'play' : 'pause')); label(pp, p ? 'play' : 'pause'); },
    setSound(m) { snd.replaceChildren(ico(m ? 'mute' : 'snd')); label(snd, m ? 'sound' : 'mute'); },
    scene(s, idx, total) {
      sc = s; i = idx; n = total; date.textContent = pickLang(s.date); cap.textContent = first(pickLang(s.cap)); capHai(s.cap);
      const cs = [s.cert === 'estimate' ? 'est' : s.cert === 'disputed' ? 'disp' : null, s.illus ? 'illus' : null].filter(Boolean);
      chips.replaceChildren(...cs.map((k) => h('span', { class: 'tt-vy-chip' }, vt(k))));
      count.textContent = (idx + 1) + '/' + total; count.setAttribute('aria-label', vt('scene') + ' ' + (idx + 1) + ' ' + vt('of') + ' ' + total);
      if (lastSegs !== total) { segs.replaceChildren(...Array.from({ length: total }, () => h('i', null, h('u')))); lastSegs = total; }
      [...segs.children].forEach((e, k) => { e.classList.toggle('tt-done', k < idx); e.firstChild.style.transform = k < idx ? 'scaleX(1)' : 'scaleX(0)'; });
      if (s.map) { if (!map) { map = buildMap(vt('mapT')); mapBox.append(mapT, map.svg, legend); texts(); } mapBox.hidden = false; } else mapBox.hidden = true;
      fade.classList.remove('tt-cut'); void fade.offsetWidth; fade.classList.add('tt-cut');
    },
    progress(u) {
      segs.children[i] && (segs.children[i].firstChild.style.transform = `scaleX(${u.toFixed(3)})`);
      if (map) map.full.style.strokeDashoffset = String(1 - Math.min(1, u * 1.4));
    },
    inset: () => Math.max(0, innerHeight - card.getBoundingClientRect().top + 6),   // phần đáy bị thẻ chú thích + thanh điều khiển che, để dịch khung 3D lên trên
    hint(show) { hint.textContent = vt('hint'); hint.hidden = !show; },
    end() { cap.textContent = vt('end'); film.dataset.paused = '1'; }
  };
  texts(); return ui;
}
