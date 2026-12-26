# STATE C: xưởng đồ hoạ (b33, b12 đã dựng; b13, b14, b15 dùng lại bàn vẽ)
Chỉ làm trong worktree game-tinhoc. KHÔNG commit/push/deploy.

## Mốc
- Bàn vẽ core/draw-* xong; b33 (6 cảnh + sổ) và b12 (6 cảnh + sổ) xong; walk/extra/sotay đạt; đang chạy gate + inclusive.

## Bàn vẽ: cách dùng cho b13-b15
Tệp (core/): `draw-geo.js` hình · `draw-model.js` tờ, lớp, màu · `draw-render.js` SVG/canvas/bitmap/tệp .svg · `draw-board.js` bàn chạm ·
`draw-ui.js` khách Mèo Mây + khung tranh · `draw-cat.js` logo · `draw-app.js` khung cảnh · `draw-boot.js` khởi động · `draw-so.js` sổ 3D ·
`draw.css`, `draw-so.css`. Bài mẫu: `luot/b12/` (chép index.html, đổi class body và tệp css riêng).

```js
const doc = makeDoc(100, 100, [obj("star", { x: 50, y: 50, w: 40, h: 40, n: 5, ratio: .45, round: 0, fill: "#ffcf3d", stroke: "#1d2a55", sw: 2 })]);
const board = createBoard(host, { doc, label, select: true, move: true, handles: ["scale", "rotate"], square: () => ctrl, onSelect, onChange, onTap });
board.pick(id); board.sel; board.render(); board.at(clientX, clientY); board.screen(x, y); board.setDoc(d);
board.setView([x, y, w, h]); // phóng vào một vùng (null = cả tờ)
board.setOverlay((board) => [{ key, label, x, y, shape: "sq"|"circle"|"diamond", drag(x, y), end() }]); // tay nắm riêng
order(doc, id, "up"|"down"|"top"|"bottom"); add(doc, o); remove(doc, id); pickAt(doc, x, y, pad);
picture(doc, nhãn) · art(doc, nhãn, "good"|"bad") · paint(ctx2d, doc, x, y, k) · bitmap(doc, n) · pixelObjs(doc, n, {x, y, w, fix}) · toSVGText(doc) · downloadSVG
```
- Loại hình: rect{round}, ellipse, star{n, ratio, round}, poly{pts, open}, path{nodes:[{x,y,ix,iy,ox,oy,kind}], open}, text{text,size}, raw{d}, group{items, base}.
  Toạ độ pts/nodes là -0.5..0.5 theo w,h. `rule: "evenodd"` cho hình thủng.
- b13 (ghép hình): thêm loại bằng `registerShape("ten", o => d)`; Exclusion = một `d` ghép hai hình + `rule: "evenodd"`. Union/Intersection/Difference/Division
  chưa có: cần tự viết (mask/clip SVG hoặc tính đa giác). Sao: n, ratio, round đã có (Corners, tỉ lệ, Rounded).
- b14: path có nodes; `toNodes`, `editNodes`, `nodeGrips` đang nằm trong `luot/b12/acts3.js` (chuyển ra core khi b14 cần).
  Inkscape: thoi = góc, vuông = trơn/đối xứng, tròn = tự làm trơn (lớp .grip.diamond/.sq/.circle). Tay cầm Bézier và Put on Path chưa có.
- b15: group = Group/Ungroup; `pixelObjs` để minh hoạ PNG, dpi.

## Khung cảnh
`bootDraw({ id, title, fresh, acts: (hooks) => [...], book: newBook, openText, pageOf: [id trang theo cảnh] })`;
act = `{ title, reset(S), render(api) }`; api: S, world, say, bar(ghi chú, nút), save, finish, good, bad, render, rewind, go, later.
Theme tối theo `prefers-color-scheme` (máy đang để tối thì headless cũng tối: cổng phải đặt THEME=light và dark).

## Kiểm
`walk-b12.js|walk-b33.js <w> <h> <fs> <tag>` (chung walk-draw-lib.js), `extra-b12.js|extra-b33.js` (chung extra-draw-lib.js), `sotay.js`, `gate.js`.

## Mốc 26/12 sáng (sau khi mở quota)
Sửa thêm trong draw-so.css (chấm trang 3:1, sổ), draw.css (bỏ kệ), posterStart. gate.js mới có kiểm chấm trang. Đang chạy lại toàn bộ (b33 trước):
`zsh scratchpad/check-b33-b12.sh` -> check-b33.log / check-b12.log. Xong thì làm anh/b33-du.jpg, b12-du.jpg và nộp.
- 06:55: b33 walk 9 cỡ (sáng/tối), extra, sotay, inclusive sáng+tối đều đạt. Sửa chấm trang (viên nền) -> đang chạy gate b33 (scratchpad/gate-only.sh).
- 07:35: b33 XONG (gate 8/8 đợt đều so:0 sáng+tối, anh/b33-du.jpg). Đang kiểm b12 (scratchpad/check-b33-b12.sh BAI=b12).
- 09:10: sổ b33 đã đổi 4/5 nút chọn thành nhiều hàng (draw-so.css: .so-picks có >=4 nút; .so-answer thêm lề; ngang thấp ẩn so-kick sau khi trả lời). Luật chung cho sổ draw- (b13-b15 của agent khác cũng ăn theo). gate.js thêm kiểm "chữ sát mép" (.so-pick,.so-answer <4px). Đang chạy scratchpad/b12-final.sh.

## KẾT THÚC 26/12 09:55: b33 và b12 XONG (chưa commit)
- Ảnh: luu-phien-24-12/anh/b33-du.jpg, b12-du.jpg. Walk, extra, sotay, inclusive (P1:0 P2:0), gate sáng+tối đều đạt.
- Cho agent giữ b02, b13, b14, b15: các bài này nạp core/draw-so.css nên đã đổi theo (chấm trang có viên nền; >=4 nút chọn xuống hàng; đáp án thêm lề;
  máy ngang thấp ẩn "Gặp trong đề" sau khi trả lời; tên trang sổ giãn dòng). Nên chạy lại sotay + gate phần sổ của các bài đó.
- gate.js thêm một kiểm: chữ trong .so-pick/.so-answer cách mép nút <4px là trượt.
