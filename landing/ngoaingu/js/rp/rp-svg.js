/* SVG nhỏ cho màn chào (thay emoji): mặt trẻ nhỏ, mặt thiếu niên, tia sáng "Tự động". Đều dùng màu cố định hợp nền tối, aria-hidden do nơi dùng đặt. */
const wrap = (inner) => '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false">' + inner + "</svg>";
/* Hai thẻ độ tuổi dùng BIỂU TƯỢNG VẬT (không phải người, không phải linh vật → không nam/nữ, không lẫn với hàng chọn linh vật):
   <13 = khối chữ ABC nhiều màu + sao (đồ chơi cho bé), 13+ = tai nghe + thanh âm nhạc (ngầu, hợp tuổi teen/người lớn). */
const blk = (x, y, c, l) => '<rect x="' + x + '" y="' + (y + 3) + '" width="25" height="25" rx="6" fill="#000" opacity=".22"/><rect x="' + x + '" y="' + y + '" width="25" height="25" rx="6" fill="' + c + '"/><rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="19" height="6" rx="3" fill="#fff" opacity=".35"/><text x="' + (x + 12.5) + '" y="' + (y + 20) + '" text-anchor="middle" font-family="Nunito,Arial Rounded MT Bold,Arial,sans-serif" font-weight="900" font-size="16" fill="#fff">' + l + "</text>";
export const KID = wrap(
  blk(5, 32, "#ff6b8b", "A") + blk(34, 32, "#ffb02e", "B") + blk(19.5, 5, "#3fc8b0", "C") +
    '<path d="M54 6l1.8 5.2L61 13l-5.2 1.8L54 20l-1.8-5.2L47 13l5.2-1.8z" fill="#ffe27a"/><path d="M9 14l1.2 3.3 3.3 1.2-3.3 1.2L9 23l-1.2-3.3L4.5 18.5l3.3-1.2z" fill="#fff" opacity=".9"/>',
);
export const TEEN = wrap(
  '<defs><linearGradient id="rpTeenG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7ab8"/><stop offset="1" stop-color="#ff4f7b"/></linearGradient></defs>' +
    '<path d="M11 40a21 21 0 0 1 42 0" fill="none" stroke="#9db4ff" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="5" y="36" width="13" height="21" rx="6.5" fill="url(#rpTeenG)"/><rect x="46" y="36" width="13" height="21" rx="6.5" fill="url(#rpTeenG)"/>' +
    '<rect x="7.5" y="39" width="4" height="9" rx="2" fill="#fff" opacity=".4"/><rect x="48.5" y="39" width="4" height="9" rx="2" fill="#fff" opacity=".4"/>' +
    '<rect x="23" y="38" width="5" height="14" rx="2.5" fill="#3fc8b0"/><rect x="30" y="30" width="5" height="22" rx="2.5" fill="#ffd166"/><rect x="37" y="35" width="5" height="17" rx="2.5" fill="#7c8cff"/>',
);
/* tia sáng: chọn tính cách tự động */
export const SPARK = wrap('<path d="M32 6l5.5 17.5L55 29l-17.5 5.5L32 52l-5.5-17.5L9 29l17.5-5.5z" fill="#ffd166"/><path d="M50 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff" opacity=".9"/>');
