# Sổ tay mới (core/so/): cách dùng cho bài khác

Bài chỉ đưa DỮ LIỆU TRANG và CẢNH. Mẫu đầy đủ: `landing/tinhoc/luot/b05/so/`.

```js
import { createSo } from "../../core/so/so.js";   // nhớ nạp ../core/so/so.css trong index.html
const book = createSo({ id: "b05", title: "Sổ tay bài 5", stage, pages, toc: { scene, entries }, print: "<h1>…</h1>" });
book.from(() => "and");   // trang mở khi bấm nút sổ (id), null = mục lục
book.open("xor");
```
`stage` là sân khấu của core/stage.js (dùng chung một WebGL; sổ vẽ trên lớp 1, không đụng cảnh bài).

## Trang: chung `{ id, kind, name, scene, why? }`; `why: { text, view:{yaw,pitch}, box? }` = nút "Vì sao?" (nằm ở thanh đáy) lật cảnh
| kind | thêm | cảnh được gọi |
|---|---|---|
| `big` | `line, sub, state` | `set(state,{instant})`, `tap(v)` trả câu mới cho dòng phụ |
| `formula` | `line, sub, formula:{op, init, fn, unary?}` | `set(mảng 0/1,{instant})`; `spots[].v` = số thứ tự toán hạng |
| `compare` | `line, sub, items:[{id,name,short?,line}], keepName?, noRow?` | `set(id hoặc null,{say})`, `tap(v)` (chạm vật) trả câu cho dòng phụ |
| `steps` | `sub?, toggle?, steps:[{line, state}]` | `set(state,{instant})`; `toggle`: state là mảng 0/1, chạm công tắc v thì sang bước khớp |
| `quiz` | `q, options, answer, after, wait?` | `set()` trạng thái chờ, `run(done)` chạy rồi gọi `done()` |

`noRow`: khỏi hàng nút chữ vì chỗ chạm đã nằm trên vật. `keepName`: chọn thứ khác không đổi tên trang.
Trên 8 trang thì thanh đáy đếm "3/12" thay cho chấm. Giữ tối đa khoảng 30 từ một lúc; ý dài thì dùng `steps`.

## Cảnh: `(ctx) => ({ box, view, spots, set, tap?, run?, why?, enter? })`
- `ctx`: `group, mat, b` (Builder), `lamps, wire(segs,o), label(), tick(f), later(ms,f)` (tự huỷ khi đổi trang), `sound, reduce, actors`.
- `box` `[x0,y0,z0,x1,y1,z1]`: khối vật chính + hai bạn. Dựng CAO, cỡ khoảng 4 x 5.5 (rộng x cao): một bố cục vừa điện thoại dọc,
  iPad, máy tính (vật chính chiếm chừng 55-65% chiều cao). Khung bè ngang sẽ để trống nửa màn điện thoại.
- Phòng phải tràn ngang (b05 `room()` + `decor.js`: tường 48 rộng): ở màn rộng phần tường, đồ đạc nằm sau cột chữ. Tường cao dưới 24 (khoảng cách tầng).
- Hai bạn đứng dưới sàn, hai mép (`x ≈ ±1.65`), công tắc đặt từ `y ≥ 1.8` để không bị che.
- `spots`: `[{ key, v, at:[x,y,z], size, label, hint }]` = nút trong suốt trên vật; chạm thì trang nhận `v`.
- `why(on)`: phần "cắt lớp" (b05 dùng `xray()` trong room.js).
- Cảnh KHÔNG gọi core/sound.js; dùng `ctx.sound`: `clack(on), current(giây), ding(), fade(), bit(v), note(i), meow(), tick(), swoosh(),
  zip(bên), sun(ngày), paint(k), gate(k, v)`. Phát tiếng đúng lúc hình đổi.

## Mục lục
`toc.entries`: `[{ label, id, key?, icon? }]` (`key` để tìm, `icon` = ruột SVG 24x24 gợi ý khái niệm).
`toc.scene(ctx)` trả `{ box, view, cells:[{at,w,h}], light(danhSách) }`: một hình của thế giới bài, mỗi ô một mục, đủ bằng số entries.

## Bài khác muốn dùng bộ này
1. `<bài>/so/`: `pages.js` (PAGES, ENTRIES), các `scene-*.js`, `index.js` gọi `createSo`; nạp `../core/so/so.css` trong index.html.
2. `main.js`: thay `createBook` cũ bằng sổ mới, `book.from(() => id)` theo cảnh đang đứng, `notes`/`onEnd` mở `book.open(0)`.
3. Giữ `PRINT` và `openText` (bản không WebGL) từ sotay.js cũ; walk/sotay robot tự nhận sổ mới (`book.list` không có).
