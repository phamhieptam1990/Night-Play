/* SVG nhỏ cho màn chào (thay emoji): mặt trẻ nhỏ, mặt thiếu niên, tia sáng "Tự động". Đều dùng màu cố định hợp nền tối, aria-hidden do nơi dùng đặt. */
const wrap = (inner) => '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false">' + inner + "</svg>";
const FACE = '<circle cx="24" cy="36" r="2.6" fill="#2b1d52"/><circle cx="40" cy="36" r="2.6" fill="#2b1d52"/><path d="M25 44q7 6 14 0" fill="none" stroke="#2b1d52" stroke-width="2.6" stroke-linecap="round"/>';
const CHEEK = '<circle cx="19" cy="42" r="3.2" fill="#ff9db5" opacity=".7"/><circle cx="45" cy="42" r="3.2" fill="#ff9db5" opacity=".7"/>';
/* trẻ nhỏ: hai búi tóc, mặt tròn, má hồng */
export const KID = wrap('<circle cx="15" cy="17" r="8" fill="#7b4a2a"/><circle cx="49" cy="17" r="8" fill="#7b4a2a"/><circle cx="32" cy="36" r="22" fill="#ffd9b0"/><path d="M12 30c4-12 14-14 20-14s16 2 20 14c-8-5-14-7-20-7s-12 2-20 7z" fill="#7b4a2a"/>' + CHEEK + FACE);
/* thiếu niên: tóc rẽ, tai nghe */
export const TEEN = wrap('<circle cx="32" cy="37" r="20" fill="#f3c9a0"/><path d="M11 33c0-14 9-22 21-22s21 8 21 22c-5-7-13-10-21-10s-16 3-21 10z" fill="#2b2140"/><path d="M9 38a23 23 0 0 1 46 0" fill="none" stroke="#9db4ff" stroke-width="3.5" stroke-linecap="round"/><rect x="5" y="34" width="8" height="14" rx="4" fill="#ff5fa2"/><rect x="51" y="34" width="8" height="14" rx="4" fill="#ff5fa2"/>' + FACE);
/* tia sáng: chọn tính cách tự động */
export const SPARK = wrap('<path d="M32 6l5.5 17.5L55 29l-17.5 5.5L32 52l-5.5-17.5L9 29l17.5-5.5z" fill="#ffd166"/><path d="M50 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff" opacity=".9"/>');
