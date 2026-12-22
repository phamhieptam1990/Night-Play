/* rb-course-ui.js - phần giao diện dùng chung của danh sách bài: bộ icon nét 24px, vòng tiến độ (rb-ring) và các hình mũi tên/khoá/dấu tích.
 * API: ICON[tên] = nội dung <path>; ringSvg(icon, frac 0..1, ok, done) -> chuỗi <svg class="rb-ring">. Dùng bởi rb-lessons.js và rb-course.js. */
export const ICON = {
  cube: '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/>', cross: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
  corner: '<path d="M5 5h6v6H5zM13 13h6v6h-6z"/>', layer: '<path d="M4 7h16M4 12h16M4 17h16"/>', plus: '<path d="M12 4v16M4 12h16"/>',
  face: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>', swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M9 20h6"/>',
  hand: '<path d="M9 11V5.5a1.5 1.5 0 013 0V10m0-1.5a1.5 1.5 0 013 0V11m0-1a1.5 1.5 0 013 0v5a6 6 0 01-6 6h-1a6 6 0 01-5-2.7L4.5 14a1.5 1.5 0 012.4-1.7L9 14.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>', bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z"/>',
  target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'
};
export const CHECK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>', LOCK = '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 016 0v3"/>', CHEV = '<path d="M9 5l7 7-7 7"/>';
const R = 18, C = 2 * Math.PI * R;
export function ringSvg(icon, frac, ok, done) {
  const ic = done ? CHECK : !ok ? LOCK : ICON[icon] || ICON.cube;
  return '<svg class="rb-ring' + (ok ? '' : ' lock') + '" viewBox="0 0 44 44" aria-hidden="true"><circle class="rg-t" cx="22" cy="22" r="' + R
    + '"/><circle class="rg-f" cx="22" cy="22" r="' + R +
    '" stroke-dasharray="' + (frac * C).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 22 22)"/><g class="rg-i" transform="translate(10 10) scale(1)">' + ic + '</g></svg>';
}
export const chevSvg = '<svg class="rb-chev" viewBox="0 0 24 24" aria-hidden="true">' + CHEV + '</svg>';
