# STATE: Tin học v3 "lướt để hiểu" (nhánh tinhoc-va, worktree game-tinhoc)

## LÀM TIẾP TỪ ĐÂY (24/12 16:53)
### b03 "Trạm phân loại" (agent riêng, bắt đầu 24/12 17:5x) — /tinhoc/luot/b03/
- Mốc: [x] kịch bản; [ ] cảnh 1-2; [ ] cảnh 3-8; [ ] sổ tay + ảnh/clip/link; [ ] walk/extra/cổng; [ ] ảnh th-b03.jpg.
- Chỉ tạo tệp mới (b03/, walk-b03.js, extra-b03.js, shot-b03.js) tới khi b09 được commit. Kết quả kiểm ở th-kiem/b03.
- Kịch bản (một nhà máy, mỗi cảnh thêm một trạm, cách chạm khác nhau):
  1 "2 với 2 ra 22?!": chạm máy Cộng / máy Nối (cùng hai khối, hai đáp án).
  2 Bốn máy: kéo cần cẩu gắp đồ rơi, thả xuống máy; nhầm thì ra chuyện cười (bool("Minh An") = Đúng, ảnh thành ÿØÿà).
  3 Nguyên/thực: kéo thước đo chiều cao bạn thợ; máy Nguyên gọt mất phần lẻ, máy Thực giữ.
  4 Máy cắt chữ: vuốt chém câu thành từng kí tự (dấu cách cũng là kí tự).
  5 Vòng quay mã: xoay đĩa chữ, máy dập số ASCII; cần gạt hoa/thường +32.
  6 Dàn đèn 7 bit: bật đèn ra chữ; thêm đèn thứ 8 (256).
  7 Ống gửi tin: van ASCII ra "?i ?n ph?", van Unicode đúng; chạm chữ xem số byte UTF-8.
  8 Thẻ của em: ảnh, tên, tuổi, còn hạn; in thẻ kèm mã; ảnh 9:16 + clip + link đố giải mã tên.
- Bài gốc ghi sai: "nguyên âm có dấu thường 2 byte" — thật ra ế, ở, ộ… (U+1Exx) là 3 byte. Bài mới theo số thật.

- ĐẠT sau lần sửa cuối core/luot.css: walk b05/b20/b09 ở 1024x768 + 1920x1080 (th-kiem/ket-qua-lon-sau-sua.txt); reqfail blob/#t của b05 là vô hại.
- ĐẠT trước đó: walk b09 7 cỡ (21 nhánh), check-contrast, check-inclusive P1:0 P2:0, check-fs-squeeze, extra*.js, sotay b05 4 cỡ.
- ĐÃ SỬA tràn sổ b20 fs4 (b20/b20.css: `body.book .bk-paper #code` thêm min-width:0); sau sửa sotay b20 375 fs4 đạt, contrast ✓, inclusive P1:0 P2:0. Sổ b05/b09 4 cỡ đạt.
- XONG cổng cuối ba bài. Chỗ nhỏ chưa sửa: b20 cảnh 6 dòng "in ra: 15" ngắt đôi ở 375 và iPad.
- 16:52 walk ls b05/b20/b09 đạt. 5 ảnh luu-phien-24-12/anh/th-*.jpg ghép lại bằng ảnh sau lần sửa cuối, đã nhìn.
- BƯỚC KẾ: chờ người dùng duyệt ảnh. b03 chưa làm (không tự làm). Chưa commit.
- Kiểm: máy chủ 8124; export NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules OUT=/Users/lap60775/a4b/luu-phien-24-12/th-kiem (run-all.sh, walk*.js, sotay.js, extra*.js, sizes.js, montage.js ở scripts/ngoaingu/luot/).
- Đã hỏng, đừng thử lại: cảnh b09 đè lên máy; đo pane sổ tay bằng getBoundingClientRect lúc trượt; vuốt máy bằng pointer events; lệnh `timeout` không có trên macOS. Một Chrome mỗi lúc. Không commit/push/deploy.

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

## Opus duyệt 24/12: b05 + sổ tay + b20 ĐẠT. Sửa sót (ĐÃ XONG 24/12, lượt sau)
- [x] Tiêu đề tờ phủ ("Ảnh của em") chữ trắng (core/sheet.css).
- [x] b20 máy cao (>=700, cao/rộng >=1.7): vườn dựng lại 3×4 + mây; ảnh 9:16 cũng 3×4.
- [x] fs lớn + máy thấp: body.tight thu dòng mã (chữ trần 4.4vw, vẫn to hơn fs1), cảnh cuối gộp thành 1 chấm màu + "Khoe vườn".
- [x] Sổ tay: ẩn hai bạn nhỏ khi mượn cảnh b05 (khỏi bị cắt).
- [x] Sơ đồ miền b05 (b05/region.js, trang 9) và lưu đồ b20 (b20/flow.js) chạm được.
- [x] iPad/máy tính: core/ui.js phóng chữ gốc theo màn (tối đa 1.6), nút dưới to theo, b20 ngang chia 36/64.
Yêu cầu thêm: mọi lượt kiểm phải có 768×1024, 1024×768, 820×1180, 1366×1024 (cảm ứng), 1280×720, 1920×1080.

## b09 "Cái điện thoại đêm nay" (/tinhoc/luot/b09/): DỰNG XONG
7 tình huống (21 nhánh, tua lại được) + cảnh cuối "Khiên của em" (chọn 3 miếng giáp, ảnh 9:16 vẽ trên máy, link đố #t=0|1|2|5),
sổ tay 10 trang + 3 đề + in. Mã: luot/b09/ = scenes (truyện), art + vig.css (cảnh SVG), main, share, sotay, b09.css, screen.css.

## Bảng đối chiếu ý bài gốc b09 -> cảnh và trang sổ
| Ý bài gốc (lop-10/lessons/b09.js) | Cảnh | Trang sổ |
|---|---|---|
| Mã độc: phần mềm kẻ xấu viết để phá, ăn cắp thông tin, chiếm quyền; dấu hiệu máy chậm, quảng cáo lạ, mất tệp | 2, 3, 4 | Mã độc |
| Virus chỉ là đoạn mã, phải gắn vào phần mềm khác mới lây | 4 USB | Virus; đề 1 |
| Worm: phần mềm hoàn chỉnh, tự lây qua mạng, lỗ hổng | 2 file của bạn thân | Worm |
| Trojan giả dạng phần mềm lành; keylogger, spyware | 3 game bẻ khoá | Trojan |
| Thư lạ, liên kết "nhận quà", tài khoản mới kết bạn; kể cả từ bạn bè thì hỏi lại cách khác | 1, 2, 6 | Lừa đảo; đề 2 |
| Bắt nạt: không đáp trả, lưu bằng chứng, kể người lớn, nặng thì báo công an | 7 | Bắt nạt |
| Wi-Fi công cộng thường không mã hoá, tránh nhập mật khẩu quan trọng | 5 | Wi-Fi |
| Không tải bẻ khoá, không mở link lạ, quét ổ rời, giữ kín mật khẩu, dùng phần mềm diệt | 3, 4, 8 | Phòng chống |
| Quick / Full (hơn 1 giờ) / Custom scan | 4 (nhánh quét) | Ba kiểu quét; đề 3 |
| Melissa 1999, Code Red 2001, WannaCry 2017 | (không có cảnh riêng) | Sâu nổi tiếng (chạm năm) |
