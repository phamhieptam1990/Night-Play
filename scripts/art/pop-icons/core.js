/* Hàm vẽ nền cho bộ icon Pop (viewBox 64): viền = màu thân đậm hơn 28%, bo tròn, không filter. */
const dk = (h, k) => "#" + [1, 3, 5].map(i => Math.max(0, Math.round(parseInt(h.substr(i, 2), 16) * (1 - k))).toString(16).padStart(2, "0")).join("");
const SW = 2.5;
const st = f => `stroke="${dk(f, .28)}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${st(f)}/>`;
const e = (x, y, rx, ry, f, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${st(f)}${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
const r = (x, y, w, h, rd, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rd}" fill="${f}" ${st(f)}/>`;
const p = (d, f, extra) => `<path d="${d}" fill="${f}" ${st(f)}${extra ? " " + extra : ""}/>`;
const l = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hl = (x, y, rx, ry, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".5"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
const dot = (x, y, rr, f) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${f}"/>`;
const star = (x, y, R, f) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .45 : R; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + " " + (y + q * Math.sin(a)).toFixed(1); } return p(d + "z", f); };
module.exports = { dk, c, e, r, p, l, hl, dot, star, st };
