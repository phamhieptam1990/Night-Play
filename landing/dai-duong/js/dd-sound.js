// Ghép âm thanh + chế độ bé cho Đại Dương: nhạc nền, tiếng thật, câu báo trước / trấn an, hộp "Ai đang khám phá?", mục Cài đặt. Phần dùng chung ở engine/.
import { S, t } from '../../kham-pha/engine/js/kp-state.js';
import { createMusic } from '../../kham-pha/engine/audio/kp-music.js';
import { createRealSound } from '../../kham-pha/engine/audio/kp-real-sound.js';
import { audioRows } from '../../kham-pha/engine/audio/kp-audio-ui.js';
import { createKidVoice } from '../../kham-pha/engine/kid/kp-kid-voice.js';
import { createReassure } from '../../kham-pha/engine/kid/kp-reassure.js';
import { askWho } from '../../kham-pha/engine/kid/kp-kid-ask.js';
import { mixer } from './dd-audio.js';
import { audioList } from './dd-audio-url.js';
import { muted } from './cine/cine-story.js';

const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const DARK_M = 1000;   // vùng nửa đêm: hết nắng
export async function createSound(narr) {
  const data = await fetch('data/nhac.json').then((r) => r.json()).catch(() => ({ tracks: [] }));
  const music = createMusic({ mixer, data, key: 'kp-dd-music', kid: () => S.kid, on: () => S.sound !== false && !document.querySelector('.kp-who'), depthK: (m) => sm(100, 4000, m) });
  const voice = createKidVoice({ mixer, item: narr.item, audioList });
  const announce = (id) => voice.say(narr.item('vi', 'kid-bao-' + id) ? 'kid-bao-' + id : 'kid-an-1', { quiet: true });
  const real = createRealSound({ mixer, kid: () => S.kid, announce, hush: () => voice.stop() });
  return {
    mixer, music, voice, real,
    // khi phim đổi độ sâu cũng gọi
    setDepth: (m) => music.setDepth(m),
    // chỉ gọi từ thanh độ sâu: linh vật trấn an khi bé vào vùng tối
    reassure(face) {
      return createReassure({ voice, face, ids: ['kid-an-1', 'kid-an-2', 'kid-an-3'], threshold: DARK_M, kid: () => S.kid,
        busy: () => narr.talking() || real.playing() || muted() || !!document.querySelector('.kp-who, .kp-scrim, html[data-dd-cine="1"]') });
    },
    ask: () => askWho({ storeKey: 'kp-dai-duong-who', image: 'img/mascot.svg', text: () => ({ title: t('dd.who.title'), note: t('dd.who.note'),
      kid: [t('dd.who.kid'), t('dd.who.kidSub')], adult: [t('dd.who.adult'), t('dd.who.adultSub')] }) }),
    rows: (opener, back) => audioRows({ mixer, music, opener, back, text: () => ({ music: t('dd.music'), off: t('dd.musicOff'), note: t('dd.musicNote'), volume: t('dd.volume'),
      settings: t('settings.title'), buses: { music: t('dd.vol.music'), sea: t('dd.vol.sea'), voice: t('dd.vol.voice') } }) })
  };
}
