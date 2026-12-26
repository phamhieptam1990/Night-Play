// Âm thanh Đại Dương đi qua bộ trộn chung (engine/audio/kp-mixer): route(el, g0) = đường LỜI KỂ (nhạc nhỏ lại khi đang nói).
// Đường tiếng biển / nhạc dùng thẳng mixer.route(el, 'sea' | 'music', …).
import { createMixer } from '../../kham-pha/engine/audio/kp-mixer.js';

export const mixer = createMixer({ key: 'kp-mix' });
export const route = (el, g0 = 1) => mixer.route(el, 'voice', g0, { duck: true });
