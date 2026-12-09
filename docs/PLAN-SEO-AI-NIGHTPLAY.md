# SEO + AI discovery cho Nightplay (6 việc)

| # | Việc | Trạng thái |
|---|------|------------|
| 1 | Cho OAI-SearchBot truy cập | ✅ đã có trong landing/robots.txt (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot… Allow; bot huấn luyện bị chặn) |
| 2 | SEO Google | ✅ canonical + hreflang + og + sitemap cho trang mới; scripts/seo-pages.js và scripts/ngoaingu/seo.js lo phần còn lại. CÒN: người chủ site xác minh Google Search Console + nộp sitemap.xml |
| 3 | Bài chuyên sâu | ✅ 3 bài ở /bai-viet/ (JLPT/TOPIK theo cấp, luyện nói với giáo viên AI, game ngắn cho bé). Thêm bài: sửa scripts/seo-content/articles.js rồi `node scripts/seo-content/gen.js` |
| 4 | Schema | ✅ Organization + WebSite (mọi trang mới), Article (bài viết), FAQPage, BreadcrumbList, CollectionPage, ItemList/WebApplication (trang sản phẩm) |
| 5 | Trang giới thiệu sản phẩm | ✅ /san-pham/ và /en/products/: đối tượng, tính năng, giá, FAQ |
| 6 | Liên kết + thương hiệu | ⏳ nội bộ xong (chân trang landing VI/EN, mục lục bài viết). CÒN (làm tay, ngoài site): hồ sơ Facebook/YouTube/TikTok/LinkedIn dùng cùng tên "Play Hub" + link nightplay.vn rồi thêm vào `sameAs` của Organization (layout.js/ landing index); đăng bài trên diễn đàn phụ huynh/học tiếng Nhật-Hàn kèm link; gửi site cho thư mục giáo dục |

Sinh trang: `node scripts/seo-content/gen.js` (ghi vào landing/, cập nhật landing/sitemap.xml).
