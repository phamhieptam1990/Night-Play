# CHECKLIST — Rubik 3D v2 (plan: PLAN-RUBIK-V2.md)

Trạng thái: V1–V21 xong, đã deploy v1058 (f668a299) + v1059 (3633ea2a) ngày 2026-12-23. Cron tiếp tục đã xoá.

- [x] V1 Logic M E S + nước rộng + x y z; kéo hàng giữa = lát; 2 ngón = xoay khối; bộ giải chuẩn hoá hướng
- [x] V2 Bàn phím hai ngón cái + bàn phím máy tính + hàng đợi không chặn + chế độ Tốc độ + TPS
- [x] V3 Thư viện công thức (F2L/OLL/PLL/trigger/mẫu) + Chạy/Từng bước/Đặt ca/Tự bấm theo + SRS
- [x] V4 Vuốt vùng + chọn chế độ điều khiển trong Cài đặt
- [x] V5 Khoá học 4 cấp (Cơ bản/Trung cấp/Nâng cao/Cực khó) + nhận dạng ca
- [x] V6 Bịt mắt (Speffz, Old Pochmann, parity Ra-perm, M2/R2, luyện ghi nhớ) — logic: check-bld đạt (setup theo bảng phổ biến + BFS dự phòng); UI: tab Học > Bịt mắt (8 bài, luyện bắn chữ, luyện ghi nhớ, bịt mắt đầy đủ khối xám) ở js/rb-bld-ui|view|stage|lessons|trainer|memo|pad|store.js + css/rb-bld*.css
- [x] V7 Phân tích lời giải theo pha + luyện chữ thập + thử thách hằng ngày (xong 2026-12-22: rb-solve-rec/analyze/analyze-ui/cross-core/cross-trainer/daily/hub; check-analyze đạt)
- [x] V8 Cổng cuối: i18n, tương phản/layout fs1+fs4, gen-shell, ảnh trang Mới, trang SEO mới
- [x] V9 (xong 2026-12-22: rb-tape-style/theme, rb-cube-style, rb-settings*.js màn con + sheet Bộ màu, rb-xray.js nút con mắt giữ-để-xem mặt khuất) Cài đặt giao diện công thức + kiểu khối (user yêu cầu 2026-12-22, ảnh mẫu TikTok): băng ký hiệu chọn màu nền, màu chữ, in đậm, cỡ chữ (mẫu: nền vàng, chữ đen đậm, nước hiện tại ô đen chữ trắng, xuống 2 dòng khi dài); kiểu khối (stickerless sáng như ảnh, có viền đen, bo nhiều/ít, khe hở); xem trước trực tiếp
- [x] V10 Quét camera trong tab Giải (điện thoại + webcam máy tính, tự chụp, phân loại LAB + gán tối ưu 54/54, hero + nhập tay làm lại kiểu iOS): js/rb-scan.js, rb-scan-cam.js, rb-scan-color.js, css/rb-scan.css, rb-solve*.js/css; kiểm scripts/rubik/check-scan.js + check-scan-flow.js
- [ ] V11 Duyệt layout cả trang (Opus 2026-12-22, user chê "phèn"): Chơi = nút nổi rời kiểu Camera iOS + chế độ tập trung (agent V2); Giải = camera làm lối chính, khối 3D nhỏ, lưới nhãn dán bóng, chấm màu iOS, 1 nút chính (agent quét); Hẹn giờ = cả màn là vùng bấm, số lớn, thẻ scramble + hình trải 6 mặt, thống kê 1 dòng, sheet lịch sử, tập trung khi chạy (agent timer); Học/Công thức = thẻ nhóm có hình ca + tiến độ, Ôn hôm nay, tắt FAB góp ý đè tab bar (agent V3); Cài đặt = gộp vào V9 (thẻ xem trước khối + băng, bộ màu dạng thẻ ngang, hàng iOS có icon) — giao sau khi V2 xong (đụng rb-tape)
- [x] V12 Chia sẻ lời giải: link chứa scramble + lời giải (hash URL) → mở là xem phát lại trên khối 3D; ảnh OG tự sinh; nút Chia sẻ (Web Share API) sau khi giải/hẹn giờ (xong 2026-12-22: rb-share.js hash #s=&m=&w=&t=; ảnh OG tự sinh CHƯA làm)
- [x] V13 (xong 2026-12-22: js/rb-lbl.js + rb-help-lbl.js + scripts/rubik/check-lbl.js, 500 scramble TB ~142 nước; bước 6 dùng hoán vị 3 góc vì thuật toán 14 nước của bài 6 chỉ đổi 2 cặp góc) Gợi ý kiểu người học: bộ giải từng lớp (LBL) cho biết đang ở bước nào (chữ thập/góc trắng/tầng giữa/…) và nước tiếp theo theo cách người mới học, kèm lời giải thích; dùng trong Giải giúp + khoá học (song song với Kociemba "tối ưu")
- [x] V14 Huy hiệu + chuỗi ngày: thành tích (giải lần đầu, dưới 60s/30s/20s, thuộc PLL, bịt mắt lần đầu…), chuỗi ngày luyện, linh vật Rubi chúc mừng; lưu máy (xong 2026-12-22: rb-badges*.js 16 huy hiệu; lối vào tab Hẹn giờ + tab Học)
- [x] V15 (xong 2026-12-22: token on-tint/danger/ok/star/scrim ở rb-tokens.css, css/rb-common.css gom trạng thái bật, bỏ màu cứng; kính mờ đổi tông tối) Bộ component chung (nút tròn, capsule chính, thẻ, sheet, hàng iOS, chip ký hiệu, thanh trên) + rà mọi màn dùng chung → hết lỗi "mỗi màn một kiểu"
- [x] V16 Hướng dẫn lần đầu 30 giây (coach marks bỏ qua được: kéo/vuốt xoay lớp, 2 ngón xoay khối, giữ con mắt, bàn phím, Giải giúp) + mẹo theo ngữ cảnh 1 lần
- [x] V17 (xong 2026-12-22: js/rb-resume.js + css/rb-resume.css, thẻ Tiếp tục ở Học/Chơi) Nhớ trạng thái: khối, bài đang học, màn đang mở được giữ khi tải lại/thoát app; thẻ "Tiếp tục" trên tab Chơi khi rảnh (bài dở, thử thách hôm nay, ôn hôm nay)
- [x] V18 Tab Học gọn lại: một hub thẻ lớn (Khoá học · Công thức · Bịt mắt · Luyện tập & huy hiệu) + tìm kiếm chung công thức/bài học
- [x] V19 Bố cục iPad/ngang/máy tính 2 cột (khối trái, bảng phải) thay vì phóng to bố cục điện thoại (2026-12-23: css/rb-wide.css; >=768px ngang 2 cột, điện thoại ngang cột phải)
- [x] V20 Tự hạ chất lượng khi FPS thấp + lời nhắc "Thêm vào màn hình chính" (PWA) + trang ?debug=1 để user thử trên máy thật (FPS, độ trễ chạm, quyền camera/rung) (2026-12-23: rb-quality.js, rb-install.js, rb-debug.js, rb-notice.js; Cài đặt > Hiệu năng)
- [ ] Để sau: 2×2/4×4, khối Bluetooth

## Thứ tự làm tiếp (Opus, 2026-12-22 tối — user đi nghỉ, mai xem kết quả)
1. Chờ V4 (vuốt vùng, mũi tên phím, chip TPS, tương phản phím R, lối vào hub) + agent V9 (mặt khuất 3 chế độ + chống ảo giác khung trong suốt → theme Kính mờ) xong; tự xem ảnh, giao sửa nếu chưa đạt.
2. Giao V15 (component chung, rà mọi màn) + V17 (nhớ trạng thái, thẻ Tiếp tục) — 2 agent.
3. Giao V16 (hướng dẫn lần đầu), V18 (hub tab Học + tìm chung), V19 (iPad/ngang/máy tính 2 cột), V20 (tự hạ chất lượng, PWA, ?debug=1).
4. V8 cổng cuối: mọi check-*.js rubik, check-contrast + check-mobile-layout --real --theme=both fs1+fs4 mọi tab (sáng/tối/kính), scripts/cozygame/check.js, ảnh trang Mới chụp lại, trang SEO mới (OLL/PLL/bịt mắt), gen-shell; Opus tự xem ảnh từng màn.
5. Đạt hết → bump sw.js CACHE (v1057→v1058), node scripts/build.js, commit + push main (user đã cho phép deploy sau kiểm tra). Còn lỗi thì sửa trước, không đẩy bản lỗi.
   ⚠ Sau bước 5 KHÔNG xoá cron tiếp tục; chỉ xoá sau khi V21e deploy xong.
6. Sau khi deploy v1058 xong (user 2026-12-22: "deploy xong gắn rubik 2x2, 4x4, 5x5 luôn"), làm V21:
   - [x] V21a Lõi N×N (2026-12-23: js/rb-nxn.js + rb-dim.js, rb-cubies/anim/input/swipe-zones tổng quát, scripts/rubik/check-nxn.js): rb-state/rb-notation/rb-cubies tổng quát theo N (2..5). Thêm ký hiệu lớp sâu (Rw, 3Rw, r, 2R…). Xáo trộn ngẫu nhiên theo WCA (2×2: 11 nước, 4×4: 40, 5×5: 60). Kiểm hoàn nguyên (mỗi mặt 1 màu, tâm 4×4 không cố định).
   - [x] V21b Chọn cỡ khối (2026-12-23: hàng 'Cỡ khối' trong menu ⋯ + Cài đặt > Khối, js/rb-size.js; nút 'Lớp' bàn phím 4×4/5×5; giờ giải ghi riêng theo cỡ; Giải giúp/tab Giải báo 'chỉ 3×3'): chip/sheet ở tab Chơi + Cài đặt (2×2/3×3/4×4/5×5). Nhớ lựa chọn. Vuốt lớp, bàn phím, hẹn giờ, mặt khuất chạy đúng với mọi N; tính năng chỉ có cho 3×3 (bịt mắt, công thức OLL/PLL, giải camera) thì ẩn hoặc báo "chỉ 3×3".
   - [x] V21c Giải giúp: 2×2 dùng bộ giải tối ưu (BFS/IDA*, ≤11 nước, chạy worker). 4×4/5×5 dùng phương pháp rút gọn (ghép tâm → ghép cạnh → giải như 3×3 + parity), có từng bước. (xong: rb-solve2.js, rb-nxn-solve/lib/greedy/sim.js, rb-nxn.worker.js, rb-nxn-solver.js, rb-phase.js; gộp mảnh rb-merge.js 5×5 250→78 draw call khi xoay, 9 khi đứng yên; check-nxn-solve.js; giải ảo ở Hẹn giờ mọi cỡ)
   - [x] V21d Học (2026-12-23): nhóm 'Cỡ khác' trong Học > Khoá học, 9 bài (2×2: làm quen/tầng đầu/Sune/hoán góc; 4×4: tâm/ghép cạnh/parity OLL/parity PLL; 5×5: rút gọn, không parity). Nguồn scripts/rubik/build-sizes.js -> js/data/sizes.json; chạy bằng rb-lesson-run.js (L.size tự đổi cỡ, trả cỡ cũ khi thoát), UI rb-sizes-course.js, mục tiêu rb-size-goal.js, tìm chung ra bài; kiểm check-sizes.js (parity OLL = số cạnh lật lẻ, PLL = đúng 1 hoán vị 2 cạnh). Thống kê Hẹn giờ theo cỡ đã có ở V21b.
   - [x] V21e Cổng (2026-12-23, trừ bump sw.js + deploy): tất cả scripts/rubik/check-*.js đạt; contrast + mobile-layout --real, fs1/fs4, 5 tab, sáng/tối/kính, 5×5, menu ⋯, Cỡ khác: đạt; shell.json 165 tệp đủ; SEO cach-giai-tung-lop có câu nhắc 2×2/4×4/5×5. Còn lại: bump sw.js + deploy. Cổng gốc: check-nxn.js (xáo/giải 200 lần mỗi N), check-rubik, check-mobile-layout/contrast; 60fps 5×5 trên iPhone giả lập; gen-shell; bump sw.js + deploy như bước 5.
   - [x] V22 Cỡ khối ở Học/Giải/Hẹn giờ (2026-12-23, chưa commit): bộ chọn cỡ chung js/rb-size-seg.js (RB.sizeSeg, đồng bộ qua rb:dim; dùng ở menu ⋯, đầu Học/Giải/Hẹn giờ). Học: hub lọc theo cỡ (3×3 như cũ; cỡ khác = danh sách bài ngay trong hub, bỏ màn lồng 'Cỡ khác', thẻ 3×3-only thay bằng 1 thẻ báo). Giải: nhập tay N×N (rb-solve-input.js theo RB.dim, giải qua RB.nxnSolver + RB.playSolution), quét camera chỉ 3×3 (nút ẩn, ghi chú trong menu ⋯). Hẹn giờ: có bộ chọn cỡ, dòng thống kê ghi cỡ. Kiểm: scripts/rubik/check-solve-input-nxn.js. Còn dở: quét camera 2×2/4×4/5×5.

## Chế độ tiết kiệm (user 2026-12-22: "chạy lại tốn ít quota nhất")
- Tối đa 1 agent mới mỗi lúc (2 agent đang chạy thì chờ), brief ngắn chỉ dẫn tệp docs, agent mới thay vì resume agent có lịch sử dài.
- Gộp: V15+V17 = 1 agent; V16+V18 = 1 agent; V19+V20 = 1 agent; V8 = 1 agent (chạy check + chụp ảnh tối thiểu: 375×553 sáng/tối fs1+fs4 mỗi tab, 1440 chỉ tab Chơi).
- Ảnh: agent chỉ chụp bộ tối thiểu; Opus xem ≤2 ảnh/agent (màn đổi nhiều nhất). Output gọn, chỉ lỗi.
- Không mở thêm tính năng mới ngoài danh sách.
