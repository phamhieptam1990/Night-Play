// Cài đặt kiểu Settings iOS (tách từ vt-ui-settings.js): ngôn ngữ, giao diện Sáng|Tối|Tự động, cỡ chữ, chất lượng, giảm chuyển động, âm thanh, chế độ bé.
import { h } from './kp-dom.js';
import { S, LANGS, GLASS, t, setSetting } from './kp-state.js';
import { openSheet, rerenderSheet } from './kp-sheet.js';
import { cells, group, linkRow, checkRow, switchRow, segRow } from './kp-cells.js';
import { voiceGroup, stopPreview } from './kp-voice.js';

const set = async (patch) => { await setSetting(patch); rerenderSheet(); };
const QUALITY = [['auto', 'qAuto'], ['low', 'qLow'], ['med', 'qMid'], ['high', 'qHigh']];
const lq = (v) => t('settings.' + QUALITY.find((q) => q[0] === v)[1]);
let page = 'root';
const go = (p) => () => { page = p; rerenderSheet(); };
const TITLES = { lang: 'settings.language', fs: 'settings.fontSize', quality: 'settings.quality' };
const pages = {
  root: (extra) => h('div', null,
    group(null, cells(linkRow(t('settings.language'), LANGS.find((l) => l.id === S.lang).name, go('lang')))),
    group(t('settings.display'), cells(
      segRow([['light', t('settings.themeLight')], ['dark', t('settings.themeDark')], ...(GLASS ? [['glass', t('settings.themeGlass')]] : []), ['auto', t('settings.themeAuto')]],
        S.theme, (v) => set({ theme: v }), t('settings.theme')),
      linkRow(t('settings.fontSize'), t('settings.fs' + S.fs), go('fs'))), t('settings.themeNote')),
    group(null, cells(linkRow(t('settings.quality'), lq(S.quality), go('quality')))),
    group(null, cells(switchRow(t('settings.motion'), S.reduceMotion, () => set({ reduceMotion: !S.reduceMotion })),
      switchRow(t('settings.battery'), S.battery, () => set({ battery: !S.battery })),
      switchRow(t('settings.sound'), S.sound, () => set({ sound: !S.sound })),
      switchRow(t('settings.kid'), S.kid, () => set({ kid: !S.kid })))),
    voiceGroup(),
    extra ? extra() : null),
  lang: () => group(null, cells(LANGS.map((l) => checkRow(l.name, S.lang === l.id, () => set({ lang: l.id }), l.id)))),
  fs: () => group(null, cells([1, 2, 3, 4].map((n) => checkRow(t('settings.fs' + n), S.fs === n, () => set({ fs: n }))))),
  quality: () => group(null, cells(QUALITY.map(([v, k]) => checkRow(t('settings.' + k), S.quality === v, () => set({ quality: v })))))
};
// extra: hàm trả thêm nhóm riêng của thế giới (nếu có)
export function openSettings(opener, extra) {
  page = 'root';
  return openSheet({
    opener, cls: 'kp-sheet-set', onClose: stopPreview, large: () => page === 'root',
    title: () => t(page === 'root' ? 'settings.title' : TITLES[page]),
    back: () => (page === 'root' ? null : { label: t('settings.title'), fn: go('root') }),
    build: () => pages[page](extra)
  });
}
