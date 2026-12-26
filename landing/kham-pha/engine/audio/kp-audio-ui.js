// Cài đặt âm thanh dùng chung (nạp css/kp-audio.css): mục "Nhạc nền" (trang con: các bài + Tắt nhạc) và 3 thanh âm lượng. text() trả chữ theo ngôn ngữ của trang.
import { h } from '../js/kp-dom.js';
import { openSheet, rerenderSheet } from '../js/kp-sheet.js';
import { cells, group, linkRow, checkRow } from '../js/kp-cells.js';

const slider = (label, value, oninput) => {
  const out = h('span', { class: 'kp-vol-v' }, Math.round(value * 100) + '%');
  const input = h('input', { class: 'kp-vol-r', type: 'range', min: '0', max: '100', step: '5', value: String(Math.round(value * 100)), 'aria-label': label });
  input.addEventListener('input', () => { out.textContent = input.value + '%'; oninput(input.value / 100); });
  return h('label', { class: 'kp-cell kp-vol' }, h('span', { class: 'kp-cell-l' }, label), out, input);
};
// text(): { music, off, note, volume, buses: {music, sea, voice}, settings }
export function audioRows({ mixer, music, text, opener, back }) {
  const x = text(), name = () => (music.choice() === 'off' ? x.off : music.tracks.find((t) => t.id === music.choice())?.title || '');
  const pick = () => openSheet({
    opener, large: () => true, title: () => text().music, back: () => ({ label: text().settings, fn: back }),
    build: () => {
      const y = text(), row = (id, label) => checkRow(label, music.choice() === id, () => { music.pick(id); rerenderSheet(); });
      return h('div', null, group(null, cells(music.tracks.map((t) => row(t.id, t.title)), row('off', y.off)), y.note));
    }
  });
  return h('div', null,
    group(null, cells(linkRow(x.music, name(), pick))),
    group(x.volume, cells(['music', 'sea', 'voice'].map((b) => slider(x.buses[b], mixer.volume(b), (v) => mixer.setVolume(b, v))))));
}
