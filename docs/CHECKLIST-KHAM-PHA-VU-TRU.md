# CHECKLIST — Khám Phá Vũ Trụ (`/vu-tru`)

Plan: [PLAN-KHAM-PHA-VU-TRU.md](PLAN-KHAM-PHA-VU-TRU.md). Xong mục nào tích mục đó. Miễn phí toàn bộ, có chọn ngôn ngữ.

## P0 — Thử hiệu năng (cổng chặn)
- [x] Three.js tự lưu `landing/vu-tru/lib/`, trang khung `landing/vu-tru/index.html`
- [x] Renderer dùng chung: DPR ≤ 1.5 điện thoại, dừng vẽ khi tab ẩn, đồng hồ fps `?fps=1`
- [x] Hệ Mặt Trời thô: Mặt Trời glow sprite + 8 hành tinh texture công cộng + quỹ đạo + vành đai instanced
- [x] Chạm hành tinh → camera dolly tới, nút ← về
- [x] 1 ảnh 360° Sao Hỏa (NASA, công cộng) xem bằng vuốt + con quay (iOS xin quyền)
- [x] Đo fps Chrome giả lập + ảnh chụp 375×553, ngang 844×390, 1200×640
- [ ] **User thử iPhone thật: ≥ 50 fps, không nóng máy** → mới sang P1

## P1 — Hệ Mặt Trời đầy đủ + thẻ thông tin
- [x] 16 thiên thể, `data/bodies.json` vi/en, nguồn NASA
- [x] Thẻ thông tin kính mờ + tính cân nặng theo trọng lực
- [x] Bộ chọn ngôn ngữ (popup), theme sáng/tối cho thẻ, cỡ chữ fs1–fs4
- [x] check-mobile-layout, check-contrast, fs1+fs4, sáng/tối

## P2 — Hạ cánh điện ảnh + 360° thiên thể
- [x] Chuỗi hạ cánh (khí quyển, mây, bụi, chân linh vật + dấu giày), giảm chuyển động
- [x] 360° Mặt Trăng, Sao Hỏa, Sao Kim, Titan; cảnh dựng ghi "mô phỏng" cho thiên thể không có ảnh
- [x] Hành tinh khí / Mặt Trời: chế độ "lơ lửng / dừng an toàn", giải thích đúng sự thật
- [ ] User duyệt video — chờ user chuỗi hạ cánh

## P3 — Địa cầu + mọi quốc gia
- [x] `scripts/vutru/build-countries.js` (Wikidata CC0) → `countries.json` ~195 nước vi/en
- [x] `build-topo.js` Natural Earth 110m/50m, biên + thủ đô + thành phố lớn — dữ liệu geo/ đã sinh (world-110 + c/<ISO3>.json); tệp sinh tên khác build-countries.js/d1-geo.js
- [x] Ngày/đêm thật, đèn thành phố, chạm nước + tìm kiếm + lọc châu lục
- [x] Thẻ quốc gia + bản đồ nước (mọi nước)

## P4 — Đặt chân 20 nước
- [x] `pano-fetch.js`: ảnh Commons giấy phép mở, ghi tác giả/giấy phép, đẩy R2 (2048 + 4096) — làm bằng scripts/vutru/d1-panos*.js + Mapillary; ảnh nằm local img/pano (80 tệp), CHƯA đẩy R2
- [x] 20 nước (Việt Nam trước), 1–3 địa danh/nước, âm thanh môi trường
- [x] Nước chưa có 360° ghi "sắp có", vẫn xem thẻ + bản đồ

## P5 — Giọng, trợ năng, dự phòng
- [x] Lời đọc Kokoro/VieNeu → mp3, phụ đề; không speechSynthesis — mp3 chưa đẩy R2 (làm lúc deploy)
- [x] Giảm chuyển động, mù màu, bản 2D khi không WebGL, màn ngang 2 cột

## P6 — Hoàn thiện
- [x] Linh vật phi hành gia "Sao Bé" (Night 3D mềm; 5 SVG + boot.svg do scripts/vutru/gen-mascot.js; js/vt-mascot.js, css/vt-ui-mascot.css)
- [x] Trang Mới: mục kham-pha-vu-tru ở đầu launches.json + ảnh thật bằng scripts/vutru/shot-moi.js
- [x] SEO trang tĩnh (SEO7 xong 2026-12-20: 448 trang + chỉ mục + sitemap; còn: thêm sw.js, thay ảnh og của M7) — trước đây: chưa làm (sitemap, trang tĩnh từng thiên thể/nước; sw.js chưa nhận vu-tru),  từng thiên thể/quốc gia, trang nguồn dữ liệu, sitemap, bump sw.js
- [ ] User duyệt → commit/deploy — chờ user (R5 không commit)

## Nâng cấp điện ảnh (PLAN §10)
- [ ] **C0 (chờ user duyệt) cảnh mẫu**: Trái Đất ngược sáng + Mặt Trời mọc sau đường cong, chỉnh màu, nhạc, video 15s → user duyệt "đã điện ảnh" mới làm C1
- [x] C1: bậc chất lượng tự động + pass hậu kỳ gộp + PBR/khí quyển/mây/đèn đêm + Ngân Hà & sao thật + Mặt Trời shader/lens flare + vị trí thật theo ngày
- [x] C2: máy quay spline, bước nhảy không gian, thẻ tiêu đề, mũ bảo hộ HUD, chuỗi hạ cánh, âm thanh dàn dựng
- [x] C3: địa hình 3D thật (HiRISE Sao Hỏa, LOLA Mặt Trăng), bầu trời đúng từng nơi, parallax 360° — địa hình thật có (DEM NASA), chưa thử iPhone thật
- [x] C4: địa cầu nhiều tầng, ISS thật, zoom liền mạch xuống bản đồ vector, cờ bay, âm thanh + thời tiết địa danh
- [x] C5: DoF, tia sáng thể tích, bloom, AR Quick Look (.usdz/.glb), tham quan tự động, chụp ảnh — gồm AR .usdz/.glb, DoF, chụp ảnh; chưa thử iOS/Android thật

## Sau đặt chân (W5)
- [x] Giọng đọc vi/en (Kokoro → R2) + phụ đề — mp3 đã sinh (vi 227, en 228, 61MB); CHƯA đẩy R2 + đặt `__vtVoiceBase` (việc deploy)
- [x] Hộ chiếu vũ trụ: dấu + huy hiệu
- [x] Chia sẻ: chụp ảnh khung + Web Share + AR Quick Look

## Hiện tượng đặc biệt (W6, PLAN §12)
- [x] Nhật thực / nguyệt thực thật + lịch + 'Xem ngay'
- [x] Mùa thật + thời tiết thật trong 360°/đi bộ (tuyết, mưa, sét, sương) — FX6b
- [x] Núi lửa phun trào (GVP) + động đất (USGS) — FX6b
- [x] Cực quang, sao băng, ISS
- [x] Hiện tượng hành tinh (bão bụi Sao Hỏa, Io, lục giác Sao Thổ, sao chổi, bão Mặt Trời)


## Cổng cuối R5 (2026-12-20)
- [x] Thông báo dấu = toast nhỏ trên cùng; hiệu ứng đóng dấu lớn chỉ khi mở sổ hộ chiếu; không bật khi chụp ảnh
- [x] Trời cảnh khớp thời tiết thật (Hạ Long, 360°): u ám/mưa/sương → mây xám, tắt nắng
- [x] smoke toàn trang `scripts/vutru/smoke.js`; cổng `r3b-gate.js`, `fx-gate.js` (+ 11 hiện tượng hành tinh, nhật/nguyệt thực, cực quang, sao băng, ISS, tuần trăng)
- [x] Dung lượng tải đầu 3,2 MB (< 6 MB), không cần hoãn module

## PLAN §13A — thêm thiên thể (2026-12-22)
- [x] 11 thiên thể mới: Ganymede, Callisto, Enceladus, Triton, Charon, Phobos, Deimos, Eris, Haumea, Makemake, sao chổi 67P (tổng 28): bodies.json vi/en, 3D (vt-bodies3d/vt-system/vt-minor), quỹ đạo quanh mẹ, thẻ/tìm/hộ chiếu (glyph, nhóm, huy hiệu), nhạc, ground/simpano, narration, SEO tĩnh + sitemap (build-seo.js), NGUON.md
- [ ] Sinh mp3 lời kể b-<id> (vi + en) cho 11 id mới trên máy user, rồi up R2
- [ ] Thay bề mặt mô phỏng bằng ảnh thật (USGS/NASA) khi có; thêm Sao chổi Halley nếu muốn
- [ ] Bump sw.js khi deploy; ghi lại kiểm tương phản sáng (màn tải "100%" còn hiện lúc đo)

## T13 — thiên thể thêm + đặt chân mọi nước (2026-12-22)
- [x] A: 11 thiên thể mới (Ganymede, Callisto, Enceladus, Triton, Charon, Phobos, Deimos, Eris, Haumea, Makemake, sao chổi 67P) — đợt T13A, ghi img/NGUON.md
- [ ] A: ảnh bề mặt thật (USGS/NASA công cộng) thay bề mặt sinh thuật toán; sao chổi Halley; Mimas/Dione/Rhea…
- [x] B: `scripts/vutru/b-places.js` -> `data/places/<ISO3>.json` 207 nước (154 có 360°: 817 điểm; 53 dự phòng)
- [x] B: nước thiếu ảnh nói thật + mời đóng góp Mapillary (không ảnh bản quyền, không bịa)
- [ ] B: 53 nước chưa có 360° — thử lại `--only=` khi Mapillary phủ thêm; hoặc thêm ảnh phẳng Commons / cảnh địa hình 3D dựng
- [x] P5 (§13B): 207/207 nước có lối đặt chân — 70 nước ảnh 360° Commons thật (+80 ảnh mới), 89 chỉ Mapillary, 48 cảnh minh hoạ Poly Haven (nhãn "không phải địa điểm thật"); p5-*.js, p4-check.js (207 nước), UI danh sách điểm + chip ghi công; NGUON-DATA.md/NGUON.md
- [ ] P5: nâng ảnh Commons lên 3840 (P5_UPGRADE) + đẩy R2 + thêm điểm/nước khi quota Commons cho phép
- [x] C: chọn nước trên điện thoại: tìm kiếm liệt kê mọi nước + số điểm 360°, sheet nước có danh sách điểm (1 màn, ngón cái)
- [x] D: ảnh thật mobile sáng+tối fs1/fs4 (b-shots.js), r3b-gate --quick
