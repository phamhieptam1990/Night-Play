// Tiêu đề điện ảnh: bộ dùng chung (engine/cine/kp-cine-title.js) với lớp dd-title*; kèm dòng phụ theo vùng độ sâu.
import { createTitle as kpTitle } from '../../kham-pha/engine/cine/kp-cine-title.js';
import { S, t } from '../../kham-pha/engine/js/kp-state.js';
import { zoneAt, ZONES } from './dd-zones.js';
import { ZONE_KEY } from './dd-narration.js';

export const meters = (n) => Math.round(n).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
export const zoneRange = (z) => `${meters(z.from)} – ${meters(z.to)} m`;
// home = vùng ghi trong dữ liệu loài (sang, chang-vang…): ưu tiên hơn độ sâu quay phim
export const zoneLine = (depth, home) => { const z = ZONES.find((x) => ZONE_KEY[x.id] === home) || zoneAt(depth); return `${t('zone.' + z.id)} · ${zoneRange(z)}`; };

export const createTitle = (parent, cls) => kpTitle(parent, cls, 'dd');
