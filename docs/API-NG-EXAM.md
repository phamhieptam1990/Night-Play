# API thi cuối cấp + tiến độ + chứng chỉ (server/ng-course.js)

Mọi đường (trừ GET cert) cần `Authorization: Bearer <token>` của tài khoản miễn phí (`ngfree`, NG_FREE=on) hoặc gói AI (`ngai`). Chưa đăng nhập: 401 `{error:"login"}`. Chưa chạy migration 018: 503 `{error:"migration_required"}`.
Lõi thuần: server/ng-exam-core.js; đề: server/ng-exam/en-a1.js (công khai trong repo nhưng không phục vụ tĩnh; có env NG_EXAM_BANK_JSON thì dùng nó thay tệp; sau này ngân hàng lớn qua NG_EXAM_BANK_URL). Test: `node scripts/ngoaingu/test-ng-exam.js`.

## POST /api/ng/course/progress
Body `{progress}` = đúng nội dung localStorage `ng-course-v1`: `{"en-a1-u1-l1":{done:1,score,at}, "en-a1-u1":{test:score,at}}` (điểm 0..100, at = ms).
Máy chủ gộp theo điểm cao nhất (bài là `lesson` 1..9, test chương là lesson 0) rồi trả `{progress}` ĐÃ GỘP của cả tài khoản: client gộp lại vào localStorage. Id lạ / bài `done` falsy bị bỏ. Body ≤ 60 KB, ≤ 600 mục. Gửi `{progress:{}}` để chỉ tải xuống.

## POST /api/ng/exam/start
Body `{lang:"en", level:"A1"}`. Hiện chỉ có en/A1 (khác: 404 `no_exam`). A2+ cần gói AI: 402 `plan_required`.
Chưa có ANTHROPIC_API_KEY (AI chưa chấm được viết/nói): 503 `{error:"grader_unavailable"}`, không tốn lượt.
200: `{attemptId, lang, level, minutes:45, expiresAt (ms), attemptsLeft, sections}`
- `sections.listening[]`: `{id, q:{vi,en}, choices[], audio, hide:true}` — `audio` là câu tiếng Anh để client tự phát bằng giọng EN (TTS). `hide:true` nghĩa là client KHÔNG ĐƯỢC hiển thị chữ `audio` trên màn hình (kể cả sau khi nghe, tới khi nộp bài), nếu không bài nghe thành bài đọc.
- `sections.reading[]`: `{id, q, choices[], text}`; câu đúng/sai có `choices:["True","False"]`.
- `sections.writing[]`, `sections.speaking[]`: `{id, prompt:{vi,en}}`.
Mỗi lượt lấy mẫu 10 nghe + 10 đọc + 2 viết + 2 nói. Đang có lượt dở chưa quá 45 phút thì trả lại đúng lượt đó (không tốn thêm). Tối đa 3 lượt / 7 ngày / cấp: 429 `{error:"attempt_limit", retryAt}`.

## POST /api/ng/exam/submit
Body `{attemptId, answers, name?, showName?, kid?}`
- `answers.listening` / `answers.reading`: `{<id>: chỉ số lựa chọn (số nguyên)}`
- `answers.writing`: `{<id>: văn bản}` (≤ 700 ký tự/bài); `answers.speaking`: `{<id>: bản ghi lời nói từ STT của trình duyệt}`
- `kid:true` khi `ng-rp-age`="kid" (tuổi do client tự khai, máy chủ không kiểm được): KHÔNG lưu tên, không bao giờ hiện tên. Mặc định tên cũng KHÔNG hiện trừ khi `showName:true` và không kid. `name` ≤ 40 ký tự, chỉ hiện công khai khi `showName:true` và không kid.
200: `{scores:{listening,reading,writing,speaking}, total, passed, rule:{total:70, skill:50}, wrong:{listening,reading}, graded:{writing,speaking}("llm"|"empty"), cert:{code, again}|null, attemptsLeft}`
Đạt = total ≥ 70 (trung bình 4 kỹ năng) và mỗi kỹ năng ≥ 50. Đạt thì cấp `cert.code` (NG-EN-A1-XXXXXX); đã có chứng chỉ cùng cấp thì trả lại mã cũ (`again:true`). Trang xem: `/ngoaingu/chung-chi/?m=<code>` (EN: `/en/ngoaingu/certificate/?m=<code>`).
Lỗi: 400 `bad_input`; 409 `not_open` (đã nộp / không phải lượt của bạn); 410 `expired` (quá 45 phút + 2 phút ân hạn).
Chấm viết/nói chỉ bằng LLM (chung trần ngân sách ROLEPLAY_DAILY_CAP), KHÔNG có chấm tạm. Nếu LLM lỗi / hết ngân sách lúc nộp: trả `{pending:true, attemptId}` (HTTP 200), không có điểm, không cấp chứng chỉ; lượt được lưu `pending_grade` cùng bài làm và KHÔNG tính vào giới hạn 3 lượt. Client hiện "đang chấm, thử lại sau" và gọi regrade.

## POST /api/ng/exam/regrade
Body `{attemptId}`. Chấm lại lượt `pending_grade` của chính người dùng, trả cùng dạng như submit (hoặc lại `{pending:true}` nếu AI vẫn lỗi). Lựa chọn tên/showName/kid gửi lúc nộp được giữ. Lỗi: 400 `bad_input`; 409 `not_pending`; 503 `grader_unavailable`.

## GET /api/ng/cert/:code (công khai, 120 lượt/phút/IP)
200 `{valid:true, code, name|null, lang, level, scores, issued_at}`; mã sai/không có/bị thu hồi: 404 `{valid:false}`. Không lộ user_id.
