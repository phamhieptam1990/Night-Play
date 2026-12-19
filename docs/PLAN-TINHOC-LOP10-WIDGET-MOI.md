# Kế hoạch Tin học 10: đa dạng widget + cảnh riêng cho 34 bài (lập 2026-12-19)

Lý do: user chê bài "chữ + nút một kiểu". Hiện 22 bài dùng sortmatch, 19 pyrun, 14 trace, 12 quiz-pick; chỉ vài bài có cảnh (pipe, bits, color, vecedit, truth). Mục tiêu: mỗi bài có ít nhất 1 tab là cảnh/hình riêng, phân tán 8 widget mới + vỏ mới cho sortmatch/quiz-pick, chữ có thứ bậc.

Luật áp cho mọi mục dưới (không nhắc lại từng dòng): đọc TINHOC-WIDGETS.md (LUẬT 1-10, cổng kiểm), chụp trong trang bài thật 375×553, fs1+fs4, sáng+tối LED neon; chạm là chính (chọn rồi chạm đích, không bắt buộc kéo tinh, không hover/phím tắt); mọi chữ co theo `--ng-fs`; nút ≥44px; nút có icon + nhãn mà hết chỗ thì bỏ nhãn (`th-ib` + `th-lbl`, `aria-label` + `title`); không `aria-pressed` trên button (dùng `role` + `aria-checked`/`aria-current`); dùng `.thw-*` chung, không nhân bản CSS.

## 0. Quy tắc chữ có thứ bậc (bắt buộc cho mọi widget/nhiệm vụ mới)
- 3 bậc: **tiêu đề/câu hỏi** (đậm, `--ink`) > **từ khoá** (`**từ khoá**`, nền accent mềm + gạch chân, chữ vẫn `--ink`, mỗi câu tối đa 1-2 từ) > **giải thích/ví dụ** (nhạt hơn, `--muted`, nhỏ hơn một bậc). Không có màn nào chỉ một màu/một cỡ chữ.
- Áp cho: `missions[].text/hint/say`, `card.title/text`, `ask`, prompt/nhãn/explain trong widget, thẻ info. Hiện trình nhấn `**…**` chỉ nằm cục bộ trong `th-learn.js` (thành `.th-kw`): Đợt 0 phải chuyển thành `TH.kw(text)` dùng chung (th-core.js) và gọi ở th-play.js (nhiệm vụ, thẻ), th-infos.js, mọi widget mới.
- Mỗi nhiệm vụ mới viết sẵn từ khoá trong dữ liệu bài; kiểm bằng lưới: mỗi tab ít nhất 1 từ khoá nhấn, tiêu đề tab có icon.

## 1. Bảng 34 bài
Cột "Đợt" = đợt giao việc sửa tệp `lessons/bNN.js` đó (xem mục 4). Hiện có: p=pyrun, t=trace, sm=sortmatch, qp=quiz-pick. Widget mới: **wire** (nối dây), **catch** (bắt/lọc vật), **assemble** (lắp linh kiện), **netsim** (mạng), **slidefx** (thanh trượt hiệu ứng), **flow** (sơ đồ nút), **varroom** (hộp biến/hàm/phòng), **story** (kể chuyện có cảnh). "skin" = vỏ mới của sortmatch/quiz-pick (mục 3).

| Bài | Chủ đề | Widget hiện có | Kiểu tương tác ĐỀ XUẤT mới | Cảnh/hình cần vẽ | Đợt |
|---|---|---|---|---|---|
| b01 | Thông tin, xử lí | pipe, units | giữ pipe + units; thêm tab **catch**: băng chuyền 2 làn "Dữ liệu rời" / "Thông tin có nghĩa" (39 một mình vs "Trời nóng") | băng chuyền 2 làn, 2 hộp thu | 1 |
| b02 | Thiết bị thông minh, xã hội | sm, timeline, qp | sm đổi **skin "khu phố"** (thả thẻ vào toà nhà y tế/giáo dục/giao thông/nhà); qp thành **catch** "thiết bị thông minh hay thường" | phố isometric 4 toà + 8 icon thiết bị | 1 |
| b03 | Kiểu dữ liệu, văn bản | sm, sm, qp | tab Phân loại: sm **skin "ngăn kéo"** (số/chữ/lôgic/ngày); tab Giấy phép + Mã kí tự: **wire** (chữ A ↔ 65, giấy phép ↔ quyền) | tủ ngăn kéo 4 loại, hàng phím bàn phím | 1 |
| b04 | Nhị phân | bits, divide2, binadd | giữ (đã có LED/phím 3D); thêm qp **skin "thẻ hình"** đoán số từ cột đèn | 4 hình cột đèn LED | 4 |
| b05 | Lôgic | truth x3 | thêm tab **flow** "Nối cổng": kéo/chạm cổng AND/OR/NOT vào sơ đồ, đèn kết quả sáng | sơ đồ 2 công tắc → cổng → bóng đèn | 3 |
| b06 | Âm thanh, hình ảnh | color, calc, sm | calc → **slidefx** (kéo tần số lấy mẫu: sóng âm mịn dần; kéo độ phân giải: ảnh vỡ ô); sm → **wire** (định dạng ↔ đặc điểm) | sóng âm có điểm mẫu, ảnh 16×16 pixel hoá | 2 |
| b07 | Thiết bị số | reveal, sm, stepguide | reveal → **assemble** "Lắp điện thoại" (pin, camera, loa, SIM); sm **skin "màn hình chủ"** (app vào nhóm thư mục) | thân điện thoại mổ xẻ, màn hình chủ | 2 |
| b08 | Mạng máy tính | sm, sm, calc | tab Loại mạng → **netsim** (LAN/WAN: chạm gửi gói qua switch → router → Internet); Đám mây: sm **skin "bánh 3 lớp"** (IaaS/PaaS/SaaS); calc IoT giữ | sơ đồ nhà - router - đám mây, bánh 3 tầng | 2 |
| b09 | An toàn mạng | sm, qp, timeline | sm → **catch** "bắt mã độc" (virus/sâu/trojan rơi, chạm đúng khiên); qp **skin "tin nhắn"** tình huống bắt nạt (bong bóng chat); timeline giữ | khiên + 3 loại mã độc, khung chat | 1 |
| b10 | Khai thác Internet | stepguide, calc, reveal | stepguide → **netsim** "đi từ URL đến trang web" (trình duyệt → DNS → máy chủ → về); reveal → sm **skin** học liệu | đường gói tin URL→server | 2 |
| b11 | Ứng xử số, bản quyền | qp, sm, sm | qp **skin "bảng tin"** (post mạng xã hội, chạm Chia sẻ/Báo cáo/Bỏ qua); bản quyền: **wire** (tác phẩm ↔ quyền); sm **skin "ngăn kéo"** | khung bài đăng, biểu tượng ©, 3 tác phẩm | 1 |
| b12 | Phần mềm đồ hoạ | sm, vecedit, qp | sm **skin "hộp đồ nghề"** (Paint/Inkscape/GIMP); qp **kiểu chạm vào hình** (chạm đúng công cụ trên thanh công cụ vẽ sẵn); vecedit giữ | 3 hộp đồ nghề, thanh công cụ vẽ | 1 |
| b13 | Đối tượng đồ hoạ | star, shapes | giữ; thêm **wire** tên phép (Union, Difference, Intersection, Cut Path) ↔ hình kết quả | 4 cặp hình trước/sau | 1 |
| b14 | Đường, văn bản | vecedit x2, qp | giữ; qp **chạm vào hình** (chọn đúng điểm neo/tay cầm trên đường cong vẽ sẵn) | đường Bézier có nhãn điểm | 1 |
| b15 | Hoàn thiện, xuất ảnh | stepguide, vecedit, qp | stepguide → **assemble** "Dàn trang tờ rơi" (chạm khối tiêu đề/ảnh/chữ vào ô trang); thêm **slidefx** độ phân giải (px, dpi) | trang tờ rơi có ô trống, ảnh theo px | 2 |
| b16 | Python, ngôn ngữ bậc cao | sm, p, p | sm → **flow** "Từ mã nguồn đến máy" (mã Python → thông dịch → kết quả; xếp 3 mức ngôn ngữ thành bậc thang); p giữ | bậc thang 3 mức (máy / hợp ngữ / bậc cao), ống thông dịch | 3 |
| b17 | Biến, gán | p, t, sm | thêm **varroom** chế độ "kho hộp": mỗi biến là hộp có nhãn, `x = 5` đưa giá trị vào hộp, đổi chỗ 2 hộp; sm giữ | kệ hộp có nhãn | 3 |
| b18 | Vào ra | p, p, sm | **varroom** chế độ "băng chuyền vào ra" (input() ra xâu, int() đổi kiểu, print ra bảng); sm **skin "nhãn kiểu"** | băng chuyền + máy đổi kiểu | 3 |
| b19 | Rẽ nhánh if | sm, t, p | **flow** "ngã ba": sơ đồ if/elif/else, bi chạy theo nhánh đúng điều kiện (nhập kWh); sm → **catch** biểu thức Đúng/Sai | ngã ba có biển điều kiện | 3 |
| b20 | Lặp for | cells, t, p | **flow** "vòng đua": xe chạy vòng, đếm lượt, nhấn để chuyển chế độ range; cells giữ | đường đua vòng + bảng lượt | 3 |
| b21 | Lặp while | t, p, sm | **flow** vòng while có cổng điều kiện, bi quay lại khi còn đúng, `break` thoát; sm **skin "đường ray"** | vòng lặp có cổng + lối thoát | 3 |
| b22 | Danh sách | cells, t, p | cells **skin "toa tàu"** (mỗi phần tử một toa, chỉ số trên toa); t giữ | tàu 5 toa, ga đầu cuối | 4 |
| b23 | Lệnh danh sách | cells, t, p | cells skin toa tàu: append gắn toa, insert chen, remove tháo; thêm **varroom** hiển thị `A` đổi theo lệnh | đầu tàu, móc nối, toa mới | 4 |
| b24 | Xâu kí tự | cells, t, p | cells **skin "chuỗi hạt"** (mỗi kí tự một hạt, chỉ số âm/dương) | chuỗi hạt chữ | 4 |
| b25 | Lệnh xâu | cells, t, p | cells skin chuỗi hạt: split cắt dây ra các từ, find chạy đèn dò | kéo cắt, kính lúp tìm | 4 |
| b26 | Hàm | reveal, t, p | **varroom** chế độ "máy hàm": phễu nhận tham số, ống return trả giá trị; reveal giữ cho hàm có sẵn | máy có phễu vào, ống ra | 4 |
| b27 | Tham số | sm, t, p | **varroom** "máy hàm" kéo/chạm đối số vào đúng phễu (vị trí); sm **skin "phễu"** | máy 2-3 phễu có nhãn | 4 |
| b28 | Phạm vi biến | sm, t, p | **varroom** chế độ "phòng": phòng hàm kín (biến cục bộ), phòng ngoài (toàn cục), `global` mở cửa | 2 phòng có cửa kính, hộp biến trong phòng | 4 |
| b29 | Nhận biết lỗi | sm, reveal, p | **story** "thám tử lỗi": chạm dòng mã nghi ngờ, 3 loại lỗi (cú pháp/chạy/lôgic) hiện bằng ba hiện trường; reveal giữ | cảnh bàn thám tử, 3 hiện trường | 4 |
| b30 | Kiểm thử, gỡ lỗi | t, p, qp | **story** "phòng test": chọn bộ test (biên, thường, sai) cho chương trình, xem đèn xanh/đỏ; t giữ | bảng đèn test, con bọ | 4 |
| b31 | Thực hành chương trình | t, p, qp | **flow** sơ đồ thuật toán (phân tích số nguyên tố / phương trình bậc 2) xếp khối rồi chạy thử | khay khối thuật toán | 4 |
| b32 | Ôn tập Python | p, t, qp | qp **skin "mã nguồn"** (khối code tô cú pháp, chọn dòng sai); p/t giữ | khối code mẫu | 4 |
| b33 | Nghề đồ hoạ | sm, sm, qp | sm **skin "bàn làm việc"**; thêm **assemble** "Dựng poster": chọn sản phẩm vào khung (logo, ảnh, chữ) | bàn nhà thiết kế, khung poster | 4 |
| b34 | Nghề phần mềm | timeline, sm, qp | timeline → **flow** vòng đời phần mềm 7 công đoạn nối mũi tên (xếp đúng thứ tự); sm **skin "vai trò"** (nhân vật nhóm dự án) | sơ đồ 7 bước, 4 nhân vật vai trò | 4 |

(Bài b04 giữ vì đã đạt chuẩn cảnh; chỉ thêm tab thẻ hình.)

## 2. Tám widget MỚI cần xây
Chung: tệp `engine/widgets/<tên>.js` (≤150 dòng, tách mô-đun phụ `js/th-<tên>-*.js` nếu dài), CSS `css/th-w-<tên>.css` chỉ phần đặc thù (lớp `ID-*`), dựng từ `.thw-*`, hình SVG tự vẽ trong `img/scene/<tên>/` hoặc vẽ bằng `TH.svg` từ tham số, có `destroy`, emit `value` + `done`. Mọi thao tác = chạm (chọn rồi chạm đích) + nút ±; kéo chỉ là phụ.

1. **wire (Nối dây ghép cặp).** Hai cột (trái/phải, icon + nhãn ngắn); chạm 1 ô trái rồi 1 ô phải thì dây SVG cong nối, sai thì dây đứt rung + dấu ✗, đúng thì đèn LED đầu dây sáng + ✓. Hẹp/fs lớn: dọc, dây thành đường nối ngắn hoặc thẻ ghép (đỏ nhãn). Tham số `{ prompt, left:[{id,label,icon?}], right:[{id,label,icon?}], pairs:[[idL,idR]], hint? }`. Sự kiện `pair {l,r,ok}`, `value {v,total}`, `done {mistakes}`. Hình: dây + đầu cắm; icon từ Tabler. Bài: b03, b06, b11, b13.
2. **catch (Bắt / lọc vật rơi).** Vật (thẻ icon + chữ ngắn) trượt chậm trên băng chuyền hoặc rơi; chạm vật rồi chạm làn/hộp đúng (hoặc chạm thẳng vật để "bắt"). Không có điểm thời gian cứng: nút Tạm dừng, tốc độ chậm có thể đặt 0 (tự do). Sai mất 1 tim (3 tim, hết thì chạy lại vòng). Tham số `{ prompt, lanes:[{id,label,icon}], items:[{id,label,icon?,lane}], speed?, lives?:3, mode:"belt"|"rain"|"gate" }`. Sự kiện `catch {item,lane,ok}`, `value`, `done`. Hình: băng chuyền/khiên/hộp thu. Bài: b01, b02, b09, b19.
3. **assemble (Lắp linh kiện vào máy).** Bản vẽ máy (SVG mổ xẻ) có các ô trống nét đứt; khay linh kiện bên dưới; chạm linh kiện rồi chạm ô; đúng thì khớp vào + LED, sai rung và gợi ý; xong thì máy "bật" (đèn). Chế độ `layout` cho dàn trang (ô = khung trang). Tham số `{ scene:"phone|router|poster|page", slots:[{id,x,y,w,h,label}], parts:[{id,label,icon,slot}], decoys?:[] }`. Sự kiện `place {part,slot,ok}`, `value`, `done`. Hình: điện thoại mổ xẻ, router, khung poster/tờ rơi. Bài: b07, b15, b33.
4. **netsim (Mô phỏng mạng).** Sơ đồ nút (máy, switch, router, đám mây, máy chủ, thiết bị IoT) nối bằng dây; chạm một máy rồi một đích để gửi gói tin (chấm sáng chạy dọc dây, bước từng chặng, hiện "đang ở đâu"); chạm thiết bị để tắt (mất kết nối) và xem gói đi vòng/không đến. Chế độ `url`: 4 chặng trình duyệt → DNS → máy chủ → trang. Tham số `{ nodes:[{id,type,label,x,y}], links:[[a,b]], tasks:[{from,to,via?}], mode:"lan|wan|url" }`. Sự kiện `send {from,to,hops,ok}`, `toggle {node,on}`, `value`. Hình: biểu tượng thiết bị, dây có LED. Bài: b08, b10.
5. **slidefx (Thanh trượt xem hiệu ứng).** Một hình lớn (phía trên) thay đổi theo 1-2 thanh trượt to (+ nút ± cho ngón tay); dòng đọc nêu thông số và dung lượng. Chế độ `pixel` (độ phân giải: ảnh vỡ ô), `sample` (tần số lấy mẫu: sóng âm thay đổi, điểm mẫu), `compress` (chất lượng nén: hạt khối), `dpi` (kích thước in). Tham số `{ modes:[...], pixel:{src,steps}, sample:{freq:[..],bits:[..]}, compress:{...} }`. Sự kiện `value {mode,v}`, `reach {mode,v}` (đạt ngưỡng). Hình: sóng sin SVG + điểm mẫu, ảnh nhỏ làm pixel hoá bằng canvas. Bài: b06, b15.
6. **flow (Sơ đồ nút / lưu đồ kéo-thả).** Khung sơ đồ có khối cố định và ô trống nét đứt; khay khối bên dưới; chạm khối rồi chạm ô để lắp, rồi nút Chạy: bi/đèn chạy dọc mũi tên theo đầu vào thử (nhập số bằng nút ±/bàn phím số), nhánh đúng sáng. Các kiểu: `gates` (AND/OR/NOT), `branch` (if), `loop` (for/while), `pipeline` (biên dịch, vòng đời PM). Tham số `{ kind, nodes:[{id,type,label,x,y,fixed?}], edges:[[a,b,label?]], tray:[{id,label}], runs:[{input,path:[ids]}] }`. Sự kiện `place {node,slot,ok}`, `run {input,path}`, `value`, `done`. Hình: khối ô vuông/thoi/tròn nối mũi tên, bi sáng. Bài: b05, b16, b19, b20, b21, b31, b34.
7. **varroom (Hộp biến, máy hàm, phòng phạm vi).** Ba chế độ: `boxes` (kệ hộp có nhãn; chạm hộp rồi chạm số/giá trị để gán, 2 hộp chạm nhau để đổi chỗ, ô lệnh `x = …` hiện cạnh), `machine` (máy hàm: phễu nhận tham số theo thứ tự, chạm đối số vào phễu, ống `return` ra giá trị; thiếu/dư đối số thì máy báo lỗi TypeError), `rooms` (2 phòng: trong hàm/ngoài; chạm hộp biến vào phòng; `global` mở cửa kính). Tham số `{ mode, boxes:[{name,val}], func:{name,params,ret}, args, rooms:[{name,vars}] , script?:[lệnh] }`. Sự kiện `assign {name,val}`, `call {args,out,err}`, `scope {name,room,ok}`, `value`, `done`. Hình: kệ hộp, máy 2 phễu, 2 phòng. Bài: b17, b18, b23, b26, b27, b28.
8. **story (Kể chuyện từng bước có cảnh).** Một cảnh lớn (SVG nền + linh vật/nhân vật) với bong bóng thoại; mỗi bước chạm Tiếp (nút icon) hoặc chọn 1 trong 2-3 lựa chọn (thẻ to), lựa chọn làm cảnh đổi (đèn xanh/đỏ, vật hiện/mất) và thanh "uy tín"/điểm; có nhánh kết thúc. Khác `stepguide` (hình 160×90 + chữ): cảnh chiếm 55% chiều cao, nhân vật phản ứng. Tham số `{ scene:"detective|testlab|desk", beats:[{say,who,art?,choices?:[{t,to,ok,fx}]}], meter? }`. Sự kiện `beat {i}`, `choice {i,ok}`, `value`, `done`. Hình: cảnh bàn thám tử, phòng test, bàn làm việc (SVG lớp, nhân vật đã có trong linh vật). Bài: b29, b30.

## 3. Nâng cấp vỏ sortmatch / quiz-pick (không đổi tham số cũ; thêm tuỳ chọn, bài cũ vẫn chạy)
sortmatch (`widgets/sortmatch.js`, `css/th-w-sort.css` + tách `th-w-sort-skin.css`):
- Thẻ có `icon` (Tabler/Fluent) cạnh chữ; chữ bậc 2 `sub` nhạt dưới nhãn; từ khoá `**…**` nhấn.
- `bins[i].art` + `skin`: `"shelf"` kệ, `"drawer"` ngăn kéo, `"city"` toà nhà, `"toolbox"` hộp đồ nghề, `"lane"` đường ray, `"funnel"` phễu, `"layer"` bánh 3 tầng, `"desk"` bàn làm việc, `"roles"` nhân vật vai trò; mỗi nhóm có hình riêng + tên, đầy dần khi thẻ vào, LED sáng khi nhóm đủ.
- Thẻ vào nhóm: hiệu ứng thả vào (`fx`) + đếm tiến độ trên nhóm; mobile ≤340px/fs lớn: nhóm xếp dọc (thẻ nhỏ vào thanh nhóm), chữ nhóm thu thành icon.
- Chế độ ghép cặp cũ giữ (bài mới dùng **wire** thay).
quiz-pick (`widgets/quiz-pick.js`, `css/th-w-sort-skin.css`):
- `skin:"chat"` (bong bóng tin nhắn, đáp án là nút trả lời), `"feed"` (bảng tin: khung post + 3 nút hành động icon), `"code"` (khối mã, chạm dòng/chỗ sai), `"cards"` (lưới 2×2 thẻ icon, mỗi đáp án một hình).
- `questions[i].scene` (ảnh/SVG phía trên câu hỏi) và `hot:[{id,x,y,w,h,ok}]` (chạm thẳng vào vùng hình: thanh công cụ, đường cong).
- Tiêu đề câu bậc 1 + từ khoá nhấn; explain bậc 3 (muted).

## 4. Bốn đợt giao việc (mỗi đợt tối đa 3 widget + bài dùng chúng; mỗi tệp thuộc đúng một đợt)
**Đợt 0 (Opus/điều phối làm một lần, trước đợt 1; mọi đợt sau KHÔNG chạm các tệp này):**
- `scripts/ngoaingu/build-tinhoc.js`: thêm cả 8 tên vào `WCSS`/`WJS` (wire/catch: th-w-wire; assemble: th-w-asm; netsim: th-w-net; slidefx: th-w-fx; flow: th-w-flow; varroom: th-w-var; story: th-w-story) rồi `node scripts/ngoaingu/build-tinhoc.js lop-10`.
- `landing/tinhoc/lop-10/config.js`: thêm 8 tên vào `widgets`.
- `landing/tinhoc/engine/js/th-core.js` (TH.kw nhấn từ khoá), `th-play.js`, `th-infos.js`, `th-learn.js` (dùng TH.kw); `css/th-w-common-2.css` (thêm lớp chung: `.thw-dock` khay chọn, `.thw-slot` ô đích nét đứt, `.thw-heart` tim, `.thw-kw` nếu cần); `js/th-icons.js` qua `scripts/ngoaingu/gen-tinhoc-icons.js` (thêm hết icon dự kiến một lần).
- Hai tệp đã có thay đổi chưa commit (xem git status: th-play.js, th-infos.js, th-ui.css, th-app.js…): commit xong đợt 0 trước khi giao.

**Đợt 1: vỏ sortmatch/quiz-pick + wire + catch** (nền dùng nhiều nhất). Tệp: `engine/widgets/sortmatch.js`, `quiz-pick.js`, `wire.js`, `catch.js`, `css/th-w-sort.css`, `th-w-sort-skin.css`, `th-w-wire.css`; `img/scene/{city,drawer,toolbox,chat,belt,shield}/`; bài: `lop-10/lessons/b01,b02,b03,b09,b11,b12,b13,b14.js`. Ba agent: (A) skin sortmatch + quiz-pick (4 tệp widget/CSS); (B) wire + b03,b11,b13; (C) catch + b01,b02,b09,b12,b14 (b12/b14 chỉ cần skin, làm sau khi A xong phần `hot`).
**Đợt 2: assemble + netsim + slidefx.** Tệp: `widgets/assemble.js`, `netsim.js`, `slidefx.js`, `css/th-w-asm.css`, `th-w-net.css`, `th-w-fx.css`, `img/scene/{phone,router,page,net}/`; bài `b06,b07,b08,b10,b15.js`. Ba agent riêng theo widget (mỗi agent sửa bài của widget mình: assemble→b07,b15; netsim→b08,b10; slidefx→b06,b15 phần slidefx: b15 giao cho agent assemble, agent slidefx đưa tab dưới dạng đoạn dán sẵn trong báo cáo).
**Đợt 3: flow + varroom.** Tệp: `widgets/flow.js`, `varroom.js`, `css/th-w-flow.css`, `th-w-var.css`, `js/th-flow-draw.js`, `img/scene/{flow,boxes,machine,rooms}/`; bài `b05,b16,b17,b18,b19,b20,b21.js`. Hai agent: flow→b05,b16,b19,b20,b21; varroom→b17,b18. Cần th-py khi mô phỏng lệnh: chỉ ĐỌC `engine/js/th-py-*.js`, không sửa.
**Đợt 4: story + skin cells + bài còn lại.** Tệp: `widgets/story.js`, `css/th-w-story.css`, `widgets/cells.js`, `css/th-w-cells.css` (skin toa tàu/chuỗi hạt, duy nhất đợt này chạm), `img/scene/{detective,testlab,train,beads}/`; bài `b04,b22,b23,b24,b25,b26,b27,b28,b29,b30,b31,b32,b33,b34.js` (chia 3 agent tệp rời: [story + b29,b30,b04]; [cells skin + b22-b25]; [b26,b27,b28,b31,b32,b33,b34 chỉ sửa dữ liệu, dùng widget đã xây]).
Sau đợt 4 (Opus): thêm mục tài liệu vào TINHOC-WIDGETS.md, chạy toàn bộ cổng.

Ràng buộc chung các đợt: không sửa `th-base/th-dark/th-ui/th-w-common*`, không sửa tệp của đợt khác; bài chỉ dùng widget của đợt mình hoặc đợt trước; mỗi đợt chạy `node scripts/ngoaingu/check-tinhoc-config.js`, `check-tinhoc-lessons`, cổng ở TINHOC-WIDGETS.md (7, 7a, 7b) cho widget mới + bài đã đổi, ảnh trong trang bài thật; chỉ chạm phạm vi đã sửa (không chạy check toàn repo).

## 5. Kiểm nhận đợt (Opus duyệt)
- Mỗi bài có ≥1 tab cảnh/hình riêng (cột Cảnh trong bảng); không còn bài nào toàn tab sm/qp kiểu cũ (bảng ở mục 1 là ngưỡng).
- Thứ bậc chữ: mỗi nhiệm vụ/thẻ có từ khoá nhấn; chụp ảnh không phải một màu một cỡ.
- Phone: 375×553 fs1 + fs4, sáng + tối LED; nút hết chỗ thì chỉ icon; widget cao ≤ ~250-280px.
- 8 widget có test chạm (puppeteer) đủ đường đúng/sai, destroy sạch.
