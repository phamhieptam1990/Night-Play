// Lời kể của phim Đại Dương: bộ chung (engine/cine/kp-cine-story.js) + khoá nhớ tắt tiếng riêng (âm thanh nền và phản ứng chạm cũng đọc).
import { createMute } from '../../../kham-pha/engine/cine/kp-cine-story.js';

export { createStory } from '../../../kham-pha/engine/cine/kp-cine-story.js';
export const MUTE_KEY = 'dd-cine-mute';
export const { muted, setMuted } = createMute(MUTE_KEY);
