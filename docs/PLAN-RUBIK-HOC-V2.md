# PLAN: Rubik, phần Học v2 "Tự tay giải được"
Lập 2026-12-24 (Opus). Trạng thái: CHỜ USER DUYỆT, chưa code. Trang: landing/rubik/ (bản thật, nhánh main).

## 1. Mục tiêu
Người chưa biết gì tự giải trọn một khối xáo ngẫu nhiên, và mỗi ngày có một việc 3 phút đáng để quay lại.

**Gốc vấn đề (đã đọc mã + dữ liệu):** mỗi bài cơ bản có đúng MỘT thế (`setup`), phần Xem giải đúng thế đó, phần "Tới bạn" chép lại; qua một lần là xong. Bảy bước rời nhau, không có buổi nối lại. Học xong không ai nhắc ôn. 4 bài ký hiệu (1 tuỳ chọn) đứng trước bài đầu tiên có thành quả.

## 2. Nguyên tắc
1. Học để nghịch, không phải thi: không điểm, không đỏ phạt, không X, không giới hạn lượt. Làm sai thì khối cho thấy lệch chỗ nào, đi tiếp được luôn.
2. Tay trước, chữ sau: mỗi lúc một câu ngắn. Bài đọc dài nằm trong "Vì sao?".
3. Kiểm theo TRẠNG THÁI khối, không theo chuỗi nước: cách giải khác vẫn đúng.
4. Đường Cơ bản một hướng cầm: trắng ở đáy, xanh lá phía trước.
5. Không ép: chuỗi ngày có ngày nghỉ, không câu doạ mất, không khoá bài với người đã biết.
6. Không mất tiến độ cũ: giữ `rb-lessons-v1`, `rb-course-v1`, `rb-srs`, huy hiệu; người đã xong bài vẫn là xong.

## 3. Trải nghiệm mới
**Tab Học mở ra** = một nút lớn duy nhất "Học tiếp · 3 phút", bên cạnh là khối của em đang dở. Dưới là đường đi 7 tầng (không phải danh sách ổ khoá), rồi Thư viện, Bịt mắt, Luyện tập như cũ.

**Một bài** gồm 4 nhịp:
| Nhịp | Người học làm | Trợ giúp |
|---|---|---|
| Xem | nhìn Rubi làm 1 thế | phát chậm, sáng mảnh đang đi |
| Làm cùng | thế KHÁC cùng loại | mũi tên chỉ từng nước |
| Tự làm | 3 thế mới | chỉ sáng mảnh và đích; bấm gợi ý mới chỉ nước |
| Chắc tay | 1 thế hay nhầm | không trợ giúp, vẫn có nút gợi ý |
Dừng giữa chừng được, mở lại đúng thế đang làm. "Đã học" sau Làm cùng (mở bài kế), "Chắc tay" sau cả 4 nhịp.

**Khối của em:** một khối xáo riêng đi suốt khoá. Xong bài nào thì áp bước đó lên khối này, khối đẹp dần từ đáy lên. Học hết bảy bước = khối xong, lần giải đầu tiên của em.

## 4. Việc
### Đợt A: luyện nhiều thế (gốc, làm trước)
- [ ] A1. `rb-case-gen.js` (UMD): sinh thế cho bước k = khối xáo ngẫu nhiên rồi cho `RB.lbl` giải tới hết bước k-1; phân loại (chấm/L/đường thẳng, sang phải/trái, số lần lặp góc…), tránh lặp thế vừa gặp, bỏ thế đã xong sẵn. Có seed để kiểm và chia sẻ.
  - Đã đo thử 24/12: 200 khối ngẫu nhiên, `RB.lbl` giải xong 200/200, khoảng 12 ms mỗi khối trên Mac. Số lời giải bước nhỏ khác nhau: chữ thập 128, góc 48, tầng giữa 32, chữ thập vàng 3, mặt vàng 4, góc vàng 19, cạnh vàng 4. Bước ít thế thì đa dạng bằng khối nền và hướng.
- [ ] A2. Bốn nhịp trong `rb-lesson-run.js` (đang 170 dòng: tách phần luyện ra `rb-lesson-practice.js`). Trợ giúp giảm dần; bí 20 giây thì Rubi hỏi có cần gợi ý không, không tự làm hộ.
- [ ] A3. Phát hiện lạc: khối ra khỏi các tầng đã xong thì báo nhẹ "tầng trắng vừa lệch", cho lùi về lúc còn đúng hoặc để Rubi dìu tiếp từ chỗ hiện tại.
- [ ] A4. Bài 0–4 (ký hiệu) gọn lại: "Làm quen" giữ, còn lại dạy lúc gặp trong Làm cùng (nhãn chữ trên mũi tên), vẫn mở riêng được từ "Ký hiệu".

### Đợt B: lý do quay lại
- [ ] B1. "Học tiếp · 3 phút": 1 thế ôn cũ + 1 nhịp mới + 1 thử thách nhỏ. Chọn bằng `rb-srs.js` (thêm loại thẻ `step:<k>`), luôn có việc kể cả khi đã học hết.
- [ ] B2. Khối của em: lưu trong `rb-resume`, hiện ở tab Học, áp sau mỗi bài; muốn thì xáo khối mới.
- [ ] B3. Chuỗi học hiện ở nút Học tiếp, mỗi tuần được nghỉ 1 ngày mà không đứt. Lời tích cực, không doạ.
- [ ] B4. "Lần giải đầu tiên": khối xáo thật, đi cả 7 bước, trợ giúp theo mức chắc tay từng bước; xong có pháo, huy hiệu, ảnh 9:16 kèm link thách bạn cùng khối xáo.
- [ ] B5. Huy hiệu gần hơn: xong từng tầng, giải không gợi ý, dưới 5, 3, 2 phút.

### Đợt C: cảm giác học
- [ ] C1. Rubi nói thành tiếng (vi/en), ghi sẵn bằng `scripts/shared/gen-giong-ke.py`, phụ đề khớp mốc câu, không hộp đen, nút tắt nhớ lựa chọn. Chỉ ghi câu cố định; câu ghép theo thế thì chỉ có chữ. KHÔNG dùng giọng máy trình duyệt.
- [ ] C2. "Làm cùng khối thật": nước hiện thật lớn, chạm hoặc nói xong mới qua; lạc thì quét camera để dìu tiếp. Lưu ý: `rb-scan.js` quét trắng ở TRÊN, khoá học cầm trắng ở ĐÁY → sau khi quét phải hướng dẫn lật khối.
- [ ] C3. Cầu nối sang Trung cấp: sau 5 lần tự giải, Rubi chỉ ra bước đang tốn nhiều nước hoặc thời gian nhất và mở đúng bài giúp bước đó.

### Để sau (cần máy chủ)
Đồng bộ theo tài khoản, thông báo nhắc học, so với người khác. Dựa vào `ng-sync.js`, `ng-remind.js` của Ngoại Ngữ; lập plan riêng.

## 5. Luật làm
- Worktree riêng, nhánh `rubik-hoc-v2` tách từ main. 1 agent Sonnet mỗi đợt, tuần tự A → B → C (cùng đụng rb-lesson-run). Không commit/push/deploy khi chưa duyệt.
- Dữ liệu bài sửa ở `scripts/rubik/lessons-*.js`, sinh lại bằng build-lessons; không sửa tay lessons.json. JS/CSS ≤400 dòng, dòng ≤200 ký tự. Song ngữ vi/en.
- Mốc: docs/STATE-RUBIK-HOC-V2.md, tích sau mỗi mục.
- Theo MOBILE-AGENT-GATE.md; mọi thiết bị: 375×553, 390×844, 844×390; iPad 768×1024, 1024×768, 820×1180, 1366×1024; máy tính 1280×720, 1440×900, 1920×1080. Sáng/Tối/Kính mờ, fs1 + fs4. Chạm, chuột, bàn phím.

## 6. Đạt khi
- [ ] A1: mỗi bước 1.000 thế đều hợp lệ, chưa xong sẵn, tầng dưới nguyên vẹn, `RB.lbl` giải được; sinh dưới 50 ms/thế trên Mac.
- [ ] Robot chơi trọn 7 bài × 4 nhịp × 20 seed, 0 lỗi JS, không kẹt; thoát giữa chừng rồi mở lại đúng thế.
- [ ] Giải bằng cách khác chuỗi mẫu vẫn được nhận.
- [ ] Tiến độ cũ đọc đúng (thử với 3 bộ dữ liệu: mới, dở, xong hết).
- [ ] check-lessons, check-intro-lessons, check-lbl, check-course, check-gestures, check-keypad, check-contrast đạt; Opus tự xem ảnh mọi cỡ.
- [ ] 2–3 người chưa biết Rubik dùng thử: tự làm được Chữ thập trắng trên thế lạ, và nói có muốn học tiếp không. Đây là thước đo thật; robot không thay được.
