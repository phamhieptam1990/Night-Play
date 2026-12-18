// Linh vật Tin học 10 (không kính): Hộ Pháp = rùa ôm khiên (ho-phap), La Bàn = cáo cầm la bàn (huong-nghiep). Cùng khuôn mặt/mắt/má/tai nghe như 9 bạn Ngoại Ngữ.
// Mỗi mục: body (thân thay HEAD), back (sau thân), mid (trước thân, sau mắt), front (trên tai nghe). k = { line, c1, c2, c3, light, deep }. Toạ độ viewBox 256.
const BODY = "M128 34C76 34 46 80 46 132c0 52 32 86 82 86s82-34 82-86c0-52-30-98-82-98z";
const mirror = (s) => `<g transform="translate(256 0) scale(-1 1)">${s}</g>`;

const TURTLE = {
  noAnt: true,
  body: BODY,
  back: (k) =>
    `<ellipse cx="128" cy="176" rx="102" ry="50" fill="#8B6B2E"/>` +
    `<path d="M32 170l24 8-2 22M224 170l-24 8 2 22M100 224l28-12 28 12M52 150l8 28M204 150l-8 28" fill="none" stroke="#D2B06A" stroke-width="4"/>` +
    `<ellipse cx="64" cy="214" rx="24" ry="11" fill="${k.c1}"/><ellipse cx="192" cy="214" rx="24" ry="11" fill="${k.c1}"/>`,
  mid: (k) => `<ellipse cx="128" cy="150" rx="50" ry="33" fill="#EDF8D2" stroke="none"/><ellipse cx="128" cy="131" rx="8" ry="4.5" fill="${k.line}" stroke="none"/>`,
  front: (k) =>
    `<g transform="translate(0 4)"><circle cx="78" cy="184" r="13" fill="${k.c1}"/><circle cx="178" cy="184" r="13" fill="${k.c1}"/>` +
    `<path d="M128 158l44 11v26c0 22-22 34-44 42-22-8-44-20-44-42v-26z" fill="#F98E86"/>` +
    `<path d="M128 168l34 9v18c0 16-16 26-34 32-18-6-34-16-34-32v-18z" fill="#FFCFC8" stroke="none"/>` +
    `<path d="M121 192v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#6B2A27" stroke-width="3.5"/><rect x="116" y="192" width="24" height="18" rx="5" fill="#6B2A27" stroke="none"/>` +
    `<circle cx="128" cy="199" r="3.2" fill="#FFCFC8" stroke="none"/><path d="M104 180q6-6 14-7" fill="none" stroke="#fff" stroke-width="3.5" opacity=".7"/></g>`,
};

const FOX = {
  noAnt: true,
  body: BODY,
  back: (k) =>
    `<path d="M186 188C224 208 252 176 238 126C228 150 214 158 196 162z" fill="${k.c1}"/><path d="M238 126C236 144 228 154 218 160C226 150 232 140 238 126z" fill="#fff" stroke="none"/>` +
    mirror(`<path d="M52 100L46 14Q50 8 58 12L112 46z" fill="${k.c1}"/><path d="M60 88L56 30L96 52z" fill="#FFD9B8" stroke="none"/>`) +
    `<path d="M52 100L46 14Q50 8 58 12L112 46z" fill="${k.c1}"/><path d="M60 88L56 30L96 52z" fill="#FFD9B8" stroke="none"/>` +
    `<ellipse cx="96" cy="218" rx="22" ry="9" fill="${k.deep}"/><ellipse cx="160" cy="218" rx="22" ry="9" fill="${k.deep}"/>`,
  mid: (k) =>
    `<path d="M128 98c-16 14-44 22-80 28 6 42 34 66 80 66s74-24 80-66c-36-6-64-14-80-28z" fill="#FFF3E4" stroke="none"/>` +
    `<path d="M118 127h20c0 7-4 11-10 11s-10-4-10-11z" fill="#3A1D12" stroke-width="3"/><ellipse cx="124" cy="130" rx="3.4" ry="1.5" fill="#fff" opacity=".6" stroke="none"/>`,
  front: (k) =>
    `<g transform="translate(0 2)"><circle cx="182" cy="196" r="29" fill="#FFD24A"/><circle cx="182" cy="196" r="22" fill="#FFF8E6"/>` +
    `<path d="M182 178l6 18-6 18-6-18z" fill="#E33B3B" stroke-width="2.5"/><path d="M182 214l-6-18h12z" fill="#2F3C7A" stroke="none"/>` +
    `<g fill="${k.line}" stroke="none"><circle cx="182" cy="176" r="2"/><circle cx="182" cy="216" r="2"/><circle cx="162" cy="196" r="2"/><circle cx="202" cy="196" r="2"/></g>` +
    `<circle cx="182" cy="196" r="3.4" fill="#fff"/><circle cx="158" cy="214" r="12" fill="${k.c1}"/><circle cx="206" cy="214" r="12" fill="${k.c1}"/></g>`,
};
module.exports = { "ho-phap": TURTLE, "huong-nghiep": FOX };
