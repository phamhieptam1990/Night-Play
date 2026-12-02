# Duyệt ngân hàng Tiếng Anh (bank-tanh-g12/g3/g45) và màn nói

## A. Ngân hàng câu hỏi
Rà toàn bộ 3 tệp: ngữ pháp, từ vựng, cấp lớp, đáp án sai. Không có bản dịch tiếng Việt trong các câu (stem tiếng Anh thuần), không cần sửa dịch.
Đã sửa (đáp án sai cũng đúng, hoặc từ chưa dạy):
- g12: "This is __ apple" bỏ đáp án sai "the" (cũng đúng); "This is __ dog" bỏ "some" -> "many".
- g12: "A bird can __" bỏ "swim" (chim cũng bơi được); "long neck" bỏ "duck" -> "cow"; bỏ từ lạ goose, swan, fox, cub, calf (thay bằng từ đã dạy).
- g3: sắp từ "is / my / This / bag": đáp án sai "Is this my bag." là câu hợp lệ -> đổi thành "Bag my is this."
- g45: "He is __ honest boy" bỏ "the" (cũng đúng); "I have __ apple" bỏ "some"; "starts __ 7 o'clock" bỏ "by"; "good __ swimming" bỏ "in"; sắp từ "I go to school daily" có đáp án sai cũng đúng và từ "daily" khó -> đổi sang "I go to school by bike."
- Tách 4 dòng > 200 ký tự ở g45.
Còn nên cân nhắc (không sửa): "Is it a cat? ... Yes, ___" và các câu hội thoại dùng "rubber", "football" theo Anh-Anh (nhất quán, chấp nhận); "What does 'but' show? A contrast" (lớp 5, hơi thuật ngữ); giá "dollars" thay cho đồng.

## B. Màn nói (EN-G2-02, speak-check.js, bai-speak.css)
Nguồn màn nằm ở scripts/learn/lesson-teach-tanh.js (EN-G2-02.js là tệp sinh).
- Chấm điểm: sửa lỗi nhỏ (bảng số chỉ 0–10 -> thêm 11, 12; bỏ nhánh "to" thừa); phạt nói thừa từ chặt hơn (0.35 -> 0.15) để nói thêm nhiều từ không còn 3 sao.
- Lỗi/từ chối mic: bị từ chối hoặc không có mic -> khoá nút mic, hiện "Em đã nói rồi"; "no-speech" trước đây không bao giờ hiện nút tự đánh giá (tries chưa tăng) -> nay đếm và hiện sau 2 lần; lỗi start() không còn chạy tiếp.
- Rời màn khi đang nghe: thêm kiểm 400 ms, thẻ bị gỡ thì abort micro.
- Riêng tư: thêm dòng 🔒 dưới nút mic (bé + chú thích phụ huynh nói thật về dịch vụ nhận giọng của Chrome); thêm câu vào learn/content/parent-copy.js (mục privacy trang phụ huynh, vi/en); thêm đoạn vào privacy.html mục 5 (vi và en).
- Chưa làm: dựng lại PDF pháp lý (scripts/build-legal-pdf.js cần Chrome) và cập nhật ngày hiệu lực; cần chạy trước khi deploy.
- Kiểm: check-bank đạt, build-lessons đạt, check-parent đạt.
