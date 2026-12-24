# Tin học 10 v3: 34 bài trong 6 thế giới
ĐÃ VIẾT TỚI: xong toàn bộ (mục 1–6 và 6 tệp kịch bản). Chờ người dùng duyệt.

Kèm theo: `docs/PLAN-TINHOC-V3-CHOI-DE-HIEU.md` (nguyên tắc), `docs/STATE-TINHOC-V3.md` (b05, b20, b09 xong; b03 đang làm).
Bốn bài b03, b05, b09, b20 không viết lại ở đây.

**USER DUYỆT 24/12 (xem ảnh b05/b20/b09):** kiểu chơi này dùng cho các bài còn lại; dựng lại hình b09 bằng 3D (mốc docs/STATE-TINHOC-B09-3D.md). Chưa thử trên điện thoại thật, chưa cho deploy. KẾ: b03 xong → đợt 0 → đợt 1.

**USER 24/12 (áp cho MỌI bài):** (1) sổ tay layout giấy kem bị chê chán → bộ mới core/so/: cảnh tràn màn, chữ lớn trên cảnh, 4 kiểu trang, mục lục là hình của thế giới đó (mốc docs/STATE-TINHOC-SOTAY.md; user xem mẫu b05 rồi mới áp cho bài khác). (2) Phải có âm thanh sinh động ở cả phần chơi lẫn phần học: tiếng riêng từng vật khớp chuyển động + âm nền nhỏ, theo nút loa, không giọng đọc.

**Opus duyệt 24/12:** chia thế giới và kịch bản ĐẠT. Ghi chú:
- Trình chạy Python (py) tách khỏi đợt 0, làm ngay thành tệp mới `core/py*.js`; b20 vẫn dùng `b20/py.js` cho tới khi rút xong.
- b23 và b28: đã đối chiếu, bài gốc sai thật, sửa sau khi commit b05/b20/b09. b29: KHÔNG tự sửa, SGK có thể xếp IndentationError vào bảng mã lỗi ngoại lệ; đối chiếu SGK trước.
- Các mục "nghi sai": đối chiếu SGK trước khi dựng bài đó.

## 1. Sáu thế giới
| Thế giới | Bài (đậm = đã có/đang làm) | Số | Cảnh chung | Kịch bản |
|---|---|---|---|---|
| A. Nhà máy dữ liệu | b01, **b03**, b04, **b05**, b06 | 5 | 3D: nhà máy b03, căn nhà b05 | [a-nha-may.md](tinhoc-v3/a-nha-may.md) |
| B. Điện thoại trong tay | b02, b07, b08, **b09**, b10, b11 | 6 | máy giả b09 + bản đồ phố mạng | [b-dien-thoai.md](tinhoc-v3/b-dien-thoai.md) |
| C. Xưởng đồ hoạ | b12, b13, b14, b15, b33 | 5 | bàn vẽ SVG/canvas (mới) | [c-do-hoa.md](tinhoc-v3/c-do-hoa.md) |
| D. Vườn robot | b16, b17, b18, b19, **b20**, b21 | 6 | khu vườn + khối mã b20 | [d-vuon-robot.md](tinhoc-v3/d-vuon-robot.md) |
| E. Ga tàu dữ liệu | b22, b23, b24, b25 | 4 | đường ray, toa và hạt chữ (mới) + khối mã | [e-ga-tau.md](tinhoc-v3/e-ga-tau.md) |
| F. Xưởng phần mềm | b26, b27, b28, b29, b30, b31, b32, b34 | 8 | xưởng máy hàm + phòng thử (mới) + khối mã | [f-xuong-phan-mem.md](tinhoc-v3/f-xuong-phan-mem.md) |

Lý do chia:
- A: cùng câu hỏi "máy chứa và xử lí dữ liệu ra sao". Dùng lại được kit b03, dây điện b05.
- B: chuyện đời số, cái điện thoại là vật quen nhất. Dùng lại khung b09.
- C: cần chung một bàn vẽ. b33 (nghề đồ hoạ) là đơn hàng cuối của xưởng.
- D: từ lệnh đầu tiên tới vòng while, cùng một robot, mã dài dần.
- E: danh sách và xâu đều là dãy có chỉ số. Toa tàu và hạt chữ cùng một bộ.
- F: hàm, lỗi, kiểm thử, dự án, nghề phần mềm: từ viết mảnh tới giao sản phẩm.

Bài không hợp mô phỏng (nói thẳng):
- **b02** (vai trò tin học, mốc lịch sử): không có cơ chế để nghịch. Làm "một ngày và một chuyến ngược thời gian" trong máy giả. Mốc năm vẫn là thứ phải nhớ.
- **b33, b34** (nghề): không mô phỏng. Làm chuyện nhận đơn hàng có lựa chọn, thấy hậu quả.
- **b11** (đạo đức, luật): chuyện có lựa chọn như b09. Phần tên quyền để sổ tay gánh.
- **b07** (thực hành thiết bị): máy giả không thay được máy thật. Cuối bài mời làm trên máy thật, không chấm.
- **b31, b32** (thực hành, ôn tập): không có khái niệm mới. Làm "đơn đặt hàng" và "ca trực cuối", không dạy lại.

Luật chung cho mọi kịch bản:
- Không bài thi, không nút Kiểm tra, không "Chưa đúng", không thẻ viền. Nút chạy máy (▶) là hành động, không phải nộp bài.
- Câu trên màn ≤ khoảng 10 từ. Thuật ngữ hiện sau khi tay đã làm.
- Sửa mã bằng chip chạm chọn như b20, không bắt gõ. Ô gõ chỉ là tuỳ chọn.
- Kéo, giữ, xoay đều có nút bấm thay thế (bàn phím, trình đọc). Không dùng hai ngón, lắc máy hay micro.
- Tên người, app, trang trong truyện là hư cấu. Tên thật chỉ giữ khi là kiến thức SGK (FORTRAN, Inkscape, DNS…).

## 2. Kịch bản 30 bài
Ở sáu tệp trong `docs/tinhoc-v3/` (cột cuối bảng trên). Mỗi bài: ý, móc, các cảnh "chạm → phản ứng → hiểu", sản phẩm gửi bạn, trang sổ.
Mã trong khối `python` và các số trong kịch bản đã thử bằng python3 (24/12).

## 3. Ý bài gốc → cảnh / sổ tay
Bảng nằm cuối mỗi tệp thế giới. Khi dựng bài, chép bảng vào STATE như đã làm với b05/b20/b09.
Bảng lập từ thẻ "Học", nhiệm vụ, thẻ ghi nhớ và lời giải trong tệp gốc. Trước khi báo xong một bài, mở lại tệp gốc rà một lần.

## 4. Bộ phận dùng chung
| Bộ phận | Số bài mới dùng | Đang ở | Việc cần làm |
|---|---|---|---|
| Lật cảnh, chữ, tiếng, tờ phủ (`pager`, `ui`, `sound`, `sheet`) | 30 | core | dùng luôn |
| Ảnh 9:16, clip, link (`share`) | 30 | core | dùng luôn |
| Sổ tay sống (`sotay`) | 30 | core | thử với cảnh SVG của C |
| Sân khấu 3D (`stage`, `mat`, `geo`, `fx`) | A, D, E, F: 20 | core | dùng luôn |
| Dây và hạt chạy (`wire`) | b01, b08, b26: khoảng 3 | core | dùng luôn |
| Khối mã và chip (`code.js`) | 16 (b16–b19, b21–b32) | b20/ | rút vào core |
| Trình chạy Python (`py.js`) | 16 (như trên) | b20/, mới có for, if, gán, gọi hàm | rút vào core, nới thêm |
| Khung chuyện, máy giả, tua lại | 7 (b02, b07, b08, b10, b11, b33, b34) | b09/ | rút vào `core/story` |
| Kit nhà máy (tween, khối hàng, máy) | 8 (b01, b04, b06, b26–b30) | b03/ (đang làm) | rút vào core sau khi b03 xong |
| Vườn và robot | 5 (b16–b19, b21) | b20/ | rút vào core hoặc import thẳng |
| Lưu đồ chạm được | 2 (b21, b31) | b20/flow.js | cho nhận dữ liệu ngoài |
| Bàn vẽ SVG (chọn, kéo, lớp, ghép hình, điểm neo) | 5 (b12–b15, b33) | chưa có | viết mới |
| Bản đồ phố mạng | 3 (b02, b08, b10) | chưa có | viết mới |
| Toa tàu, hạt chữ | 5 (b22–b25, b32) | chưa có | viết mới |
| Máy hàm, phòng kính | 3 (b26–b28) | chưa có (dựa kit b03) | viết mới |
| Bàn thử đèn xanh/đỏ | 2 (b29, b30) | chưa có | viết mới |

`py.js` cần thêm: while, break, and/or/not, elif, số thực, input, int/float/str/type, danh sách, xâu, cắt lát,
phương thức (append, insert, remove, pop, find, split, join, upper), def, return, global, lỗi đúng tên như Python.
Nới xong phải so với python3 thật như b20 đã làm.

## 5. Thứ tự đề xuất
Không có số liệu học sinh bỏ dở. Thứ tự dưới đây xếp theo: đã sẵn đồ dùng lại, rồi tới bài khó và bài phải viết bộ mới.
Plan V3 muốn bài hay bị bỏ làm trước; khi có số liệu thì xếp lại.

Đợt 0 (một người, sau khi b03 đã commit): rút `code`, `py`, `story`, kit nhà máy vào core; nới `py.js`.
Chạy lại walk b03, b05, b20, b09. Chưa xong đợt 0 thì chưa chia người.

| Đợt | Người 1 (mã) | Người 2 (chuyện, vẽ) | Người 3 (3D) |
|---|---|---|---|
| 1 | D: b19, b17, b21 | B: b11, b08, b10 | A: b04, b06, b01 |
| 2 | D: b18, b16. E: b22 | C: bàn vẽ, b12, b13 | F: máy hàm, b26, b27, b28 |
| 3 | E: b23, b24, b25 | C: b14, b15, b33 | F: bàn thử, b29, b30 |
| 4 | F: b31, b32 | B: b02, b07 | F: b34 |

Tránh đụng tệp:
- Mỗi bài một thư mục `luot/bNN/`, robot kiểm riêng `walk-bNN.js`, `extra-bNN.js`.
- Mỗi đợt, `core/py*` và `core/code*` chỉ người 1 sửa; `core/story*` chỉ người 2; `core/stage`, kit chỉ người 3.
- Cần sửa core của người khác thì nhắn người đó, không tự sửa.
- Một người một tệp STATE riêng hoặc một mục riêng. Commit theo từng bài.
- Máy ít RAM: mỗi lúc một Chrome, ba người hẹn lượt kiểm.

Sau đợt 1 nên cho học sinh thật chơi 2–3 bài rồi mới làm tiếp (tiêu chí trong plan V3).

## 6. Cần kiểm (chưa sửa bài gốc nào)
Đã chạy thử hoặc chắc chắn sai:
| Bài | Câu trong tệp gốc | Vì sao | Kịch bản mới làm gì |
|---|---|---|---|
| b23 | "insert với k âm thì chèn vào đầu" (thẻ) | `[1,2,6,10].insert(-1, 99)` ra `[1,2,6,99,10]`. Chỉ vào đầu khi k ≤ −len(A) | cảnh 2 dùng k = −10 |
| b28 | "t có global vẫn gán trong hàm, đặt ở phòng trong" | `global t` thì t là biến toàn cục, phải ở ngoài | cảnh 5: tay thò ra sửa hộp ngoài |
| b29 | Xếp IndentationError vào "mã lỗi ngoại lệ" | Là loại con của SyntaxError, chặn trước khi chạy | cảnh 4 xếp nó với lỗi cú pháp |

Nghi sai hoặc mơ hồ, cần người đối chiếu SGK:
| Bài | Câu / chỗ | Vì sao |
|---|---|---|
| b08 | Dropbox xếp vào IaaS | Thường được coi là SaaS (phần mềm lưu trữ dùng ngay) |
| b08 | "Bản đồ số" xếp vào PaaS | Người dùng bản đồ là dùng SaaS; chỉ API bản đồ mới gần PaaS |
| b07 | "Kết nối nào ít gặp ở PDA? Hồng ngoại" | PDA đời đầu rất hay có hồng ngoại; bài cũng không dạy về PDA |
| b14 | "Điểm tròn làm đường trơn, hình thoi tạo góc" | Inkscape: trơn/đối xứng là ô vuông, tròn là tự làm trơn, thoi là góc |
| b21 | Thẻ "break và chr" hiện sau ví dụ A–Z | Ví dụ không có break nào; break chưa được thực hành |
| b25 | Hỏi vị trí "12", lời khen lại nói về "AB" | Lệch giữa câu hỏi và phản hồi |
| b04 | Tên bài có "dữ liệu số nguyên" | Không thấy số có dấu hay phép nhân; so lại mục lục SGK |
| b02 | Mốc "1992 World Wide Web" | Web đề xuất 1989, chạy 1990–1991; mốc phổ biến không phải 1992 |
| b32 | g Kim tinh = 8,83 | Số hay gặp là 8,87; xem SGK ghi bao nhiêu |
| b32 | `ten[0]` xếp là xâu | Chỉ đúng khi `ten` là xâu; bài lại có `ten` là danh sách. `upper()` chưa dạy |
| b06 | "Ảnh đen trắng chỉ cần 1 bit" | Đúng với hai màu; ảnh xám thường 8 bit |
| b01 | "Mỗi kí tự gõ vào đổi thành dãy 8 bit" | Chữ tiếng Việt có dấu thường nhiều byte |
| b11 | "Mượn tài khoản trả phí" là vi phạm bản quyền | Tuỳ điều khoản dịch vụ; quyền nhân thân còn "công bố tác phẩm" bài chưa nhắc |

b03 (byte của "ế", "ộ") đã ghi trong STATE, không lặp ở đây.
Giá điện ở b19 và giới hạn 5 000 kí tự ở b10 có thể đổi theo thời gian; sổ tay nên ghi "theo sách".
