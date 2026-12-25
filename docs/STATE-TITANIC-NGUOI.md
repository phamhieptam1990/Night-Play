# Người 3D trên Titanic (nhánh titanic-nguoi, chưa commit/deploy)

## LÀM TIẾP TỪ ĐÂY (25/12, 07:16) - PHA 1 XONG, CHỜ DUYỆT
- [x] Nguồn: MakeHuman (bảng dưới). [x] 4 người mẫu + đứng/nói/đi/xúc than. [x] Gắn vào grand-staircase + boiler, ẩn người gỗ dựng sẵn 2 khu.
- [x] Đo (CPU 4x): 60 fps trước và sau, lệnh vẽ tổng không đổi đáng kể; điện thoại thêm ~27k/17k tam giác, máy tính ~69k/40k; 4 glb ~2 MB.
- [x] reduceMotion đứng yên; tiết kiệm pin không có người; chặn tải glb thì ẩn người. Ảnh: luu-phien-24-12/anh/nguoi-{mau,canh}.jpg
- Sửa tiếp nếu user chê: mày quý bà dày, mặt hơi cứng; hoa trên mũ là viên tròn; tóc mai nam mép gãy; xẻng có lúc chạm lò;
  váy + áo quần tối hơi bệt; chưa có ảnh tư liệu PD cho thợ đốt; vài dòng mã dựng dài >200 ký tự.
- Trước deploy: ghi công CC BY lên titanic/nguon/ (mới ghi trong chuỗi tt-crowd-i18n, chưa hiện trên trang); bump sw.js.
- Chưa kiểm: iPhone/iPad thật, màn ngang, giờ đêm chìm tàu, chuyển khu nhiều lần (rò bộ nhớ).
- Pha 2: 40 khu khác vẫn dùng người cũ (tt-crowd-mesh.js); thêm kiểu vào PEOPLE + LIVE_ZONES.
- Mã: landing/titanic/js/tt-crowd-{live,people,poses}.js; dựng: scripts/titanic/people/ ; mô hình: landing/titanic/models/people/
- Dữ liệu nguồn + thư viện dựng: /Users/lap60775/a4b/luu-phien-24-12/nguoi-titanic/{src,tools,kiem}
- Dựng: `node scripts/titanic/people/build.js [quy-ong|quy-ba|tho-lo|si-quan]`; thêm/bớt JS thì `node scripts/titanic/gen-shell.js`
- Kiểm: trong nguoi-titanic/kiem, `export NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules; node scripts/srv.js &` (cổng 8131);
  `node scripts/shots.js sheet|walk mfsc`; `node scripts/scene.js b`; ghép: `node scripts/ghep.js ref <mau.jpg> <canh.jpg> out` (perf.js cần kiem/base).

## Nguồn và giấy phép
| Ứng viên | Giấy phép | Nhận/loại |
|---|---|---|
| MakeHuman/MPFB2: base.obj, target, rig game_engine, da, mắt, mày (github makehumancommunity/mpfb2; asset pack system) | CC0 | NHẬN: tỉ lệ thật, có mặt, tay đủ ngón, khớp quần áo được |
| Áo quần toigo/MargaretToigo (suit, áo, váy dài, quần), male_elegantsuit01, shoes04, tóc short02/04, toigo bob | CC0 | NHẬN |
| Mũ quả dưa + mũ rộng vành (culturalibre), mũ vải + tóc búi elvs_braid_bun (Elvaerwyn) | CC BY | NHẬN, phải ghi công |
| Mũ sĩ quan, cúc, vạch tay, dây đeo, khăn cổ, ria, xẻng, động tác | tự viết | NHẬN (không dùng mocap/Mixamo) |
| rehmanpolanski_hair_bun_brown | AGPL3 (trong tệp) | LOẠI |
| Sketchfab edwardian/victorian/sailor/officer/base (đã tìm ~330 kết quả) | CC BY | LOẠI: phần lớn đồ vật, tượng/quét in 3D, AI (Tripo), hoạt hình, không xương, không đồng bộ |
| Sketchfab "Rigged 001" Renderpeople | CC BY ghi trên trang | LOẠI: trang phục hiện đại |
| Quaternius, OpenGameArt, Smithsonian | - | CHƯA tìm (MakeHuman đã đủ) |
Người mẫu: quý ông (suit + mũ quả dưa), quý bà (áo khoác + váy dài + mũ rộng vành), thợ đốt lò, sĩ quan. Không giống người thật nào.
