# KẾ HOẠCH: Trung tâm Học Vui Ngoại Ngữ (khoá học theo cấp + giáo viên AI + chứng chỉ)
Chốt với chủ site 2026-12-08. Checklist: docs/CHECKLIST-NGOAINGU-TRUNG-TAM.md

## 1. Quyết định đã chốt
| Câu hỏi | Chốt |
|---|---|
| Chứng chỉ | **Cả hai**: chứng chỉ NỘI BỘ theo cấp (có mã xác minh) + nhánh LUYỆN THI quốc tế (IELTS/TOEIC, JLPT, TOPIK) |
| Khung khoá | **CEFR A1 → B2** cho cả 3 tiếng (Anh, Nhật, Hàn) |
| Thu phí | **Bài học + kiểm tra + chứng chỉ A1 miễn phí**; phút học với giáo viên AI và chứng chỉ A2 trở lên nằm trong **gói AI đang có** (goi-ai) |
| Đối tượng | **Một khoá, hai giao diện**: trẻ em (<13) có linh vật, trò chơi, bài ngắn; người lớn gọn hơn + luyện thi. Chọn tuổi như trang Học thử |

## 2. Trung tâm gồm gì (người học thấy)
- `/ngoaingu/hoc/` — **Trang Trung tâm**: chọn tiếng → bản đồ khoá A1·A2·B1·B2, tiến độ từng cấp, "Học tiếp" một chạm, lịch học hôm nay, chứng chỉ đã có.
- **Chương** (8–12 chương mỗi cấp). Mỗi chương 5 bài + kiểm tra chương:
  1. Từ vựng (thẻ, nghe, nói — dùng lại js/vocab)
  2. Ngữ pháp (dùng lại bộ ngữ pháp/thì đã có)
  3. Nghe – đọc (đoạn hội thoại ngắn + câu hỏi)
  4. **Lớp với giáo viên AI**: màn gọi Học thử (rp-*) chạy ở chế độ "bài học": AI có mục tiêu chương (từ + mẫu câu phải dùng), gợi ý, sửa lỗi, cuối buổi chấm theo tiêu chí
  5. Nhiệm vụ nói/viết (AI chấm theo rubric, có nhận xét)
  - Kiểm tra chương (≥ 70% để mở chương sau; không đạt thì có bài ôn)
- **Kiểm tra cuối cấp** (4 kỹ năng: nghe, đọc, viết, nói). Đề và đáp án CHỈ ở máy chủ (mẫu server/learn-exam.js), chấm ở máy chủ; phần nói/viết do AI chấm theo rubric CEFR tự viết.
- **Chứng chỉ nội bộ**: đạt cuối cấp → chứng chỉ "Học Vui Ngoại Ngữ — Tiếng Anh A2" có tên, ngày, điểm 4 kỹ năng, **mã xác minh** + trang công khai `/ngoaingu/chung-chi/?m=<mã>`, tải PDF/ảnh, chia sẻ.
  Ghi rõ trên chứng chỉ và trang xác minh: *chứng chỉ hoàn thành khoá của Học Vui Ngoại Ngữ, cấp độ theo mô tả CEFR; không phải chứng chỉ quốc tế*.
- **Luyện thi** (người lớn, từ B1): IELTS Speaking/Writing (AI ước lượng band theo mô tả công khai), TOEIC nghe-đọc, JLPT N5→N3, TOPIK I→II. Đề thi thử **TỰ SOẠN** theo cấu trúc kỳ thi — không chép đề thật. Ghi "không liên kết với các tổ chức khảo thí".
- **Trẻ em**: cùng chương trình, mỗi bài ≤ 5 phút, linh vật dẫn, trò chơi ghép từ; giáo viên AI dùng bộ lọc trẻ em đã có; chứng chỉ có hình linh vật. Không luyện thi.

## 3. Dùng lại cái đã có
| Có sẵn | Dùng cho |
|---|---|
| hoc-thu (màn gọi AI, STT Groq/Web Speech, TTS Kokoro/VieNeu/Melo, phụ đề Việt, đồng hồ phút) | Lớp với giáo viên AI (thêm chế độ "bài học") |
| ng-free (đăng nhập email OTP), ng-sync, ng-memory | Tài khoản, lưu tiến độ nhiều máy, AI nhớ người học |
| goi-ai, ng-codes | Thu phí phút AI + chứng chỉ A2+ |
| tu-vung (từ điển + chủ đề + SRS), ngữ pháp/thì, 50 tình huống, lộ trình 7/30 ngày | Nội dung bài từ vựng/ngữ pháp/nói; lộ trình 7/30 ngày thành "khoá nhập môn" A1 |
| server/learn-exam.js (đề ở máy chủ, chấm máy chủ) | Mẫu cho kiểm tra cuối cấp |
| Postgres (server/db.js) | Bảng tiến độ khoá, lượt thi, chứng chỉ |

## 4. Nội dung (phần nặng nhất)
- Khung chương trình mỗi cấp: `landing/ngoaingu/data/course/<lang>/<level>.json` (chương → mục tiêu "can-do" CEFR, từ, mẫu câu, ngữ pháp, tình huống). SINH bằng `scripts/ngoaingu/course/gen-*.js` từ nguồn soạn tay (không sửa tay tệp sinh).
- Soạn: AI soạn nháp theo khung "can-do" CEFR tự viết → **người duyệt** (JA/KO cần người bản ngữ). Đánh dấu `review: "draft" | "ok"` từng chương; giao diện hiện nhãn "bản thử" cho chương chưa duyệt.
- Thứ tự: **Tiếng Anh A1** làm trọn trước (mẫu chuẩn) → EN A2 → JA/KO A1 → các cấp còn lại.
- Đề thi ở máy chủ: `server/ng-exam*.js` + kho câu `server/data/ng-exam/` (không công khai).

## 5. Máy chủ (mới)
- Bảng: `ng_course_progress(user, lang, level, unit, lesson, score, at)`, `ng_exam_attempt(id, user, lang, level, kind, started, finished, scores jsonb)`, `ng_cert(code, user, name, lang, level, scores jsonb, issued, revoked)`.
- API: `GET /api/ng/course/progress`, `POST /api/ng/course/done`, `POST /api/ng/exam/start` (trả đề không kèm đáp án), `POST /api/ng/exam/submit` (chấm; phần nói/viết qua LLM với rubric), `GET /api/ng/cert/:code` (công khai, chỉ tên + cấp + ngày + điểm).
- Chống gian lận cơ bản: phải đăng nhập; thi giới hạn thời gian; mỗi cấp tối đa 3 lượt/tuần; đề trộn từ kho; phần nói ghi âm qua mic trong phiên (không dán chữ).

## 6. Giai đoạn
- **GĐ0** Khung: schema khoá, trang Trung tâm `/ngoaingu/hoc/` (VI/EN, sáng/tối, trẻ em/người lớn), bản đồ cấp + chương, tiến độ localStorage → đồng bộ khi đăng nhập. Linh vật dẫn. Nút "Học thử ngay" giữ vào hoc-thu; thêm "Vào Trung tâm".
- **GĐ1** Tiếng Anh A1 chương 1–2 đủ 5 loại bài + kiểm tra chương (mẫu chuẩn để duyệt cách làm) → rồi đủ 10 chương A1.
- **GĐ2** Giáo viên AI chế độ bài học (prompt theo mục tiêu chương, chấm rubric, lưu kết quả vào tiến độ).
- **GĐ3** Kiểm tra cuối cấp A1 ở máy chủ + chứng chỉ nội bộ + trang xác minh + PDF.
- **GĐ4** EN A2 → B2; tích hợp gói AI (A2+).
- **GĐ5** JA, KO A1 → B2 (người bản ngữ duyệt).
- **GĐ6** Luyện thi: IELTS Speaking/Writing, TOEIC, JLPT N5→N3, TOPIK I→II.
- **GĐ7** Trang Mới (launches.json + ảnh), sitemap, Lighthouse, kiểm pháp lý chữ trên chứng chỉ.

## 7. Rủi ro / cần người
- Khối lượng nội dung rất lớn (3 tiếng × 4 cấp × ~10 chương): cần người duyệt; JA/KO cần người bản ngữ.
- Tên kỳ thi (IELTS, TOEIC, JLPT, TOPIK) chỉ dùng để mô tả "luyện thi"; không dùng logo, không tuyên bố tương đương/được công nhận.
- Chứng chỉ có tên thật người học: cần đồng ý hiển thị công khai trên trang xác minh (bật/tắt được); trẻ em <13 thì chứng chỉ không công khai tên.
- Chi phí LLM chấm nói/viết: tính vào phút gói AI; cấp A1 miễn phí có trần lượt.
