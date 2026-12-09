"use strict";
/* Hai dạng sơ đồ của gen-ielts-charts.js: quy trình (hộp đánh số + mũi tên) và bản đồ trước/sau. Trả [chiều cao, nội dung SVG]. */
const KIND = { lake: "#9ED0F5", road: "#CBD2D9", farm: "#F2E2A6", house: "#F4B8A0", shop: "#D9C2F5", wood: "#9FD6A5", park: "#B7E4B0", car: "#E4E7EB" };
const lines = (s, n) => {
  const out = [];
  let cur = "";
  for (const w of s.split(" ")) { if ((cur + " " + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  return out.concat(cur);
};
function process(p, u) {
  const st = p.chart.steps, per = 4, bw = 134, bh = 92, gx = 24, gy = 56, L = (u.W - (per * bw + (per - 1) * gx)) / 2, T = 62, rows = Math.ceil(st.length / per);
  const pos = (i) => { const r = Math.floor(i / per), c = i % per; return [L + (r % 2 ? per - 1 - c : c) * (bw + gx), T + r * (bh + gy)]; };
  let s = u.caption(p) + `<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${u.C.axis}"/></marker></defs>`;
  st.forEach((t, i) => {
    const [x, y] = pos(i);
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="#EEF3F8" stroke="#0B3D6B" stroke-width="1.5"/><circle cx="${x + 14}" cy="${y + 14}" r="11" fill="#0B3D6B"/>${u.text(x + 14, y + 18.5, i + 1, { fill: "#fff", anchor: "middle", weight: 700, size: 12.5 })}`;
    lines(t, 19).slice(0, 5).forEach((ln, k) => (s += u.text(x + bw / 2, y + 36 + k * 15, ln, { anchor: "middle", size: 12.5 })));
    if (i < st.length - 1) {
      const [nx, ny] = pos(i + 1), same = ny === y, mx = x + bw / 2;
      s += same ? `<line x1="${nx > x ? x + bw + 2 : x - 2}" y1="${y + bh / 2}" x2="${nx > x ? nx - 3 : nx + bw + 3}" y2="${ny + bh / 2}" stroke="${u.C.axis}" stroke-width="2.5" marker-end="url(#ar)"/>` : `<line x1="${mx}" y1="${y + bh + 2}" x2="${mx}" y2="${ny - 3}" stroke="${u.C.axis}" stroke-width="2.5" marker-end="url(#ar)"/>`;
    }
  });
  const H = T + rows * bh + (rows - 1) * gy + 26;
  return [H, s + u.text(u.W / 2, H - 8, "Source: self-written practice data", { anchor: "middle", size: 11, fill: u.C.sub })];
}
function map(p, u) {
  const c = p.chart, lab = c.labels || ["Before", "After"], pw = c.w, ph = c.h, gap = 20, L = (u.W - 2 * pw - gap) / 2, T = 80;
  let s = u.caption(p);
  [c.before, c.after].forEach((items, i) => {
    const ox = L + i * (pw + gap);
    s += u.text(ox + pw / 2, 68, lab[i], { anchor: "middle", size: 16, weight: 700 }) + `<rect x="${ox}" y="${T}" width="${pw}" height="${ph}" fill="#F7F9FB" stroke="${u.C.axis}" stroke-width="1.5"/>`;
    items.forEach((it) => {
      s += `<rect x="${ox + it.x}" y="${T + it.y}" width="${it.w}" height="${it.h}" rx="${it.k === "lake" ? 18 : 3}" fill="${KIND[it.k]}" stroke="#52606D"/>`;
      if (it.h > it.w * 2) { s += u.text(ox + it.x + it.w / 2 + 4, T + it.y + it.h / 2, it.l, { anchor: "middle", size: 12, rot: -90 }); return; }
      const ls = it.l.length * 6.4 > it.w - 4 && it.h > 24 ? lines(it.l, Math.floor((it.w - 4) / 6.4)) : [it.l];
      ls.forEach((ln, k) => (s += u.text(ox + it.x + it.w / 2, T + it.y + it.h / 2 + 4 + (k - (ls.length - 1) / 2) * 13, ln, { anchor: "middle", size: it.h < 18 ? 11 : 12 })));
    });
  });
  const H = T + ph + 34;
  return [H, s + u.text(u.W / 2, H - 10, "Source: self-written practice data", { anchor: "middle", size: 11, fill: u.C.sub })];
}
module.exports = { process, map };
