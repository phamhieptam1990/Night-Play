# Vũ Trụ: lời kể, tiếng ù/nhức tai, tiếng thật (nhánh vutru-giong, 2026-12-25)

Chưa commit, chưa deploy. Không đụng sw.js, landing/tinhoc/, R2.

## Đã xong
- Lời kể: manifest.json?v=MAN_V (vt-voice.js, hiện 2); thiếu id vẫn thử mp3; lỗi mạng không nhớ lại.
  Đẩy manifest mới lên R2 thì tăng MAN_V. Kiểm: scripts/vutru/check-voice.js (vi 238/238, en 239/239).
- Tiếng thật: nhạc nền + âm môi trường tắt hẳn (đo analyser -200 dB), dừng/lỗi thì trở lại; duck theo từng nguồn.
- Độ to: check-loudness.js 30 nơi đạt hết (-32.8..-30.2 LUFS, lệch 2.6 LU, peak <= -6 dBFS, hết nốt cao kéo dài).
  Đo thật trên trang (he-mat-troi, triton, sao-moc) lệch offline <= 0.3 LU.
- Nghe thử trước/sau: /Users/lap60775/a4b/luu-phien-24-12/nghe-nhac-hanh-tinh/index.html

## LÀM TIẾP TỪ ĐÂY
1. Chủ site nghe thử (chưa ai nghe bằng tai), chỉnh theo góp ý: vt-planet-scenes.js (G), vt-sound-bodies.js (LEVEL).
2. Sau mỗi lần chỉnh âm: chạy check-loudness.js (cần NODE_PATH puppeteer-core).
3. Duyệt rồi mới commit/deploy (tăng sw.js lúc deploy).
4. Chưa đo: tiếng đi bộ, phố 360°, hiệu ứng sự kiện (núi lửa...), quốc ca; chưa thử iPhone thật.
