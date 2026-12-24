# STATE: Tin học v3 "lướt để hiểu" (nhánh tinhoc-va, worktree game-tinhoc)
Chưa commit/push/deploy, không bump sw.js, không gắn menu. Trang noindex: /tinhoc/luot/b05/ (mốc sạch trước đợt này: 127c59fb).

## Đợt 24/12
- [x] 1. Sửa b05: máy cao (390×844) phòng cao 60-64% màn; cảnh 7 còn 48 lệnh vẽ; cảnh 8 tự nối dây (kéo/chạm/bàn phím,
      kéo đầu dây ra để tháo, hạt điện dồn ở chỗ hở, chặn vòng tròn, ảnh 9:16 + link thách đúng mạch); cảnh 6 thành 4 ô cửa sổ.
- [x] 1b. Sổ tay sống b05 (thay "Ghi lại"): mục lục + tìm, 8 trang ý, 3 trang "Gặp trong đề", in một trang.
- [x] 2. b20 "Robot tưới vườn" (/tinhoc/luot/b20/): 8 cảnh trên một khu vườn, mã Python chạy bằng b20/py.js (so 1705 chương
      trình với python3 thật), ảnh 9:16 + clip + link thách, sổ tay 8 trang + 3 đề.
- [ ] 3. b03 "Trạm phân loại": CHƯA LÀM (dừng ở mốc sạch sau b20)

## Bảng đối chiếu ý bài gốc b05 -> trang sổ
| Ý bài gốc (lop-10/lessons/b05.js, "Ghi lại" cũ) | Trang sổ | Cảnh dùng làm hình |
|---|---|---|
| Dữ liệu lôgic chỉ có Đúng (True, 1) / Sai (False, 0) | Đúng và Sai | 1 cầu dao |
| AND: chỉ đúng khi cả hai đúng; mạch nối tiếp | Phép AND | 2 |
| OR: ít nhất một đúng; chỉ sai khi cả hai sai; song song | Phép OR | 3 |
| NOT: đảo giá trị | Phép NOT | 4 đèn hiên |
| XOR: đúng khi hai giá trị khác nhau | Phép XOR | 5 cầu thang |
| Bảng chân trị của AND, OR, XOR, NOT | Bảng chân trị (+ bản in) | 6 bốn ô cửa |
| Cổng lôgic, ghép mạch, biểu thức có ngoặc | Biểu thức lôgic | 8 bảng nối dây (mạch của em) |
| p AND NOT p luôn sai | Biểu thức lôgic, "Vì sao?" | |
| Phép toán trên dãy bit / byte (từng cặp bit) | Phép toán trên dãy bit | 8 chạy 4 cột |
| Vùng tô trên mặt phẳng (tab "Vùng, bit") | chỉ nhắc bằng chữ trong "Vì sao?" AND/OR/NOT, KHÔNG có hình vùng | |

## Bảng đối chiếu ý bài gốc b20 -> cảnh và trang sổ
| Ý bài gốc (lop-10/lessons/b20.js) | Cảnh | Trang sổ |
|---|---|---|
| for lặp số lần biết trước | 1 | Vòng lặp for |
| range(n) = 0..n-1 (mission range(6), "Bội 3" tính cả 0) | 2, 7 | range(n) |
| Biến đếm đổi mỗi vòng | 3 | Biến đếm i |
| range(a, b) không gồm b; dãy rỗng khi a >= b | 4 | range(a, b) ("Vì sao?": thêm range có bước, ghi rõ ngoài bài) |
| Thụt lề sau dấu hai chấm | 5 | Thụt lề |
| Biến cộng dồn; tích; tổng 1/k | 6 | Cộng dồn (tích và 1/k chỉ là mã trong "Vì sao?", không chạy) |
| if trong for: đếm, ước số, bội 3; print end=" " | 7, đề 1, đề 3 | for kết hợp if |
| Lưu đồ vòng lặp (tab "Lưu đồ lặp") | (không có cảnh riêng) | Lưu đồ vòng lặp: chữ + chạy từng bước, KHÔNG có hình sơ đồ khối |
| Chạy thử, tự sửa mã và nhập n (tab "Chạy thử") | chỉ chỉnh số/lựa chọn, không gõ mã, không có input() | |
Bài gốc không dạy while (bài 21) nên không đưa vào.

## Mã
b20/ = py (trình chạy), levels (8 luống việc), garden + robot (3D), code (khối mã), share, sotay, main.
landing/tinhoc/luot/core/ = khung dùng chung (stage, pager, mat, geo, wire, fx, sound, ui, sheet, sotay).
b05/ = cảnh (floors1, floors2, table+windows, door, mine+wiring+net, gates, house, props, actors, logic, export, sotay, flat).
Lời trong cảnh ở b05/logic.js, chữ sổ tay ở b05/sotay.js. Lưu tiến độ: localStorage th-luot-b05.

## Kiểm
Máy chủ: python3 scripts/ngoaingu/serve-tinhoc.py 8124 127.0.0.1
Robot: scripts/ngoaingu/luot/{walk,extra,perf,walk-b20,extra-b20,sotay}.js; trình Python: test-py.mjs.
node sotay.js <b05|b20> <w> <h> <fs> <tag>. Cổng: check-fs-squeeze, check-contrast, check-inclusive đều đạt trên b05, b20.

## Còn
Chưa thử iPhone/Android thật, chưa cho học sinh thật chơi, chưa thử in trên máy in thật.

## Opus duyệt 24/12: b05 + sổ tay + b20 ĐẠT. Còn sửa (gộp vào lượt sau, trước b09)
- [ ] b20: tiêu đề "Ảnh của em" chữ xanh đậm trên nền tối, không đọc được. - [ ] b20 máy cao: vườn nhỏ, trời trống (cả ảnh 9:16).
- [ ] fs4 máy thấp: khung code phải cuộn, bảng màu đè vườn. - [ ] sổ tay 375×553: cảnh nhỏ cắt linh vật; chạy kiểm sổ tay 390×844, 1440×900, ngang, fs4.
- [ ] vẽ sơ đồ miền (b05) và lưu đồ (b20) bằng hình chạm được.
