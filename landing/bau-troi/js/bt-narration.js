// Lời kể Bầu Trời: dùng trình kể chung kham-pha/engine/js/kp-narr.js (hai giọng, phụ đề theo mốc, mục "Giọng kể" trong Cài đặt).
import { createNarrator } from '../../kham-pha/engine/js/kp-narr.js';
import { route } from './bt-audio.js';
import { audioPrep, audioList } from './bt-audio-url.js';

export const createNarration = () => createNarrator({ ns: 'bt', route, audio: { audioPrep, audioList } });
