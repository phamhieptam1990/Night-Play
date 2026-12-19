# Trạng thái: Tin học lớp 10 — bước Học + hình + widget mới (cập nhật 2026-12-19)

Đọc theo thứ tự: docs/CHECKLIST-TINHOC-HOC-LY-THUYET.md (quyết định user), docs/PLAN-TINHOC-LOP10-WIDGET-MOI.md (kế hoạch 4 đợt).

Quyết định user: Claude tự duyệt, làm liên tục tới khi xong, không hỏi lại. Phạm vi: CẢ lớp 10 (34 bài). Kết thúc: commit + push + deploy (bump sw.js), kiểm cổng trước deploy. Chữ không một màu (từ khoá nhấn). Nút hết chỗ thì chỉ icon. Phone 1 màn, web/iPad full màn hình.

## Đã xong (đã commit cục bộ, CHƯA push/deploy)
- b01: bước Học 4 thẻ + hình + icon + hình máy ống xử lí (commit a1260eef)
- Đợt 0: nền chung 8 widget (stub), TH.kw, .thw-dock/.thw-slot/.thw-heart, 40 icon (commit 03eea144)
- Khung bài full màn hình web/iPad; ← lên cấp cha; 3 thẻ gợi ý trong khung.

## Đang chạy khi hết quota (Đợt 1) — kiểm git status/diff để biết agent nào xong
- A: XONG (đã duyệt ảnh, CHƯA commit): skin sortmatch + quiz-pick + b12, b14. Việc dở nhỏ: skin chat/feed/code của quiz-pick chưa thử trên bài nào; skin shelf/drawer/city/lane/funnel/layer/desk/roles chưa chụp thử; bin chưa có hình 'đầy dần' thật; 8 dòng >200 ký tự
- B: widget wire + b03, b11, b13 (ảnh d1b/)
- C: XONG (đã duyệt ảnh, CHƯA commit): widget catch + b01 (tab catch), b02, b09 (+learn); đã sửa WCSS catch→th-w-catch và build lại lop-10
Ảnh: /private/tmp/claude-501/s/810596638602/scratchpad/d1a|d1b|d1c (có thể mất; chụp lại bằng puppeteer-core nếu cần).

## Việc tiếp theo
1. Xem git status; agent nào chưa xong/chưa có kết quả thì giao lại Sonnet brief ngắn (đọc plan + file đã sửa dở). Thêm css/th-w-catch.css vào build-tinhoc.js, chạy build lop-10.
2. Duyệt Đợt 1 bằng ảnh thật (phone 375×553 fs1/fs4 sáng+tối, 820, 1280), commit.
3. Đợt 2 (assemble, netsim, slidefx), Đợt 3 (flow, varroom), Đợt 4 (story, cells skin, bài còn lại) theo plan mục 4; ≤3 agent song song, mỗi agent tệp riêng.
4. Cuối: mục tài liệu TINHOC-WIDGETS.md, chạy cổng (check-tinhoc-config/lessons, contrast, fs-squeeze, check-inclusive), bump sw.js, commit + push + deploy.
Lưu ý: check-inclusive quét server :3000 của nó, kết quả chỉ tham khảo; tệp ảnh .png lẻ không commit.

## Cập nhật sau Đợt 1 (đã commit)
- Đợt 1 XONG + đã commit (A, B, C đều đạt). B: widget wire + b03, b11, b13.
- Việc dở gom lại làm ở "Đợt L" (sau các đợt widget hoặc song song nếu rảnh agent): 
  1. Bước Học (learn 4 thẻ + 4 hình SVG) còn thiếu ở b03, b11, b12, b13, b14 và cả các bài b04–b08, b10, b15–b34 (đã có: b01, b02, b09). Mỗi bài: script sinh hình kiểu scripts/ngoaingu/gen-tinhoc-learn-img*.js.
  2. Hàng tab có icon: th-play.js chỉ hiển thị t.label; thêm hỗ trợ `icon` cho tab (nút hết chỗ thì chỉ icon).
  3. Skin quiz-pick chat/feed/code và các skin nhóm sortmatch chưa thử trên bài (dùng ở đợt sau).
- Sau Đợt 4: ghi TINHOC-WIDGETS.md, cổng cuối, bump sw.js, commit+push+deploy.

## Đợt 2 đang chạy (giao sau commit f4c031ce)
- assemble + b07, b15 (+learn) → ảnh d2a/
- netsim + b08, b10 (+learn) → ảnh d2b/
- slidefx + b06 (+learn), đoạn dán b15 trong báo cáo → ảnh d2c/
Khi xong: duyệt ảnh, ghép đoạn slidefx vào b15, commit; rồi hỗ trợ `icon` cho tab (th-play.js), Đợt 3 (flow, varroom), Đợt 4, Đợt L (learn các bài còn thiếu), cổng cuối, deploy.

## Cập nhật (cùng ngày)
- Đã commit: tab 1 hàng cuộn ngang, header tự ẩn trong bài (web/iPad), từ khoá chỉ đổi màu (không gạch chân/nền), nút loa = nhạc tập trung (th-music.js; giọng máy tiếng Việt khó nghe).
- Đợt 2: assemble (b07,b15) và netsim (b08,b10) XONG, đã duyệt ảnh, CHƯA commit; slidefx (b06) còn chạy → khi xong ghép đoạn slidefx vào b15, commit.
- Việc cần làm sau: iPad/web widget còn nhỏ trong khung lớn (vd assemble b15 ở 820: nhiều khoảng trống dưới) → ở >=700px cho widget phóng to/căn giữa; hỗ trợ `icon` cho tab; giọng đọc còn ở lời linh vật (hỏi user có muốn bỏ).
