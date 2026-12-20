// Việt Nam: khung bản đồ mở rộng ra Biển Đông + Quần đảo Hoàng Sa, Trường Sa (data/geo/vn-islands.json, Natural Earth, công cộng). Vẽ cùng màu Việt Nam.
export const VN_BOX = [102, 7.2, 118.6, 23.6];
let isl = null;
export const loadIslands = () => (isl = isl || fetch('data/geo/vn-islands.json').then((r) => (r.ok ? r.json() : null)).catch(() => null));

// X, Y: hàm chiếu của bản đồ; el: tạo phần tử SVG; trả về mảng nút cần thêm vào svg (lớp đảo + nhãn).
export function islandNodes(d, X, Y, el, lang, seaText) {
  const out = [], tx = (x, y, cls, text, anchor) => { const t = el('text', { x: x.toFixed(1), y: y.toFixed(1), class: cls, 'text-anchor': anchor || 'middle' }); t.textContent = text; return t; };
  out.push(tx(X(d.sea.ll[0]), Y(d.sea.ll[1]), 'vt-map-sea-t', seaText));
  d.islands.forEach((i) => {
    const ds = i.polys.map((p) => p[0].map(([lo, la], k) => (k ? 'L' : 'M') + X(lo).toFixed(1) + ' ' + Y(la).toFixed(1)).join('') + 'Z').join('');
    const [bx0, by0, bx1, by1] = i.bbox, pad = 7; // khung nét đứt ôm cụm đảo (đảo nhỏ, nếu không dễ bị bỏ sót)
    out.push(el('rect', { x: (X(bx0) - pad).toFixed(1), y: (Y(by1) - pad).toFixed(1), width: (X(bx1) - X(bx0) + 2 * pad).toFixed(1), height: (Y(by0) - Y(by1) + 2 * pad).toFixed(1), rx: 8, class: 'vt-map-isl-box' }));
    out.push(el('path', { d: ds, class: 'vt-map-me vt-map-isl' }));
    const txt = i.label[lang] || i.label.en, hw = txt.length * 2.9 + 4, x = Math.min(Math.max(X(i.center[0]), hw), 340 - hw); // nhãn phía trên cụm đảo, không tràn khung
    out.push(tx(x, Y(by1) - pad - 5, 'vt-map-t vt-map-isl-t', txt));
  });
  return out;
}
