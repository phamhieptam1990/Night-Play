// Linh vật Tin học 10 (có kính tròn gọng mảnh): Lưới = nhện (mang), Hoạ Sĩ = mèo đội mũ nồi (hoa-si), Pi = rắn Python (lap-trinh). Cùng khuôn mặt như 9 bạn Ngoại Ngữ.
// glasses = màu lõi gọng (tương phản với thân). Cấu trúc mục như rp-mascot-th10a.js. Toạ độ viewBox 256.
const BODY = "M128 34C76 34 46 80 46 132c0 52 32 86 82 86s82-34 82-86c0-52-30-98-82-98z";
const mirror = (s) => `<g transform="translate(256 0) scale(-1 1)">${s}</g>`;
const limb = (d, k, w = 9) => `<path d="${d}" fill="none" stroke="${k.line}" stroke-width="${w + 5}"/><path d="${d}" fill="none" stroke="${k.c1}" stroke-width="${w}"/>`;

const SPIDER = {
  noAnt: true, glasses: "#FFD84D",
  body: BODY,
  back: (k) => {
    const legs = limb("M58 100Q22 84 22 40", k) + limb("M48 126Q8 116 6 78", k) + limb("M48 152Q8 156 10 196", k) + limb("M62 178Q34 192 36 226", k);
    return legs + mirror(legs);
  },
  mid: (k) =>
    `<ellipse cx="128" cy="190" rx="42" ry="27" fill="#C9F6EE" stroke="none"/>` +
    `<g fill="none" stroke="#6B3FD6" stroke-width="5" stroke-linecap="round"><path d="M106 186q22-18 44 0M114 195q14-11 28 0"/></g><circle cx="128" cy="205" r="4.6" fill="#6B3FD6" stroke="none"/>` +
    `<path d="M112 128h32c0 8-7 12-16 12s-16-4-16-12z" fill="none" stroke="none"/>`,
  front: (k) => `<g fill="${k.c3}" stroke="none"><circle cx="196" cy="62" r="3.4"/><circle cx="62" cy="58" r="3"/></g>`,
};

const CAT = {
  noAnt: true, glasses: "#27D6EA",
  body: BODY,
  back: (k) =>
    `<path d="M196 196C240 204 250 150 226 130C228 154 214 170 192 176z" fill="${k.c1}"/>` +
    `<path d="M50 96L44 30Q46 20 56 24L108 50z" fill="${k.c1}"/><path d="M58 84L54 42L92 58z" fill="#FFB3D1" stroke="none"/>` +
    mirror(`<path d="M50 96L44 30Q46 20 56 24L108 50z" fill="${k.c1}"/><path d="M58 84L54 42L92 58z" fill="#FFB3D1" stroke="none"/>`) +
    `<ellipse cx="96" cy="218" rx="22" ry="9" fill="${k.deep}"/><ellipse cx="160" cy="218" rx="22" ry="9" fill="${k.deep}"/>`,
  mid: (k) =>
    `<ellipse cx="128" cy="150" rx="38" ry="26" fill="#FFF0F6" stroke="none"/>` +
    `<path d="M120 129h16l-8 9z" fill="#C2185B" stroke-width="2.5"/>` +
    `<path d="M92 142L66 136M92 150L66 154M164 142L190 136M164 150L190 154" fill="none" stroke="${k.line}" stroke-width="2.6"/>`,
  front: (k) =>
    `<path d="M70 54C66 24 108 12 140 16C176 20 194 38 184 52C170 62 90 64 70 54z" fill="#27407E"/>` +
    `<path d="M120 17q6-12 14-8" fill="none" stroke-width="4"/><circle cx="136" cy="9" r="4.4" fill="#FF5A5A" stroke-width="2.5"/>` +
    `<path d="M90 30q18-10 40-9" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>` +
    `<g transform="rotate(-38 214 188)"><rect x="208" y="150" width="11" height="70" rx="5" fill="#C98A3A"/><rect x="207" y="140" width="13" height="16" rx="3" fill="#9AA3B5"/>` +
    `<path d="M207 140q0-22 6.5-22T220 140z" fill="#27D6EA"/></g><circle cx="206" cy="204" r="13" fill="${k.c1}"/>` +
    `<ellipse cx="52" cy="204" rx="30" ry="21" fill="#F6D9A8"/><g stroke="none"><circle cx="40" cy="198" r="5" fill="#27D6EA"/><circle cx="54" cy="194" r="5" fill="#FF5A5A"/>` +
    `<circle cx="66" cy="202" r="5" fill="#7BE05A"/><circle cx="62" cy="214" r="3.4" fill="${k.line}"/></g><circle cx="82" cy="214" r="12" fill="${k.c1}"/>`,
};

const SNAKE = {
  noAnt: true, glasses: "#1E4FB8",
  body: BODY,
  back: (k) =>
    `<ellipse cx="128" cy="204" rx="104" ry="28" fill="${k.deep}"/>` +
    `<path d="M196 214C232 220 252 196 242 170Q238 158 230 162Q228 178 220 188C214 196 204 200 196 198z" fill="${k.deep}"/>` +
    `<g fill="${k.light}" stroke="none" opacity=".6"><circle cx="40" cy="206" r="6"/><circle cx="64" cy="220" r="5"/><circle cx="192" cy="222" r="5"/><circle cx="216" cy="206" r="6"/></g>`,
  mid: (k) =>
    `<path d="M128 150c-30 0-46 22-46 46 0 10 8 18 20 18h52c12 0 20-8 20-18 0-24-16-46-46-46z" fill="#FFF3C4" stroke="none"/>` +
    `<path d="M92 180h72M88 192h80" fill="none" stroke="${k.deep}" stroke-width="2.4" opacity=".5"/>` +
    `<path d="M104 176h48M116 176v28q0 5 6 5M140 176v26q0 6 7 6" fill="none" stroke="#1E4FB8" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M128 152v12M128 164l-6 7M128 164l6 7" fill="none" stroke="#E5383B" stroke-width="3.2"/>`,
  front: () => "",
};
module.exports = { mang: SPIDER, "hoa-si": CAT, "lap-trinh": SNAKE };
