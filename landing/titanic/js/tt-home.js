// Nút HOME: một nút tròn 44px luôn ở góc trên-trái (mọi chế độ), bấm là về trang chủ Play Hub. Các nút khác ở góc này lùi sang phải (--hs-tl) hoặc xuống dưới.
import { h, icon } from './tt-dom.js';
import { t } from './tt-i18n.js';
import { onChange } from './tt-state.js';

export function initHome(root) {
  const a = h('a', { class: 'tt-home tt-glass', href: '/' }, icon('home'));
  const label = () => { a.setAttribute('aria-label', t('a11y.home')); a.title = t('a11y.home'); };
  label(); onChange((p) => { if ('lang' in p) label(); }); root.append(a);
  return a;
}
