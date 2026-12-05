/* Hộp "AI nhớ gì" trong menu màn gọi: xem bản tóm tắt học tập, tải một bản sao (JSON), "Quên tất cả" (xoá bản trên máy + bản trên máy chủ nếu có gói AI). Xoá hai bước để khỏi bấm nhầm. */
import { el } from "../learn/ui-parts.js";
import { get, forget, sync } from "./rp-memory.js";
import "./rp-fontsize.js";   // áp cỡ chữ đã lưu (--rp-fs)
import { xBtn } from "./rp-xbtn.js";
import { authHeaders, isActive, readPass } from "./rp-pass.js";

const chips = (items) => {
  const d = el("div", "rp-mem-chips");
  items.forEach((x) => d.appendChild(el("span", "rp-mem-chip", x)));
  return d;
};
async function forgetAll() {
  forget();
  const pass = readPass();
  if (isActive(pass) && pass.token) {
    try {
      await fetch("/api/ngai/memory", { method: "DELETE", headers: authHeaders() });
    } catch (e) {}
  }
}
function download(p) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: "application/json" })),
    a = el("a");
  a.href = url;
  a.download = "ai-memory.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function openMemory({ t, sc }) {
  await sync();   // bản mới nhất từ server (nếu có gói); lỗi thì dùng bản trên máy
  const p = get(),
    wrap = el("div", "rp-mem"),   // sc: bảng màu theo bối cảnh của màn gọi (rp-call-skin.css)
    box = el("div", "rp-mem-box"),
    close = () => wrap.remove(),
    has = !!(p && (p.sessions || (p.topics && p.topics.length)));
  if (sc) wrap.dataset.sc = sc;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", t("rp.memTitle"));
  box.appendChild(el("h2", "", t("rp.memTitle")));
  if (!has) box.appendChild(el("p", "rp-mem-empty", t("rp.memEmpty")));
  else {
    if (p.level) box.append(el("h3", "", t("rp.memLevel")), chips([p.level + " · " + t("rp.memSessions", { n: p.sessions || 0 })]));
    if ((p.topics || []).length) box.append(el("h3", "", t("rp.memTopics")), chips(p.topics.map((x) => x.title)));
    if ((p.words || []).length) box.append(el("h3", "", t("rp.memWords")), chips(p.words.slice(-12).map((x) => x.w + (x.vi ? " — " + x.vi : ""))));
    if ((p.mistakes || []).length) box.append(el("h3", "", t("rp.memMist")), chips(p.mistakes.slice(0, 4).map((x) => x.better)));
    if (p.lastSummary) box.appendChild(el("p", "rp-mem-note", p.lastSummary));
  }
  const row = el("div", "rp-mem-row"),
    exp = el("button", "rp-mem-btn", t("rp.memExport")),
    del = el("button", "rp-mem-btn danger", t("rp.memForget")),
    ok = xBtn(t("rp.close"), close);   // chỉ icon × ở góc trên phải
  [exp, del].forEach((b) => (b.type = "button"));
  exp.disabled = del.disabled = !has;
  exp.onclick = () => download(p);
  let armed = false;
  del.onclick = async () => {
    if (!armed) return ((armed = true), (del.textContent = t("rp.memSure")), setTimeout(() => ((armed = false), (del.textContent = t("rp.memForget"))), 4000));
    await forgetAll();
    box.replaceChildren(el("h2", "", t("rp.memTitle")), el("p", "rp-mem-empty", t("rp.memGone")), ok);   // ok = nút ×
  };
  wrap.onclick = (e) => e.target === wrap && close();
  row.append(exp, del);
  box.append(row, ok);   // ok (nút ×) được đưa lên đầu hộp bằng CSS (position: absolute)
  wrap.appendChild(box);
  document.body.appendChild(wrap);
  ok.focus();
}
