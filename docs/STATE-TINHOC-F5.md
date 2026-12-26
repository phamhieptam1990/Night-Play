# STATE F5: b34 "Nghề phát triển phần mềm" (bản lướt, chuyện có lựa chọn)
Chỉ làm trong worktree game-tinhoc. KHÔNG commit/push/deploy.

## Thiết kế (đã chốt)
- Khung riêng core/career-{app,people,chain,card}.js + career.css (bài 33 dùng lại). Không sửa core cũ.
- b34/: main.js, rules.js (trạng thái, hậu quả), world.js + screen.js (căng tin 3D), acts-*.js, so/, sotay.js.
- 7 cảnh: hỏi cô (3 trong 4 câu) -> vẽ màn hình giấy -> chia việc 3 vai -> thử app -> chuyển giao + 1 tháng sau -> dây 7 đốt -> thẻ vai.

## Mốc
- 02:08 mã đủ 7 cảnh + sổ; walk m, fs4 đạt; đã viết walk-b34, extra-b34. Tiếp: cổng.
- 02:34 sửa xong lỗi iPad; đang chạy scratchpad/final-b34.sh (gate, walk, sotay, extra, 10 cỡ x sáng/tối). Xong thì ghép ảnh b34-du.jpg.
- 03:17 cổng gate light 10 cỡ + dark (dọc) đạt; đang chạy walk/sotay/extra, kết quả scratchpad/b34-final.txt.
- XONG b34: gate 10 cỡ (+414x896) x sáng/tối đạt; walk 10 cỡ x sáng/tối 20/20 đạt; sotay 4 cỡ, extra, check-inclusive P1:0 P2:0 đạt.
  Ảnh ghép /Users/lap60775/a4b/luu-phien-24-12/anh/b34-du.jpg. Chưa: check-contrast / fs-squeeze / console / active-contrast, máy thật. Chưa commit.

## Cho bài 33 (dùng lại)
- core/career-app.js (createCareer), career-people.js (person), career-chain.js, career-card.js (shareCard), career.css (body.career).
- Lưu ý: sheet.css có luật `.end { margin-top: 24px !important }` trùng lớp nút cuối của pager; career.css đã đè.
