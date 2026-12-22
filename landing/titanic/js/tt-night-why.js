// "Tại sao tàu chìm?": mặt cắt dọc hoạt hình minh hoạ năm yếu tố (băng, tốc độ, đinh tán, vách kín nước, thiếu xuồng). Số liệu đọc từ data/facts.json; hình là MINH HOẠ.
import { h } from './tt-dom.js';
import { nt, certLabel } from './tt-night-i18n.js';
import { S } from './tt-state.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, a, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in a || {}) e.setAttribute(k, a[k]); e.append(...kids); return e; };
let facts = null;
const loadFacts = () => (facts ||= fetch('data/facts.json').then((r) => r.json()).then((d) => Object.fromEntries(d.facts.map((f) => [f.id, f]))).catch(() => ({})));
const X0 = 14, W = 312, NC = 16, CW = W / NC, TOP = 64, KEEL = 112;
const CERT = ['estimate', 'estimate', 'disputed', 'estimate', 'certain'];

function hull(g) {
  g.append(el('path', { class: 'tt-w-hull', d: 'M10 70 L326 64 L330 104 Q318 116 270 116 L64 116 Q20 104 10 70Z' }), el('rect', { class: 'tt-w-hull', x: 70, y: 46, width: 200, height: 18, rx: 3 }));
  [100, 138, 176, 214].forEach((x) => g.append(el('rect', { class: 'tt-w-fun', x: x - 8, y: 24, width: 16, height: 24, rx: 2 })));
  g.append(el('line', { class: 'tt-w-sea', x1: 0, x2: 340, y1: 88, y2: 88 }));
}
const comp = (g) => { for (let i = 0; i <= NC; i++) g.append(el('line', { class: 'tt-w-bk', x1: X0 + i * CW, x2: X0 + i * CW, y1: TOP, y2: KEEL })); };
function water(g, n) { const r = []; for (let i = 0; i < n; i++) { const e = el('rect', { class: 'tt-w-wat', x: X0 + i * CW + 0.6, y: KEEL, width: CW - 1.2, height: 0 }); g.append(e); r.push(e); } return r; }
const fill = (r, i, k) => { const hgt = (KEEL - TOP) * Math.min(1, Math.max(0, k)) * 0.92; r[i].setAttribute('y', KEEL - hgt); r[i].setAttribute('height', hgt); };
const txt = (cls, x, y, s, anchor = 'start') => el('text', { class: cls, x, y, 'text-anchor': anchor }, s);

const SCENES = [
  (g, F) => {                                                                                      // 1 băng
    const berg = el('path', { class: 'tt-w-ice', d: 'M-30 96 L-10 74 L8 64 L22 70 L40 56 L58 74 L84 82 L104 96Z' }), r = water(g, 6), hit = [];
    for (let i = 0; i < 5; i++) { const m = el('rect', { class: 'tt-w-hit', x: X0 + i * CW + 5, y: 92, width: 3, height: 22 }); hit.push(m); }
    g.prepend(berg); g.append(...hit, txt('tt-w-t', 6, 142, nt('cap_ice')));
    return (u) => { berg.setAttribute('transform', `translate(${Math.min(1, u * 1.6) * 40 - 20},0)`); hit.forEach((m, i) => { m.style.opacity = u > 0.5 + i * 0.07 ? 1 : 0; }); for (let i = 0; i < 5; i++) fill(r, i, Math.max(0, u - 0.55 - i * 0.04) * 1.6); };
  },
  (g, F) => {                                                                                      // 2 tốc độ
    const kn = F['speed-collision']?.value ?? 22, lines = [];
    for (let i = 0; i < 6; i++) { const l = el('line', { class: 'tt-w-flow', x1: 0, x2: 40, y1: 70 + i * 7, y2: 70 + i * 7 }); lines.push(l); g.append(l); }
    const t = txt('tt-w-t', 6, 142, `${kn} ${nt('knots')} ≈ ${Math.round(kn * 1.852)} ${nt('kmh')}`); g.append(t);
    return (u) => lines.forEach((l, i) => { const x = 300 - ((u * 3 + i * 0.17) % 1) * 300; l.setAttribute('x1', x); l.setAttribute('x2', x + 34); l.style.opacity = 0.7; });
  },
  (g) => {                                                                                         // 3 đinh tán
    const rv = []; g.append(el('rect', { class: 'tt-w-plate', x: 20, y: 40, width: 300, height: 14, rx: 2 }), el('rect', { class: 'tt-w-plate', x: 20, y: 56, width: 300, height: 14, rx: 2 }));
    for (let i = 0; i < 20; i++) { const c = el('circle', { class: 'tt-w-rv', cx: 32 + i * 14.6, cy: 55, r: 3.2 }); rv.push(c); g.append(c); }
    g.append(txt('tt-w-t', 6, 142, certLabel('disputed')));
    return (u) => rv.forEach((c, i) => { const pop = i % 5 === 2 && u > 0.55 + (i % 3) * 0.1; c.setAttribute('cy', pop ? 55 + (u - 0.55) * 90 : 55); c.style.opacity = pop ? Math.max(0, 1 - (u - 0.55) * 2.2) : 1; });
  },
  (g, F, base) => {                                                                                // 4 vách kín nước
    const r = water(g, NC), up = el('path', { class: 'tt-w-arrow', d: 'M0 0' }); g.append(up, txt('tt-w-t', 6, 142, `${nt('comp16')} · ${nt('faceMax')}`));
    return (u) => {
      const n = u < 0.35 ? 5 * (u / 0.35) : 5 + Math.min(NC - 5, (u - 0.35) / 0.65 * (NC - 5)); const rot = `rotate(${Math.min(1, u * 1.2) * 3.2} 170 90)`; g.setAttribute('transform', rot); base.setAttribute('transform', rot);
      for (let i = 0; i < NC; i++) fill(r, i, Math.min(1, Math.max(0, n - i)) * (i < 5 ? 1 : 0.75));
      const k = Math.min(NC - 1, Math.floor(n)); up.setAttribute('d', u > 0.35 && k < NC - 1 ? `M${X0 + (k + 1) * CW - 5} ${TOP - 2} q5 -12 10 0` : 'M0 0'); up.style.opacity = 1;
    };
  },
  (g, F) => {                                                                                      // 5 thiếu xuồng
    const seats = F['lifeboat-capacity']?.value ?? 1178, people = F['people-aboard']?.value ?? 2224, bw = 300;
    const a = el('rect', { class: 'tt-w-bar2', x: 20, y: 50, width: bw, height: 18, rx: 4 }), b = el('rect', { class: 'tt-w-bar1', x: 20, y: 50, width: 0, height: 18, rx: 4 });
    g.append(a, b, txt('tt-w-t', 20, 44, `${people.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US')} ${nt('people')}`), txt('tt-w-t', 20, 88, `${seats.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US')} ${nt('seats')} · ${nt('boats20')}`));
    const dots = []; for (let i = 0; i < 20; i++) { const d = el('rect', { class: 'tt-w-boat', x: 20 + i * 15.4, y: 100, width: 11, height: 6, rx: 3 }); dots.push(d); g.append(d); }
    return (u) => { b.setAttribute('width', bw * (seats / people) * Math.min(1, u * 1.4)); dots.forEach((d, i) => { d.style.opacity = u > i * 0.04 ? 1 : 0.1; }); };
  }
];
export function buildWhy({ onBack, reduce }) {
  const root = h('div', { class: 'tt-why' }), head = h('button', { class: 'tt-cell', type: 'button', onclick: onBack }, h('span', { class: 'tt-cell-l' }, '‹ ' + nt('back')));
  const box = h('div', { class: 'tt-why-svg' }), info = h('div', { class: 'tt-why-info' }), bar = h('div', { class: 'tt-why-bar' });
  const prev = h('button', { class: 'tt-hbtn', type: 'button', 'aria-label': nt('prev') }, '‹'), next = h('button', { class: 'tt-hbtn', type: 'button', 'aria-label': nt('next') }, '›'), lab = h('b', { class: 'tt-why-lab' });
  const replay = h('button', { class: 'tt-hbtn', type: 'button' }, nt('play5')); bar.append(prev, lab, next, replay);
  root.append(head, h('p', { class: 'tt-grp-f' }, nt('model')), box, bar, info);
  let i = 0, t0 = 0, anim = null, raf = 0, F = {};
  const svg = el('svg', { viewBox: '0 0 340 150', role: 'img', 'aria-label': nt('why') }), g = el('g'), base = el('g'); svg.append(base, g); box.append(svg);
  function show(k) {
    i = (k + 5) % 5; g.replaceChildren(); g.removeAttribute('transform'); base.removeAttribute('transform'); base.replaceChildren(); hull(base); comp(base); anim = SCENES[i](g, F, base); t0 = performance.now();
    lab.textContent = `${nt('stepOf')} ${i + 1}/5 · ${nt('x' + (i + 1))}`; info.replaceChildren(h('p', { class: 'tt-lead' }, nt('x' + (i + 1) + 'd')), h('span', { class: 'tt-nbadge', 'data-c': CERT[i] }, certLabel(CERT[i]) + ' · ' + nt('illus')));
    if (reduce()) anim(1);
  }
  const loop = (now) => { if (!root.isConnected) return; raf = requestAnimationFrame(loop); if (!reduce()) { const u = ((now - t0) / 5200); anim && anim(Math.min(1, u % 1.3)); } };
  prev.onclick = () => show(i - 1); next.onclick = () => show(i + 1); replay.onclick = () => { t0 = performance.now(); };
  loadFacts().then((f) => { F = f; show(i); }); show(0); raf = requestAnimationFrame(loop);
  return root;
}
