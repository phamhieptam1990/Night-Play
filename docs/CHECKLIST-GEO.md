# Checklist GEO/SEO nightplay.vn (bắt đầu 2026-12-10)
Nguyên tắc: chỉ viết điều đúng sự thật về sản phẩm; không deploy khi chưa được bảo.
- [x] 1. Câu định vị thống nhất (layout org description, trang chủ VI/EN, trang Ngoại Ngữ, giới thiệu sản phẩm)
- [x] 2. Schema: EducationalOrganization (org) + SoftwareApplication/WebApplication cho Học Vui Ngoại Ngữ
- [x] 3. Năm bài mới: học tiếng Anh miễn phí / luyện nghe / luyện phát âm / tiếng Nhật miễn phí / tiếng Hàn miễn phí
- [x] 4. Mục lục bài viết + sitemap có bài mới; build + kiểm
- [x] 5. Đo nguồn truy cập từ AI (nhóm thô: chatgpt/perplexity/gemini/google/khác), cập nhật chính sách bảo mật nếu cần
- [ ] 6. Việc của chủ site (không làm bằng code): Search Console, Bing Webmaster, Reddit/Facebook/Product Hunt, bài đánh giá độc lập

Ghi chú 2026-12-10: mục 1–5 đã làm xong trong cây làm việc, CHƯA commit/deploy (chờ user nói "deploy", bump sw.js → v976). Sau deploy: trình sitemap lên Search Console/Bing, đo `admin` dòng "Lượt mở trang đến từ AI/tìm kiếm".

## Bổ sung 2026-12-10 (theo 4 trang hướng dẫn Google user gửi)
- [x] Favicon (ico + PNG 48/192 + SVG Mochi nền cam; Google Search không hỗ trợ SVG) — đã deploy v978
- [x] Sitemap ảnh: scripts/seo-images.js (gọi từ build.js), gom <img> có alt, ảnh nội bộ; 187 ảnh
- [x] Tên site: WebSite name "Play Hub" + alternateName ["Nightplay","nightplay.vn"] (home VI/EN, khung bài viết, seo-pages)
- [x] Snippet: không có nosnippet/max-snippet chặn; thêm robots max-snippet:-1, max-image-preview:large cho trang chủ + khung bài viết (chưa deploy)
- [ ] Chủ site: Search Console → Kiểm tra URL trang chủ → Yêu cầu lập chỉ mục; nộp lại sitemap

## Đợt 13 bài mới 2026-12-23 (theo "page bài viết sao ít quá")
Dữ liệu: scripts/seo-content/articles-geo-2.js (gộp articles-vutru.js, articles-titanic.js, articles-hoc.js, articles-extra.js); đăng ký bằng 1 dòng trong gen.js. Số liệu sản phẩm đọc từ bodies.json, titanic/data/*.json; nhật thực tính bằng astronomy-engine.
- [x] Vũ Trụ: he-mat-troi-co-bao-nhieu-hanh-tinh, hanh-tinh-lun-la-gi-sao-diem-vuong, nhat-thuc-toan-phan-2-8-2027-co-thay-o-viet-nam-khong, sao-hoa-trong-nhu-the-nao, cuc-quang-la-gi-vi-sao-viet-nam-khong-thay
- [x] Titanic: tau-titanic-chim-nhu-the-nao-dong-thoi-gian, vi-sao-titanic-chim-du-khong-the-chim, tau-carpathia-cuu-705-nguoi-titanic, xac-tau-titanic-hom-nay-o-do-sau-3800-m
- [x] Rubik: khoi-rubik-3x3-co-bao-nhieu-cach-xep-so-than (dẫn link 4 trang /rubik/ SEO có sẵn, không trùng)
- [x] Học Vui: be-lop-1-hoc-toan-gi-chuong-trinh-gdpt-2018, cho-be-hoc-tieng-anh-lop-1-5-tai-nha-khong-can-gia-su, hen-gio-hoc-cho-be-bao-lau-la-du
- [x] Kiểm: JSON-LD parse được, liên kết nội bộ 200, check-contrast 390 sáng+tối đạt (2 bài mẫu), sitemap +13
- [ ] Chưa làm: bài Tin học lớp 3 (lop-3/config.js còn "sắp có"); bản tiếng Anh (khung bài chỉ vi); chủ site/biên tập viên đối chiếu lại các số liệu nhật thực, chương trình lớp 1 với nguồn chính thức
