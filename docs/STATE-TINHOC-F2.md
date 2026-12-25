# STATE: Tin học F2 (b29 Nhận biết lỗi, b30 Kiểm thử và gỡ lỗi), thế giới Xưởng phần mềm
Dùng khung core/fn-* + bàn thử chung core/bench-*; bài ở luot/b29, luot/b30; robot walk-b29/b30, extra-bench.js.
## Mốc
- [x] core/bench-* (lamp, screen, row, flag, bug, css)
- [x] b29 cảnh + sổ
- [x] b30 cảnh + sổ
- [x] walk / sotay / extra / gate / inclusive
- [x] ảnh ghép luu-phien-24-12/anh/b29-du.jpg, b30-du.jpg
walk-b29, walk-b30 375x553 đạt; sotay 375x553 đạt. Còn: extra-bench, gate, inclusive, cỡ khác + tối, ảnh ghép.
01:10 gate b29/b30 sáng lần 1: chỉ lỗi ở mục lục sổ (và b30 sổ 3 fs4), đã sửa trong core/bench.css; đang chạy lại cỡ lỗi.
01:20 gate sáng b29 (10 cỡ x fs1,4) và b30 đạt sau sửa; extra-bench py 144 đạt. Đang chạy gate tối + 414x896.
01:35 gate tối + 414x896 đạt; inclusive b29, b30 P1:0 P2:0. Đang chạy walk/sotay cỡ khác.
02:15 walk/sotay mọi cỡ đạt (log walks.log); sửa: dòng mã chữ to xuống dòng, chừa đầu khung máy dọc. Chạy lại walk ip11/toi4, gate, inclusive, b20/b21/b26, rồi ảnh ghép.
XONG (chưa commit). walk/sotay/gate/inclusive/extra đạt; b20, b21, b26 walk + check-py không đổi. Core cũ chỉ đụng fn-so.css (thêm bộ chọn data-book b29, b30).
