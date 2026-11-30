# Ý tưởng nâng tầm Vườn Thú + Khu Chợ (ghi 2026-11-30, CHƯA duyệt, CHƯA làm)

## Vấn đề
Vườn Toán là game có vòng lặp: kinh tế (nông sản → kho/cá), thời gian (ngày đêm, thời tiết, cây lớn), sự kiện, nhiệm vụ, sưu tập, và **bên trong nhà** có piano, vẽ tranh, tivi, thời khoá biểu, tủ đồ, rèm ngày đêm; ao cá có bộ sưu tập + nhiệm vụ cho ăn.
Vườn Thú (`learn/vuon-thu`, ~23 KB JS/CSS) và Khu Chợ (`learn/khu-cho`, ~21 KB) hiện chỉ là **màn chọn**: chạm chuồng/quán → popup khoá hoặc chuyển sang game khác (Nhà Bi / Quán Kem). Không ghi dữ liệu, không có gì để làm tại chỗ. Vườn Toán ~249 KB, ~10 lần.

## Quyết định của chủ site
- KHÔNG dùng lại piano và vẽ tranh (trùng Vườn Toán); mỗi khu phải có **bản sắc riêng**.
- Hoạt động kiểu "bài tập có thưởng" chưa đủ cuốn; cần bất ngờ, nuôi lớn, sáng tạo/sưu tập.
- Giữ ý tưởng, chưa chốt làm khu nào trước.

## Vườn Thú (Tiếng Việt) — chủ lực: TRỨNG BÍ ẨN + THÚ BIẾT NÓI
- Mỗi chủ đề TV xong → 1 quả trứng hoa văn lạ; chữ đã học quyết định thú nào nở.
- Ấp trứng: bé đọc to / ghép đúng chữ làm trứng ấm lên → nở có hiệu ứng + tiếng.
- Thú con đi quanh vườn, có tính cách (nhát, lém, tham ăn), nói bằng câu có chữ vừa học.
- Thú hiếm + ghép hai thú ra loài lai; sổ sưu tập có ô trống.
- Trò phụ "Thú lạc đường": theo dấu chân + gợi ý chữ tìm thú trốn chuồng.
- Hoạt động chăm thú gắn chữ: bếp thú (ghép vần ra món), tắm bọt (mảng bẩn có chữ), giường kể chuyện (sắp tranh thành truyện, nối 71 bản đồ truyện), bảng tên chuồng.
- Tiền riêng: thức ăn + xà phòng.

## Khu Chợ (Tiếng Anh) — chủ lực: TỰ MỞ QUÁN, KHÁCH ĐA QUỐC TỊCH
- Khách nhiều nước (Mỹ, Nhật, Pháp…) chỉ nói tiếng Anh, tính cách + yêu cầu riêng ("a cold drink, no ice").
- Phục vụ đúng → tip + quà lưu niệm từ nước đó (sưu tập).
- Quán lên hạng: thêm bàn, món, nhân viên. Giờ cao điểm khách xếp hàng (áp lực vui).
- Trò phụ "Phiên chợ đêm": sự kiện chỉ vài giờ mỗi tối, khách đặc biệt.
- Hoạt động gắn tiếng Anh: quầy gọi món, bếp kéo thả theo công thức Anh, thu ngân (How much…?), sạp đổi đồ (Can I have…?), bản đồ hỏi đường.
- Tiền riêng: xu.

## Cơ chế dùng chung
Quà bất ngờ mỗi ngày + chuỗi ngày; bạn nhỏ đến thăm (kiểu Animal Crossing) giao nhiệm vụ; sổ sưu tập có ô trống + bậc hiếm; sự kiện theo mùa (Tết, Trung Thu, Giáng Sinh); ảnh thú/quán để khoe bố mẹ.
Mỗi khu có linh vật riêng (khác Bác Rễ) theo MASCOT-ART-RULES.

## Ràng buộc
- Khối lượng tranh lớn (thú con nhiều loài, khách nhiều nước) → phải có bộ sinh tranh scripts/art/, không vẽ tay hết.
- Vẫn là học thật: trứng/khách chỉ mở khi bé đã học chủ đề.
- Tận dụng module sẵn: hệ thú của Nhà Bi, garden-engine/unlock/items; không viết lại.
- Tuân quy tắc cấu trúc tệp (JS/CSS ≤ 400 dòng), GAME_RULES.md.

## Đề xuất thứ tự (chờ chủ site chốt)
1. Vườn Thú + ấp trứng trước (ít loại tranh hơn, có sẵn hệ thú Nhà Bi).
2. Chốt cơ chế ở đó, rồi nhân sang Khu Chợ.
Việc dở cũ: tranh svg Vườn Thú chưa vào sw.js; Khu Chợ còn dải trống màn rộng, chưa có hoạt cảnh khách vào quán.
