// Bàn Morse phòng Marconi: giữ phím (ngắn = chấm, dài = gạch) hoặc chạm nút Chấm/Gạch; tiếng 700 Hz Web Audio, chữ hiện ngay. Mục tiêu CQD rồi SOS (nghe mẫu được). Xong: thẻ + danh sách tàu nhận tin.
import { h } from './tt-dom.js';
import { ta, bi } from './tt-act-i18n.js';
import { loadAct, realPanel, stage, tell } from './tt-act-ui.js';
import { stamp } from './tt-log-store.js';
import * as A from './tt-act-audio.js';

const DOT = 90, GAP = 700;                                                       // ms: giữ < 200 ms là chấm; nghỉ > 700 ms thì chốt chữ
export default async function build(ctx) {
  const act = await loadAct(), real = realPanel(act.cards.morse), codes = act.morseCodes, rev = Object.fromEntries(Object.entries(codes).map(([k, v]) => [v, k]));
  let tgt = 0, cur = '', out = '', t0 = 0, tm = 0, done = false, playing = false;
  const tg = () => act.morseTargets[tgt % act.morseTargets.length], pat = (w) => [...w].map((c) => codes[c]).join(' / ');
  const goal = h('p', { class: 'ta-task' }), patEl = h('p', { class: 'ta-mpat', 'aria-hidden': 'true' }), typed = h('p', { class: 'ta-mtyped', role: 'status' }), curEl = h('p', { class: 'ta-mcur', 'aria-live': 'off' });
  const hint = h('p', { class: 'ta-hint' }, ta('mor.hint') + (A.audible() ? '' : ' ' + ta('mor.mute')));
  const lamp = h('i', { class: 'ta-mlamp', 'aria-hidden': 'true' });
  const upd = () => { goal.textContent = ta('mor.target') + ': ' + tg(); patEl.textContent = pat(tg()); typed.textContent = ta('mor.typed') + ': ' + (out || '·') + (cur ? ' ' + cur : '');
    curEl.textContent = ''; };
  const commit = () => { if (!cur) return; const c = rev[cur] || '?'; out += c; cur = ''; upd(); tell(c); check(); };
  const check = () => {
    const w = tg(); if (out.endsWith(w)) { out = ''; tgt++; if (!done && tgt >= 2) { done = true; stamp('act', 'mor'); goal.textContent = ta('mor.ok'); A.ding();
      setTimeout(() => real.open(), 1000); } else { A.ding(); upd(); } }
    else if (out.length >= 6) { out = out.slice(-4); upd(); }
  };
  const sym = (s) => { clearTimeout(tm); cur += s; typed.textContent = ta('mor.typed') + ': ' + (out || '·') + ' ' + cur; curEl.textContent = cur; tm = setTimeout(commit, GAP); };
  const down = (e) => { e.preventDefault(); if (t0) return; t0 = e.timeStamp || performance.now(); lamp.dataset.on = '1'; A.keyOn(); keyb.setPointerCapture?.(e.pointerId); };
  const up = (e) => { if (!t0) return; const d = (e?.timeStamp || performance.now()) - t0; t0 = 0; lamp.dataset.on = '0'; A.keyOff(); sym(d < 200 ? '.' : '-'); };
  const keyb = h('button', { class: 'ta-key', type: 'button', 'aria-label': ta('mor.key') }, h('span', null, ta('mor.key')), lamp);
  keyb.addEventListener('pointerdown', down); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => keyb.addEventListener(n, up));
  keyb.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
    keyb.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
  keyb.addEventListener('contextmenu', (e) => e.preventDefault());
  const tap = (s) => h('button', { class: 'ta-btn ta-alt', type: 'button', onclick: () => { A.beep(s === '.' ? DOT : DOT * 3); sym(s); } }, s === '.' ? '· ' + ta('mor.dot') : '— ' + ta('mor.dash'));
  const clr = h('button', { class: 'ta-btn ta-alt', type: 'button', onclick: () => { clearTimeout(tm); cur = ''; out = ''; upd(); } }, ta('mor.clear'));
  const play = h('button', { class: 'ta-btn ta-alt', type: 'button', onclick: async () => { if (playing) return; playing = true; for (const c of tg()) { for (const s of codes[c]) { lamp.dataset.on = '1'; A.beep(s === '.' ? DOT : DOT * 3); await new Promise((r) => setTimeout(r, (s === '.' ? DOT : DOT * 3) + 40)); lamp.dataset.on = '0'; await new Promise((r) => setTimeout(r, DOT)); } await new Promise((r) => setTimeout(r, DOT * 3)); } playing = false; } }, '▶ ' + ta('mor.play'));
  const ships = h('div', { class: 'ta-ships' });
  const fill = () => { ships.replaceChildren(h('b', null, ta('mor.ships')), ...act.ships.map((s) => h('div', { class: 'ta-ship' }, h('span', null, h('b', null, s.name), ' · ' + s.call), h('small', null, '≈ ' + s.nm + ' ' + ta('mor.nm') + ' (' + Math.round(s.nm * 1.852) + ' ' + ta('mor.km') + ') · ' + bi(s.role) + ' [' + ta('cert.' + s.cert) + ' · ' + s.sources.join(', ') + ']'))));
    };
  fill(); real.panel.append(ships); upd();
  const st = stage(goal, patEl, typed, curEl, keyb, h('div', { class: 'ta-row2' }, tap('.'), tap('-')), h('div', { class: 'ta-row2' }, play, clr), hint, real.btn); st.append(real.panel);
  return { title: () => ta('mor'), el: st, dispose: () => { clearTimeout(tm); A.keyOff(); } };
}
