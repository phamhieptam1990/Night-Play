// Cài đặt kiểu Settings iOS: nhóm inset, hàng ✓ (ngôn ngữ, cỡ chữ, chất lượng), Segmented Sáng|Tối|Tự động, UISwitch.
import { h } from './vt-ui-dom.js';
import { S, LANGS, t, setSetting } from './vt-ui-state.js';
import { openSheet, rerenderSheet, closeSheet } from './vt-ui-sheet.js';
import { openPassport, passportSummary } from './vt-ui-passport.js';
import { voiceSettings } from './vt-ui-voice.js';
import { cells, group, linkRow, checkRow, switchRow, segRow } from './vt-ui-cells.js';
import { openFxMenu } from './vt-ui-fxmenu.js';
import { tx } from './vt-fx-i18n.js';
import { hubOnPhone, hubPage } from './vt-ui-hub.js';

// chấm báo sự kiện hôm nay (chỉ khi thư viện hiện tượng đã nạp)
let dot = null;
import('./vt-ui-today.js').then((m) => { dot = m.markRow; });
const fxRow = (row) => (dot ? dot(row) : row);
const set = async (patch) => { await setSetting(patch); rerenderSheet(); };
const QUALITY = [['auto', 'qAuto'], ['low', 'qLow'], ['mid', 'qMid'], ['high', 'qHigh'], ['ultra', 'qUltra']];
const lq = (v) => t('settings.' + QUALITY.find((q) => q[0] === v)[1]);
let page = 'root';
const go = (p) => () => { page = p; rerenderSheet(); };
const TITLES = { lang: 'settings.language', fs: 'settings.fontSize', quality: 'settings.quality', hub: 'settings.hub' };

const pages = {
  root: () => h('div', null,
    group(null, cells(linkRow(t('pp.settingsRow'), passportSummary(), () => openPassport(null)))),
    group(null, cells(linkRow(t('settings.language'), LANGS.find((l) => l.id === S.lang).name, go('lang')))),
    group(null, cells(fxRow(linkRow(tx('title'), '', () => openFxMenu(null))))),
    group(t('settings.display'), cells(
      segRow([['light', t('settings.themeLight')], ['dark', t('settings.themeDark')], ['glass', t('settings.themeGlass')], ['auto', t('settings.themeAuto')]], S.theme, (v) => set({ theme: v }), t('settings.theme')),
      linkRow(t('settings.fontSize'), t('settings.fs' + S.fs), go('fs'))), t('settings.themeNote')),
    group(null, cells(linkRow(t('settings.quality'), lq(S.quality), go('quality')))),
    group(null, cells(switchRow(t('settings.motion'), S.reduceMotion, () => set({ reduceMotion: !S.reduceMotion })),
      switchRow(t('settings.battery'), S.battery, () => set({ battery: !S.battery })),
      switchRow(t('settings.sound'), S.sound, () => set({ sound: !S.sound })),
      switchRow(t('settings.titles'), S.titles !== false, () => set({ titles: S.titles === false })))),
    voiceSettings(rerenderSheet),
    group(null, cells(linkRow(t('settings.replay'), t('settings.replayGo'), () => { closeSheet(); window.dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'intro' } })); }))),
    hubOnPhone() ? group(null, cells(linkRow(t('settings.hub'), '', go('hub')))) : null),
  hub: hubPage,
  lang: () => group(null, cells(LANGS.map((l) => checkRow(l.name, S.lang === l.id, () => set({ lang: l.id }), l.id)))),
  fs: () => group(null, cells([1, 2, 3, 4].map((n) => checkRow(t('settings.fs' + n), S.fs === n, () => set({ fs: n }))))),
  quality: () => group(null, cells(QUALITY.map(([v, k]) => checkRow(t('settings.' + k), S.quality === v, () => set({ quality: v })))))
};
export function openSettings(opener) {
  page = 'root';
  return openSheet({
    opener, cls: 'vt-sheet-set', large: () => page === 'root',
    title: () => t(page === 'root' ? 'settings.title' : TITLES[page]),
    back: () => (page === 'root' ? null : { label: t('settings.title'), fn: go('root') }),
    build: () => pages[page]()
  });
}
