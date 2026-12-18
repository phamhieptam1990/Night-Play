// Chim cánh cụt Bit (Tin học 10) cho gen-rp-mascot.js — cùng khuôn mặt/má/mắt/tai nghe/lớp biểu cảm như 9 bạn Ngoại Ngữ, chỉ đổi thân.
// Toạ độ viewBox 256 vuông. body = thân tròn (thay HEAD); back = chân + cánh (sau thân); mid = mặt trắng, bụng, mỏ, </> (trước mắt).
const BODY = "M128 34C76 34 46 80 46 132c0 52 32 86 82 86s82-34 82-86c0-52-30-98-82-98z";
const FACE = "M128 88c-20-14-62-6-68 32-4 26 14 44 34 50 10 3 22 4 34 4s24-1 34-4c20-6 38-24 34-50-6-38-48-46-68-32z";
const BELLY = "M128 154c-30 0-48 20-48 44 0 12 10 20 22 20h52c12 0 22-8 22-20 0-24-18-44-48-44z";
const GRAD = (g, k) => `<linearGradient id="${g}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D9EBF7"/></linearGradient>`;

module.exports = {
  body: BODY,
  back: (k) =>
    `<ellipse cx="102" cy="218" rx="21" ry="9" fill="#FF9F2E"/><ellipse cx="154" cy="218" rx="21" ry="9" fill="#FF9F2E"/>` +
    `<path d="M50 138c-18 10-26 34-20 56 14-2 28-18 32-40z" fill="${k.c1}"/><path d="M206 138c18 10 26 34 20 56-14-2-28-18-32-40z" fill="${k.c1}"/>`,
  mid: (k, g) =>
    `<defs>${GRAD(g, k)}</defs><path d="${FACE}" fill="url(#${g}w)"/><path d="${BELLY}" fill="url(#${g}w)"/>` +
    `<path d="M114 128h28c0 9-6 14-14 14s-14-5-14-14z" fill="#FF9F2E" stroke-width="3"/><ellipse cx="124" cy="131" rx="4" ry="1.8" fill="#fff" opacity=".7" stroke="none"/>` +
    `<path d="M112 182l-12 11 12 11M144 182l12 11-12 11M134 178l-12 30" fill="none" stroke="#4CB2FA" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path class="rpm-fbrow" d="M88 93q14-7 28-2M140 91q14-5 28 2" fill="none" stroke="${k.line}" stroke-width="4"/>`,
};
