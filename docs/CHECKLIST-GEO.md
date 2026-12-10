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
