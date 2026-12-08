/* KIỂU GIỌNG ĐỌC (menu ⋯ → "Kiểu giọng"): popup cho người học chọn 1 trong 3 + chọn giọng người nói (rp-voice-pick.js), lưu trên máy (ng-voice-mode). rp-tts-play.js đọc mode() mỗi lần đọc một câu.
   split  = hai giọng riêng: tiếng Anh Kokoro + tiếng Việt VieNeu (mặc định; tiếng Anh chuẩn nhất)
   one    = MỘT giọng VieNeu đọc cả Việt lẫn Anh (liền mạch, không đổi giọng giữa câu, tiếng Anh phẳng hơn)
   device = giọng có sẵn trong máy (Web Speech), không gọi máy chủ giọng */
import { el } from "../learn/ui-parts.js";
import { glyph } from "./rp-glyph.js";
import { stopSample } from "./rp-voice-cards.js";
import { row as voiceRow, deviceRow } from "./rp-voice-pick.js";   // chọn giọng người nói: Anh và Việt chọn riêng, nằm TRONG popup này
import { xBtn } from "./rp-xbtn.js";
import { inCall } from "./rp-skin-vars.js";   // khung kính .rp-mem cùng tông bối cảnh màn gọi (như "AI nhớ gì")
const KEY = "ng-voice-mode";
export const MODES = ["split", "one", "device"];
export const mode = () => {
  try { const v = localStorage.getItem(KEY); return MODES.includes(v) ? v : "split"; } catch (e) { return "split"; }
};
const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };

/* lang = môn đang học (en | ja | ko). Nhật: Kokoro (không có "Một giọng"); Hàn: máy chủ chưa đọc được → giọng của môn là GIỌNG MÁY (chọn trong số giọng cài sẵn) */
function openDialog(t, lang, onPick) {
  const en = lang === "en", srv = true, modes = en ? MODES : MODES.filter((m) => m !== "one"), cur = () => (modes.includes(mode()) ? mode() : "split");
  const ov = el("div", "rp-mem rp-vm-ov"), vEn = srv ? voiceRow(t, lang) : deviceRow(t, lang), vDev = srv ? deviceRow(t, lang) : vEn, vVi = voiceRow(t, "vi"), box = el("div", "rp-mem-box rp-vm-box"), list = el("div", "rp-vm-list"), prev = document.activeElement;
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-label", t("rp.vmode"));
  const close = () => { stopSample(); document.removeEventListener("keydown", key, true); ov.remove(); prev && prev.focus && prev.focus(); };
  const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
  const paint = () => {
    const m = cur();
    [...list.children].forEach((b) => b.setAttribute("aria-checked", String(b.dataset.m === m)));
    if (srv) { vEn.hidden = m !== "split"; vDev.hidden = m !== "device"; } else vEn.hidden = false;   // Nhật/Hàn: MỘT ô giọng máy dùng chung cho hai kiểu; hai giọng: giọng của môn (Anh: Kokoro; Nhật/Hàn: giọng máy) + giọng Việt; một giọng: chỉ giọng Việt (VieNeu đọc cả Anh); giọng máy: chỉ giọng máy của môn
    vVi.hidden = m === "device";
    vDev.hidden = m !== "device";
    vVi.querySelector(".rp-fs-t").textContent = t(m === "one" ? "rp.voice" : "rp.voiceVi");
    list.querySelector('[data-m="split"] span').textContent = t(en ? "rp.vm.splitD" : "rp.vm.splitJ");
  };
  modes.forEach((m) => {
    const b = el("button", "rp-vm-opt"), n = el("b", "", t("rp.vm." + m)), d = el("span", "", t("rp.vm." + m + "D"));
    b.type = "button";
    b.dataset.m = m;
    b.setAttribute("role", "radio");
    b.append(n, d);
    b.onclick = () => { save(m); paint(); onPick && onPick(m); };
    list.append(b);
  });
  const ok = el("button", "rp-mem-btn main rp-vm-ok", t("rp.vmClose"));
  ok.type = "button";
  ok.onclick = close;
  [vEn, vVi, vDev].forEach((v) => v.classList.add("rp-vm-vp"));
  box.append(xBtn(t("rp.close"), close), el("h2", "", t("rp.vmode")), list, vEn, vVi, vDev, ok);
  inCall(ov);
  ov.append(box);
  ov.onclick = (e) => e.target === ov && close();
  document.addEventListener("keydown", key, true);
  document.body.append(ov);
  paint();
  (list.querySelector('[aria-checked="true"]') || ok).focus();
}

/* hàng trong menu ⋯: bấm mở popup; bên phải hiện kiểu đang dùng */
export function row(t, lang, onChange) {
  const cur0 = () => (lang !== "en" && mode() === "one" ? "split" : mode()), b = el("button", "rp-fs-row rp-vm-row"), ic = el("span", "rp-fs-ic"), lb = el("span", "rp-fs-t", t("rp.vmode")), v = el("span", "rp-vm-v", t("rp.vm." + cur0()));
  b.type = "button";
  ic.append(glyph("voice", 18));
  b.append(ic, lb, v);
  b.onclick = (e) => { e.stopPropagation(); openDialog(t, lang, (m) => { v.textContent = t("rp.vm." + m); onChange && onChange(m); }); };
  return b;
}
