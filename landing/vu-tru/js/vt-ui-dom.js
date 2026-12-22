// Tiện ích DOM nhỏ cho lớp giao diện (không phụ thuộc 3D).
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(2)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(k));
  return el;
}
// Biểu tượng nét tự vẽ theo phong cách SF Symbols (không chép của Apple).
const ICONS = {
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
  system: '<circle cx="12" cy="12" r="3.3"/><ellipse cx="12" cy="12" rx="10" ry="4.4" transform="rotate(-24 12 12)"/><circle cx="19.6" cy="7.4" r="1.2" fill="currentColor" stroke="none"/>',
  earth: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5.1 5.1"/>',
  settings: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  chevron: '<path d="m6 15 6-6 6 6"/>',
  chev: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  home: '<path d="M3.500 11.200 12 4l8.500 7.200"/><path d="M5.500 9.800V19a1 1 0 0 0 1 1h3.500v-5.500h4V20h3.500a1 1 0 0 0 1-1V9.800"/>',
  back: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
  gyro: '<rect x="8.5" y="6" width="7" height="12" rx="1.8"/><path d="M4.6 8.2C3.5 9.5 3 10.7 3 12s.5 2.5 1.600 3.800M19.400 8.200C20.500 9.500 21 10.700 21 12s-.5 2.500-1.600 3.800"/>',
  clear: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="m9 9 6 6M15 9l-6 6" stroke="var(--grouped)"/>'
};
export function icon(name) {
  const s = h('span', { class: 'vt-ic', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  return s;
}
export const $ = (id) => document.getElementById(id);
