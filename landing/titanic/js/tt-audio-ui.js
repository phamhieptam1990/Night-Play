// Nhóm "Âm thanh" trong Cài đặt: công tắc tổng, thanh trượt Nhạc / Hiệu ứng / Tường thuật, công tắc tự đọc; mục "Giọng kể". Thanh trượt không dựng lại sheet khi kéo (giữ ngón tay).
import { h } from './tt-dom.js';
import { S, setSetting } from './tt-state.js';
import { cells, group, switchRow } from './tt-cells.js';
import { rerenderSheet } from './tt-sheet.js';
import { ta } from './tt-audio-i18n.js';
import { hopGiong, chuGiong } from '../../giong-ke/giong-ke-ui.js';
import { preview, stopVoice, subsChanged } from './tt-narrate.js';
import { prefs, savePrefs } from '../../kham-pha/engine/js/kp-subs.js';

const slider = (label, key, sub) => {
  const id = 'tt-sl-' + key, out = h('span', { class: 'tt-sl-v', 'aria-hidden': 'true' }, Math.round((S[key] ?? 0) * 100) + ta('pct'));
  const inp = h('input', { type: 'range', id, class: 'tt-sl', min: 0, max: 100, step: 1, value: Math.round((S[key] ?? 0) * 100), 'aria-label': label,
    oninput: () => { out.textContent = inp.value + ta('pct'); setSetting({ [key]: +inp.value / 100 }); } });
  if (S.audio === false) inp.disabled = true;
  inp.style.setProperty('--p', inp.value + '%'); inp.addEventListener('input', () => inp.style.setProperty('--p', inp.value + '%'));
  return h('div', { class: 'tt-slrow' }, h('label', { class: 'tt-sl-l', for: id }, h('span', null, label), out, sub ? h('small', null, sub) : null), inp);
};
const voiceGroup = () => {
  const t = chuGiong(S.lang);
  return group(t.title, cells(hopGiong({ lang: S.lang, nghe: preview, dung: stopVoice, tat: S.audio === false })), t.note);
};
export const audioGroup = () => [group(ta('title'), cells(
  switchRow(ta('on'), S.audio !== false, () => { setSetting({ audio: S.audio === false }); rerenderSheet(); }, ta('onNote')),
  slider(ta('music'), 'vMusic', ta('musicNote')), slider(ta('sfx'), 'vSfx'), slider(ta('narr'), 'vNarr'),
  switchRow(ta('narrOn'), S.narr !== false, () => { setSetting({ narr: S.narr === false }); rerenderSheet(); }, ta('narrOnNote')),
  S.narr !== false ? switchRow(ta('sub2'), prefs.sub2, () => { savePrefs({ sub2: !prefs.sub2 }); subsChanged(); rerenderSheet(); }) : null)), voiceGroup()];
