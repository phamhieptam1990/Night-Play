// Biểu tượng nét (currentColor), viewBox 24. Trả chuỗi SVG.
const P = {
  vutru: '<circle cx="12" cy="12" r="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-24 12 12)"/>',
  hoc: '<path d="M3 8.5 12 4l9 4.5-9 4.5z"/><path d="M7 11v4.5c0 1.2 2.2 2.5 5 2.5s5-1.3 5-2.5V11"/><path d="M21 8.5V14"/>',
  ngoaingu: '<path d="M4 5h16v11H11l-4.5 3.5V16H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  tinhoc: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="m9.5 8.5-2.5 2 2.5 2M14.5 8.5l2.5 2-2.5 2M8 20h8"/>',
  game: '<path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.8 3.6a2.3 2.3 0 0 1-4 1L14.5 16h-5l-1.6 1.5a2.3 2.3 0 0 1-4-1L3.1 12.9A4 4 0 0 1 7 8z"/><path d="M8 10.5v3M6.5 12h3"/><circle cx="15.5" cy="11" r=".6"/><circle cx="17.5" cy="13" r=".6"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  shield: '<path d="M12 3.200 5 6v5.500c0 4.400 3 7.700 7 9.300 4-1.600 7-4.900 7-9.300V6z"/><path d="m9 12 2.200 2.200L15.200 10"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
  more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  go: '<path d="m9 6 6 6-6 6"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14c.9 1.4 2.2 2 3.5 2s2.6-.6 3.5-2M9 9.5h.01M15 9.5h.01"/>',
  calc: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7.5h8M8 12.5h.01M12 12.5h.01M16 12.5h.01M8 16.500h.01M12 16.500h.01M16 16.500h.01"/>',
  book: '<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v16H6.500A2.500 2.500 0 0 0 4 21.500z"/><path d="M4 5.500v16M9 8h7"/>',
  camera: '<path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500z"/><circle cx="12" cy="13" r="3.300"/>',
  spark: '<path d="m12 3 1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/><path d="M19 16v4M17 18h4"/>',
  grid: '<rect x="3.500" y="3.500" width="7" height="7" rx="1.800"/><rect x="13.500" y="3.500" width="7" height="7" rx="1.800"/><rect x="3.500" y="13.500" width="7" height="7" rx="1.800"/><rect x="13.500" y="13.500" width="7" height="7" rx="1.800"/>',
  calendar: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
  cards: '<rect x="4" y="6" width="13" height="14" rx="2.200"/><path d="M8 3h10a2 2 0 0 1 2 2v11M8 11h5"/>',
  headset: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.500" y="14" width="4.500" height="6.500" rx="1.800"/><rect x="16" y="14" width="4.500" height="6.500" rx="1.800"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200"/>',
  check: '<path d="m4 13 4 4 8-9M14 19h6"/>',
  award: '<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.500 7 5-2.500 5 2.500-1.500-7"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  pin: '<path d="M12 21s7-6.100 7-11.500A7 7 0 0 0 5 9.500C5 14.900 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  enter: '<path d="M19 5v7H6M10 8l-4 4 4 4"/>',
  crown: '<path d="m3.500 8 4.500 4 4-6 4 6 4.500-4-1.500 10h-14z"/>'
};
export const icon = (k) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + P[k] + '</svg>';

// Biểu tượng của mục con: khoá "t:Aa" = glyph chữ (tiếng Anh/Nhật/Hàn), còn lại là icon nét.
export const iconOrGlyph = (k) => (String(k).startsWith('t:') ? '<span class="np-gl" aria-hidden="true">' + String(k).slice(2) + '</span>' : icon(k));
