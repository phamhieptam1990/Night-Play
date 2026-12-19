# Hợp đồng widget Tin học

## LUẬT BẮT BUỘC khi làm/sửa widget Tin học (chủ site chốt 2026-12-18; Opus không duyệt nếu thiếu)
1. **Chỉ chụp/duyệt trong TRANG BÀI THẬT** (`/tinhoc/lop-10/#b04`, mobile 375×553), không dùng khung giả/trang trần. Trang thật có: thanh tiêu đề (‹, tên bài, bóng đèn), thẻ nhiệm vụ, hàng tab viên thuốc, widget nằm PHẲNG full-bề-ngang trong panel (KHÔNG thẻ/viền/nền bo tròn riêng bao ngoài), linh vật "?" góc dưới. Dùng `scripts/ngoaingu/shot-th-widget.js` (mount vào `.th-wbox`).
2. **Máy chủ thử phải phục vụ đủ như deploy** (`/shared/` ở gốc repo: phông Inter, v.v.). Ảnh có chữ serif/console 404 = đo sai, không tính.
3. **Ảnh chuẩn để so** (bits ở bài B4): `docs/tinhoc-ref/chuan-b04-{light,dark}-fs{1,4}.png`. Mọi widget phải giống: cùng padding, nút, phông, bo góc, token màu.
4. **Bản TỐI phải có ánh sáng LED/neon** như `engine/css/th-dark.css`: khối nổi (0 4px 0 depth + viền trên sáng), phần tử bật/đúng/đang chạy = nền tối + viền & chữ accent + glow `0 0 14px color-mix(in srgb, var(--accent) 60%, transparent)`, LED nhỏ `0 0 8px var(--accent)`, nút chính glow accent 45%. Chỉ dùng biến theme.
5. **Logic thao tác trên điện thoại**: chạm/bấm nút to (≥44px) ở vùng ngón cái, một tay; không giả định bàn phím rời, hover, phím tắt, kéo-thả tinh; phần chỉ hợp desktop (vd hai bàn tay gõ 10 ngón) bỏ trên mobile. Bị chật thì ĐỔI bố cục, không ép nén (fs lớn xếp dọc).
6. **Không điều khiển kiểu viên thuốc trong widget** dễ lẫn với hàng tab của bài: dùng công tắc gạt/segmented nhỏ trong nội dung.
7b. **Cỡ chữ người dùng (fs1–fs4, tới 200%) là cổng cứng**: MỌI chữ/số/nút/icon trong widget co giãn theo cỡ chữ người dùng (rem/em hoặc biến `--ng-fs` của khung, không px cố định cho chữ; không đặt chữ <14px ở fs1 trên mobile). Ở fs lớn phải ĐỔI bố cục (xếp dọc, xuống dòng, chuyển danh sách/th-list), không nén, không ngắt chữ giữa từ, không cắt, nút vẫn ≥44px và không chồng nhau, widget vẫn dùng được (cuộn ở panel bài, không cuộn lồng). Chạy `check-fs-squeeze.js` fs1,2,3,4 × sáng/tối × 375×553 và 390×664 cho mọi trạng thái; chụp fs4 xem tận mắt.
7a. **Tương phản là cổng cứng**: chạy `scripts/check-contrast.js` (và check-active-contrast, check-icon-contrast) cho MỌI trạng thái của widget (mặc định, bật/chọn, đúng, sai, vô hiệu, lỗi, đang chạy), sáng + tối, fs1 + fs4; chữ/icon trên nền neon/LED cũng phải đạt (glow không được làm mất tương phản). Ra ✓ mới báo xong; đính kèm kết quả trong báo cáo.
7. **Cổng bắt buộc** (0 lỗi mới, liệt kê từng script ✓/lỗi trong báo cáo): check-tinhoc-config, check-tinhoc-lessons, check-fs-squeeze, check-inclusive (P1:0 P2:0), check-contrast, check-mobile-layout, check-console (đủ /shared), check-active-contrast, check-icon-contrast, check-glass-cards; fs1+fs4, sáng+tối. Chưa đạt = làm lại, không commit.
8. Agent tự tạo khung/layout/kiểu riêng khác trang thật = làm lại.
9. **Một bộ CSS chung, không mỗi agent một kiểu.** Dựng widget từ thành phần chung `engine/css/th-w-common.css` (`.thw`, `.thw-box`, `.thw-btns`, `.thw-row`, `.thw-field`, `.thw-sw` công tắc, `.thw-tab`, `.thw-range`, `.thw-big`, `.thw-read`, `.thw-tok`, `.thw-svg`...) và token/lớp của `th-ui.css`, `th-dark.css`, `th-big.css`, `th-list.css`. Cần thành phần mới dùng được cho nhiều widget (vd phím, ô lưới, thẻ chạm, LED, thanh trạng thái) thì thêm vào `th-w-common.css` (hoặc `th-w-common-2.css`), KHÔNG nhân bản trong css riêng của widget; css riêng chỉ chứa phần đặc thù tối thiểu. Trước khi viết: liệt kê thành phần chung đã có và dùng lại; cuối báo cáo ghi widget dùng lại những lớp nào và thêm lớp chung nào.
10. **Tham khảo TẤT CẢ màn Tin học trước khi làm**, không chỉ bài: cổng chọn lớp `/tinhoc/`, Phòng Lab, màn mở đầu chia đôi (intro: nền sáng/tối, thẻ kính, nút "Vào bàn chủ đề", thanh trượt), màn chủ đề, bài (header/nhiệm vụ/tab/panel), sân chơi + thẻ chiến thắng/huy hiệu, menu Tôi. Cùng ngôn ngữ thiết kế: thẻ kính mờ, bo góc, màu accent theo linh vật, nút to, LED neon bản tối, phông Inter. Chụp từng màn bằng trang thật để biết chuẩn trước khi viết CSS.

Một widget = một tệp `landing/tinhoc/engine/widgets/<tên>.js` đăng ký bằng `TH.widget("tên", mount)`. Lớp nào dùng thì khai tên trong `config.widgets` (build chỉ tải widget đó + CSS tương ứng).

```js
TH.widget("tên", function mount(el, params, api) {
  // dựng vào el bằng TH.h / TH.svg / TH.icon (không innerHTML cho chữ người dùng)
  api.emit("value", { v: 1 });   // sự kiện cho nhiệm vụ/thẻ khớp qua `when`
  return { destroy: function () { el.textContent = ""; }, check: undefined, hint: undefined };
});
```
- `el`: phần tử để dựng. `params`: `tabs[i].params` của bài.
- `api`: `emit(type, data)`, `fx` (TH.fx), `ok()` / `no()` (âm đúng/sai), `say(text)` (linh vật nói), `sfx(kind)`, `profile` ("kid" | "mid" | "teen"), `fs()` (cỡ chữ người dùng, để tự đổi layout).
- Trả về `{ destroy }` (bắt buộc; gỡ bộ hẹn giờ/nghe sự kiện toàn cục nếu có). Nếu quên, `TH.mountWidget` bù một `destroy` rỗng. `check`/`hint` tùy chọn.
- CSS riêng `engine/css/th-w-<nhóm>.css`, chỉ dùng token (`--accent --panel --ink --line --muted`, vùng chạm `--th-tap`, bo góc `--th-radius`), không điều kiện theo lớp.
- Bàn phím được (Tab/Enter/mũi tên), `aria-label` cho nút chỉ có icon, không cuộn trong widget, qua cổng fs1-4 sáng/tối.
- Widget hiện có: pipe, units, bits, divide2, binadd, shapes, star, sortmatch, quiz-pick, keyboard, mouse, maze (CSS: th-w-sort / th-w-input / th-w-maze; tham số ở đầu mỗi tệp widgets/*.js). Danh mục đích và gợi ý theo lớp: docs/PLAN-TINHOC-MOI-LOP.md mục 4.

## Chụp widget trong bài thật: `scripts/ngoaingu/shot-th-widget.js`
`NODE_PATH=<puppeteer-core> node scripts/ngoaingu/shot-th-widget.js <widget> '<paramsJSON>' [--theme=light|dark] [--fs=1..4] [--w=375|1100] [--base=http://localhost:3000] [--out=ảnh.png] [--click=sel]... [--eval=js]... [--js=th-py-lex,...] [--check]`
Mở `/tinhoc/lop-10/#b04`, nạp CSS (theo map WCSS của build-tinhoc.js, bù th-w-common/-2 nếu trang chưa build lại) + JS widget, mount vào `.th-wbox`, chụp; in JSON `{wbox, panelBottom, errs}`. Máy chủ phải phục vụ `landing/` + `shared/` gốc repo (phông Inter). Ngân sách cao widget ở mobile fs1 ~250px (bits cao 243px); cao hơn thì đổi bố cục gọn.
Muốn chạy các script cổng (fs-squeeze, contrast, mobile-layout, inclusive) lên widget: dùng máy chủ thử chèn script mount vào trang bài thật (cùng cách script này làm) rồi trỏ URL vào đó.

## Lớp chung (th-w-common.css + th-w-common-2.css): dùng lại, không tự viết lại
- Có sẵn (common): `.thw` (cột, gap 10), `.thw-row`, `.thw-btns` (+ `.th-btn pri|sec`), `.thw-box` (khung/ô nội dung), `.thw-read`, `.thw-lab`, `.thw-big`, `.thw-field`, `.thw-tab`, `.thw-range`, `.thw-tok`.
- `th-w-common-2.css`: `.thw-key` (phím/thẻ chạm họ `.bt-sw`; bật = `aria-checked="true"` hoặc `aria-current="true"`, bản tối neon tự có), `.thw-seg`, `.thw-led`; A thêm: `.thw-key.tick` (dấu ✓ khi bật), `.thw-key.dash` / `.thw-box.dash` (nét đứt: ô thả, vùng đích; `.over`/focus thì viền accent), `.thw-key.bad` / `.thw-box.bad` (sai: viền chấm + rung `thw-shake`).
- sortmatch/quiz-pick/keyboard/mouse/maze dùng: thẻ/phím/ô = `.thw-key`, khung = `.thw-box`, nút = `.th-btn`; CSS riêng (th-w-sort/input/maze) chỉ còn bố cục đặc thù (lưới mê cung, bàn tay, sân chuột) + glow neon cho phần không phải `.thw-key`.
- Lưu ý: KHÔNG dùng `aria-pressed="true"` trên `<button>` trong widget (ngoaingu/css/dark.css ép nền/chữ CTA bằng !important); dùng `role="checkbox|radio"` + `aria-checked` hoặc `aria-current`.

## pyrun + trace (Python mô phỏng)
- Bộ thông dịch dùng chung: `engine/js/th-py-lex|fstr|parse|lib|built|eval|ui.js` (build nạp trước widget qua `WJS` trong build-tinhoc.js). `TH.py.run(src, {inputs, trace, maxSteps})` → `{out, error:{kind,msg,line}, events}`. Hỗ trợ: print/input/int/float/str/bool, + - * / // % **, so sánh (chuỗi), and/or/not, if/elif/else, for/while/break/continue, range, list/xâu (chỉ số, cắt lát, phương thức), def/return/global, f-string/format, round/abs/min/max/sum/sorted/len..., import math, list comprehension. Chưa có: dict, set, class, try, lambda. Test: `node scripts/ngoaingu/test-th-py.js -v` (59 ca, so với python3).
- `pyrun` params: `{ code, input?, rows?, examples?:[{label,code,input?}], readonly? }`; sự kiện `run {ok,out,error,line,steps,code}`, `edit`, `value`.
- `trace` params: `{ code, input?, editable?, speed? }`; sự kiện `step {i,total,line}`, `done {steps,out,error}`, `play`, `value`.
- Mobile: pyrun tách 2 màn (Soạn: mã + nút chèn nhanh + Chạy; Kết quả + Sửa mã) khi khung <520px; cỡ chữ lớn (fs>=1.3) xếp dọc.

## reveal, calc, stepguide, timeline, truth (CSS: th-w-info / th-w-calc / th-w-truth + chung th-w-common-2)
- Dùng lại lớp chung: `.thw .thw-box .thw-lab .thw-read .thw-big .thw-field .thw-range .thw-btns` + `.th-btn`; thêm chung mới ở `th-w-common-2.css`: `.thw-key` (phím/thẻ chạm, bật = `aria-checked="true"`, bản tối neon), `.thw-seg` (thanh chọn liền thay cho viên thuốc), `.thw-led`.
- `reveal` `{ prompt?, items:[{t,x,ex?,tag?}], need? }` → `view {i,seen,need}`, `all`.
- `calc` `{ inputs:[{id,label,unit?,min,max,step?,value}], outputs:[{id?,label,expr,unit?,dec?}], steps?:["{w*h:0} ..."], stepsOpen?, tiers?:{input,unit,cur,rows:[{upto,rate}],vat?} }`; công thức: số, tên ô, + - * / ^ %, ngoặc, min max round ceil floor sqrt log2 pow abs → `value {v, out}`.
- `stepguide` `{ steps:[{t,x,tip?,art?:[{k:rect|circle|line|text|path|icon|hot,...}]}] }` (hình khung 160x90; màu f/s: a i p m o l) → `step {i,done,total}`, `all`.
- `timeline` `{ events:[{y,t,x}], guess?, need? }` → `view`, `all` (hàng ngang khi vừa, danh sách dọc khi chật/fs lớn).
- `truth` `{ modes?:["table","gate","circuit","bits","region"], start?, ops?, predict?, bitsA?, bitsB? }` (nhiều chế độ thì có ô chọn dạng gốc; một chế độ thì không) → `value {mode,p,q,op,out}`, `predict {ok}`. Cần `js/th-truth-draw.js` (WJS trong build).
- Vùng widget thật chỉ ~253px cao ở 375×553: bố cục dựng gọn (calc: nhãn + thanh trượt + ô số cùng hàng; stepguide: hình trái chữ phải; truth: công tắc p/q cạnh bảng).

## cells, color (CSS: th-w-cells / th-w-color + chung th-w-common-2; thêm 2026-12-19)
- Dùng lại lớp chung: `.thw .thw-box .thw-key .thw-seg .thw-field .thw-range .thw-lab .thw-read` + `.th-btn`. Thêm chung: không (chỉ sửa `.thw-seg > .thw-key` min-height 40 -> `--th-tap` 44px). Lớp riêng: `ce-*` (cells), `co-*` (color).
- Thanh chọn công cụ = `.thw-seg` (không viên thuốc); chỉ một công cụ trong `tools` thì ẩn thanh chọn. Chọn/ô sáng = `aria-checked` / `aria-current` (bản tối neon tự có).
- `cells` `{ mode?:"list"|"str", name?:"A", items?:[5,8,2,9,4] (tối đa 12), text?:"Banana", tools?:["index","edit","loop","slice","find","split"], ops?:["set","append","insert","del","remove"], start?, loop?:{acc?:"sum|count|max|min|none", pred?:{op:"even|odd|gt|eq",v?}}, slice?:{a,b,s}, find?:{q}, split?:{sep,join} }`. Mỗi ô: chỉ số dương (trên), giá trị, chỉ số âm (dưới). Mặc định tools: list = index, edit, loop, slice; str = index, loop, slice, find, split.
  - Sự kiện: `index {i,v,err}` (err = IndexError), `edit {op,list,err}`, `loop {i,acc,done}`, `slice {a,b,s,out}`, `find {q,idx}`, `split {parts,joined}`, `value {tool,...}`.
- `color` `{ tools?:["rgb","depth","gradient"], start?:[r,g,b], depth?:{start?:8,depths?:[1,2,4,8,24],w?,h?}, gradient?:{from?,to?,t?} }`. Sự kiện: `rgb {r,g,b,hex}`, `depth {bits,colors,bytes}`, `gradient {t,r,g,b,hex}`, `value {tool,...}`. Chữ trên mẫu màu luôn nằm trong nhãn nền panel (không phụ thuộc màu mẫu).
- Chạm bật bit từng kênh: dùng widget `bits` (đã có); `color` dùng thanh trượt + mã nhị phân 8 bit. Cao ở mobile fs1: cells 235-280px, color 216-278px (khi có thanh chọn công cụ).

## vecedit (CSS: th-w-vec + chung th-w-common-2; JS phụ js/th-vec-ui.js + js/th-vec-nodes.js qua WJS; thêm 2026-12-19)
- Mô phỏng đồ hoạ vectơ kiểu Inkscape cho B12, B14, B15; SVG thuần; lớp riêng `ve-*`; dùng lại `.thw .thw-seg .thw-key .thw-box .thw-field .thw-range .thw-lab .thw-read .thw-big`. Thao tác điện thoại: chạm + nút to, không cần kéo tinh/hover/phím tắt (desktop kéo chuột/phím mũi tên trên hình nodes được).
- `vecedit` `{ tools?:["zoom","layers","nodes","textpath","export"] (một công cụ thì không hiện thanh chọn; mỗi tab bài nên chỉ 1-2 công cụ để vừa ~250px), zoom?:{max?:8,px?:16,focus?:[62,30]}, layers?:{items?:[{id,name,c,cx,cy,r}]}, nodes?:{pts?:[[x,y,0=điểm góc]...] (0-100)}, textpath?:{text?,path?:"wave|arc|circle|line",offset?}, export?:{w?:600,ratio?:[3,2],sizes?:[100,300,800,1600],svgKB?:2} }`.
- Chế độ: `zoom` (ảnh bitmap 16×16 vỡ hạt cạnh ảnh vectơ nét, thanh phóng 1-8×, chạm ảnh chọn chỗ xem); `layers` (chọn lớp + Lên/Xuống/Ẩn-Hiện, dòng đọc nêu lớp trên cùng và lớp bị che); `nodes` (đường cong; chọn điểm bằng chạm hoặc ‹ ›, nút ◀▲▼▶ bước 4 + thanh chọn Điểm/Tay/Tay vào, Trơn↔Góc, + Thêm giữ nguyên hình, Xoá); `textpath` (ô chữ, 4 đường, thanh dịch %); `export` (ô nhập px hoặc nút gợi ý → kích thước, số điểm ảnh, dung lượng chưa nén).
- Sự kiện: `zoom {z,px}`, `layer {act:select|move|hide, order[], top, hidden[]}`, `node {act:select|move|type|add|del, i, n, ntype:smooth|corner, x, y}` (khoá là `ntype`, không dùng `type` vì th-play gán `type` = tên sự kiện), `textpath {act:text|path|offset, path, text, offset}`, `export {w,h,px,bytes}`, `value {tool,...}`.
- Cao ở mobile fs1: zoom 220px, layers 248, nodes 250, textpath 250, export 217. Fs3/4: layers/nodes/zoom xếp dọc, hình giữ vuông.

- Khung bài mobile (2026-12): .th-app cao 100dvh-24px (kéo sát đáy); chỗ nút linh vật là đệm cuối vùng cuộn (--m-fab-safe 72px), nên widget thấy thêm ~72px so với trước (panel 457 -> 529px ở 375x553). Hàng tab: lưới N cột đều; fs3-4 bỏ dấu ✓ (gạch chân), nhãn không vừa 2 dòng thì thành danh sách dọc.

## Nút icon + nhãn: hết chỗ thì bỏ nhãn (user 2026-12-19)
Nút có icon kèm chữ dùng class `th-ib`, chữ bọc `<span class="th-lbl">`, bắt buộc có `aria-label` + `title` đầy đủ. CSS chung trong `th-ui.css`: khi cỡ chữ lớn (`.th-play.th-scroll` hoặc fs3/4) hoặc khung ≤340px thì `.th-lbl` ẩn, nút chỉ còn icon (≥44px, hình tròn 48px). Widget/thẻ mới dùng lại class này, không tự viết luật ẩn nhãn riêng. Mẫu: bước Học (`th-learn.js`: Bỏ qua, Tiếp/Thử ngay).

## Tab có icon (2026-12-19)
Dữ liệu bài ghi `tabs[i].icon: "tên-icon"`; th-play.js dựng `.thw-tab.th-tab-ic` = icon + `<span class="th-lbl">`, luôn có aria-label + title. Hàng tab hết chỗ hoặc fs3/4 và MỌI tab đều có icon thì thêm `.th-tabs-ic` (ẩn nhãn, vùng chạm >=44px, chọn báo bằng nền + viền + gạch chân đáy, không ✓); vẫn hết chỗ thì cuộn ngang. Tab không icon giữ như cũ. Không tự viết luật riêng.

## Màn rộng >=700px (web/iPad): khung widget (2026-12-19)
`.th-wbox` ở >=700px được căn giữa dọc-ngang trong `.th-sbox` (margin:auto, nội dung không bị kéo giãn) và có khoảng thở; KHÔNG dùng zoom/transform (làm sai toạ độ chạm canvas/kéo thả). Widget tự co giãn theo chiều rộng thì giữ nguyên.

## Màu vai trò (th-color.css, 2026-12-19)
Trang bài không được "một tông từ nền tới chữ": mỗi vùng chức năng một sắc, --accent (persona) vẫn là nhấn chính (nút chính, nút Chạy, pip/thanh). Tệp `engine/css/th-color.css` (nạp sau th-dark): token `--z-blue/green/amber/violet/rose` (+ `--z-on` chữ trên sắc đặc, `--z-mix` độ đậm nền nhạt, `--z-ln` độ đậm viền), có bản sáng (đậm, AA với chữ trắng) và tối (neon dịu, chữ tối). Gán sắc bằng `--zh` (từng tab / thẻ / ô pipe) và `--tab-hue` (do `.th-play:has(tab đang chọn)`, không cần JS), rồi tô bằng biến đó. Widget mới: dùng `var(--z-*)` + `color-mix(... var(--z-mix), var(--panel))`, không viết hex.

| Vùng | Sắc / token |
|---|---|
| Thanh nhiệm vụ `.th-mbar` | gradient accent 20% → blue 9%; pip đang = amber, xong = green |
| Tab `.th-tabs .thw-tab` thứ 1..5 | blue, green, amber, violet, rose (lặp); chưa chọn = viền + nền nhạt + gờ dưới cùng sắc; đang chọn = tô đặc sắc đó + ✓ / gạch đáy |
| Khung widget `.th-sbox` | gradient nhẹ theo `--tab-hue` (sắc tab đang chọn), viền cùng sắc |
| Thẻ gợi ý `.th-icard` 1..5 | blue, violet, green, amber, rose; badge đặc cùng sắc |
| Pipe `.pipe-track` | vào = blue, xử lí = violet, ra = green (nhãn `b` tô cùng sắc) |
| Thẻ kiến thức `.th-kcard` | amber nổi |
| Ô đọc kết quả `.thw-read`, ô hỏi nhanh `.th-ask .th-in` | blue nhạt (+ vạch trái) |
| Ví dụ bước Học `.th-lr-ex` | green nhạt |
| Từ khoá `.th-kw/.thw-kw` | `--kw` = amber (đậm, KHÔNG gạch chân/nền) |
| Đúng / sai | token sẵn có `--ok` / `--warn`, không dùng --z-green/rose cho trạng thái |
Mỗi màn tối đa 3–4 sắc cùng lúc; đừng thêm sắc thứ 6. Kiểm: check-contrast.js --theme=both (cả persona khác), ảnh sáng+tối.
