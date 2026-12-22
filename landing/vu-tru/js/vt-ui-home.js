// Nút tròn "Trang chủ" (góc trên phải, cùng kiểu nút ←/máy ảnh). Trên điện thoại menu chung bị ẩn nên đây là lối về trang chủ Night Play.
// Chỉ hiện ở cảnh Hệ Mặt Trời / Trái Đất khi không có thẻ, quốc gia, hiệu ứng (xem css/vt-ui-home.css).
import { onLang, t, S } from './vt-ui-state.js';
import { h, icon } from './vt-ui-dom.js';

export function initHome(root) {
  const a = h('a', { class: 'vt-circ vt-home', id: 'vt-home' }, icon('home'));
  const upd = () => { a.href = S.lang === 'en' ? '/en/' : '/'; a.setAttribute('aria-label', t('nav.home')); a.title = t('nav.home'); };
  upd(); onLang(upd); root.append(a);
  return a;
}
