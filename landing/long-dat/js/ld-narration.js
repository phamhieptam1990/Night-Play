// Lời kể Lòng Đất: dùng trình kể chung kham-pha/engine/js/kp-narr.js (hai giọng, phụ đề theo mốc, mục "Giọng kể" trong Cài đặt).
import { createNarrator } from '../../kham-pha/engine/js/kp-narr.js';
import { route } from './ld-audio.js';
import { audioPrep, audioList } from './ld-audio-url.js';

export const createNarration = () => createNarrator({ ns: 'ld', route, audio: { audioPrep, audioList } });
