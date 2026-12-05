/* Chọn "bộ nghe" trong menu ⋯: Whisper chạy trên máy (Tai Thính mặc định, Thiên Nhĩ mạnh hơn tải thêm) hoặc Web Speech của trình duyệt (Tai Nhanh).
   CHỈ HIỆN những lựa chọn máy hỗ trợ (cái nào không hỗ trợ thì ẩn hẳn); còn dưới 2 lựa chọn thì ẩn cả mục menu.
   row(t, ui, sc): mục menu; bấm mở hộp chọn (cùng kiểu hộp "AI nhớ gì"). Đổi bộ nghe = lưu lựa chọn + dựng lại worker (stt/engine.js reset). */
import { el } from "../learn/ui-parts.js";
import { MODELS, current, choose, gpuOk, cached } from "../stt/models.js";
import * as Eng from "../stt/engine.js";
import * as Speech from "../learn/speech.js";
import { xBtn } from "./rp-xbtn.js";

const L = (o, ui) => o[ui === "en" ? "en" : "vi"];
/* các bộ nghe máy này hỗ trợ: Whisper cần Worker + WASM + micro; Thiên Nhĩ cần thêm WebGPU fp16; Web Speech cần API của trình duyệt */
async function available() {
  const gpu = Speech.localOk() && (await gpuOk());
  return MODELS.filter((m) => (m.kind === "native" ? Speech.nativeOk() : m.gpuOnly ? gpu : Speech.localOk()));
}
export function row(t, ui, sc) {
  const b = el("button", "rp-mi"),
    ic = el("span", "rp-mi-ic", "🎧");
  b.type = "button";
  const paint = () => b.replaceChildren(ic, el("span", "rp-mi-t", t("rp.ls")), el("span", "rp-mi-v", current().name));
  paint();
  b.hidden = true;   // hiện khi biết có từ 2 lựa chọn trở lên
  available().then((a) => { b.hidden = a.length < 2; if (a.length && !a.some((m) => m.id === current().id)) paint(); });
  b.onclick = () => { b.closest(".rp-menu").hidden = true; open(t, ui, sc, paint); };
  return b;
}
async function open(t, ui, sc, onChange) {
  const wrap = el("div", "rp-mem rp-ls"),
    box = el("div", "rp-mem-box"),
    opts = await available(),
    gpu = await gpuOk(),
    close = () => { off(); wrap.remove(); },
    list = el("div", "rp-ls-list");
  if (sc) wrap.dataset.sc = sc;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.append(el("h2", "", t("rp.lsTitle")), el("p", "rp-mem-note", t("rp.lsNote")), list);
  wrap.onclick = (e) => e.target === wrap && close();
  box.prepend(xBtn(t("rp.close"), close));   // nút đóng: chỉ icon ×, góc trên phải
  wrap.append(box);
  document.body.appendChild(wrap);
  const have = {};
  for (const m of MODELS) have[m.id] = await cached(m);
  const off = Eng.onProgress(() => draw());
  function draw() {
    list.replaceChildren(...opts.map((m) => {
      const native = m.kind === "native", mine = current().id === m.id, st = Eng.state(), mb = native ? 0 : gpu || !m.mb.wasm ? m.mb.gpu : m.mb.wasm,
        blocked = false,
        c = el("div", "rp-ls-card" + (mine ? " on" : "")),
        btn = el("button", "rp-mem-btn" + (mine ? "" : " main"));
      btn.type = "button";
      c.append(el("b", "rp-ls-name", m.name), el("p", "rp-ls-desc", L(m.desc, ui)));   // không hiện dòng tên mô hình (Whisper…) cho gọn
      if (mine && !native && !st.ready && !st.fail) {
        const bar = el("div", "rp-ls-bar"), i = el("i");
        i.style.width = st.pct + "%";
        bar.append(i);
        c.append(bar, el("small", "rp-ls-sub", t("rp.lsBusy", { p: st.pct })));
        return c;
      }
      btn.disabled = mine || blocked;
      btn.textContent = mine ? t("rp.lsNow") : native || have[m.id] ? t("rp.lsUse") : t("rp.lsGet", { mb });
      btn.onclick = () => { choose(m.id); native ? Eng.stop() : Eng.reset(); onChange(); draw(); };   // Web Speech: nhả mô hình Whisper; Whisper: dựng lại worker + tải
      c.append(btn);
      return c;
    }));
  }
  draw();
}
