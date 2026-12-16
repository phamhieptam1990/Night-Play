/* Bảng IPA tiếng Anh: 44 âm (data/ipa.json do scripts/ngoaingu/gen-ipa.js sinh),
  lọc theo nhóm, mỗi âm 2 từ ví dụ bấm để nghe (giọng sẵn có của site, đọc CẢ TỪ, không đọc âm đơn lẻ) + mô tả khẩu hình bằng chữ. */
import { el } from "./t-i18n.js";
import { bindSpeak } from "../ui/speak-btn.js";
import { icon } from "../icons.js";
let DATA = null;
const load = async () => { if (DATA) return DATA; try { const r = await fetch("/ngoaingu/data/ipa.json"); DATA = r.ok ? await r.json() : null; } catch (e) { DATA = null; } return DATA; };
export async function ipaView(o) {
  const { tt, ui } = o, v = el("div", "ti"), d = await load();
  if (!d) { v.append(el("p", "tw-status warn", tt("ipaFail"))); return v; }
  let g = "all";
  const tabs = el("div", "ti-tabs"), grid = el("div", "ti-grid"), note = el("p", "ti-note", tt("ipaNote")), nv = el("p", "tw-status warn", tt("ipaNoVoice"));
  tabs.setAttribute("role", "group"); nv.hidden = true;
  const miss = () => { nv.hidden = false; };
  function draw() {
    [...tabs.children].forEach((b) => { const on = b.dataset.g === g; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    grid.replaceChildren(...d.items.filter((x) => g === "all" || x.group === g).map((x) => {
      const c = el("article", "ti-c"), h = el("div", "ti-h"), ws = el("div", "ti-w");
      h.append(el("b", "ti-ipa", "/" + x.ipa + "/"));
      x.words.forEach((w) => { const b = el("button", "ti-word"); b.append(icon("speaker", 20), " " + w); b.type = "button"; b.lang = "en"; b.setAttribute("aria-label", tt("ipaHear", { w })); bindSpeak(b, w, "en", { onNoVoice: miss, onstart: () => { nv.hidden = true; } });
        ws.append(b); });
      c.append(h, ws, el("p", "ti-d", ui === "en" ? x.en : x.vi));
      return c;
    }));
  }
  ["all", ...d.groups].forEach((k) => {
    const b = el("button", "ti-tab", k === "all" ? tt("ipaAll") : tt("g_" + k));
    b.type = "button"; b.dataset.g = k; b.onclick = () => { g = k; draw(); };
    tabs.append(b);
  });
  v.append(tabs, nv, grid, note);
  draw();
  return v;
}
