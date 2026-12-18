// Bộ sinh vật thể hero isometric Neon Glass → landing/ngoaingu/assets/iso/<id>.svg + preview.html (TỆP SINH, không sửa tay).
// Chạy: node scripts/ngoaingu/gen-iso-hero.js   Đặc tả: docs/NGOAINGU-PERSONA-NEON.md §4. Dữ liệu: iso-objects.js. Hình học: iso-geom.js.
'use strict';
const fs = require('fs'), path = require('path');
const { kit, P, f, pts, OX, OY } = require('./iso-geom');
const OBJS = require('./iso-objects').concat(require('./rp-iso-th10'));
const OUT = path.join(__dirname, '../../landing/ngoaingu/assets/iso');
const S = 46, T = 9;                                                       // nửa cạnh bệ, độ dày bệ

function pedestal(g, o) {
  const id = g.id, c = (x, y, z) => P(x, y, z), top = [c(-S, -S, 0), c(S, -S, 0), c(S, S, 0), c(-S, S, 0)];
  const left = [c(-S, S, 0), c(S, S, 0), c(S, S, -T), c(-S, S, -T)], right = [c(S, S, 0), c(S, -S, 0), c(S, -S, -T), c(S, S, -T)];
  const inner = [c(-S + 9, -S + 9, 0), c(S - 9, -S + 9, 0), c(S - 9, S - 9, 0), c(-S + 9, S - 9, 0)];
  const nx = `var(--nx,${o.nx})`, cy = 'var(--cy,#5ff3ff)', nk = `var(--nk,${o.nk})`;
  const sh = (rx, ry, fid, col, op) => { const [x, y] = P(0, 0, 0); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" ` +
    `filter="url(#pni-${id}-${fid})" style="fill:${col};fill-opacity:${op}"/>`; };
  return `<g class="pn-iso-base">` +
    `<polygon points="${pts(left)}" style="fill:${nx};fill-opacity:.34"/><polygon points="${pts(right)}" style="fill:${nx};fill-opacity:.2"/>` +
    `<polygon points="${pts(right)}" style="fill:${nk};fill-opacity:.3"/>` +
    `<polygon points="${pts(top)}" style="fill:#fff;fill-opacity:.09"/><polygon points="${pts(top)}" style="fill:${nx};fill-opacity:.17"/>` +
    `<polygon points="${pts(inner)}" fill="none" style="stroke:${cy}" stroke-opacity=".28" stroke-width="1"/>` +
    `<path d="M${pts(top).replace(/ /g, 'L')}Z" fill="none" style="stroke:${cy}" stroke-opacity=".8" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M${pts([c(-S, S, -T), c(S, S, -T), c(S, -S, -T)]).replace(/ /g, 'L')}" fill="none" style="stroke:${nx}" stroke-opacity=".95" ` +
    `stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` +
    sh(o.sr * o.k * .95, o.sr * o.k * .5, 'b3', nx, .34) + sh(o.sr * o.k * .78, o.sr * o.k * .4, 'b3', `color-mix(in srgb,${nk} 55%,${nx})`, .24) + `</g>`;
}

function build(o) {
  const g = kit(o);
  g.id = o.id;
  const obj = kit(o); obj.id = o.id;
  o.build(obj);
  const nx = `var(--nx,${o.nx})`, defs = obj.defs.join('') +
    `<radialGradient id="pni-${o.id}-hg"><stop offset="0" stop-color="${nx}" stop-opacity=".42"/><stop offset=".6" stop-color="${nx}" stop-opacity=".12"/>` +
    `<stop offset="1" stop-color="${nx}" stop-opacity="0"/></radialGradient>` +
    ['b6:6', 'b3:3', 'b8:8'].map((s) => { const [n, d] = s.split(':'); return `<filter id="pni-${o.id}-${n}" x="-60%" y="-200%" width="220%" height="500%">` +
      `<feGaussianBlur stdDeviation="${d}"/></filter>`; }).join('');
  const glow = `<g class="pn-iso-glow"><circle cx="120" cy="116" r="104" fill="url(#pni-${o.id}-hg)"/>` +
    `<ellipse cx="120" cy="${OY + S + 2}" rx="74" ry="10" filter="url(#pni-${o.id}-b8)" style="fill:${nx};fill-opacity:.62"/></g>`;
  return `<!-- TỆP SINH — không sửa tay. Sinh bằng: node scripts/ngoaingu/gen-iso-hero.js (dữ liệu: scripts/ngoaingu/iso-objects.js) -->\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" class="pn-iso" viewBox="0 0 240 240" width="240" height="240" aria-hidden="true">` +
    `<defs>${defs}</defs>${glow}${pedestal(g, o)}<g class="pn-iso-obj"><g transform="translate(${OX} ${OY}) scale(${o.k}) translate(-${OX} -${OY})">${obj.out.join('')}</g></g></svg>\n`;
}

fs.mkdirSync(OUT, { recursive: true });
for (const o of OBJS) fs.writeFileSync(path.join(OUT, o.id + '.svg'), build(o));

const cell = (o, h) => `<figure><img src="${o.id}.svg" width="${h}" height="${h}" alt=""><img class="s" src="${o.id}.svg" width="64" height="64" alt=""><figcaption>${o.id}</figcaption></figure>`;
fs.writeFileSync(path.join(OUT, 'preview.html'), `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Vật thể hero isometric</title>
<!-- TỆP SINH — node scripts/ngoaingu/gen-iso-hero.js -->
<style>body{margin:0;font:12px system-ui}.row{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:18px}
.dark{background:radial-gradient(120% 60% at 70% -10%,#3a2a7a,transparent 60%),radial-gradient(90% 50% at -10% 105%,rgba(95,243,255,.3),transparent 65%),
linear-gradient(180deg,#1b1440,#05060c 72%);color:#eef1ff}
.light{background:linear-gradient(180deg,#d9f4ff,#eef2fb 60%,#f6f7fb);color:#1a1a33}
figure{margin:0;text-align:center}figure img{display:block;margin:0 auto}.s{margin-top:-4px!important}</style>
<div class="row dark">${OBJS.map((o) => cell(o, 200)).join('')}</div><div class="row light">${OBJS.map((o) => cell(o, 200)).join('')}</div></html>
`);
console.log('✓ ' + OBJS.length + ' vật thể →', path.relative(process.cwd(), OUT));
