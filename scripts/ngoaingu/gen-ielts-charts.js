"use strict";
/* Sinh SVG biểu đồ cho đề IELTS Writing Task 1 từ landing/ngoaingu/data/prep/ielts-writing/task1.json → landing/ngoaingu/assets/ielts/<id>.svg.
   Không phụ thuộc thư viện. Nền trắng + chữ tối cố định (ảnh <img> không theo giao diện sáng/tối), màu dãy theo bảng Okabe-Ito, mỗi dãy có thêm kiểu nét/điểm.
   Chạy: node scripts/ngoaingu/gen-ielts-charts.js   (vẽ quy trình + bản đồ ở gen-ielts-charts-flow.js) */
const fs = require("fs"), path = require("path");
const flow = require("./gen-ielts-charts-flow");
const ROOT = path.join(__dirname, "../../landing/ngoaingu");
const C = { ink: "#1f2933", sub: "#4a5568", grid: "#d5dbe3", axis: "#52606d", bg: "#ffffff", series: ["#0072B2", "#C2410C", "#0F766E", "#7C3AED", "#B45309", "#BE185D"] };
const FONT = "font-family=\"Helvetica, Arial, sans-serif\"";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" ${FONT} font-size="${o.size || 13}" fill="${o.fill || C.ink}"${o.weight ? ` font-weight="${o.weight}"` : ""}${o.anchor ? ` text-anchor="${o.anchor}"` : ""}${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ""}>${esc(s)}</text>`;
const W = 640;
const wrap = (p, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d"><title id="t">${esc(p.title)}</title><desc id="d">${esc(p.prompt)}</desc><rect width="${W}" height="${H}" rx="10" fill="${C.bg}" stroke="${C.grid}"/>${body}</svg>`;
const caption = (p) => {
  const t = p.prompt.replace(/^The (line graph|bar chart|pie charts?|table|diagram|maps?) (shows?|compares?|gives?) /, "").replace(/^./, (c) => c.toUpperCase()).replace(/\.$/, ""), parts = [];
  let cur = "";
  for (const w of t.split(" ")) { if ((cur + " " + w).length > 84) { parts.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  return parts.concat(cur).map((l, k) => text(W / 2, 22 + k * 16, l, { size: 12.5, anchor: "middle", weight: 700 })).join("");
};
const nice = (max) => { const raw = max / 5, pw = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / pw, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pw; return { st, top: Math.ceil(max / st) * st }; };
const legend = (names, y, kind) => {
  const gap = 24, widths = names.map((n) => 34 + n.length * 7.2), total = widths.reduce((a, b) => a + b, 0) + gap * (names.length - 1);
  let x = (W - total) / 2, o = "";
  names.forEach((n, i) => {
    const col = C.series[i % 6];
    o += kind === "line" ? `<line x1="${x}" y1="${y}" x2="${x + 24}" y2="${y}" stroke="${col}" stroke-width="3"${i % 2 ? ' stroke-dasharray="7 4"' : ""}/>${marker(x + 12, y, i, col)}` : `<rect x="${x}" y="${y - 7}" width="16" height="14" rx="2" fill="${col}"/>`;
    o += text(x + (kind === "line" ? 30 : 22), y + 4.5, n, { size: 13 });
    x += widths[i] + gap;
  });
  return o;
};
function marker(x, y, i, col) {
  const k = i % 4;
  if (k === 0) return `<circle cx="${x}" cy="${y}" r="4.5" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
  if (k === 1) return `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
  if (k === 2) return `<path d="M${x} ${y - 6}L${x + 5.5} ${y + 4.5}L${x - 5.5} ${y + 4.5}Z" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
  return `<path d="M${x} ${y - 6}L${x + 5.5} ${y}L${x} ${y + 6}L${x - 5.5} ${y}Z" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
}
function axes(c, L, T, R, B) {
  const m = Math.max(...c.series.flatMap((s) => s.values), c.max || 0), { st, top } = nice(m), ys = (v) => B - (v / top) * (B - T);
  let o = "";
  for (let v = 0; v <= top + 1e-9; v += st) o += `<line x1="${L}" y1="${ys(v)}" x2="${R}" y2="${ys(v)}" stroke="${v ? C.grid : C.axis}" stroke-width="${v ? 1 : 1.5}"/>${text(L - 8, ys(v) + 4.5, v, { anchor: "end", size: 12.5, fill: C.sub })}`;
  o += `<line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="${C.axis}" stroke-width="1.5"/>${text(18, (T + B) / 2, c.yTitle, { anchor: "middle", rot: -90, size: 12.5, fill: C.sub })}`;
  return { o, ys };
}
function line(p) {
  const c = p.chart, L = 70, R = W - 30, T = 94, B = 336, { o, ys } = axes(c, L, T, R, B), n = c.x.length, xs = (i) => L + 24 + (i * (R - L - 48)) / (n - 1);
  let s = o;
  c.x.forEach((x, i) => (s += text(xs(i), B + 22, x, { anchor: "middle", size: 12.5 }) + `<line x1="${xs(i)}" y1="${B}" x2="${xs(i)}" y2="${B + 5}" stroke="${C.axis}"/>`));
  c.series.forEach((se, k) => {
    const col = C.series[k], pts = se.values.map((v, i) => [xs(i), ys(v)]);
    s += `<polyline fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"${k % 2 ? ' stroke-dasharray="8 5"' : ""} points="${pts.map((q) => q.join(",")).join(" ")}"/>` + pts.map((q) => marker(q[0], q[1], k, col)).join("");
  });
  return wrap(p, 396, caption(p) + legend(c.series.map((x) => x.name), 62, "line") + s + text(W / 2, 386, "Source: self-written practice data", { anchor: "middle", size: 11, fill: C.sub }));
}
function bar(p) {
  const c = p.chart, L = 70, R = W - 24, T = 94, B = 336, { o, ys } = axes(c, L, T, R, B), n = c.x.length, k = c.series.length, gw = (R - L) / n, bw = Math.min(46, (gw * 0.8) / k);
  let s = o;
  c.x.forEach((x, i) => {
    const cx = L + gw * (i + 0.5);
    s += text(cx, B + 22, x, { anchor: "middle", size: 13 });
    c.series.forEach((se, j) => {
      const bx = cx - (k * bw) / 2 + j * bw, v = se.values[i];
      s += `<rect x="${bx + 1}" y="${ys(v)}" width="${bw - 2}" height="${B - ys(v)}" fill="${C.series[j]}" rx="2"/>${text(bx + bw / 2, ys(v) - 5, v, { anchor: "middle", size: 12, weight: 700 })}`;
    });
  });
  return wrap(p, 396, caption(p) + legend(c.series.map((x) => x.name), 62, "bar") + s + text(W / 2, 386, "Source: self-written practice data", { anchor: "middle", size: 11, fill: C.sub }));
}
const PIE = ["#0072B2", "#D55E00", "#009E73", "#E69F00", "#CC79A7", "#56B4E9"];
function pie(p) {
  const c = p.chart, R = 92, cy = 190;
  let s = caption(p);
  c.pies.forEach((pc, i) => {
    const cx = 150 + i * 250, tot = pc.slices.reduce((a, b) => a + b.value, 0);
    let a0 = -Math.PI / 2;
    s += text(cx, 70, pc.label, { anchor: "middle", size: 16, weight: 700 });
    pc.slices.forEach((sl, j) => {
      const a1 = a0 + (sl.value / tot) * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, pt = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      s += `<path d="M${cx} ${cy}L${pt(a0, R).join(" ")}A${R} ${R} 0 ${big} 1 ${pt(a1, R).join(" ")}Z" fill="${PIE[j]}" stroke="#fff" stroke-width="2"/>`;
      const m = (a0 + a1) / 2, [lx, ly] = pt(m, R + 17);
      s += text(lx, ly + 4.5, sl.value + c.unit, { anchor: Math.cos(m) > 0.25 ? "start" : Math.cos(m) < -0.25 ? "end" : "middle", size: 13, weight: 700 });
      a0 = a1;
    });
  });
  const names = (c.pies[0].slices || []).map((x) => x.name);
  names.forEach((n, j) => (s += `<rect x="${520}" y="${96 + j * 28}" width="16" height="16" rx="2" fill="${PIE[j]}"/>${text(542, 109 + j * 28, n, { size: 13.5 })}`));
  return wrap(p, 330, s + text(W / 2, 318, "Source: self-written practice data", { anchor: "middle", size: 11, fill: C.sub }));
}
function table(p) {
  const c = p.chart, wts = c.cols.map((x, i) => (i ? Math.max(90, x.length * 6.4) : 110)), sum = wts.reduce((a, b) => a + b, 0), L = 24, tw = W - 48, rh = 40, T = 70;
  let x = L, s = caption(p), xs = [];
  wts.forEach((w) => { xs.push(x); x += (w / sum) * tw; });
  xs.push(L + tw);
  s += `<rect x="${L}" y="${T}" width="${tw}" height="${rh + 12}" fill="#0B3D6B"/>`;
  c.cols.forEach((h, i) => (s += text(i ? (xs[i] + xs[i + 1]) / 2 : xs[i] + 12, T + 31, h, { fill: "#fff", weight: 700, anchor: i ? "middle" : "start", size: 12 })));
  c.rows.forEach((r, j) => {
    const y = T + rh + 12 + j * rh;
    s += `<rect x="${L}" y="${y}" width="${tw}" height="${rh}" fill="${j % 2 ? "#ffffff" : "#eef3f8"}" stroke="${C.grid}"/>`;
    r.forEach((v, i) => (s += text(i ? (xs[i] + xs[i + 1]) / 2 : xs[i] + 12, y + 25, v, { anchor: i ? "middle" : "start", size: 14, weight: i ? 400 : 700 })));
  });
  const H = T + rh + 12 + c.rows.length * rh + 34;
  return wrap(p, H, s + text(W / 2, H - 12, "Source: self-written practice data", { anchor: "middle", size: 11, fill: C.sub }));
}
const H = { line, bar, pie, table, process: (p) => wrap(p, ...flow.process(p, { text, caption, C, W })), map: (p) => wrap(p, ...flow.map(p, { text, caption, C, W })) };
const src = JSON.parse(fs.readFileSync(path.join(ROOT, "data/prep/ielts-writing/task1.json"), "utf8"));
const outDir = path.join(ROOT, "assets/ielts");
fs.mkdirSync(outDir, { recursive: true });
for (const p of src.prompts) {
  fs.writeFileSync(path.join(outDir, p.id + ".svg"), H[p.type](p));
  console.log("✓ " + p.id + " " + p.type);
}
