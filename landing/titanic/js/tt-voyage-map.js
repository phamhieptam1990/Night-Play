// Bản đồ hải trình dạng SƠ ĐỒ (SVG, không đúng tỉ lệ): Southampton → Cherbourg → Queenstown → vị trí va chạm (ước tính) → hướng New York.
// Toạ độ theo data/facts.json (collision-position, wreck-position); bờ biển chỉ phác thô. Màu chỉ dùng biến token.
const NS = 'http://www.w3.org/2000/svg', W = 360, H = 140;
const X = (lon) => ((lon + 80) / 86) * W, Y = (lat) => ((53 - lat) / 15) * H;
const pts = (a) => a.map(([lo, la]) => X(lo).toFixed(1) + ',' + Y(la).toFixed(1)).join(' ');
const LAND = [
  [[-10, 51.6], [-6, 52.2], [-6, 54.2], [-8, 55.2], [-10, 54], [-10, 52]], [[-5.5, 50], [1.4, 51], [1.7, 52.8], [-2, 56], [-2, 58], [-5, 58.6], [-6, 56.5], [-3, 54.5], [-4.5, 53], [-5, 51.7]],
  [[-4.7, 48.4], [-1.6, 48.7], [-1.6, 49.7], [1, 50.1], [2.5, 51], [6, 51], [6, 38], [-4.7, 38]],
  [[-80, 54], [-56, 54], [-55.7, 51.6], [-52.7, 47.7], [-53.5, 46.6], [-59, 47.6], [-60, 46], [-66, 44.5], [-70, 43.6], [-70.7, 41.8], [-74, 40.5], [-74.2, 38], [-80, 38]]
];
export const PORTS = [['Southampton', -1.4, 50.9], ['Cherbourg', -1.62, 49.65], ['Queenstown', -8.3, 51.85]];
const COLLISION = [-50.23, 41.77], NYC = [-74, 40.7];
const ROUTE = [[-1.4, 50.9], [-1.62, 49.65], [-2.5, 49.9], [-7, 51.3], [-8.3, 51.85], [-14, 50.4], [-24, 47.6], [-35, 44.9], [-44, 43], COLLISION];

export function buildMap(label) {
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); Object.entries(a || {}).forEach(([k, v]) => e.setAttribute(k, v)); p && p.append(e); return e; };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'tt-vy-svg', role: 'img', 'aria-label': label });
  el('rect', { width: W, height: H, rx: 12, class: 'tt-vy-sea' }, svg);
  for (let lo = -70; lo <= 0; lo += 10) el('line', { x1: X(lo), x2: X(lo), y1: 0, y2: H, class: 'tt-vy-grat' }, svg);
  for (let la = 40; la <= 52; la += 4) el('line', { y1: Y(la), y2: Y(la), x1: 0, x2: W, class: 'tt-vy-grat' }, svg);
  LAND.forEach((l) => el('polygon', { points: pts(l), class: 'tt-vy-land' }, svg));
  const d = 'M' + ROUTE.map(([lo, la]) => X(lo).toFixed(1) + ' ' + Y(la).toFixed(1)).join(' L');
  const full = el('path', { d, class: 'tt-vy-route', pathLength: 1 }, svg);
  el('path', { d: `M${X(COLLISION[0])} ${Y(COLLISION[1])} L${X(NYC[0])} ${Y(NYC[1])}`, class: 'tt-vy-route2' }, svg);
  PORTS.forEach(([, lo, la], i) => { const g = el('g', { transform: `translate(${X(lo)} ${Y(la)})` }, svg); el('circle', { r: 6.2, class: 'tt-vy-dot' }, g);
    el('text', { class: 'tt-vy-n', y: 3.6 }, g).textContent = String(i + 1); });
  const c = el('g', { transform: `translate(${X(COLLISION[0])} ${Y(COLLISION[1])})`, class: 'tt-vy-hit' }, svg);
  el('circle', { r: 5, class: 'tt-vy-ring' }, c); el('path', { d: 'M-3.2 -3.2 L3.2 3.2 M3.2 -3.2 L-3.2 3.2', class: 'tt-vy-xm' }, c);
  el('circle', { r: 4, class: 'tt-vy-dot', cx: X(NYC[0]), cy: Y(NYC[1]) }, svg);
  return { svg, full };
}
