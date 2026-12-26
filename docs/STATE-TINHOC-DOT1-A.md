# Tin học đợt 1-A: thế giới "Nhà máy dữ liệu" (b04 -> b06 -> b01), thư mục game-tinhoc, nhánh tinhoc-va

## LÀM TIẾP TỪ ĐÂY (25/12 07:36)
- b04 XONG, CHỜ DUYỆT (ảnh /Users/lap60775/a4b/luu-phien-24-12/anh/b04-du.jpg). Chưa commit/deploy. Không lỗi chạy đang dở.
- Tệp: core/factory.js + factory-audio.js (mới, khung cho b06/b01); b04/ (main, st1-7, parts, adder, world, audio, share, sotay, so/).
  Robot: scripts/ngoaingu/luot/{walk-b04,extra-b04,gate}.js; sotay-so.js nới số lần bấm 6->10. Không sửa core cũ nên b03/b05 không cần chạy lại.
- Đạt: walk + sotay 5 cỡ (fail/errs rỗng), extra (60 fps, 14 số so python3), gate.js 10 cỡ x fs1/fs4, inclusive P1:0 P2:0, fs-squeeze.
  Còn 1 báo gate: 375x553 fs4 trang cuối sổ, tương phản 4 nhãn ngăn 1.97 (nhìn ảnh đọc rõ; nghi do hộp đo lấn viền ngăn).
  Chưa nghe âm bằng tai, chưa thử máy thật.
- Lệnh: NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules OUT=<tạm>; trong scripts/ngoaingu/luot:
  node walk-b04.js 390 844 1 tall | extra-b04.js | sotay.js b04 390 844 1 tall | gate.js b04 [cỡ] [1,4]; server 8124; mỗi lúc 1 Chrome.
- Kế: người dùng duyệt b04 -> b06 (kịch bản tinhoc-v3/a-nha-may.md) -> b01, dùng runFactory như b04/main.js, mỗi bài cảnh riêng.
- Hỏi người dùng: SGK bài 4 có thể còn nhân nhị phân, số nguyên có dấu (bài gốc lop-10/lessons/b04.js không có; chưa đối chiếu SGK).

## b06, b01 (25/12 tối): XONG, CHỜ DUYỆT (luot/b06, luot/b01; walk-/extra- trong scripts/ngoaingu/luot; extra-lib.js dùng chung)
- Ảnh: /Users/lap60775/a4b/luu-phien-24-12/anh/{b06-du,b01-du}.jpg. Đạt: walk + sotay 6 cỡ, extra, gate 10 cỡ x fs1/fs4, fs-squeeze, inclusive P1:0 P2:0.
- Chưa nghe tai, chưa máy thật; chưa có danh sách nào liên kết tới luot/.
- Core sửa: factory-audio.js thêm kit.wave() (chỉ thêm), extra-b04 đã chạy lại: đạt. b06/b01 dùng lại screen/dome/beads của b04/parts.js.

## b06: ý bài gốc (lop-10/lessons/b06.js + a-nha-may.md) | cảnh | trang sổ
| Ý | Cảnh | Trang sổ |
|---|---|---|
| Ảnh là lưới điểm ảnh, mỗi điểm một màu ghi bằng số | 1 kính lúp | pixel, quiz1 (16 × 12 = 192) |
| RGB, mỗi kênh 0..255, 24 bit khoảng 16,7 triệu màu | 2 ba cần | rgb |
| Độ sâu 1/4/8/24 bit | 3 núm bit | depth |
| Độ phân giải: mịn hơn nhưng nặng hơn; 1280 × 720 | 4 cân ảnh | pixel (Vì sao) |
| Sóng liên tục, lấy mẫu (CD 44,1 kHz), bit mỗi mẫu | 5 cọc đo + nghe | sample |
| Dung lượng = mẫu × bit × giây ÷ 8 (8000 byte) | 5 (mẫu × bit) | size, quiz2 |
| Nén không mất / có mất | 6 máy ép (PNG/JPEG thật của trình duyệt) | zip |
| PNG, JPEG, MP3, WAV (FLAC); MP3 nhỏ hơn WAV ~10 lần | 6, 7 sticker | format, quiz3 |

## b01: ý bài gốc (lop-10/lessons/b01.js + a-nha-may.md) | cảnh | trang sổ
| Ý | Cảnh | Trang sổ |
|---|---|---|
| Dữ liệu: số, chữ, kí hiệu, âm, hình rời rạc | 1 băng chuyền | data, quiz3 |
| Thông tin là ý nghĩa; cùng dữ liệu 39 khác bối cảnh | 2 gạt phông | info |
| Tiếp nhận, xử lí, đưa ra; 7,9,6,8 ra 7,5 | 3 cối xay | proc |
| Thiếu dữ liệu thì sai / không xác định | 4 rút điểm | ctx |
| Kí tự gõ vào thành 8 bit | 5 phím | bit |
| 8 bit = 1 byte; KB, MB, GB gấp 1024 = 2^10 | 6 bơm thùng | unit, quiz1, quiz2 |
| Tổng hợp: dữ liệu + bối cảnh ra thông tin của em; đố bạn | 7 trạm tin của em | - |

## b04: ý bài gốc (lop-10/lessons/b04.js + tinhoc-v3/a-nha-may.md) | cảnh | trang sổ
| Ý | Cảnh | Trang sổ |
|---|---|---|
| Bit chỉ 0/1; 8 bit = 1 byte | 1 đĩa bóng, 3 tám đĩa | bit |
| Giá trị 1,2,4,8,16 từ phải sang; số = tổng bit bật; 19 = 10011 | 1 đĩa, 2 cân đơn hàng | pos |
| 1 byte 0..255, 256 giá trị, 255 = 2^8-1 | 3 bật cả tám, +1 viên | byte |
| Đổi sang nhị phân: chia 2 lấy dư, đọc từ dưới lên (19, 13) | 4 máy chém | div |
| Cộng từng cột phải sang trái, 1+1=10, 1011+110=10001 | 5 cộng bi | add, rule |
| 11011 + 11010 = 110101 (53) | 6 két robot | add (bước cuối), quiz3 |
| Ứng dụng: số của em thành dãy đèn | 7 vòng tay | pos |

## Ghi chú
