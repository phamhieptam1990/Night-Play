// Bản đồ nước (SVG) vẽ từ geo/c/<ISO3>.json: nước chọn tô nổi, láng giềng mờ, thủ đô + thành phố lớn có nhãn. Màu qua class (đổi sáng/tối bằng token).
import { geomPolys, topoGeoms, loadDetail, cityName } from './vt-countries-data.js';
import { VN_BOX, loadIslands, islandNodes } from './vt-ui-country-vn.js';
import { t } from './vt-ui-state.js';

const NS = 'http://www.w3.org/2000/svg', W = 340, D = Math.PI / 180;
const el = (n, a, kids) => { const e = document.createElementNS(NS, n); for (const k in a || {}) e.setAttribute(k, a[k]); (kids || []).forEach((c) => e.append(c)); return e; };
const bboxOf = (poly) => poly[0].reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [999, 999, -999, -999]);
const area = (b) => (b[2] - b[0]) * (b[3] - b[1]);

export async function buildMap(c, lang) {
  const d = await loadDetail(c.id); if (!d) return null;
  const geoms = topoGeoms(d.topo, 'c'), me = geoms.find((g) => g.id === c.id); if (!me) return null;
  const polys = geomPolys(d.topo, me), bbs = polys.map(bboxOf), big = Math.max(...bbs.map(area));
  const hull = (m) => m.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])], [999, 999, -999, -999]);
  let box = hull(bbs.filter((b) => area(b) >= big * 0.05)); // bỏ đảo nhỏ khỏi khung nhìn; nước vắt qua kinh tuyến 180 (Mỹ, Nga) thì chỉ lấy phần lớn
  if (box[2] - box[0] > 110) box = hull(bbs.filter((b) => area(b) >= big * 0.25));
  const vn = c.id === 'VNM' ? await loadIslands() : null; if (vn) box = VN_BOX.slice(); // Việt Nam: khung thấy cả Biển Đông
  let [x0, y0, x1, y1] = box;
  const mid = (y0 + y1) / 2, k = Math.max(0.25, Math.cos(mid * D)), padx = vn ? 0 : Math.max(0.6, (x1 - x0) * 0.1), pady = vn ? 0 : Math.max(0.5, (y1 - y0) * 0.1);
  x0 -= padx; x1 += padx; y0 -= pady; y1 += pady;
  const sc = W / ((x1 - x0) * k), H = Math.max(150, Math.min(400, (y1 - y0) * sc));
  const sc2 = Math.min(sc, H / (y1 - y0)), ox = (W - (x1 - x0) * k * sc2) / 2, oy = (H - (y1 - y0) * sc2) / 2;
  const X = (lon) => ox + (lon - x0) * k * sc2, Y = (lat) => oy + (y1 - lat) * sc2;
  const path = (ps) => ps.map((p) => p.map((r) => { let s = '', lx = -9, ly = -9; r.forEach(([lo, la], i) => { const x = X(lo), y = Y(la); if (i && Math.abs(x - lx) + Math.abs(y - ly) < 0.5) return; lx = x; ly = y; s += (s ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }); return s + 'Z'; }).join('')).join('');
  const svg = el('svg', { viewBox: `0 0 ${W} ${H.toFixed(0)}`, class: 'vt-map', role: 'img', 'aria-label': c.name[lang] || c.name.en });
  svg.append(el('rect', { width: W, height: H, class: 'vt-map-sea' }));
  geoms.forEach((g) => { if (g.id === c.id) return; const ps = geomPolys(d.topo, g).filter((p) => { const b = bboxOf(p); return b[2] > x0 && b[0] < x1 && b[3] > y0 && b[1] < y1; }); if (ps.length) svg.append(el('path', { d: path(ps), class: 'vt-map-nb' })); });
  svg.append(el('path', { d: path(polys), class: 'vt-map-me', 'fill-rule': 'evenodd' }));
  if (vn) islandNodes(vn, X, Y, el, lang, t('ctry.seaEast')).forEach((n) => svg.append(n));
  const pts = [...(d.cities || c.cities || [])].filter((p) => p.ll[0] > x0 && p.ll[0] < x1 && p.ll[1] > y0 && p.ll[1] < y1).slice(0, 6), cap = c.capital && c.capital.ll;
  const lab = [], dots = []; const put = (ll, name, isCap) => {
    const x = X(ll[0]), y = Y(ll[1]); if (dots.some((q) => Math.hypot(q[0] - x, q[1] - y) < 9)) return; dots.push([x, y]);
    if (lab.some((q) => Math.abs(q[0] - x) < 54 && Math.abs(q[1] - y) < 13)) { svg.append(el('circle', { cx: x, cy: y, r: 2.4, class: 'vt-map-city' })); return; } lab.push([x, y]);
    svg.append(el('circle', { cx: x, cy: y, r: isCap ? 4.2 : 2.8, class: isCap ? 'vt-map-cap' : 'vt-map-city' }));
    const right = x < W * 0.62, t = el('text', { x: x + (right ? 7 : -7), y: y + 4, class: 'vt-map-t' + (isCap ? ' vt-map-tc' : ''), 'text-anchor': right ? 'start' : 'end' }); t.textContent = name; svg.append(t);
  };
  if (cap) put(cap, (c.capital[lang] || c.capital.en), true);
  pts.filter((p) => !p.cap).forEach((p) => put(p.ll, cityName(p, lang), false));
  return svg;
}
