# Người 3D trên Titanic (nhánh titanic-nguoi, chưa commit/deploy)

## LÀM TIẾP TỪ ĐÂY (25/12, đợt 3) - SỬA 4 NGƯỜI PHA 1, CHỜ DUYỆT (chưa làm pha 2)
- Ảnh duyệt: luu-phien-24-12/anh/nguoi-{mau,canh}-3.jpg (ảnh đợt 1, 2 giữ nguyên).
- Đã xong:
  1. Cổ áo: dựng riêng bằng đường cong (chest.js + neckwear.js): cổ cứng/cổ ren ôm cổ, cổ bẻ, ve, cà vạt; da dưới cổ bỏ hẳn.
     Gốc răng cưa: trọng số xương lượng tử hoá không đủ 255 (build.js) làm đỉnh co về gốc vài mm.
     Gốc hở vai: cổ áo mua sẵn rộng hơn mép vỏ (EDGE hai bên vai phải phủ quá); giữa gáy phải lấy trung vị 3 cột tia.
  2. Cháy sáng: nén đỉnh sáng trong shader người (tt-crowd-people.js), không đổi đèn cảnh. 3. Áo quý ông sáng hơn, mặt cân lại.
  4. Bỏ 2 mũ culturalibre, dựng mũ riêng (hats.js); đã sửa ghi công; mũ vải Elvaerwyn giữ (CC BY 4.0 cả .obj, .mhclo).
  5. Mí mắt (facebits.js), ria, tay xúc than bám cán; thợ đốt đứng trước cửa lò (tt-int-boiler.js đặt tên 'tt-fire-doors').
- Còn thấy khi phóng rất to: mép trên mí lúc chớp có khấc nhỏ. Chưa có cử động cúi chào cho người đứng.
- Chưa kiểm: iPhone/iPad thật. Trước deploy: bump sw.js.
- Pha 2: 40 khu khác vẫn dùng người cũ (tt-crowd-mesh.js); thêm kiểu vào PEOPLE + LIVE_ZONES.
- Mã: landing/titanic/js/tt-crowd-{live,people,poses}.js; dựng: scripts/titanic/people/ ; mô hình: landing/titanic/models/people/
- Dữ liệu nguồn + thư viện dựng: /Users/lap60775/a4b/luu-phien-24-12/nguoi-titanic/{src,tools,kiem}
- Dựng: `node scripts/titanic/people/build.js [quy-ong|quy-ba|tho-lo|si-quan]`; thêm/bớt JS thì `node scripts/titanic/gen-shell.js`
- Kiểm: trong nguoi-titanic/kiem, `export NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules; node scripts/srv.js &` (cổng 8131);
  `node scripts/neck3.js m f c s; node scripts/shots.js sheet mfsc; node scripts/ghep3m.js; node scripts/scene.js n4d 1440 900`
  (thêm n4p 390 844 m, n4l 844 390 m, n4i 820 1180 m); `node scripts/ghep3c.js; node scripts/face.js; node scripts/grip.js; node scripts/mem.js`

## Nguồn và giấy phép
| Ứng viên | Giấy phép | Nhận/loại |
|---|---|---|
| MakeHuman/MPFB2: base.obj, target, rig game_engine, da, mắt, mày (github makehumancommunity/mpfb2; asset pack system) | CC0 | NHẬN: tỉ lệ thật, có mặt, tay đủ ngón, khớp quần áo được |
| Áo quần toigo/MargaretToigo (suit, áo, váy dài, quần), male_elegantsuit01, shoes04, (đợt 2 bỏ tóc và mày mua sẵn, vẽ/tự dựng) | CC0 | NHẬN |
| Mũ vải "elvs male flat cap 1" (Elvaerwyn) | CC BY 4.0 (cả .obj và .mhclo) | NHẬN, phải ghi công |
| Mũ quả dưa + mũ rộng vành (culturalibre) | .mhclo ghi CC-BY, đầu tệp .obj ghi AGPL3 | LOẠI (25/12): đã thay bằng mũ tự dựng (scripts/titanic/people/hats.js) |
| Mũ quả dưa, mũ rộng vành, cổ áo, ve áo, cà vạt, ria, mí mắt (đợt 3) | tự viết | NHẬN |
| Mũ sĩ quan, cúc, vạch tay, dây đeo, khăn cổ, ria, xẻng, động tác | tự viết | NHẬN (không dùng mocap/Mixamo) |
| rehmanpolanski_hair_bun_brown | AGPL3 (trong tệp) | LOẠI |
| Sketchfab edwardian/victorian/sailor/officer/base (đã tìm ~330 kết quả) | CC BY | LOẠI: phần lớn đồ vật, tượng/quét in 3D, AI (Tripo), hoạt hình, không xương, không đồng bộ |
| Sketchfab "Rigged 001" Renderpeople | CC BY ghi trên trang | LOẠI: trang phục hiện đại |
| Quaternius, OpenGameArt, Smithsonian | - | CHƯA tìm (MakeHuman đã đủ) |
Người mẫu: quý ông (suit + mũ quả dưa), quý bà (áo khoác + váy dài + mũ rộng vành), thợ đốt lò, sĩ quan. Không giống người thật nào.
