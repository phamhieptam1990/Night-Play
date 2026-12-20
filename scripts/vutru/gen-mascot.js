// Sinh linh vật phi hành gia nhỏ (SVG) cho landing/vu-tru/img/mascot/*.svg. Chạy: node scripts/vutru/gen-mascot.js
// Phong cách NIGHT "3D mềm" (MASCOT-ART-RULES mục 11): thân gradient xuyên tâm sáng góc trên-trái, viền mảnh cùng tông, vệt bóng đỉnh mũ,
// mắt tối + 2 chấm sáng, má hồng, đạo cụ nhận diện = ăng-ten bi cam trên mũ + cặp giày đế khía (khớp dấu giày Apollo trong cảnh hạ cánh).
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', '..', 'landing', 'vu-tru', 'img', 'mascot');
const INK = '#25173F', LINE = '#7C86AD', ORANGE = '#FF8A3D', NAVY = '#2B3A7A';
const defs = (face) => `<defs>
<radialGradient id="sg" cx=".32" cy=".25" r=".95"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CDD5EC"/></radialGradient>
<radialGradient id="fg" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="${face[0]}"/><stop offset="1" stop-color="${face[1]}"/></radialGradient>
<radialGradient id="og" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#FFB27A"/><stop offset="1" stop-color="#E5671F"/></radialGradient>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E9AC4"/><stop offset="1" stop-color="#6A759F"/></linearGradient></defs>`;
const eye = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}"/><circle cx="${x + rx * .35}" cy="${y - ry * .35}" r="${rx * .34}" fill="#fff"/><circle cx="${x - rx * .3}" cy="${y + ry * .35}" r="${rx * .17}" fill="#fff"/>`;
const stroke = (d, w = 3, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cheeks = (c, o) => `<ellipse cx="58" cy="81" rx="7" ry="4.6" fill="${c}" opacity="${o}"/><ellipse cx="102" cy="81" rx="7" ry="4.6" fill="${c}" opacity="${o}"/>`;
// cánh tay: viền + thân + găng tay (đầu mút), từ vai (sx,sy) qua điểm điều khiển tới tay (hx,hy)
const arm = (sx, sy, cx, cy, hx, hy) => `<path d="M${sx} ${sy} Q${cx} ${cy} ${hx} ${hy}" fill="none" stroke="${LINE}" stroke-width="19" stroke-linecap="round"/><path d="M${sx} ${sy} Q${cx} ${cy} ${hx} ${hy}" fill="none" stroke="url(#sg)" stroke-width="14.5" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="9" fill="url(#og)" stroke="#B4501A" stroke-width="2"/>`;
const boots = () => [44, 84].map((x) => `<rect x="${x}" y="172" width="32" height="22" rx="12" fill="url(#og)" stroke="#B4501A" stroke-width="2.4"/><rect x="${x + 1}" y="187" width="30" height="7" rx="3.5" fill="#2B2E4A"/><path d="M${x + 6} 189.5h20M${x + 6} 192h20" stroke="#8E94C0" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>`).join('');
const body = () => `<rect x="34" y="104" width="92" height="56" rx="20" fill="url(#bg)" stroke="${LINE}" stroke-width="3"/>
<rect x="53" y="156" width="20" height="22" rx="9" fill="url(#sg)" stroke="${LINE}" stroke-width="3"/><rect x="87" y="156" width="20" height="22" rx="9" fill="url(#sg)" stroke="${LINE}" stroke-width="3"/>${boots()}
<rect x="48" y="106" width="64" height="58" rx="26" fill="url(#sg)" stroke="${LINE}" stroke-width="3"/><path d="M60 118c6-5 14-6 20-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<rect x="64" y="130" width="32" height="17" rx="6" fill="#fff" stroke="${LINE}" stroke-width="2"/><circle cx="72" cy="138.500" r="3.200" fill="#FF5A6A"/><circle cx="80" cy="138.500" r="3.200" fill="#44D17A"/><rect x="87" y="136" width="5.500" height="5" rx="1.500" fill="${NAVY}"/>`;
const helmet = (fx) => `<line x1="80" y1="22" x2="80" y2="9" stroke="${LINE}" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="7" r="5.500" fill="url(#og)" stroke="#B4501A" stroke-width="2"/>
<circle cx="29" cy="70" r="7" fill="url(#og)" stroke="#B4501A" stroke-width="2"/><circle cx="131" cy="70" r="7" fill="url(#og)" stroke="#B4501A" stroke-width="2"/>
<circle cx="80" cy="70" r="50" fill="url(#sg)" stroke="${LINE}" stroke-width="3.500"/><path d="M48 40c9-11 22-15 36-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>
<ellipse cx="80" cy="72" rx="38" ry="33" fill="url(#fg)" stroke="${NAVY}" stroke-width="5"/><path d="M52 58c4-9 13-15 23-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>${fx}`;
const sparkle = (x, y, s, c = '#FFD866') => `<path d="M${x} ${y - s}L${x + s * .28} ${y - s * .28}L${x + s} ${y}L${x + s * .28} ${y + s * .28}L${x} ${y + s}L${x - s * .28} ${y + s * .28}L${x - s} ${y}L${x - s * .28} ${y - s * .28}Z" fill="${c}"/>`;
const drop = (x, y) => `<path d="M${x} ${y - 7}c5 6 6 9 0 13c-6-4-5-7 0-13z" fill="#7CD3FF" stroke="#3C9AD8" stroke-width="1.600"/>`;
const flake = (x, y, s) => `<g stroke="#BFE6FF" stroke-width="2" stroke-linecap="round"><path d="M${x - s} ${y}h${2 * s}M${x} ${y - s}v${2 * s}M${x - s * .7} ${y - s * .7}l${s * 1.4} ${s * 1.4}M${x - s * .7} ${y + s * .7}l${s * 1.4} ${-s * 1.4}"/></g>`;
const FACE = ['#FFE9D2', '#F6C9A6'], FACE_HOT = ['#FFD3C0', '#F59D86'], FACE_COLD = ['#E6F1FF', '#B9D6F2'];
const V = {
  main: () => ({ face: FACE, arms: arm(110, 120, 128, 110, 136, 80) + arm(50, 120, 38, 140, 36, 156),
    fx: eye(66, 68, 5.200, 6.400) + eye(94, 68, 5.200, 6.400) + cheeks('#FF8FA8', .7) + stroke('M72 83q8 7 16 0', 3) }),
  vui: () => ({ face: FACE, arms: arm(110, 118, 132, 96, 134, 72) + arm(50, 118, 28, 96, 26, 72),
    fx: stroke('M60 70q6-9 12 0', 3.400) + stroke('M88 70q6-9 12 0', 3.400) + cheeks('#FF8FA8', .85) + `<path d="M70 80q10 14 20 0z" fill="${INK}"/><path d="M75 87q5 3 10 0q-5-4-10 0z" fill="#FF7A8A"/>` + sparkle(138, 40, 8) + sparkle(24, 34, 5.500, '#FFB6E1') }),
  'ngac-nhien': () => ({ face: FACE, arms: arm(110, 118, 134, 108, 140, 82) + arm(50, 118, 26, 108, 20, 82),
    fx: eye(66, 68, 6.800, 8.400) + eye(94, 68, 6.800, 8.400) + stroke('M57 53q8-6 15-2', 3) + stroke('M88 51q8-4 15 2', 3) + cheeks('#FF8FA8', .6) + `<ellipse cx="80" cy="84" rx="5.200" ry="6.500" fill="${INK}"/><ellipse cx="80" cy="86" rx="3" ry="3.200" fill="#FF7A8A"/>` + `<path d="M141 28v14M141 48v3" stroke="#FFD866" stroke-width="5" stroke-linecap="round"/>` + sparkle(22, 36, 5.500) }),
  ret: () => ({ face: FACE_COLD, arms: arm(112, 124, 94, 138, 60, 134) + arm(48, 124, 66, 142, 100, 136),
    fx: stroke('M59 63l10 5l-10 5', 3.200) + stroke('M101 63l-10 5l10 5', 3.200) + cheeks('#7FB5FF', .8) + stroke('M68 84l3.500-3.500l3.500 3.500l3.500-3.500l3.500 3.500l3.500-3.500l3.500 3.500', 2.800) +
      `<ellipse cx="62" cy="48" rx="9" ry="4.500" fill="#fff" opacity=".5"/><ellipse cx="100" cy="92" rx="10" ry="4" fill="#fff" opacity=".45"/>` + flake(139, 38, 7) + flake(22, 52, 5.500) + stroke('M10 100v10M150 98v12M16 118v8', 2.800, '#9AC8F0') + `<path d="M88 91c8-3 14-1 16 3c-3 4-11 4-16-3z" fill="#fff" opacity=".6"/>` }),
  nong: () => ({ face: FACE_HOT, arms: arm(110, 120, 126, 100, 108, 82) + arm(50, 122, 38, 142, 36, 158),
    fx: stroke('M58 68h16', 3.400) + stroke('M86 68h16', 3.400) + stroke('M58 61q8-3 16 0', 2.200) + stroke('M86 61q8-3 16 0', 2.200) + cheeks('#FF5A5A', .8) +
      `<path d="M70 80q10 12 20 0z" fill="${INK}"/><path d="M76 85q4 8 8 0z" fill="#FF7A8A"/>` + drop(37, 36) + drop(126, 44) + drop(30, 96) +
      stroke('M141 14c-4 5 4 8 0 14M151 18c-4 5 4 8 0 14', 2.600, '#FF7A3D') + stroke('M14 14c-4 5 4 8 0 14', 2.600, '#FF7A3D') })
};
const svg = (v) => { const o = V[v](); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 200" role="img" aria-label="${v}">${defs(o.face)}<ellipse cx="80" cy="195" rx="46" ry="4.500" fill="#000" opacity=".22"/>${body()}${o.arms}${helmet(o.fx)}</svg>\n`; };
// dấu giày (nhìn từ trên xuống) CÙNG hình dạng với dấu giày vẽ trong vt-cine-ground.js: mũi bo + vòm thon + gót vuông bo, rãnh ngang
const bootPrint = () => { let g = ''; for (let y = -62; y < 60; y += 7.2) g += `M-28 ${(y + 1.5).toFixed(1)}Q0 ${(y - 1.5).toFixed(1)} 28 ${(y + 1.5).toFixed(1)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-34 -72 68 140" role="img" aria-label="boot"><defs><clipPath id="s"><path id="p" d="M-22 -40C-30 -56 -14 -66 0 -66C16 -66 31 -56 25 -38C23 -26 19 -16 15 -8L-13 -8C-17 -16 -20 -26 -22 -40Z"/><rect x="-19" y="19" width="38" height="42" rx="9"/></clipPath></defs>
<g clip-path="url(#s)"><rect x="-40" y="-80" width="80" height="150" fill="#2B2E4A"/><path d="${g}" fill="none" stroke="#8E94C0" stroke-width="1.800" opacity=".75"/></g></svg>\n`; };
fs.mkdirSync(OUT, { recursive: true });
for (const v of Object.keys(V)) fs.writeFileSync(path.join(OUT, v + '.svg'), svg(v));
fs.writeFileSync(path.join(OUT, 'boot.svg'), bootPrint());
console.log('mascot: ' + Object.keys(V).join(', ') + ', boot -> ' + OUT);
