// Biểu tượng nét của Hub (cùng phong cách tt-dom.js, tự vẽ). hubIcon(tên) -> <span class="tt-ic">; tên không có thì dùng bộ của tt-dom.js.
import { h, icon } from './tt-dom.js';
const P = {
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.500 5.500 3.500-5.500 3.500z"/>',
  zones: '<path d="M12 21s7-5.500 7-11.500a7 7 0 0 0-14 0C5 15.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  why: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.700 2.300c-.8.400-1.200 1-1.200 1.900M12 17h.01"/>',
  mem: '<path d="M12 21c-5-3.500-8-6.500-8-10a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 11c0 3.500-3 6.500-8 10z"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.500 12h6M9.500 16h6"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  back: '<path d="m14.500 5.500-6.500 6.500 6.500 6.500"/>',
  close: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  star: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1.100 5.800L12 16.700l-5.300 2.900 1.100-5.800-4.300-4.100 5.900-.8z"/>',
  chair: '<path d="M7 20v-9a5 5 0 0 1 10 0v9M5 20h14M7 14h10"/>',
  people: '<circle cx="9" cy="8.500" r="3"/><path d="M3.500 20a5.500 5.500 0 0 1 11 0M16 5.800a3 3 0 0 1 0 5.400M17.500 14.500a5.500 5.500 0 0 1 3 5.500"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  radio: '<path d="M4 9h16v10H4zM8 9l8-5M8 14h5M16 14h1"/>',
  anchor: '<circle cx="12" cy="5.500" r="2"/><path d="M12 7.500V20M7.500 11h9M4.500 14a7.500 7.500 0 0 0 15 0"/>'
};
export function hubIcon(name) {
  if (!P[name]) return icon(name);
  const s = h('span', { class: 'tt-ic', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + P[name] + '</svg>';
  return s;
}
