/* Bảng dịch EN cho rb-i18n.js: khoá = chuỗi tiếng Việt đúng như trong mã nguồn/HTML, giá trị = tiếng Anh.
 * Chuỗi ghép số/tên dùng rules (regex -> hàm). Thêm chuỗi mới: viết tiếng Việt ở nguồn rồi thêm một dòng ở đây. Bài học (R4) có chuỗi riêng. */
(function () {
  var F = { 'trên': 'top', 'dưới': 'bottom', 'trái': 'left', 'phải': 'right', 'trước': 'front', 'sau': 'back' };
  var C = { 'trắng': 'white', 'vàng': 'yellow', 'xanh lá': 'green', 'xanh dương': 'blue', 'đỏ': 'red', 'cam': 'orange' };
  var D = { ' theo chiều kim đồng hồ': ' clockwise', ' ngược chiều kim đồng hồ': ' counterclockwise', ' nửa vòng': ' by a half turn' };
  var tr = function (s) { return window.RB.i18n.t(s); };
  var map = {
    // khung + thanh tab + điều khiển
    'Chơi': 'Play', 'Tốc độ': 'Speed', 'Học': 'Learn', 'Giải': 'Solve', 'Hẹn giờ': 'Timer', 'Cài đặt': 'Settings', 'Về trang chủ': 'Back to home',
    'Khối Rubik 3D: kéo vào khối để xoay một lớp, kéo ra ngoài để xoay cả khối, chụm hai ngón để thu phóng, chạm hai lần để về góc nhìn mặc định':
      '3D Rubik\'s Cube: drag on the cube to turn a layer, drag outside to turn the whole cube, pinch to zoom, double-tap to reset the view',
    'Bóc khối ra từng mảnh': 'Peel the cube into pieces', 'Gom khối lại': 'Put the cube back together', 'Điều khiển khối': 'Cube controls',
    'Xáo': 'Shuffle', 'Xáo trộn khối': 'Shuffle the cube', 'Hoàn tác': 'Undo', 'Hoàn tác nước vừa đi': 'Undo the last move', 'Làm lại': 'Redo',
    'Làm lại nước vừa hoàn tác': 'Redo the move you undid', 'Giải giúp': 'Help solve', 'Sắp có': 'Soon', 'Đóng trình phát': 'Close player',
    'Lùi một nước': 'Back one move', 'Tiến một nước': 'Forward one move', 'Phát': 'Play', 'Phát lại': 'Replay', 'Tạm dừng': 'Pause',
    'Kéo vào khối để xoay lớp': 'Drag on the cube to turn a layer', 'Giải xong rồi!': 'Solved!',
    // giải giúp
    'Gợi ý 1 nước': 'Hint: 1 move', 'Gợi ý một nước': 'Give me one move', 'Giải cả khối': 'Solve it all', 'Đóng': 'Close',
    'Đang chuẩn bị bộ giải': 'Getting the solver ready', 'Đang chuẩn bị bộ giải, chỉ lần đầu thôi…': 'Getting the solver ready, first time only…',
    'Khối đã xong rồi': 'The cube is already solved', 'Đang tính lời giải…': 'Working out the solution…', 'Không giải được khối này': 'This cube cannot be solved',
    'Chọn cách bạn muốn được giúp.': 'Choose how you want help.', 'Không tải được bộ giải': 'Could not load the solver',
    // tab Giải
    'Chọn mặt để nhập': 'Choose a face to enter', 'Bảng màu để tô': 'Colour palette', 'Hoa văn cho người khó phân biệt màu': 'Patterns for people who find colours hard to tell apart',
    'Quét bằng camera': 'Scan with camera', 'Quét khối bằng camera': 'Scan the cube with the camera',
      'Quét camera chưa sẵn sàng, hãy nhập tay.': 'Camera scan is not ready, please enter by hand.',
    'Mở camera': 'Open camera', 'Đưa từng mặt vào khung, máy tự chụp và nhận màu. Nhanh hơn chấm từng ô.':
      'Show each face to the camera. It captures and reads the colours for you, faster than tapping every tile.',
    'Nhập tay': 'Enter by hand', 'Thêm tuỳ chọn': 'More options', 'Chạm hoặc kéo để tô màu. Ô giữa đã khoá.': 'Tap or drag to paint. The centre tile is locked.',
    'Trên': 'Top', 'Dưới': 'Bottom', 'Trái': 'Left', 'Phải': 'Right', 'Trước': 'Front', 'Sau': 'Back',
    'Hoa văn': 'Patterns', 'Xoá hết màu đã tô': 'Clear all colours', 'Xoá hết': 'Clear all', 'Xem trên khối 3D': '3D view', 'Xem 3D': '3D view',
      'Xem khối đã nhập trên khối 3D': 'Show the entered cube in 3D',
    'Giải khối này': 'Solve this cube', 'Chạm hoặc kéo ngón tay để tô màu. Ô giữa mỗi mặt đã khoá.': 'Tap or drag to paint. The centre tile of each face is locked.',
    'Đã đặt khối vào tab Chơi.': 'The cube is now in the Play tab.', 'Khối này đã được giải xong rồi.': 'This cube is already solved.',
    'Bộ giải chưa sẵn sàng, thử lại sau.': 'The solver is not ready, try again soon.', 'Đang chuẩn bị bộ giải, vài giây thôi…': 'Getting the solver ready, a few seconds…',
    'Không giải được khối này.': 'This cube cannot be solved.', 'chưa tô': 'not painted', ' (tâm, đã khoá)': ' (centre, locked)',
    // validate
    'Khối cần đủ 54 ô màu.': 'The cube needs all 54 tiles painted.', 'Có ô chưa được tô màu hoặc màu không hợp lệ.': 'Some tiles are not painted or the colour is not valid.',
    'Ô giữa mỗi mặt phải đúng màu của mặt đó (tâm khối không xoay được).': 'The centre tile of each face must match that face (centres never move).',
    'Có góc không ghép được thành một góc thật của khối (có màu bị lặp hoặc đối diện nhau trên cùng một góc).': 'A corner cannot be a real corner (a colour repeats or two opposite colours meet).',
    'Có cạnh không ghép được thành một cạnh thật của khối (có màu bị lặp hoặc đối diện nhau trên cùng một cạnh).': 'An edge cannot be a real edge (a colour repeats or two opposite colours meet).',
    'Có 1 góc bị xoay tại chỗ (cần xoay lại góc đó).': 'One corner is twisted in place (twist it back).',
    'Có 1 góc bị xoay tại chỗ theo chiều ngược lại (cần xoay lại góc đó).': 'One corner is twisted the other way (twist it back).',
    'Có 1 cạnh bị lật ngược (hai màu của cạnh đó bị đổi chỗ).': 'One edge is flipped (its two colours are swapped).',
    'Có hai mảnh bị đổi chỗ cho nhau (ví dụ hai cạnh hoặc hai góc), cần đặt lại đúng chỗ.': 'Two pieces are swapped (two edges or two corners); put them back.',
    // tab Hẹn giờ
    'Công thức xáo': 'Scramble', 'Vùng bấm giờ: giữ rồi thả để bắt đầu, chạm để dừng': 'Timer area: hold then release to start, tap to stop',
    'Sửa kết quả lần vừa rồi': 'Edit the last result', 'Cộng 2 giây (phạt)': 'Add 2 seconds (penalty)', '+2 giây': '+2 s', 'Không tính lần này (DNF)': 'Do not count this solve (DNF)',
    'Xoá lần giải vừa rồi': 'Delete the last solve', 'Xoá': 'Delete', 'Thống kê': 'Statistics', 'Điều khiển hẹn giờ': 'Timer controls',
    'Quan sát 15 giây trước khi giải': '15-second inspection before solving', 'Quan sát': 'Inspect', 'Mở danh sách các lần giải': 'Open the list of solves', 'Danh sách': 'List',
    'Xáo công thức mới': 'New scramble', 'Xáo lại': 'New scramble', 'Các lần giải': 'Solves', 'Đóng danh sách': 'Close list', 'Xoá tất cả': 'Delete all',
    'Chạm để bắt đầu quan sát': 'Tap to start inspecting', 'Giữ rồi thả để bắt đầu': 'Hold then release to start', 'Quan sát. Giữ rồi thả để chạy': 'Inspecting. Hold then release to run',
    'Chạm để dừng': 'Tap to stop', 'Giữ thêm chút nữa…': 'Keep holding…', 'Thả tay để chạy': 'Release to run', 'chưa có': 'none',
    'Trung bình 5 lần gần nhất': 'Average of last 5', 'Trung bình 12 lần gần nhất': 'Average of last 12', 'Kỷ lục cá nhân': 'Personal best', 'Lần': 'Solves',
    'Vừa xong': 'Just now', 'Quá 17 giây: DNF': 'Over 17 s: DNF', 'giây còn lại': 'seconds left', 'Quá 15 giây: bị cộng 2 giây': 'Over 15 s: +2 s penalty',
      'Chưa có lần giải nào.': 'No solves yet.',
    // cài đặt
    'Giao diện': 'Appearance', 'Màn hình': 'Display', 'Chế độ': 'Mode', 'Tự động': 'Automatic', 'Sáng': 'Light', 'Tối': 'Dark', 'Theo thiết bị của bạn': 'Follows your device',
    'Bộ màu khối': 'Cube colours', 'Chuẩn': 'Classic', 'Stickerless': 'Stickerless', 'Pop': 'Pop', 'Neon đêm': 'Night neon', 'Mù màu': 'Colour-blind',
    'Chạm để đổi màu khối ngay. Bộ Mù màu thêm hoa văn lên từng ô.': 'Tap to recolour the cube right away. The colour-blind set adds a pattern to each tile.',
    'Xem thử trên khối': 'Preview on the cube', 'Điều khiển': 'Controls', 'Độ nhạy kéo xoay': 'Drag sensitivity', 'Thấp': 'Low', 'Cao': 'High',
    'Âm thanh và rung': 'Sound and haptics', 'Tiếng tách khi xoay': 'Click sound when turning', 'Âm thanh hiệu ứng': 'Sound effects', 'Âm lượng': 'Volume', 'Giọng Rubi': 'Rubi\'s voice', 'Rubi đọc lời hướng dẫn trong bài học': 'Rubi reads the lesson lines aloud', 'Nghe thử': 'Play a sample',
    'iPhone đang gạt im lặng thì không có tiếng. Nghiêng khối cần máy có cảm biến.': 'No sound while the iPhone silent switch is on. Tilting needs a motion sensor.',
    'iPhone đang gạt im lặng thì không có tiếng. Máy này chưa hỗ trợ nghiêng khối.': 'No sound while the iPhone silent switch is on. Tilting is not supported on this device.',
    'Rung nhẹ': 'Haptic feedback',
      'Nghiêng điện thoại để nghiêng khối': 'Tilt the phone to tilt the cube',
    'Cần máy có cảm biến. iPhone sẽ xin quyền khi bật.': 'Needs a motion sensor. iPhone will ask for permission.', 'Máy này chưa hỗ trợ.': 'Not supported on this device.',
    'Hiệu ứng': 'Effects', 'Pháo giấy khi giải xong': 'Confetti when solved', 'Quay điện ảnh khi tự giải': 'Cinematic camera during auto-solve', 'Giảm chuyển động': 'Reduce motion',
    'Tắt xoay nền, pháo và quay điện ảnh. Tự bật nếu máy bạn đã yêu cầu.': 'Turns off idle spin, confetti and cinematic camera. On automatically if your device asks for it.',
    'Chữ': 'Text', 'Cỡ chữ': 'Text size', 'Nhỏ': 'Small', 'Vừa': 'Medium', 'Lớn': 'Large', 'Rất lớn': 'Extra large', 'Ngôn ngữ': 'Language', 'Tiếng Việt': 'Tiếng Việt', 'English': 'English',
    'Khác': 'More', 'Quay về trang chủ': 'Go to the home page', 'Trang chủ': 'Home',
    'Bài học': 'Lesson', 'Kéo lên để đọc thêm': 'Drag up to read more', 'Thu gọn bài học': 'Collapse lesson'
  };
  Object.assign(map, {   // V9: Cài đặt kiểu iOS, băng công thức, kiểu khối
    'Xem trước. Chạm ký hiệu để đổi nước hiện tại.': 'Preview. Tap a move to change the current one.', 'Xem trước': 'Preview',
      'Khối với bộ màu và kiểu đang chọn': 'Cube in the selected colours and style',
    'Bộ màu': 'Colour set', 'Cách cầm khối': 'How you hold the cube', 'Khối tự xoay khi chờ': 'Spin the cube while idle',
    'Chỉ lúc khối đã giải, chạm là dừng': 'Only while solved; a touch stops it', 'Mặt trên (U)': 'Top face (U)', 'Mặt trước (F)': 'Front face (F)',
    'Về mặc định (vàng trên, xanh lá trước)': 'Back to default (yellow top, green front)', 'Màu phím xoay': 'Turn key colour', 'Màu phím': 'Key colour',
    'Theo màu khối': 'Match the cube', 'Một màu': 'One colour',

    'Một màu: phím chỉ còn chữ, để nhớ theo vị trí.': 'One colour: keys show letters only, so you learn by position.',
    'Áp cho chơi tự do, xáo, thư viện và luyện công thức. Bài học, khoá học vẫn cầm vàng ở trên; quét camera, bịt mắt và xáo WCA cầm trắng ở trên.': 'Used for free play, scrambles, the library and algorithm drills. Lessons and courses still hold yellow on top; camera scan, blindfold and WCA scrambles hold white on top.',
    'Trắng': 'White', 'Vàng': 'Yellow', 'Xanh lá': 'Green', 'Xanh dương': 'Blue', 'Đỏ': 'Red', 'Cam': 'Orange', 'Kiểu khối': 'Cube style', 'Băng công thức': 'Move tape', 'Quay lại Cài đặt': 'Back to Settings', 'Tươi (TikTok)': 'Vivid (TikTok)',
    'Viền đen': 'Black edges', 'Viền trắng': 'White edges', 'Tuỳ chỉnh': 'Custom', 'TikTok vàng': 'TikTok yellow', 'Tối giản': 'Minimal', 'Mẫu nhanh': 'Quick styles', 'Mẫu': 'Style',
    'Màu': 'Colours', 'Màu nền': 'Background', 'Màu chữ': 'Text colour', 'Mặc định': 'Default', 'Trong suốt': 'Clear', 'Tự động': 'Automatic', 'Tự chọn màu': 'Custom colour',
    'Chữ': 'Text', 'In đậm': 'Bold', 'Cỡ chữ': 'Text size', 'Bố cục': 'Layout', 'Nước hiện tại': 'Current move', 'Nền nhạt': 'Tint', 'Ô đảo màu': 'Inverted box', 'Gạch chân': 'Underline',
    'Số dòng': 'Lines', '1 dòng cuộn': '1 line, scrolls', 'Tối đa 2 dòng': 'Up to 2 lines',
      'Nước đang chạy; kiểu ô đảo màu giống video hướng dẫn trên TikTok.': 'The move being played; the inverted box matches TikTok tutorial videos.',
    'Màu chữ gần giống màu nền nên đã tự chỉnh sang đen để dễ đọc.': 'Text was too close to the background, so it switched to black for legibility.',
    'Màu chữ gần giống màu nền nên đã tự chỉnh sang trắng để dễ đọc.': 'Text was too close to the background, so it switched to white for legibility.',
    'Khối': 'Cube', 'Kính mờ': 'Frosted glass', 'Đặt lại mặc định': 'Reset to defaults', 'Huỷ': 'Cancel', 'Đã đặt lại': 'Reset done',
    'Đặt lại mọi cài đặt giao diện? Tiến độ học, thời gian và huy hiệu được giữ nguyên.': 'Reset all appearance settings? Your learning progress, times and badges are kept.',
    'Đưa giao diện, điều khiển, âm thanh và hiệu ứng về mặc định. Tiến độ học, thời gian và huy hiệu được giữ nguyên.':
      'Resets appearance, controls, sound and effects to their defaults. Your learning progress, times and badges are kept.', 'Mặt khuất (giữ nút con mắt)':
      'Hidden faces (hold the eye button)', 'Lật xem phía sau': 'Flip to the back', 'Ô nhìn phía sau': 'Back-view window', 'Khung trong suốt': 'Transparent frame', 'Luôn bật ô / khung':
      'Always on', 'Giữ nút con mắt thì lật xem phía sau': 'Holding the eye button flips to the back', 'Giữ để xem phía sau': 'Hold to see the back',
      'Stickerless: thân liền màu, không viền đen. Đổi ngay trên khối, không cần tải lại.': 'Stickerless: solid-colour pieces, no black edges. Changes apply instantly.',
    'Độ bo góc': 'Corner roundness', 'Ít': 'Low', 'Vừa': 'Medium', 'Nhiều': 'High', 'Khe hở': 'Gaps', 'Khít': 'Tight', 'Nhỏ': 'Small', 'Lớn': 'Large', 'Rất lớn': 'Extra large',
    'Bàn phím cho tay trái': 'Left-handed keypad', 'Cỡ phím': 'Key size',
      'Bàn phím: tay trái đổi bố cục cho người thuận tay trái.': 'Keypad: left-handed mirrors the layout for left-handed players.',
    'Pháo và quay điện ảnh. Giảm chuyển động nằm ở mục Trợ năng.': 'Confetti and cinematic camera. Reduce motion is under Accessibility.', 'Trợ năng': 'Accessibility',
      'Hoa văn cho người mù màu': 'Patterns for colour-blind users',
    'Giảm chuyển động tắt xoay nền, pháo và quay điện ảnh; tự bật nếu máy bạn đã yêu cầu. Mù màu thêm hoa văn lên từng ô.':
      'Reduce motion turns off the idle spin, confetti and cinematic camera; it switches on if your device asks for it. The colour-blind option adds a pattern to each tile.',
    'Lướt ngang để xem, chạm để đổi. Bộ Mù màu thêm hoa văn lên từng ô.': 'Swipe to browse, tap to apply. The colour-blind set adds a pattern to each tile.', 'Xong': 'Done',
      'Quay về trang chủ': 'Back to home', 'Ngôn ngữ': 'Language'
  });
  var rules = [
    [/^Xoay mặt (trên|dưới|trái|phải|trước|sau)( theo chiều kim đồng hồ| ngược chiều kim đồng hồ| nửa vòng)$/, function (r) { return 'Turn the ' + F[r[1]] + ' face' + D[r[2]]; }],
    [/^Bước (\d+): (.+)$/, function (r) { return 'Step ' + r[1] + ': ' + tr(r[2]); }],
    [/^Công thức xáo: (.*)$/, function (r) { return 'Scramble: ' + r[1]; }],
    [/^Số lần giải: (\d+)$/, function (r) { return 'Solves: ' + r[1]; }],
    [/^(.+): chưa có$/, function (r) { return tr(r[1]) + ': none'; }],
    [/^Ao5 tại lần (\d+)$/, function (r) { return 'Ao5 at solve ' + r[1]; }],
    [/^Cộng 2 giây cho lần (\d+)$/, function (r) { return 'Add 2 seconds to solve ' + r[1]; }],
    [/^Đánh dấu DNF cho lần (\d+)$/, function (r) { return 'Mark solve ' + r[1] + ' as DNF'; }],
    [/^Xoá lần (\d+)$/, function (r) { return 'Delete solve ' + r[1]; }],
    [/^Hàng (\d), cột (\d): (.+?)( \(tâm, đã khoá\))?$/, function (r) {
      return 'Row ' + r[1] + ', column ' + r[2] + ': ' + (C[r[3]] || tr(r[3])) + (r[4] ? ' (centre, locked)' : '');
    }],
    [/^Tốc độ ([\d.]+) lần, bấm để đổi$/, function (r) { return 'Speed ' + r[1] + 'x, tap to change'; }],
    [/^Mặt (trên|dưới|trái|phải|trước|sau) · (\d)\/(\d)$/, function (r) { return F[r[1]].replace(/^./, function (c) { return c.toUpperCase(); }) + ' face · ' + r[2] + '/' + r[3]; }],
    [/^Mặt (trên|dưới|trái|phải|trước|sau), tâm (.+)$/, function (r) { return F[r[1]] + ' face, centre ' + C[r[2]]; }],
    [/^Mặt (trên|dưới|trái|phải|trước|sau) \(tâm (.+)\) · (\d)\/9$/, function (r) { return F[r[1]].replace(/^./, function (c) { return c.toUpperCase(); }) + ' face (centre ' + C[r[2]]
      + ') · ' + r[3] + '/9'; }],
    [/^Mặt (trên|dưới|trái|phải|trước|sau)(, đã đủ 9 ô)?(, đang chọn)?$/, function (r) { return F[r[1]] + ' face' + (r[2] ? ', all 9 tiles done' : '') + (r[3] ? ', selected' : ''); }],
    [/^Màu (.+), đã tô (\d+) trên 9 ô$/, function (r) { return C[r[1]] + ', ' + r[2] + ' of 9 tiles painted'; }],
    [/^Còn (\d+) ô chưa tô màu\. Tô hết 54 ô rồi bấm lại\.$/, function (r) { return r[1] + ' tiles still unpainted. Paint all 54, then tap again.'; }],
    [/^Màu của mặt (.+) phải có đúng 9 ô, hiện có (\d+) ô\.$/, function (r) { return 'Each face colour needs exactly 9 tiles; ' + r[1] + ' has ' + r[2] + '.'; }]
  ];
  window.RB = window.RB || {}; window.RB.i18nEn = { map: map, rules: rules };
})();
