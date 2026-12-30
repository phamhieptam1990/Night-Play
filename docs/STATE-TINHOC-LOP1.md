# STATE Tin học lớp 1 (nhánh tinhoc-lop1, worktree /Users/lap60775/a4b/game-tinhoc1)
**29/12: P6, P7 xong mã (đủ mp3 trên R2), CHƯA commit, push, deploy; chưa thử iPhone 11 thật.**
LÀM TIẾP (khi user bảo deploy): 1) commit; 2) deploy kèm `bash scripts/learn/voice-r2-put.sh index.json` (index.json trên R2 thiếu 173 khoá lớp 1; repo là tập chứa đủ của R2, nếu main thêm giọng mới thì gộp trước); 3) bump sw.js; 4) thử iPhone 11.
CỔNG 29/12: walk đạt (b09 đã sửa ủng, 20/20); contrast, config, build, check-moi đạt; inclusive lớp 10 còn 4 P2; `scripts/cozygame/check.js` KHÔNG chạy xong (hết giờ ở game đầu bao-nhieu-giay, chạy trên bản game-deploy cũng vậy).
P7 đã làm: nhấc hình vật lún sàn (core/touch.js lift, lib.js kiểm sàn), trang Mới tin-hoc-lop-1, nhãn "lớp 1 và 3–12", /tinhoc/ dùng menu chung (css/th-nav.css), trang lớp có Trang chủ (th-home), sitemap lop-1, serve-tinhoc hàng đợi 128.
Đọc docs/PLAN-TINHOC-LOP1.md + docs/TINHOC-BE-KIT.md. Mục 7 của kế hoạch là danh sách việc.
## P1 XONG (27/12), chờ Opus duyệt ảnh; chưa commit
- [x] A mở lớp 1 ở khung (lop-1/config.js, build-tinhoc, cổng chọn lớp, đường tắt /tinhoc1, check-tinhoc-*)
- [x] B lõi be/core  - [x] C căn nhà  - [x] D b01, b02  - [x] E walk.js  - [x] F TINHOC-BE-KIT.md
- [x] Cổng mục 6: walk nha/b01/b02 ở 375x553, 414x896, 896x414, 768x1024, 1280x800 (fs1+fs4, sáng+tối) fail [] errs []; contrast đạt; inclusive P1:0 P2:0 (P3: nút loa ở trên)
## Opus duyệt P1 (27/12): đạt phần lớn, đã sửa trong P2
- b02 cảnh 3: bỏ hẳn phích cắm/ổ điện, thay bằng nút nguồn. - Cảnh bài lơ lửng giữa trời: thêm phòng.
- Đuôi chuột máy tính là chuỗi hạt rời: làm dây liền. - Điện thoại ngang: cảnh to hơn.
## P2 XONG (27/12), đã duyệt, đã commit
- [x] A sửa P1: b02 cảnh 3 dùng nút nguồn (bỏ phích, ổ, dây); cảnh có phòng/sân (core/phong.js); dây chuột liền; máy ngang cảnh to hơn; xoay máy giữ việc (ctx.mem)
- [x] B b03 (nút nguồn, chờ khởi động, tua lại tranh, gọi người lớn sạc pin, tàu bốn việc)  - [x] b04 (Bit ngồi/vận động trong cảnh)  - [x] b05 (chạm, kéo, đường cong, vuốt, dán tự do)
- [x] Cổng: walk nha/b01-b05 5 cỡ x fs1/4 x sáng/tối 120/120; xoay 414x896 5/5; 60 fps; contrast, fs-squeeze, inclusive (P1:0 P2:0), tinhoc-config đạt
## P3 XONG (27/12), đã duyệt, đã commit
- [x] A sửa khung dọc (core/world.js; cảnh b01-b05 xếp lại), b04 cửa sổ tối có trăng sao, mái nhà cỡ chữ 4
- [x] B b06 (chuột), b07 (bàn phím), b08 (vẽ) + loi.js, READY, món đồ 6-8
- [x] Cổng mục 6: walk nha, b01-b08 (5 cỡ x fs1/4 x sáng/tối) đạt; xoay, fs-squeeze, contrast, inclusive P1:0 P2:0, config đạt; 60 fps (59-60, Chrome trên Mac)
- Còn: vùng chạm chưa đủ 55% chiều cao ở vài cảnh (b03 s1-s2 48-54%, b04 s4-s5 46-50%, b05 s4-s5 49-54%, b08 s3 48-50%)
- Giọng: bộ sinh mp3 cần đọc thêm loi.js của b06, b07, b08

## Opus duyệt P3 (27/12): b07, b08 và lời đạt; phải sửa trong P4
- b06: con chuột máy tính không nhận ra (cục xanh có hai lá cờ). - b07 cảnh 5: phím xuống dòng đè phím H, M, V.
- Khung dọc: b05 cảnh 4 sách bị kéo dài, b04 cảnh 3 mặt trời và mây méo. BỎ mức 55%: không kéo giãn hình để đạt số đo.
- Trang trí tường (cửa sổ, kệ) nằm sau nút và vật ở khung dọc: rối, phải ẩn hoặc dời.
## P4 XONG (27/12), đã duyệt, đã commit
- [x] A chuột máy tính dựng lại (core/mouse3d.js), màn b06 to hơn; b07 phím xuống dòng tách riêng; b05 sách và b04 trời không méo; trang trí tường tự ẩn/dời (core/phong.js arrange); b08 LOI.s1 đổi đúng câu
- [x] B b09, b10, b11 + loi.js, READY, món đồ 9-11; lõi dùng chung core/robot.js, nut3d.js, san.js, lenh.js, vong.js, bit-canh.js
- [x] Cổng: walk nha/b01-b11 (5 cỡ x fs1/4 x sáng/tối) đạt; xoay 414x896 đạt sau khi sửa b05, b09; 60 fps (60-61, Chrome trên Mac); contrast, fs-squeeze (b05-b08 cảnh 5, b09-b11 cả 5 cảnh), inclusive P1:0 P2:0, config đạt
- walk.js/lib.js có thêm phép kiểm hai vật chạm che nhau.
## Bước kế
Opus duyệt P4 (27/12). MP3 b01-b11 + căn nhà ĐỦ trên R2 (342 câu: 336 tệp thu riêng, tải ngược khớp; 6 câu "Đi học." "Một."…"Năm." dùng lại tệp cũ của web, nghe thử xem có lệch giọng không).
## Còn chưa ưng (để đợt sau)
- Chưa thử trên iPhone 11 thật (vẽ b08, đẩy chuột b06).
## Lỗi đã gặp (đã sửa)
- Vùng chạm đè nhau (cả b01, b02): touch.js tự tách. Nhãn trùng làm check-inclusive báo kẹt Tab: đánh số nhãn.
- Đã thêm `busy()` vào luot/core/kit-nha-may.js (chỉ thêm, không đổi hành vi).
- Cổng 8131 đang bị máy chủ khác (game-deploy) giữ: dùng cổng khác, không tắt.
## Để sau
- P7: sinh giọng mp3 (đang giọng máy), trang Mới, chữ "Tin học lớp 3-12" ở landing/index.html.

## Opus duyệt P5 (28/12): ảnh và lời đạt; sửa trong P6
- b12 cảnh 3 giao diện sáng, lúc đêm: chữ tiêu đề đậm nằm trên nền tối, khó đọc; đổi chữ sáng khi ctx.dim cao, và làm sáng thêm ngoài quầng đèn.
- b13 cảnh 5: Bit tìm bọ trên 15 giây, bé chỉ ngồi xem; rút ngắn hoặc cho bé chạm giúp.
- b12 cảnh 4: cái cần vàng của máy phân loại trông như cái mỏ; làm cho ra tấm gạt.

## P5 (b12, b13) XONG 28/12, đã duyệt, đã commit; mp3 ĐỦ trên R2 (68 câu, tải ngược khớp). TTS cần `export TTS_KEY` lấy từ plist như scripts/ngoaingu/voice-resume.sh
- b12 Nếu... thì...: gạt mưa/nắng (Bit tự lấy ô/mũ), cửa tự mở khi có người, đèn đêm, máy phân loại quả, đặt luật cho robot
- b13 Bắt bọ: mũi tên quay nhầm, thiếu bước, thừa bước (mỗi cảnh 2 đường), vòng lặp sai số, bé giấu bọ cho Bit tìm (2 lần)
- Lõi mới: core/do-neu.js, core/bo.js, ctx.dim(a, quầng) ở core/lesson.js, yard({ back, front }) ở core/lenh.js; items 12-13; READY 1-13
- Cổng trước lần sửa cuối: walk nha,b12,b13 (5 cỡ x fs1/4 x sáng/tối) 60/60; walk b01-b11 375x553 + 896x414 22/22; contrast, inclusive P1:0 P2:0, fs-squeeze b12 đạt
- Cổng sau lần sửa cuối: xoay b12,b13 2/2; b13 có tiếng 1/1; walk b13 đủ 20/20; b12 375x553/414x896/768x1024 sáng 6/6; b10 2/2;
  fs-squeeze b13 + b12 cảnh 1 đạt; inclusive b13 P1:0 P2:0; contrast b13 đạt; config, build-tinhoc đạt
- Chưa chạy lại sau lần sửa cuối: nha, b01-b09, b11 (không tệp nào của chúng đổi sau lượt chạy trước)
- Còn yếu: b13 trên máy thấp (H < 700) hàng ô lệnh rộng hơn bàn sân; mặt tối b12 cảnh 3 lúc đêm khá mờ ngoài quầng đèn; hai bài chưa có mp3 (giọng máy)
- Lệnh chạy lại: `python3 scripts/ngoaingu/serve-tinhoc.py 8124`; NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules;
  `node scripts/ngoaingu/be/walk.js nha,b12,b13 375x553,414x896,896x414,768x1024,1280x800 1,4 light,dark --im` (~25 phút)
- Lưu ý walk: lượt có tiếng chậm, kịch bản cảnh có nhân vật tự chạy lâu phải kết bằng ["wait"] (b13 cảnh 5)

## P6 (b14-b16 + ba chỗ sửa P5) MÃ XONG 28/12, chờ Opus duyệt; chưa commit, chưa mp3
- [x] A: core/lesson.js ctx.dim (body.dem đổi chữ trắng, ngoài quầng đèn tối tối đa 0.46), b13/bang.js walk({speed, from}), b12/do.js tấm gạt ngang
- [x] B: core/an-toan.js, core/hinh-an-toan.js, b14, b15, b16 (b16/giay.js + giay.css = giấy khen + bản in 1 trang), items 14-16, READY 1-16,
  plans b14-b16, nha.js kiểm đủ 16 bài, rooms.js tranh phòng khách treo lệch trái
- Cổng đạt: walk nha,b14,b15,b16 80/80; walk b12,b13 40/40; b01-b11 375x553+896x414 22/22; b14-b16 có tiếng 3/3; contrast, fs-squeeze,
  inclusive (P1:0 P2:0) b14-b16; config, build-tinhoc; bản in 1 trang
- Sau lượt trên có sửa b14/canh-nhan.js (cảnh 2, 4: còn vùng chạm sau xoay máy; máy tính bảng không che mặt mẹ). Lượt xoay cũ b14 hỏng vì lỗi này.
  Đã chạy lại: walk b14 20/20, xoay b14 414x896 1/1, xoay b14-b16 375x553 3/3, có tiếng b14 1/1, inclusive b14 cảnh 2, 4 đạt
- contrast, fs-squeeze b12, b13 sau việc A: đạt. Chưa chạy: đo giờ b13 cảnh 5 (ước 9-10 giây kể cả lời, mục tiêu 6-8)
- Lệnh chạy tiếp: `python3 scripts/ngoaingu/serve-tinhoc.py 8124`; NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules;
  `node scripts/ngoaingu/be/walk.js b14 375x553,414x896,896x414,768x1024,1280x800 1,4 light,dark --im`; thêm `414x896 1 light --xoay`
- Ảnh: /private/tmp/claude-501/s/700652082277/scratchpad/p6-*.png, mid6/ (chọn lệch, in.png), cert/
- Còn yếu: máy 375x553 món đồ ở b16 cảnh 5 nhỏ; b14 cảnh 1 xong thì kệ trống

## P6 sửa sau duyệt ảnh (29/12): 11 lỗi đã sửa; chưa commit, chưa mp3
- Vật bị sàn cắt: nâng ổ khóa vàng, nút nguồn, giấy khen. Người khung dọc đứng sàn hoặc bục (core/an-toan.js riser)
- Úp máy: laptop gập nắp, máy tính bảng và điện thoại nằm ngang lộ camera (core/models-pc.js, b15/canh-ke.js faceDown)
- b14: cửa, rương đứng sàn; món kể được nhú khỏi hộp xanh, cất kệ trống. b13 cảnh 5 còn khoảng 7,5 giây (đo với mp3 thật)
- Đổi câu đọc b15 `dachon`: phải thu lại mp3 câu này cùng đợt b14-b16
- Còn (bài cũ, chưa sửa): sàn cắt mép vài vật 3-9 cm ở b02 c5, b03 c4 (gấu), b05 c2 (cá), b10 và b13 (nút mũi tên, nút chạy)
- Cổng đạt (mã cuối): walk b14-b16 (lượt đầu 57/60, 3 ca hỏng do thư mục ảnh bị phiên khác xóa; chạy lại b16 1280x800 4/4), b13 20/20,
  nha (17/20 do máy chủ thử rớt kết nối; 3 ca đó chạy lại đạt), xoay 8/8, có tiếng 4/4, b01-b12 375x553+896x414 24/24; contrast, fs-squeeze, inclusive P1:0 P2:0
  b12-b16; config, build-tinhoc
- Ảnh duyệt: /Users/lap60775/a4b/luu-phien-24-12/tinhoc1-p7/

**30/12/2026: đã xoá các worktree game-tom, game-tinhoc, game-tinhoc1, game-giong, game-moi-phude (đều đã gộp main và lên web; nhánh git vẫn còn). Làm tiếp thì tạo worktree mới từ main; tệp giọng tiếng Việt riêng cất ở /Users/lap60775/a4b/luu-phien-24-12/giong-giu-lai/.**
