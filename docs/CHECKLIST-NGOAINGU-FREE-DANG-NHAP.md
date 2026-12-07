# Ngoại Ngữ: gói free tính theo TÀI KHOẢN (đăng nhập email/OTP)

Cập nhật: 2026-12-07 · Trạng thái: **đã duyệt 2026-12-07; server + trình duyệt đã làm, đã thử bằng Chrome với API giả. CHƯA bật (NG_FREE=off), chưa deploy, chưa gửi email thật.**

## 1. Vì sao
Chủ site muốn phút miễn phí mỗi ngày **không lấy lại được bằng cách xoá dữ liệu trình duyệt**, và **không dùng IP** (mạng chung wifi/4G bị chặn oan) và **không dùng mã thiết bị/UUID** (định danh lâu dài, nhạy cảm với trẻ em). Cách duy nhất còn lại chắc chắn là gắn quota vào **tài khoản**.
Hiện tại: trình duyệt tự đếm phút (`rp-limit.js`); server chỉ có trần ngày theo tài khoản **gói trả phí** (`userOf`) và theo mã phiên 45 phút cho người miễn phí (không giữ được cả ngày).

## 2. Thiết kế (mặc định mình đề xuất — chủ site sửa nếu khác)
| Quyết định | Mặc định |
|---|---|
| Khi nào hỏi đăng nhập | Cho nói thử **3 lượt** không cần tài khoản (bị trần bởi phiên + ngân sách chung); sang lượt 4 thì hiện tờ đăng nhập. Server tự chặn bằng `body.history`, không tin trình duyệt. |
| Cách đăng nhập | Email + mã 6 số (OTP 10 phút, tối đa 5 lần thử), dùng lại `otps` + `sendMail` + `identities`/`users` có sẵn trong `server/app.js`. Không mật khẩu. |
| Token | Token riêng cho Ngoại Ngữ free (`a:"ngfree"`), 90 ngày, **không** khoá thiết bị (khác gói trả phí) để khỏi cản trở; lưu `localStorage`. Xoá dữ liệu thì chỉ cần đăng nhập lại bằng email. |
| Phút free | 10 phút/ngày/tài khoản, đếm **ở server** (`rp:d:u<id>`), trình duyệt chỉ hiển thị. Người có gói trả phí giữ nguyên số phút của gói. |
| Trẻ dưới 13 | Ô email ghi rõ "email của ba mẹ"; câu nói rõ vì sao cần email. **Cần chủ site/luật sư duyệt** trước khi mở cho trẻ em; cập nhật trang Quyền riêng tư. |
| Chống lạm dụng | Giới hạn gửi OTP: 3 mã/10 phút/email, 20 mã/giờ toàn hệ thống theo email-domain là đủ; email dùng một lần (mailinator…) chặn theo danh sách ngắn; ngân sách chung `ROLEPLAY_DAILY_CAP` vẫn là chốt cuối. |

## 3. Việc cần làm
### A. Server
- [x] Không cần migration: dùng `users`/`identities`/`otps` có sẵn; phút đếm bằng `rate_limits` (`limited`).
- [x] `POST /api/ngai/free/start {email, adult?}` → gửi OTP (dùng `otps`, `limited`, `validEmail`); luôn trả `{ok:true}` để không lộ email nào đã đăng ký.
- [x] `POST /api/ngai/free/verify {email, otp}` → tạo/tìm user, trả token `ngfree`.
- [x] `accountOf` = gói trả phí hoặc token `ngfree` (`userOf` giữ nguyên chỉ gói trả phí vì STT đa ngôn ngữ chỉ cho người có gói); phút free = `ROLEPLAY_FREE_MINUTES` (10).
- [x] `roleplay.js`: lượt thứ 4+ (đếm theo `history` đã lọc) mà không có tài khoản → `401 {error:"login"}`; trần ngày dùng `rp:d:u<id>` cho mọi tài khoản.
- [x] Test (scripts/ngoaingu/test-ng-free.js, 15 ca): OTP sai/quá 5 lần/hết hạn; không lộ email tồn tại; lượt 4 không tài khoản bị `login`; hai máy cùng tài khoản chung trần ngày; có/không `NGAI=on`.

### B. Trình duyệt
- [x] `rp-login.js`: tờ đăng nhập (email → mã 6 số → xong), dùng kính mờ giống `rp-plan.js`; mã lỗi nói rõ (sai mã, hết hạn, gửi quá nhanh).
- [x] `rp-api.js`: gửi token tài khoản cùng `x-rp-session`; nhận `login` → mở tờ đăng nhập rồi **gửi lại lượt vừa nói** (không mất câu).
- [ ] (để sau) Dòng "Còn N phút": chưa đăng nhập hiện "Đăng nhập để dùng 10 phút hôm nay" — cần cờ `login` ở GET /api/roleplay/status.
- [ ] (để sau) `rp-limit.js`: lấy số giây đã dùng từ server; hiện trình duyệt vẫn tự đếm, server chặn cứng theo tài khoản.
- [x] i18n VI/EN đã có; [ ] ảnh chụp 390/1280 × sáng/tối × VI/EN.

### C. Pháp lý + tài liệu
- [ ] Trang Quyền riêng tư: lưu email để đếm phút, không bán, xoá khi yêu cầu.
- [ ] Cách xoá tài khoản free (nút hoặc email yêu cầu).
- [ ] Cập nhật PLAN-NGOAINGU-AI-GOI-THOI-GIAN.md.

## 4. Rủi ro
| Rủi ro | Giảm |
|---|---|
| Thêm bước đăng nhập làm rớt người thử | Cho 3 lượt thử trước; đăng nhập 1 lần dùng 90 ngày |
| Email rác để tạo nhiều tài khoản lấy phút | Chặn domain dùng một lần, giới hạn OTP, ngân sách chung |
| Gửi email lỗi (Brevo/Resend chưa cấu hình) | `sendMail` đã có; test trên bản dev; chưa cấu hình thì tờ đăng nhập báo rõ, không treo |
| Trẻ em và dữ liệu cá nhân | Duyệt pháp lý trước khi bật; chỉ lưu email, không tên/tuổi |
