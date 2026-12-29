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
- [x] USER duyệt M1+M2 (commit 0eaeace8)
- [x] Sửa sau duyệt: ảnh ghép Trung tâm Ngoại Ngữ (scripts/moi/art-ngoai-ngu.js), lớp tối chỉ dưới chữ, hero fs3/4 đủ chữ, hàng thời gian điện thoại gọn (nút 44px), ẩn nút góp ý < 1280, rubik body 4 câu, trần 16 -> 40 (chỉ là chặn phình dữ liệu của bố cục cũ)
- [x] M3 trang riêng (scripts/moi/detail.js + moi-detail.css)
- [x] M4 clip hero (scripts/moi/clips.js, cần FFMPEG; landing/moi/clip/), chuyển cảnh, "mới từ lần ghé trước" (landing/lp/moi-fx.js)
- [x] M5: check-moi xanh; contrast 375/390 fs1+fs4 đạt; mobile-layout chỉ "trang-cuộn"; tải đầu điện thoại 513 KB; LCP = ảnh hero
- [x] check-moi/clips tự xoá thư mục tạm của chính nó (cả khi SIGINT)
- [ ] USER XEM: scratchpad moi2/cuoi-desktop.jpg, cuoi-mobile.jpg, cuoi-rieng.jpg. Chưa commit, chưa deploy
- Chưa: trang riêng chưa có "3 ý chính kèm ảnh" (mới là thẻ chữ); chưa thử máy thật/Safari; fs4 375x553 nút hero/trang riêng nằm sau thanh đáy ở màn đầu (cuộn là thấy)

## 29/12: trang Mới thuộc trang chủ (nhánh moi-phude)
- "Mới" là mục menu cấp trang chủ (không còn trong Game); /moi/ sáng mục Mới. URL giữ nguyên.
- Trang chủ có khối "Mới ra mắt" 4 mục (mỗi loại một mục mới nhất): `scripts/moi/home.js` + `landing/lp/home-new.css`, điền giữa `<!--moi-home:start/end-->` lúc build và ở server dev. Không sửa tay.
