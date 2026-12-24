// Bảng "Ghi công" (mở từ Cài đặt): tác giả + giấy phép của mô hình loài, đáy biển, ảnh thật, tiếng thật (CC BY bắt buộc ghi).
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t } from '../../kham-pha/engine/js/kp-state.js';
import { openSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { group } from '../../kham-pha/engine/js/kp-cells.js';
import { PHOTOS } from './cine/cine-photos.js';

let data = null;
const json = async (url) => { try { return await (await fetch(url)).json(); } catch (e) { return []; } };
const load = async () => (data ||= await Promise.all([json('models/models.json'), json('env/credits.json'), json('audio/sounds.json'), json('data/nhac.json')]));
const item = (m) => h('li', null, `“${m.title}” — ${m.author}, ${m.license}. `, h('a', { href: m.sourceUrl, target: '_blank', rel: 'noopener' }, t('dd.source')));
const list = (title, items) => (items.length ? group(title, h('ul', { class: 'kp-srcs' }, items.map(item))) : null);

export async function openCredits(opener, back) {
  const [models, env, sounds, music] = await load();
  openSheet({
    opener, large: () => true, title: () => t('dd.credits'), back: () => ({ label: t('settings.title'), fn: back }),
    build: () => h('div', null, h('p', { class: 'kp-sheet-hint' }, t('dd.creditsNote')),
      list(t('dd.model3d'), models.filter((m) => !m.procedural)), list(t('dd.creditsEnv'), env),
      list(t('dd.cine.photoLabel'), Object.values(PHOTOS).flat()), list(t('dd.audio'), sounds), list(t('dd.music'), music.tracks || []))
  });
}
