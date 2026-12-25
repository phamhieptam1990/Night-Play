# Trại Tôm: màu trang chọn được (PLAN §14), chân trang, menu, Tại trại (25/12)

## BA NỀN (hướng mới 25/12, thay mọi ghi chú "trắng/màu + sóng" và "ánh sáng/nhiều sắc nền"). MẪU Ở TRANG CHỦ, CHỜ DUYỆT, CHƯA ÁP TRANG KHÁC
- NỀN ĐẬM CÓ NẮNG (25/12 chiều, css/tang-nen.css; ảnh img/van/nang-{ngang,doc}[-phai].webp sinh bằng scripts/tomgiong/3d/kit/nang.js, 18-30 KB). KHÔNG tự đặt nền var(--rung)/var(--sau) phẳng cho mảng lớn:
  `tang-sau` = nước sâu + nắng từ trên trái (đổi luôn màu chữ sang chữ sáng); thêm `nang-phai` cho mảng đậm thứ hai trong trang (nắng từ trên phải);
  `nen-nang` (kèm `nang-phai` nếu muốn) = cùng nền cho NỬA mảng hay một khối, không đổi màu chữ. Đã gắn sẵn trong tang-nen.css: .sb-chuong .sb-hinh, .cuoi-nhan .cuoi-goi.
  Đáy nền luôn về đúng --sau (mép sóng phần kế dùng --mep-mau: var(--sau)). Đừng đặt background riêng đè lên, đừng phủ thêm quầng.
- MẢNG NHẤN THEO BỘ (mau.css): `--nen-nhan` / `--nen-nhan-dam` (đáy mảng, mép sóng): duong vàng bơ, ngoc ngọc nhạt, la mạ non, dem san hô nhạt.
  Mọi nền mảng và `--mep-mau` dùng hai biến này; `--bo-dam` đã bỏ; `--kem` chỉ cho nút Gọi, logo, chữ vàng trên nền đậm. "Vàng bơ" trong các ghi chú cũ = mảng nhấn.
- BA BẬC CHỮ trên nền ngà/mảng nhấn (tang-nen.css, tự áp cho .tang-nga, .tang-bo): tựa h1-h3 = `--tua` (--rung của bộ); từ khoá/số bước = `<em>` trong tựa
  hoặc `.tu-khoa` (`--tu-khoa` lấy từ `--tu-khoa-bo` trong mau.css, chỉ chữ lớn); mô tả = `--mo-ta` (p và --sang2). Đừng ghim var(--muc) cho tựa/mô tả.
- ĐỎ: `--so-tinh` (mau.css) CHỈ cho kết quả tính số bao ("17–25", "mấy bao?" trang chủ, số ở Vận chuyển và Tính nhanh). Ngoài ra đỏ chỉ ở báo hiệu bệnh/lỗi,
  chữ in trên bao và bìa sách, vạch trái lời dặn `.giong` (trang chủ, con.css/trang.css).
- ẢNH TAN NGẮN (css/mo-vien.css): biến --mo-rong = clamp(16px, 2.5vw, 36px); cạnh chạm mép màn/ranh giới phần thì không gắn lớp mo-*.
- MÉP SÓNG: trang chủ dùng mep-song ở mọi ranh giới (user thích sóng), thay dòng "ranh giới thẳng" bên dưới.
User: "lúc đầu page rất ra dáng giờ thì hơi chán". Lớp dùng chung ở css/tang-nen.css (mọi trang đã nạp):
- đậm: `class="... tang-sau"`; ngà ấm: `tang-trang tang-nga cl-sang`; vàng bơ: `tang-trang tang-bo cl-sang` (chữ --muc, nút chính tự thành xanh đậm chữ trắng).
- Ranh giới thẳng: KHÔNG thêm tang-song (sóng chỉ còn ở trước chân trang). Không dùng tang-mat, gợn nước, quầng sáng trang trí.
- Trình tự xen: đậm, ngà, đậm, ngà, đậm, vàng bơ, chân trang. Tiêu đề phần clamp(2.25rem, 1rem + 3.9vw, 4.5rem). Vật chính rất lớn, bóng đổ một hướng (nắng trái trên).
- Ánh sáng nằm ở hình, không ở nền. Muốn một màn hai màu thì chia bố cục (ảnh lớn, hoặc hai mảng thẳng như "Chở mấy bao?"), xem css/tang-chu.css (chỉ trang chủ nạp).
- mau.css: --nhan trên nền đậm = vàng bơ (bộ dem giữ cam) cho MỌI trang; thêm --nga-am. Trên nền sáng phải dùng tang-trang (đổi --nhan sang màu tối).
- CHÂN TRANG (25/12 bản chốt, khung.js cuoi + css/cuoi.css): mảng nhấn nền --sau (ảnh cong-trai-chan không ngả tối, hai mép sóng css/mep-song.css, số vàng --kem, Zalo, địa chỉ)
  rồi mảng ngà gọn (tên trại, 3 mạng xã hội, liên kết máy tính, màu trang); "Nguồn số liệu" ở ngà phía trên. Trang Liên hệ chỉ mảng ngà. goiTrai() trả rỗng.
  Ảnh ghép: scratchpad 425920831681/nen/chan-nhan.jpg.
- Tom-giong, Liên hệ còn đang dùng nhịp cũ (tang-mat/tang-song), chờ duyệt mẫu.
- Ảnh so bản đầu/bản mới: scratchpad nen/dau-va-moi.jpg (/private/tmp/claude-501/s/425920831681/scratchpad/nen/).

## MÉP SÓNG CHUNG (css/mep-song.css, build.js đã nạp mọi trang)
- Trong phần `position: relative` đặt `<i class="mep-song mep-tren" aria-hidden="true"></i>` (hoặc `mep-day`), thêm `mep-nho` cho biên độ nhỏ.
- `--mep-mau` = màu đặc của phần kề (mặc định --nga-am); `--mep-vien` (mặc định --nuoc-sang), `--mep-cao`, `--mep-dai`.
- Sóng tô đè lên nên ảnh trong phần bị cắt theo đường cong, không chừa dải nền. Chữ/vật quan trọng cách mép ≥ --mep-cao.

## LÀM TIẾP (ghi 25/12, trước khi đổi phiên; agent màu/chung)
- Tính nhanh đổi màu lần cuối (css/tn-mau.css: trái --nen-nhan, phải đậm có nắng, hàng vật ngà), "+11 bao nữa" ≥1.5rem: CHỜ user duyệt. Vòng tỉa sau đó: hình giữa mảng phải, nền .nen-nang chung sau hình, mép sóng nhỏ ở hai ranh ngang. check-re-chuot.js đã thêm phần bắt nhảy khi rê (translate/scale). Ảnh gộp: scratchpad chu/tn-sang.jpg.
Trạng thái mã: node scripts/tomgiong/build.js chạy sạch, test-tinh.js đạt. check.js chạy theo nhóm (--trang=mau | tom-giong,cham-soc | van-chuyen,lam-ao | benh,tai-lieu | lien-he,tinh-nhanh | chu) đều đạt ở lần chạy cuối; agent khác còn đang sửa trang con nên chạy lại. Chưa commit.
Đã xong (xem được):
- Màu 4 bộ, bảng màu tự đóng, menu, chân trang + 3 mạng xã hội, trang Liên hệ (icon sát trái, đường nước nối phần).
- Tính nhanh §15/§15b mốc A (js/tinh-nhanh*, css/tinh-nhanh.css, js/tay-chinh.js, js/bao-dong.js, check-tn.js).
- "Chở mấy bao?" chung trang chủ + Vận chuyển (đã bỏ hộp thanh kéo, "+11 bao nữa"); Cẩm nang 5 chặng (ao trải ngang, ló chặng kế).
- 4 cam kết §19 (cam-ket.js, cam-ket.css; trang chủ; {{camKet gon}} đã có trong tom-giong.html).
- Chú thích khi chạm tôm 3D (js/chu-thich.js, css/chu-thich.css); "Tại trại" làm lại + che viền; thau xoay trang chủ (img/kit/thau-xoay*); check-trang.js bỏ qua chữ trong khung cuộn ngang.
- build.js: trang tai-lieu, css/js video cho các trang có video, re-chuot.css nạp sau cùng.
Đang dở: không có tệp nào sửa dở.
Chưa làm / chưa kiểm:
- Tính nhanh: phần thêm của §15 sau mốc A (nếu còn), đo fps khi cuộn (mục tiêu ≥50), tương phản trên điểm sáng nhất (§16).
- Chưa duyệt mắt ảnh chú thích tôm: scratchpad mau4/bp-*.jpg (scratchpad có thể mất).
- Trang Tôm giống: kiểm mắt 4 cam kết bản gọn sau khi agent trang đó xong.
- "Giống sạch bệnh": chờ user xác nhận phiếu xét nghiệm (SACH_BENH trong scripts/tomgiong/cam-ket.js).
- Ảnh ghép tổng kết 4 màu (trang chủ, chân trang, bảng màu) chưa chụp lại sau các thay đổi.
## Mốc 1: chân trang + menu + nối màu nước (xem được ngay, chưa commit)
- Chân trang: tên trại to nhất, số điện thoại, Zalo + Chỉ đường, địa chỉ; mạng xã hội một hàng chia ba (hẹp/chữ lớn chỉ còn icon); "Màu trang" một hàng cuối, 4 chấm không tên.
- Menu đang xem: không nền; chữ đậm màu nhấn, dấu tích ở bảng Kỹ thuật/tấm trượt.
- Màu: css/mau.css (mọi màu), js/mau.js, css/bang-mau.css, scripts/tomgiong/mau-anh.js (dò ảnh theo bộ, sinh css/mau-anh.css), check-mau.js.
- canh-N và kit nền nước đủ cả 4 bộ, bản sinh đã dùng. Ảnh canh-5 chụp lại (tên giữ nguyên) thì không cần sinh lại.
- Ảnh duyệt chân trang: /private/tmp/claude-501/s/197343737827/scratchpad/mau4/ghep-chan.jpg, ghep-chan-1440.jpg
## Mốc 2: menu nền đậm (xong)
- Bảng Kỹ thuật, tấm trượt, bảng màu: nền đậm theo bộ (--nen-bang), mờ nhẹ; trên phim thì đặc. Bảng máy tính nối liền thanh đầu.
- Hình nhỏ cắt từ bộ kit (img/nho/, scripts/tomgiong/anh-nho.js).
- Mốc 3: css/chat-lieu.css (.cl-nuoc .cl-kinh .cl-sang .cl-nut) nạp mọi trang; chân trang gọn giống Liên hệ ở mọi trang; thau trang chủ (js/thau.js, tự dùng img/kit/thau-xoay khi có).
- 25/12 chân trang (xem được): thêm TikTok/Facebook/YouTube (icon), nguồn thu gọn nền đậm nối liền sóng ở trang chủ + lien-he + tinh-nhanh, hình "Làm ao" là ao, danh sách trang gom trái, "Màu trang" cách thanh nổi 24px. Trang benh, lam-ao còn khối nguồn trắng tới khi đổi sang {{nguonGon}}.
- 25/12 icon mạng xã hội: đổi sang logo đặc chính thức (simple-icons), cân lại cỡ, máy tính đứng sát tên trại. Ảnh 4 bộ: /private/tmp/claude-501/s/197343737827/scratchpad/mau4/mxh-dt.jpg (357, 390), /private/tmp/claude-501/s/197343737827/scratchpad/mau4/mxh-mt.jpg (1440), /private/tmp/claude-501/s/197343737827/scratchpad/mau4/mxh-lienhe.png
- 25/12 Cẩm nang gọn một màn (css/trang.css). Cao phần / cỡ tên tiêu đề, mục: 1440x900 465px (52/36); 1280x720 416 (52/34); 820x1180 558 (40/26); 1180x820 427 (52/33); 390x844 434 (28/21); 375x553 377 (28/21), còn dư 106px trên thanh nổi. Chữ 200%: 989px, không tràn ngang. Ảnh: /private/tmp/claude-501/s/197343737827/scratchpad/mau4/cn-g.jpg
- 25/12 chân trang máy tính: 3 icon cùng hàng liên kết, sát mép phải (mép YouTube = mép đường kẻ = chấm màu cuối ở 1100/1280/1440/1920), thẳng tâm, liên kết một hàng; điện thoại giữ nguyên. Ảnh: /private/tmp/claude-501/s/197343737827/scratchpad/mau4/ft2-g.jpg
- Lỗi 3 icon mạng xã hội trang Liên hệ (chủ trại chụp, theme ngọc): xong. Một bộ luật chung cuoi.css cho chân trang và Liên hệ (vùng chạm 48px, cách 8px, sát trái, mép TikTok thẳng mép số điện thoại; đo 320/357/390/1440 và chữ 130%); rộng thì icon + tên, hẹp hơn 21,5em chỉ icon. Vạch trắng dưới khối là phần "Đường tới trại" nền sáng cắt thẳng: thay bằng đường mực nước ở hai mối nối.
- "Chở mấy bao?" (một thành phần chung trang chủ + Vận chuyển, công thức và test-tinh.js giữ nguyên): số to + đống bao 3D + hai thanh kéo để thẳng trên nền nước (bỏ hộp), vùng chạm 44px, "+11 bao nữa", máy tính tay chỉnh ngang chân đống bao. Kiểm 375x553, 390x844, 820x1180, 1180x820, 1280x720, 1440x900. Ảnh: /private/tmp/claude-501/s/197343737827/scratchpad/mau4/sb.jpg
- Tính nhanh (§15, mốc A): một màn một việc, 5 vật nổi để chọn, số rất to, − số +, thanh kéo, tấm danh sách, #, vuốt, phím mũi tên, không JS vẫn đọc được; check.js có thêm check-tn.js và cờ --trang=; riêng trang này đạt. Ảnh: /private/tmp/claude-501/s/197343737827/scratchpad/mau4/tn-390.jpg, /private/tmp/claude-501/s/197343737827/scratchpad/mau4/tn-1440.jpg. Chưa đo: fps khi cuộn, độ tương phản trên điểm sáng nhất.
- Góp ý vòng 25/12 chiều: Cẩm nang chặng 1 cảnh ao trải hết bề ngang (điện thoại), chỉ tan mép (máy tính tan bốn mép vì nằm một bên), ló vật chặng kế ở cạnh phải; check-trang.js bỏ qua chữ ra ngoài mép chỉ khi nằm trong khung cuộn ngang nằm gọn trong màn.
- 4 cam kết (§19) ở trang chủ sau phim: scripts/tomgiong/cam-ket.js ({{camKet}}; SACH_BENH đổi một chỗ), css/cam-ket.css, icon Phosphor Fill (MIT) trong icon.js; "Tư vấn tận tâm" bấm gọi trại. Cao 331px ở 375x553 (vừa cả thanh nổi), tên 17px; 4 bộ màu; 130%, 200% cuộn được, không tràn ngang. Ảnh: /private/tmp/claude-501/s/197343737827/scratchpad/mau4/ck.jpg, /private/tmp/claude-501/s/197343737827/scratchpad/mau4/ck2.jpg. Trang Tôm giống đã có {{camKet gon}}.

## Bỏ mũi tên + đổi màu khi rê (25/12 tối)
- Đã bỏ hẳn mũi tên (khung.js, trang/*.html, build.js, icon.js, "↗" nguồn). Đừng thêm lại. GIỮ: dấu tích mục đang xem, dấu + câu hỏi/nguồn, điện thoại, Zalo, mạng xã hội.
- Liên kết chữ `.di` (nen.css) và "Nguồn số liệu" (cuoi.css): báo bấm được bằng màu + chữ đậm, KHÔNG gạch chân.
- Rê/bàn phím đổi màu: luật chung css/re-chuot.css (biến --re theo nền sáng/đậm; luật riêng dùng `html body:not(#_)`). Kiểm: check-re-chuot.js + doi-mau.js.
- Trang Bệnh iPad đứng: mô tả 19px, dòng tên bệnh 20px (benh.css).
- Đã kiểm: check.js cả 9 trang đạt; check-re-chuot 4 bộ chỉ còn mục ở Cẩm nang trang chủ; script dò mũi tên 0 còn lại.
- CÒN DỞ (Cẩm nang trang chủ, agent khác giữ): check-re-chuot báo nút "Xem" không đổi màu và nhảy 198px (cột mở ra khi rê). Một dòng menu Kỹ thuật ở trang chủ thỉnh thoảng bị báo chập chờn.
- Ảnh duyệt: scratchpad 425920831681/nen/re-1440.jpg, re-390.jpg.
