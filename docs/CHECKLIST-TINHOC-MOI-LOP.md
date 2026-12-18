# Checklist Tin học mọi lớp (kế hoạch: docs/PLAN-TINHOC-MOI-LOP.md)

Tiên quyết
- [ ] Agent khung Tin học 10 xong, chụp ảnh nền chuẩn (Lab, #t1, #b01, #b04, #b13; fs1-4, sáng/tối)

Refactor
- [ ] R1 Chuyển thư mục sang `tin-hoc/engine` + `lop-10`; URL mới chạy, 0 lỗi console
- [ ] R1 `/ngoaingu/tin-hoc-10/` 301 sang lớp 10; `/tinhoc10`, `/tinhoc`, `/tinhoc<N>` đúng
- [ ] R2 `TH10` -> `TH` (alias tạm); store `th-*` đọc khóa cũ `th10-*`; tiến độ theo lớp
- [ ] R2 Thử localStorage cũ: giữ tiến độ + linh vật
- [ ] R3 `lop-10/config.js` + `TH.registerClass/loadClass`; `th-data.js` còn hàm nạp
- [ ] R3 `scripts/ngoaingu/check-tinhoc-config.js` + mẫu `_template-config.js`
- [ ] R4 `build-tinhoc.js [lớp|all]`; tải widget/CSS theo `config.widgets`
- [ ] R4 sitemap, `_redirects`, `shell.json`, sw.js cập nhật; curl dist đúng
- [ ] R5 Cổng chọn lớp 1 màn hình mobile; fs1-4 sáng/tối đạt; inclusive P1:0 P2:0
- [ ] R6 `th-age.js` + `th-age-{kid,mid,teen}.css`; token hóa component chung
- [ ] R6 Công tắc "Giao diện" ở menu Tôi; lớp 10 không đổi
- [ ] R7 `th-lab-pos.js` POS_BY_N (3..8); ảnh Lab N=3,4,5,6,8 ổn ở fs1 và fs4
- [ ] R8 Persona tách khỏi `topic`; `topics[i].mascot`; đổi tên `th-personas.js`
- [ ] R9 Hợp đồng widget `mount/destroy`; docs/TINHOC-WIDGETS.md; 7 widget chuyển xong
- [ ] R10a sortmatch, quiz-pick
- [ ] R10b keyboard, mouse, maze
- [ ] R10c blocks, flow
- [ ] R10d sheet, doc, slides
- [ ] R10e pyrun, trace
- [ ] R10f net, search, safety
- [ ] R10g html, web, sql
- [ ] R11 Đổi tên docs (FORMAT, STYLE-PRO, notes lop10); thêm dòng vào CLAUDE.md; grep không còn tham chiếu hỏng
- [ ] R12 Lớp mẫu thứ hai làm xuyên suốt (3 bài) chứng minh khung

Từng lớp (sao chép khối này cho mỗi lớp N = 3..12)
- [ ] Lớp N: có SGK, OCR (ocr.swift) xong, đối chiếu mục lục
- [ ] Lớp N: Haiku tóm tắt `docs/tinhoc-notes/lop<N>/` (không chép nguyên văn)
- [ ] Lớp N: `lop-N/config.js` (schema) qua check config
- [ ] Lớp N: widget cần có (mục 4.4)
- [ ] Lớp N: 3 bài mẫu -> chốt phong cách -> viết hết bài, cập nhật READY
- [ ] Lớp N: build + cổng kiểm (fs-squeeze, inclusive, contrast, mobile, 3 hồ sơ tuổi, tự nhìn ảnh)
- [ ] Lớp N: SEO/sitemap/trang Mới/sw; chân trang ghi nguồn tham khảo
