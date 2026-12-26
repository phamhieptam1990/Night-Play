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
  dive: '<path d="M2.500 9c2.300 0 2.300-2 4.600-2s2.300 2 4.600 2 2.300-2 4.600-2 2.300 2 4.600 2"/>'
    + '<path d="M2.500 14c2.300 0 2.300-2 4.600-2s2.300 2 4.600 2 2.300-2 4.600-2 2.300 2 4.600 2"/>'
    + '<path d="M2.500 19c2.300 0 2.300-2 4.600-2s2.300 2 4.600 2 2.300-2 4.600-2 2.300 2 4.600 2"/>',
  journal: '<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H19v15H6.500A1.500 1.500 0 0 0 5 19.500z"/><path d="M5 19.500A1.500 1.500 0 0 0 6.500 21H19v-3"/><path d="M9 8h6M9 11.500h4"/>',
  species: '<path d="M3 12c2.600-4.200 6-6 9.500-6 3.200 0 5.500 2.300 8 6-2.500 3.700-4.800 6-8 6-3.500 0-6.900-1.800-9.500-6z"/><circle cx="16.500" cy="11" r="1" fill="currentColor" stroke="none"/>'
    + '<path d="M3 12 .8 8.800M3 12l-2.200 3.200"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5.1 5.1"/>',
  settings: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  chev: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  back: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
  home: '<path d="M3.500 11 12 3.800 20.500 11"/><path d="M5.500 9.500V20h13V9.500"/><path d="M10 20v-5.500h4V20"/>',
  play: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>',
  stop: '<rect x="6.500" y="6.500" width="11" height="11" rx="2" fill="currentColor"/>',
  tree: '<path d="M12 2.800 7.200 9.500h3L6 15.500h12l-4.200-6h3z"/><path d="M12 15.500v5.700"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800"/>'
    + '<path d="M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  pin: '<path d="M12 21s-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
  strata: '<path d="M3 7l9-4 9 4-9 4z"/><path d="m3 12 9 4 9-4"/><path d="m3 17 9 4 9-4"/>',
  bird: '<path d="M2.500 9.500c4.500-2.800 8 -.5 9.500 4.500 1.500-5 5-7.300 9.500-4.500"/><path d="M12 14v5"/>',
  lock: '<rect x="5" y="10.500" width="14" height="9.500" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'
};
export function icon(name) {
  const s = h('span', { class: 'kp-ic', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  return s;
}
export const $ = (id) => document.getElementById(id);
