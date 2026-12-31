/* Nguồn duy nhất cho mặc định của mọi khoá RB.set (cài đặt giao diện). rb-set.js get(k, d) trả RB.DEFAULTS[k] khi chưa có giá trị (rồi mới tới d).
 * Lý do chọn: khối Stickerless bộ Tươi = thân liền màu, màu rực rõ nhất trên cả nền sáng lẫn tối, giống mẫu người dùng thích; bo vừa + khe khít cho khối gọn, ít
 * viền đen (đỡ rối mắt khi nhìn lướt); băng công thức "iOS" vì nhẹ và hợp khung kính mờ của app (mẫu TikTok vàng chiếm nhiều chỗ, nên là lựa chọn riêng);
* mặt khuất: giữ nút con mắt thì lật camera ra phía sau (khối thật, không vẽ giả); âm/rung/pháo/quay điện ảnh bật; giảm chuyển động, cỡ chữ, chế độ sáng-tối và ngôn ngữ theo hệ thống/trình
 * duyệt
 * (khoá không có ở đây = "theo hệ thống"). KEYS = các khoá bị xoá khi "Đặt lại mặc định"; tiến độ (rb-times, rb-lessons*, rb-course*, rb-srs, rb-badges, rb-bld*, rb-daily…) nằm
 * ở khoá localStorage khác nên KHÔNG bị đụng. Module khác (vd. chế độ điều khiển V4) thêm khoá của mình: RB.DEFAULTS.KEYS.push('khoá'); RB.DEFAULTS.values.khoá = giá trị. */
export const values = {
  color: 'tuoi', cubeKind: 'stickerless', cubeRound: 'mid', cubeGap: 'tight', tape: { preset: 'ios' }, xrayStyle: 'flip', xrayAlways: false,
  sound: true, vol: 0.8, glass: true, haptic: true, fx: true, cine: true, sens: 1, 'kp-lefty': false, 'kp-size': 'M', 'kp-lesson': true, 'kb-map': 'letters', size: 3, hold: 'DF', keycolor: 'cube',
    spin: false, voice: true, quality: 'auto', 'install-off': false
};
export const KEYS = ['color', 'colorPrev', 'cubeKind', 'cubeRound', 'cubeGap', 'tape', 'xrayStyle', 'xrayAlways', 'sound', 'vol', 'glass',
  'haptic', 'fx', 'cine', 'reduce', 'sens', 'kp-lefty', 'kp-size', 'kp-lesson', 'kb-map', 'size',
  'themeMode', 'fs', 'gyro', 'hold', 'keycolor', 'spin', 'ctl', 'voice', 'quality', 'qAuto', 'install-off'];
// Cài đặt lưu ở khoá localStorage riêng (ngoài 'rb-set'). Ngôn ngữ (lang) cố ý không đặt lại; tiến độ, thời gian, huy hiệu, yêu thích, khối dở không nằm ở đây.
export const LOCAL = ['theme', 'rb-fs', 'rb-insp', 'rb:help-mode', 'rb-cb'];
window.RB = window.RB || {}; window.RB.DEFAULTS = { values, KEYS, LOCAL };
