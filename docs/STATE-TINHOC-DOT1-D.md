# Đợt 1 - thế giới D "Vườn robot": b19, b17, b21

## LÀM TIẾP TỪ ĐÂY
- b21 XONG 2026-12-25, CHỜ DUYỆT (ảnh /Users/lap60775/a4b/luu-phien-24-12/anh/b21-du.jpg). Đạt: gate 475 lượt 10 cỡ x fs1/fs4 (0 lỗi), walk + sotay 6 cỡ, extra-b21 (134 chương trình khớp python3), fs-squeeze, inclusive P1:0 P2:0. Chưa nghe tai, chưa máy thật.
- b19 sửa góp ý: xong. b17: xong, CHỜ DUYỆT. Xong b17 thì DỪNG (chưa được giao b21). Ảnh: /Users/lap60775/a4b/luu-phien-24-12/anh/{b17-du,b19-sua}.jpg
- Đạt: check-py 3813/0; extra-b17 (350 chương trình khớp python3), extra-b19, extra-b20; walk b17 390x844, 375x553, 844x390, 768x1024, 1024x768; walk b19, b20; sotay b17/b19/b20; fs-squeeze + inclusive P1:0 P2:0 (b17, b19).
- gate: b17 440 lượt 9 cỡ fs1+fs4, lỗi duy nhất (sổ đề 1 máy 320) đã sửa, chạy lại đạt. b19 còn báo 4.46 ở ô trang hết sổ: ĐO SAI (chỉ hàng điểm ảnh cuối của khung chữ chạm mép ô, 16/17 hàng đạt 14.6).
- Chưa kiểm: nghe tai âm thanh; máy thật; theme sáng/tối (bài lướt chỉ có một bộ màu trời).
- b17/b19/b20 chưa được nối vào danh sách bài nào (trước đó cũng không có nơi nào liên kết tới luot/).
- Luật: không commit/push/deploy/sw.js/stash; core chỉ sửa py*, code*, garden*, flow.js, so/kind-code.js. STATE-TINHOC-T1.md của việc khác.

## Bảng đối chiếu b19 (ý bài gốc | cảnh chơi | trang sổ)
| Ý bài gốc (lop-10/lessons/b19.js, kịch bản) | Cảnh | Trang sổ (b19/so) |
|---|---|---|
| Rẽ nhánh: chọn một trong các đường theo đúng/sai | 1, 3 | branch (ngã ba) |
| Biểu thức lôgic True/False; so sánh ==, !=, <, <=, >, >=; % ; 100%4==0, 5=="number", 17%2==0 | 1 | bool + Vì sao |
| and, or, not (5>3 and 2>4; or; not (2>4)) | 2 | logic + Vì sao |
| if: điều kiện đúng mới chạy khối lùi vào; dấu hai chấm | 3 | if + Vì sao |
| if - else; chẵn lẻ; giá cam dưới 5 kg | 3 (nút + else) | else + Vì sao (cam) |
| elif, thử từ trên xuống, thứ tự điều kiện | 5 | elif + Vì sao |
| Thụt lề 4 dấu cách | 4 | indent + Vì sao |
| Lưu đồ rẽ nhánh (ngã ba k <= 50, k <= 100) | 5, 6 | chart |
| Giá điện theo bậc 1,678 / 1,734 / 2,014; 80 -> 136, 120 -> 211; giá trong sách | 6 | money + Vì sao |
| Năm nhuận (ví dụ Nhuận, 1900) | - | year + Vì sao |
| Câu nhiệm vụ: nhánh nào chạy với 80 kWh; biểu thức and/not; số lẻ | 2, 5, 6 | quiz1, quiz2, quiz3 |
| Luật riêng, tổng hợp if/elif/else | 7 (một tuần trời, thách bạn) | - |
| Bản in một trang / đọc chữ khi không có WebGL | - | sotay.js |

## Bảng đối chiếu b17 (ý bài gốc lop-10/lessons/b17.js | cảnh chơi | trang sổ b17/so)
| Ý bài gốc | Cảnh | Trang sổ |
|---|---|---|
| Biến là chỗ chứa có tên, gọi tên lấy giá trị (x = 5) | 1 (giỏ x, chạm/kéo củ) | var |
| Lệnh gán: vế phải tính trước rồi cất; dấu = là gán | 2 (máy tính) | assign + Vì sao |
| Gán y = x + 1; gán lại thì giá trị cũ mất | 1 (củ cũ văng ra), 2 (y = x + 1, x = x + 1) | var, assign |
| x = 10; y = x**2 - 1; x = x/2 + y; in 104.0 99; y = 99 | - | assign, quiz3 |
| x, y = y, x (10, 7 thành 7 10) | 3 | swap, quiz2 |
| Đặt tên: chữ, số, _; không mở đầu bằng số; không cách; không từ khoá; true khác True | 4 (ghép khối) | name (đủ 6 tên gốc) |
| // và %, đổi 684500 giây = 7 ngày 22 giờ 8 phút 20 giây | 5 | divmod + Vì sao |
| 4**2**3, (4**2)**3 | 6 (mũ: 4 ** 2, 4 ** 3) | pow |
| "123" * 3, "Hà Nội" + " Việt Nam" | 6 | ops |
| Thiếu dấu *: print((13 + 45**2)(30//12 - 5/2)) báo lỗi | - | quiz1, bản chữ |
| Nhiều biến, print nhiều giá trị (thẻ tuổi, tên, điểm; gửi bạn) | 7 | - |

## Bảng đối chiếu b21 (ý bài gốc lop-10/lessons/b21.js | cảnh chơi | trang sổ b21/so)
| Ý bài gốc | Cảnh | Trang sổ |
|---|---|---|
| while: còn đúng thì lặp, số vòng không biết trước (rót nước tới khi đầy) | 1 (chạm từng gáo, đổi cỡ gáo) | while |
| Kiểm tra điều kiện TRƯỚC mỗi vòng | 2 (đèn True/False, hỏi 5 tưới 4) | check, flow |
| while không chạy lần nào | 3 (bồn đã 15) | check (n = 15) |
| Biến phải đổi, không thì lặp vô hạn (k = k + 7; ví dụ Vô hạn) | 4 (gỡ dòng, ao tràn, PHANH) | forever, quiz2 |
| break thoát ngay (bài gốc nói mà không ví dụ; nay thực hành) | 5 (chìa khoá, bỏ/gắn break) | break, quiz3 |
| so với for | 6 (sọt 24 quả, nút while/for) | forwhile |
| chr(k), end=" ", xuống dòng mỗi 10 chữ (ví dụ A-Z) | 7 (i % {10,13,7}) | chr |
| Ba cấu trúc tuần tự, rẽ nhánh, lặp | 8 (xếp 3 khối thành đường đua; đố bạn) | three |
| Lưu đồ vòng lặp | - | flow (lưu đồ 3D, S, k đổi từng bước) |
| S=0, k=1, while k<20 ra 24; k<100 ra 750 | - | while (L = 20, 40, 100), bản chữ |
| Tổng số chẵn tới 100 (ví dụ Chẵn) | - | bản chữ (2550) |
| Bản in một trang / đọc chữ khi không có WebGL | - | sotay.js |
