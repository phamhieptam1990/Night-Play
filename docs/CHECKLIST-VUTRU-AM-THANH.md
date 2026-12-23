# Checklist: bộ âm thanh riêng cho từng thiên thể (/vu-tru/)

Mở 2026-12-23. Opus điều phối, Sonnet làm. Hai phần chạy song song, tệp tách riêng.

## A. Nền âm thanh tổng hợp theo thiên thể (Web Audio, không tệp)
- [x] A1 `js/vt-sound-bodies.js`: bảng hồ sơ cho đủ 28 id trong data/bodies.json (cùng nhóm thì dùng chung một mẫu, khác tham số)
- [x] A2 `js/vt-sound-body.js`: bộ phát nền theo hồ sơ, gắn vào ctx/master của vt-cine-audio (không tạo AudioContext thứ 2); đổi thiên thể thì chuyển mượt (crossfade ~1,2 s)
- [x] A3 Nối `vt:scene {scene:'body', id}` → phát hồ sơ; rời cảnh body thì tắt; tôn trọng Cài đặt Âm thanh, duck khi lời kể đọc, Giảm chuyển động không ảnh hưởng
- [x] A4 Hạ cánh (vt-cine-land) và đi bộ (vt-walk-sound) giữ như cũ, không chồng hai nền
- [x] A5 Kiểm: `__vt.sound.body.profile(id)` trả hồ sơ; đi qua 28 thiên thể console sạch; CPU không tăng rõ (≤ 12 nút dao động mỗi hồ sơ)

## B. "Tiếng thật" từ tàu thăm dò (bản ghi/sonification công khai)
- [x] B1 Tìm nguồn: chỉ NASA/JPL (phạm vi công cộng) hoặc giấy phép cho phép dùng lại (ghi rõ); ESA thì kiểm giấy phép từng tệp. Ghi vào `img/NGUON.md` mục "Âm thanh thật"
- [x] B2 Tệp `audio/real/<id>-<n>.mp3` (mono 64 kbps, ≤ 60 s, ≤ 600 KB) + `data/sounds-real.json` (id thiên thể → danh sách {file, title vi/en, mô tả vi/en: thật hay chuyển đổi từ sóng radio/plasma, tàu, năm, nguồn, giấy phép})
- [x] B3 `js/vt-sound-real.js` + `js/vt-ui-sound-real.js` + `css/vt-ui-sound-real.css`: nút "Nghe tiếng thật" chèn vào sheet thiên thể bằng quan sát #vt-card (như vt-ar-ui.js, không sửa vt-ui-card.js); thiên thể không có bản ghi thì không hiện nút
- [x] B4 Phát: dừng lời kể (vt-voice), duck nền A, có thanh tiến độ + chú thích "Âm thật / Dữ liệu chuyển thành âm"
- [x] B5 Cổng mobile: MOBILE-AGENT-GATE mục D, check-contrast, check-mobile-layout --real sáng/tối fs1/fs4

## D. Quốc ca từng nước (sheet quốc gia)
> Xong 2026-12-23: 171/207 nước nhúng (.m4a AAC mono 64 kbps, ~118 MB; máy không có ffmpeg/lame nên nén bằng afconvert, đuôi .m4a thay mp3), 36 nước link YouTube. Tệp >1,5 MB: 7 (bài dài, không có công cụ cắt). Còn lại: đẩy audio/anthem lên R2 (C1).
- [x] D1 Bộ quét Wikimedia Commons (`scripts/vutru/anthems-fetch.js`): mỗi ISO3 tìm bản ghi quốc ca có giấy phép tự do (ưu tiên US Navy Band = phạm vi công cộng, hoặc PD/CC0/CC BY/CC BY-SA), lấy bản mp3 Commons chuyển mã; ghi `data/anthems.json` {ISO3: {file, title vi/en, performer, license, src}} hoặc {yt: url tìm YouTube} nếu không có bản tự do
- [x] D2 Tệp `audio/anthem/<ISO3>.mp3` (mono 64–96 kbps) — để lên R2 như voice
- [x] D3 `js/vt-anthem.js` + `js/vt-ui-anthem.js` + `css/vt-ui-anthem.css`: hàng "Quốc ca" trong sheet quốc gia (chèn bằng quan sát, không sửa vt-ui-country.js); có bản tự do → nút phát + tiến độ + tên bài + giấy phép; không có → nút "Xem trên YouTube" mở tab mới
- [x] D4 Phối hợp phát: sự kiện chung `vt:media-play {src}` — ai phát thì phát sự kiện, bộ khác nghe thấy thì dừng (lời kể, tiếng thật, quốc ca); duck nền
- [x] D5 Cổng mobile như B5; ghi nguồn vào img/NGUON.md

## C. Sau cùng
- [ ] C1 Đẩy audio/real lên R2 (voice-r2.js) nếu cần; cập nhật docs/STATE-KHAM-PHA-VU-TRU.md
- [ ] C2 Opus duyệt: nghe thử (ghi wav), ảnh sheet sáng/tối
