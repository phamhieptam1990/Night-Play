// Nội dung các màn: Đêm định mệnh, Xác tàu (khung, dữ kiện đã kiểm theo PLAN §3, §6.2, §7). Dựng đầy đủ ở các pha sau.
import { h } from './tt-dom.js';
import { t } from './tt-i18n.js';
import { cells, group, infoRow } from './tt-cells.js';

const rows = (ids, pre) => ids.map((i) => infoRow(t(pre + i), t(pre + i + 's')));
export { nightTitle, nightBody, setNightView } from './tt-night-panel.js';                                    // Đêm định mệnh: tt-night-*.js
export const wreckTitle = () => t('wreck.title');
export const wreckBody = () => h('div', null, h('p', { class: 'tt-lead' }, t('wreck.lead')), group(t('wreck.g'), cells(rows([1, 2, 3, 4], 'w.')), t('wreck.f')));
