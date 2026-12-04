// Kính râm cho gen-rp-mascot.js (phong cách mềm): gọng đậm cùng tông viền, mắt kính gradient tối + 2 vệt sáng,
// tia sáng lướt (.rpm-glint, cắt theo hình mắt kính bằng clipPath), lông mày (.rpm-brow) chỉ hiện khi "nghĩ"; .rpm-rim = viền sáng mảnh quanh gọng (chỉ bật ở giao diện tối).
// Thanh gọng chạy tới x 56/200 để nằm DƯỚI cốc tai nghe (cốc vẽ sau), không chồng lên cốc.
const LENS = {
  aviator: (x) => `M${x - 22} 104c0-5 6-8 22-8s22 3 22 8c0 13-8 24-21 24s-23-11-23-24z`,
  round: (x) => `M${x - 17} 114a17 17 0 1 0 34 0a17 17 0 1 0-34 0z`,
  square: (x) => `M${x - 17} 102h34a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6h-34a6 6 0 0 1-6-6v-13a6 6 0 0 1 6-6z`, // nhỏ hơn bản đầu ~12%
};
const BRIDGE = { aviator: "M124 104q4-5 8 0M104 96h48", round: "M119 110q9-7 18 0", square: "M127 106q1-4 2 0" };

module.exports = function shades(kind, k, g) {
  const L = LENS[kind];
  const lens = L(102) + L(154);
  const arm = kind === "round" ? "M85 112L56 104M171 112L200 104" : "M80 106L56 104M176 106L200 104";
  return `<clipPath id="${g}c"><path d="${lens}"/></clipPath>` +
    `<g class="rpm-shades"><path d="${arm}" fill="none" stroke="${k.line}" stroke-width="5"/>` +
    `<path d="${BRIDGE[kind]}" fill="none" stroke="${k.line}" stroke-width="5"/>` +
    `<path class="rpm-rim" d="${lens}" fill="none" stroke="#fff" stroke-width="8.5" opacity="0"/>` +
    `<path d="${lens}" fill="url(#${g}g)" stroke="${k.line}" stroke-width="5"/>` +
    `<g clip-path="url(#${g}c)" stroke="none"><path class="rpm-glint" d="M62 140l30-50h18l-30 50zM86 140l30-50h7l-30 50z" fill="#fff" opacity="0"/></g>` +
    `<g fill="#fff" stroke="none" opacity=".75"><path d="M${102 - 13} 110q2-8 10-9l-2 4q-5 1-6 7z"/><path d="M${154 - 13} 110q2-8 10-9l-2 4q-5 1-6 7z"/>` +
    `<circle cx="${102 + 10}" cy="121" r="2.2"/><circle cx="${154 + 10}" cy="121" r="2.2"/></g></g>` +
    `<path class="rpm-brow" d="M88 88q12-8 26-2M168 88q-12-8-26-2" fill="none" stroke="${k.line}" stroke-width="5"/>`;
};
