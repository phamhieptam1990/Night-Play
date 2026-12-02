# Duyệt ngân hàng câu hỏi Tiếng Việt (bank-tviet-g12 / g3 / g45)

Phạm vi: toàn bộ câu chính tả (ch/tr, r/d/gi, s/x, l/n, hỏi/ngã, từ láy dấu thanh), từ loại, đồng/trái nghĩa, dấu câu, kiểu câu, so sánh/nhân hoá, đọc hiểu. Kết quả: không thấy lỗi chính tả đáp án; đáp án sai đều không đúng trong ngữ cảnh câu.

| Câu (theo thứ tự trong tệp) | Vấn đề | Xử lý |
|---|---|---|
| g12 word_class "Con voi uống nước…chỉ sự vật" | Đáp án sai "nước uống" cũng là danh từ chỉ sự vật, nhập nhằng | Đổi thành "đang uống" |
| g3 tone "Em __ làm thử bài toán khó." (đáp án "thử") | "thử… thử" lặp từ, câu gượng | Sửa đề: "Em __ làm bài toán khó này xem sao." (id giữ nguyên) |
| g3 spell_init "Nước trong __ rất mát và trong." | Lặp "trong", câu gượng | Sửa đề: "Nước ở cái __ làng em rất mát và trong." |
| 11 dòng reading_short/story_lit > 200 ký tự (g12, g3, g45) | Vượt giới hạn dòng | Tách dòng, không đổi nội dung |

Ghi chú không sửa: "kĩ" (đáp án) chấp nhận cả "kỹ" theo quy định hiện hành; cặp từ láy hỏi/ngã đã kiểm theo quy tắc nhóm thanh (cao/thấp). Không xoá câu nào nên id không đổi. check-bank.js đạt.
