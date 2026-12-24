# C. Xưởng đồ hoạ (b12, b13, b14, b15, b33)
Cảnh chung: bàn vẽ (SVG + canvas) trên bàn thợ. Chung một "bộ đồ nghề của quán": mỗi bài làm một món cho quán trà hư cấu "Mèo Mây".

## b12 · Phần mềm thiết kế đồ hoạ
Ý: bitmap và vectơ; Inkscape và GIMP; lớp; SVG; tô (Fill) và viền (Stroke).
Móc: "Phóng to logo 8 lần. Toang chưa?"
1. Kéo kính lúp trên hai con mèo giống nhau → một con ra ô vuông, một con vẫn nét → bitmap và vectơ.
2. Chạm bút vẽ một nét, rồi chạm xem "máy nhớ gì": lưới màu / công thức → vì sao một bên vỡ.
3. Ném đơn hàng sang bàn GIMP hoặc bàn Inkscape → làm logo ở bàn ảnh thì in biển bị vỡ, đổi bàn được.
4. Bóc từng tấm kính (vuốt ngang) rồi chèn lại thứ tự → ngôi sao chui sau nền → lớp, vẽ sau nằm trên.
5. Chạm ô màu để tô; giữ rồi chạm → màu viền (bản Inkscape: Shift) → tô và viền.
6. Vẽ huy hiệu quán từ tròn, chữ nhật, sao.
Gửi bạn: logo SVG/PNG của em, clip phóng to không vỡ.
Sổ: Bitmap; Vectơ; Inkscape, GIMP; Công cụ vẽ; Lớp; Tô và viền; Tệp SVG.

## b13 · Bổ sung các đối tượng đồ hoạ
Ý: sao (Corners, Rounded, tỉ lệ); Union, Intersection, Difference, Exclusion, Division, Cut Path.
Móc: "Hai hình. Sáu kiểu bánh quy."
1. Xoay ngón quanh ngôi sao → số đỉnh tăng giảm → Corners.
2. Kéo một đỉnh vào trong, ra ngoài; vuốt mài cho tròn → độ nhọn và Rounded.
3. Đóng khuôn tròn lên bột vuông rồi nhấc: chọn khuôn Union, Intersection, Difference → miếng bánh còn lại đúng hình.
4. Đảo khay: hình nào nằm dưới → Difference ra miếng khác → hình dưới trừ hình trên.
5. Vuốt dao theo viền → Cut Path ra sợi dây, không ruột; Exclusion thủng giữa; Division vỡ thành mảnh.
6. Khách đưa bóng đổ (trăng khuyết, đám mây): tự ghép, nhiều cách ra → đặt tên phép vừa dùng.
7. Làm mẻ bánh của quán.
Gửi bạn: khay bánh của em, link thách ghép ra cùng bóng.
Sổ: Ngôi sao; Union; Intersection; Difference; Exclusion, Division; Cut Path.

## b14 · Đường và văn bản
Ý: điểm neo trơn/góc; tay cầm Bézier (4 điểm xác định); Object to Path; Put on Path, dịch chữ.
Móc: "Uốn cong khói trà bằng một ngón."
1. Kéo điểm neo trên làn khói → khói đổi dáng → đường dựng từ điểm neo.
2. Kéo tay cầm dài ra → đường phồng; chạm hai lần điểm → gãy góc, tay cầm tách đôi → trơn và góc.
3. Chạm thân đường → thêm điểm mới, hình chưa đổi → có thêm chỗ để nắn.
4. Kéo góc hộp chữ nhật: cả hộp chạy; bấm "Object to Path" → chỉ góc chạy, hộp thành cái ly.
5. Vẽ một đường bằng ngón, thả câu "CHÚC MỪNG" lên → chữ bò theo đường.
6. Kéo chữ trượt dọc đường; đổi chữ, đổi màu khi đang cong → vẫn là chữ.
7. Làm thiệp khai trương.
Gửi bạn: thiệp có chữ chạy vòng (clip).
Sổ: Điểm neo; Điểm trơn, điểm góc; Đường Bézier; Object to Path; Put on Path.

## b15 · Hoàn thiện hình ảnh
Ý: dàn trang; Union/Difference để tạo chi tiết; Group, lớp; xuất PNG (px, Selection); dpi (72–600; 4×6 inch ở 300 = 1200×1800).
Móc: "In tờ rơi xong: mờ như sương."
1. Kéo bốn khối vào tờ; người đi đường lướt qua 2 giây, đọc được gì thì hiện bong bóng → khối chính to, ở đầu.
2. Đục lỗ, cộng hình làm dây cờ răng cưa → dùng lại Union, Difference.
3. Kéo tờ khi chưa gom → mỗi mảnh một nơi; quàng dây (Group) → đi cùng nhau.
4. Vuốt nền lên trên → mất hết chữ; vuốt xuống lại → thứ tự lớp.
5. Kéo khung cắt quanh một món rồi Xuất → chỉ món đó ra → Selection; nặn cỡ 300 px → cân nặng 60 000 điểm.
6. Cho tờ qua máy in, vặn dpi 72 → 300 → soi kính thấy răng cưa biến mất.
7. Xuất tờ rơi của em.
Gửi bạn: tờ rơi 9:16 cho sự kiện của lớp.
Sổ: Dàn trang; Union và Difference; Group và lớp; Xuất PNG; dpi và px; Vectơ so với PNG.

## b33 · Nghề thiết kế đồ hoạ
Ý: đồ hoạ truyền thông điệp; sản phẩm; bố cục; vectơ/bitmap; Illustrator, Photoshop, InDesign, AutoCAD; tố chất; nơi học, việc làm, kênh tìm việc.
Móc: "Khách: 'Làm sang lên, mai lấy.'"
1. Chạm hỏi khách: bán gì, cho ai → bản nháp đổi hẳn → thiết kế là truyền thông điệp.
2. Mở hộp đơn: vuốt nhận logo, áp phích, bìa sách; bản nhạc, mã nguồn bị trả → sản phẩm đồ hoạ.
3. Chỉnh cỡ từng khối, khách liếc 2 giây đọc lại điều họ thấy → bố cục.
4. Chọn đồ nghề trên tường cho từng đơn → dùng sai thì sản phẩm lỗi thấy được.
5. Khách đổi ý: chọn cãi, hỏi lại, phác ba bản → khách phản ứng → kiên nhẫn, sáng tạo, cảm nhận cái đẹp.
6. Mở bản đồ lối vào nghề: trường, trung tâm, tự học, trang việc làm → xem từng đường.
Gửi bạn: áp phích bìa hồ sơ "nhà thiết kế" của em.
Sổ: Thiết kế đồ hoạ; Sản phẩm; Bố cục; Phần mềm; Tố chất; Học và tìm việc (thông tin đổi theo năm).

## Ý gốc → cảnh / sổ
| Bài | Ý bài gốc | Cảnh | Trang sổ |
|---|---|---|---|
| b12 | Bitmap lưới điểm; vectơ công thức; phóng to | 1, 2 | Bitmap; Vectơ |
| b12 | Inkscape, GIMP, miễn phí, chọn theo việc | 3 | Inkscape, GIMP |
| b12 | Lớp, z-order, ẩn lớp | 4 | Lớp |
| b12 | Công cụ hình, công cụ Nút (N), Ctrl ra vuông, Fill/Shift Stroke, SVG | 5, 6 | Công cụ vẽ; Tô và viền; SVG |
| b12 | Hoa 8 cánh xoay 45°; cờ 2:3 rộng 200 dài 300 | 6 | Công cụ vẽ ("Vì sao?") |
| b13 | Corners, Rounded, tỉ lệ bán kính | 1, 2 | Ngôi sao |
| b13 | Union, Intersection, Difference (dưới trừ trên) | 3, 4 | ba trang cùng tên |
| b13 | Cut Path, Exclusion, Division | 5 | Cut Path; Exclusion, Division |
| b14 | Điểm neo, thêm điểm; trơn/góc | 1–3 | Điểm neo |
| b14 | Tay cầm, Bézier 4 điểm | 2 | Bézier |
| b14 | Object to Path | 4 | Object to Path |
| b14 | Put on Path, Remove from Path, dịch chữ, vẫn sửa được | 5, 6 | Put on Path |
| b15 | Dàn trang, chia nhóm đối tượng, nền vẽ trước | 1, 4 | Dàn trang |
| b15 | Union, Difference làm răng cưa, bong bóng | 2 | Union và Difference |
| b15 | Group/Ungroup, thứ tự lớp | 3, 4 | Group và lớp |
| b15 | Xuất Selection, PNG là bitmap, 300×200 = 60 000 | 5 | Xuất PNG |
| b15 | dpi, 1200×1800 | 6 | dpi và px |
| b33 | Thiết kế: chọn, tạo, sắp xếp thành phần để truyền thông điệp | 1 | Thiết kế đồ hoạ |
| b33 | Logo, áp phích, tờ rơi, bìa sách, trang web | 2 | Sản phẩm |
| b33 | Bố cục áp phích | 3 | Bố cục |
| b33 | Vectơ/bitmap; bốn phần mềm | 4 | Phần mềm |
| b33 | Sáng tạo, cảm nhận cái đẹp; nghề gần (kiến trúc sư) | 5 | Tố chất |
| b33 | Trung tâm, trường nghề, đại học; trang việc làm | 6 | Học và tìm việc |
