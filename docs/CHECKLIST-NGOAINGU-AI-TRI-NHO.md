# Checklist: AI nhớ người học + chủ động + cảm xúc — kế hoạch: docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md
Ký hiệu: `[x]` xong · `[ ]` chưa · `[~]` đang làm · Cập nhật 2026-12-05

## Đã chốt với chủ site
- [x] Bộ nhớ lưu trên server theo tài khoản (xuyên thiết bị)
- [x] Vẽ thêm biểu cảm khuôn mặt (cần duyệt hình)

## A. Nền
- [x] Migration 013 `ng_memory` + server/ng-memory.js + route GET/DELETE /api/ngai/memory — đã thử logic + route bằng DB giả (40 kiểm: nhận bản máy khi DB trống, không tin client khi đã có, xoá thật, hết gói → 401). Còn: chạy migration trên DB THẬT (xem mục cuối)
- [x] Gộp bộ nhớ khi /report thành công (chỉ 13+ có gói); khối <learner_memory> (không cache) trong prompt; khách/dưới 13 dùng bản trên máy do client gửi (server lọc lại). Thử thật: AI nhắc "last time you did day off" tự nhiên
- [x] Trường `mood` ở lượt (schema enum + prompt + validator ép về danh sách; stream mang qua `done`) + bộ thử `scripts/ngoaingu/test-ng-memory.js`. Thử thật: happy / proud / sympathetic đúng ngữ cảnh
- [x] Mở đầu chủ động từ bộ nhớ (2026-12-05): chỉ khi có bộ nhớ + trò chuyện tự do → 1 lượt LLM (đi qua hạn mức/ngân sách như lượt thường, không tip/switch); chưa có bộ nhớ hoặc vào tình huống cụ thể → câu chào có sẵn (0 đồng); AI lỗi → lui về câu có sẵn. Bộ thử 32 kiểm. Thử thật: "Hi again! … Last time we practised asking for a day off, and you learned "deadline"…"

- [x] Đồng bộ lai (2026-12-05): `rp-memory.js` lưu `ng-rp-mem`; đầu phiên người 13+ có gói kéo server MỘT lần (thanh tiến độ màn chào); mỗi lượt gửi bản gọn (~660 B); server ưu tiên bản client, không đọc DB mỗi lượt; /report trả hồ sơ mới (13+ có gói: gộp vào DB gốc; khách/dưới 13: gộp không lưu) → trình duyệt lưu. Thử đầu-cuối: phiên 1 → ng-rp-mem 690 B → phiên 2 gửi memory 659 B. Bộ thử 27 kiểm.
- [x] Migration 012 + 013 đã chạy trên DB DEV (2026-12-05, chủ site cho phép): `node server/db/migrate.js dev`. Thử lớp lưu trữ trên DB dev thật bằng người dùng tạm (đã dọn): learn/of/GET/DELETE đều đúng, 7 kiểm. CÒN: production chưa chạy migration (cần trước khi bật NGAI=on)

## B. Cảm giác "liền"
- [x] Gật đầu tức thì + tiếng đệm ngắn có sẵn theo cảm xúc nội dung (rp-react.js; cờ `reacted` → AI khỏi lặp). Thử thật: tiếng đệm phát 5 ms sau khi gửi
- [x] Cảm xúc → dáng/nét mặt/quầng bằng CSS trên các nhóm SVG có sẵn (rp-mood.css, window.RpMascot.setMood) + nhịp im lặng 9 s (rp-idle.js, tối đa 2 lần). Thử thật: proud/sympathetic áp dụng; im 11 s → "Take your time, I'm here." Lỗi bắt được lúc thử: clearTimeout "Illegal invocation" (đã sửa)

## C. Hình
- [~] 8 biểu cảm × 9 linh vật ĐÃ VẼ (lớp `.rpm-mx` trong gen-rp-mascot.js, bật bằng rp-mood.css theo data-mood; giữ chữ ký khuôn mặt, kính đen không vẽ mắt nhắm) + trang duyệt nội bộ `/ngoaingu/review/mood.html` — **CHỜ CHỦ SITE DUYỆT HÌNH** (xem ảnh lưới Đồng cảm/Tự hào/Tinh nghịch…); chưa kiểm ảnh 40px theo quy tắc nhận diện

## D. Hoàn thiện
- [x] "Quên tất cả" (2 bước) + tải bản sao + xem "AI nhớ gì" ở menu ⋯ (rp-memui.js); mục Quyền riêng tư VI/EN trong privacy.html + dựng lại legal/*.pdf; bản trên máy được nhận vào server lần đầu có gói
- [ ] Đo firstMs / quay lại phiên 2 / chi phí; kiểm Safari iOS

## Việc dở ngoài phạm vi này (từ phiên 2026-12-05, chưa commit)
- [x] Gói popup tuổi → màn chào … sw v857: đã commit + push (445284be). Các commit sau (369e5791, ba130077, bd62c99a, sw v861+) CHƯA push
- [x] Đo tương phản chữ chưa đọc trên 9 cảnh theo công thức CSS: trước 3,8 (< 4,5) → sau khi pha 32% trắng + kính 72%: ≈4,7 (đã đọc ≥ 6,3). Phép đo tính toán, chưa đo pixel thật. CÒN: kiểm giao diện tối (data-theme="dark") và bản EN bằng mắt
- [ ] Nối giọng thật (Kokoro/VieNeu) — chờ chủ site nghe mẫu (scratchpad/vieneu/*.wav) và chọn VPS

## Việc cần người làm (không tự làm được)
- [x] (đã xong) migration DB dev — xem trên
- [ ] CHỦ SITE: duyệt hình biểu cảm (mục C) và nghe mẫu giọng VieNeu/Kokoro
- [ ] PUSH: 8 commit local chưa push (từ 369e5791 đến 8ae64549, sw v870). Production đang ở sw v857

## Chống spam / gọi API trực tiếp (2026-12-05)
- [x] Token phiên có chữ ký + hết hạn 45 phút (server/roleplay-session.js, client rp-session.js): /turn và /report không token → 401. Xin token: đúng trang (Sec-Fetch-Site/Origin), thử thách 14 bit (~0,13–0,6 s, chạy trong màn chào), thử thách dùng một lần, 8 token/giờ/IP, mỗi token 30 lượt. Bộ thử 21 kiểm + thử thật (curl trần → 401/403).
- [ ] CÒN HỞ (cần chủ site): kẻ cố tình giả trình duyệt (script tự đặt header + giải thử thách) vẫn xin được token, chỉ bị giới hạn 8 token/giờ/IP × 30 lượt. Chặn thật cần Cloudflare Turnstile (khoá site). Bản thân hạn mức theo IP/ngày + `ROLEPLAY_DAILY_CAP` (khuyên 300) + số dư Anthropic vẫn là lớp cuối.
- [ ] Giới hạn theo thiết bị (không chỉ IP) và cảnh báo khi trần ngày đạt 80%

## Gói AI trong khung chat (2026-12-05)
- [x] Chip gói ở thanh đầu (đồng hồ + số phút còn; viền vàng khi có gói, đỏ khi hết) + tờ gói bật ngay trên chat (gói đang dùng, thanh phút, 3 bậc kèm giá từ /api/ngai/plans, chọn → trang mua `?plan=…`, mua xong có nút quay lại khung chat); hết giờ thì tờ gói tự mở; chế độ cơ bản cũng có chip. js/rp/rp-plan.js + css/rp-plan.css. Thử thật 3 trạng thái (miễn phí 7 phút / gói 60 / hết giờ 0).
- [x] Trang mua gói: bỏ 2 dòng "Nhận xét cuối phiên", "Kịch bản khi hết giờ" khỏi bảng so sánh (ai cũng có, không phân biệt) theo yêu cầu chủ site
- [x] Hướng NÂNG CẤP phút mỗi ngày trong tờ gói: có gói thì chỉ mời bậc cao hơn (kèm "+N phút mỗi ngày"), đang ở 120 thì nói rõ phút làm mới ngày mai; chưa có gói thì mời 3 bậc, gợi ý 60 "Phổ biến". Chưa làm GÓI NGÀY: cần chủ site chốt giá + thêm loại gói vào orders (migration) + logic cấp quyền một ngày.
- [x] Nút bắt đầu mới (css/rp-go.css): cùng kiểu nút micro (viền trắng dày, gradient theo tông cảnh, nhấn xuống), bỏ vòng focus cam, vòng sóng trắng mảnh
- [x] Sao lấp lánh rơi làm nền màn gọi (js/rp/rp-stars.js + css/rp-stars.css): 22 ngôi sao 4 cánh + chấm sáng, màu theo tông cảnh, chỉ transform/opacity, 60 fps, giảm chuyển động thì đứng yên nhấp nháy nhẹ, không đổi bố cục

## Chặn bot bằng Cloudflare Turnstile (2026-12-05)
- [x] Code xong: server/roleplay-session.js (bật khi có đủ TURNSTILE_SITEKEY + TURNSTILE_SECRET; thiếu mã/sai/Cloudflare lỗi → 403 bot) + rp-session.js (nạp widget, lấy mã, gửi kèm). Bộ thử 28 kiểm; thử thật với khoá thử nghiệm của Cloudflare (1x…AA): tải widget, xác minh, cấp token, lượt chat đầu 200.
- [ ] CHỦ SITE: tạo widget Turnstile (Cloudflare → Turnstile → Add widget, domain nightplay.vn, chế độ Managed), rồi đặt TURNSTILE_SITEKEY (Text) + TURNSTILE_SECRET (Secret) ở Worker và deploy. Chưa đặt = chỉ còn PoW + giới hạn.

## Trang nghe thử giọng (2026-12-05)
- [x] /ngoaingu/review/voice.html: ĐỦ 26 giọng VieNeu (nam/nữ, Bắc/Trung/Nam, 5 phong cách) × 1 câu Anh + 1 câu Việt, so với giọng máy hiện tại; lọc theo giới tính/vùng/phong cách/đã chọn; chọn Ổn/Tạm/Không; sao chép kết quả. Mẫu .wav (18 MB) sinh bằng scratchpad/vieneu/gen_all.py vào landing/ngoaingu/review/voices/ và KHÔNG commit (.gitignore) → chỉ nghe được trên server local của máy này.
- [ ] Giọng Kokoro (tiếng Anh) chưa có mẫu: cần cài kokoro-onnx + tải mô hình (~340 MB)
- [x] Micro bị từ chối/không hỗ trợ: chỉ dẫn từng bước cấp quyền (ổ khoá → Micro → Cho phép) + TỰ MỞ ô gõ chữ để vẫn luyện được (trước đó thông báo chỉ là một dòng thụ động, thẻ micro biến mất, không có lối đi tiếp). Thử ở trình duyệt chưa cấp quyền: ô gõ mở + focus.
- [x] Micro trong khung trò chuyện (ngăn Hội thoại): nút micro 40px cạnh nút gửi, cùng tông cảnh, icon trắng; bấm → đóng ngăn kéo và vào chế độ gọi (hands-free); sáng đỏ khi đang nghe. Thử thật: có nút, bấm → stage listen + micro lớn rec.

## AI song ngữ theo ngôn ngữ giao diện (2026-12-05, chủ site chọn "song ngữ theo trình độ")
- [x] Giao diện VI: người mới (A1-A2) AI nói chủ yếu tiếng Việt + MỘT câu Anh ngắn để bắt chước; B1-B2 tiếng Anh là chính, giải nghĩa Việt khi cần/khi được hỏi, người học viết tiếng Việt thì đáp ngắn bằng tiếng Việt. Giao diện EN giữ nguyên. Server: body `ui`, khối `<language_mode>` trong prompt (roleplay-prompts.js), lời mở đầu có sẵn song ngữ cho người mới (openerVi), lời AI tiếng Việt qua bộ lọc (checkOutput lang "vi"), lịch sử tiếng Việt không bị bỏ.
- [x] BỘ LỌC SỬA LỖI chặn nhầm tiếng Việt (có từ trước, nay lộ ra): "ngủ", "lớn", "lon nước", "từ từ" (còn bị coi là tự hại!) và cả `summary_vi` của báo cáo bị loại. Nay: văn bản có dấu → so trên bản giữ dấu; không dấu → hành vi cũ. Vẫn chặn lời chửi (đồ ngu, lồn, thằng chó, dm…), tự hại (tự tử, muốn chết), AI hỏi tuổi/trường/số điện thoại bằng tiếng Việt. "con chó" đứng riêng không còn bị chặn (tiệm thú cưng); chỉ chặn cách chửi.
- [x] Giọng đọc chọn theo TỪNG CÂU (có chữ có dấu → giọng vi-VN, còn lại en-US); tách "Bạn thử nói nhé:" khỏi câu Anh trong ngoặc kép để mỗi câu một giọng. Thử thật: mở đầu "Hi, I'm Buddy!" [en-US] rồi "Chào bạn!…" [vi-VN].
- [x] Nhận dạng giọng nói (STT) tự đổi ngôn ngữ theo ngữ cảnh (js/rp/rp-stt-lang.js): câu cuối của AI là câu Anh → en-US; người mới (A1-A2) + AI hỏi bằng tiếng Việt → vi-VN; B1-B2 luôn en-US; có nút EN/VI ở góc thẻ micro để người học tự ép (trong phiên). Thử thật: sau menu tiếng Việt mở micro → vi-VN; bấm nút → en-US. 10 ca test.
- [ ] CÒN: điểm phát âm (từ độ tin cậy STT) không có nghĩa với câu tiếng Việt; chất lượng nhận dạng tiếng Việt phụ thuộc dịch vụ của trình duyệt (Chrome tốt, Safari/iOS không có). Giọng đọc Việt thật tốt (VieNeu) chưa gắn vào trang.

## Lỗi micro + "không có AI" trên production (2026-12-05, chủ site báo)
- [x] Micro: bấm micro mở ngăn Hội thoại thay vì nói = (a) trình duyệt không có nhận dạng giọng nói (Safari/Firefox/iPhone/trình duyệt nhúng IDE) → thiết kế cũ mở ô gõ; hoặc (b) bản vá của mình tự mở ngăn khi lỗi micro. Nay: KHÔNG tự mở ngăn khi lỗi; lỗi tách mã (not-allowed → chưa cấp quyền; service-not-allowed → trình duyệt chặn dịch vụ nhận dạng; network → mất kết nối tới dịch vụ; audio-capture → không có micro) và thông báo hiện trên màn chính KÈM mã gốc để chẩn đoán. Thử mô phỏng 5 loại lỗi. Chưa rõ máy chủ site dùng trình duyệt/lỗi nào → chờ chủ site báo mã trong ngoặc.
- [x] "Chạy tình huống không có AI" trên nightplay.vn: trình duyệt mới thì AI chạy bình thường (status/session/turn đều 200). Nguyên nhân thường: hết 10 phút AI miễn phí hôm nay (đếm cả lúc để màn gọi mở) hoặc server báo hết lượt/ngày → trước đây âm thầm chuyển chế độ cơ bản. Nay: thông báo rõ lý do + tự mở tờ gói (hết phút / hết lượt), "quá tải" có câu riêng, giữa cuộc trò chuyện hết lượt cũng báo + mở tờ gói.
- [x] Token phiên giữ qua các lần tải lại trang (localStorage ng-rp-sid, trước đây mỗi lần tải xin token mới → chạm 8 token/giờ/IP → AI bị chặn); nâng mặc định 30 token/giờ/IP.

## Trang duyệt giọng Kokoro (2026-12-05)
- [x] /ngoaingu/review/voice.html?set=kokoro (tab "Kokoro (tiếng Anh)" cạnh tab VieNeu): giao diện + script `scripts/ngoaingu/gen-voice-kokoro.py` (tạo mẫu mọi giọng Anh-Mỹ/Anh, 2 câu mỗi giọng). Đã kiểm giao diện bằng manifest giả lập; VieNeu vẫn đủ 38 thẻ.
- [x] MẪU KOKORO ĐÃ CÓ (chủ site tải 2 tệp mô hình): 28 giọng Anh-Mỹ/Anh × 2 câu, 13 MB, trong landing/ngoaingu/review/voices-kokoro/ (không commit), đo cao độ (nữ gốc TB 184 Hz, thấp hơn VieNeu 230 Hz). Mình KHÔNG tự tải được vì sandbox chặn mạng ngoài.
- [!] espeak-ng của gói espeakng-loader (kokoro-onnx 0.4.7, Python 3.14, macOS) KHÔNG khởi động được ("Error processing file /Users/runner/…/phontab") dù đã thử bytes/thư mục cha/biến ESPEAK_DATA_PATH. Mẫu tạo bằng âm vị viết sẵn cho 2 câu cố định (script `gen-voice-kokoro.py --phonemes`) → vài từ có thể lệch nhẹ, chỉ so chất giọng. Muốn dùng Kokoro thật cho câu bất kỳ cần sửa espeak-ng (cài espeak-ng hệ thống qua brew, hoặc Python khác 3.14) — chưa làm.
- [ ] Lưu ý giấy phép: Kokoro Apache-2.0 nhưng espeak-ng (đổi chữ→âm vị) là GPL-3 — xem kỹ trước khi dùng thương mại.
