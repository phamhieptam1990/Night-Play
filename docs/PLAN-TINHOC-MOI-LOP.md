# Kế hoạch Tin học cho MỌI LỚP (3 → 12), khung dùng chung

Trạng thái: THIẾT KẾ, chưa refactor. Chỉ làm sau khi agent khung Tin học 10 hiện tại xong (xem docs/CHECKLIST-TINHOC10.md). Việc theo dõi: docs/CHECKLIST-TINHOC-MOI-LOP.md.
Nguồn chương trình: Chương trình GDPT 2018 môn Tin học / Tin học và Công nghệ; SGK Kết nối tri thức với cuộc sống. Mọi gợi ý bài/widget dưới đây là hiểu biết chung, PHẢI đối chiếu mục lục SGK thật (OCR) khi làm từng lớp.

## 0. Nguyên tắc
- Một ENGINE, nhiều DỮ LIỆU LỚP. Thêm lớp = thêm thư mục dữ liệu + (nếu cần) widget mới; không sửa engine.
- Quy tắc CLAUDE.md giữ nguyên: JS/CSS <= 400 dòng, HTML <= 300, mobile 1 màn hình (docs/MOBILE-LAYOUT-RULES.md, MOBILE-STYLE-V3.md, MOBILE-AGENT-GATE.md), bị nén thì ĐỔI LAYOUT (docs/TINHOC10-STYLE-PRO.md), Inclusive §6.
- Không chép nguyên văn SGK: diễn đạt lại, hình tự vẽ.
- Không đổi nhánh; chỉ làm trên nhánh `tin-hoc`.

## 1. Cấu trúc thư mục và URL

### 1.1 Thư mục đích
```
landing/tinhoc/
  index.html                  cổng chọn lớp (sinh)
  engine/                     DÙNG CHUNG (chuyển từ tin-hoc-10/{css,js,widgets,img})
    css/  th-base, th-lab, th-play, th-pro, th-open, th-fx, th-iso, th-motion, th-ui, th-dark, th-big, th-w-*.css
          th-age-kid.css  th-age-mid.css  th-age-teen.css   (MỚI, xem mục 2)
    js/   th-core, th-data (đổi: nạp cấu hình lớp), th-progress, th-fx, th-sfx, th-motion, th-infos, th-intro,
          th-objects, th-lab, th-open, th-play, th-app, th-persona, th-age (MỚI), th-icons
    widgets/  pipe, units, bits, divide2, binadd, shapes, star, ... (widget mới thêm vào đây)
    img/  fluent, tabler, hex.svg, NOTICE.md
  lop-3/ lop-4/ ... lop-12/   DỮ LIỆU TỪNG LỚP
    config.js                 cấu hình lớp (schema mục 6)
    lessons/bNN.js            bài (TH.defineLesson)
    img/hero/                 ảnh hero WebP <= 60KB (nếu có)
    index.html                SINH từ build, KHÔNG sửa tay
```
Gợi ý chia lớp-dữ-liệu dùng chung nếu SGK trùng: không; mỗi lớp một thư mục riêng cho đơn giản.

### 1.2 URL
- Cổng chọn lớp: `/tinhoc/`
- Lớp: `/tinhoc/lop-10/` (dùng `lop-<N>`, không để số trần).
- Đường tắt (thêm vào `_redirects` trong scripts/build.js, hiện có `/tinhoc10`): giữ `/tinhoc10` và `/tinhoc10/` -> `/tinhoc/lop-10/` (301); thêm `/tinhoc` -> `/tinhoc/`, và `/tinhoc<N>` -> `/tinhoc/lop-<N>/`.
- Đường cũ `/tinhoc/lop-10/` -> 301 sang `/tinhoc/lop-10/` (giữ vĩnh viễn, link đã chia sẻ).
- canonical/sitemap/og dùng URL mới; `landing/ngoaingu/shell.json` (danh sách trang vỏ) đổi đường dẫn tương ứng.

### 1.3 Trang cổng chọn lớp
- Mobile 1 màn hình, không cuộn: lưới 10 ô lớp (3 → 12) chia 3 nhóm có nhãn: Tiểu học (3-5), THCS (6-9), THPT (10-12). Mỗi ô: số lớp to, vật 3D (Fluent) đại diện, số bài READY/tổng, vòng tiến độ nhỏ. Lớp chưa có bài READY: mờ + "Sắp có", vẫn bấm được vào xem mục lục.
- Linh vật Bit (mặc định) ở góc; lớp đã học gần nhất được "Tiếp tục" nổi lên đầu (đọc `th-last`).
- Nhiều hơn 8 ô mà màn nhỏ/cỡ chữ lớn: đổi layout từ lưới 3 cột sang danh sách nhóm co/giãn (không nén chữ).
- Tự chọn lớp theo tuổi: nếu có hồ sơ độ tuổi (mục 2) và chưa chọn lớp thì gợi ý nhóm tương ứng, không áp đặt.
- Sinh bởi `scripts/ngoaingu/build-tinhoc.js` từ danh sách `engine/classes.js` (id, tên, nhóm, READY count).

### 1.3b Header / footer riêng của Tin học (2026-12-19)
- Sinh bởi `scripts/ngoaingu/th-chrome.js` (`header(o)` / `footer(o)`, build-tinhoc.js gọi; không còn cắt từ trang Ngoại Ngữ). CSS `engine/css/th-chrome.css`, JS `engine/js/th-chrome.js` (bộ chọn lớp `<details class="th-cls">`: Esc/ngoài đóng, mũi tên chuyển).
- Header: thương hiệu "Tin học · Học Vui" + Bit; liên kết Học Vui (/hoc/), Ngoại Ngữ, Chọn lớp; nút "Lớp N ▾" (danh sách lớp 3-12, "Sắp có"); giữ hợp đồng DOM `.top .brand/.ng-links/.tools/#themeBtn` để menu ☰, cỡ chữ, độ tuổi, bạn đồng hành, sheet "Tôi" (JS chung) vẫn chạy; bỏ "Học cùng AI" và nhãn Ngoại Ngữ. Footer: nhóm Tin học / Học Vui / Thông tin, nguồn SGK, huy hiệu BCT, liên kết hiện sẵn (không gom ⋯).
- Mobile (<=600px): header/footer trang web ẩn theo MOBILE-LAYOUT-RULES; liên kết + cài đặt nằm trong sheet "Tôi".

### 1.4 Di chuyển từ tin-hoc-10 hiện tại (an toàn)
Làm theo thứ tự, mỗi bước chạy được và kiểm bằng ảnh:
1. `git mv landing/tinhoc-10/{css,js,widgets,img} landing/tinhoc/engine/`.
2. `git mv landing/tinhoc-10/lessons landing/tinhoc/lop-10/lessons` (b01, b04, b13 + các bài mới).
3. Tách khỏi `js/th-data.js` (TOPICS, READY, lid) sang `lop-10/config.js`; `th-data.js` chỉ còn hàm nạp (`TH.loadClass`).
4. Đổi tên global `window.TH10` -> `window.TH` (giữ alias `window.TH10 = window.TH` trong 1 giai đoạn để lessons cũ chạy). Tệp: toàn bộ js/, widgets/, lessons/.
5. Các tệp có chuỗi `tin-hoc-10` cần đổi: js/th-icons.js, js/th-objects.js, js/th-core.js, lessons/b01,b04,b13.js, index.html, scripts/ngoaingu/build-tinhoc10.js (đổi tên -> build-tinhoc.js, tham số lớp), scripts/ngoaingu/gen-tinhoc10-icons.js, scripts/build.js (`_redirects`), landing/ngoaingu/shell.json. Dùng `grep -rn "tin-hoc-10\|tinhoc10\|TH10"` để rà.
6. Tệp liên quan ngoài thư mục: `landing/ngoaingu/js/th10-personas.js` -> `th-personas.js`; docs đổi tên (giữ tên cũ làm trang chỉ đường): TINHOC10-FORMAT.md -> TINHOC-FORMAT.md, TINHOC10-STYLE-PRO.md -> TINHOC-STYLE-PRO.md, `docs/tinhoc10-notes/` -> `docs/tinhoc-notes/lop10/`.
7. Thêm redirect `/tinhoc/lop-10/` và đường tắt; kiểm tra bằng curl trên bản build `dist/`.
8. sw.js: bump version + cập nhật danh sách precache nếu có đường cũ.

### 1.5 Khóa localStorage th10-* -> th-*
Có hàm đọc khóa mới trước, thiếu thì đọc khóa cũ và chép sang (migration một lần, không xóa khóa cũ trong 1 vòng phát hành rồi dọn sau):
| Cũ | Mới | Ghi chú |
|---|---|---|
| th10-persona | th-persona | dùng chung mọi lớp |
| th10-personas | th-personas | (nếu là danh sách mở khóa) |
| th10-progress | th-progress-lop-<N> | TIẾN ĐỘ THEO LỚP: cũ chép thành `th-progress-lop-10` |
| th10-open-* | th-open-lop-<N>-* | đã xem màn mở đầu chủ đề, theo lớp |
| th10-fx | th-fx | chế độ 3D, chung |
| th10-sfx | th-sfx | âm thanh, chung |
| (mới) | th-age | hồ sơ độ tuổi đã chọn tay (mục 2) |
| (mới) | th-last | lớp/bài mở gần nhất |
Hàm: `TH.store.get(key, legacy)`/`set` trong th-core.js (có try/catch như hiện nay). Cỡ chữ + sáng/tối vẫn dùng khóa chung Ngoại Ngữ.

## 2. Hồ sơ độ tuổi

### 2.1 Cơ chế
age-mode.js hiện chỉ có 2 mức `ng-rp-age` = kid (<13) / teen (13+) cho lọc nội dung Ngoại Ngữ. Tin học cần 3 mức. Quyết định: KHÔNG sửa age-mode.js; Tin học có hồ sơ riêng `data-th-profile` = `kid | mid | teen` đặt lên `<html>` bởi `engine/js/th-age.js`, quyết định theo thứ tự:
1. Lớp đang mở (config.profile): 3-5 -> kid, 6-9 -> mid, 10-12 -> teen. Đây là nguồn chính, KHÔNG phụ thuộc người dùng.
2. `th-age` chỉ dùng để người lớn/phụ huynh ép đổi tạm (ví dụ trẻ lớp 6 muốn giao diện gọn): cho ở menu "Tôi" một công tắc "Giao diện" (Nhỏ / Vừa / Lớn tuổi), mặc định "Theo lớp".
3. Tương thích: nếu `ng-rp-age` = kid (đã chọn ở Ngoại Ngữ) thì lớp THPT vẫn giữ teen (nội dung đúng lớp) nhưng áp lọc từ ngữ thân thiện nếu có; không đổi bố cục.
Ngoài ra đặt `--th-fs-boost` theo hồ sơ; cỡ chữ người dùng (Aa, --ng-fs) vẫn nhân thêm lên trên đó.

### 2.2 Bảng khác biệt
| Mục | kid (lớp 3-5) | mid (6-9) | teen (10-12) |
|---|---|---|---|
| Cỡ chữ cơ sở | +15% (boost 1.15) | +5% | 1.0 |
| Vùng chạm | >= 56px | >= 48px | >= 44px |
| Chữ mỗi màn | tối đa 1 câu ngắn + 1 ý (<= 12 từ/câu) | <= 2 ý | <= 3 ý (như hiện nay) |
| Thẻ huy hiệu (th-infos) | tối đa 2 thẻ, tiêu đề <= 5 chữ | 3 thẻ | 3 thẻ |
| Giọng đọc | TỰ ĐỌC câu của linh vật và đề nhiệm vụ (bật mặc định, có nút tắt) | nút loa bấm để nghe | nút loa bấm để nghe |
| Nhiệm vụ/lượt | 3-4 nhiệm vụ, 1 thao tác chính; gợi ý hiện sau 1 lần sai; không phạt, không trừ | 4-5 nhiệm vụ, gợi ý sau 2 lần sai | 4-6 nhiệm vụ, gợi ý tùy chọn |
| Đề bài | hình/biểu tượng trước chữ; kéo-thả/chạm, KHÔNG gõ chữ dài | chạm + gõ ngắn | gõ code/số/chữ |
| Linh vật | to (khung 96-120px, đứng cạnh hoạt cảnh), nhiều biểu cảm, khen ngay | vừa (72px) | nhỏ gọn (56px) như hiện nay |
| Màu | accent tươi hơn (tăng độ bão hòa +15%, vẫn đạt tương phản), nền sáng mặc định, góc bo lớn | trung gian | tông "pro" hiện tại (kính, neon mềm, tối được ưa) |
| Icon | Fluent 3D màu, to; ít icon đường nét | Fluent + Tabler | Tabler đường nét + Fluent làm hero |
| Âm thanh | vui, "ting" khen to hơn | như hiện nay | như hiện nay |
| Hiệu ứng 3D | mặc định Giảm trên máy yếu như cũ; hạt dữ liệu 0/1 thay bằng hình vui (ngôi sao, bong bóng) | trung gian | 0/1 hạt |
| Từ ngữ | không thuật ngữ trừu tượng, câu hỏi "em" thân mật | thuật ngữ + giải nghĩa 1 dòng | thuật ngữ SGK |
Cài đặt: CSS biến theo `html[data-th-profile=...]` trong 3 tệp th-age-*.css (mỗi tệp << 400 dòng, chỉ ghi đè token --th-fs-boost, --th-tap, --th-radius, --th-mascot-size, --th-accent-sat...). Component dùng token, KHÔNG viết điều kiện theo lớp trong từng chỗ (đúng luật "sửa ở component chung").
Dữ liệu bài có thể cung cấp `kid:{...}` ghi đè ngắn (chữ rút gọn) cho lớp 3-5: `def.kid = {title, fox, tasks[i].t}`; thiếu thì dùng bản chung.

### 2.3 Phòng Lab (cảnh isometric) co giãn
- Hiện: bàn kính hình thoi + 6 vật vị trí lệch (`POS` trong th-lab.js), quay lại lưới 2 cột khi --ng-fs >= 1.15 hoặc khung < 300px.
- Quyết định: `POS` đọc từ cấu hình lớp theo số chủ đề N (`config.topics.length`) qua bảng `POS_BY_N[N]` trong `engine/js/th-lab-pos.js` (tách khỏi th-lab.js cho đủ ngắn). Có sẵn bố cục cho N = 3, 4, 5, 6, 7, 8.
- kid: N thường 3-5 -> ít vật, vật to (x1.35), bàn kính nhỏ hơn, vật cách xa nhau, nhãn tên chủ đề to bên dưới vật; ngưỡng quay về lưới 2 cột nâng lên --ng-fs >= 1.05. mid: N 4-6, x1.15. teen: giữ hiện nay.
- Nếu một lớp có > 6 chủ đề: gộp vào chủ đề "chùm" (mỗi vật = 1 mạch, mở popup chọn chủ đề con), không nhồi vật.

## 3. Linh vật
Quyết định (đơn giản nhất): 6 bạn Tin học DÙNG CHUNG mọi lớp, khóa `th-persona` chung; mặc định Bit (cyber-fox) ở mọi lớp. KHÔNG tạo bạn mặc định theo lớp.
- Hiện 6 bạn gắn `topic: 1..6` của lớp 10 (Bit=máy tính, Lưới=mạng, Hộ Pháp=đạo đức, Hoạ Sĩ=đồ hoạ, Pi=lập trình, La Bàn=hướng nghiệp). Với lớp khác: tách "bạn" khỏi "chủ đề": bỏ `topic` khỏi dữ liệu persona (hoặc xem là gợi ý), thêm `config.topics[i].mascot` = id bạn xuất hiện khi mở chủ đề ĐÓ (bạn "dẫn" chủ đề, không đổi theme toàn trang). Theme toàn trang theo bạn người dùng CHỌN.
- Mapping gợi ý: ho-phap cho an toàn/đạo đức/pháp luật; hoa-si cho đồ họa/thiết kế/trình chiếu/video; lap-trinh cho Scratch/Python/thuật toán; mang cho mạng/Internet/tìm kiếm; huong-nghiep cho hướng nghiệp; cyber-fox cho phần cứng/dữ liệu/mở đầu. Chủ đề lớp nhỏ chưa hợp: dùng cyber-fox.
- Lớp kid hiển thị linh vật lớn hơn nhờ token (mục 2), không cần bản vẽ mới. Nếu sau này muốn thêm bạn (ví dụ bạn bảng tính), thêm theo docs/MASCOT-ART-RULES.md + NGOAINGU-PERSONA-NEON.md, chỉ cần thêm vào danh sách persona, mọi lớp tự có.

## 4. Widget

### 4.1 Cơ chế hiện có
Mỗi widget là một tệp `widgets/<tên>.js` đăng ký vào `TH.widgets[tên]` (bài gọi qua `tabs[i].name`, tham số `tabs[i].params`); CSS riêng `th-w-<nhóm>.css`; danh sách tải trong build (`W = [...]`). Hiện có: pipe (ống xử lí), units (đơn vị đo), bits (công tắc bit), divide2 (chia 2 ra nhị phân), binadd (cộng nhị phân), shapes (đồ họa hình), star (sao/chấm điểm).
Quy ước widget MỚI: (a) một hàm `mount(el, params, api)` trả `{destroy, check?, hint?}`; (b) `api` có `ok()`, `no()`, `say(text)`, `sfx(kind)`, `profile` (kid/mid/teen), `fs` để tự đổi layout; (c) CSS chỉ dùng token (`--accent --panel ...`), vùng chạm theo `--th-tap`; (d) hỗ trợ bàn phím (Tab/Enter/phím mũi tên) và mô tả `aria`; (e) không cuộn, hiện đủ trong 375x553; (f) có tham số `lite:true` cho kid.

### 4.2 Cách thêm widget mới cho lớp khác
1. Kiểm danh mục dưới đây: có widget tương tự thì thêm tham số/preset thay vì viết mới.
2. Tạo `engine/widgets/<tên>.js` + `engine/css/th-w-<nhóm>.css` (<= 400 dòng/tệp; widget lớn tách tệp lõi + tệp giao diện).
3. Thêm tên vào mảng `W` của build + vào bảng tải theo lớp: để tránh tải thừa, mỗi lớp khai `config.widgets = [...]` chỉ tải widget lớp đó dùng.
4. Dùng trong bài: `{ name: "<tên>", label, params, info }`.
5. Chạy cổng (mục 5, bước 8) trên bài mẫu của widget.
6. Ghi vào danh mục dưới (tên, lớp dùng, tham số).

### 4.3 Danh mục widget dùng chung (đích)
| Widget | Mục đích | Trạng thái |
|---|---|---|
| pipe | đầu vào -> xử lí -> đầu ra | có |
| units | đổi đơn vị dữ liệu (B, KB, MB...) | có |
| bits | công tắc bit/nhị phân | có |
| divide2 | chia 2 liên tiếp | có |
| binadd | cộng nhị phân | có |
| shapes | vẽ/ghép hình đồ họa | có |
| star | điểm sao/phần thưởng | có |
| sortmatch | kéo-thả ghép cặp/phân loại (dùng nhiều nhất cho lớp nhỏ) | có (params: bins+items hoặc pairs; chạm/Enter hoặc kéo-thả) |
| quiz-pick | chọn đáp án dạng thẻ/hình | có (params: questions[{q,options[{label,emoji|img,ok}],multi,explain}]) |
| keyboard | bàn phím ảo + bàn tay, tập gõ 10 ngón | có (params: lines, rows; điện thoại: chỉ phím trong bài, bấm trực tiếp, không vẽ tay; máy tính: 2 bàn tay + bàn phím thật) |
| mouse | tập chuột: trỏ, nhấp, nhấp đúp, kéo | có (params: tasks point/click/dblclick/rclick/drag) |
| maze | mê cung/rô-bốt điều khiển bằng mũi tên | có (params: grid S/G/#/*, limit, direct) |
| reveal | danh sách thẻ chạm để xem chi tiết; sự kiện view/all (xem đủ n thẻ) | có (params: items[{t,x,ex?,tag?}], need?) |
| calc | máy tính theo tham số: thanh trượt + ô số, công thức, từng bước, bảng bậc thang | có (params: inputs, outputs[{expr}], steps, tiers) |
| stepguide | thực hành từng bước, mỗi bước có hình SVG khai báo + "Em làm xong" | có (params: steps[{t,x,art?,tip?}]) |
| timeline | dòng thời gian chạm xem; chế độ guess: đoán năm trước | có (params: events[{y,t,x}], guess?, need?) |
| truth | bảng chân trị, cổng lôgic, mạch công tắc nối tiếp/song song, AND/OR/XOR 8 bit, vùng tô p/q | có (params: modes, ops, predict?, bitsA/bitsB) |
| cells | ô có chỉ số (dương/âm) cho list/xâu: đọc chỉ số, IndexError, sửa (gán/append/insert/del/remove), duyệt for có chỉ báo, cắt lát, tìm/in, split/join | có (params: mode, items/text, tools, ops, loop, slice, find, split) |
| color | RGB 3 thanh trượt + mã nhị phân + hex, độ sâu màu (số màu, dung lượng), chuyển màu (gradient) | có (params: tools, start, depth, gradient) |
| vecedit | đồ hoạ vectơ kiểu Inkscape (SVG thuần, chạm + nút to): phóng to bitmap vỡ hạt vs vectơ nét, xếp lớp (Lên/Xuống/Ẩn), đường Bézier có điểm neo (trơn/góc, tay cầm, thêm/xoá), chữ theo đường, xuất PNG theo px | có (params: tools, zoom, layers, nodes, textpath, export) |
| blocks | lập trình khối lệnh kiểu Scratch (kéo thả, chạy mô phỏng) | mới |
| flow | sơ đồ khối/thuật toán (kéo-nối, chạy thử) | mới |
| sheet | bảng tính mô phỏng (ô, công thức SUM/AVERAGE/IF, biểu đồ) | mới |
| doc | soạn thảo mô phỏng (chọn đoạn, in đậm, căn lề, chèn ảnh) | mới |
| slides | trình chiếu mô phỏng (bố cục, hiệu ứng) | mới |
| pyrun | Python mô phỏng: bộ thông dịch tối giản tự viết (engine/js/th-py-*.js, không eval/mạng, giới hạn bước), nút chèn nhanh ( ) [ ] " " : = thụt lề, ô input giả, lỗi tiếng Việt kèm dòng; mobile 2 màn Soạn/Kết quả | có |
| trace | chạy từng dòng: tô dòng, bảng biến (mới/đổi), Bước/Lùi/Chạy/Đặt lại, sửa mã; dùng chung bộ thông dịch pyrun | có |
| net | mạng/sơ đồ gửi gói tin, địa chỉ IP | mới |
| search | thực hành tìm kiếm: từ khóa tốt/xấu, đánh giá nguồn | mới |
| safety | tình huống an toàn mạng: chọn ứng xử | mới |
| sql | bảng dữ liệu/truy vấn đơn giản (lớp 12) | mới |
| html | soạn HTML/CSS xem trước (lớp 12) | mới |
| web | trang web mô phỏng để dựng/nhận biết | mới |

### 4.4 Gợi ý widget theo lớp (CẦN ĐỐI CHIẾU SGK từng lớp)
Dựa trên CT GDPT 2018 (lớp 3-5 chưa nằm trong các bộ SGK chung môn Tin học như THCS/THPT, nay đã có Tin học 3,4,5 Kết nối tri thức; kiểm tra mục lục thật):
- Lớp 3: làm quen máy tính, chuột/bàn phím, thư mục/tệp đơn giản, an toàn khi dùng máy -> mouse, keyboard, sortmatch, quiz-pick, safety.
- Lớp 4: soạn thảo văn bản đơn giản, tệp/thư mục, Internet cơ bản, an toàn mạng -> doc, keyboard, sortmatch, search, safety.
- Lớp 5: trình chiếu, lập trình trực quan (Scratch: sự kiện, lặp, điều kiện) -> slides, blocks, maze, flow(đơn giản).
- Lớp 6: máy tính và cộng đồng, mạng/Internet, thông tin dữ liệu, thuật toán (sơ đồ khối), tìm kiếm -> pipe, units, bits, net, search, flow, doc.
- Lớp 7: phần mềm bảng tính (công thức, hàm, biểu đồ, sắp xếp lọc), đạo đức số, thuật toán/Scratch nâng -> sheet, blocks, flow, safety.
- Lớp 8: trình chiếu/đa phương tiện (ảnh, video), phần mềm soạn thảo nâng cao, cấu trúc điều khiển (Scratch/Python mở đầu), máy tính trong đời sống -> slides, doc, blocks, trace, pyrun(nhẹ).
- Lớp 9: mạng máy tính và Internet, thuật toán, lập trình (Python/Scratch), đồ họa/video, hướng nghiệp -> net, trace, pyrun, shapes, flow.
- Lớp 10 (đang làm): máy tính và xã hội tri thức, mạng, đạo đức số, đồ họa, Python, hướng nghiệp -> pipe, units, bits, divide2, binadd, shapes, trace, pyrun.
- Lớp 11: (theo định hướng Khoa học máy tính / Tin học ứng dụng) hệ điều hành, mạng, bảo mật, lập trình nâng (danh sách, xâu, hàm), thuật toán tìm kiếm/sắp xếp, CSDL cơ bản -> pyrun, trace, flow, sql, net, safety.
- Lớp 12: trí tuệ nhân tạo, mạng máy tính (địa chỉ, giao thức), thiết kế web HTML/CSS, CSDL/SQL, hướng nghiệp -> html, web, sql, net, quiz-pick, pyrun.
Lớp 11-12 có hai định hướng (Khoa học máy tính / Tin học ứng dụng): cho phép `config.tracks` (xem schema) để mở hai mục lục.

## 5. Quy trình thêm một lớp mới
Ước lượng cho 1 lớp ~25-40 bài (mỗi bước tính khi đã có khung). Tổng ~3-5 ngày công người + ~vài phiên agent. Làm theo từng ĐỢT: đủ mục lục trước, bài sau (READY tăng dần).
1. Lấy SGK (ảnh/PDF do chủ site cung cấp, không đưa lên repo). Ước lượng: chủ site 0.5 ngày.
2. OCR: dùng script Swift `ocr.swift` ngoài repo (Vision) trên từng trang -> văn bản thô vào thư mục tạm ngoài repo. Kiểm mục lục. 1-2 giờ.
3. Haiku tóm tắt từng bài (không chép nguyên văn): mỗi bài một tệp `docs/tinhoc-notes/lop<N>/bNN.md` gồm: mục tiêu, khái niệm chính (diễn đạt lại), 3-5 ý then chốt, gợi ý hoạt động tương tác, từ khóa. Giao Haiku theo lô 5-8 bài/agent. 2-3 giờ chạy + duyệt.
4. Viết `lop-<N>/config.js` (schema mục 6): tên lớp, hồ sơ, chủ đề (mục lục theo SGK), widget cần, màu/vật gợi ý. Opus duyệt, Haiku/Sonnet điền. 1-2 giờ.
5. Chọn/viết widget mới cho lớp (mục 4.4): giao Sonnet, tối đa 2-3 agent song song, mỗi agent tệp riêng. Phần tốn nhất: 0.5-1.5 ngày/widget lớn (blocks, sheet, pyrun), 2-4 giờ/widget nhỏ.
6. Viết bài `lop-<N>/lessons/bNN.js` theo docs/TINHOC-FORMAT.md (Sonnet; mỗi bài 30-60 phút agent; bắt đầu bằng 3 bài mẫu: 1 đầu, 1 giữa, 1 cuối để chốt phong cách). Thêm số vào `READY` khi xong.
7. Build: `node scripts/ngoaingu/build-tinhoc.js lop-<N>` (sinh index.html lớp và cập nhật cổng).
8. Cổng kiểm (chỉ phạm vi đã sửa, theo trí nhớ "chỉ check phần sửa"): `check-fs-squeeze` (Lab, từng #tN, vài bài #bNN; fs1-4, sáng/tối, 375x553 và 390x664), `scripts/ngoaingu/check-inclusive.js` (P1:0, P2:0), `scripts/check-contrast.js`, `check-mobile-layout.js`, kiểm 3 hồ sơ tuổi (kid/mid/teen) tại lớp đó; tự nhìn ảnh (mất mắt chữ, nút bị nén). Brief agent giao diện PHẢI bắt đọc docs/MOBILE-AGENT-GATE.md.
9. SEO/Trang Mới: `<title>/description/canonical`, thêm vào sitemap (scripts/build.js sinh), cập nhật cổng + `landing/moi/launches.json` + ảnh thật `scripts/cozygame/shots-moi.js` nếu là sản phẩm mới đáng thông báo (lớp đầu tiên của cấp mới); cập nhật `landing/ngoaingu/shell.json` nếu thêm trang vỏ; bump sw.js. Việc deploy theo yêu cầu chủ site (commit+push+deploy).
10. Cập nhật docs/CHECKLIST-TINHOC-MOI-LOP.md và STATE.
Bản quyền: diễn đạt lại, hình tự vẽ, ghi nguồn tham khảo ở chân trang như lớp 10 ("Tham khảo: SGK Tin học <N> Kết nối tri thức"); không đưa ảnh/đoạn văn SGK, không đưa file OCR vào repo.

## 6. Schema cấu hình lớp (mẫu để điền)
Tệp `landing/tinhoc/lop-<N>/config.js` (script thường; đăng ký vào `window.TH`). Mẫu cho lớp 7 (CHỈ MINH HỌA, đối chiếu SGK):
```js
/* Cấu hình Tin học lớp 7. Điền từ docs/tinhoc-notes/lop7/. Tên bài theo mục lục SGK Kết nối tri thức. */
TH.registerClass({
  id: "lop-7",
  grade: 7,
  name: "Tin học 7",
  profile: "mid",                 // kid (3-5) | mid (6-9) | teen (10-12)
  book: "Kết nối tri thức với cuộc sống",
  accent: "#3B82F6",              // gợi ý màu nhấn lớp (đã kiểm tương tác sáng/tối)
  defaultMascot: "cyber-fox",
  seo: {
    title: "Tin học 7 tương tác: bảng tính, thuật toán | Học Vui Ngoại Ngữ",
    description: "Học Tin học 7 qua hình động và thao tác chạm. Bám sát chương trình, có câu hỏi luyện tập."
  },
  widgets: ["pipe", "sheet", "flow", "blocks", "safety"],   // chỉ tải những widget này
  READY: [],                      // số bài đã có nội dung; thêm dần
  tracks: null,                   // lớp 11-12: [{id:"khmt", name:"Khoa học máy tính", topics:[...]}, {id:"ud", ...}]
  topics: [
    {
      n: 1,
      id: "t1",
      short: "Máy tính và cộng đồng",     // <= 22 ký tự (hiện ở vật Lab)
      t: "Máy tính và cộng đồng",         // tên đầy đủ theo SGK
      obj: "chip",                        // vật 3D trong th-objects.js (chip,router,shield,palette,terminal,compass,... thêm ở engine)
      mascot: "cyber-fox",                // bạn dẫn chủ đề (mục 3)
      intro: { q: "Câu dẫn dắt cho màn mở đầu", light: "Mặt sáng", dark: "Mặt tối" },
      lessons: [
        { n: 1, t: "Thông tin và dữ liệu", widget: "pipe", ages: ["mid"] },
        { n: 2, t: "Tên bài 2 theo SGK" }
      ]
    }
  ],
  copyright: "Nội dung diễn đạt lại theo chương trình Tin học 7; hình minh họa tự vẽ. Tham khảo: SGK Tin học 7 (Kết nối tri thức)."
});
```
Hàm `TH.lid(n)` giữ nguyên (b01...). Kiểm hợp lệ: `scripts/ngoaingu/check-tinhoc-config.js` (mới): id duy nhất, n liên tục, mọi widget tồn tại, mọi READY có tệp lessons/bNN.js, obj/mascot hợp lệ, độ dài `short`.
Mẫu rỗng cho agent sau: tệp `docs/tinhoc-notes/_template-config.js` do việc refactor R3 tạo.

## 7. Danh sách refactor theo thứ tự
Tiên quyết: agent khung hiện tại hoàn tất và lớp 10 chạy ổn (chụp ảnh nền chuẩn trước khi bắt đầu). Giao Sonnet (tối đa 2-3 song song, tệp riêng). Mỗi việc xong = tiêu chí trong CHECKLIST. R1 trước, R2-R3 có thể song song sau khi R1 xong.
- R1 Chuyển thư mục (mục 1.4 bước 1-2, 5-6): tệp `landing/tinhoc/engine/**`, `lop-10/**`; đường tắt. Xong khi: trang chạy ở URL mới, giống ảnh trước, không 404 trong console.
- R2 Đổi namespace TH10 -> TH (alias tạm) + store khóa th-* có đọc khóa cũ (mục 1.5): th-core.js, th-progress.js, th-persona.js, th-fx.js, th-sfx.js, th-open.js, th-lab.js. Xong khi: người dùng cũ giữ tiến độ/linh vật (test bằng localStorage mẫu), không còn ghi khóa th10-*.
- R3 Cấu hình lớp: tách TOPICS/READY ra `lop-10/config.js`, `TH.registerClass`, `TH.loadClass`; script check config. Xong khi: lớp 10 dựng từ config, check-tinhoc-config OK.
- R4 Build đa lớp: `scripts/ngoaingu/build-tinhoc.js [lớp|all]` sinh index.html từng lớp + cổng; widget/CSS tải theo `config.widgets`; sitemap, `_redirects`, shell.json, sw. Xong khi: build all không lỗi, redirect đúng (curl dist).
- R5 Cổng chọn lớp `/tinhoc/`: giao diện theo mục 1.3, 1 màn hình mobile, cỡ chữ lớn đổi layout. Xong khi: check fs1-4 sáng/tối đạt, check-inclusive P1:0 P2:0.
- R6 Hồ sơ độ tuổi: th-age.js + th-age-{kid,mid,teen}.css + token hóa kích thước linh vật/vùng chạm/cỡ chữ ở component chung; công tắc "Giao diện" ở menu Tôi. Xong khi: lớp 10 không đổi (teen), thử lớp mẫu kid/mid thấy khác rõ; không điều kiện theo lớp rải rác.
- R7 Lab co giãn: `th-lab-pos.js` (POS_BY_N, N=3..8), vật to theo hồ sơ, chủ đề chùm. Xong khi: ảnh Lab N=3,4,5,6,8 đẹp ở fs1 và fs4, ngưỡng đổi lưới đúng, không vật đè nhau.
- R8 Persona tách khỏi topic: bỏ phụ thuộc `topic:1..6`, `topics[i].mascot`, đổi tên th10-personas.js -> th-personas.js. Xong khi: mọi lớp chọn bạn bất kỳ, màn chủ đề đúng bạn dẫn.
- R9 Hợp đồng widget: `mount(el, params, api)` + tài liệu docs/TINHOC-WIDGETS.md; chuyển 7 widget hiện có theo hợp đồng. Xong khi: bài lớp 10 chạy lại đúng, widget có destroy.
- R10 Widget nền tảng mới (giao riêng từng agent): sortmatch, quiz-pick (R10a); keyboard, mouse, maze (R10b); blocks, flow (R10c); sheet, doc, slides (R10d); pyrun, trace (R10e); net, search, safety (R10f); html, web, sql (R10g). Xong khi: mỗi widget có bài mẫu, qua cổng kiểm mục 5.8.
- R11 Tài liệu đổi tên: TINHOC-FORMAT.md, TINHOC-STYLE-PRO.md (cập nhật cho nhiều lớp), CLAUDE.md thêm dòng trỏ tới docs/PLAN-TINHOC-MOI-LOP.md. Xong khi: không còn tham chiếu hỏng (grep).
- R12 Lớp mẫu thứ hai (kid hoặc mid) làm xuyên suốt theo mục 5 với 3 bài để chứng minh khung; sau đó mới mở các lớp còn lại.
