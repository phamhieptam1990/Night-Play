// Lời kể Rừng Xanh: dùng trình kể chung kham-pha/engine/js/kp-narr.js (hai giọng, phụ đề theo mốc, mục "Giọng kể" trong Cài đặt).
import { createNarrator } from '../../kham-pha/engine/js/kp-narr.js';
import { route } from './rx-audio.js';
import { audioPrep, audioList } from './rx-audio-url.js';

export const createNarration = () => createNarrator({ ns: 'rx', route, audio: { audioPrep, audioList } });
