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

## Việc mới xếp hàng: BẢN ĐỒ Tin học (user 2026-12-19: "làm dạng map, màn Lab hiện tại nhìn chán")
Màn Lab hiện tại = vật thể (laptop) ở giữa + 6–7 vòng tròn số quanh. Đổi thành BẢN ĐỒ hành trình:
- Phone (≤600px, 1 màn 375×553 không cuộn trang): đường mòn zigzag chữ S nối các chủ đề (nút luân phiên trái/phải), mỗi nút = vật thể 3D isometric nhỏ phát sáng của chủ đề (th-objects.js) + nhãn chip, đoạn đường đã đi tô sáng, nút hiện tại có linh vật đứng + nhấp nháy, nút xong có sao, chạm nút → zoom vào bàn chủ đề (#tN) như cũ.
- Web/iPad: bản đồ rộng hơn (đảo/vùng, đường uốn ngang), minh hoạ lớn hơn; nền địa hình sáng/tối (sáng: đồi/đảo; tối: thành phố lưới neon), mỗi chủ đề một vùng tô sắc nhẹ (dùng token vai trò th-color khi agent màu xong).
- Bàn chủ đề (#tN, các bài là bộ phận quanh vật): bước 2 làm dạng đoạn đường các điểm dừng bài.
- File: engine/js/th-lab.js, th-lab-pos.js, th-objects.js, css/th-lab.css, th-iso.css (tệp lab, không ai khác sửa); tệp mới js/th-map-*.js, css/th-map.css (nhớ đăng ký build-tinhoc.js). Mobile docs bắt buộc, chữ không một màu, nút hết chỗ chỉ icon, check-fs-squeeze fs1–4. Giao sau khi các agent đang chạy (flow, varroom, engine, màu) xong, tối đa 3 agent song song.

### Chốt chủ đề bản đồ (user 2026-12-19: "lấy hệ mặt trời vũ trụ làm thấy hợp lý")
BẢN ĐỒ = HÀNH TRÌNH TRONG VŨ TRỤ: mỗi chủ đề = 1 hành tinh/thiên thể (hình SVG tự vẽ, gradient + quầng sáng, vòng/vệ tinh khác nhau để mỗi chủ đề nhận ra ngay), đường bay đứt nét phát sáng nối theo thứ tự từ Trái Đất (chủ đề 1) ra xa; linh vật Bit đội tai nghe ngồi trong tàu/phi hành gia đứng trên hành tinh hiện tại; hành tinh đã xong có sao + vệ tinh sáng, sao băng/ trạm vũ trụ trang trí. Tối: bầu trời sao + tinh vân neon. Sáng: bình minh vũ trụ pastel (không đen), sao lấp lánh nhạt. Phone: đường bay chữ S dọc, hành tinh luân phiên trái/phải, to dần; web/iPad: quỹ đạo elip quanh Mặt trời trung tâm (Tin học) hoặc đường bay uốn ngang. Tên hành tinh gắn nội dung chủ đề (vd "Dữ liệu", "Mạng") không dùng tên thiên văn thật trên nhãn chính; nhãn chip + số chủ đề. Chạm hành tinh → zoom vào bàn chủ đề (#tN) như cũ; bàn chủ đề = vệ tinh/trạm quanh hành tinh, mỗi bài một vệ tinh. Tôn trọng reduced-motion (không quay/bay), fs lớn đổi bố cục dọc.

## Cập nhật tiếp
- Đã commit: Đợt 2 (48df195f), icon tab + phóng widget màn rộng (588bc5a5), màu vai trò (ab1e3850), varroom b17,b18 (đợt 3B). Đang chạy: flow (b05,b16,b19,b20,b21), BẢN ĐỒ hệ mặt trời (dmap/).
- Còn: Đợt 4 (story, cells skin, b04, b22–b34), Đợt L (learn cho b03,b04,b11–b14,b16,b19–b34 còn thiếu), widget phóng to cho wire/vecedit cần thử tay trên iPad, tô sắc --z-* cho widget mới (netsim/assemble...), cổng cuối + bump sw + push + deploy.

## TRẠNG THÁI KHI HẾT QUOTA (đọc đầu tiên khi chạy lại; user: "bạn tự quyết, mình mệt rồi")
Đã commit tới: cd626cae+ (đợt 2, icon tab, màu vai trò, varroom, nút loa=nhạc, header tự ẩn, tab cuộn ngang, từ khoá chỉ đổi màu, bỏ "Cài đặt khác").
Agent có thể đang dở / đã xong nhưng chưa duyệt (kiểm `git status`, `git diff --stat`):
- flow (b05,b16,b19,b20,b21): widgets/flow.js, th-w-flow.css, bài, learn b05/b16/b19/b20/b21; ảnh d3a/
- BẢN ĐỒ hệ mặt trời (Lab + bàn chủ đề): th-lab*.js, th-map-*.js, th-map.css...; ảnh dmap/. Yêu cầu user đã gửi agent (a837e20aa1d0d9a66): hành tinh thật chân thật (texture, vành Sao Thổ, Mặt Trời corona), ZOOM/kéo/nút ±, XOAY góc nhìn quanh Mặt Trời + nghiêng + màn ngang, bàn chủ đề = hành tinh TO bên TRÁI + thẻ bài bên PHẢI (nhãn đủ chữ không cắt), bố trí lại cho cân đối, line/quỹ đạo rất mờ hoặc bỏ (không rối), nút loa → nhạc, 3 nút góc cùng họ giao diện, tên chủ đề to + tên hành tinh nhỏ, nền sáng dịu. Cần thêm tên tệp mới (js/th-map-*.js, css/th-map.css) vào scripts/ngoaingu/build-tinhoc.js nếu agent báo.
- story (b04,b29,b30): widgets/story.js, th-w-story.css, learn b04/b29/b30; ảnh d4a/
Khi chạy lại: nếu agent chết giữa chừng → giao lại Sonnet (SendMessage vào agentId cũ hoặc Agent mới, brief ngắn, đọc file đang dở). Duyệt ảnh, chạy check phạm vi sửa, commit từng phần.
Việc còn lại sau đó (thứ tự): 
1) Đợt 4 phần còn: skin `cells` (toa tàu/chuỗi hạt) + b22–b25; b26,b27,b28,b31,b32,b33,b34 (dữ liệu, dùng widget đã xây: varroom, flow, story...).
2) Đợt L: bước Học (learn 4 thẻ + 4 hình) cho bài còn thiếu: b03,b11,b12,b13,b14,b16,b19–b28,b31–b34 (b01,b02,b06–b10,b15,b17,b18,b09 đã có; flow/story agent tự làm phần của họ).
3) Tô sắc --z-* cho widget mới (netsim/assemble/...) nếu thấy đơn điệu; kiểm iPad thật cho wire/vecedit phóng to.
4) Cổng cuối (check-tinhoc-config/lessons, contrast, fs-squeeze, mobile-layout, ảnh toàn lớp), bump sw.js, commit + push + deploy (user đã duyệt, không hỏi lại).
5) Sau lớp 10: báo user; các lớp khác để user quyết.
Giới hạn: ≤3 agent song song, output gọn, chỉ kiểm phạm vi sửa.

## Cập nhật: BẢN ĐỒ hệ Mặt Trời XONG + commit (agent a837e20aa1d0d9a66)
Việc dở của bản đồ: màn ngang 812×375 bản đồ nằm dưới nếp gập (.th-app min-height 460 trong th-base.css); chip chật khi bấm xoay trên phone; backdrop-filter chưa thử iPhone thật; chỉ lớp 10 có chủ đề (lớp khác topics rỗng); dọn mã chết .th-floor/.th-obj/.th-bbox trong th-list/th-motion/th-pro/th-dark. Yêu cầu user "nền cảnh vệ tinh màu pro hơn" đã gửi agent: kiểm ảnh dmap/ xem đã đạt chưa (nền navy/indigo êm, thẻ kính mờ); chưa đạt thì giao lại.

## 18:10 19/12: flow + bản đồ + story đã commit (e2ae2934, 8ec4bfd4, story commit mới nhất). Đang chạy lại sau reset: cells+b22–b25 (agent a8dc0d23730ea8fe0), b26–b28,b31–b34 (agent a4a8fddf7cfdee63d). Việc dở: b29 check-mobile-layout: thẻ kiến thức popup .th-kcard sau khi trả lời đúng làm trang cuộn ~52px (kiểm ở cổng cuối, có thể là component chung); learn cho b03,b11,b12,b13,b14; chạy lại cổng cho b20,b21; cổng cuối + sw + push + deploy.
