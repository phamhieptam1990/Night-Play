# Tiếng thật Khám Phá Đại Dương: nguồn và giấy phép

Sinh bằng `node scripts/daiduong/audio-fetch.js` (cần ffmpeg có aac; đặt `FFMPEG=...`). Kết quả: `landing/dai-duong/audio/*.m4a` (mono AAC 64 kbps, chuẩn hoá -18 LUFS) + `sounds.json`. Tổng ~0,7 MB.

| speciesId | Tệp | Dài | Nguồn | Giấy phép | Ghi chú |
|---|---|---|---|---|---|
| ca-voi-lung-gu | ca-voi-lung-gu.m4a | 18 s | NOAA Fisheries, Passive Acoustics Group (clip Meno-song) | Phạm vi công cộng (chính phủ Mỹ) | tốc độ thật |
| ca-voi-xanh | ca-voi-xanh.m4a | 14 s | NOAA PMEL qua Commons `Blue_Whale_NE_Pacific_1x.oga` | CC0 | **tăng tốc 10 lần** (bản gốc quá trầm) |
| ca-heo-mui-chai | ca-heo-mui-chai.m4a | 15 s | Felix Blume, Freesound 161691 (qua Commons) | CC0 | hydrophone, vùng Caribbean |
| ca-nha-tang | ca-nha-tang.m4a | 6,3 s | NOAA Fisheries PA Group (clip Phma-clicks) | Phạm vi công cộng | bản gốc chỉ 6,4 s |
| hai-cau-thuong | hai-cau-thuong.m4a | 6,9 s | NOAA Fisheries PA Group (clip Phvi-roar) | Phạm vi công cộng | bản gốc chỉ 6,9 s |
| chim-canh-cut-nho | chim-canh-cut-nho.m4a | 15 s | Mikeybear, Commons | CC BY 3.0 (phải ghi tác giả) | ghi bằng điện thoại, 8 kHz |
| tom-go | tom-go.m4a | 8,5 s | NOAA PMEL Acoustics, `HB-ship-AMSNP.wav` | Công khai, dùng tự do, ghi nguồn PMEL | nền là tôm gõ, tiếng hát phía trước là cá voi lưng gù |
| ran-san-ho | ran-san-ho.m4a | 16 s | NOAA PMEL Acoustics, Damselfish clip (American Samoa) | Công khai, dùng tự do, ghi nguồn PMEL | cá thia kêu + tôm gõ, 5 kHz |

Xác minh: các tệp Commons đã đối chiếu `extmetadata` (LicenseShortName, tác giả). Clip NOAA Fisheries không ghi giấy phép riêng trên trang; là sản phẩm của nhân viên liên bang (nhóm "NOAA PAGroup") nên coi là phạm vi công cộng, vẫn ghi nguồn. PMEL ghi: "public information, may be distributed freely", yêu cầu ghi nguồn NOAA PMEL Acoustics Program và URL trang.

## Đã bỏ
- Commons `Humpbackwhale2.ogg` (CC0, "own work" không rõ nguồn): bỏ vì không xác minh được.
- Commons `Akhumphi1x.ogg` (PD, NOAA): đã tăng tốc 10 lần, đã có clip tốc độ thật tốt hơn.
- NOAA Fisheries clip của Cornell, AWI, DFO, NPI (cá voi xanh x8, hải cẩu ria, hải cẩu leopard, hải mã...): trang không ghi giấy phép và không phải tác phẩm NOAA, bỏ.
- Hải cẩu lông phương Bắc (Insley), sư tử biển: không có bản xác minh được giấy phép.
- Tiếng tôm gõ thuần: EurekAlert/WHOI ghi bản quyền, Audioboom không ghi giấy phép, bỏ.
- Miệng phun thủy nhiệt: không tìm được bản ghi tự do.
- Cá voi xanh PMEL `NETS_bluWhale.wav`: phổ chỉ có tiếng ù thấp, nghe kém.

## Nhạc nền
Cả 5 bài của **Kevin MacLeod** (incompetech.com), giấy phép **CC BY 4.0** (bắt buộc ghi công; hiện trong Cài đặt > Ghi công và dưới danh sách bài). https://creativecommons.org/licenses/by/4.0/
Đã sửa: cân độ to (đích phát -23.0 LUFS = mức trong tệp x gain), cắt lặng đầu/cuối, nén mp3 80 kbps. Sinh lại: `tts-server/.venv/bin/python scripts/daiduong/build-music.py <thư mục mp3 gốc>`.
Mặc định Overheat; chế độ bé mặc định Carefree. Nối vòng chồng mờ 4 s.

| Bài | Tệp (audio/nhac/) | ISRC | LUFS gốc -> tệp | gain |
|---|---|---|---|---|
| Overheat | overheat.mp3 | USUAN1100477 | -15.2 -> -19.0 | 0.631 |
| Carefree | carefree.mp3 | USUAN1400037 | -20.3 -> -19.0 | 0.631 |
| Enchanted Journey | enchanted-journey.mp3 | USUAN1100799 | -18.3 -> -19.0 | 0.631 |
| Reawakening | reawakening.mp3 | USUAN1400017 | -35.2 -> -19.0 | 0.632 |
| Melodie Victoria | melodie-victoria.mp3 | USUAN1100819 | -11.5 -> -19.0 | 0.631 |
