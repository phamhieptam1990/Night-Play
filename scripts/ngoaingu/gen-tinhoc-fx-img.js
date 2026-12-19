/* Sinh ảnh mẫu cho widget slidefx (pixel hoá / nén / dpi): engine/img/scene/fx/scene.svg (phong cảnh 320x240), flyer.svg (tờ rơi 4x6 inch).
   Chạy: node scripts/ngoaingu/gen-tinhoc-fx-img.js */
const fs = require("fs"), path = require("path");
const D = path.join(__dirname, "../../landing/tinhoc/engine/img/scene/fx");
fs.mkdirSync(D, { recursive: true });
const scene = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d7be0"/><stop offset=".7" stop-color="#ffb26b"/><stop offset="1" stop-color="#ffd98a"/></linearGradient></defs>
<rect width="320" height="240" fill="url(#s)"/>
<circle cx="236" cy="88" r="34" fill="#fff4b8"/><circle cx="236" cy="88" r="24" fill="#ffc93c"/>
<ellipse cx="76" cy="56" rx="38" ry="12" fill="#fff" opacity=".9"/><ellipse cx="98" cy="48" rx="26" ry="11" fill="#fff" opacity=".9"/>
<path d="M0 170 L70 100 L130 160 L190 90 L260 165 L320 120 V240 H0Z" fill="#5d4aa8"/>
<path d="M0 190 Q80 140 160 185 T320 170 V240 H0Z" fill="#2f9e6b"/>
<rect x="64" y="152" width="84" height="60" fill="#e8553d"/><path d="M54 154 L106 112 L158 154Z" fill="#7a2a1f"/>
<rect x="92" y="178" width="26" height="34" fill="#ffd98a"/><rect x="74" y="166" width="14" height="14" fill="#8ee0ff"/><rect x="124" y="166" width="14" height="14" fill="#8ee0ff"/>
<rect x="228" y="158" width="10" height="46" fill="#6b3f1d"/><circle cx="233" cy="146" r="28" fill="#1f7a4d"/><circle cx="220" cy="156" r="16" fill="#2fa56a"/>
<rect x="0" y="206" width="320" height="34" fill="#237a52"/><path d="M96 240 L106 212 L116 240Z" fill="#f3d9a6"/>
</svg>
`;
const flyer = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360" width="960" height="1440">
<rect width="240" height="360" fill="#fff8e7"/><rect x="0" y="0" width="240" height="14" fill="#e8553d"/>
<text x="12" y="52" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="30" fill="#1b2a4a">HỘI CHỢ</text>
<text x="12" y="86" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="30" fill="#e8553d">SÁCH XUÂN</text>
<rect x="12" y="102" width="216" height="3" fill="#1b2a4a"/>
<circle cx="170" cy="160" r="40" fill="#ffc93c"/><path d="M130 200 L170 150 L214 200Z" fill="#2f9e6b"/>
<text x="12" y="250" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#1b2a4a">Sân trường, 8:00 – 17:00</text>
<text x="12" y="270" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#1b2a4a">Miễn phí vào cửa cho học sinh</text>
<rect x="12" y="294" width="96" height="32" rx="6" fill="#1b2a4a"/>
<text x="26" y="316" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="14" fill="#fff">ĐĂNG KÍ</text>
</svg>
`;
fs.writeFileSync(path.join(D, "scene.svg"), scene);
fs.writeFileSync(path.join(D, "flyer.svg"), flyer);
console.log("đã sinh 2 ảnh slidefx");
