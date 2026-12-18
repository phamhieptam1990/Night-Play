# Hợp đồng widget Tin học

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
- 7 widget hiện có: pipe, units, bits, divide2, binadd, shapes, star. Danh mục đích và gợi ý theo lớp: docs/PLAN-TINHOC-MOI-LOP.md mục 4.
