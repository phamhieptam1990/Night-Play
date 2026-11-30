/* TRANG PHỤC từng nước cho khách (SVG chồng lên thú): Mỹ mũ cao bồi · Nhật băng đầu đỏ · Pháp mũ nồi · Brazil mũ bóng đá vàng-xanh · Úc mũ rộng vành · VIP vương miện tím. KC.garb(id) → HTML. */
(function () {
  "use strict";
  const G = {
    us: '<path d="M6 22h38l-4-3c-1-8-4-12-9-12s-8 4-9 12z" fill="#A9743A" stroke="#6B4423" stroke-width="2" stroke-linejoin="round"/><rect x="2" y="21" width="46" height="5" rx="2.500" fill="#C98F4C" stroke="#6B4423" stroke-width="2"/>',
    jp: '<path d="M6 16q19 6 38 0v8q-19 6-38 0z" fill="#fff" stroke="#C9C9C9" stroke-width="1.500"/><circle cx="25" cy="20" r="5" fill="#E8445C"/>',
    fr: '<ellipse cx="25" cy="16" rx="21" ry="9" fill="#2B3A7A" stroke="#1A2352" stroke-width="2"/><circle cx="25" cy="6" r="2.500" fill="#1A2352"/>',
    br: '<path d="M7 22c0-12 9-16 18-16s18 4 18 16z" fill="#F7D21E" stroke="#1F8A3B" stroke-width="2.500"/><path d="M7 22h40v4H7z" fill="#1F8A3B"/><circle cx="25" cy="14" r="4" fill="#2B5BD7"/>',
    au: '<ellipse cx="25" cy="22" rx="24" ry="5" fill="#C8A56A" stroke="#8A6B33" stroke-width="2"/><path d="M12 22c0-9 5-14 13-14s13 5 13 14z" fill="#D9B97C" stroke="#8A6B33" stroke-width="2"/><rect x="12" y="17" width="26" height="3" fill="#7A5A28"/>',
    vip: '<path d="M6 24L4 8l11 8 10-13 10 13 11-8-2 16z" fill="#B58CFF" stroke="#6B3FD0" stroke-width="2" stroke-linejoin="round"/><circle cx="25" cy="17" r="3" fill="#FFD24D"/>'
  };
  /* khăn/cổ áo + sắc lông riêng từng nước để mỗi nước một diện mạo */
  const NECK = { us: ["#E8445C", "#fff"], jp: ["#fff", "#E8445C"], fr: ["#2B5BD7", "#E8445C"], br: ["#1F8A3B", "#F7D21E"], au: ["#F2A93B", "#8A5A1E"], vip: ["#7C5CE0", "#FFD24D"] };
  KC.tint = id => ({ us: "none", jp: "hue-rotate(18deg) saturate(1.1)", fr: "hue-rotate(205deg) saturate(.9)", br: "hue-rotate(85deg)", au: "hue-rotate(-30deg) saturate(1.2)", vip: "hue-rotate(250deg) brightness(1.05)" })[id] || "none";
  KC.neck = id => NECK[id] ? '<svg class="neck" viewBox="0 0 50 14" aria-hidden="true"><path d="M3 3q22 12 44 0l-2 8q-20 6-40 0z" fill="' + NECK[id][0] + '" stroke="' + NECK[id][1] + '" stroke-width="2.500"/><path d="M16 8l-2 6M26 10l-1 4M36 8l1 6" stroke="' + NECK[id][1] + '" stroke-width="2.500" stroke-linecap="round"/></svg>' : "";
  KC.garb = id => (G[id] ? '<svg class="garb" viewBox="0 0 50 30" aria-hidden="true">' + G[id] + "</svg>" : "") + KC.neck(id);
})();
