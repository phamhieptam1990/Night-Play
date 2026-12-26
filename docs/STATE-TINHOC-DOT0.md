# Đợt 0: rút bộ phận dùng chung vào landing/tinhoc/luot/core/

## LÀM TIẾP TỪ ĐÂY
- XONG cả 6 bước và cổng kiểm. CHƯA commit (chờ duyệt). API và khung bài mới: TINHOC-CORE-KIT.md.
- Ảnh trước/sau 375x553 và 1024x768 (giảm chuyển động): b03, b09, b20 lệch 0.00%; b05 lệch tối đa 0.06%.
- Đã chạy: check-py, test-py; walk b03/b09/b20 ở 375x553 và 1024x768 (b09 thêm fs4), walk b05 375x553;
  extra b03/b05/b09/b20; sotay b03/b05 (375), b09/b20 (390x844); perf b05 60 fps.
- Có sẵn từ trước (bản gốc cũng vậy): walk.js(b05) ghi errs "reqfail blob/hash"; perf.js lỗi khi ghi ảnh vào thư mục phiên cũ.
- Chưa kiểm: máy thật iPhone/iPad, nghe tiếng b09; core/flow chỉ thử bằng trang b20 (chưa bài nào dùng).

## Mốc
- [x] 1 core/code.js + code.css
- [x] 2 b20 dùng core/py.js, xoá b20/py.js
- [x] 3 core/story.js, story.css, story-audio.js
- [x] 4 core/kit-nha-may.js
- [x] 5 core/garden*.js, core/flow.js
- [x] 6 docs/TINHOC-CORE-KIT.md
- [x] 7 cổng kiểm, so ảnh, fps
