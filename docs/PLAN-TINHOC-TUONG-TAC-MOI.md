# Plan: Tin học, cách tương tác mới "Từng bước"

User 2026-12-24: học sinh báo khó thao tác; được phép đổi hẳn phong cách tương tác, miễn **dễ thao tác và hiện đại hơn**. Trạng thái: CHƯA LÀM (mới ghi plan). Hiện chỉ lớp 10 có bài (34 bài, 287 nhiệm vụ, trong đó 61 câu hỏi); khung là chung nên lớp sau hưởng luôn.

## 1. Vì sao đang khó (kiểm 24/12, 375×553)
| Vấn đề | Bằng chứng |
|---|---|
| Bài 5 kẹt ở nhiệm vụ 4/9 | `widgets/truth.js:55` gắn `sel` thay vì `sel.el` → chữ `[object Object]`, không đổi được dạng mạch |
| Làm trước thì không được tính | `th-play.js` `onEvent` chỉ xét nhiệm vụ hiện tại; thử bài 3: nối xong tab 2 trước, nhiệm vụ 3 vẫn chưa xong. 30 nhiệm vụ/16 bài dạng xếp thẻ, trắc nghiệm không có nút làm lại |
| Không biết làm gì, ở đâu | 3–5 tab mở cùng lúc; đổi tab thì đề trên đầu vẫn của tab cũ |
| Quá nhiều thứ một màn | thanh trên, gợi ý, 6–7 nút đáy, lời linh vật, widget; lời linh vật che nội dung bài 1, 4, 13, 30, 31 |
| Gợi ý bị phạt | bấm gợi ý là mất sao |
| Nút đang chọn khó đọc | chữ tối trên nền tối ở bài 1, 4, 13 |
| Gõ code trên điện thoại | `pyrun` là widget dùng nhiều nhất (19 lần) |

## 2. Hướng chọn: MỘT MÀN, MỘT VIỆC
Bỏ tab trong lúc học. Mỗi bài là chuỗi bước ngắn, học sinh chỉ cần đọc một câu, làm một việc, bấm một nút.

```
┌───────────────────────────────┐
│ ✕   ▓▓▓▓▓▓░░░░░░░░░    3/9   │  thoát + tiến độ
│                               │
│ Đóng K1 và K2 để đèn sáng     │  MỘT câu lệnh, chữ to
│                               │
│       [ widget, to, giữa ]    │  chỉ hiện phần cần cho bước này
│                               │
│  💡 Gợi ý                     │  không trừ sao
│ ┌───────────────────────────┐ │
│ │         Kiểm tra          │ │  MỘT nút chính, vùng ngón cái
│ └───────────────────────────┘ │
└───────────────────────────────┘
```

Bấm Kiểm tra → tấm trượt từ đáy:
- **Đúng**: ✓ + một câu giải thích + "Tiếp tục".
- **Chưa đúng**: chỉ rõ chỗ sai ("K2 còn mở, đèn chưa có điện"), tô đúng phần đó + "Thử lại". Không trừ điểm.
- **Sai lần 2**: hiện gợi ý. **Sai lần 3**: "Làm mẫu cho em xem" (bàn tay chạy từng bước), rồi em tự làm lại.

Quy tắc phản hồi: thao tác trong widget phản hồi ngay (đèn sáng, số đổi); nhiệm vụ chỉ được chấm khi bấm Kiểm tra. Bước dạng khám phá (chỉ xem, chạm thử) thì nút chính là "Tiếp tục", sáng lên khi đã đủ.

### Khám phá tự do
Học xong bài thì mở "Phòng thí nghiệm": giữ kiểu tab hiện tại, chơi tuỳ thích, không nhiệm vụ. Không mất nội dung nào.

## 3. Bộ thao tác thống nhất (học một lần, dùng mọi bài)
| Thao tác | Dùng cho | Thay thế |
|---|---|---|
| Chạm chọn | câu hỏi, đúng/sai, catch (bỏ băng chuyền chạy, không giới hạn giờ) | quiz-pick, catch |
| Chạm thẻ → bay vào chỗ | xếp nhóm: hiện TỪNG thẻ một, 2–4 nhóm là nút lớn ở đáy; chạm thẻ đã xếp để lấy lại | sortmatch |
| Chạm hai bên để ghép | nối cặp, có làm lại | wire |
| Chạm khối vào ô trống | flow, assemble, varroom | giữ, thêm chạm để gỡ |
| Bật/tắt, − / +, thanh kéo lớn | bits, truth, color, units, calc | giữ, vùng chạm ≥48 px |
| Bấm "Bước" | trace, divide2, binadd: một nút lớn, tô dòng đang chạy, chỉ hiện biến vừa đổi | trace |
| Ghép dòng code | xem §4 | pyrun |

Kéo thả luôn là phụ; mọi việc phải làm được chỉ bằng chạm.

## 4. Code trên điện thoại (nặng nhất: pyrun 19 + trace 14)
Ba nấc, tăng dần:
1. **Điền chỗ trống**: code có sẵn, chạm mảnh (`<`, `range`, `:`) vào ô.
2. **Ghép dòng**: chạm các dòng xáo trộn theo thứ tự; thụt lề bằng nút ⇥.
3. **Tự gõ**: chỉ ở bước cuối; bàn phím phụ dính trên bàn phím hệ thống, có gợi ý từ khoá, lỗi nói bằng tiếng Việt và chỉ đúng dòng. Máy tính bàn thì mở sẵn nấc 3.

## 5. Kỹ thuật: tận dụng dữ liệu cũ
Mỗi nhiệm vụ đã có `tab, text, hint, when, say, card, ask`, nên chuyển được tự động, KHÔNG viết lại 34 bài:
- `th-steps.js` (mới): nhiệm vụ → bước. Mỗi bước dựng widget mới, trạng thái sạch → **hết lỗi làm trước không tính**.
- Nhiệm vụ liền nhau cùng một widget và nối tiếp (vd "Xếp 3 thẻ" rồi "Xếp nốt") → gộp một bước, hoặc giữ nguyên widget.
- `when` tiếp tục dùng làm điều kiện đạt. Thêm `api.check()` để widget trả về chỗ sai; widget chưa có thì dùng `hint`.
- `def.steps` (tuỳ chọn) cho bài cần chỉnh tay.
- `th-play.js` giữ cho Phòng thí nghiệm. Cờ `?kieu=moi` để so hai kiểu khi thử.
- Lưu tới từng bước: thoát giữa bài, vào lại học tiếp. Sao đã có phải giữ nguyên.
- Bài lý thuyết "Học" chen vào trước bước cần nó, 1–2 thẻ một lần, thay vì đọc hết từ đầu.

Giao diện: giữ màu, icon, linh vật; bớt viền phát sáng và nền hoạ tiết khi đang làm bài, để widget là thứ nổi nhất. Linh vật chỉ nói trong tấm phản hồi, không còn bong bóng nổi nên không che gì. Đủ sáng/tối, cỡ chữ 1–4, giảm chuyển động.

## 6. Thứ tự + checklist
- [x] (xong 24/12, commit trên máy, chưa deploy) T0. **Vá ngay lỗi chặn, không chờ kiểu mới** (cần user bảo làm): `sel.el` bài 5; nhớ việc đã làm ở tab trước; lời linh vật che; màu nút đang chọn; gợi ý không trừ sao
- [ ] T1. Khung `th-steps` + tấm phản hồi + 3 bài mẫu: **b03** (xếp/nối), **b05** (công tắc, mạch), **b20** (vòng lặp, code). **User thử trên điện thoại, gật mới làm tiếp.**
- [ ] T2. Thao tác chung: xếp nhóm từng thẻ, nối, chọn, lắp khối
- [ ] T3. Code 3 nấc
- [ ] T4. Chuyển hết 34 bài, chỉnh tay bài lệch
- [ ] T5. Làm mẫu bằng bàn tay, lưu từng bước, Phòng thí nghiệm
- [ ] T6. Kiểm + deploy khi user bảo

## 7. Cổng kiểm (bộ quét cũ báo 0 lỗi trong khi có lỗi thật, nên phải thêm)
- **Robot học hết bài**: chỉ bằng chạm, đi từ bước 1 tới hoàn thành cả 34 bài; kẹt là trượt.
- Robot làm sai cố ý: mỗi bước phải có phản hồi chỉ chỗ sai, và làm lại được.
- Không có `[object`, `undefined`, `NaN` trên màn; không lớp nào đè chữ/nút (tính cả lớp không bắt chạm); tương phản nút đang chọn.
- 375×553 và 440×956 không cuộn trang; vùng chạm ≥48 px; fs1 + fs4; sáng + tối.
- Tiêu chí người thật: nhờ 3–5 học sinh làm b05 không hướng dẫn; xem chỗ dừng quá 10 giây. Ghi tỉ lệ bỏ dở theo bước nếu có thống kê ẩn danh.

Liên quan: TINHOC-FORMAT.md, TINHOC-WIDGETS.md (phải cập nhật khi T1 được duyệt), MOBILE-AGENT-GATE.md.
