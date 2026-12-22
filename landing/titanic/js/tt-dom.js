// Tiện ích DOM + biểu tượng nét tự vẽ (kiểu SF Symbols, không chép của Apple). Dùng chung được cho các địa điểm khác.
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
const ICONS = {
  tour: '<path d="M2.500 15.500h19l-2.600 4.200H5.400z"/><path d="M5.500 15.500V11h13v4.500M8 11V7.500h8V11"/><path d="M10 7.500V4.500M14 7.500V4.500"/>',
  night: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/><path d="M16.500 4.500v3M15 6h3"/>',
  wreck: '<path d="M12 3v11"/><circle cx="12" cy="5" r="1.800"/><path d="M6 11.500c0 4 2.600 6.500 6 6.500s6-2.500 6-6.500M4 11.500h4M16 11.500h4"/><path d="M3 21c3 0 3-1.600 6-1.600S12 21 15 21s3-1.600 6-1.600"/>',
  map: '<path d="M2.500 14h19l-2.800 4.500H5.300z"/><path d="M6.500 14V9.500h11V14M9.500 9.500V6M13 9.500V5M16 9.500V6.500"/>',
  settings: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.400"/><circle cx="8" cy="17" r="2.400"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/>',
  dusk: '<path d="M6.500 17a5.500 5.500 0 0 1 11 0"/><path d="M2.500 17h19M12 5v3.500M4.800 9.800l2 2M19.200 9.800l-2 2M6 21h12"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  home: '<path d="M3.500 11 12 3.800 20.500 11"/><path d="M5.500 9.500V20h13V9.500"/><path d="M10 20v-5.500h4V20"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  chev: '<path d="m9.500 5.500 6.500 6.500-6.500 6.500"/>'
};
export function icon(name) {
  const s = h('span', { class: 'tt-ic', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  return s;
}
export const $ = (id) => document.getElementById(id);
