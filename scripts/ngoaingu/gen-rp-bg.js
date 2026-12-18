#!/usr/bin/env node
// Sinh ảnh nền 3 lớp (nền / giữa / trước) cho từng bối cảnh Học thử — phong cách NIGHT (viền ink 4, bóng chói lệch +5).
// Ra: landing/ngoaingu/assets/rp/bg-<id>.svg. TỆP SINH TỰ ĐỘNG: sửa ở đây rồi chạy lại. Hoạt ảnh nằm ở css/rp-bg.css (class a-*).
// Tự vẽ 100% bằng path/rect/circle/ellipse + linearGradient, không filter/ảnh ngoài. Tâm (x≈320) chừa trống cho linh vật.
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "../../landing/ngoaingu/assets/rp");
const I = "#1B1442";
const f = (n) => Math.round(n * 10) / 10;
const R = (x, y, w, h, fill, rx = 6, sh) =>
  (sh ? `<rect x="${x + 5}" y="${y + 5}" width="${w}" height="${h}" rx="${rx}" fill="${sh}" stroke="none"/>` : "") +
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const C = (x, y, r, fill, sh) =>
  (sh ? `<circle cx="${x + 5}" cy="${y + 5}" r="${r}" fill="${sh}" stroke="none"/>` : "") + `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const P = (d, fill, sh, extra = "") =>
  (sh ? `<path d="${d}" transform="translate(5 5)" fill="${sh}" stroke="none"/>` : "") + `<path d="${d}" fill="${fill}" ${extra}/>`;
const L = (d, w = 4, col = I) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const N = (s) => `<g stroke="none">${s}</g>`; // nhóm không viền
const cloud = (x, y, s = 1, cl = "") =>
  `<g class="a-drift ${cl}" stroke-width="3"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 24a14 14 0 0 1 8-26 20 20 0 0 1 36-4 16 16 0 0 1 8 30z" fill="#fff"/></g></g>`;
const spark = (x, y, s, col, cl = "") => {
  const k = s * 0.18;
  return `<path class="a-twinkle ${cl}" d="M${x} ${y - s}Q${f(x + k)} ${f(y - k)} ${x + s} ${y}Q${f(x + k)} ${f(y + k)} ${x} ${y + s}Q${f(x - k)} ${f(y + k)} ${x - s} ${y}Q${f(x - k)} ${f(y - k)} ${x} ${y - s}z" fill="${col}" stroke="none"/>`;
};
const tree = (x, y, s, g1, g2) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${R(-6, 0, 12, 34, "#B97B4B", 3)}${C(0, -6, 24, g1, g2)}${C(-18, 8, 15, g1)}${C(18, 8, 15, g1)}</g>`;
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rainLine = (x, y) => `<path d="M${x} ${y}l-4 14"/>`;

const SCENES = {
  "cafe-order": {
    defs: grad("w", "#FFF1DC", "#FFD9B0"),
    back: R(0, 0, 640, 182, "url(#w)", 0) + N(R(0, 112, 640, 70, "#F6C08A", 0)) + L("M0 112H640", 4) +
      R(28, 26, 104, 86, "#9ED8FF", 8, "#8B5CFF") + L("M80 26V112M28 69H132", 4) + N(C(104, 48, 9, "#FFE14A")) + cloud(40, 74, 0.6) +
      // đèn thả
      L("M178 0V44M470 0V40", 4) + P("M150 70q0-26 28-26t28 26z", "#FF4FA3", "#8B5CFF") + P("M444 66q0-26 26-26t26 26z", "#FFE14A", "#FF4FA3") +
      `<g class="a-glow" stroke="none"><ellipse cx="178" cy="82" rx="30" ry="9" fill="#FFE14A" opacity=".75"/></g><g class="a-glow d2" stroke="none"><ellipse cx="470" cy="78" rx="28" ry="8" fill="#FFF6B0" opacity=".75"/></g>`,
    mid: R(500, 42, 112, 8, "#C98A5A", 3, "#8B5CFF") + R(512, 22, 22, 20, "#fff", 6) + R(546, 22, 22, 20, "#FFB36B", 6) + R(580, 22, 22, 20, "#fff", 6) +
      R(44, 120, 78, 46, "#2B2457", 8, "#FF4FA3") + L("M56 136h38M56 148h52", 4, "#D7FF3F") + N(C(112, 134, 4, "#FF4FA3")) +
      N(R(510, 70, 30, 40, "#1FC58E", 10)) + R(500, 108, 50, 26, "#FF8A3D", 6),
    front: R(0, 164, 640, 56, "#8B5CFF", 0) + R(0, 160, 640, 14, "#FFF3D6", 4, "#FF4FA3") + N(R(0, 196, 640, 24, "#6F42E0", 0)) +
      // cốc + hơi
      P("M70 160l6-34h36l6 34z", "#fff", "#FF4FA3") + L("M118 134q16 2 8 16", 4) + R(66, 156, 62, 8, "#FFB36B", 4) +
      `<g class="a-steam" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M86 118q-8-10 0-18"/></g><g class="a-steam d2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M102 118q-8-10 0-18"/></g>` +
      // chuông bánh
      P("M500 160a40 36 0 0 1 80 0z", "#CFEFFF", "#8B5CFF", 'fill-opacity=".8"') + R(494, 156, 92, 8, "#FFF3D6", 4) + C(540, 122, 6, "#FF4FA3") +
      R(512, 140, 56, 16, "#FFB36B", 5) + R(512, 134, 56, 8, "#FF4FA3", 4) + R(596, 134, 26, 28, "#fff", 6) + L("M596 144h26", 3),
  },
  "new-friend": {
    defs: grad("w", "#BFE4FF", "#EAF6FF"),
    back: R(0, 0, 640, 190, "url(#w)", 0) + N(C(560, 40, 24, "#FFE14A")) + cloud(60, 28, 1) + cloud(420, 16, 0.8, "d2") + cloud(240, 56, 0.6, "d3") +
      // toà trường
      R(24, 70, 190, 110, "#FFD8A8", 6, "#3E9BFF") + P("M14 74l105-44 105 44z", "#FF6B6B", "#3E9BFF") + R(104, 82, 30, 30, "#fff", 15) + L("M119 90v14l8 4", 3) +
      R(44, 100, 36, 34, "#9ED8FF", 4) + R(158, 100, 36, 34, "#9ED8FF", 4) + R(104, 130, 30, 50, "#8B5CFF", 4),
    mid: tree(560, 96, 1, "#4CD08A", "#1FC58E") + tree(440, 112, 0.7, "#6EE0A0", "#1FC58E") +
      // cột cờ
      L("M262 180V70", 5) + P("M264 72h48l-10 14 10 14h-48z", "#FF4FA3", "#3E9BFF"),
    front: N(R(0, 170, 640, 50, "#6EDC9A", 0)) + L("M0 172H640", 4) + N(P("M0 196q320-18 640 0V220H0z", "#4CC783")) +
      // cổng + hàng rào
      R(380, 140, 8, 40, "#fff", 2) + R(396, 140, 8, 40, "#fff", 2) + R(412, 140, 8, 40, "#fff", 2) + R(372, 150, 56, 7, "#3E9BFF", 3) + R(372, 166, 56, 7, "#3E9BFF", 3) +
      // balo + hoa
      R(150, 160, 36, 42, "#FFB300", 12, "#3E9BFF") + R(158, 176, 20, 14, "#FF4FA3", 5) +
      [60, 96, 480, 520, 580].map((x, i) => L(`M${x} 214v-22`, 3, "#1B8A5A") + C(x, 188, 8, ["#FF4FA3", "#FFE14A"][i % 2], "")).join("") + spark(250, 120, 8, "#FFE14A") + spark(430, 80, 6, "#fff", "d2"),
  },
  "lost-toy": {
    defs: grad("w", "#A8EBD0", "#E8FBF1"),
    back: R(0, 0, 640, 190, "url(#w)", 0) + N(C(70, 46, 22, "#FFF27A")) + cloud(180, 30, 0.9, "d2") + cloud(470, 22, 1) + cloud(580, 70, 0.55, "d3") +
      P("M-20 150q120-90 250 0z", "#7BE0B0", "#1FC58E") + P("M360 160q130-110 300 0z", "#5FD3A0", "#1FC58E"),
    mid: tree(100, 100, 1.05, "#33C98C", "#0E9A6A") + tree(560, 104, 0.9, "#33C98C", "#0E9A6A") +
      // xích đu
      L("M450 66V168M520 66V168M450 70H520", 5) + L("M470 70v62M500 70v62", 3) + R(462, 130, 46, 8, "#FFB300", 3) +
      // bóng bay
      `<g class="a-float">${L("M210 130q-6 26 4 54", 3)}${C(210, 112, 20, "#FF4FA3", "#8B5CFF")}${N(C(204, 104, 5, "#fff"))}</g><g class="a-float d2">${L("M250 124q8 24-2 56", 3)}${C(252, 106, 17, "#FFE14A", "#FF8A3D")}</g>`,
    front: N(R(0, 168, 640, 52, "#4CC783", 0)) + L("M0 170H640", 4) + N(P("M0 200q320-20 640 0V220H0z", "#38B572")) +
      // ghế băng
      R(150, 150, 74, 10, "#FFB300", 3, "#1FC58E") + R(150, 130, 74, 8, "#FFB300", 3) + L("M158 160v24M216 160v24", 5) +
      // diều + hoa
      P("M60 140l22-26 22 26-22 30z", "#8B5CFF", "#FF4FA3") + L("M82 114V170M60 140H104", 3, "#FFE14A") +
      [290, 360, 600].map((x, i) => L(`M${x} 216v-18`, 3, "#1B8A5A") + C(x, 192, 7, ["#FF4FA3", "#FFE14A", "#fff"][i], "")).join(""),
  },
  "shop-clothes": {
    defs: grad("w", "#FFE0EE", "#FFF4FA"),
    back: R(0, 0, 640, 184, "url(#w)", 0) + N(R(0, 124, 640, 60, "#FFC6DE", 0)) + L("M0 124H640", 4) +
      // cửa sổ vitrin
      R(26, 22, 120, 90, "#CFE9FF", 8, "#8B5CFF") + L("M26 66H146M86 22V112", 3) + N(P("M44 100l22-38", "none", "", 'stroke="#fff" stroke-width="5"')) +
      // biển
      R(480, 24, 130, 36, "#FFE14A", 10, "#8B5CFF") + L("M498 42h40M550 42h40", 5, "#FF4FA3") +
      L("M494 0v24M596 0v24", 3) + spark(430, 50, 9, "#8B5CFF") + spark(190, 40, 7, "#FF4FA3", "d2"),
    mid:
      // thanh treo áo
      L("M440 98H612", 6, "#8B5CFF") + L("M452 98v70M600 98v70", 5) +
      [468, 500, 532, 564].map((x, i) => L(`M${x} 98v8`, 3) + P(`M${x - 14} 106l14-8 14 8-4 40h-20z`, ["#FFE14A", "#8B5CFF", "#3E9BFF", "#D7FF3F"][i], "")).join("") +
      // ma-nơ-canh
      P("M170 94q22-6 44 0l-4 44h-36z", "#fff", "#FF4FA3") + C(192, 80, 11, "#fff") + L("M192 138v36M170 174h44", 5) + L("M170 94l-8 26M214 94l8 26", 5),
    front: R(0, 170, 640, 50, "#FF5FA8", 0) + R(0, 164, 640, 12, "#FFF3D6", 4, "#8B5CFF") +
      // túi mua sắm
      P("M80 164l4-46h46l4 46z", "#8B5CFF", "#FF4FA3") + L("M96 118q10-18 22 0", 4) + R(92, 134, 30, 12, "#D7FF3F", 4) +
      P("M136 164l2-34h34l2 34z", "#FFE14A", "#FF4FA3") + L("M146 130q8-12 16 0", 4) +
      // hộp quà
      R(470, 134, 52, 32, "#3E9BFF", 6, "#FF4FA3") + R(490, 134, 12, 32, "#FFE14A", 2) + L("M496 134q-14-16-6-20t6 20q14-16 6-20t-6 20", 3),
  },
  "ask-way": {
    defs: grad("w", "#FFD9B0", "#FFF3E0"),
    back: R(0, 0, 640, 186, "url(#w)", 0) + N(C(540, 44, 22, "#FFF27A")) + cloud(80, 26, 0.9) + cloud(380, 40, 0.7, "d2") +
      // toà nhà
      R(20, 56, 70, 130, "#FF8A3D", 4, "#8B5CFF") + R(100, 84, 58, 102, "#3E9BFF", 4, "#FF8A3D") + R(480, 70, 64, 116, "#FFE14A", 4, "#8B5CFF") + R(556, 96, 70, 90, "#FF4FA3", 4, "#8B5CFF") +
      [[34, 70], [58, 70], [34, 100], [58, 100], [112, 100], [134, 100], [112, 130], [134, 130], [492, 86], [516, 86], [492, 118], [516, 118], [572, 112], [596, 112]].map(([x, y]) => N(R(x, y, 16, 20, "#FFF6D8", 3))).join(""),
    mid:
      // cột biển chỉ đường
      L("M214 186V50", 6) + P("M216 56h66l14 14-14 14h-66z", "#FF4FA3", "#8B5CFF") + P("M212 92h-62l-14 14 14 14h62z", "#2F6BFF", "#FF8A3D") +
      L("M226 70h40M168 106h30", 4, "#fff") + C(214, 46, 8, "#D7FF3F") +
      // đèn giao thông
      L("M420 186V80", 6) + R(404, 36, 34, 56, "#2B2457", 8, "#FF4FA3") + N(C(421, 50, 7, "#FF5A5A")) + N(C(421, 64, 7, "#FFE14A")) + `<g class="a-glow" stroke="none">${C(421, 78, 7, "#4CD08A")}</g>`,
    front: R(0, 168, 640, 52, "#6B6591", 0) + N(R(0, 168, 640, 8, "#CFC6E8", 0)) + L("M0 168H640", 4) +
      // vạch qua đường
      [300, 340, 380, 420, 460].map((x) => N(R(x - 80, 190, 24, 18, "#fff", 3))).join("") + N(R(0, 212, 640, 8, "#4B4570", 0)) + spark(600, 60, 7, "#fff", "d2"),
  },
  "pet-shop": {
    defs: grad("w", "#CFF6F4", "#F0FFFE"),
    back: R(0, 0, 640, 186, "url(#w)", 0) + N(R(0, 126, 640, 60, "#9CE6E3", 0)) + L("M0 126H640", 4) +
      // kệ
      R(20, 70, 124, 8, "#C98A5A", 3, "#22C7C7") + R(20, 120, 124, 8, "#C98A5A", 3) + R(32, 46, 28, 24, "#FF5A5A", 6) + R(70, 40, 28, 30, "#FFE14A", 6) + R(108, 50, 26, 20, "#FF4FA3", 6) +
      R(34, 96, 36, 24, "#8B5CFF", 6) + R(86, 92, 40, 28, "#3E9BFF", 6) + L("M44 108h16M98 106h18", 3, "#fff") +
      // biển cửa hàng
      R(470, 18, 140, 34, "#FF4FA3", 10, "#22C7C7") + C(500, 35, 9, "#FFE14A") + N(L("M520 35h70", 5, "#fff")),
    mid:
      // bể cá
      R(450, 78, 160, 88, "#8EE0FF", 10, "#22C7C7") + N(R(454, 118, 152, 44, "#4CB8F0", 4)) + N(R(454, 150, 152, 12, "#FFE9A8", 4)) +
      `<g class="a-float"><path d="M486 112q14-12 28 0-14 12-28 0zM514 112l10-8v16z" fill="#FF8A3D"/></g><g class="a-float d2"><path d="M552 130q12-10 24 0-12 10-24 0zM576 130l9-7v14z" fill="#FFE14A"/></g>` +
      `<g class="a-bub" fill="none" stroke="#fff" stroke-width="2.5"><circle cx="540" cy="100" r="4"/><circle cx="548" cy="90" r="3"/></g><g class="a-bub d2" fill="none" stroke="#fff" stroke-width="2.5"><circle cx="500" cy="104" r="3"/></g>` +
      // lồng chim
      L("M200 40v22", 3) + P("M176 130q0-68 24-68t24 68z", "#FFF3D6", "#22C7C7", 'fill-opacity=".6"') + L("M200 62v68M188 68v62M212 68v62", 2.5) + R(172, 130, 56, 8, "#C98A5A", 4) + N(C(200, 118, 9, "#FFE14A")),
    front: R(0, 170, 640, 50, "#22C7C7", 0) + R(0, 164, 640, 12, "#FFF3D6", 4, "#FF4FA3") +
      // bát thú + xương
      P("M70 164q0-20 20-20h30q20 0 20 20z", "#FF5A5A", "#FF4FA3") + N(C(92, 150, 6, "#8B5A2B") + C(106, 148, 6, "#8B5A2B") + C(118, 150, 6, "#8B5A2B")) +
      // dấu chân
      [[330, 190], [366, 200], [402, 190]].map(([x, y]) => `<g class="a-twinkle" stroke="none" fill="#FFF3D6"><ellipse cx="${x}" cy="${y}" rx="8" ry="6.5"/>${[-8, -3, 3, 8].map((d, j) => `<circle cx="${x + d * 1.2}" cy="${y - 10 + (j % 3 ? 0 : -2)}" r="3"/>`).join("")}</g>`).join(""),
  },
  "school-lunch": {
    defs: grad("w", "#FFF0BD", "#FFFBE8"),
    back: R(0, 0, 640, 182, "url(#w)", 0) + N(R(0, 110, 640, 72, "#FFE08A", 0)) + L("M0 110H640", 4) +
      // đèn
      L("M120 0V30M520 0V30", 4) + P("M96 54q0-24 24-24t24 24z", "#8B5CFF", "#FFC83D") + P("M496 54q0-24 24-24t24 24z", "#FF4FA3", "#FFC83D") +
      `<g class="a-glow" stroke="none"><ellipse cx="120" cy="62" rx="26" ry="8" fill="#FFF6B0" opacity=".8"/></g><g class="a-glow d2" stroke="none"><ellipse cx="520" cy="62" rx="26" ry="8" fill="#FFF6B0" opacity=".8"/></g>` +
      // bảng thực đơn
      R(20, 40, 96, 60, "#2B7A5A", 6, "#FFC83D") + L("M32 58h40M32 74h60M32 88h30", 4, "#fff") + N(C(100, 56, 5, "#FF4FA3")) +
      // đồng hồ
      C(584, 76, 22, "#fff", "#FFC83D") + L("M584 76V62M584 76l10 6", 3.5),
    mid:
      // bàn ăn xa
      R(440, 118, 100, 8, "#C98A5A", 3) + L("M452 126v40M528 126v40", 5) + R(556, 126, 26, 10, "#8B5CFF", 3) + R(30, 120, 80, 8, "#C98A5A", 3) + L("M42 128v38M98 128v38", 5) +
      // bình nước
      R(150, 100, 24, 36, "#9ED8FF", 8) + R(154, 114, 16, 18, "#4CB8F0", 4),
    front: R(0, 166, 640, 54, "#FFC83D", 0) + R(0, 160, 640, 14, "#FFF3D6", 4, "#FF4FA3") + N(R(0, 196, 640, 24, "#E8AA20", 0)) +
      // khay cơm
      R(64, 140, 90, 22, "#8B5CFF", 8, "#FF4FA3") + N(R(72, 144, 34, 12, "#FFF3D6", 4)) + N(R(110, 144, 36, 12, "#4CD08A", 4)) + N(C(90, 150, 4, "#FF8A3D")) +
      // táo + sữa
      C(480, 146, 15, "#FF5A5A", "#8B5CFF") + L("M480 132q2-8 8-10", 3) + N(P("M486 122q10-4 12 4-8 4-12-4z", "#4CD08A")) + R(520, 120, 30, 42, "#fff", 6, "#FF4FA3") + R(520, 120, 30, 14, "#3E9BFF", 4) +
      R(570, 132, 40, 30, "#FF8A3D", 8, "#8B5CFF") + L("M578 132q12-14 24 0", 3) + spark(300, 150, 7, "#fff", "d2"),
  },
  "rainy-day": {
    defs: grad("w", "#9BA9D8", "#CBD5F2"),
    back: R(0, 0, 640, 190, "url(#w)", 0) +
      // mây xám
      `<g class="a-drift">${P("M20 70a26 26 0 0 1 14-48 34 34 0 0 1 64-8 28 28 0 0 1 24 56z", "#E6EBFA", "#5B7BFF")}</g><g class="a-drift d2">${P("M440 52a22 22 0 0 1 12-40 30 30 0 0 1 56-6 26 26 0 0 1 20 46z", "#D6DDF4", "#5B7BFF")}</g>` +
      `<g class="a-drift d3">${P("M250 40a16 16 0 0 1 8-30 22 22 0 0 1 42-2 18 18 0 0 1 12 32z", "#F2F5FF", "")}</g>` +
      // khung cửa sổ
      R(10, 8, 620, 176, "none", 14) + L("M320 8V184", 8) + L("M10 96H630", 6) +
      // mưa
      `<g class="a-rain" stroke="#E8F4FF" stroke-width="3" stroke-linecap="round" opacity=".9">${[40, 110, 170, 240, 400, 470, 540, 600].map((x, i) => rainLine(x, 20 + ((i * 37) % 60))).join("")}</g>` +
      `<g class="a-rain d2" stroke="#E8F4FF" stroke-width="3" stroke-linecap="round" opacity=".9">${[70, 140, 210, 270, 430, 500, 570, 620].map((x, i) => rainLine(x, 60 + ((i * 29) % 70))).join("")}</g>`,
    mid:
      // giọt trên kính
      [[60, 120, 7], [150, 150, 9], [210, 110, 6], [430, 130, 8], [520, 150, 7], [590, 118, 6]].map(([x, y, r]) => `<g class="a-drip">${N(`<path d="M${x} ${y - r * 1.6}q${r} ${r * 1.4} ${r} ${r * 2.2}a${r} ${r} 0 0 1-${r * 2} 0q0-${r * 0.8} ${r}-${r * 2.2}z" fill="#D8ECFF" opacity=".85"/>`)}</g>`).join("") +
      // đèn lồng cửa
      L("M580 8V40", 3) + P("M566 56q0-16 14-16t14 16z", "#FFE14A", "#FF4FA3"),
    front: R(0, 166, 640, 54, "#4B5DB8", 0) + R(0, 160, 640, 14, "#E6EBFA", 4, "#FF4FA3") +
      // ô dù + bốt + chậu
      P("M60 160a50 44 0 0 1 100 0z", "#FFE14A", "#FF4FA3") + L("M110 120V164q0 10 -10 10", 4) + N(C(110, 116, 5, "#FF4FA3")) +
      P("M470 164v-30h26v30z", "#FF5A5A", "#8B5CFF") + P("M500 164v-30h26v30z", "#3E9BFF", "#8B5CFF") +
      R(560, 130, 44, 32, "#FF8A3D", 6, "#8B5CFF") + N(C(574, 118, 10, "#4CD08A") + C(592, 114, 12, "#6EE0A0")) +
      `<g class="a-twinkle" fill="none" stroke="#fff" stroke-width="3" opacity=".8"><ellipse cx="330" cy="204" rx="26" ry="5"/></g><g class="a-twinkle d2" fill="none" stroke="#fff" stroke-width="3" opacity=".8"><ellipse cx="400" cy="196" rx="18" ry="4"/></g>`,
  },
  buddy: {
    defs: grad("w", "#E4D9FF", "#F6F1FF"),
    back: R(0, 0, 640, 190, "url(#w)", 0) + cloud(40, 60, 0.9) + cloud(500, 40, 1, "d2") +
      spark(120, 40, 10, "#FF4FA3") + spark(210, 100, 7, "#D7FF3F", "d2") + spark(470, 100, 8, "#FFE14A", "d3") + spark(580, 130, 10, "#8B5CFF") + spark(40, 140, 7, "#FFE14A", "d2"),
    mid:
      // bong bóng thoại
      `<g class="a-float">${P("M70 70h96a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14h-60l-20 16v-16h-16a14 14 0 0 1-14-14V84a14 14 0 0 1 14-14z", "#fff", "#8B5CFF")}${N(C(98, 96, 5, I) + C(118, 96, 5, I) + C(138, 96, 5, I))}</g>` +
      `<g class="a-float d2">${P("M470 52h104a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14h-14v16l-20-16h-70a14 14 0 0 1-14-14V66a14 14 0 0 1 14-14z", "#D7FF3F", "#FF4FA3")}${L("M486 70h72M486 84h44", 4)}</g>`,
    front: R(0, 170, 640, 50, "#8B5CFF", 0) + R(0, 164, 640, 12, "#D7FF3F", 4, "#FF4FA3") +
      C(80, 160, 14, "#FF4FA3", "#1B1442") + C(560, 156, 12, "#FFE14A", "#FF4FA3") + R(380, 140, 40, 28, "#3E9BFF", 6, "#FF4FA3") + R(396, 140, 8, 28, "#fff", 2),
  },
  "cyber-fox": {   // Tin học 10: màn hình + mạch điện, tông tím-cyan (chỉ bản nền; Cyber Fox không nằm trong lưới bạn Ngoại Ngữ)
    defs: grad("w", "#D9CCFF", "#F1EBFF"),
    back: R(0, 0, 640, 190, "url(#w)", 0) + cloud(60, 50, 0.8) + spark(130, 120, 9, "#5FF3FF") + spark(520, 60, 8, "#FF4FA3", "d2") + spark(580, 130, 9, "#5FF3FF", "d3") +
      L("M20 150H80V110H140", 4, "#9B5CFF") + L("M620 150H560V100H500", 4, "#9B5CFF") + N(C(140, 110, 6, "#5FF3FF") + C(500, 100, 6, "#5FF3FF")),
    mid: `<g class="a-float">${P("M60 40h110a12 12 0 0 1 12 12v60a12 12 0 0 1-12 12H60a12 12 0 0 1-12-12V52a12 12 0 0 1 12-12z", "#1D0F3A", "#8B5CFF")}${L("M66 62h40M66 80h70M66 98h28", 4, "#5FF3FF")}</g>` +
      `<g class="a-float d2">${P("M470 40h100a12 12 0 0 1 12 12v50a12 12 0 0 1-12 12H470a12 12 0 0 1-12-12V52a12 12 0 0 1 12-12z", "#fff", "#FF4FA3")}${L("M476 56l16 14-16 14M504 86h40", 4, "#8B5CFF")}</g>`,
    front: R(0, 170, 640, 50, "#6B3FD6", 0) + R(0, 164, 640, 12, "#5FF3FF", 4, "#FF4FA3") + R(60, 140, 90, 26, "#1D0F3A", 6, "#8B5CFF") + N(R(68, 148, 74, 4, "#5FF3FF", 2) + R(68, 156, 40, 4, "#fff", 2)) +
      C(560, 156, 12, "#FFE14A", "#FF4FA3") + R(400, 142, 44, 24, "#5FF3FF", 6, "#8B5CFF"),
  },
};
Object.assign(SCENES, require("./rp-bg-th10")({ R, C, P, L, N, cloud, spark, grad }));   // 5 bạn Tin học 10 còn lại

function svg(id) {
  const s = SCENES[id];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" preserveAspectRatio="xMidYMid slice" class="rpbg" aria-hidden="true" focusable="false">
<defs>${s.defs}</defs>
<g class="rpbg-back" stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${s.back}</g>
<g class="rpbg-mid" stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${s.mid}</g>
<g class="rpbg-front" stroke="${I}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${s.front}</g>
</svg>\n`;
}

fs.mkdirSync(OUT, { recursive: true });
const scen = JSON.parse(fs.readFileSync(path.join(__dirname, "../../landing/ngoaingu/data/roleplay/groups.json"), "utf8")).variants;
const miss = scen.filter((i) => !SCENES[i]);
if (miss.length) { console.error("Thiếu nền:", miss.join(",")); process.exit(1); }
Object.keys(SCENES).forEach((id) => {
  const t = svg(id).replace(/(\d+\.\d{2})\d+/g, "$1");
  fs.writeFileSync(path.join(OUT, `bg-${id}.svg`), t);
  console.log(`  bg-${id}.svg ${(t.length / 1024).toFixed(1)}KB`);
});
console.log("✓ rp-bg:", Object.keys(SCENES).length, "tệp SVG →", OUT);
