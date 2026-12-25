/* Hình SVG tự vẽ dùng cho build.js: logo, con tôm, bao tôm cắt lớp, dùng lại icon.js cho biểu tượng. */
"use strict";
const B = require("./hinh-bao.js");

const { icon } = require("./icon.js");

/* Logo tròn vẽ lại theo biển: tôm đỏ ôm bên trái, chữ HH, sóng xanh, "HUY HOÀNG" */
function logo() {
  const dot = [[70, 79, 33, 17, -52], [53, 102, 25, 16, -76], [47, 124, 22, 15, 84], [50, 144, 20, 13, 62], [59, 160, 17, 11, 40]];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" role="img" aria-label="Logo Trại Tôm Giống Huy Hoàng">' +
    '<circle cx="110" cy="110" r="108" fill="#f6e7a6"/><circle cx="110" cy="110" r="101" fill="#fff6cc" stroke="#b8902a" stroke-width="2"/>' +
    '<g fill="#cf2a1c">' + dot.map(d => '<ellipse cx="' + d[0] + '" cy="' + d[1] + '" rx="' + d[2] + '" ry="' + d[3] + '" transform="rotate(' + d[4] + " " + d[0] + " " + d[1] + ')" stroke="#fff6cc" stroke-width="3"/>').join("") +
    '<path d="M55 76C62 40 94 19 137 17c-16 9-24 18-26 27-3 15-20 30-43 37Z"/>' +
    '<path d="M62 166c10 12 26 14 40 8-5-4-7-8-6-12-8 3-16 2-22-4Z"/></g>' +
    '<circle cx="104" cy="35" r="4" fill="#fff6cc"/><circle cx="104" cy="35" r="2.300" fill="#231a12"/>' +
    '<g fill="none" stroke="#cf2a1c" stroke-width="2.200" stroke-linecap="round"><path d="M80 70c14-2 26 2 34 10M74 84c14-2 26 3 33 12M71 99c11-1 21 4 27 11"/><path d="M118 20c24-9 46-3 58 9"/></g>' +
    '<path id="vong" d="M114 39C154 38 188 72 190 122" fill="none"/>' +
    '<text font-family="Georgia,\'Times New Roman\',serif" font-weight="700" font-size="17" letter-spacing=".5" fill="#a8231a"><textPath href="#vong" startOffset="12">HUY HOÀNG</textPath></text>' +
    '<g stroke-width="9" fill="none"><path stroke="#24357e" d="M112 78v38M112 97h22M134 78v38"/><path stroke="#cf2a1c" d="M140 88v38M140 107h22M162 88v38"/></g>' +
    '<path d="M108 120c-10-22 6-48 40-52" fill="none" stroke="#cf2a1c" stroke-width="4" stroke-linecap="round"/>' +
    '<g fill="#24357e"><path d="M71 176c34 4 46-22 78-30 18-5 35-3 50-6-4 9-8 13-8 13-44 2-54 36-120 23Z"/>' +
    '<path d="M86 191c36-1 52-27 100-27-6 9-13 16-13 16-30 2-45 30-87 11Z"/>' +
    '<path d="M94 150c13-4 23-12 38-17 24-8 46-6 72-9l-1 8c-44 0-59 7-77 16-12 5-22 5-32 2Z"/>' +
    '<path d="M97 140c-7-10-3-22 8-26-7 9-3 17 3 21Zm17-4c-6-9-1-20 9-23-7 8-4 15 1 19Z"/></g></svg>';
}

/* Tôm càng xanh nhìn ngang, đầu quay phải. Khung 400x220, màu đổi qua tham số. */
function tom(c = {}) {
  const m = c.than || "var(--tom-than)", d = c.dam || "var(--tom-dam)", k = c.cang || "var(--tom-cang)", r = c.rau || "var(--tom-rau)";
  const dot = [[222, 104, 27, 34, 8], [188, 101, 25, 33, -4], [156, 105, 22, 29, -16], [128, 116, 19, 24, -30], [105, 132, 16, 19, -45]];
  return '<g fill="none" stroke="' + r + '" stroke-width="1.800" stroke-linecap="round" opacity=".8"><path d="M300 86C318 30 236 4 96 22"/><path d="M304 90c40-44 70-52 92-48"/></g>' +
    '<g stroke="' + d + '" stroke-width="5" fill="none" stroke-linecap="round"><path d="M250 126l-6 34 14 22M232 128l-18 34 4 26M268 122l12 30 20 16"/><path d="M196 130l-14 24M170 132l-18 20M144 140l-20 16"/></g>' +
    '<g stroke="' + k + '" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8" d="M262 122l52 36 46-4"/><path stroke-width="5" d="M360 154l32-12M360 154l30 8"/>' +
    '<path stroke-width="6" opacity=".7" d="M246 126l38 56 48 8 34-6M332 190l30 6"/></g>' +
    '<path d="M92 140c-30 2-52 16-64 34 24 0 44-4 58-10l-20 30c22-6 38-20 46-38Z" fill="' + d + '"/>' +
    dot.map((e, i) => '<ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '" transform="rotate(' + e[4] + " " + e[0] + " " + e[1] + ')" fill="' + (i % 2 ? d : m) + '"/>').join("") +
    '<path d="M224 74c34-12 70-6 90 10l58-22c-18 20-40 34-58 38-6 26-36 40-74 36-20-14-28-44-16-62Z" fill="' + m + '"/>' +
    '<path d="M318 84l6-9 3 7 8-9 2 8 8-8 1 7" fill="none" stroke="' + m + '" stroke-width="3"/>' +
    '<path d="M250 80c-10 20-8 46 6 62" fill="none" stroke="' + d + '" stroke-width="3"/><circle cx="305" cy="93" r="8" fill="var(--muc)"/><circle cx="308" cy="90" r="2.200" fill="var(--trang)"/>';
}
const tomSvg = (cls, c) => '<svg class="' + cls + '" viewBox="0 0 400 220" aria-hidden="true" focusable="false">' + tom(c) + "</svg>";

const VANG = { than: "var(--nhan)", dam: "color-mix(in srgb, var(--nhan) 68%, var(--sau))", cang: "var(--nhan)", rau: "var(--trang)" }, DO = { than: "var(--do-nhat)", dam: "var(--do-tom)", cang: "var(--do-nhat)", rau: "var(--do-phan)" };
const conTom = (x, y, s, quay, mau) => '<g transform="translate(' + x + " " + y + ") rotate(" + quay + ") scale(" + s + ') translate(-200 -110)">' + tom(mau || VANG) + "</g>";

/* Thau nước xoáy: con khoẻ bám mép, con yếu (đỏ) trôi vào giữa */
function thau() {
  const khoe = [0, 52, 104, 150, 208, 262, 310].map(g => {
    const r = g * Math.PI / 180;
    return conTom(Math.round(250 + 172 * Math.cos(r)), Math.round(250 + 172 * Math.sin(r)), .23, g - 90);
  }).join("");
  return '<svg viewBox="0 0 500 500" role="img" aria-label="Thử ở nhà: xoáy nước trong thau, tôm khoẻ bám ở mép, tôm yếu bị cuốn vào giữa">' +
    '<circle cx="250" cy="250" r="240" class="mep"/><circle cx="250" cy="250" r="220" class="long"/>' +
    '<g class="xoay"><path d="M250 126a124 124 0 1 1-117 82"/><path d="M250 170a80 80 0 1 1-76 54"/><path d="M250 212a38 38 0 1 1-36 26"/></g>' +
    khoe + conTom(232, 262, .17, 40, DO) + conTom(276, 240, .15, 200, DO) + "</svg>";
}

/* Bao tôm cắt lớp (trang Vận chuyển): nước 1/3 có tôm, oxy 2/3, đá ngoài bao; số 1–4 khớp các bước trong css/van-chuyen.css */
function baoTom() {
  const ca = [[132, 432, .21, -10], [214, 466, .18, 14], [288, 424, .22, 170], [318, 478, .16, 196], [178, 496, .15, -4], [238, 410, .16, -22], [120, 480, .14, 160]];
  const da = [[70, 528, 54, 44, -9], [142, 538, 62, 42, 5], [232, 530, 56, 46, -4], [312, 536, 58, 42, 10]];
  const moc = (n, x, y) => '<g class="so" data-phan="' + n + '"><circle cx="' + x + '" cy="' + y + '" r="23"/><text x="' + x + '" y="' + (y + 8) + '">' + n + "</text></g>";
  return '<svg class="bao" viewBox="0 0 440 600" role="img" aria-label="Bao tôm cắt lớp: một phần ba nước có tôm con ở dưới, hai phần ba oxy ở trên, bao nylon hai lớp, góc đáy bo tròn, có đá giữ mát bên ngoài">' +
    '<defs><clipPath id="trong-bao"><path d="' + B.THAN + '"/></clipPath></defs>' +
    '<g data-phan="4" class="da"><path d="M36 540h368l-16 52H52Z"/><g class="vien">' +
    da.map(d => '<rect x="' + d[0] + '" y="' + d[1] + '" width="' + d[2] + '" height="' + d[3] + '" rx="8" transform="rotate(' + d[4] + " " + (d[0] + d[2] / 2) + " " + (d[1] + d[3] / 2) + ')"/>').join("") + "</g></g>" +
    '<g data-phan="2" class="oxy"><path d="M0 0H440V386H0Z" clip-path="url(#trong-bao)"/><g class="bot">' +
    [[150, 208, 9], [268, 182, 6], [304, 270, 11], [128, 300, 5], [216, 252, 7]].map(c => '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"/>').join("") + "</g></g>" +
    '<g data-phan="1" class="nuoc"><path d="M0 386c60-12 110 12 176 0s118-10 176 0 66 4 88 0v214H0Z" clip-path="url(#trong-bao)"/></g>' +
    '<g data-phan="3" class="ca">' + ca.map(c => conTom(...c)).join("") + "</g>" +
    B.vo() + moc(2, 220, 214) + moc(1, 394, 390) + moc(3, 46, 424) + moc(4, 220, 568) + "</svg>";
}

/* Bao tôm nổi trên mặt ao trước khi thả: cùng kiểu bao, chìm một nửa */
function aoTha() {
  const ca = [[150, 430, .2, -8], [220, 462, .18, 12], [290, 424, .21, 172], [320, 470, .16, 195], [190, 396, .15, -20]];
  return '<svg class="mat-ao" viewBox="0 0 1440 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<path class="nuoc1" d="M0 190c180-16 300 16 480 0s300-16 480 0 300 16 480 0v170H0Z"/>' +
    '<g transform="translate(568 -26) scale(.69)"><path class="khi" d="' + B.THAN + '"/>' + ca.map(c => conTom(...c)).join("") + B.vo() +
    '<path class="ngap" d="M30 332c70 16 120-14 190 0s126-14 190 0v200H30Z"/><path class="muc" d="M-60 332c80-18 150 14 280 0s190-14 280 0"/></g>' +
    '<path class="nuoc2" d="M0 318c180-14 300 14 480 0s300-14 480 0 300 14 480 0v42H0Z"/><path class="song" d="M150 240h200M1070 260h220M390 296h150M930 302h110"/></svg>';
}

module.exports = { icon, logo, tom, tomSvg, conTom, baoTom, thau, aoTha };
