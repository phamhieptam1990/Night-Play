# PLAN: 74 loài chưa có 3D dùng được (user yêu cầu 24/12/2026)

User: "các loài không có 3d thì có mục xem thêm nếu user muốn để xem hoặc dựng 3d tìm thêm nếu chưa tìm kỹ".

## A. Mục "Xem thêm" (component chung ở landing/kham-pha/engine, mỗi khu chỉ khai dữ liệu)
- Loài chưa có 3D KHÔNG nằm lẫn trong luồng chính (danh sách chính, trước/sau của phim). Cuối danh sách có một hàng
  "Xem thêm N loài (ảnh thật)" / "See N more species (photos)", mở ra lưới ảnh có tên; chạm vào thì mở phim ảnh + lời kể + thẻ.
- Tìm kiếm, link #loài, sổ tay vẫn mở được; thẻ ghi rõ "Ảnh thật, chưa có mô hình 3D".
- Tự tính theo dữ liệu: loài nào có mô hình là tự chuyển về luồng chính, không sửa tay.
- [x] A1 Rừng Xanh (agent R2 dựng component chung)  - [x] A2 Bầu Trời  - [x] A3 Lòng Đất  - [ ] A4 Đại Dương

## B. Tìm lại kỹ hơn
Mỗi loài tìm bằng tên khoa học, tên Anh, tên cũ, tên chi/họ; ở Sketchfab, Smithsonian 3D, MorphoSource, NIH 3D, Wikimedia Commons,
Objaverse, Poly Haven, itch.io/OpenGameArt, GitHub. Chỉ CC0, CC BY, CC BY-SA; loại NC/ND và bản "ripped" từ game.
Ghi bảng: đã tìm ở đâu, ứng viên, giấy phép, vì sao nhận/loại (để không tìm lại).
Thứ tự: (1) loài Việt Nam: sao la, 3 voọc, vượn đen, 2 cu li, khỉ đuôi dài, chào mào, gà lôi trắng, khướu mào trắng, cò trắng, sếu đầu đỏ,
cò thìa, đại bàng biển, tê tê Java, dúi mốc, 4 dơi; (2) loài nổi tiếng: khỉ đột, báo gấm, tuần lộc, hải âu lớn, olm, chuột chũi; (3) còn lại.
- [x] B1 nhóm 1 (STATE-TIM-3D.md)  - [ ] B2 nhóm 2  - [ ] B3 nhóm 3

## C. Không tìm được thì dựng
- Họ hàng rất gần, cùng dáng: lấy mô hình thật có giấy phép cho sửa, chỉnh tỉ lệ + vẽ lại màu lông theo ảnh thật; thẻ ghi "Dựng từ mô hình <loài>, họ gần".
  Vd voọc chà vá từ một loài voọc/khỉ, én/yến từ một loài én, kền kền từ một loài kền kền.
- Loài thân đơn giản: dựng bằng mã + da từ ảnh CC (giun, tảo bẹ, cá mắt thùng, giáp xác, bướm phượng: cánh dùng ảnh cánh thật).
- Opus duyệt ảnh cận cảnh từng loài. Trông như đồ chơi hoặc khối mềm thì bỏ, giữ ở "Xem thêm".

## Danh sách
- Đại Dương 4: tao-be-khong-lo, ca-mat-thung, tom-mu-thuy-nhiet, amphipod-hirondellea.
- Rừng Xanh 19, Bầu Trời 25: loài có `model` null trong data/species.json.
- Lòng Đất 26: loài `model` null, trừ ca-ham-sat (có bản Dựng lại) = 22; cộng 4 ở PHOTO_ONLY (js/ld-cast.js).
