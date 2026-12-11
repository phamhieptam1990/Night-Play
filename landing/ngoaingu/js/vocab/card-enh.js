/* Bổ sung hiển thị cho thẻ từ trên mobile (thẻ kết quả Từ điển .m-dict-view và thẻ chế độ Danh sách .vs-grid), gọi từ fit-word.js (chạy lặp, idempotent):
   (1) nghĩa tiếng Việt lên đầu: bản dịch tự động ".vc-auto" bỏ "≈ … · dịch tự động" thành tiêu đề ".vc-vi"; định nghĩa tiếng Anh thành ".vc-def" (nhỏ, xám, ≤3 dòng);
   (2) định nghĩa bị cắt thì có "Xem thêm" mở popup đáy (more-pop.js); (3) mọi chú thích (dịch tự động, "Ghép tự động…", nguồn) gộp vào MỘT nút ⓘ mở popup. */
import { openPop } from "./more-pop.js";
const tx = (n) => (n ? n.textContent.trim() : "");
function notes(c) {
  const au = c.querySelector(".vc-auto");
  return [au && au.dataset.note, tx(c.querySelector(".vc-pv")), tx(c.querySelector(".vc-src"))].filter(Boolean);
}
function popText(title, lines, from) {
  const box = document.createElement("div");
  lines.forEach((s) => { const p = document.createElement("p"); p.className = "m-pop-p"; p.textContent = s; box.appendChild(p); });
  openPop(title, box, from);
}
export function enhanceCard(c, vi) {
  if (!vi) {   /* nhãn 4 ô hành động một dòng: bản EN dùng nhãn ngắn */
    const w = c.querySelector(".vc-write"), ms = c.querySelector(".vc-mic span"), r = c.querySelector(".vc-real-a");
    if (w && w.textContent !== "Write") w.textContent = "Write";
    if (ms && ms.textContent !== "Speak") ms.textContent = "Speak";
    if (r) r.dataset.lab = "Voices";
  }
  if (c.classList.contains("slide")) return;   /* thẻ Slide chỉ cần nhãn ngắn */
  const au = c.querySelector(".vc-auto"), m = c.querySelector(".vc-m"), gl = c.querySelector(".vc-gl");
  if (au && !au.hidden && !au.dataset.note) {
    const k = au.textContent.match(/^≈\s*(.*?)\s*·\s*(.*)$/);
    if (k) { au.dataset.note = k[2]; au.textContent = k[1]; au.classList.add("vc-vi"); if (m) m.classList.add("vc-def"); }
  }
  if (gl) gl.classList.add("vc-def");
  const mv = c.querySelector(".vc-head .vc-round.vc-more"), mc = c.querySelector(".vc-mic");
  if (mv && mc && mv.parentElement !== c) mc.insertAdjacentElement("afterend", mv);   /* nút Ví dụ nằm trong .vc-top (đầu thẻ): dời xuống hàng 4 ô hành động */
  c.querySelectorAll(".vc-vi, .vc-m").forEach((t) => t.classList.toggle("vc-long", !t.classList.contains("vc-def") && t.textContent.trim().length > 34));
  c.querySelectorAll(".vc-def, .vc-long").forEach((def) => {   /* nghĩa dài / định nghĩa bị cắt 3 dòng → "Xem thêm" */
    if (def.nextElementSibling?.classList.contains("vc-defmore") || def.scrollHeight <= def.clientHeight + 1) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "vc-defmore"; b.textContent = vi ? "Xem thêm" : "See more";
    b.onclick = () => popText(vi ? "Nghĩa" : "Meaning", [def.textContent.trim()], b);
    def.insertAdjacentElement("afterend", b);
  });
  if (!c.querySelector(".vc-info") && notes(c).length) {
    const i = document.createElement("button");
    i.type = "button"; i.className = "vc-info"; i.textContent = "ⓘ"; i.setAttribute("aria-label", vi ? "Ghi chú về nội dung thẻ" : "About this card");
    i.onclick = () => popText(vi ? "Ghi chú" : "Notes", notes(c), i);
    c.appendChild(i);
  }
}
