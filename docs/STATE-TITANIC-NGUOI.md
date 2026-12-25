# Người 3D trên Titanic (nhánh titanic-nguoi, chưa commit/deploy)

## LÀM TIẾP TỪ ĐÂY: PHA 2 xong, đã đo và chụp đủ mọi khu (25/12 tối), chờ coordinator/user xem. Chưa commit/deploy.
- 25/12 tối USER DUYỆT người mới ("oki hơn người gỗ rồi, làm hết các khu"). Chưa cho phép deploy.
- Đo: 60 fps mọi khu (máy tính và điện thoại giả lập, CPU chậm 4x); điện thoại người thêm tối đa +8 lệnh vẽ, +70k tam giác; tải tối đa 2,58 MB/khu.
- Đã xong: 15 kiểu người; ngồi (ghế đánh dấu bằng tt-int-seats.js), phục vụ bưng khay, đầu bếp/nhân viên thư làm việc, người lái cầm bánh lái,
  điện báo viên gõ khoá; mọi khu dùng người 3D, bỏ hẳn người gỗ (K.people/K.figures chỉ đánh dấu chỗ đứng; tt-crowd-mesh.js chỉ còn placePeople).
- Khu không có người: bể bơi, phòng tắm Thổ (chưa có áo choàng tắm), cabin hạng nhất và suite B52 (không còn chỗ đứng hợp lệ
  sau khi trừ đồ đạc/cửa/điểm vào; B52 có lượt quét ra 1 người, không ổn định). Tổ chim: hai người trực đứng yên.
- Người đứng ở lan can Carpathia và thợ gần máy quay ở Belfast: 3D (tt-crowd-rail.js). Bóng người xa (bến Southampton ~170 m, thợ xa,
  tt-yard-life.js) giữ nguyên vì chỉ vài điểm ảnh.
- Soát sau commit pha 2 (CHƯA commit): tổ chim dời hai người trực sang mép; người đi/đứng cách điểm đáp > 1,6 m; đài chỉ huy lùi điểm đáp;
  đã kiểm chế độ Đêm 4 mốc giờ + 5 tour theo vai (kiem/scripts/night.js), ảnh anh/nguoi-p2-dem.jpg. Số người bản mới ít hơn bản cũ
  (bản cũ còn 14 người gỗ dựng sẵn không được đếm; kiem/scripts/count.js).
- Đêm: khu có nước trong cảnh thì người rời trước (tt-crowd-flood.js: ngoài khung thì biến mất, còn trong khung thì tan dần 8 phút trước giờ ngập).
  Kiểm: `NODE_PATH=<puppeteer> node scripts/titanic/check-crowd-flood.js` (25/12: mọi khu đạt).
- Chưa kiểm: iPhone/iPad thật. Trước deploy: bump sw.js.
- Mã: landing/titanic/js/tt-crowd-{boot,data,live,cast,looks,people,poses,sit,work,rail}.js; dựng: scripts/titanic/people/; mô hình: landing/titanic/models/people/
- Dữ liệu nguồn + thư viện dựng: /Users/lap60775/a4b/luu-phien-24-12/nguoi-titanic/{src,tools,kiem}
- Dựng: `TT_TOOLS=<nguoi-titanic/tools> node scripts/titanic/people/build.js [id...]` (mỗi kiểu ~5 s); thêm/bớt JS thì `node scripts/titanic/gen-shell.js`
- Kiểm: trong nguoi-titanic/kiem, `export NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules; node scripts/srv.js &` (cổng 8131);
  `node scripts/scan.js d|p <khu:giờ>...` (ảnh + số đo vào out/), `sh scripts/allp.sh` (mọi khu, điện thoại), `node scripts/mem2.js`
- Ảnh: luu-phien-24-12/anh/nguoi-p2-{mau,canh}.jpg và nguoi-p2-khu-*.jpg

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
| Target trẻ em MakeHuman (mpfb2 targets/macrodetails: caucasian-*-child, universal-*-child), tóc toigo_curled_under_bob (MRT) | CC0 | NHẬN |
| Đuôi tôm, tạp dề, mũ bếp, mũ thuỷ thủ, lông vũ, nơ, khay, động tác ngồi/làm việc | tự viết | NHẬN |
Người mẫu pha 1: quý ông (suit + mũ quả dưa), quý bà (áo khoác + váy dài + mũ rộng vành), thợ đốt lò, sĩ quan. Không giống người thật nào.
