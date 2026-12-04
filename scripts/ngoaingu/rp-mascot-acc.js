// Phụ kiện theo bối cảnh cho gen-rp-mascot.js (phong cách mềm, viền mảnh cùng tông thân). Toạ độ viewBox 256.
// shades = kiểu kính râm (rp-mascot-shades.js). Mỗi mục: front(k) vẽ trên thân; antTop = y quả anten (khi có mũ), noAnt = mũ che hẳn anten. k = { line, c1, c2, c3, light, deep }.
const EYE = "#25173F";
const band = (d, col, k, w = 12) =>
  `<path d="${d}" fill="none" stroke="${k.line}" stroke-width="${w + 5}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;

module.exports = {
  "cafe-order": {
    front: (k) =>
      `<path d="M98 170h60l10 40c-26 9-54 9-80 0z" fill="#FFF6E2"/><rect x="116" y="188" width="24" height="14" rx="5" fill="#FFC48A"/>` +
      `<path d="M128 172l-15-8v16zM128 172l15-8v16z" fill="${k.c2}"/><circle cx="128" cy="172" r="4.5" fill="${k.c2}"/>`,
  },
  "new-friend": {
    shades: "square",
    front: (k) =>
      band("M86 160c-5 16-5 30 1 46", "#FFB84D", k, 8) + band("M170 160c5 16 5 30-1 46", "#FFB84D", k, 8) +
      `<rect x="108" y="174" width="40" height="26" rx="7" fill="#fff"/><path d="M110 181h36" stroke="${k.c2}" stroke-width="5"/>` +
      `<path d="M118 192h20" stroke="${k.c1}" stroke-width="3"/>`,
  },
  "lost-toy": {
    antTop: 12,
    front: (k) =>
      `<ellipse cx="128" cy="54" rx="62" ry="10" fill="#FFE14A"/><path d="M92 54c0-18 16-28 36-28s36 10 36 28z" fill="#FFE14A"/>` +
      `<path d="M93 46h70v7H93z" fill="#FF4FA3" stroke="none"/>` +
      `<circle cx="202" cy="162" r="7" fill="#C98A5A"/><circle cx="226" cy="162" r="7" fill="#C98A5A"/>` +
      `<circle cx="214" cy="178" r="16" fill="#C98A5A"/><ellipse cx="214" cy="184" rx="7" ry="5" fill="#F0CBA4" stroke="none"/>` +
      `<g fill="${EYE}" stroke="none"><circle cx="208" cy="174" r="2.4"/><circle cx="220" cy="174" r="2.4"/><circle cx="214" cy="182" r="2"/></g>`,
  },
  "shop-clothes": {
    shades: "round",
    front: (k) =>
      band("M66 158q62 30 124 0", "#FFE14A", k, 11) +
      `<path d="M86 169v6M100 174v4M114 177v6M128 178v4M142 177v6M156 174v4M170 169v6" fill="none" stroke-width="2.5"/>` +
      `<path d="M184 162l10 30h-14z" fill="#FFE14A"/>`,
  },
  "ask-way": {
    antTop: 12,
    shades: "aviator",
    front: (k) =>
      `<path d="M84 58c2-24 20-34 44-34s42 10 44 34z" fill="#2F6BFF"/><path d="M166 56c20 0 34 4 40 12-14 6-34 4-48 0z" fill="#1E4FD0"/>` +
      `<circle cx="128" cy="44" r="9" fill="#FFF6D8"/><path d="M128 37l3 7-3 7-3-7z" fill="#FF4FA3" stroke="none"/>` +
      `<g transform="rotate(8 219 177)"><rect x="196" y="160" width="46" height="34" rx="6" fill="#FFF6D8"/>` +
      `<path d="M204 186c8-12 18 0 30-16" fill="none" stroke="#2F6BFF" stroke-width="3" stroke-dasharray="4 4"/>` +
      `<circle cx="234" cy="170" r="4" fill="#FF4FA3" stroke="none"/></g>`,
  },
  "pet-shop": {
    front: () =>
      `<path d="M80 164h96l-48 36z" fill="#FF6B6B"/>` +
      `<g fill="#fff" stroke="none"><ellipse cx="128" cy="182" rx="6.5" ry="5.5"/><circle cx="117" cy="174" r="2.8"/>` +
      `<circle cx="124" cy="170" r="2.8"/><circle cx="132" cy="170" r="2.8"/><circle cx="139" cy="174" r="2.8"/></g>`,
  },
  "school-lunch": {
    noAnt: true,
    front: (k) =>
      `<path d="M86 56c-16-2-20-24 0-28 4-18 30-20 40-8 10-14 36-10 44 8 20 4 14 28-4 28z" fill="#fff"/>` +
      `<rect x="88" y="48" width="80" height="14" rx="6" fill="#fff"/>` +
      `<path d="M206 166c0-10 24-10 24 0" fill="none" stroke-width="4"/><rect x="194" y="166" width="46" height="32" rx="8" fill="#FF4FA3"/>` +
      `<rect x="195" y="178" width="44" height="8" fill="${k.c3}" stroke="none"/>`,
  },
  "rainy-day": {
    noAnt: true,
    front: () =>
      `<path d="M40 62c0-30 40-46 88-46s88 16 88 46q-14.7-12-29.3 0-14.7-12-29.4 0-14.6-12-29.3 0-14.7-12-29.3 0-14.7-12-29.4 0-14.6-12-29.3 0z" fill="#FFE14A"/>` +
      `<path d="M98.7 62C96 40 108 22 128 16M157.3 62C160 40 148 22 128 16" fill="none" stroke-width="2.5"/>` +
      `<circle cx="128" cy="14" r="6" fill="#FF4FA3"/>` +
      `<path d="M28 104c-5 7-5 12 0 12s5-5 0-12zM230 150c-5 7-5 12 0 12s5-5 0-12z" fill="#7FD6FF" stroke-width="2.5"/>`,
  },
};
