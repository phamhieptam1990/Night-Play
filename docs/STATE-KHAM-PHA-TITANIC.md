# STATE — Khám Phá Titanic (`landing/titanic/`)

Cập nhật: 2026-12-22 (T8). Nhánh `titanic`, CHƯA commit/push/deploy. Plan: PLAN-KHAM-PHA-TITANIC.md. Checklist: CHECKLIST-KHAM-PHA-TITANIC.md. Giọng: STATE-TITANIC-VOICE.md.

## Chạy thử
`cd landing && python3 -m http.server 8830` rồi mở `/titanic/` (cần `/shared` ở gốc repo: khi chụp trang chủ/SEO, dựng thư mục tạm có liên kết mềm tới `landing/*` và `shared`).
Tham số debug: `?dbg=1` (`window.__tt`), `?walkdbg=<id khu>` (vào thẳng khu, id ở data/zones.json), `?wreck=dive|dive-skip|cmp[-bow|-props|-bridge]`, `?scene=`, `?cam=`.
Cài đặt lưu localStorage `tt-set` (`theme` light|dark|glass|auto, `fs` 1–4, `lang`, `tod` day|dusk|night, `sound`); `tt-voyage-seen=1` bỏ qua phim mở đầu.

## Tệp chính
- `index.html` (khung + JSON-LD + hreflang vi/en + noscript có liên kết 5 chủ đề), `js/tt-*.js`, `css/tt-*.css`, `data/*.json`, `models/*.glb`, `audio/{vi,en}/*.mp3`, `nguon/` (nguồn dữ liệu và ảnh).
- Trang tĩnh SEO (SINH RA, đừng sửa tay): `landing/titanic/<slug>/index.html`, `landing/en/titanic/index.html` + `.../<slug>/index.html`, `landing/titanic/sitemap.xml`. `<slug>` = cau-thang-lon, dem-dinh-menh, xac-tau, chuyen-di-dau-tien, boi-canh-lich-su. CSS riêng `css/tt-seo.css` (phần còn lại mượn `/vu-tru/css/vt-seo*.css`).
- `landing/titanic/shell.json` (SINH): danh sách tệp sw.js tải nền để mở offline (~2,2 MB chưa nén, 114 tệp).

## Dựng lại
| Việc | Lệnh |
|---|---|
| Mô hình glb | `node scripts/titanic/build-models.js`, `build-bridge-helm.js`, `build-cabin.js` (xem model-lib.js) |
| Dữ liệu/khu | `node scripts/titanic/merge-zones.js`, kiểm `check-data.js` (phải ✓) và `check-i18n.js` |
| Nước tràn | `node scripts/titanic/gen-flood.js` |
| Lời kể + giọng | `build-narration.js` (từ `narration-src.js`), `gen-voice.js`, `wav2mp3.py` (xem STATE-TITANIC-VOICE.md) |
| SEO (5 chủ đề x vi/en + chỉ mục en + sitemap) | `node scripts/titanic/build-seo.js` — nội dung lấy từ data/*.json; đoạn dẫn nhập ở `scripts/titanic/seo-text.js` |
| Danh sách offline | `node scripts/titanic/gen-shell.js` (chạy lại khi thêm/bớt js/css/data) |
| Ảnh trang chủ + trang Mới + og | `NODE_PATH=<puppeteer-core>:<node_modules> node scripts/titanic/shots.js [base]` (ONLY=extra: chỉ ảnh xác tàu + cầu thang) |
Sau khi sửa `shared-nav/nav-data.json`: `node scripts/build-footer.js && node scripts/build-nav-shell.js` TRƯỚC `build-seo.js` (trang SEO lấy chân trang từ trang chủ).

## T8 — nối vào site (đã làm)
- Trang chủ vi + en: thẻ "Khám Phá Titanic" trong lưới thế giới (nay "Sáu thế giới", thẻ rộng sau thẻ Vũ Trụ; CSS `.world.tt` ở `lp/home-worlds.css`), mục `#titanic` (4 ảnh thật: ngày, đêm, Cầu thang lớn, xác tàu; số liệu 269 m, 16 mốc giờ, 3.800 m), JSON-LD ItemList thêm mục.
- Menu chung: cột "TITANIC" thay "SẮP CÓ" trong mega-menu Khám phá (`shared-nav/nav-data.json`, `match: titanic`), chân trang tự có 2 mục (foot:true), tìm kiếm nhận `/titanic` thuộc nhóm Khám phá (`np-nav-search.js`, `np-nav-find.js`).
- Trang Mới: mục `kham-pha-titanic` đầu `moi/launches.json`, ảnh `moi/img/kham-pha-titanic.webp` (15 KB) + `og-kham-pha-titanic.png` (73 KB), chụp bằng `scripts/titanic/shots.js`.
- SEO: 11 trang (5 chủ đề vi/en + `/en/titanic/`), mỗi trang JSON-LD Article + BreadcrumbList, canonical, hreflang vi/en/x-default, og image chung. Sitemap `titanic/sitemap.xml` (13 URL, có lastmod, kèm `/titanic/nguon/`) + dòng Sitemap trong `robots.txt`; `check-sitemap.js` ✓.
- Build: `scripts/build.js` loại `titanic/models/_candidates` (360 MB) khỏi dist, thêm header cho `/titanic/sitemap.xml`, `/titanic/models/*.glb` (MIME gltf-binary, cache 7 ngày), `/titanic/audio/*`, `/titanic/img/*`. dist/titanic ≈ 9,1 MB (glb 5,6 + mp3 3,3).
- Offline: `index.html` nạp `/shared/offline.js`; `sw.js` tải nền `/titanic/shell.json` (xếp ngay sau SHELL, trước danh sách Ngoại Ngữ vì danh sách đó có >10.000 mp3). Đã thử: tải lần đầu → chờ → `setOfflineMode(true)` → mở lại vẫn ra cảnh tàu.

## Hiệu năng (375×553, 4G giả lập, Chrome headless SwiftShader — chậm hơn máy thật)
Lần đầu tới màn chính: ~1,9 MB chưa nén (≈0,7 MB nén gzip/br ước tính; hull-far 690 KB + three 676 KB + js 237 KB + lib 164 KB + css 47 KB + data 43 KB), 85 yêu cầu, FCP ≈ 4,4 s, LCP ≈ 9,7 s (cảnh 3D phần mềm). Không nạp tt-int-*, hull-near, cabin, boats, mp3 trước khi cần. Không lỗi console.

## QA tổng thể (2026-12-22, trước commit)
- E2E (puppeteer + Chrome, 375×553): mở màn → xem tự do → hub → phim hải trình (thoát bằng X) → Đêm (tua 8×) → đổi tab → đi bộ 6 khu (cầu thang lớn, phòng ăn, nồi hơi, khoang máy, boong thuyền/đài, boong dạo A) → thoát → lặn xác tàu/ROV/chụp ảnh → so sánh → bản đồ → cài đặt (3 theme, vi/en, phim tư liệu, thư viện ảnh): 0 lỗi console/pageerror, 0 tài nguyên 404, không kẹt chế độ (trừ lỗi đã sửa dưới đây). Đổi tab rời Đêm tự dọn (tt-night-on, thẻ tiêu đề). Số geometry/texture của renderer tăng khi nạp khu rồi ổn định (~190–335 geo), không tăng tuyến tính sau 2 vòng.
- Đã sửa: thoát lặn xác tàu giữa lúc đang xuống (chưa tới ROV) để lại lớp `tt-diving` + nút "Bỏ qua" trên cảnh ngoài (`js/tt-rov-ui.js`, `show(false)`).
- Cổng mobile mục D (17 tổ hợp: 375×553/390×664/320×568/568×320 × sáng/tối/kính × fs1/fs4 × 5 tab): 0 chữ cắt, 0 tràn ngang, 0 chữ <11 px, 0 vùng chạm <30 px; theme sáng thật (sheet rgb 242,242,247); check-mobile-layout --real ✓ (3 cỡ × 2 theme); check-contrast ✓ (cài đặt, sáng+tối, fs1+fs4). Lỗi cũ T8 số 1 (thẻ tiêu đề đè sheet), 2 (Đêm không tắt khi đổi tab), 3 (chữ <11 px) đã hết. `check-fs-squeeze.js` chỉ dành cho Ngoại Ngữ (khoá ng-rp-fs) nên thay bằng gate.js (fs1 và fs4); fs2/fs3 chưa đo.
- Còn lại nhỏ: (a) gate báo "chồng" giữa dock/nút Xong và hàng cuối sheet khi cuộn (nội dung cuộn dưới dock, có đệm đáy — chưa xác nhận hàng cuối chạm tới được); (b) lúc chuyển tab có thể thấy hai nút "Xong" chồng nhau trong lúc sheet cũ đang đóng (thoáng qua, chỉ phát hiện ở ngang 568×320 — xác nhận lại); (c) khi đi bộ trong Đêm, thanh đồng hồ Đêm nằm giữa màn đè lên phụ đề phía trên cần điều khiển (ảnh scratchpad tt-qa/e4.png).
- Cấu trúc tệp: không tệp tay viết nào vượt số dòng (JS/CSS ≤400, HTML ≤300) nhưng 210 dòng >200 ký tự trong 70 tệp (nhiều nhất nguon/index.html 28, tt-night-i18n.js 15, tt-i18n.js 14, tt-night-why/tt-audio-zones/tt-night-fx/tt-night-director ~7–8): chủ yếu chuỗi i18n và mô tả; cần ngắt dòng.
- Dữ liệu: check-data ✓ (68 địa điểm, 16 mốc), check-i18n ✓ (0 cảnh báo), gen-shell (144 tệp, 2,28 MB) đã chạy lại, build.js + check-sitemap ✓ (dist/titanic 10 MB, không có models/_candidates; footer trang SEO vi có liên kết /gop-y/ nhưng không có nút Góp ý nổi).
- Dung lượng: landing/titanic không tính _candidates/_work = 10,6 MB (models 4,5 / audio 3,4 / img 1,2 / lib 0,17 / data 0,16); không ảnh >300 KB, không glb >3 MB (lớn nhất hull-near 2,1 MB).

## Việc còn lại / ghi chú
- Ảnh thẻ "Cầu thang lớn" (trang chủ) chụp từ `?walkdbg=grand-staircase`: sàn có mặt nước xanh hai bên (nếu đó là lỗi dựng thì chụp lại bằng `ONLY=extra node scripts/titanic/shots.js`).
- Nút "Khám phá 3D" ở trang en dẫn `/titanic/?lang=en` nhưng ứng dụng chưa đọc `?lang` (chọn ngôn ngữ trong Cài đặt, lưu `tt-set.lang`): nên cho `tt-i18n.js` nhận `?lang=en` (việc của agent js).
- Còn `check-i18n.js` 4 cảnh báo chuỗi cứng (tt-cine-title, tt-hub-zones, tt-night-cine) — của agent js.
- Số liệu mới trong nội dung (n mốc, độ sâu…) phải đổi ở data/*.json rồi chạy lại build-seo.js + sửa tay con số ở trang chủ/trang Mới (269 m, 16 mốc, 3.800 m).

## Danh sách thay đổi cần cho DEPLOY (Opus làm)
1. Bump `CACHE` trong `sw.js` (hiện `np-shell-v1055`) — đã thêm đoạn tải `/titanic/shell.json` vào `precache`.
2. Chạy lại: `node scripts/titanic/gen-shell.js && node scripts/titanic/build-seo.js` (nếu js/data đổi sau T8), `node scripts/build-footer.js && node scripts/build-nav-shell.js`.
3. `node scripts/build.js` rồi `node scripts/check-sitemap.js` (✓ sitemap sạch).
4. Tệp đổi ngoài titanic: `landing/index.html`, `landing/en/index.html`, `landing/lp/home-worlds.css`, `landing/lp/img/worlds/titanic.webp`, `landing/lp/img/titanic/*`, `landing/shared-nav/{nav-data.json,nav-data.js,np-nav-search.js,np-nav-find.js}`, `landing/moi/launches.json` + `landing/moi/img/*titanic*`, `landing/robots.txt`, `scripts/build.js`, `sw.js`.
5. Cloudflare/R2: nếu muốn nhẹ dist, mp3 Titanic (3,3 MB) có thể lên R2 sau; hiện vẫn đóng trong dist.

## Ảnh chuẩn & shot-ref
- Ảnh chuẩn 1912 + `docs/titanic-ref/angles.json` ([{zone, ref, view, fov, key[], cam}]). `cam` = "x,y,z,yaw,pitch[,fov]" (toạ độ tàu, y = cao mắt, độ; yaw 0 nhìn về mũi, 90 = +z).
- Trang debug: `/titanic/?walkdbg=<khu>&refcam=x,y,z,yaw,pitch,fov&refshot=1` (tt-refcam.js; refshot ẩn HUD; chỉ có tác dụng khi có walkdbg).
- Dò góc: `NODE_PATH=<puppeteer-core> node scripts/titanic/shot-ref.js --probe <khu>` -> `docs/titanic-ref/cmp/probe-<khu>.jpg` (6 góc, toạ độ in trên ảnh; `PROBE_AT="x,y,z"` đổi điểm).
- Ghép so sánh: `ONLY=<khu,...> node scripts/titanic/shot-ref.js [--hq]` -> `docs/titanic-ref/cmp/<khu>.jpg` (trái 1912, phải 3D). Cần server dev (BASE, mặc định localhost:3411).
