# Tìm / dựng mô hình 3D cho loài chưa có (việc B1, nhóm loài Việt Nam)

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
