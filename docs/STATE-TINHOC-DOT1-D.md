# Đợt 1 - thế giới D "Vườn robot": b19, b17, b21

## LÀM TIẾP TỪ ĐÂY
- b19 XONG, chạy được, CHỜ DUYỆT. Tệp: landing/tinhoc/luot/b19/ (7 cảnh, share, sổ so/ 13 trang), scripts/ngoaingu/luot/{walk,extra}-b19.js. Ảnh: /Users/lap60775/a4b/luu-phien-24-12/anh/b19-du.jpg
- Việc kế: được duyệt thì làm b17, rồi b21 (cùng luật: bảng đối chiếu + ảnh bNN-du.jpg sau mỗi bài). Sửa theo góp ý b19 trước.
- Đạt: check-py 3813/0; extra-b19 (247 chương trình khớp python3, âm, fps 60); walk-b19 5 cỡ; inclusive P1:0 P2:0; fs-squeeze; walk+extra b20 (vì đã sửa core/code.js).
- Sửa cuối (reframe(false) sau code.vars ở main.js) đã chạy lại walk-b19 375x553, 390x844, 844x390: đạt; còn 768x1024, 1024x768.
- Còn lại: gate.js còn báo 4.46 ở trang hết sổ fs4 (nhìn ảnh thấy rõ, nghi đo sai, chưa chứng minh); chưa chạy gate 320x568,390x664,430x932,820x1180,1440x900; fs1 844/768/1024 sau sửa; sotay.js mới chạy 390x844; âm chưa nghe tai.
- Điểm yếu: cảnh 6-7 nhỏ ở 375x553; số chậu cảnh 7 hơi đè nhãn thứ. b17/b21 cần tô màu elif/else/and/or/not: core/so/kind-code.js chưa có (b19 dùng so/tint.js), đó là core không được sửa.
- Lệnh (cd /Users/lap60775/a4b/game-tinhoc; export NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules; server 8124):
  node scripts/ngoaingu/luot/walk-b19.js 390 844 (tham số rời) ; extra-b19.js ; check-py.js ; sotay.js b19 390 844 ; gate.js b19 375x553,390x844 1,4 (gate.js của agent khác)
  node scripts/ngoaingu/check-fs-squeeze.js /tinhoc/luot/b19/ ; check-inclusive: xem docs/STATE-TINHOC-SOTAY.md
- Chốt thiết kế: trạm tưới biết nghĩ (chậu có ống đo ẩm, đèn True/False, cổng, máng bi điện, 7 chậu tuần); PAGE cảnh->sổ = bool,logic,if,indent,elif,money,branch; khoá th-luot-b19, th-so-b19; thách #t=w<tuần>.<điểm>.
- Luật: không commit/push/deploy/bump sw.js/stash; core chỉ sửa py*, code*, garden*, flow.js. sotay-so.js, b04/, factory*, STATE DOT1-A/T1 là của agent khác.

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
