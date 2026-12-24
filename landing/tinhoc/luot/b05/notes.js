/* "Ghi lại": đủ kiến thức bài 5, mở ở cuối. Không thẻ viền: chữ lớn + hàng đèn minh hoạ. */
import { $, el } from "../core/ui.js";

const dot = (v) => `<i class="d${v ? " on" : ""}">${v}</i>`;
const row = (label, cells) => `<li><span>${label}</span><b>${cells.map(dot).join("")}</b></li>`;
const HTML = `
<p class="lead">Dữ liệu lôgic chỉ có hai giá trị: <em>Đúng (True, 1)</em> và <em>Sai (False, 0)</em>.</p>
<p class="hint">Bốn cột đèn là p, q theo thứ tự: 0 0 · 0 1 · 1 0 · 1 1</p>
<ul class="tbl">${row("p", [0, 0, 1, 1])}${row("q", [0, 1, 0, 1])}</ul>
<h3>AND <small>và · nối tiếp</small></h3><p>Chỉ đúng khi cả hai cùng đúng.</p><ul class="tbl">${row("p AND q", [0, 0, 0, 1])}</ul>
<h3>OR <small>hoặc · song song</small></h3><p>Đúng khi ít nhất một cái đúng.</p><ul class="tbl">${row("p OR q", [0, 1, 1, 1])}</ul>
<h3>XOR <small>hoặc loại trừ · cầu thang</small></h3><p>Đúng khi hai cái khác nhau.</p><ul class="tbl">${row("p XOR q", [0, 1, 1, 0])}</ul>
<h3>NOT <small>phủ định · cảm biến sáng</small></h3><p>Đảo lại: đúng thành sai, sai thành đúng.</p><ul class="tbl">${row("NOT p", [1, 1, 0, 0])}</ul>
<h3>Ghép lại <small>biểu thức lôgic</small></h3>
<p>Trong ngoặc tính trước. <em>(p AND q) OR r</em> đúng khi p, q cùng đúng, hoặc r đúng.</p>
<p><em>p AND NOT p</em> luôn sai: p không thể vừa đúng vừa sai.</p>
<p>Với dãy bit, làm từng cặp bit cùng cột: <em>1100 AND 1010 = 1000</em>, <em>1100 OR 1010 = 1110</em>, <em>1100 XOR 1010 = 0110</em>.</p>`;

let last;
export function openSheet(title, build, onClose) {
  const m = $("#modal");
  closeSheet();
  last = document.activeElement;
  const close = el("button", { type: "button", class: "x", "aria-label": "Đóng", "data-k": "close", text: "Đóng" });
  const h = el("h2", { text: title, id: "shT" });
  const body = el("div", { class: "body" });
  const sh = el("section", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "shT" }, [close, h, body]);
  const done = () => { closeSheet(); onClose?.(); };
  close.onclick = done;
  sh.addEventListener("keydown", (e) => {
    if (e.key === "Escape") done();
    if (e.key !== "Tab") return;
    const f = [...sh.querySelectorAll("button, a[href], input")];
    const k = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  });
  m.append(sh);
  build(body);
  close.focus({ preventScroll: true });
}
export function closeSheet() {
  const m = $("#modal");
  if (!m.firstChild) return;
  m.textContent = "";
  last?.focus?.({ preventScroll: true });
}

export function openNotes(pager) {
  openSheet("Ghi lại nè", (body) => {
    body.innerHTML = HTML;
    body.append(el("p", { class: "end", text: "Hết bài 5. Em vừa thắp sáng cả căn nhà." }));
    const again = el("button", { type: "button", class: "act", text: "Xem lại từ đầu", "data-k": "again" });
    again.onclick = () => { closeSheet(); pager?.go(0); };
    body.append(again);
  });
}
