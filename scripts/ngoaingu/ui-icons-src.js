/* NGUỒN icon nét (outline) cho giao diện Ngoại Ngữ. Lưới 24×24, nét 1.75, bo tròn, vùng an toàn 2px, trọng tâm căn giữa.
   Mỗi icon = mảng thẻ SVG (chỉ path/circle/rect/line). Thẻ có fill="currentColor" stroke="none" là chi tiết đặc nhỏ.
   Biến thể đặc (-fill): thẻ gắn F ở đầu chuỗi "F:" sẽ được tô đặc ở bản -fill (xem gen-ui-icons.js).
   Sinh ra landing/ngoaingu/js/icons.js bằng: node scripts/ngoaingu/gen-ui-icons.js */
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 1.3}" fill="currentColor" stroke="none"/>`;
const gearTeeth = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a), f = (n) => +n.toFixed(2);
  return `<path d="M${f(12 + 7.2 * c)} ${f(12 + 7.2 * s)}L${f(12 + 9.6 * c)} ${f(12 + 9.6 * s)}"/>`;
});
/* thân loa dịch ngang dx để cả icon (kèm sóng) cân giữa */
const spk = (dx, solid) => `<path d="M${4.5 + dx} 9.5h3.5l4.5-4v13l-4.5-4H${4.5 + dx}z"${solid ? ' fill="currentColor"' : ""}/>`;

const ICONS = {
  /* học tập */
  headphones: ['<path d="M4 15v-3a8 8 0 0 1 16 0v3"/>', '<rect x="3" y="14" width="4.5" height="7" rx="2"/>', '<rect x="16.5" y="14" width="4.5" height="7" rx="2"/>'],
  "book-open": ['<path d="M12 6.5C10.5 5 8 4.5 3.5 4.5V18c4.5 0 7 .5 8.5 2 1.5-1.5 4-2 8.5-2V4.5C16 4.5 13.5 5 12 6.5z"/>', '<path d="M12 6.5V20"/>'],
  "clipboard-check": ['<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/>', '<rect x="9" y="2.5" width="6" height="4" rx="1.5"/>', '<path d="m9 14 2.2 2.2L15.5 12"/>'],
  graduation: ['<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/>', '<path d="M6.5 11.8V16c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4.2"/>', '<path d="M21.5 9.5V15"/>'],
  sparkles: ['<path d="M10 4.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5z"/>', '<path d="M18.5 2.8c.3 2 .9 2.6 2.9 2.9-2 .3-2.6.9-2.9 2.9-.3-2-.9-2.6-2.9-2.9 2-.3 2.6-.9 2.9-2.9z"/>', '<path d="M18.5 15.5c.2 1.4.6 1.8 2 2-1.4.2-1.8.6-2 2-.2-1.4-.6-1.8-2-2 1.4-.2 1.8-.6 2-2z"/>'],
  cards: ['<rect x="8" y="8" width="12.5" height="13" rx="2.5"/>', '<path d="M4 16.5V6.5A2.5 2.5 0 0 1 6.5 4h9"/>'],
  pencil: ['<path d="M15 5.5 18.5 9"/>', '<path d="M4.5 19.5l.8-4L16.6 4.2a2.1 2.1 0 0 1 3 0l.2.2a2.1 2.1 0 0 1 0 3L8.5 18.7z"/>'],
  lightbulb: ['<path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', '<path d="M9.5 18.5h5M10.5 21h3"/>'],
  calendar: ['<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/>', '<path d="M3.5 10h17M8 3v4M16 3v4"/>'],
  "trophy-line": ['<path d="M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0z"/>', '<path d="M7.5 6.5H4.5a1 1 0 0 0-1 1c0 2.4 1.5 3.8 4 4M16.5 6.5h3a1 1 0 0 1 1 1c0 2.4-1.5 3.8-4 4"/>', '<path d="M12 14v4M8.5 20.5h7M10 18h4"/>'],
  "star-line": ['<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/>'],
  "bolt-line": ['<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>'],
  "fire-line": ['<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-2.8 1.8-4.6 3-6 .4 1.3 1.2 2 2 2.3C10.5 8 11.2 5.5 13 3c.5 3.5 5.5 6 5.5 12 0 3.4-2.6 6-6.5 6z"/>'],
  "clock-line": ['<circle cx="12" cy="12" r="9"/>', '<path d="M12 7v5l3.5 2"/>'],
  speed: ['<path d="M4 17a8.5 8.5 0 1 1 16 0"/>', '<path d="m12 15 3.5-4.5"/>', dot(12, 15, 1.4)],
  image: ['<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/>', '<circle cx="9" cy="10" r="1.7"/>', '<path d="m4 17 5-4.5 4 3.5 3-2.5 4.5 3.5"/>'],
  /* âm thanh / giọng nói */
  speaker: [spk(1.5), '<path d="M17 9.2a4 4 0 0 1 0 5.6"/>'],
  "speaker-on": [spk(0), '<path d="M15.5 9.2a4 4 0 0 1 0 5.6"/>', '<path d="M18.3 6.6a7.5 7.5 0 0 1 0 10.8"/>'],
  "speaker-off": [spk(0), '<path d="m16 9.5 5 5M21 9.5l-5 5"/>'],
  mic: ['<rect x="9" y="3" width="6" height="11" rx="3"/>', '<path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"/>'],
  "mic-off": ['<path d="M15 9.5V6a3 3 0 0 0-5.7-1.3M9 9v2a3 3 0 0 0 4.7 2.5"/>', '<path d="M5.5 11.5a6.5 6.5 0 0 0 10.2 5.3M18.5 11.5c0 .9-.2 1.7-.5 2.4M12 18v3M9 21h6M4 4l16 16"/>'],
  chat: ['<path d="M5 4.5h14a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-7l-4.5 3.5V17H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/>', '<path d="M8 9.5h8M8 13h5"/>'],
  headset: ['<path d="M4 14v-2a8 8 0 0 1 16 0v2"/>', '<rect x="3" y="13" width="4.5" height="6" rx="2"/>', '<rect x="16.5" y="13" width="4.5" height="6" rx="2"/>', '<path d="M19 19.5c0 1.4-1.6 2-4 2h-2"/>'],
  /* điều khiển */
  play: ['<path d="M6.5 5.5v13l11-6.5z"/>'],
  pause: ['<rect x="6.5" y="5" width="3.6" height="14" rx="1.3"/>', '<rect x="13.9" y="5" width="3.6" height="14" rx="1.3"/>'],
  stop: ['<rect x="6" y="6" width="12" height="12" rx="2.5"/>'],
  replay: ['<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.7"/>', '<path d="M4 4v4.7h4.7"/>'],
  shuffle: ['<path d="M3.5 7h3c3 0 4 2 5.5 5s2.5 5 5.5 5h3M3.5 17h3c1.5 0 2.5-.5 3.4-1.6M13.8 8.2C14.6 7.5 15.6 7 17 7h3.5"/>', '<path d="m18 4.5 2.5 2.5L18 9.5M18 14.5l2.5 2.5-2.5 2.5"/>'],
  /* mũi tên / điều hướng */
  "chevron-l": ['<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>'],
  "chevron-r": ['<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>'],
  "chevron-u": ['<path d="m5.5 14.5 6.5-6.5 6.5 6.5"/>'],
  "chevron-d": ['<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>'],
  "arrow-l": ['<path d="M20 12H4M10.5 5.5 4 12l6.5 6.5"/>'],
  "arrow-r": ['<path d="M4 12h16M13.5 5.5 20 12l-6.5 6.5"/>'],
  menu: ['<path d="M4 7h16M4 12h16M4 17h16"/>'],
  more: [dot(6, 12, 1.5), dot(12, 12, 1.5), dot(18, 12, 1.5)],
  house: ['<path d="M4 11 12 4l8 7"/>', '<path d="M6 9.5V20h12V9.5"/>', '<path d="M10 20v-5.5h4V20"/>'],
  /* thao tác / trạng thái */
  search: ['<circle cx="10.5" cy="10.5" r="6.5"/>', '<path d="m15.3 15.3 5 5"/>'],
  close: ['<path d="M6 6l12 12M18 6 6 18"/>'],
  plus: ['<path d="M12 5v14M5 12h14"/>'],
  minus: ['<path d="M5 12h14"/>'],
  check: ['<path d="m4.5 12.5 5 5L19.5 7"/>'],
  "check-circle": ['<circle cx="12" cy="12" r="9"/>', '<path d="m8 12.2 2.8 2.8 5.2-5.5"/>'],
  "x-circle": ['<circle cx="12" cy="12" r="9"/>', '<path d="m9 9 6 6M15 9l-6 6"/>'],
  info: ['<circle cx="12" cy="12" r="9"/>', '<path d="M12 11v5.5"/>', dot(12, 7.8, 1.1)],
  help: ['<circle cx="12" cy="12" r="9"/>', '<path d="M9.7 9.6a2.4 2.4 0 1 1 3.4 2.2c-.7.4-1.1.9-1.1 1.8"/>', dot(12, 16.8, 1.1)],
  lock: ['<rect x="5" y="10.5" width="14" height="10.5" rx="2.5"/>', '<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 15v2"/>'],
  unlock: ['<rect x="5" y="10.5" width="14" height="10.5" rx="2.5"/>', '<path d="M8 10.5V8a4 4 0 0 1 7.6-1.7M12 15v2"/>'],
  eye: ['<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/>', '<circle cx="12" cy="12" r="3"/>'],
  "eye-off": ['<path d="M2.5 12S6 5.5 12 5.5c1.6 0 3 .4 4.200 1.100M21.5 12S18 18.5 12 18.5c-1.600 0-3-.4-4.200-1.100"/>', '<path d="M10 10a3 3 0 0 0 4 4M4 4l16 16"/>'],
  "heart-line": ['<path d="M12 20.2S4 15.300 4 9.600A4.400 4.400 0 0 1 12 7.200 4.400 4.400 0 0 1 20 9.600c0 5.700-8 10.600-8 10.600z"/>'],
  bookmark: ['<path d="M7 3.500h10a1 1 0 0 1 1 1V21l-6-4.500L6 21V4.500a1 1 0 0 1 1-1z"/>'],
  bell: ['<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15z"/>', '<path d="M10 21h4"/>'],
  flag: ['<path d="M5 21V4"/>', '<path d="M5 4.500h12.500l-2.200 4 2.200 4H5"/>'],
  user: ['<circle cx="12" cy="8" r="4"/>', '<path d="M4.500 20.500c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>'],
  globe: ['<circle cx="12" cy="12" r="9"/>', '<path d="M12 3c2.700 2.500 4 5.500 4 9s-1.300 6.500-4 9c-2.700-2.500-4-5.500-4-9s1.300-6.500 4-9zM3 12h18"/>'],
  send: ['<path d="M21 3 10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500z"/>'],
  trash: ['<path d="M4.500 7h15M9 7V4.500h6V7M6.500 7l.8 13h9.400l.8-13M10 11v5M14 11v5"/>'],
  wrench: ['<path d="M20 7.500a4.500 4.500 0 0 1-6 5L6.800 19.700a2.200 2.200 0 0 1-3.100-3.100L11 9.500a4.500 4.500 0 0 1 5-6l-2.800 2.800.5 2.500 2.500.5z"/>'],
  settings: [...gearTeeth, '<circle cx="12" cy="12" r="6.200"/>', '<circle cx="12" cy="12" r="2.500"/>'],
};
/* biến thể đặc: tên -> danh sách thẻ (viết riêng vì tô đặc cần chọn phần nào đặc) */
const FILLED = {
  "heart-fill": ['<path d="M12 20.200S4 15.300 4 9.600A4.400 4.400 0 0 1 12 7.200 4.400 4.400 0 0 1 20 9.600c0 5.700-8 10.600-8 10.600z" fill="currentColor"/>'],
  "star-fill": ['<path d="M12 3.600l2.600 5.300 5.800.8-4.200 4.100 1 5.800L12 16.800l-5.200 2.800 1-5.800-4.200-4.100 5.800-.8z" fill="currentColor"/>'],
  "bookmark-fill": ['<path d="M7 3.500h10a1 1 0 0 1 1 1V21l-6-4.500L6 21V4.500a1 1 0 0 1 1-1z" fill="currentColor"/>'],
  "bolt-fill": ['<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z" fill="currentColor"/>'],
  "play-fill": ['<path d="M6.500 5.500v13l11-6.500z" fill="currentColor"/>'],
  "pause-fill": ['<rect x="6.500" y="5" width="3.600" height="14" rx="1.300" fill="currentColor"/>', '<rect x="13.900" y="5" width="3.600" height="14" rx="1.300" fill="currentColor"/>'],
  "stop-fill": ['<rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor"/>'],
  "speaker-fill": [spk(1.5, true), '<path d="M17 9.200a4 4 0 0 1 0 5.600"/>'],
  "speaker-on-fill": [spk(0, true), '<path d="M15.500 9.200a4 4 0 0 1 0 5.600"/>', '<path d="M18.300 6.600a7.500 7.500 0 0 1 0 10.800"/>'],
  "mic-fill": ['<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/>', '<path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6"/>'],
  "check-circle-fill": ['<circle cx="12" cy="12" r="9" fill="currentColor"/>', '<path d="m8 12.200 2.800 2.800 5.200-5.500" stroke="var(--ic-cut,#fff)"/>'],
  "x-circle-fill": ['<circle cx="12" cy="12" r="9" fill="currentColor"/>', '<path d="m9 9 6 6M15 9l-6 6" stroke="var(--ic-cut,#fff)"/>'],
  "trophy-fill": ['<path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0z" fill="currentColor"/>', '<path d="M7.500 6.500H4.500a1 1 0 0 0-1 1c0 2.400 1.500 3.800 4 4M16.500 6.500h3a1 1 0 0 1 1 1c0 2.400-1.500 3.800-4 4"/>', '<path d="M12 14v4M8.500 20.500h7M10 18h4"/>'],
  "bell-fill": ['<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15z" fill="currentColor"/>', '<path d="M10 21h4"/>'],
  "flag-fill": ['<path d="M5 21V4"/>', '<path d="M5 4.500h12.500l-2.200 4 2.200 4H5z" fill="currentColor"/>'],
  "lock-fill": ['<rect x="5" y="10.500" width="14" height="10.500" rx="2.500" fill="currentColor"/>', '<path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'],
};
/* tên cũ (icon 3D) -> tên mới; giữ nguyên mọi nơi gọi icon("...") hiện có */
const ALIAS = {
  x: "close", "g-speaker": "speaker-on", "g-mute": "speaker-off", "g-mic": "mic", "g-chat": "chat", "g-bulb": "lightbulb",
  "g-stop": "stop-fill", "g-speed": "speed", "g-scene": "image", "heart-off": "heart-line",
};
/* tên cũ được THAY bằng icon nét (còn lại: icon 3D cũ trong assets/icons dùng làm dự phòng, vd food, family, puzzle, phrases) */
const OVERRIDE = ["speaker", "mic", "check", "pencil", "cards", "heart", "heart-off", "g-speaker", "g-mute", "g-mic", "g-chat", "g-bulb", "g-stop", "g-speed", "g-scene"];
/* tên cũ có nghĩa "đang bật/đã lưu" -> bản đặc */
const LEGACY_TO = { heart: "heart-fill" };
module.exports = { ICONS, FILLED, ALIAS, OVERRIDE, LEGACY_TO };
