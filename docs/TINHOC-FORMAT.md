# Tin học tương tác (mọi lớp 3-12): hợp đồng khung (thêm bài/lớp chỉ cần dữ liệu + widget; kế hoạch nhiều lớp: docs/PLAN-TINHOC-MOI-LOP.md)

Trang: cổng chọn lớp `/tinhoc/`, lớp `/tinhoc/lop-N/` (đường tắt `/tinhoc`, `/tinhocN` → 301; đường cũ `/tinhoc/lop-10/` → 301 lớp 10). Nằm trong khu Ngoại Ngữ để dùng NGUYÊN lõi giao diện/cài đặt của nó (cỡ chữ 1–4, sáng/tối, mù màu, thanh đáy, nút linh vật + menu "Tôi", nút loa chung).
Không sửa tay `index.html`: sinh bằng `node scripts/ngoaingu/build-tinhoc.js [all|lop-N]` (kiểm cấu hình: `node scripts/ngoaingu/check-tinhoc-config.js`) (lấy vỏ từ `landing/ngoaingu/cong-cu/index.html`; chạy lại sau khi build.js sinh lại trang Công cụ). Sinh lại `landing/ngoaingu/shell.json` bằng `node scripts/ngoaingu/gen-shell.js` (precache offline của sw.js, không cần sửa sw.js).

## Cấu trúc
`landing/tinhoc/engine/` DÙNG CHUNG: `css/` (th-base, th-lab, th-play, th-fx, th-gate, th-age-*, th-w-*), `js/` (core, data, progress, fx, objects, lab-pos, lab, play, app, age, gate, persona, voice, icons sinh tự động), `widgets/<tên>.js`, `img/` (NOTICE.md, fluent/, tabler/). Dữ liệu từng lớp `lop-N/`: `config.js` (mục lục, READY, widgets, mascot từng chủ đề; mẫu docs/tinhoc-notes/_template-config.js), `intro.js` (màn mở đầu chủ đề), `lessons/bNN.js`, `img/hero/`.
Ba lớp trong một khung: **Lab = bản đồ hệ Mặt Trời** (mỗi chủ đề = một hành tinh thật, số chủ đề N bất kỳ 1..8) → **bàn chủ đề** (`#tN`: hành tinh to + thẻ bài, chạm thẻ là vào) → **sân chơi** (`#bNN`). Chuyển cảnh bằng zoom từ vật vừa chạm (tôn trọng reduced-motion).
Trạng thái = ánh sáng + hình: sắp có (nét đứt) / đang chờ (nhấp sáng) / xong (đặc + ✓), không chỉ màu. Bộ chọn 6 bạn: khóa `th-persona`, danh sách ở `landing/ngoaingu/js/th-personas.js` (chỉ bạn có `svg` hiện trong menu "Tôi").

## Thêm một bài mới (3 việc)
1. Tạo `lessons/bNN.js` (mẫu bên dưới). 2. Thêm số bài vào `READY` trong `lop-N/config.js`. 3. Nếu cần thao tác mới: viết widget (mục sau). Tên bài/chủ đề đã có sẵn trong `config.js`.

```js
TH.defineLesson("b04", {
  title: "Hệ nhị phân và dữ liệu số nguyên",
  fox: "Câu chào ngắn của Cyber Fox (1 câu).",
  tabs: [                                   // widget chính của bài; >1 phần tử thì hiện thanh tab, tự chuyển theo nhiệm vụ
    { name: "bits",    label: "Công tắc",   params: { bits: 8 } },
    { name: "divide2", label: "Chia cho 2", params: { n: 19 } }
  ],                                        // mỗi tab có thể thêm icon: "tên-icon" (TH.icon, vd { name:"slidefx", label:"Hiệu ứng", icon:"wave", ... }): hiện icon + nhãn; hết chỗ/cỡ chữ 3–4 chỉ icon (aria-label + title giữ nhãn). Chỉ chuyển sang icon khi MỌI tab đều có icon, nếu không thì hàng tab cuộn ngang như cũ
  missions: [                               // làm lần lượt; xong nhiệm vụ → sao + hiệu ứng, tự sang nhiệm vụ kế (không có nút Tiếp)
    { tab: 0, text: "Bật công tắc để tạo số 19", hint: "19 = 16 + 2 + 1.",
      when: { type: "value", v: 19 },       // khớp sự kiện widget phát: bằng giá trị, hoặc { gte, lte }, hoặc hàm (e) => bool
      say: "Câu Cyber Fox nói khi xong.", card: { title: "Thẻ kiến thức", text: "1–2 câu." } },
    { tab: 1, text: "11011 + 11010 = ?", ask: { type: "num", label: "Kết quả", answer: "110101" } }   // câu hỏi nhanh: type num | choice (options, answer = chỉ số) | tf (answer true/false)
  ],
  cards: [                                  // thẻ kiến thức bật lên (1 lần) khi chạm đúng thứ, độc lập nhiệm vụ
    { when: { type: "toggle", bit: 3, on: true }, title: "2³ = 8", text: "…" }
  ]
});
```
Quy tắc nội dung: lí thuyết KHÔNG là đoạn chữ dài, chỉ 1 câu của cáo + thẻ kiến thức ngắn; hạn chế trắc nghiệm chữ, ưu tiên nhiệm vụ làm trên chính widget; diễn đạt lại bằng lời mình (SGK có bản quyền), hình tự vẽ hoặc icon free trong `img/NOTICE.md`. Đủ nhiệm vụ → lưu `th10-progress` (`{done, stars, total}`), bộ phận trên vật thể sáng đặc.

## Thêm widget mới
Một tệp `widgets/<tên>.js` (+ `css/th-w-<tên>.css` nếu cần), thêm tên widget vào `config.widgets` của lớp dùng nó (và ánh xạ CSS vào `WCSS` của `scripts/ngoaingu/build-tinhoc.js`), chạy lại script. Hợp đồng `mount(el, params, api)` → `{ destroy }`: docs/TINHOC-WIDGETS.md.
```js
TH.widget("tên", function mount(host, params, ctx) {   // host: phần tử để dựng; ctx.emit(type, data) phát sự kiện cho nhiệm vụ/thẻ; ctx.fx
  // dựng bằng TH.h("div", {class, "aria-label", on:{click}}, …con) / TH.svg(…) / TH.icon("check")  (không innerHTML cho chữ người dùng)
  ctx.emit("value", { v: 19 });                      // sự kiện: { type, tab (tự thêm), ...data }
  return { destroy: function () {} };                // dọn timer/listener
});
```
Luật: chạm/bấm + bàn phím được, vùng chạm ≥44px, `aria-label` cho nút chỉ có icon, KHÔNG chỉ dựa màu (thêm ✓/nét đứt/chữ), màu CHỈ dùng biến theme (`--accent --on-accent --panel --line --ink --muted --bg --ok`), chữ ≥12px, dùng `ctx.fx`/`TH.fx` cho chuyển động (reduced-motion tự tắt), widget ≤ khoảng 150 dòng, dòng ≤200 ký tự.
Sự kiện hiện có: `bits` toggle{bit,on,v}/value{v}; `pipe` preset{i}/run{i}; `units` unit{unit}/value{unit,v}; `divide2` step{k,n}/done{n,bin}; `binadd` done{i,a,b}; `shapes` mode{mode}/move; `star` change{key,n,r,k}.

## Icon / hình (đã chốt, free)
Icon UI = **Tabler Icons** (MIT) sinh vào `js/th-icons.js` bằng `scripts/ngoaingu/gen-tinhoc-icons.js` (thêm icon: thêm 1 dòng vào MAP; cần `TABLER_DIR` trỏ tới `@tabler/icons` cài tạm bằng npm). Icon chủ đề ở Lab = **Fluent Emoji 3D** (MIT) trong `img/fluent/`. Nguồn + giấy phép: `img/NOTICE.md`, `img/*/LICENSE`. Không CDN. Widget/vật thể khác tự vẽ SVG.

## Kiểm trước khi báo xong
`check-fs-squeeze.js /tinhoc/lop-10/ [--click=".th-obj" --click=".th-part.pt-open"]` (lab, bàn, sân chơi; fs 1–4), `check-inclusive.js "/tinhoc/lop-10/#b04"` (P1:0 P2:0), `check-contrast.js <url> --theme=both`, `check-console.js --only=/tin-hoc-10/`, ảnh 375×553 + 390×664, sáng/tối, fs1/fs4. (`check-active-contrast.js` cố định danh sách trang Ngoại Ngữ nên không chạy được cho trang này.)

## Bổ sung (phong cách pro + 3D)
- Bài học có thêm `head: [đậm, nhấn]` (tiêu đề hai tông) và `hero: ""` (WebP <= 60KB, hiện ở thẻ chiến thắng).
- Màn mở đầu chủ đề lấy dữ liệu ở `lop-N/intro.js` (`TH.classes["lop-N"].intro[n] = {t:[đậm,nhấn], sub, l:[nhãn,chữ], r:[nhãn,chữ]}`), dựng bởi `th-open.js`.
- Hiệu ứng: `js/th-motion.js` + `css/th-motion.css`; widget mới chỉ cần dùng `T.fx.*` / `T.motion.*`, không tự chạy vòng lặp. Xem docs/TINHOC-STYLE-PRO.md.

## Bước "Học" (learn) — engine/js/th-learn.js + css/th-learn.css
Trường tuỳ chọn trong bài: `learn: [{ img, alt, t, x, ex }]` (3–5 thẻ). `img` = SVG tự vẽ (vd `/tinhoc/lop-10/img/learn/b01-1.svg`, sinh bằng scripts/ngoaingu/gen-tinhoc-learn-img.js), `alt` mô tả hình, `t` tiêu đề ngắn, `x` 1–2 câu ý chính, `ex` 1 ví dụ đời thường (hiện trong khung nét đứt).
Nhấn từ khoá bằng `**từ khoá**` (trong t/x/ex): nền accent mềm + gạch chân, chữ vẫn --ink. Mỗi thẻ chỉ 1–2 từ khoá; phần giải thích dùng màu nhạt hơn tiêu đề.
Hành vi: tự mở lần đầu mỗi bài (localStorage `th-learn-<id>`), nút sách cạnh nút loa mở lại; vuốt/Trước/Tiếp/chấm trang; nút loa đọc thẻ; "Thử ngay" (thẻ cuối) và "Bỏ qua" vào nhiệm vụ. Widget pipe: `params.machine` (ảnh máy) và `presets[i].icon` (icon ví dụ).
