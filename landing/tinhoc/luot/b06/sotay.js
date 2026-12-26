/* Bản ghi một trang của bài 6 (in ra hoặc đọc khi máy không vẽ được 3D). */
export const PRINT = `<h1>Tin học 10 · Bài 6: Dữ liệu âm thanh và hình ảnh</h1>
<h2>Âm thanh: lấy mẫu</h2><p>Sóng âm liên tục. Máy đo độ lớn của sóng sau những khoảng thời gian đều nhau rồi ghi thành số, gọi là lấy mẫu.
Đĩa CD lấy 44,1 nghìn mẫu mỗi giây.</p>
<h2>Dung lượng âm thanh</h2><p>Số byte = số mẫu mỗi giây × số bit mỗi mẫu × số giây ÷ 8 (một kênh, chưa nén).</p>
<p>8 kHz, 8 bit, 1 giây: 8000 × 8 × 1 ÷ 8 = 8000 byte.</p>
<h2>Điểm ảnh và độ phân giải</h2><p>Ảnh số là lưới điểm ảnh. 16 × 12 = 192 điểm. 1280 × 720 = 921 600 điểm.
Nhiều điểm thì ảnh mịn hơn nhưng nặng hơn.</p>
<h2>Màu RGB và độ sâu màu</h2><p>Mỗi điểm trộn ba kênh đỏ, lục, lam, mỗi kênh 0 đến 255 (8 bit). Ba kênh là 24 bit, khoảng 16,7 triệu màu.</p>
<table><tr><th>1 bit</th><th>4 bit</th><th>8 bit</th><th>24 bit</th></tr><tr><td>2 màu</td><td>16 màu</td><td>256 màu</td><td>khoảng 16,7 triệu màu</td></tr></table>
<h2>Nén</h2><p>Nén không mất mát (PNG, FLAC): giải nén ra y nguyên. Nén có mất mát (JPEG, MP3): bỏ bớt chi tiết khó thấy, khó nghe,
tệp nhỏ hơn nhiều nhưng không lấy lại được.</p>
<h2>Định dạng</h2><table><tr><th>PNG</th><td>ảnh, nén không mất, có nền trong suốt</td></tr>
<tr><th>JPEG</th><td>ảnh chụp nhỏ gọn, nén có mất</td></tr>
<tr><th>WAV</th><td>âm thanh thường không nén, tệp lớn</td></tr>
<tr><th>MP3</th><td>âm thanh nén có mất, nhỏ hơn WAV khoảng 10 lần</td></tr></table>`;
