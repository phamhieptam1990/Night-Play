# TRẠI TÔM GIỐNG HUY HOÀNG: LÀM TIẾP TỪ ĐÂY (đọc tệp này trước, rồi khối "LÀM TIẾP" của tệp liên quan)
Cập nhật 25/12/2026. Thư mục /Users/lap60775/a4b/game-tom, nhánh tom-giong. **ĐÃ DEPLOY 25/12/2026: https://nightplay.vn/tomgionghuyhoang/ (main 9dc48abd, sw v1082), noindex.** Lần sau: commit ở tom-giong, gộp vào main ở game-deploy, nâng sw, build, deploy. Không git stash/reset/checkout/clean ở đây.

## LÀM TIẾP TỪ ĐÂY (user nghỉ 25/12, về nói "làm tiếp")
Đã duyệt ảnh: Tôm giống, Chăm sóc, Bệnh, Tài liệu, Tính nhanh, Làm ao, Vận chuyển, Liên hệ.
Còn lại, theo thứ tự:
1. [x] Trang chủ (25/12): màu tôm và độ sáng, chú thích không chạm chữ, đuôi quạt ở 390, Tại trại gọn trên điện thoại, hàng "Màu trang" cách thanh đáy, menu 1280 chữ 130% không tràn. Ảnh chờ user xem.
2. [x] Cẩm nang ĐIỆN THOẠI (25/12): giữ bố cục; vòng cao (2, 4) chữ trên, vòng thấp (1, 3, 5) chữ dưới, mỗi nhãn một dòng, sóng cong mềm; chữ 130% thanh đáy chỉ để biểu tượng.
3. [x] Cẩm nang MÁY TÍNH (ngang, ≥1024): năm cột ảnh, css/cam-nang-rong.css; chân cột cắt sóng thật, tên mục lớn hơn, tựa thẳng lề logo, bao Vận chuyển ở cột hẹp đủ chữ (ảnh #cn-3 đặt theo vw, trời kéo từ hàng trên cùng; đổi ảnh canh-4 thì chỉnh lại số 57vw/-14.46vw). Ảnh chờ duyệt: scratchpad nen/cn-rong.jpg.
4. [x] Bỏ hết mũi tên ở 9 trang (agent Sonnet khác); chỗ bấm được thì rê chuột phải đổi màu theo bộ. Không gạch chân. Giữ nút phát video, dấu + ở Bà con hay hỏi.
5. [x] Chữ mô tả bệnh ở iPad 820 còn nhỏ.
6. [x] Opus xem ảnh 1–4, rồi kiểm tổng: build.js, check.js mọi trang, --trang=mau, check-re-chuot.js 4 bộ, test-tinh.js, chữ 130%.
7. [x] DEPLOY: commit CHỈ phần trại tôm (landing/tomgionghuyhoang, scripts/tomgiong, docs/*TRAI-TOM*, scripts/build.js, feedback-inject.js, seo-pages.js). tom-giong đang THIẾU 3 commit của main: gộp vào main mới nhất ở worktree /Users/lap60775/a4b/game-deploy, nâng sw.js cao hơn v1081, npm run build, node scripts/check-worker-bundle.js phải ✓, push main, npx wrangler deploy (Node ≥20). dist không được có thu-3d.html. Kiểm nightplay.vn/tomgionghuyhoang/ ra 200, noindex, trang chủ nightplay và game vẫn chạy.
8. KHÔNG kèm 4 khu động vật (nhánh daiduong), user dặn 25/12.
Nếu agent cũ đã mất thì giao agent Sonnet mới, mỗi mục 1–4 xem thật trên trang trước vì có thể đã xong một phần. Bản sao lưu 25/12 đã xoá ngày 30/12, mã nằm trong git.
Chờ user/trại: thử video trên iPhone thật; có thêm bộ "Sáng" không; phiếu xét nghiệm; trại duyệt số kỹ thuật, 5 hình bệnh, nội dung video.


## Cách chạy
- Sinh trang: `node scripts/tomgiong/build.js`. Xem thử: `node scripts/tomgiong/3d/server.js 8795` → http://localhost:8795/tomgionghuyhoang/ (điện thoại cùng wifi: http://192.168.8.12:8795/...). Cổng 8791 của phiên khác, đừng đụng.
- NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules. Script chụp: luu-phien-24-12/cong-cu/tom/ (cot.js ghép ngang, sheet.js ghép lưới, bl.js Bệnh + Làm ao, k3.js bảng màu + Cẩm nang + số bao, hv.js rê chuột).
- Kiểm: scripts/tomgiong/check.js, check-mau.js, check-re-chuot.js, test-tinh.js, 3d/check.js.
- Vai: Opus điều phối và duyệt ảnh; code giao Agent sonnet, mỗi agent tệp riêng, tối đa 3.

## Tệp
- PLAN-TRAI-TOM-HUY-HOANG.md: §11 chốt của user, §13-§20 thiết kế (14 màu, 15 Tính nhanh, 16 chất liệu, 17b biểu đồ, 18 Tài liệu, 19 bốn cam kết, 20 rê chuột).
- STATE-TRAI-TOM-MAU.md: trang chủ, menu, chân trang, Tính nhanh, Liên hệ. STATE-TRAI-TOM-TRANG-CON.md: trang con. STATE-TRAI-TOM-3D.md, -KIT.md: cảnh 3D. -ND.md: nội dung.

## User dặn (đừng làm sai lại)
- Không gạch chân chữ; không nền ở mục menu đang xem; menu xổ không nền trắng; không thẻ một màu; ảnh hoà vào nền; không để chữ từng thẻ rời: các bước 1-2-3-4-5 nối liền, mỗi bước có đầu mục số + tên luôn hiện.
- Biểu đồ hiện đại. Mặc định màu xanh dương, khách chọn 4 bộ. Chân trang gọn giống nhau mọi trang, có 3 logo mạng xã hội thật; máy tính thì icon sát mép phải, không sát tên trại.
- Mọi phần cố gắng gọn trong một màn.
- NỀN: trắng và màu theme XEN KẼ từng phần, nối bằng mép sóng; không để cả trang một màu xanh đen (user 25/12 chiều). Lớp chung css/tang-nen.css; làm trang chủ + Tôm giống trước, duyệt rồi áp các trang còn lại.
- Rê chuột thanh menu phải sống động (ánh nước trượt theo chuột), thanh không sẫm phẳng lại. Tính nhanh: "chưa pro", làm lại hai cột. Tài liệu: "nhìn chán", làm lại thành rạp + sân khấu video + kệ sách 3D.
- User thắc mắc câu "Đồng hành lâu dài / Cùng bà con phát triển"; user đã duyệt, đã đổi mục 2-4 của bốn cam kết (PLAN §19), bỏ "24/7".

## Đã xong, Opus đã xem ảnh
Bảng màu tự đóng (thử thật 390 + 1440); logo mạng xã hội chân trang và Liên hệ; Cẩm nang 5 chặng một màn; "Chở mấy bao?" bao 3D; Vận chuyển 5 bước; Chăm sóc; Tài liệu và video; Làm ao và Bệnh nối 5 đầu mục; rê chuột (máy đo 1440, 4 màu).

## Còn lại
A. Trang chủ / Tính nhanh: agent báo ĐÃ LÀM hết, build sạch, check.js các nhóm đạt ở lần chạy cuối. Opus CHƯA xem ảnh, phiên sau duyệt trước khi báo user:
 1. Tính nhanh (cả 5 công cụ, §15/§15b mốc A). 2. "Chở mấy bao?" sau khi bỏ hộp thanh kéo. 3. Cẩm nang sau khi trải ngang hình ao.
 4. Bốn cam kết ở trang chủ và Tôm giống. 5. Chú thích khi chạm con tôm 3D. 6. "Tại trại". 7. Thân trang Liên hệ.
 Chưa làm: đo fps khi cuộn, tương phản trên điểm sáng nhất, ảnh tổng kết 4 màu (đầu STATE-TRAI-TOM-MAU.md).
B. Trang con, CẢ 4 MỤC CHƯA LÀM, chưa sửa tệp nào (chi tiết + hướng sửa ở đầu STATE-TRAI-TOM-TRANG-CON.md):
 1. Bệnh: tôm bị cắt mép trái; mục 1 "đục thân" trắng bệch, cắt cứng; mục 4 vệt đỏ; ảnh tĩnh dự phòng tan viền tròn.
 2. Làm ao bước Bón vôi: chữ và liên kết nằm trên vôi trắng khó đọc (1440 và 390).
 3. Đường nối 1-5 của Vận chuyển và Tài liệu chuyển sang css/js duong-nuoc dùng chung.
 4. Đo tương phản thanh menu máy tính trên ảnh sáng; phát thử video ở Làm ao, Bệnh; đi bằng bàn phím; rê chuột các bảng xổ; điện thoại ngang Làm ao.
C. Trước khi báo xong hẳn: check.js mọi trang × mọi cỡ, 4 màu, chữ lớn; build dist (không thu-3d.html, có noindex, không trong sitemap); xem trên điện thoại thật. scripts/build.js, feedback-inject.js, seo-pages.js ngoài thư mục trại cũng đã sửa cho web này.

## Chờ trại trả lời
- Có phiếu xét nghiệm bệnh không? Có thì đổi "Giống khoẻ mạnh / Chọn kỹ trước khi giao" thành "Giống sạch bệnh / An toàn, khoẻ mạnh" (user đưa mẫu chữ này). Ban đêm có người nghe máy không (chữ "Hỗ trợ 24/7")?
- Thứ tự Cẩm nang đang là 1 Làm ao, 2 Tôm giống, 3 Vận chuyển, 4 Chăm sóc, 5 Bệnh: Opus tự đổi, đã báo user, chưa thấy phản đối.
- Trại xem nội dung video dạy nuôi (chưa ai xem, câu mô tả viết theo tên); 5 hình bệnh có giống thật không; duyệt số kỹ thuật; cho ảnh nét hơn, logo gốc, một video đóng bao 1-2 phút.
- 25/12 15:25 user "duyệt hết": duyệt hướng thiết kế + đổi chữ ba cam kết 2-4 (bỏ "24/7", nên không cần hỏi chuyện nghe máy ban đêm nữa). KHÔNG coi đó là xác nhận có phiếu xét nghiệm, hay trại đã kiểm số kỹ thuật / hình bệnh / nội dung video: các việc này vẫn chờ. Chưa cho deploy.
- Video: mỗi lúc chỉ MỘT video phát; mở video khác thì video cũ tạm dừng hoặc tắt (user 25/12). Làm chung ở js/video.js cho mọi trang.
- Trang Bệnh (B1): xong, Opus đã xem ảnh 390 + 1440 + ảnh dự phòng. Còn áp nền trắng xen kẽ.
- ÁNH SÁNG: mỗi phần nền phải có một nguồn sáng thấy rõ (nắng xuyên nước / nắng mặt nước / nắng ban mai trên nền trắng), không mảng màu phẳng; user chê "tối ôm" ở Tính nhanh và "chưa đạt" ở các khung khác (25/12). Lớp chung trong css/tang-nen.css.
- Không dùng ảnh tt-be-uong-dang-lam (áo thợ in tên đơn vị khác, nước nhiều bọt).
- NHIỀU SẮC TRONG MỘT MÀN (user 25/12): "chung 1 khung hình mà background 1 màu thì rất chán". Dừng cuộn ở đâu cũng phải thấy ít nhất hai vùng màu nền khác nhau rõ, tối đa 3, ranh giới là đường cong nước. Kiểm: scripts/tomgiong/check-nen.js.
- HƯỚNG MÀU CHỐT (user 25/12: "lúc đầu page rất ra dáng giờ thì hơi chán"), ĐÈ các dòng về sóng/ánh nền ở trên: lấy lại dáng bản đầu (luu-phien-24-12/trai-tom/anh/duyet-1.jpg): mảng lớn dứt khoát đậm theme / trắng ngà ấm / vàng bơ, nhấn VÀNG trên nền đậm, chữ rất lớn, mỗi màn một ý, ranh giới thẳng, sóng tối đa một chỗ mỗi trang, ánh sáng nằm ở hình 3D và ảnh chứ không ở hoạ tiết nền. Làm mẫu trang chủ + Tính nhanh, Opus duyệt rồi user xem, sau đó mới áp trang khác.
- Chân trang (user 25/12, bản chốt): KHÔNG trắng hết. Mảng nhấn nền đậm có ảnh biển hiệu lên đèn + số điện thoại vàng thật to, rồi mảng trắng ngà gọn (liên kết, mạng xã hội, màu trang). Dải ảnh video: ảnh rời, cùng cỡ, cách đều, không dính nhau.
- 25/12 ~16:00: mẫu trang chủ theo HƯỚNG MÀU CHỐT đã xong, Opus xem ảnh thấy đạt (scratchpad 425920831681/nen/chu-1440.jpg, chu-390.jpg), đang tỉa chi tiết. CHỜ user duyệt mẫu rồi mới áp Tôm giống, Chăm sóc, Vận chuyển, Làm ao, Bệnh, Liên hệ (cách dùng: STATE-TRAI-TOM-MAU.md mục BA NỀN).
- User hỏi "có theme light không": chưa có; đã đề xuất thêm bộ "Sáng" sau khi duyệt mẫu, chờ user trả lời.
- KHÔNG phủ lớp tối lên hình để đọc chữ (user 25/12, trang Làm ao: "lớp phủ che hết"). Chữ đứng ở mảng riêng, hình để nguyên sáng rõ.
- Mờ viền ảnh: chỉ một dải ngắn (16-36px), ảnh rõ hẳn ≥85% diện tích; cạnh giáp mép thì tràn sát, không tan (user 25/12: "bộ làm mờ hơi chiếm chỗ").
- Thanh menu máy tính: 64px, nền đặc, không dải mờ/gradient/blur bên dưới, mọi trang (user 25/12). Không dùng dải mờ để làm nền cho menu hay đầu mục 1-5.
- MÉP SÓNG (user 25/12, đè chỗ "ranh giới thẳng, sóng một chỗ" ở trên): user thích mép lượn sóng cắt giữa các khung và cắt cả ảnh biển hiệu, "nhìn thuận mắt hơn". Mọi ranh giới giữa hai khung khác màu dùng một kiểu sóng chung css/mep-song.css có nét viền sáng mảnh; mảng màu vẫn dứt khoát, không tan mờ, không gợn trang trí.
- 25/12 ~16:20: mẫu Tính nhanh (hai mảng vàng bơ / xanh có nắng, hàng vật nền ngà) xong, Opus xem đạt, đang tỉa vòng cuối (ảnh scratchpad 425920831681/chu/tn-1440.jpg, tn-390.jpg). Lỗi rê chuột nhảy 114px đã sửa, đo 104/104 đạt.
- 25/12 ~16:30: Làm ao đoạn 5 bước làm lại xong (chữ một mảng, ao một mảng, không phủ), Opus xem ảnh đạt. Tỉa khi áp dáng mới: chữ trái canh mép logo; 390 hình ao cao thêm cho hết khoảng trống dưới chữ; mép sóng giữa hình/chữ ở điện thoại; nhãn "30–40 cm" che quạt nước ở 375x553; 844x390 thanh nổi che nhãn "Bờ ao".
- CÒN LỚP PHỦ TỐI LÊN HÌNH phải bỏ khi áp dáng mới: con-moi.css .cm-mo::after, .cm-hinh.tran::after (Tôm giống, Chăm sóc, Vận chuyển); cham-soc.css .cs-mo.cm-mo::after; benh.css .bn-san::after; tl-rap.css .rap-nen::after; chu-thich.css .bp-chu::before (trang chủ).
- Kệ sách trang Tài liệu: user bảo làm đẹp hơn, đang dựng lại 3D (agent riêng, ảnh lamao/ke-sach-moi.jpg).
- 25/12 ~16:35: chân trang hai mảng (ảnh biển hiệu + số vàng / ngà gọn) + css/mep-song.css xong, Opus xem ảnh đạt (nen/chan-nhan.jpg). Khi áp dáng mới cho trang con: bỏ khối gọi trại viết riêng sát chân trang (.tg-gia, .cs-goi, .vc-goi, .bn-goi, .tl-nut) vì đã lặp; giữ câu có nội dung riêng ("Đừng tự pha thuốc"...).
- 25/12 ~16:45 user: các trang con "màu xanh 3,4 div liên tục", bảo áp dáng mới cho CẢ các trang đó. Luật: không hai phần liền nhau cùng nền đậm; phần video luôn trắng ngà. Đang giao: (1) Tôm giống + Chăm sóc, (2) Vận chuyển + Làm ao + Liên hệ, (3) Bệnh; ảnh dải ở scratchpad 425920831681/nen/*.jpg, benh/dai.jpg.
- 25/12 User dặn: nền xanh đặc một màu nhìn chán. Mảng đậm dùng chung nền "nước có nắng" (.tang-sau trong tang-nen.css, nhóm trang chủ làm), các trang chỉ dùng lại; không để khoảng xanh trống lớn. Đang làm, chưa duyệt ảnh.
- 25/12 User CHƯA ƯNG trang Tôm giống (bốn điều nhìn tôm). Hướng mới: bốn bước là bốn cảnh thật khác nhau (con tôm lớn / tô trắng nền vàng bơ / thành bể / thau nước xoáy), bỏ đàn tôm giữa biển; chờ ảnh nen/tg-4buoc.jpg để duyệt. Menu 64px, một video một lúc, trang Tài liệu: agent báo xong, còn bỏ khối gọi lặp.
- 25/12 User dặn: trên nền sáng, tựa và mô tả không được cùng một màu đen. Ba bậc: tựa xanh đậm (--rung), từ khoá/số màu nhấn (<em>), mô tả xám xanh (--muc2); làm chung ở tang-nen.css. Kệ sách bản mới đã duyệt hướng, đang tỉa. Bệnh, Tài liệu, Tính nhanh CHƯA được nhắn luật ba bậc này, soát khi duyệt.
- 25/12 User: các trang menu Kỹ thuật cùng mắc lỗi chung. Đã ghi LUẬT CHUNG + bố cục riêng từng trang ở cuối docs/STATE-TRAI-TOM-TRANG-CON.md; duyệt trang nào cũng soát theo đó.
- 25/12 User dặn: kệ sách, bấm vào cuốn sách là mở luôn (một lần bấm), không bắt tìm nút riêng. Đang sửa (nhóm kệ sách).
- 25/12 Tôm giống: bốn cảnh mới đã duyệt hướng (nen/tg-4buoc.jpg); đang sửa dáng tôm cảnh bám thành, nhãn nghiêng, cỡ chữ, rồi phần còn lại của trang và Chăm sóc.
- 25/12 Tính nhanh: bố cục duyệt (chu/tn-*.jpg), nền nước có nắng đã áp; vòng tỉa cuối: ba bậc màu chữ, dấu chấm số lớn, dàn đàn tôm.
- 25/12 Trang chủ: nền nước có nắng + ba bậc màu chữ (--tua/--tu-khoa/--mo-ta) đã duyệt, cách dùng ở STATE-TRAI-TOM-MAU.md "BA NỀN". Đang sửa: hình ao Cẩm nang bỏ viền mờ, "Tại trại" điện thoại rút gọn, chú thích dưới ảnh. Chờ user: từ khoá/số trên vàng bơ màu đỏ có được không.
- 25/12 User dặn màn đầu trang chủ: con tôm bị tối (nhất là bộ xanh lá), phải là vật sáng nhất; chạm vào tôm chỉ hiện MỘT bộ phận, bỏ hàng tên các bộ phận khác bên dưới. Nhóm trang chủ đang sửa, ảnh nen/tom-sang.jpg.
- 25/12 Kệ sách: bấm cuốn nào mở cuốn đó, đã tự bấm thử 5/5 ở 1440. Nhóm kệ sách soát tiếp cả trang Tài liệu theo luật chung.
- 25/12 User DUYỆT số/từ khoá màu đỏ (--tu-khoa) trên nền vàng bơ ("17–25 oki rồi"); mọi trang dùng cùng màu này trên vàng bơ, đừng đổi.
- 25/12 Liên hệ: Opus đã duyệt ảnh (nen/lien-he.jpg, lh-noi.jpg): mỗi khung hai mảng, mép sóng cắt thẳng vào ảnh/mảng (lớp .song-cat/.song-vien), một vạch chia chung. Chờ user xem. Ảnh đường vào trại gốc 540px, phóng ~1,3 lần, nên xin ảnh nét hơn. Nhóm này làm tiếp Làm ao, Vận chuyển.
- 25/12 User chê Vận chuyển: thanh bước nhảy lúc trái lúc phải. Luật mới (đè lời dặn "đổi bên"): trong phần cuộn từng bước, thanh bước và khối chữ đứng yên một chỗ, chỉ đổi hình + màu mảng. Áp cả Làm ao, Tôm giống.
- 25/12 User chê Làm ao: từ khoá trên vàng bơ màu đỏ, không theo theme. Luật (thu hẹp dòng duyệt màu đỏ ở trên): --tu-khoa theo bộ màu ở mọi trang; đỏ (--so-tinh) CHỈ cho kết quả tính (17–25 trang chủ, Vận chuyển, Tính nhanh). Đang sửa.
- 25/12 User: mảng vàng + chữ đỏ "4 theme y chang nhau". Luật: mảng nhấn (.tang-bo) đổi màu theo bộ (--nen-nhan: dương vàng bơ, ngọc xanh ngọc nhạt, lá xanh cốm, đêm cam đào), từ khoá theo bộ, bộ đêm không đỏ. Nhóm trang chủ làm ở gốc; duyệt mọi trang phải coi đủ 4 bộ, nhìn thoáng phải khác nhau.
- 25/12 Trang Bệnh: Opus đã duyệt ảnh (benh/dai.jpg); còn tương phản tựa vàng/nhãn dấu hiệu và ảnh 4 bộ màu (benh/4bo.jpg).
- 25/12 Trang Tài liệu: agent xong hết việc giao, check.js + check-re-chuot đạt. Còn: chụp lại 4 bộ màu khi biến --nen-nhan có.
- 25/12 Tính nhanh: Opus đã duyệt vòng cuối (chu/tn-1440, tn-390). Còn: chụp lại 4 bộ màu khi --nen-nhan/--so-tinh có.
- 25/12 User muốn: Tính nhanh, mỗi tab đổi màu mảng bên trái (như các bước Kỹ thuật). Gán: bao=mảng nhấn, con=nước nhạt, vôi=ngà, thuần=nước nhạt, ăn=mảng nhấn; đều theo bộ màu. Đang làm, ảnh chu/tn-mau-tab.jpg.
- 25/12 Tôm giống + Chăm sóc: Opus đã xem ảnh cả trang, đạt (nen/tom-giong.jpg, cham-soc.jpg), chữ/thước đứng yên mọi bước. Còn: 4 bộ màu khi --nen-nhan có.
- 25/12 User chốt Tính nhanh: tab chỉ VÀNG và TRẮNG NGÀ xen kẽ như các bước Kỹ thuật (bỏ xanh nước nhạt): bao vàng, con ngà, vôi vàng, thuần ngà, ăn vàng.
- 25/12 Trang Bệnh: tương phản đã đạt (tựa ≥8,6, nhãn ≥4,5), đèn tôm bật 0,55. Còn chụp lại benh/4bo.jpg khi --nen-nhan có.
- 25/12 Tính nhanh tab vàng/ngà: Opus duyệt (chu/tn-mau-tab.jpg), hàng chọn ngược màu với mảng; số xanh trên ngà, đỏ trên vàng. Chờ user xem; còn 3 bộ màu khi có --nen-nhan.
- 25/12 User dặn: trên điện thoại, mở video là video kín toàn màn hình (lớp phủ + fullscreen thật nếu máy cho), nút đóng/Back quay lại đúng chỗ. Đang làm ở js/video.js, ảnh lamao/video-day.jpg; phải thử trên iPhone thật.
- 25/12 Bốn bộ màu nay khác nhau rõ (--nen-nhan, --tu-khoa-bo, --so-tinh trong mau.css): Opus tự chụp Tính nhanh, Liên hệ, Bệnh, Tài liệu × 4 bộ, đạt bằng mắt (scratchpad bon.jpg). Còn đo tương phản đủ 4 bộ (nhóm trang chủ). Tính nhanh xong vòng cuối; 375x553 chữ 130% còn chật.
- 25/12 User chụp rạp Tài liệu trên điện thoại: vòng phát che hết ảnh bìa. Đang sửa: vòng ≤30% ảnh, ảnh to hơn, bỏ nút "Phát video" trùng (nhóm video, ảnh lamao/rap-dt.jpg). Làm ao + Vận chuyển: agent xong, Opus đang soi thanh bước chạm mép ở 390.
- 25/12 Làm ao + Vận chuyển: Opus duyệt (thanh bước đứng yên, màu theo bộ). Còn: nhãn bước đầu/cuối chạm mép ở 390, đàn tôm bước 5 Vận chuyển (nen/nhan-buoc.jpg).
- 25/12 User chụp thanh 5 dấu hiệu trang Bệnh trên điện thoại (không kèm lời): nhãn rớt dòng không đều, "Hình minh hoạ." dính vòng 1. Đang sửa, ảnh benh/thanh-buoc.jpg.
- 25/12 User chốt trang Bệnh: bỏ chữ dưới 5 vòng số; tên dấu hiệu hiện ở dòng "Hình minh hoạ: Đục thân". Chưa rõ có muốn bỏ chữ dưới số ở Làm ao/Vận chuyển không (đã hỏi).
- 25/12 Màu theo bộ (268 đoạn chữ, 0 lỗi tương phản ở 1440) và tôm trang chủ sáng + chú thích một bộ phận: Opus duyệt. Còn: trả lại màu xanh của càng, Cẩm nang, Tại trại, hàng Màu trang sát thanh đáy ở máy nhỏ.
- 25/12 Bệnh: thanh bước mới (chỉ số, "Hình minh hoạ: <tên>") Opus duyệt, chờ user xem. Để vòng kiểm tổng: máy tính 1280 chữ 130% logo rớt ba dòng và số điện thoại tràn nút trên menu; iPad dọc 820 chữ mô tả bệnh còn nhỏ.
- 25/12 User chốt: bỏ chữ dưới vòng số ở Làm ao + Vận chuyển cho giống trang Bệnh. Giữ chữ ở Cẩm nang trang chủ và Video dạy nuôi (là nút chọn mục). Đang làm.
- 25/12 Video điện thoại mở kín màn + vòng phát nhỏ + rạp ảnh to: agent xong, giả lập đạt; CHỜ user thử iPhone thật (tự phát có tiếng, vuốt lùi, xoay ngang).
- 25/12 User dặn tựa Liên hệ: "biển xanh" tô màu xanh (màu tấm biển thật, giữ ở mọi bộ), "chữ trắng" tô trắng, không tô vàng. Đang sửa.
- 25/12 User cho phép DEPLOY trại tôm khi xong. Cách: commit nhánh tom-giong, gộp main (thiếu 3 commit) ở worktree game-deploy, nâng sw (đang chạy v1081), build, wrangler deploy. Chờ 2 nhóm chốt trang chủ + Làm ao/Vận chuyển/Liên hệ.
- 25/12 User dặn: deploy trại tôm KHÔNG được kèm 4 khu động vật (nhánh daiduong). Chỉ gộp tom-giong vào main.
- 25/12 User: BỎ hết dấu mũi tên trang trí cạnh chữ/nút/thẻ; chỗ bấm được mà rê chuột chưa đổi gì thì cho đổi màu để biết là bấm được. Làm trước deploy.
- 25/12 ĐÃ DUYỆT ảnh: Làm ao, Vận chuyển (chỉ còn vòng số), tựa Liên hệ đúng màu biển. Còn chờ: nhóm trang chủ, nhóm bỏ mũi tên + đổi màu khi rê. Xong 2 nhóm → kiểm tổng → deploy.
- 25/12 User: Cẩm nang trang chủ nhãn bị 2 dòng → nhãn xen kẽ trên/dưới theo sóng, mỗi nhãn 1 dòng (đã giao nhóm trang chủ, chờ nen/cn-nhan.jpg).
- 25/12 User chê nhãn Cẩm nang ngược → vòng CAO chữ TRÊN (2, 4), vòng THẤP chữ DƯỚI (1, 3, 5), nhãn sát vòng. Đã giao lại nhóm trang chủ.
- 25/12 User: Cẩm nang trang chủ MOBILE layout oki (giữ), bản MÁY TÍNH chán → cần bố cục khác cho ≥1024.
- 25/12 Cẩm nang MÁY TÍNH: chốt "năm cột ảnh mở rộng" (rê cột nào cột đó mở, cả cột là liên kết, chân cột dải ngà/nhấn cắt sóng liền). Giao nhóm trang chủ, chờ nen/cn-rong.jpg.
- 25/12 22h: User báo con tôm 3D trang chủ GIẬT. Đo: đứng yên 60 fps, khựng vài giây đầu (dựng cảnh sau + compile đồng bộ + tự hạ DPR đúng lúc tôm bơi vào). Đã giao sửa, xong thì duyệt nen/tom-muot.jpg + do-giat.js rồi đưa lên.
- 25/12 User báo thau tôm ("Bắt giống nhìn bốn điều") cũng lag trên ĐIỆN THOẠI. Nghi: iPhone chọn WebM VP9, mask-image đè video, 30 hình/giây, tải muộn. Giao cùng nhóm sửa con tôm: MP4 trước, cắt tròn thay mask, 60 hình/giây, tải trước; ảnh nen/thau-moi.jpg.
- 25/12 User dùng iPhone 11 (414x896 DPR2, A13): nhắm mượt trên máy này.
- 25/12 Máy user chính xác: iPhone 11, iOS 17.0.3.
- 25/12 khuya: XONG con tôm giật + thau (Opus đo lại: máy tính khung dài nhất 320 → 97 ms, điện thoại giả lập 841 → 252 ms lúc mở; ảnh nen/tom-intro.jpg, thau-moi.jpg đã duyệt). Đã commit ở tom-giong, CHƯA deploy: chờ user gật, rồi thử iPhone 11 thật.
- 26/12 sáng: ĐÃ DEPLOY bản hết giật (main c63319bc, sw v1083). Còn chờ user thử trên iPhone 11.

**30/12/2026: đã xoá các worktree game-tom, game-tinhoc, game-tinhoc1, game-giong, game-moi-phude (đều đã gộp main và lên web; nhánh git vẫn còn). Làm tiếp thì tạo worktree mới từ main; tệp giọng tiếng Việt riêng cất ở /Users/lap60775/a4b/luu-phien-24-12/giong-giu-lai/.**
