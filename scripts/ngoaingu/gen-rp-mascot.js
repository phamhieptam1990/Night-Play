#!/usr/bin/env node
// Sinh SVG nhân vật "bạn nhập vai" (họ Mực Tí: bạch tuộc + tai nghe + anten) cho trang Học thử — CHỜ DUYỆT.
// Phong cách MỀM theo trang Học Vui (yêu cầu người dùng 2026-12-04, xem docs/MASCOT-ART-RULES.md mục 12):
// thân gradient, viền mảnh cùng tông đậm của thân, vệt bóng đỉnh đầu, má hồng, mắt to tròn 2 chấm sáng, bóng elip dưới chân.
// Ra: landing/ngoaingu/assets/rp/<id>.svg (buddy + 8 bối cảnh). TỆP SINH TỰ ĐỘNG: sửa ở đây rồi chạy lại.
// Lớp cho CSS (css/rp-mascot.css, css/rp-mood.css): rpm-mx (lớp biểu cảm, bật theo data-mood), rpm-all > rpm-body, rpm-look > rpm-eye, rpm-smile, rpm-hmm, rpm-open, rpm-ear, rpm-ant, rpm-waves, rpm-bubble.
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "../../landing/ngoaingu/assets/rp");
const ACC = require("./rp-mascot-acc.js");
const SHADES = require("./rp-mascot-shades.js");
const GLASSES = require("./rp-mascot-glasses.js");
const TH10 = require("./rp-mascot-th10.js");
const POSES = require("./rp-mascot-poses.js");

const hex = (n) => n.toString(16).padStart(2, "0");
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + rgb(a).map((v, i) => hex(Math.round(v + (rgb(b)[i] - v) * t))).join("").toUpperCase();
const EYE = "#25173F";
const SH_GRAD = (g) => `<linearGradient id="${g}g" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#4A3A78"/>` +
  `<stop offset=".55" stop-color="#22163F"/><stop offset="1" stop-color="#120A24"/></linearGradient>`;

// Hình gốc (viewBox 256, nội dung trong 16..240). Đầu tròn mũm + 4 xúc tu mềm cuộn đầu.
const HEAD = "M128 36C80 36 50 72 50 116c0 30 16 50 40 56h76c24-6 40-26 40-56 0-44-30-80-78-80z";
const TENTS = [
  "M74 150c-10 22-26 36-40 42-8 4-6 14 4 14 26 0 50-14 62-40z",
  "M100 164c-2 22-8 38-16 48-5 7 2 14 10 10 18-9 30-30 32-56z",
  "M156 164c2 22 8 38 16 48 5 7-2 14-10 10-18-9-30-30-32-56z",
  "M182 150c10 22 26 36 40 42 8 4 6 14-4 14-26 0-50-14-62-40z",
];

// bảng màu thân như bản cũ: [thân, tai nghe, nhấn (vòng tai nghe + anten)]
const PAL = {
  buddy: ["#8B5CFF", "#FF4FA3", "#D7FF3F", "Bạn nhập vai"],
  "cafe-order": ["#8B5CFF", "#FF4FA3", "#D7FF3F", "Phục vụ quán nước"],
  "new-friend": ["#3E9BFF", "#FF4FA3", "#D7FF3F", "Bạn học mới"],
  "lost-toy": ["#1FC58E", "#FF4FA3", "#FFE14A", "Bạn ở công viên"],
  "shop-clothes": ["#FF5FA8", "#8B5CFF", "#D7FF3F", "Bạn bán quần áo"],
  "ask-way": ["#FF8A3D", "#8B5CFF", "#D7FF3F", "Bạn chỉ đường"],
  "pet-shop": ["#22C7C7", "#FF4FA3", "#FFE14A", "Bạn ở tiệm thú cưng"],
  "school-lunch": ["#FFC83D", "#FF4FA3", "#8B5CFF", "Cô bán cơm trưa"],
  "rainy-day": ["#5B7BFF", "#FF4FA3", "#D7FF3F", "Bạn ngày mưa"],
  ...TH10.PAL, // Tin học 10 (6 bạn riêng, không vào lưới Ngoại Ngữ): bảng màu + phụ kiện ở rp-mascot-th10*.js
};

/* LỚP BIỂU CẢM (chờ chủ site duyệt hình; docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md mục 3.4). Giữ nguyên chữ ký khuôn mặt (mắt to tròn 2 chấm sáng, má hồng):
   chỉ thêm biến thể NHỎ theo MASCOT-ART-RULES: độ cong miệng, chân mày, mắt nhắm cong ^^ (mí mắt), dấu phụ (mồ hôi, tia sáng). Mặc định ẩn hết (opacity 0);
   css/rp-mood.css bật theo [data-mood]. Toạ độ khớp khuôn mặt hiện có: mắt (102,116) và (154,116), miệng quanh y=143. */
const MOOD_LAYER = (line) => `<g class="rpm-mx" fill="none" stroke="${line}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
<path class="m-big" d="M110 141q18 19 36 0"/>
<path class="m-side" d="M117 147q9 7 23-4"/>
<path class="m-soft" d="M118 152q10-8 20 0"/>
<ellipse class="m-o" cx="128" cy="151" rx="6" ry="8" fill="#4A1838" stroke-width="3"/>
<path class="m-tongue" d="M122 150q6 12 12 0z" fill="#FF7A9A" stroke="none"/>
<path class="m-arc-l" d="M88 122q14-20 28 0"/><path class="m-arc-r" d="M140 122q14-20 28 0"/>
<path class="m-bcl" d="M88 91q14-10 28-3"/><path class="m-bcr" d="M140 99q14 0 28 2"/>
<path class="m-bsl" d="M88 99q14-1 28-12"/><path class="m-bsr" d="M140 87q14 11 28 12"/>
<path class="m-bul" d="M88 89q14-10 28-2"/><path class="m-bur" d="M140 87q14-8 28 2"/>
<path class="m-drop" d="M188 98q-8 12 0 16q8-4 0-16z" fill="#9AD9FF" stroke-width="2.5"/>
<g class="m-spark" fill="#FFF3A0" stroke="none"><path d="M46 70l3.2 7.6 7.6 3.2-7.6 3.2-3.2 7.6-3.2-7.6-7.6-3.2 7.6-3.2z"/><path d="M212 64l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6z"/></g>
</g>
`;
const TENT_PART = (k, g, light) => `<g fill="url(#${g}t)">${TENTS.map((d) => `<path d="${d}"/>`).join("")}</g>
<g fill="${light}" stroke="none" opacity=".75"><circle cx="52" cy="190" r="3.2"/><circle cx="66" cy="180" r="3.6"/><circle cx="96" cy="206" r="3.2"/>
<circle cx="104" cy="192" r="3.6"/><circle cx="160" cy="206" r="3.2"/><circle cx="152" cy="192" r="3.6"/><circle cx="204" cy="190" r="3.2"/><circle cx="190" cy="180" r="3.6"/></g>`;
function svg(id) {
  const [c1, c2, c3, vi] = PAL[id];
  const a = TH10.ACC[id] || ACC[id] || {};
  const line = mix(c1, "#000000", 0.55), light = mix(c1, "#FFFFFF", 0.42), deep = mix(c1, "#000000", 0.2);
  const k = { line, c1, c2, c3, light, deep };
  const g = "rpg-" + id + "-";
  const S = `stroke="${line}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
  const top = a.antTop || 14;
  const ant = a.noAnt ? "" : `<g class="rpm-ant"><path d="M128 40V${top + 6}" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round"/>` +
    `<circle cx="128" cy="${top}" r="8" fill="url(#${g}a)" ${S}/><circle cx="125" cy="${top - 3}" r="2.6" fill="#fff" opacity=".8"/></g>`;
  const eye = (x) => `<g class="rpm-eye"><ellipse cx="${x}" cy="116" rx="14.5" ry="17" fill="${EYE}"/>` +
    `<ellipse cx="${x}" cy="125" rx="8" ry="4.5" fill="${light}" opacity=".35"/>` +
    `<circle cx="${x + 5}" cy="109" r="5.2" fill="#fff"/><circle cx="${x - 5}" cy="123" r="2.5" fill="#fff"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" class="rpm" role="img" aria-label="${vi}" style="--line:${line};--c1:${c1};--c2:${c2};--c3:${c3}">
<title>${vi}</title>
<defs><radialGradient id="${g}b" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
<linearGradient id="${g}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
<linearGradient id="${g}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c2, "#FFFFFF", 0.3)}"/><stop offset="1" stop-color="${mix(c2, "#000000", 0.12)}"/></linearGradient>
<linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c3, "#FFFFFF", 0.35)}"/><stop offset="1" stop-color="${c3}"/></linearGradient>
${a.shades ? SH_GRAD(g) : ""}</defs>
<ellipse class="rpm-shadow" cx="128" cy="228" rx="70" ry="8" fill="#2A1640" opacity=".2"/>
<g class="rpm-waves" fill="none" stroke="var(--wave,${line})" stroke-width="4.5" stroke-linecap="round"><path class="w1" d="M22 106q-8 14 0 28"/>
<path class="w2" d="M12 96q-15 24 0 48"/><path class="w1" d="M234 106q8 14 0 28"/><path class="w2" d="M244 96q15 24 0 48"/></g>
<g class="rpm-all"><g class="rpm-body" ${S}>
${a.back ? a.back(k) : ""}
${a.body ? "" : TENT_PART(k, g, light)}
${ant}
<path d="${a.body || HEAD}" fill="url(#${g}b)"/>${a.mid ? a.mid(k, g) : ""}
<ellipse cx="96" cy="64" rx="22" ry="10" transform="rotate(-24 96 64)" fill="#fff" opacity=".55" stroke="none"/><circle cx="124" cy="50" r="4" fill="#fff" opacity=".5" stroke="none"/>
<g stroke="none"><ellipse cx="80" cy="140" rx="11" ry="7" fill="#FF8FB3" opacity=".8"/><ellipse cx="176" cy="140" rx="11" ry="7" fill="#FF8FB3" opacity=".8"/></g>
<g class="rpm-look" stroke="none">${eye(102)}${eye(154)}</g>
<path class="rpm-smile" d="M116 143q12 12 24 0" fill="none" stroke-width="4.5"/>
${a.shades ? SHADES(a.shades, k, g) : ""}${a.glasses ? GLASSES(a.glasses, k) : ""}
${MOOD_LAYER(line)}<path class="rpm-hmm" d="M120 147q4-3 8 0t8 0" fill="none" stroke-width="4"/>
<g class="rpm-open"><path d="M113 141q15 3 30 0c0 12-6 20-15 20s-15-8-15-20z" fill="#4A1838" stroke-width="3"/>
<path d="M120 155q8-6 16 0-3 5-8 5t-8-5z" fill="#FF7A9A" stroke="none"/></g>
<path d="M48 114C44 58 82 26 128 26s84 32 80 88" fill="none" stroke="${line}" stroke-width="12"/>
<path d="M48 114C44 58 82 26 128 26s84 32 80 88" fill="none" stroke="url(#${g}a)" stroke-width="6.5"/>
<rect class="rpm-ear" x="33" y="98" width="27" height="44" rx="13" fill="url(#${g}e)"/><rect class="rpm-ear" x="196" y="98" width="27" height="44" rx="13" fill="url(#${g}e)"/>
<g fill="#fff" opacity=".45" stroke="none"><rect x="38" y="104" width="6" height="16" rx="3"/><rect x="201" y="104" width="6" height="16" rx="3"/></g>
<g class="rpm-acc">${a.front ? a.front(k) : ""}</g>
</g></g>
<g class="rpm-bubble" stroke="${line}" stroke-width="3"><rect x="184" y="4" width="60" height="32" rx="16" fill="#fff"/>
<circle class="d1" cx="200" cy="20" r="4.2" fill="${line}" stroke="none"/><circle class="d2" cx="214" cy="20" r="4.2" fill="${line}" stroke="none"/>
<circle class="d3" cx="228" cy="20" r="4.2" fill="${line}" stroke="none"/><circle cx="178" cy="42" r="5" fill="#fff"/><circle cx="170" cy="52" r="3" fill="#fff"/></g>
</svg>\n`;
}

fs.mkdirSync(OUT, { recursive: true });
const ids = Object.keys(PAL);
const scen = JSON.parse(fs.readFileSync(path.join(__dirname, "../../landing/ngoaingu/data/roleplay/groups.json"), "utf8")).variants;
const miss = scen.filter((i) => !PAL[i]);
if (miss.length) { console.error("Thiếu bối cảnh:", miss.join(",")); process.exit(1); }
ids.forEach((id) => fs.writeFileSync(path.join(OUT, id + ".svg"), svg(id)));
Object.keys(TH10.PAL).forEach((id) => POSES(svg(id), OUT, id, id === "cyber-fox" ? TH10.PAL[id][0] : mix(TH10.PAL[id][0], "#000000", 0.55)));
console.log("✓ rp-mascot:", ids.length, "tệp SVG →", OUT);
