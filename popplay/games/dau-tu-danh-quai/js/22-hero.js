"use strict";
/* Đấu Từ Đánh Quái — HERO "Cú Mèo Từ Vựng" TIẾN HOÁ 5 dạng (SVG 2D phong cách Pop: thân bóng bóng, viền = màu thân đậm, KHÔNG filter, màu qua biến CSS --c1 --c2 --st).
   Khuôn mặt chữ ký giữ nguyên ở mọi dạng: mắt tròn to 2 chấm sáng, má hồng, mỏ vàng nhỏ, ô chữ A xanh trên trán. Dạng 0 con non (vỏ trứng) → 1 học trò (khăn
     + sách) → 2 giáp (giáp ngực + kiếm) → 3 cánh lớn → 4 hoàng (vương miện + áo choàng + cánh vàng).
   Dạng theo level ĐÃ MỞ (formOfIdx). Mỗi dạng có màu đòn riêng (FORM_FX) để hiệu ứng đánh khác nhau. */
const FORM_FX = [["#FFD84A", "#FFF2A8"], ["#5EC3FF", "#C8ECFF"], ["#FF7A45", "#FFD0A8"], ["#B58CFF", "#E6D8FF"], ["#FFD84A", "#FF5EA8"]];
const formOfIdx = idx => Math.min(4, Math.floor(Math.max(0, idx) / 2));
let heoN = 0;
const HS_ = 'stroke="var(--st)" stroke-width="3" stroke-linejoin="round"';
const feather = (x, y, r, c) => '<path d="M' + x + " " + y + "q" + (r * .6) + " " + (-r) + " " + (r * 1.2) + " 0q" + (-r * .3) + " " + (r * .5) + " " + (-r * 1.2) + ' 0z" fill="' + c + '"/>';
const wingL = (c1, c2) => '<path d="M70 120Q-6 96 6 14Q40 40 86 92Z" fill="' + c1 + '" ' + HS_ + '/><path d="M70 126Q10 120 -2 66Q30 70 84 104Z" fill="'
  + c2 + '" ' + HS_ + '/><path d="M74 134Q24 150 16 112Q46 112 90 122Z" fill="' + c1 + '" ' + HS_ + '/>';
const mir = s => '<g transform="translate(256 0) scale(-1 1)">' + s + "</g>";
function heroSvg(form) {
  const id = "hg" + (++heoN), f = Math.max(0, Math.min(4, form | 0));
  const tufts = '<path d="M62 84L54 38L104 66ZM194 84L202 38L152 66Z" fill="var(--c1)" ' + HS_ + '/>';
  const back = f === 3 ? mir(wingL("#7CC6FF", "#B58CFF")) + wingL("#7CC6FF", "#B58CFF") : f === 4 ? '<path d="M70 96Q128 70 186 96L222 236H34Z" fill="#E8454F" stroke="#9E1F28" '
    + 'stroke-width="3" stroke-linejoin="round"/>'
    + mir(wingL("#FFD84A",
    "#FFB020")) + wingL("#FFD84A", "#FFB020") : "";
  const body = '<ellipse cx="128" cy="140" rx="86" ry="82" fill="url(#' + id + ')" ' + HS_ + '/><ellipse cx="98" cy="88" rx="26" ry="12" transform="rotate(-24 98 88)" fill="#fff" opacity=".5"/>' +
    '<ellipse cx="128" cy="184" rx="50" ry="36" fill="#F6EEFF"/><path d="M104 176q8 8 16 0M128 176q8 8 16 0M112 192q8 8 16 0M136 192q8 8 16 0" fill="none" stroke="#C8B0F5" '
      + 'stroke-width="3" stroke-linecap="round"/>' +
    '<ellipse cx="44" cy="164" rx="16" ry="28" transform="rotate(-22 44 164)" fill="var(--c2)" ' + HS_ + '/><ellipse cx="212" cy="164" rx="16" ry="28" transform="rotate(22 212 164)" fill="var(--c2)" '
      + HS_ + '/>' +
    '<ellipse cx="102" cy="226" rx="16" ry="8" fill="#FF9A3D" ' + HS_ + '/><ellipse cx="154" cy="226" rx="16" ry="8" fill="#FF9A3D" ' + HS_ + "/>";
  const face = '<circle cx="98" cy="116" r="23" fill="#fff"/><circle cx="158" cy="116" r="23" fill="#fff"/><circle cx="102" cy="119" r="12" fill="#2A2350"/><circle cx="154" '
    + 'cy="119" r="12" fill="#2A2350"/>' +
    '<circle cx="107" cy="113" r="4.4" fill="#fff"/><circle cx="159" cy="113" r="4.4" fill="#fff"/><circle cx="98" cy="125" r="2.4" fill="#fff"/><circle cx="150" cy="125" r="2.4" fill="#fff"/>' +
    '<ellipse cx="70" cy="146" rx="11" ry="7" fill="#FF9DB0" opacity=".75"/><ellipse cx="186" cy="146" rx="11" ry="7" fill="#FF9DB0" opacity=".75"/>' +
    '<path d="M118 132L138 132L128 150Z" fill="#FFC94D" stroke="#C8860A" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<g id="mark"><rect x="116" y="76" width="24" height="20" rx="5" fill="#3E8BFF" stroke="#1F4FB0" stroke-width="2.4"/><path d="M122 91L128 80L134 91M124.500 87.500H131.500" '
      + 'fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>';
  const A = [
    '<path d="M80 74L92 52L106 68L120 46L134 68L148 48L162 68L176 56L178 76Q128 62 78 78Z" fill="#FFF8E8" stroke="#D9C79A" stroke-width="3" stroke-linejoin="round"/>',
    '<path d="M44 168Q76 188 128 184Q180 188 212 168L214 186Q180 204 128 200Q76 204 42 186Z" fill="#E8454F" stroke="#9E1F28" stroke-width="3" stroke-linejoin="round"/><g transform="translate(214 '
      + '168) rotate(10)"><rect x="-16" y="-20" width="32" height="40" rx="4" fill="#3E8BFF" stroke="#1F4FB0" stroke-width="3"/><rect x="-11" y="-20" width="4" height="40" '
      + 'fill="#fff" opacity=".7"/><path d="M-2 -8h10M-2 0h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>',
    '<path d="M76 160Q128 148 180 160Q186 206 128 222Q70 206 76 160Z" fill="#DDE6F5" stroke="#6B7BA0" stroke-width="3" stroke-linejoin="round"/><path d="M128 162V218" stroke="#6B7BA0" '
      + 'stroke-width="3"/><circle cx="128" cy="184" r="8" fill="#FF5E7A" stroke="#B0233E" stroke-width="2.4"/><circle cx="48" cy="146" r="13" fill="#DDE6F5" stroke="#6B7BA0" '
      + 'stroke-width="3"/><circle cx="208" cy="146" r="13" fill="#DDE6F5" stroke="#6B7BA0" stroke-width="3"/><g transform="translate(236 150) rotate(28)"><rect x="-4" y="-52" '
      + 'width="8" height="46" rx="3" fill="#EEF4FF" stroke="#6B7BA0" stroke-width="2.4"/><rect x="-12" y="-8" width="24" height="7" rx="3" fill="#FFB020" stroke="#B07A0A" '
      + 'stroke-width="2.4"/><rect x="-3" y="-1" width="6" height="14" rx="2" fill="#8A5A30"/></g>',
    '<path d="M104 164L128 150L152 164L146 196L128 208L110 196Z" fill="#FFD84A" stroke="#C8860A" stroke-width="3" stroke-linejoin="round"/><path d="M128 168l5 9 10 1-7 7 2 '
      + '10-10-5-10 5 2-10-7-7 10-1z" fill="#fff" opacity=".85"/>',
    '<path d="M86 76L92 40L110 58L128 32L146 58L164 40L170 76Z" fill="#FFD84A" stroke="#C8860A" stroke-width="3" stroke-linejoin="round"/><circle cx="128" cy="56" r="5" fill="#FF5E7A"/>'
      + '<circle cx="96" cy="60" r="3.500" fill="#5EC3FF"/><circle cx="160" cy="60" r="3.500" fill="#5EC3FF"/><path d="M104 164L128 150L152 164L146 196L128 208L110 196Z" fill="#FFD84A" '
      + 'stroke="#C8860A" stroke-width="3" stroke-linejoin="round"/><circle cx="128" cy="182" r="8" fill="#B58CFF" stroke="#5A34B0" stroke-width="2.400"/><g transform="translate(34 '
      + '150) rotate(-12)"><rect x="-3" y="-44" width="6" height="64" rx="3" fill="#FFB020" stroke="#C8860A" stroke-width="2.400"/><circle cy="-50" r="11" fill="#FF5EA8" stroke="#B0235E" '
      + 'stroke-width="3"/></g>'
  ];
  const defs = '<defs><radialGradient id="' + id + '" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="var(--c1)"/>'
    + '<stop offset="1" stop-color="var(--c2)"/></radialGradient></defs>';
  return '<svg class="hsv f' + f + '" viewBox="-20 0 296 256" aria-hidden="true">' + defs + '<ellipse cx="128" cy="238" rx="74" ry="9" fill="#000" opacity=".18"/>'
    + back + (f >= 1 ? tufts : "") + body + face + A[f] + "</svg>";
}
