/* Chuỗi EN cho bàn phím (rb-keypad.js, rb-keymap.js): bổ sung vào bảng RB.i18nEn.map (rb-i18n.js quét DOM nên tự dịch). */
const RB = window.RB = window.RB || {}, en = RB.i18nEn = RB.i18nEn || { map: {}, rules: [] };
Object.assign(en.map, {
  'Bàn phím': 'Keypad', 'Bàn phím xoay nhanh': 'Fast-turn keypad', 'Bàn phím xoay nhanh bằng hai ngón cái': 'Fast-turn keypad for both thumbs',
  'Thoát bàn phím': 'Close keypad', 'Tốc độ': 'Speed', 'Tay trái': 'Left hand', 'Cỡ S': 'Size S', 'Cỡ M': 'Size M', 'Cỡ L': 'Size L',
  'Lớp Shift: B, E, S và nước rộng': 'Shift layer: B, E, S and wide moves', 'Lặp nước vừa rồi: R R thành R2': 'Repeat the last move: R R becomes R2',
  'Phím tắt': 'Shortcuts', 'Phím tắt trên bàn phím máy tính': 'Computer keyboard shortcuts', 'Đóng phím tắt': 'Close shortcuts',
  'Bấm ? để mở/tắt bảng phím tắt. Backspace = hoàn tác.': 'Press ? to toggle this map. Backspace = undo.',
  'Chế độ Tốc độ: 70 ms mỗi nước, góc nhìn cố định': 'Speed mode: 70 ms per move, fixed view'
});
Object.assign(en.map, {
  'Cách xoay lớp': 'Turn control', 'Vuốt vùng': 'Swipe zones', 'Kéo theo ô': 'Drag stickers',
  'Vuốt vùng: vuốt ở hàng/cột nào xoay lớp đó, không cần trúng ô. Kéo theo ô: kéo đúng ô muốn xoay. Bàn phím: hai ngón cái bấm phím; tay trái lật gương bố cục.':
    'Swipe zones: swipe along a row or column to turn that layer, no need to hit a sticker. Drag stickers: drag the exact sticker. ' +
    'Keypad: press keys with both thumbs; left-handed mirrors the layout.'
});
Object.assign(en.map, { 'Thêm': 'More', 'Thêm: làm lại, bóc khối': 'More: redo, peel', 'Bóc khối': 'Peel cube' });
Object.assign(en.map, { 'Luyện tập & huy hiệu': 'Practice & badges', 'Thử thách hôm nay': 'Daily challenge', 'Xem lại hướng dẫn': 'Replay the tour' });
