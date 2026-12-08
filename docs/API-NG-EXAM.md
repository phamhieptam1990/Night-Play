# API thi cuối cấp + tiến độ + chứng chỉ (server/ng-course.js)

Mọi đường (trừ GET cert) cần `Authorization: Bearer <token>` của tài khoản miễn phí (`ngfree`, NG_FREE=on) hoặc gói AI (`ngai`). Chưa đăng nhập: 401 `{error:"login"}`. Chưa chạy migration 018: 503 `{error:"migration_required"}`.
Lõi thuần: server/ng-exam-core.js; đề: server/data/ng-exam/en-a1.js (chỉ ở máy chủ). Test: `node scripts/ngoaingu/test-ng-exam.js`.

## POST /api/ng/course/progress
Body `{progress}` = đúng nội dung localStorage `ng-course-v1`: `{"en-a1-u1-l1":{done:1,score,at}, "en-a1-u1":{test:score,at}}` (điểm 0..100, at = ms).
Máy chủ gộp theo điểm cao nhất (bài là `lesson` 1..9, test chương là lesson 0) rồi trả `{progress}` ĐÃ GỘP của cả tài khoản: client gộp lại vào localStorage. Id lạ / bài `done` falsy bị bỏ. Body ≤ 60 KB, ≤ 600 mục. Gửi `{progress:{}}` để chỉ tải xuống.

## POST /api/ng/exam/start
Body `{lang:"en", level:"A1"}`. Hiện chỉ có en/A1 (khác: 404 `no_exam`). A2+ cần gói AI: 402 `plan_required`.
200: `{attemptId, lang, level, minutes:45, expiresAt (ms), attemptsLeft, sections}`
- `sections.listening[]`: `{id, q:{vi,en}, choices[], tts}` — phát `tts` bằng giọng EN (client tự đọc, KHÔNG hiện chữ `tts` cho tới sau khi nghe/hết giờ nếu muốn bài nghe thật).
- `sections.reading[]`: `{id, q, choices[], text}`; câu đúng/sai có `choices:["True","False"]`.
- `sections.writing[]`, `sections.speaking[]`: `{id, prompt:{vi,en}}`.
Mỗi lượt lấy mẫu 10 nghe + 10 đọc + 2 viết + 2 nói. Đang có lượt dở chưa quá 45 phút thì trả lại đúng lượt đó (không tốn thêm). Tối đa 3 lượt / 7 ngày / cấp: 429 `{error:"attempt_limit", retryAt}`.

## POST /api/ng/exam/submit
Body `{attemptId, answers, name?, showName?, kid?}`
- `answers.listening` / `answers.reading`: `{<id>: chỉ số lựa chọn (số nguyên)}`
- `answers.writing`: `{<id>: văn bản}` (≤ 700 ký tự/bài); `answers.speaking`: `{<id>: bản ghi lời nói từ STT của trình duyệt}`
- `kid:true` khi `ng-rp-age`="kid": KHÔNG lưu tên, không bao giờ hiện tên. `name` ≤ 40 ký tự, chỉ hiện công khai khi `showName:true` và không kid.
200: `{scores:{listening,reading,writing,speaking}, total, passed, rule:{total:70, skill:50}, wrong:{listening,reading}, graded:{writing,speaking}("llm"|"heuristic"|"empty"), cert:{code, again}|null, attemptsLeft}`
Đạt = total ≥ 70 (trung bình 4 kỹ năng) và mỗi kỹ năng ≥ 50. Đạt thì cấp `cert.code` (NG-EN-A1-XXXXXX); đã có chứng chỉ cùng cấp thì trả lại mã cũ (`again:true`). Trang xem: `/ngoaingu/chung-chi/?m=<code>` (EN: `/en/ngoaingu/certificate/?m=<code>`).
Lỗi: 400 `bad_input`; 409 `not_open` (đã nộp / không phải lượt của bạn); 410 `expired` (quá 45 phút + 2 phút ân hạn).
Chấm viết/nói: LLM theo thang A1 (dùng chung trần ngân sách ROLEPLAY_DAILY_CAP); lỗi/hết ngân sách/thiếu khoá ANTHROPIC_API_KEY → heuristic (tối đa 75/100), `graded` báo rõ.

## GET /api/ng/cert/:code (công khai, 120 lượt/phút/IP)
200 `{valid:true, code, name|null, lang, level, scores, issued_at}`; mã sai/không có/bị thu hồi: 404 `{valid:false}`. Không lộ user_id.
