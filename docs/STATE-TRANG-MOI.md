# Trang Mới v2 (/moi/, /en/moi/) — plan docs/PLAN-TRANG-MOI-V2.md, worktree game-moi, nhánh trang-moi (chưa commit)

Dựng: `SITE_TARGET=hub DIST_DIR=<thư mục> node scripts/build.js`
Xem thử: `python3 -m http.server 8127 --bind 127.0.0.1 --directory <thư mục>` rồi mở http://127.0.0.1:8127/moi/ và /en/moi/
Ảnh ngang: `NODE_PATH=<puppeteer-core+sharp> node scripts/cozygame/shots-moi.js --wide [id,...]` (cảnh: scripts/moi/shot-scenes.js)
Kiểm: `NODE_PATH=... node scripts/cozygame/check-moi.js [--quick] [--shots=<dir>]`

- [x] 1. Tách bộ sinh: scripts/build-moi.js + scripts/moi/{data,text,parts,shell,list,detail,seo}.js
- [x] 2. Khung chung: menu chung, chân trang chung (build-footer.js export build), theme 3 kiểu, moi-detail.css cho trang riêng (M3 sẽ thiết kế lại)
- [x] 3. Ảnh ngang landing/moi/img/wide/ + trường `wide`; `cat: learn` cho 2 mục Ngoại Ngữ
- [x] 4. Hero + dải chọn, bento, dòng thời gian + lọc; CSS landing/lp/moi-{base,hero,bento,timeline}.css, moi.js
- [x] 5. Chữ + SEO
- [x] Kiểm 24/12: check-moi còn 3 lỗi dữ liệu có sẵn (17 mục > 16; rubik body 6 câu); contrast + tương phản điểm ảnh đạt; mobile-layout chỉ "trang-cuộn" (trang dài, chủ ý)
- [ ] USER XEM bảng ảnh: scratchpad moi2/bang-desktop.jpg, bang-mobile.jpg; sau đó M3 (trang riêng)
