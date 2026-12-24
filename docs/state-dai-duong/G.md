# Việc G: âm thanh êm + chế độ bé (bắt đầu 2026-12-24). Chưa commit.

## LÀM TIẾP TỪ ĐÂY (24/12: VIỆC G ĐÃ XONG, chờ người điều phối duyệt)
- Đã đạt: check-sound FAIL=0; check-react common/film/edge; check-cine-flow, -ui; check-theme mobile 517 chữ + desk 696 chữ, 0 lỗi; check-contrast hộp hỏi/cài đặt; check-data.
- Ảnh: luu-phien-24-12/anh/g-{be-nhac,haiquy-quyden,phude,ipad-desk}.jpg.
- Còn lại khi deploy (không làm ở việc này): đẩy mp3 giọng kid-* lên R2; thử iPhone/iPad thật (autoplay, nhạc); nghe nhạc bằng tai.
- Script chụp: luu-phien-24-12/cong-cu/viec-g/ (t1..t8.js, board.js; chạy từ thư mục nháp có s/ pd/ md/ bk/).
- Tệp: engine/audio/*, engine/kid/*, engine/css/kp-{audio,kid}.css; dai-duong js/dd-sound.js, cine/cine-chrome.js, env/anemone.js, life/merge.js, data/nhac.json.

## Mục
- [x] N1 nhạc nền (scripts/daiduong/build-music.py, engine/audio/, data/nhac.json)
- [x] N2 tiếng thật: vào/ra ≥0,8 s, không đỉnh vọt
- [x] N3 bộ trộn + 3 thanh + nhạc tự nhỏ
- [x] K1 hộp "Ai đang khám phá?"
- [x] K2 nhạc bé, tiếng nhỏ hơn + câu báo trước
- [x] K3 vùng sâu sáng + đốm sáng
- [x] K4 loài cần hiện từ từ (species.json kidCalm)
- [x] K5 câu trấn an
- [x] Giọng mới vi/en, hai giọng
- [x] Hải quỳ (cảnh chung + phim), gồm vòng 2 (xúc tu mảnh, cong, đầu tròn, đổ màu)
- [x] Cá quỷ đen ≤15 lệnh vẽ
- [x] 6a phụ đề không hộp; 6b nút tự mờ khi kể; 6c nút Lời kể tròn; 6d khung máy quay; 6e mọi loài/theme/fs/thiết bị
- [x] Kiểm theme + tương phản + ảnh anh/g-*.jpg

Kiểm âm thanh/chế độ bé: scripts/daiduong/check-sound.js. Nén nhạc: scripts/daiduong/build-music.py.
Cá quỷ đen: 43 lệnh vẽ thật ra là cả cảnh den-long (cá rắn viper 29 mảnh); gộp theo vật liệu ở js/life/merge.js → 15.
