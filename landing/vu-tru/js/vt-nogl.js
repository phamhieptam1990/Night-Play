// Thông báo khi trình duyệt không mở được WebGL (không tạo được renderer): thay màn tải, ẩn lớp giao diện cảnh, có nút về trang chủ.
import { S, onLang } from './vt-ui-state.js';

const TX = {
  vi: { title: 'Trình duyệt này không mở được cảnh 3D', body: 'Trang cần WebGL để vẽ vũ trụ. Bạn thử một trong các cách sau:',
    tips: ['Mở trang bằng Chrome, Safari, Edge hoặc Firefox bản mới nhất.', 'Bật "tăng tốc phần cứng" trong phần cài đặt của trình duyệt rồi mở lại.',
      'Đang mở trong ứng dụng chat? Hãy chọn "Mở bằng trình duyệt".', 'Đóng bớt thẻ, khởi động lại máy rồi thử lại.'],
    retry: 'Thử lại', home: 'Về trang chủ' },
  en: { title: 'This browser cannot open the 3D scene', body: 'This page needs WebGL to draw the universe. Try one of these:',
    tips: ['Use an up-to-date Chrome, Safari, Edge or Firefox.', 'Turn on "hardware acceleration" in the browser settings, then reopen.',
      'Inside a chat app? Choose "Open in browser".', 'Close some tabs, restart the device and try again.'],
    retry: 'Try again', home: 'Back to home' },
};
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

export function showNoGl() {
  const root = document.documentElement; if (root.dataset.vtNogl) return; root.dataset.vtNogl = '1';
  const box = el('main', 'vt-nogl'); box.id = 'vt-nogl'; box.setAttribute('role', 'alert');
  const draw = () => {
    const lang = root.lang === 'en' ? 'en' : 'vi', tx = TX[lang], ul = el('ul');
    ul.append(...tx.tips.map((s) => el('li', '', s)));
    const retry = el('button', 'vt-nogl-b', tx.retry); retry.type = 'button'; retry.onclick = () => location.reload();
    const home = el('a', 'vt-nogl-b vt-nogl-main', tx.home); home.href = lang === 'en' ? '/en/' : '/';
    const act = el('div', 'vt-nogl-act'); act.append(home, retry);
    const card = el('div', 'vt-nogl-card'); card.append(el('h1', '', tx.title), el('p', '', tx.body), act, ul); // nút nằm trên danh sách: chữ to / màn thấp vẫn thấy ngay, không phải cuộn
    box.replaceChildren(card);
  };
  draw(); onLang(draw); addEventListener('vt:settings', () => { if (S.lang) draw(); });
  document.body.append(box);
}
