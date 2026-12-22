/* rb-course-fig.js - hình minh hoạ SVG nhỏ cho các bài khoá học (sheet của linh vật Rubi). API: figure(key) -> chuỗi <svg> hoặc '' ; màu qua lớp CSS trong css/rb-course.css
 * (fa = màu nhấn, fy = nhãn vàng của khối, fn = ô trung tính, fl = nét, ft/fm = chữ). Chữ trong hình theo ngôn ngữ hiện tại (tr). */
import { tr } from './rb-lesson-run.js';

const W = 240, H = 100;
const svg = (body, h = H) => '<svg viewBox="0 0 ' + W + ' ' + h + '" role="img" aria-hidden="true" focusable="false">' + body + '</svg>';
const txt = (x, y, s, c = 'ft', a = 'middle') => '<text class="' + c + '" x="' + x + '" y="' + y + '" text-anchor="' + a + '">' + s + '</text>';
/* lưới 3x3 mặt U: pat 9 ký tự, '1' = ô vàng, '0' = ô xám; corners chỉ để vẽ viền góc đậm */
function grid(pat, x, y, s, label) {
  let o = '';
  for (let i = 0; i < 9; i++) o += '<rect class="' + (pat[i] === '1' ? 'fy' : 'fn') + '" x="' + (x + (i % 3) * (s + 2)) + '" y="' + (y + Math.floor(i / 3) * (s + 2)) + '" width="' + s
    + '" height="' + s + '" rx="3"/>';
  return o + (label ? txt(x + (3 * s + 4) / 2, y + 3 * s + 18, label, 'fm') : '');
}
const arrow = (x1, y, x2) => '<path class="fl" d="M' + x1 + ' ' + y + 'H' + x2 + 'M' + (x2 - 6) + ' ' + (y - 5) + 'L' + x2 + ' ' + y + 'L' + (x2 - 6) + ' ' + (y + 5) + '"/>';
const box = (x, y, w, h, cls = 'fn') => '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9"/>';
const chip = (x, y, s) => box(x, y, 30, 22, 'fa') + txt(x + 15, y + 15, s, 'fw');

const F = {
  'oll-edges': () => svg(grid('000010000', 22, 8, 16, tr('Chấm', 'Dot')) + grid('010110000', 98, 8, 16, tr('Chữ L', 'L shape')) + grid('000111000', 174, 8, 16, tr('Đường thẳng', 'Line'))),
  'oll-dot': () => svg(grid('000010000', 28, 8, 18, tr('Chấm: 0 cạnh', 'Dot: 0 edges')) + txt(168, 40, tr('Làm chữ thập trước', 'Make the cross first'), 'ft') + txt(168, 58,
    tr('rồi chọn ca góc', 'then pick the corner case'), 'fm')),
  'oll-cross': () => svg(grid('010111010', 28, 8, 18, tr('Đã có chữ thập', 'Cross done')) + txt(168, 40, tr('Chỉ còn xoay 4 góc', 'Only 4 corners to orient'), 'ft') + txt(168, 58,
    tr('(7 ca OCLL)', '(7 OCLL cases)'), 'fm')),
  'oll-line': () => svg(grid('000111000', 28, 8, 18, tr('Đường thẳng', 'Line')) + txt(168, 40, tr('2 cạnh vàng đối nhau', '2 opposite yellow edges'), 'ft') + txt(168, 58,
    tr('xem thêm các mảng vàng', 'check the side patches'), 'fm')),
  'oll-el': () => svg(grid('010110100', 28, 8, 18, tr('Chữ L', 'L shape')) + txt(168, 40, tr('2 cạnh vàng kề nhau', '2 adjacent yellow edges'), 'ft') + txt(168, 58,
    tr('nhìn thêm các góc vàng', 'also look at yellow corners'), 'fm')),
  'oll-corners': () => svg(grid('110111010', 8, 8, 14, 'Sune / Anti') + grid('010111010', 82, 8, 14, 'H / Pi') + grid('110111011', 156, 8, 14, 'U / T / L') + txt(120, 96,
    tr('Đếm góc vàng: 1 · 0 · 2', 'Count yellow corners: 1 · 0 · 2'), 'fm'), 104),
  headlights: () => svg(box(14, 12, 118, 56, 'fn')
    + '<rect class="fa" x="22" y="20" width="30" height="40" rx="5"/><rect class="fa" x="60" y="20" width="30" height="40" rx="5"/><rect class="fy" x="98" y="20" width="26" height="40"' +
    'rx="5"/>' +
    txt(37, 44, '·', 'fw') + txt(75, 44, '·', 'fw') + txt(190, 36, tr('Đèn pha', 'Headlights'), 'ft') + txt(190, 54, tr('2 ô cạnh nhau', 'two stickers side'), 'fm') + txt(190, 68,
      tr('cùng màu', 'by side, same colour'), 'fm') + arrow(138, 40, 160)),
  hands: () => svg(box(10, 8, 104, 76) + box(126, 8, 104, 76) + txt(62, 26, tr('TAY TRÁI', 'LEFT HAND'), 'ft') + txt(178, 26, tr('TAY PHẢI', 'RIGHT HAND'), 'ft') +
    chip(18, 36, 'L') + chip(54, 36, "L'") + chip(18, 62, "U'") + chip(54, 62, 'D') + chip(134, 36, 'R') + chip(170, 36, "R'") + chip(170, 62, 'F') + chip(134, 62, 'U')),
  'f2l-pair': () => svg('<rect class="fy" x="22" y="14" width="24" height="24" rx="4"/><rect class="fa" x="48" y="14" width="24" height="24" rx="4"/><rect class="fn" x="22" y="40"' +
    'width="24" height="24" rx="4"/>' + txt(47, 82, tr('Góc', 'Corner'), 'fm') +
    '<rect class="fa" x="100" y="26" width="24" height="24" rx="4"/><rect class="fn" x="126" y="26" width="24" height="24" rx="4"/>' + txt(125, 66, tr('Cạnh', 'Edge'), 'fm') + arrow(160,
      38, 192) + box(196, 14, 34, 50, 'fa') +
    txt(213, 44, tr('Khe', 'Slot'), 'fw') + txt(120, 96, tr('Ghép thành cặp rồi chèn', 'Join into a pair, then insert'), 'fm'), 104),
  lookahead: () => svg(txt(8, 20, tr('Mắt', 'Eyes'), 'ft', 'start') + box(52, 6, 52, 20, 'fa') + box(108, 6, 52, 20, 'fa') + box(164, 6, 52, 20, 'fa') + txt(78, 20, '2', 'fw') + txt(134,
    20, '3', 'fw') + txt(190, 20, '4', 'fw') +
    txt(8, 62, tr('Tay', 'Hands'), 'ft', 'start') + box(8 + 44, 48, 52, 20) + box(108 - 4, 48, 52, 20) + box(164 - 8, 48, 52, 20) + txt(78, 62, '1', 'ft') + txt(130, 62, '2', 'ft')
      + txt(182, 62, '3', 'ft') +
    txt(120, 94, tr('Mắt luôn đi trước tay một cặp', 'Eyes stay one pair ahead of the hands'), 'fm'), 104),
  winter: () => svg(box(6, 14, 64, 44) + txt(38, 34, tr('Cạnh vàng', 'Yellow edges'), 'fm') + txt(38, 48, '✓', 'ft') + arrow(72, 36, 90) + box(92, 14, 64, 44, 'fa') + txt(124, 34,
    tr('Cặp cuối', 'Last pair'), 'fw') +
    txt(124, 48, '+ ' + tr('góc', 'corners'), 'fw') + arrow(158, 36, 176) + box(178, 14, 56, 44) + txt(206, 34, tr('Bỏ OLL', 'Skip OLL'), 'ft') + txt(206, 48, '→ PLL', 'fm') + txt(120, 84,
      tr('Một công thức làm hai việc', 'One algorithm, two jobs'), 'fm')),
  'edge-control': () => svg(grid('010111010', 24, 8, 16, tr('Giữ chữ thập', 'Keep the cross')) + txt(128, 38, '→', 'ft') + grid('000010000', 150, 8, 16, tr('Phá cạnh', 'Breaks edges'))
    + txt(48, 94, '✓', 'ft') + txt(174, 94, '✗', 'ft'), 104)
};
export const figure = (key) => (F[key] ? F[key]() : '');
