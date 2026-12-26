# Tìm / dựng mô hình 3D cho loài chưa có (việc B1, nhóm loài Việt Nam)

## B3 sửa sau duyệt (25/12, chưa commit/deploy)
- [x] dai-bang-vuong-mien + vet-amazon: GỠ mô hình (chưa giống loài thật), về ảnh thật; gỡ khỏi picks-b3, xoá 4 trang SEO; check-data đạt, check-cine 2 cỡ chỉ còn 404 tab-fit.js. Các dòng "vet-amazon/vương miện đã dựng" bên dưới không còn hiệu lực.
- [x] dai-bang-vuong-mien: thêm mào (addMesh sau khi nướng), bụng/chân vằn đen trắng, lưng sẫm, đuôi vằn (derive/b3-raptor.js).
- [x] ga-loi-trang: cắt đuôi gà trống, thêm đuôi lông dài + khối mông, mặt đỏ, thân nghiêng ngang (derive/b3-fix.js).
- [x] vet-amazon: thân mập, đầu xanh, vòng mắt nhỏ, đuôi ngắn vuông; phim cho ĐẬU (clip Iddle) thay vì bay.
- [x] nhen-hang: chân dày + ngắn, bụng to, nâu đỏ bóng; phim treo lơ lửng trên nền vách tối, cú nhìn từ trên.
- [x] ca-mu-mexico: là phẳng hốc mắt, nhãn cầu cũ thành da đục; hồng nhạt. [x] kyong-mu-texas: đầu dẹt, thân/chân mảnh, mang nhỏ, mắt hai chấm.
- [x] tom-mu-thuy-nhiet: GỠ mô hình, về ảnh thật (dựng đàn từ tôm càng nhìn như hải cẩu, tương phản gắt). Đừng thử lại bằng nguồn này.
- Đồ dùng chung: derive/b3-geo.js. Ảnh duyệt: luu-phien-24-12/anh/b3-sua.jpg.
- Đã kiểm: check-data RX/LĐ/ĐD đạt; check-cine 6 loài 375x553 + 1440x900 (chỉ còn 404 tab-fit.js); check-cine-flow ĐD mobile/desk FAIL=0.

## B3, LÀM TIẾP TỪ ĐÂY (25/12, chưa commit/deploy)
- Mã: `scripts/rungxanh/build-b3.js [id…]` + derive/{picks-b3,b3-cat,b3-raptor,b3-birds,paint,holes,neck}.js. Tệp tải: luu-phien-24-12/tim-3d-b3/<8 ký tự uid>/.
- [x] Sửa: cò trắng (thay đoạn cổ bằng ống liền, derive/neck.js), sóc bay BT (bịt lỗ + lật tam giác: scripts/bautroi/fix-mesh.js).
- [x] Đợt 1 (10 loài, đã vào phim): bao-gam (từ báo đốm), ech-cay-mep-trang (từ ếch Rhacophorus), dai-bang-den, dai-bang-vuong-mien,
  dieu-hau-den, ken-ken-rau (từ đại bàng 1d1ca284), vet-amazon (từ vẹt đỏ), choat-moi-thang-duoi-van (đúng loài), choat-lon-mo-vang, re-mo-thia.
- [x] Đợt 2 (8 loài, đã vào phim): kyong-mu-texas, olm (từ kỳ giông Mexico), ca-mu-mexico (từ cá neon), nhen-hang (từ nhện vàng),
  cho-dong-co (cầy thảo nguyên, đứng yên, hạ đuôi), tom-mu-thuy-nhiet (từ tôm càng), tao-be-khong-lo (đúng loài), ga-loi-trang (từ gà trống).
  Mã: derive/b3-cave.js. Tôm phải để nearFloor (floor: true thì thân 6 cm chìm trong cát).
- [x] Đợt 3 (12 loài, đã vào phim): dơi lá mũi lớn/nếp mũi, đuôi tự do (BT+LĐ), cánh dài, stoliczka (từ dơi muỗi); hải âu lớn (từ mòng biển);
  én nhà, yến hàng (BT+LĐ), yến Himalaya, yến thường, chào mào, khướu mào trắng (từ chim sẻ). Mã: derive/{b3-flyers,wskin}.js (uốn mà giữ hoạt ảnh).
- [x] Đợt 4: không loài nào đạt, GIỮ ảnh thật (bảng dưới). Còn lại: build-nguon/seo, kiểm đủ bộ, duyệt ảnh.
- Ảnh duyệt: luu-phien-24-12/anh/b3-loai-{1..5}.jpg.
- Đã chạy (25/12, 23h): build-nguon + build-seo 4 khu (đã bỏ trang chỉ đổi ngày: scratchpad b3/undate.py); check-data 4 khu đạt;
  check-cine BT (375 đủ 39 loài; 667, 1440 loài mới), RX, LĐ (+--flow), check-cine-flow DD mobile/desk. FAIL còn lại: 404 /shared/tab-fit.js
  (máy chủ thử chỉ phục vụ landing/, từ commit 6196a814) và p95 khung hình BT 1440x900 DPR2 20-24 ms lúc máy tải 6-9
  (loài cũ chim-se, doi-ngua-lyle cũng vậy). Nên đo lại lúc máy rảnh.
- Đã sửa test theo dữ liệu mới: bautroi/check-cine (--ids, loài ảnh mẫu ran-bay), longdat/check-cine (MODEL, moi-macrotermes),
  rungxanh+longdat check-cine (--dpr), bautroi/check-data (cho hai-au-lon.glb).

## B2, LÀM TIẾP TỪ ĐÂY (cập nhật 25/12, chưa commit/deploy)
- [x] A4 XONG: "Xem thêm" 4 loài Đại Dương (kp-more + ảnh tràn màn bt-cine-photo-fit + js/cine/cine-photo-ui.js, css/dd-more.css).
  GIỮ dd-narration.js (không đổi sang kp-cine-narr: cùng giao diện, đổi sẽ ảnh hưởng 36 phim cũ). check-data, check-cine-flow mobile,
  kiểm Xem thêm 4 cỡ x fs1/fs4 x sáng/tối đều FAIL=0.
- [x] soc-bay-lon Rừng Xanh: đầu thật là +z (models.json ghi -z nên trong cảnh chung lướt lùi); sửa forward "+z" (models.json, picks.js), bỏ rot π ở rx-cine-config. check-cine 2 cỡ FAIL=0.
- Tìm B2: scratchpad b2/{q (kết quả API + bảng ảnh .jpg), dl (tệp đã tải), th2.js (ghép bảng bằng sharp)}.

- [x] B2 XONG (25/12): 14 mô hình, dựng bằng `node scripts/rungxanh/build-derived.js` + derive/picks-b2.js (live = ghi thẳng vào khu).
  Có 3D mới: khỉ đột tây (RX); kền kền Griffon/Himalaya/Rüppell (từ condor Andes), sếu cô dâu (từ sếu trắng), thiên nga hú (từ thiên nga nhỏ,
  đứng nước nông), bướm phượng Mormon (đúng loài, CC0), bướm đốm xanh (từ G. doson) (BT);
  dế dũi (đúng loài), kiến lửa (kiến lửa đỏ), giun quế (từ giun đất), giun đất (thay bản quét que thẳng), thỏ châu Âu (LĐ).
  Ve sầu: GIỮ ảnh (đã thử bật mô hình con trưởng thành trong phim: cánh nhìn như que dài, lại lệch lời kể ấu trùng).
  Nắn dáng: sếu duỗi chân ra sau (birds2.js, warp).
- Không có 3D (chỉ tìm trên Sketchfab, tên khoa học/Anh/chi, vài từ Nhật/Trung/Nga; giữ ảnh thật):
  báo gấm (chỉ thú bông, sọ) · tuần lộc (hoạt hình, đồ trang trí, hươu đỏ xám sai gạc) · hải âu lớn (quét 2 con rách, mô hình máy bay, sọ)
  kền kền râu (d040487a như đồ gỗ) · én nhà (489904e2 đúng loài nhưng đậu trên cành) · các loài yến (chỉ xác tiêu bản) · rắn bay (không có)
  olm (chỉ CT xương/nội tạng) · chuột chũi (532242ba khác chi, xấu; còn lại đồ chơi) · chó đồng cỏ (6b18de09 gãy chân; còn lại sọ) · mối (kiểu đồ chơi).
  Loại do giấy phép/nguồn: kền kền California 7a00ac55 (đăng lại bài người khác), khỉ đột 926e2a5d (quét đồ chơi bán sẵn).
- Sau build-seo chỉ giữ trang đổi nội dung thật (trang chỉ đổi ngày đã trả về bản cũ: scratchpad b2/undate.py).

### Sửa sau khi duyệt B2 (25/12)
- [x] Bỏ diều hâu đen (khối nâu méo) → ảnh thật. Còn 13 mô hình mới.
- [x] Kền kền: trải cánh phẳng hơi chữ V (birds2.js soar); ghi "dựng từ thần ưng Andes (khác họ)".
- [x] Bướm đốm xanh: cánh cắt từ ảnh Atanu Bose CC BY-SA 4.0 (derive/butterfly.js), thân/chân từ bản quét.
- [x] Giun đất + giun quế: tự dựng (derive/worm.js, CC0 Night Play). Khỉ đột: tô lưng bạc (derive/saddle.js).
- [x] aliasOf ca-heo-trang hết ra cá hề; nút chào ẩn của phim Đại Dương nằm ngoài khung.

## Việc B1 (cũ) (cập nhật 24/12, chưa commit/deploy)
- Tìm xong cả nhóm 1 (bảng dưới). 4 linh trưởng (khi-duoi-dai, voc-mong-trang, voc-cha-va-chan-nau, voc-cha-va-chan-xam)
  đã dựng và nối vào Rừng Xanh.
- BT + LĐ XONG: luu-phien-24-12/mo-hinh-moi/{bau-troi,long-dat}/ (.glb + models.json): co-trang, sau-dau-do, dai-bang-bien-bung-trang,
  co-thia-mat-den, soc-bay-lon, te-te-java. Duyệt 4 góc đạt.
- Mục 5 XONG: toco (bỏ vỏ viền trắng + thanh sô-cô-la, trong phim cho bay), vẹt đỏ (bỏ unlit, vẽ vảy lông, phim cho bay),
  đom đóm (đốm ấm). Sửa bằng scripts/rungxanh/fix-models.js (chạy lại sau build-models). Bản gốc: scratchpad b1/orig/.
- VIỆC B1 XONG (24/12). Đã kiểm: check-data, check-cine 375x553 + 667x375 (loài đổi + 3 loài không đổi), check-cine-ui mobile+desk
  đều FAIL=0. Toco + vẹt đỏ: trong phim cho bay (hab 'fly'). Ảnh: luu-phien-24-12/anh/b1-{bang,phim}.jpg.
- 25/12: đuôi 4 loài khỉ làm lại bằng ống mới rủ xuống (derive/tube.js, trường sink trong models.json); check-data,
  check-cine 4 loài khỉ 2 cỡ FAIL=0; ảnh b1-{bang,phim}.jpg chụp lại.
- Chưa: commit/deploy/R2/sw.js; nối mô hình vào Bầu Trời, Lòng Đất; thử trên iPhone thật.
- Tệp tải: scratchpad /private/tmp/claude-501/s/986773068737/scratchpad/b1/dl/<8 ký tự uid>/in.glb (mất thì build-derived tự tải lại vào models/_work/).
- Script tìm: scratchpad/b1/scripts/{s,th,u,dl,view,plot,slice,info}.js
- Lệnh:
  export NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules
  export TT_TOOLS=/private/tmp/claude-501/s/986773068737/scratchpad/tools
  DERIVED_DRY=1 node scripts/rungxanh/build-derived.js   (thử, ghi vào models/_work/; bỏ DERIVED_DRY để ghi thật)
  node <scratchpad>/b1/scripts/view.js ra.png landing/rung-xanh/models/_work/<id>.glb   (4 góc; server 8123)

## Bảng tìm (không tìm lại). Chỉ nhận CC0 / CC BY / CC BY-SA.
Nguồn đã tìm cho mọi dòng: Sketchfab (API search, chỉ bản tải được; tên khoa học, tên Anh, chi, họ, một số tên Trung/Nhật).
Chưa tìm ở nguồn khác (Smithsonian, MorphoSource, NIH 3D, Wikimedia Commons, OpenGameArt, itch.io, GitHub): sẽ ghi thêm.
Objaverse là tập con chụp lại từ Sketchfab nên không tìm riêng.

| Loài | Ứng viên (uid Sketchfab) | Giấy phép | Kết quả |
|---|---|---|---|
| Sao la | "Saola" 538e01a0 (voxel); Anoa bd206c5f (low-poly xám); Gemsbok ac8984ff (khác phân họ) | CC BY | LOẠI cả 3: khối đồ chơi hoặc sai dáng. THIẾU |
| Voọc mông trắng | không có đúng loài; dựng từ "Shaped Tail Monkey" 6de359b3 (iRahulRajput) | CC BY 4.0 | DỰNG, đạt |
| Chà vá chân nâu / xám | như trên; "douc" trên Sketchfab toàn kết quả không liên quan | CC BY 4.0 | DỰNG, đạt |
| (voọc) bản khác đã xem | butchnpasta b037e2ef, baf0ea76, 891e4f5b (tượng trắng, AI); e0fb2181 (đứng 2 chân) | CC BY | dự phòng / loại |
| Vượn đen má trắng | chỉ xương CT (VISIBLE APE PROJECT) và model game Gorilla Tag | CC BY | LOẠI. THIẾU |
| Cu li nhỏ / lớn | "Pucreztilb" a6ec0255 (hoạt hình), Potto (xương), "Tarsier" 1616 tam giác | CC BY | LOẠI. THIẾU |
| Khỉ đuôi dài | "Monkey 3D Model Free" 0524eadc (Macaca, đi 4 chân) | CC BY 4.0 | DỰNG, đạt (nắn đuôi + đổi màu) |
| Chào mào | chỉ tiêu bản bulbul khác loài nằm ngửa (9948ecea); Waxwing f021108d (đẹp nhưng khác họ) | CC BY | LOẠI: không có họ hàng rất gần. THIẾU |
| Khướu mào trắng | MooreLab 801cfdfe, 9d54a406 (da tiêu bản nằm, không tư thế) | CC BY | LOẠI. THIẾU |
| Gà lôi trắng | キジ 3b95cd41 (bản quét rách, có khúc gỗ); gà lôi vàng (đang bay, đã loại ở R1b) | CC BY | LOẠI. THIẾU |
| Cò trắng lớn | "Ardea Alba" 38f8d4b4 (dgred) | CC BY 4.0 | NHẬN, đúng loài (đứng, đã cắt bệ): ĐẠT |
| Sếu đầu đỏ (sau-dau-do) | Whooping Crane bay c207f839 (Pigcraft) | CC BY 4.0 | DỰNG, đạt (đang bay) |
| Cò thìa mặt đen | "Platalea ajaja" eb01d261 (dgred), cùng chi | CC BY 4.0 | DỰNG, đạt (đứng mò mồi) |
| Đại bàng biển bụng trắng | "Eagle Neutral Flying Pose" 1d1ca284 (Pigcraft); African Fish-eagle 1042f708 (đậu đá, không dùng) | CC BY 4.0 | DỰNG từ bản bay, đạt |
| Tê tê Java (Lòng Đất) | dùng lại rung-xanh/models/te-te-java.glb | CC BY 4.0 | DÙNG LẠI (đã copy vào mo-hinh-moi) |
| Sóc bay lớn (Bầu Trời) | dùng lại rung-xanh/models/soc-bay-lon.glb | CC BY 4.0 | DÙNG LẠI (đã copy vào mo-hinh-moi) |
| Dúi mốc nhỏ | không có bamboo rat; chuột nhà, chuột chũi trụi, marmot đều khác dáng | - | THIẾU |
| Dơi nếp mũi / lá mũi | Rhinolophus chỉ có sọ; "Emberwing Bat" fcaf1a7f, "Bat Bird" 6e657ff3, Serotine d094a9ae không có lá mũi | CC BY | LOẠI: thiếu lá mũi sẽ hiểu lầm. THIẾU |

## Nguồn ngoài Sketchfab (tìm 24/12, không thấy gì dùng được)
- Smithsonian 3D API: Nomascus leucogenys/concolor, Nycticebus spp., Hylobates chỉ có SỌ và hàm (không dùng cho phim con vật sống).
  Pseudoryx, Pycnonotus, Garrulax, Lophura, Rhizomys, Hipposideros, Rhinolophus: không có con vật.
- Wikimedia Commons (tệp STL): không có loài nào (chỉ 1 bản quét Hylobates moloch của bảo tàng Pisa, không màu, khác loài).
- GitHub (tìm kho theo tên), OpenGameArt (gibbon/loris/pheasant/bulbul/bat/rat: không có con hợp), itch.io và NIH 3D (tìm web): không có.
- MorphoSource: phải đăng nhập mới tải được, chủ yếu là bản quét CT xương: không dùng. Objaverse: là bản sao Sketchfab, đã tìm ở gốc.

## Bảng tìm B3 (Sketchfab API, bản tải được; CC0/BY/BY-SA)
| Loài | Ứng viên (uid) | Giấy phép, tác giả | Kết quả |
|---|---|---|---|
| Báo gấm | không có đúng loài (B2); dựng từ báo đốm 194775ef đang có | CC BY 4.0, kenchoo | DỰNG, đạt |
| Ếch cây mép trắng | đúng loài 8c46b699 là xác nằm trên vải (loại); ếch Rhacophorus arboreus bea584bc | CC0, ffish.asia | DỰNG, đạt |
| Choắt mỏ thẳng đuôi vằn | Bar-tailed Godwit ef5527f0 (không có ảnh da) | CC BY 4.0, Auckland Museum | NHẬN đúng loài, tô lại: đạt |
| Choắt lớn mỏ vàng, rẽ mỏ thìa | dựng từ ef5527f0 (chỉnh mỏ, chân, màu) | CC BY 4.0 | DỰNG, đạt |
| Diều hâu đen, đại bàng đen, đại bàng vương miện, kền kền râu | không đúng loài (chỉ súng, tượng, đồ hoạ); dựng từ đại bàng 1d1ca284 | CC BY 4.0, Pigcraft | DỰNG, đạt |
| Vẹt Amazon mốc | chỉ có vẹt đuôi dài (Carolina 3d5f2124, macaw 027e6f37); dựng từ vẹt đỏ 0bb61160 đang có | CC BY 4.0 | DỰNG, đạt |
| Kỳ giông mù Texas, olm | chỉ có CT nội tạng; dựng từ kỳ giông Mexico 34ee556e | CC BY 4.0, iRahulRajput | DỰNG (khác họ, ghi rõ) |
| Cá mù Mexico | dựng từ cá neon 2fabf5db (cùng họ Characidae) | CC BY 4.0, BlueMesh | DỰNG, đạt |
| Nhện hang châu Âu | dựng từ bản quét nhện vàng 88711ad1 | CC0, ffish.asia | DỰNG, đạt (chân mảnh, nhìn mờ ở xa) |
| Chó đồng cỏ | 6b18de09: tư thế nghỉ gãy nhưng hoạt ảnh số 2 tốt; đóng băng một khung | CC BY 4.0, sadcats | NHẬN đúng nhóm loài |
| Tôm miệng phun nhiệt | không có Rimicaris; dựng từ tôm càng nước ngọt 097bfa2f | CC0, ffish.asia | DỰNG (họ xa hơn, ghi rõ) |
| Tảo bẹ khổng lồ | 22f71d83 (cây non có hoạt ảnh) | CC BY 4.0, cswindley | NHẬN đúng loài |
| Gà lôi trắng | dựng từ gà trống 6f6b3181 | CC BY 4.0, Jungle Jim | DỰNG, đạt |
| Dơi (lá mũi lớn/nếp mũi, đuôi tự do, cánh dài, stoliczka) | chi Hipposideros/Rhinolophus chỉ có sọ; dựng từ dơi muỗi đang có | CC BY 4.0, ice9 | DỰNG (khác họ, ghi rõ) |
| Hải âu lớn | không có đúng loài; dựng từ mòng biển đang có | CC BY 4.0, osuecampus | DỰNG (khác bộ, ghi rõ) |
| Én, yến (3), chào mào, khướu mào trắng | dựng từ chim sẻ đang có | CC BY 4.0, osuecampus | DỰNG (yến: khác bộ; còn lại cùng bộ Sẻ) |
| Rắn bay | không có đúng loài; rắn lục xanh đang có cuộn tròn, không duỗi lượn được | | GIỮ ảnh |
| Lửng lợn | hog badger/Arctonyx: 0 kết quả; tô lại lửng châu Âu nhìn vẫn là lửng châu Âu | | GIỮ ảnh |
| Proasellus, niphargus, remipede, amphipod Hirondellea, bọ Leptodirus | 0 kết quả hoặc khác loài hẳn (cua, quái vật) | | GIỮ ảnh |
| Mối | da991fdd là côn trùng giả tưởng | CC BY | GIỮ ảnh |
| Cá mắt thùng | f5b8efa5 low-poly màu cam, sai | CC BY | GIỮ ảnh |
| Vượn đen má trắng, cu li (2), sao la, tuần lộc, dúi mốc, chuột chũi | chỉ có xương/sọ, đồ chơi, nhân vật game, hươu đỏ (sai gạc) | | GIỮ ảnh |
