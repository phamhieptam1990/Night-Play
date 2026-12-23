// Phòng thí nghiệm "Tại sao tàu chìm?": chọn số khoang thủng (1-6), tốc độ, va thẳng/sượt, số xuồng → chạy mô phỏng (tt-lab-sim.js), xem nước dâng trong 16 khoang, kết quả nổi/chìm + so sánh Carpathia.
import { h } from './tt-dom.js';
import { ta } from './tt-act-i18n.js';
import { loadAct, factCard, el, reduced, tell } from './tt-act-ui.js';
import { stamp } from './tt-log-store.js';
import { simulate, LEN, N } from './tt-lab-sim.js';

const CARP = 260;                                                                    // phút từ va chạm (23:40) tới 04:00 khi Carpathia tới (US/UK-INQ)
const clock = (m) => { const t = (23 * 60 + 40 + Math.round(m)) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
export default async function build() {
  const act = await loadAct(); const S = { n: 5, v: 22, mode: 'side', boats: 'real' }; let raf = 0, run = null;
  const tot = LEN.reduce((a, b) => a + b, 0), W = 280, sc = W / tot, xs = []; let x = 10 + W; LEN.forEach((l) => { x -= l * sc; xs.push(x); });
  const svg = el('svg', { viewBox: '0 0 320 170', role: 'img', 'aria-label': ta('lab'), class: 'ta-lab-svg' }), sea = el('rect', { x: 0, y: 84, width: 320, height: 86, fill: 'var(--ta-water-d)', opacity: 0.35 }), ship = el('g');
  ship.append(el('path', { d: `M10 50H${10 + W}l22 20-26 48H${10 + 14 * sc}L10 114z`, fill: 'var(--cell)', stroke: 'var(--label-2)', 'stroke-width': 2 }));
  const water = LEN.map((l, i) => { const w = el('rect', { x: xs[i] + 1, y: 50, width: l * sc - 2, height: 64, fill: 'var(--ta-water)', opacity: 0.8, style: 'transform-box:fill-box;transform-origin:bottom;transform:scaleY(0)' }); ship.append(w); return w; });
  xs.slice(0, N - 1).forEach((xx) => ship.append(el('rect', { x: xx - 1, y: 50, width: 2, height: 64, fill: 'var(--label-2)' })));
  const wl = el('path', { d: 'M0 84H320', stroke: 'var(--ta-glow)', 'stroke-width': 1.500, 'stroke-dasharray': '4 4', fill: 'none' }); svg.append(sea, ship, wl);
  const seg = (label, opts, key) => { const row = h('div', { class: 'ta-lrow' }, h('span', { class: 'ta-llab' }, label)), box = h('div', { class: 'ta-seg', role: 'group', 'aria-label': label });
    const bs = opts.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(S[key] === v), onclick: () => { S[key] = v; bs.forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v))); stop(); idle(); } }, t));
      box.append(...bs); row.append(box); return row; };
  const vl = h('b', null, S.v + ' ' + ta('lab.kn')), range = h('input', { type: 'range', min: 8, max: 24, step: 1, value: S.v, 'aria-label': ta('lab.v'), class: 'ta-range' });
  range.addEventListener('input', () => { S.v = +range.value; vl.textContent = S.v + ' ' + ta('lab.kn'); stop(); idle(); });
  const speedRow = h('div', { class: 'ta-lrow' }, h('span', { class: 'ta-llab' }, ta('lab.v'), ' ', vl), range);
  const clk = h('p', { class: 'ta-clock', role: 'timer', 'aria-live': 'off' }), res = h('div', { class: 'ta-res', role: 'status', 'aria-live': 'polite' }), go = h('button', { class: 'ta-btn', type: 'button', onclick: () => play() }, ta('lab.run'));
  function draw(f) {
    water.forEach((w, i) => { w.style.transform = 'scaleY(' + (f ? Math.min(1, f.p[i]) : 0) + ')'; });
    const tr = f ? Math.min(20, f.trim * 57.3 * 3) : 0, dy = f ? Math.min(30, Math.max(0, f.sink * 1.4)) : 0; ship.setAttribute('transform', `translate(0 ${dy}) rotate(${tr} 160 84)`);
    clk.textContent = f ? ta('lab.clock') + ': ' + Math.floor(f.t / 60) + ' ' + ta('lab.h') + ' ' + (f.t % 60) + ' ' + ta('lab.min') + ' · ' + clock(f.t) : '';
  }
  function idle() { draw(null); res.replaceChildren(); go.textContent = ta('lab.run'); }
  function stop() { cancelAnimationFrame(raf); run = null; }
  function play() {
    stop(); const r = simulate({ n: S.n, speed: S.v, mode: S.mode }, 330); run = { r, t0: 0 }; res.replaceChildren(); go.textContent = ta('lab.again');
    const step = (ts) => { if (!run) return; run.t0 ||= ts; const k = reduced() ? r.frames.length : (ts - run.t0) / 100, i = Math.min(r.frames.length - 1, Math.floor(k)); draw(r.frames[i]);
      if (i >= r.frames.length - 1) { finish(r); return; } raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  function finish(r) {
    stamp('act', 'lab'); const sunk = r.sunkAt != null, p = (s) => h('p', null, s), out = [];
    if (sunk) { const hh = Math.floor(r.sunkAt / 60), mm = r.sunkAt % 60;
      out.push(h('b', { class: 'ta-big' }, ta('lab.sink') + ' ' + ta('lab.after') + ' ' + hh + ' ' + ta('lab.h') + ' ' + mm + ' ' + ta('lab.min') + ' (≈ ' + clock(r.sunkAt) + ')'), p(ta('lab.sinkT')));
      }
    else out.push(h('b', { class: 'ta-big ta-ok' }, ta('lab.float')), p(ta('lab.floatT')));
    out.push(p(ta('lab.eff') + ': ' + r.eff), p(ta('lab.carp') + ' ' + (!sunk || r.sunkAt >= CARP ? ta('lab.carpIn') : ta('lab.carpLate'))));
    if (S.mode === 'head') out.push(p(ta('lab.head1')));
    const cap = S.boats === 'real' ? act.stats.boatCap : act.stats.aboard;
    out.push(p(ta('lab.cap') + ': ' + cap.toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'vi-VN') + ' (' + (S.boats === 'real' ? act.stats.boats + ' ' + ta('lab.boats').toLowerCase() : ta('lab.enough')) + '), ' + ta('lab.cap1')), p(ta('lab.hist')));
    res.replaceChildren(...out); tell(res.textContent);
  }
  const box = h('div', { class: 'ta-lab' }, h('div', { class: 'ta-dial ta-wide' }, svg), clk, seg(ta('lab.n'), [1, 2, 3, 4, 5, 6].map((n) => [n, String(n)]), 'n'), speedRow, seg(ta('lab.m'), [['side', ta('lab.side')], ['head', ta('lab.head')]], 'mode'),
    seg(ta('lab.boats'), [['real', ta('lab.real')], ['all', ta('lab.enough')]], 'boats'), go, res, factCard(act.cards.lab));
  return { title: () => ta('lab'), el: box, dispose: stop };
}
