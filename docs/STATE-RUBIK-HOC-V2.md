# STATE Rubik, phần Học v2
## LÀM TIẾP TỪ ĐÂY
30/12 15:10: đợt Đ, A, B, C XONG, chờ duyệt. Nhánh `rubik-hoc-v2`, /Users/lap60775/a4b/game-rubik. Chưa commit, chưa deploy. Không còn việc code dở.
- Còn: user duyệt ảnh luu-phien-24-12/anh/rubik-dot-c.jpg, nghe giọng, thử iPhone 11 thật; deploy khi user bảo (xem "Khi deploy" bên dưới).

### Đợt C đã làm (30/12)
- C1 Rubi nói: `rb-voice.js`, `rb-voice-btn.js`, `js/data/voice.json`, `landing/rubik/audio/voice/{vi,en}` (101 + 100 câu, 1,7 MB, mono 32 kbps).
  Sinh lại: `<game>/tts-server/.venv/bin/python scripts/rubik/gen-voice.py` (câu ở voice-lines.js; chỉ sinh câu mới). mp3 đi kèm bản deploy, không cần R2
  (chuyển R2: đặt `RB.voiceBase`). Nút loa trong bài + công tắc "Giọng Rubi" trong Cài đặt. Câu có ký hiệu nước chỉ có chữ.
- C2 Khối thật: `rb-real.js`, `rb-real-plan.js`, `css/rb-real.css`; nút "Làm cùng khối thật" ở tab Học; dở dang lưu `rb-real`. rb-scan `open(hooks)`, solveInput `forReal`.
- C3 `rb-step-tip.js`: đủ 5 lần tự giải (khối ảo / lần giải đầu không dìu) thì chỉ bước tốn nhất, mở bài Trung cấp tương ứng. Lưu `rb-journey-v1.splits`.
- Dọn: ô nhập tay >= 44 px (màn thấp ẩn lời dặn + nhãn dưới hình mặt); check-gestures chạy được (ONLY=dark|light, ~25 s mỗi phần).
- Sửa lỗi của đợt Đ (`rb-sfx.js`): xoay cả khối rồi xoay lớp ném lỗi, khối đứng hình.

### Cổng trước deploy (30/12, chạy lại toàn bộ)
| Bài | Kết quả |
|---|---|
| algs analyze bld case-gen course lbl lessons nxn-solve rubik scan sizes solver suggest timer | đạt |
| lesson-glass sfx xray-back intro-lessons keypad queue nxn nut-che (8 cỡ) scan-flow | đạt |
| solve-input-nxn | đạt (đỏ 1 lần "Node is not clickable", chạy lại 2 lần đạt: chập chờn) |
| gestures dark/light; hoc-tiep logic/session/first; practice play 1-7 x20 seed, flow 2 3 5 6 7 cu | đạt |
| khoi-that logic (100 khối x 24 hướng)/ui; rubi-noi files/ui; goi-y-buoc | đạt |
| tương phản light/dark/glass: check-contrast + đo màn mới (fs1, fs4, vi, en) | 0 lỗi (chữ trên nền chuyển màu: đã nhìn ảnh) |

Chạy: máy chủ tĩnh cổng 8131 phục vụ landing/ VÀ /shared/ (python http.server thuần làm keypad, nxn, scan-flow đỏ vì 404 /shared/);
`NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules BASE=http://localhost:8131 node scripts/rubik/check-<tên>.js`.

### Khi deploy
Commit cả `landing/rubik/audio/` (mp3 mới); `node scripts/rubik/gen-shell.js` đã chạy (shell không chứa mp3); bump sw.js; không cần tải gì lên R2.

### Đợt Đ đã làm (30/12)
- Kính: `rb-lesson-glass.js` + `rb-lesson-hl.js` + `rb-piece.js`. Dấu mắt/mũi tên/bóng đích: `rb-lesson-marks.js`.
- VS: `rb-compare.js`, `rb-compare-view.js`, `css/rb-compare.css`, dữ liệu `scripts/rubik/lessons-compare.js` (sinh lại bằng build-lessons.js).
- Âm thanh: `rb-audio.js`, `rb-sfx.js`, `rb-sfx-bank.js`; Cài đặt có bật/tắt, âm lượng, nghe thử.
- Sửa lỗi "ô mặt sau đen": `rb-xray-view.js` xoay khối (không dời camera) + đèn bù; ô hiện cả trong bài học. Ảnh: luu-phien-24-12/anh/rubik-mat-sau.jpg.
- Sửa thêm: bài học ở điện thoại ngang (844x390) thẻ bài không còn đè khối.
- Kiểm: check-lesson-glass, check-sfx, check-xray-back (BASE=http://localhost:8131). Ảnh: anh/rubik-dot-d-1.jpg, rubik-dot-d-2.jpg.
- Còn: thử iPhone thật (mở khoá âm, gạt im lặng, độ mượt kính).
- Lỗi có sẵn trên main, chưa sửa: ô nhập tay ở tab Giải < 44px (375x553); check-gestures vỡ lỗi giao thức puppeteer;
  gọi RB.lessons.openId khi bài đang mở làm khối đứng giữa nước (người dùng không bấm tới được đường này).

### Đợt A đã làm (30/12)
- Sinh thế: `rb-case-gen.js` (mỗi bước 1.000 thế đạt, chậm nhất 24 ms; bước 7 chỉ có 11 dạng).
- Bốn nhịp: `rb-lesson-practice.js`, `rb-practice-guide.js` (dìu, báo lạc), `rb-practice-store.js` (khoá `rb-practice-v1`), `rb-move-arrow.js`, `css/rb-practice.css`.
- Bài ký hiệu 8-11 gom vào nhóm "Ký hiệu" (vẫn mở riêng, deep link cũ giữ).
- Sửa kèm: ô trắng khi lật xem sau ở nền sáng (thân mờ, sân khấu sẫm `.rb-flipped`); kính nền sáng đậm hơn; openId khi bài đang mở.
- Kiểm: `check-case-gen.js`, `check-practice.js play [bài] [seed]` | `flow`. Ảnh: anh/rubik-dot-a.jpg, rubik-mat-sau-2.jpg.
- Còn: thử iPhone 11 thật; 2-3 người chưa biết Rubik dùng thử; ở 375x553 khi hiện thẻ gợi ý/lạc khối chỉ rộng khoảng 102-114px.

### Đợt B đã làm (30/12)
- Sửa đợt A: trong bài ẩn tab bar (css/rb-today.css), khối 375x553 = 177-215 px (fs2), 164-190 (fs4); vạch nhịp cùng dòng; một đường quay lại (nút ← lùi từng cấp);
  nhóm Ký hiệu hết khung vuông; bộ sinh thế bước 2 sai loại 0/1000 (check-case-gen nay đỏ nếu có 1 thế sai loại).
- B1/B3/B2: `rb-journey.js` (UMD: chuỗi ngày + nghỉ 1 ngày/tuần, khối của em, chọn việc), `rb-session.js`, `rb-today.js`, `rb-mine-cube.js`, thẻ ôn `step:<k>` trong rb-srs.
- B4: `rb-first-solve.js`, `rb-first-card.js` (ảnh 9:16 + link thách qua rb-share), `rb-choices.js`. B5: huy hiệu f1-f7, full, solo, u5/u3/u2 (rb-badges.js).
- Kiểm: `check-hoc-tiep.js logic|session|first`. Ảnh: luu-phien-24-12/anh/rubik-dot-b.jpg, rubik-dot-a-2.jpg.
- Còn: thử iPhone 11 thật (nút Chia sẻ ảnh), người chưa biết Rubik dùng thử, bản tiếng Anh chưa chụp ảnh.
- Kết quả kiểm đợt B: case-gen, practice 1-7 × 20 seed, flow (chạy riêng: `check-practice.js flow 2|3|5|6|7|cu`, ~10 s mỗi phần), lessons, intro-lessons, lbl, course, sizes,
  suggest, lesson-glass, xray-back, sfx, bld, keypad, tương phản, hoc-tiep: đạt. nut-che còn 3 lỗi ô nhập tay tab Giải (có sẵn trên main). check-gestures chưa chạy (vỡ sẵn).
