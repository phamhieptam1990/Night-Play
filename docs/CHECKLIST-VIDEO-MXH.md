# Checklist video mạng xã hội (TikTok / Reels / Facebook) — bắt đầu 2026-12-12

Mục tiêu: lệnh `node scripts/video/social/make.js <mảng> <clip>` → MP4 1080×1920, 15–25 giây, quay app THẬT, sẵn để đăng.
Ba mảng (3 nhánh nội dung, chủ site chia): **game** · **hocvui** · **ngoaingu**. Tài khoản mạng xã hội `@nightplayvn` (đã chốt 2026-12-12, Facebook đã đặt).
**Phạm vi hiện tại (chủ site 2026-12-12): chỉ kế hoạch + script; CHƯA quay bản chính thức.** Chạy thử chỉ để kiểm script (`--frames`, mp4 hậu tố -test).
Người lên kế hoạch + duyệt ảnh: Opus. Người làm: agent Sonnet. Không commit/push khi chưa được bảo.

## Giai đoạn 0 — tạo tài khoản (làm TRƯỚC, agent Sonnet soạn; chủ site tự bấm tạo)
- [x] 0.1 Tra thông số nền tảng 2026 + kết luận tên Mochi/MochiMochi
- [x] 0.2 Khuyến nghị 1 hay 3 tài khoản + tên/handle
- [x] 0.3 Bio, link UTM, bài ghim, hashtag soạn sẵn
- [x] 0.4 Ảnh avatar/bìa (scripts/social/brand-assets.js → out/brand/), Opus duyệt
- [x] 0.5 docs/SOCIAL-ACCOUNTS-SETUP.md hướng dẫn từng bước
- [ ] 0.6 Chủ site tạo tài khoản theo hướng dẫn (Facebook: @nightplayvn đã đặt; còn Instagram, TikTok)

## Môi trường (đã cài sẵn, dùng chung)
- `NODE_PATH=/private/tmp/claude-501/s/567278590429/scratchpad/vt/node_modules`
- `FFMPEG=/private/tmp/claude-501/s/567278590429/scratchpad/vt/node_modules/ffmpeg-static/ffmpeg` (có libx264 + aac)
- Thư mục tạm có thể bị xoá khi khởi động lại máy: khi đó `cd <thư mục> && npm i puppeteer-core ffmpeg-static`.
- Video ra `scripts/video/social/out/` (đã git-ignore, mp4 không vào repo).

## Dùng lại (không viết lại)
- `scripts/video/real/rec.js` (quay CDP + bàn tay chạm + phụ đề), `real/host.js` (phục vụ app không cần server),
  `audio.js` (nhạc nền + tiếng chạm tự tạo), `engine.js`/`ui.js`/`ui2.js` (hoạt cảnh theo thời gian), cách ghép ở `compose.js`.
- Không sửa hành vi các tệp cũ làm hỏng video Học Vui landing (`compose.js`/`render.js` vẫn phải chạy như cũ). Cần mở rộng thì thêm tham số có mặc định.

## Giai đoạn A — bộ máy chung (1 agent)
- [x] A1. `scripts/video/social/` mỗi tệp một việc (≤400 dòng JS, dòng ≤200 ký tự): make.js (CLI), frame.js (9:16), cards.js (mở đầu/kết), mix.js…
- [x] A2. Khung 1080×1920: clip quay thật đặt giữa, nền màu theo mảng; vùng an toàn TikTok: phụ đề/CTA không nằm ở 20% đáy, không ở dải 140px bên phải, không ở 8% đỉnh.
- [x] A3. Thẻ mở đầu (câu móc ≤ 1,5 giây, chữ to) + thẻ kết (linh vật + `nightplay.vn/<đường dẫn>` + "Chơi miễn phí, không quảng cáo"), dựng bằng engine.js.
- [x] A4. Âm thanh: nhạc nền + tiếng chạm từ audio.js; CHƯA có giọng đọc (giai đoạn sau). Phụ đề bắt buộc.
- [x] A5. Clip mẫu chạy trọn: game `gia-cho-viet` (Đoán Giá Chợ Việt). Xuất mp4 + ảnh bìa jpg + 6 ảnh khung kiểm tra.
- [x] A6. `make.js --list` liệt kê clip; mỗi clip khai báo trong `social/clips/<mảng>.js` (câu móc, phụ đề, CTA, hàm chơi).
- [ ] A7. Opus duyệt ảnh khung clip mẫu.

## Giai đoạn B — kịch bản (script) 3 mảng, chưa quay chính thức (≤3 agent song song, sau khi A7 đạt)
- [ ] B1. game: `mat-tinh-khong` (Mắt Tinh Không? "99% không qua màn 5"), `xin-nghi` (Sếp Ơi Em Xin Nghỉ), + 2 game Pop Play cho phụ huynh.
- [ ] B2. hocvui: chuyển 4 công thức cũ (story/quiz/parent/world ở real/clips.js) sang khung 9:16, câu móc cho phụ huynh, 3 clip (Toán/Tiếng Việt/Tiếng Anh).
- [ ] B3. ngoaingu: 3 clip chạy được không cần server (/api trả rỗng): ví dụ "1 lỗi người Việt hay nói sai" (tu-vung), tra từ/IPA (cong-cu), tình huống (tinh-huong).
- [ ] B4. Opus duyệt ảnh từng clip; sửa vòng 2 nếu cần.

## Giai đoạn C — sau (chưa làm)
- [ ] Giọng đọc tiếng Việt (mp3 Học Vui R2 / Kokoro) thay `say`.
- [ ] Lịch đăng 30 ngày + chú thích + hashtag; UTM `?utm_source=tiktok|instagram|facebook` và nhóm "mạng xã hội" trong admin.
- [ ] Avatar/ảnh bìa từng nền tảng từ SVG linh vật.

## Nhật ký
- 2026-12-12: lập kế hoạch, cài puppeteer-core + ffmpeg-static vào scratchpad.
- 2026-12-12: Giai đoạn A xong phần script (scripts/video/social/: make.js, compose.js, render-cards.js, cards.js, stage.*, clips/*). Clip mẫu game gia-cho-viet chạy thử 1 lần ra `game-gia-cho-viet-test.mp4` 22,5s + 6 ảnh khung (chưa quay bản chính thức theo chỉ đạo). Rec/audio.js mở rộng bằng tham số có mặc định. URL thẻ kết tạm `nightplay.vn/cozyplay` (cần chủ site xác nhận đường dẫn trực tiếp). A7 còn chờ Opus duyệt.
- 2026-12-12: giai đoạn 0 xong (docs/SOCIAL-ACCOUNTS-SETUP.md, ảnh out/brand/, avatar phóng to mặt Mochi); chờ chủ site tạo tài khoản. Video: vòng sửa 1 (game phủ kín 9:16, lộ đáp án, bìa, CTA).
- 2026-12-12 (vòng 2 sau duyệt): khung "full" phủ kín 9:16 (theme.js FRAMES, clip.frame chọn được; inset vẫn còn), thêm khung dừng "Comment nhé" + giữ màn lộ giá, bìa jpg riêng (câu móc + linh vật), thẻ kết nightplay.vn + Tìm + Link ở bio, tách dòng dài. render.js hub vi --poster-only vẫn chạy (đã khôi phục tệp landing bằng git checkout). Chạy thử -test 22,6s.
- 2026-12-12: chủ site chê chuyển cảnh cắt cứng → thêm xfade (zoomin, slideup), punch zoom lúc lộ giá, phụ đề pop/trượt, thẻ vào lần lượt; tay SVG scripts/video/assets/hand.svg.
- 2026-12-12 (vòng 3): bàn tay mới hand.svg thay 👆 trong real/rec.js (data URI, rộng 58px, đầu ngón (48,5)→trùng tâm vòng sóng, nhấn thu 0.9); vào ván (begin(seed)) TRƯỚC start() nên Rau muống hiện từ 0,3s sau thẻ móc, bỏ thẻ chữ phụ; phụ đề "Giá thật 😱" đặt sau tap và giữ suốt màn lộ giá, "Giờ thì đoán chuẩn" chỉ hiện sau khi sang món tiếp. Chạy thử -test 20,4s 1080×1920 có tiếng.
- 2026-12-12 (vòng 3b, chuyển cảnh): finish() dùng xfade (zoomin 0,35s móc→game, slideup 0,4s game→kết) + whoosh; fxChain trong compose.js (khung dừng tối 35% + zoom 1→1,05; lộ giá punch 1→1,08→1 + chớp trắng 80ms + boom/ding); phụ đề là mov alpha (pop 0,2s, trượt lên mờ 0,15s; render-cards.js segAlpha); thẻ móc có linh vật, thẻ kết stagger 0,08s + linh vật thở; rec.tap(sel, onHit) để đổi phụ đề đúng lúc chạm. Chạy thử -test 19,6s.

## Vũ Trụ FB (trailer Facebook cho nightplay.vn/vu-tru, làm lại 2026-12-23)
Script: `scripts/video/social/vutru-fb.js` + `vutru-fb/` (shoot.js quay thời gian ảo, scenes.js đường máy từng cảnh, plan.js nhịp/chuyển cảnh/chữ/số liệu từ `landing/lp/home-stats.json`, cards.js chữ tiêu đề + thẻ kết, phone.js khung iPhone, audio.js nhạc, compose.js ffmpeg, stills.js ảnh tĩnh); `vutru-fb-peek.js` xem nhanh 1 cảnh.
- Kịch bản (BPM 96, cắt đúng nhịp, XF 0,3 s đa dạng): nhật thực toàn phần 02.08.2027 (hook) -> hạ cánh Sao Hỏa trong mũ phi hành gia (HUD, dù, dấu giày) -> Sao Thổ cận cảnh -> Hạ Long 3D -> 360° Đồng bằng sông Cửu Long -> cực quang -> app trong khung iPhone có ngón tay kéo địa cầu -> thẻ kết linh vật Sao Bé.
- Quay: Chrome + GPU Metal (KHÔNG swiftshader), rAF/performance.now ảo bước 1/30 s, DPR 2 (điện thoại DPR 3), ẩn UI bằng CSS (giữ `.vt-helm` ở cảnh hạ cánh, giữ UI ở cảnh điện thoại). Nhật thực: `__vt.fx.seek(C+phút)` quanh cực đại; hạ cánh: sự kiện `vt:land`; 360°: `vt:go {scene:'pano'}`.
- Grade: tương phản/bão hoà nhẹ, bloom CHỈ trên kênh sáng (blend screen cả 3 kênh gây ám tím), vignette, hạt. Chữ: PNG alpha từng khung (cards.js renderTimeline). Gắn bt709.
- Chạy: `cd landing && python3 -m http.server 3411`; `NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/vutru-fb.js [video|stills|all] [--reshoot] [--only=9x16|4x5]`. Khung quay giữ ở `os.tmpdir()/vutru-fb-frames` (xoá thư mục cảnh để quay lại).
- Ra `scripts/video/social/out/vutru-fb/`: 2 mp4, `contact-*.jpg` (12 khung), `transitions-*.jpg` (5 khung quanh mỗi cú cắt), `frames-*/`, `stills/` (bìa 1080x1350 + 1200x630 .jpg, carousel 5 ảnh).
- Ghi công: 360° ĐBSCL = Omar David Sandoval Sida / Wikimedia Commons / CC BY-SA 4.0; 360° Sao Hỏa = NASA/JPL-Caltech/MSSS (Curiosity, Rocknest; trời vẽ lại trong app); texture hành tinh Solar System Scope CC BY 4.0 + NASA. Hạ Long và hạ cánh là mô phỏng/dựng 3D (đã ghi trên chữ).

## Trailer FB cho Titanic, Ngoại Ngữ, Học Vui (giống phong cách Vũ Trụ FB, mở 2026-12-23)
Phong cách chung: quay thật từ app (Chrome GPU Metal, thời gian ảo, DPR 2), cắt theo nhịp nhạc, chuyển cảnh XF 0,3 s đa dạng, chữ tiêu đề (kicker + dòng lớn + sub/số liệu), cảnh điện thoại có ngón tay, thẻ kết linh vật; ra 9:16 + 4:5 + bìa/carousel + contact/transitions để duyệt.
- [x] T0 (xong 2026-12-23; lõi ở scripts/video/social/trailer/{run,shoot,compose,cards,phone,audio,peek}.js, vutru-fb.js chỉ còn cấu hình, dựng lại 4x5 từ khung cũ khớp contact cũ) Tách lõi dùng chung từ vutru-fb/ (shoot, compose, cards, phone, audio, stills) sang `scripts/video/social/trailer/`; vutru-fb.js chạy lại vẫn ra như cũ (so contact sheet)
- [x] T1 (xong 2026-12-23; `node scripts/video/social/titanic-fb.js`, ra out/titanic-fb/; chưa có ảnh bìa/carousel; còn yếu: bóng người đội mũ cao ở nội thất, cảnh va băng chưa thấy rõ tảng băng trong contact) Titanic (`titanic-fb/`): móc = tàu ra khơi lúc hoàng hôn / va băng trôi; cảnh: Cầu thang lớn, đi theo vai, Đêm định mệnh 23:40, xác tàu; ghi rõ mô phỏng
- [x] T2 (xong 2026-12-23; `node scripts/video/social/ngoaingu-fb.js`, ra out/ngoaingu-fb/, 27,5 s; quay app thật khung điện thoại tối, không cần API; chưa có bìa/carousel; móc là chữ tiêu đề trên linh vật vì LanguageTool không bắt "I very like it"; còn yếu: chữ đè danh sách ở cảnh cuộn, màu ngả olive do lớp tối) Ngoại Ngữ (`ngoaingu-fb/`): móc câu lỗi người Việt hay sai; cảnh: linh vật Neon nói chuyện, tra từ/IPA, luyện nói, khoá CEFR; chạy không cần server (/api rỗng) hoặc bật tts nếu cần
- [x] T3 Học Vui (`hocvui-fb/`): móc cho phụ huynh; cảnh: vườn/thế giới, lớp học truyện, game Toán/Tiếng Việt, Vườn Thú/Khu Chợ; số liệu thật
- [ ] T4 Opus duyệt contact + transitions từng video; vòng sửa
