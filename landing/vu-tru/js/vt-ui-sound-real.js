// Nút "Nghe tiếng thật" trong sheet thiên thể + danh sách bản ghi kiểu iOS. Gắn bằng quan sát #vt-card (không sửa vt-ui-card.js).
import { h } from './vt-ui-dom.js';
import { S, onLang, tr } from './vt-ui-state.js';
import { list, load, play, stop, state, seek, initSoundReal } from './vt-sound-real.js';

const TX = {
  vi: { btn: 'Nghe tiếng thật', mic: 'Âm thật', son: 'Dữ liệu chuyển thành âm', play: 'Phát', stop: 'Dừng', src: 'Nguồn', off: 'Hãy bật Âm thanh trong Cài đặt để nghe', mark: 'Tiến độ' },
  en: { btn: 'Hear the real sound', mic: 'Real sound', son: 'Data turned into sound', play: 'Play', stop: 'Stop', src: 'Source', off: 'Turn Sound on in Settings to listen', mark: 'Progress' }
};
const tx = (k) => (TX[S.lang] || TX.vi)[k];
const pick = (o) => (o && (o[S.lang] || o.vi)) || '';
const SVG = (inner) => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
const WAVE = SVG('<path d="M3 12h2M7 8v8M11 4v16M15 8v8M19 10v4M21.500 12"/>');
const PLAY = SVG('<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>'), STOP = SVG('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>');
const CHEV = SVG('<path d="m6 9 6 6 6-6"/>');
const icon = (svg) => { const s = h('span', { class: 'vt-ic', 'aria-hidden': 'true' }); s.innerHTML = svg; return s; };

function buildRow(id) {
  const items = list(id); let open = false;
  const btn = h('button', { class: 'vt-b vt-b-tint vt-real-btn', type: 'button', 'aria-expanded': 'false' }, icon(WAVE), h('span', { class: 'vt-real-lbl' }, tx('btn')), icon(CHEV));
  const box = h('div', { class: 'vt-real-list', hidden: true }), row = h('div', { class: 'vt-real-row', 'data-id': id }, btn, box);
  const paint = () => {
    box.textContent = ''; const st = state();
    items.forEach((e, i) => {
      const on = st.playing && st.id === id && st.file === e.file, tag = e.kind === 'mic' ? tx('mic') : tx('son');
      const b = h('button', { class: 'vt-real-item', type: 'button', 'aria-pressed': String(on), 'aria-label': (on ? tx('stop') : tx('play')) + ': ' + pick(e.title), onclick: () => (on ? stop() : play(id, i)) },
        icon(on ? STOP : PLAY), h('span', { class: 'vt-real-tx' }, h('b', null, pick(e.title)), h('small', null, e.craft + ' · ' + e.year), h('em', { class: 'vt-real-tag vt-real-' + e.kind }, tag)));
      const cell = h('div', { class: 'vt-real-cell' }, b);
      if (on) {
        const bar = h('input', { class: 'vt-real-bar', type: 'range', min: '0', max: '1000', value: '0', 'aria-label': tx('mark'), oninput: () => seek(bar.value / 1000) });
        cell.append(h('p', { class: 'vt-real-desc' }, pick(e.desc)), bar,
          h('p', { class: 'vt-real-src' }, tx('src') + ': ', h('a', { href: e.src.url, target: '_blank', rel: 'noopener noreferrer' }, e.src.name), ' · ' + e.license));
        const t = (ev) => { if (!bar.isConnected) return window.removeEventListener('vt:real-time', t); const d = ev.detail; if (d.d) { bar.value = String(Math.round(1000 * d.t / d.d)); bar.style.setProperty('--p', (100 * d.t / d.d) + '%'); } };
        window.addEventListener('vt:real-time', t);
      }
      box.append(cell);
    });
    if (S.sound === false) box.append(h('p', { class: 'vt-real-off' }, tx('off')));
  };
  btn.addEventListener('click', () => { open = !open; box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); row.classList.toggle('vt-real-open', open); if (open) paint(); });
  const on = () => { if (!row.isConnected) return window.removeEventListener('vt:real-state', on); if (open) paint(); };
  window.addEventListener('vt:real-state', on); row.repaint = () => { btn.querySelector('.vt-real-lbl').textContent = tx('btn'); if (open) paint(); };
  return row;
}
export function initSoundRealUi(data) {
  initSoundReal();
  const el = document.getElementById('vt-card') || document.querySelector('.vt-card'); if (!el) return setTimeout(() => initSoundRealUi(data), 300);
  let cur = null; window.addEventListener('vt:select', (e) => { cur = (e.detail || {}).id; });
  const put = () => {
    const act = el.querySelector('.vt-card-act'); if (!act) return;
    const nm = el.querySelector('.vt-card-nav'), b = data.byId[cur] || Object.values(data.byId).find((x) => nm && tr(x.name) === nm.textContent);
    const old = el.querySelector('.vt-real-row');
    if (!b || !list(b.id).length) { if (old) old.remove(); return; }
    if (old && old.dataset.id === b.id) return; if (old) old.remove();
    const row = buildRow(b.id), ar = el.querySelector('.vt-ar-row'); (ar || act).after(row);
  };
  new MutationObserver(put).observe(el, { childList: true, subtree: true });
  onLang(() => { const r = el.querySelector('.vt-real-row'); if (r && r.repaint) r.repaint(); });
  load().then(put);
}
