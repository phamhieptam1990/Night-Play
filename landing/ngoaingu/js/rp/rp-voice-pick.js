/* Bé tự CHỌN GIỌNG của linh vật, TÁCH RIÊNG theo ngôn ngữ (popup "Kiểu giọng", rp-voice-mode.js): giọng tiếng Anh (Kokoro) và giọng tiếng Việt (VieNeu) chọn độc lập.
   "" = Theo linh vật (giọng gán sẵn cho từng tính cách, rp-tts-play.js). Lưu trên máy (ng-rp-voice-en / ng-rp-voice-vi). Chỉ liệt kê giọng chủ site đã duyệt. */
import { el } from "../learn/ui-parts.js";
import { glyph } from "./rp-glyph.js";
import { pickSelect } from "../ui/pick-select.js";
const K = { en: "ng-rp-voice-en", vi: "ng-rp-voice-vi", ja: "ng-rp-voice-ja", ko: "ng-rp-voice-ko" }, OLD = "ng-rp-voice";
import { cardRow } from "./rp-voice-cards.js";
import { EN_VOICES, VI_VOICES, JA_VOICES, KO_VOICES, LIST } from "./rp-voice-list.js";
export { EN_VOICES, VI_VOICES, JA_VOICES, KO_VOICES };
/* lựa chọn kiểu cũ (một "cặp" Việt + Anh, khoá ng-rp-voice) vẫn được đọc nếu chưa chọn lại */
const LEGACY = { "truc-ly": ["Trúc Ly", "af_heart"], "my-duyen": ["Mỹ Duyên", "af_bella"], "thuy-dung": ["Thùy Dung", "af_sarah"], "kim-thanh": ["Kim Thanh", "bf_alice"],
  "thuc-doan": ["Thục Đoan", "af_sarah"], "hai-dang": ["Hải Đăng", "am_fenrir"], "quoc-tuan": ["Quốc Tuấn", "am_adam"], "thai-son": ["Thái Sơn", "am_liam"] };
const read = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
/* giọng bé đã chọn cho ngôn ngữ lang ("vi" | "en"); "" = theo linh vật */
export const chosen = (lang) => {
  const v = read(K[lang]);
  if (v) return LIST(lang).some((x) => x[0] === v) ? v : "";
  const p = LEGACY[read(OLD)];
  return p ? p[lang === "vi" ? 0 : 1] : "";
};
/* danh sách thẻ giọng cho một ngôn ngữ trong popup: bấm thẻ = nghe audio thu sẵn + chọn (rp-voice-cards.js); nhãn đổi được qua .rp-fs-t */
export function row(t, lang, onChange) {
  const save = (v) => {
    try { v ? localStorage.setItem(K[lang], v) : localStorage.removeItem(K[lang]); localStorage.removeItem(OLD); } catch (e) {}
  };
  return cardRow(t, lang, () => chosen(lang), save, onChange);
}

/* GIỌNG MÁY của môn đang học (en/ja/ko): người học chọn một giọng cài sẵn trong thiết bị (ví dụ Kyoko, Yuna); "" = tự động. Lưu theo tên giọng (ng-rp-dv-<lang>). */
const DV = (lang) => "ng-rp-dv-" + lang, PFX = { en: "en", ja: "ja", ko: "ko" };
export const chosenDevice = (lang) => (PFX[lang] ? read(DV(lang)) : "");
const sys = () => (typeof speechSynthesis !== "undefined" && speechSynthesis.getVoices ? speechSynthesis.getVoices() || [] : []);
export function deviceRow(t, lang, onChange) {
  const r = el("div", "rp-fs-row rp-vp"),
    ic = el("span", "rp-fs-ic"),
    lb = el("span", "rp-fs-t", t(lang === "ja" ? "rp.voiceJa" : lang === "ko" ? "rp.voiceKo" : "rp.voiceEn")),
    cur0 = chosenDevice(lang),
    sel = pickSelect({ id: "rpDv" + lang, label: lb.textContent, items: [{ v: "", t: t("rp.voiceSys") }], value: cur0, cls: "rp-vp-pick",
      onChange: (v) => { try { v ? localStorage.setItem(DV(lang), v) : localStorage.removeItem(DV(lang)); } catch (e) {} onChange && onChange(v); } });
  ic.append(glyph("voice", 18));
  sel.root.dataset.nounlock = "1";
  const fill = () => {   // giọng máy nạp chậm (voiceschanged): điền lại khi có
    const cur = chosenDevice(lang), vs = sys().filter((v) => (v.lang || "").toLowerCase().indexOf(PFX[lang]) === 0);
    sel.setItems([{ v: "", t: t("rp.voiceSys") }, ...vs.map((v) => ({ v: v.name, t: v.name }))], vs.some((v) => v.name === cur) ? cur : "");
  };
  fill();
  try { speechSynthesis.addEventListener("voiceschanged", fill); } catch (e) {}
  r.append(ic, lb, sel.root);
  return r;
}
