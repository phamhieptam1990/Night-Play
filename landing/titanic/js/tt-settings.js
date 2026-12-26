// Màn Cài đặt kiểu Settings iOS: Ngôn ngữ, giao diện, cỡ chữ, thời điểm Ngày/Hoàng hôn/Đêm, giảm chuyển động, tiết kiệm pin.
import { h } from './tt-dom.js';
import { S, setSetting } from './tt-state.js';
import { t } from './tt-i18n.js';
import { rerenderSheet } from './tt-sheet.js';
import { cells, group, switchRow, segRow, infoRow } from './tt-cells.js';
import { nt } from './tt-night-i18n.js';
import { emitSoft } from './tt-night-clock.js';
import { audioGroup } from './tt-audio-ui.js';
import { archiveGroup } from './tt-archive-gallery.js';

const set = (patch) => { setSetting(patch); rerenderSheet(); };
export const settingsTitle = () => t('set.title');
export const settingsBody = () => h('div', null,
  group(t('set.lang'), cells(segRow([['vi', 'Tiếng Việt'], ['en', 'English']], S.lang, (v) => set({ lang: v }), t('set.lang')))),
  group(t('set.tod'), cells(segRow([['day', t('tod.day')], ['dusk', t('tod.dusk')], ['night', t('tod.night')]], S.tod, (v) => set({ tod: v }), t('set.tod'))), t('set.todNote')),
  group(t('set.perf'), cells(switchRow(t('set.motion'), S.reduceMotion, () => set({ reduceMotion: !S.reduceMotion })),
    switchRow(t('set.battery'), S.battery, () => set({ battery: !S.battery }), t('set.batteryNote')))),
  group(t('set.walk'), cells(segRow([[0, t('walk.0')], [1, t('walk.1')], [2, t('walk.2')]], S.walkSpeed, (v) => set({ walkSpeed: v }), t('set.walk')))),
  audioGroup(), archiveGroup(),
  group(nt('title'), cells(switchRow(nt('gentle'), !!S.gentle, () => { set({ gentle: !S.gentle }); emitSoft(); }, nt('gentleNote')))),
  group(t('set.display'), cells(
    segRow([['light', t('set.light')], ['dark', t('set.dark')], ['glass', t('set.glass')], ['auto', t('set.auto')]], S.theme, (v) => set({ theme: v }), t('set.theme')),
    segRow([[1, 'A'], [2, 'A+'], [3, 'A++'], [4, 'A+++']], S.fs, (v) => set({ fs: v }), t('set.fs')))),
  group(t('set.about'), cells(infoRow(t('about.model'), CREDIT)), h('a', { href: 'nguon/', class: 'tt-link' }, t('about.src'))));
// credit nguyên văn theo giấy phép CC-BY-4.0 của mô hình (xem models/_candidates/remastered/license.txt, nguon/index.html)
const CREDIT = 'This work is based on "RMS Titanic [remastered]" (https://sketchfab.com/3d-models/rms-titanic-remastered-aeca2e6622a54da5a90f14d51a0065e1) by Horizon ' +
  '(https://sketchfab.com/horizon5com) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). Modified: reduced polygons, merged meshes, replaced ' +
  'textures.';
