/* Bé tự CHỌN GIỌNG của linh vật, TÁCH RIÊNG theo ngôn ngữ (popup "Kiểu giọng", rp-voice-mode.js): giọng tiếng Anh (Kokoro) và giọng tiếng Việt (VieNeu) chọn độc lập.
   "" = Theo linh vật (giọng gán sẵn cho từng tính cách, rp-tts-play.js). Lưu trên máy (ng-rp-voice-en / ng-rp-voice-vi). Chỉ liệt kê giọng chủ site đã duyệt. */
import { el } from "../learn/ui-parts.js";
import { glyph } from "./rp-glyph.js";
const K = { en: "ng-rp-voice-en", vi: "ng-rp-voice-vi", ja: "ng-rp-voice-ja", ko: "ng-rp-voice-ko" }, OLD = "ng-rp-voice";
/* [id gửi lên máy chủ, tên hiện ra, giới ("f" nữ | "m" nam), vùng giọng] */
export const EN_VOICES = [
  ["af_heart", "Heart", "f", "US"], ["af_bella", "Bella", "f", "US"], ["af_sarah", "Sarah", "f", "US"], ["bf_alice", "Alice", "f", "UK"],
  ["am_adam", "Adam", "m", "US"], ["am_fenrir", "Fenrir", "m", "US"], ["am_liam", "Liam", "m", "US"],
];
export const VI_VOICES = [
  ["Trúc Ly", "Trúc Ly", "f"], ["Mỹ Duyên", "Mỹ Duyên", "f"], ["Thùy Dung", "Thùy Dung", "f"], ["Kim Thanh", "Kim Thanh", "f"], ["Thục Đoan", "Thục Đoan", "f"],
  ["Hải Đăng", "Hải Đăng", "m"], ["Quốc Tuấn", "Quốc Tuấn", "m"], ["Thái Sơn", "Thái Sơn", "m"],
];
export const JA_VOICES = [["jf_alpha", "Alpha", "f"], ["jf_gongitsune", "Gongitsune", "f"], ["jf_nezumi", "Nezumi", "f"], ["jf_tebukuro", "Tebukuro", "f"], ["jm_kumo", "Kumo", "m"]];   // Kokoro tiếng Nhật
export const KO_VOICES = [["KR", "Melo", "f"]];   // MeloTTS tiếng Hàn: một giọng
/* lựa chọn kiểu cũ (một "cặp" Việt + Anh, khoá ng-rp-voice) vẫn được đọc nếu chưa chọn lại */
const LEGACY = { "truc-ly": ["Trúc Ly", "af_heart"], "my-duyen": ["Mỹ Duyên", "af_bella"], "thuy-dung": ["Thùy Dung", "af_sarah"], "kim-thanh": ["Kim Thanh", "bf_alice"],
  "thuc-doan": ["Thục Đoan", "af_sarah"], "hai-dang": ["Hải Đăng", "am_fenrir"], "quoc-tuan": ["Quốc Tuấn", "am_adam"], "thai-son": ["Thái Sơn", "am_liam"] };
const read = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
const LIST = (lang) => (lang === "vi" ? VI_VOICES : lang === "ja" ? JA_VOICES : lang === "ko" ? KO_VOICES : EN_VOICES);
/* giọng bé đã chọn cho ngôn ngữ lang ("vi" | "en"); "" = theo linh vật */
export const chosen = (lang) => {
  const v = read(K[lang]);
  if (v) return LIST(lang).some((x) => x[0] === v) ? v : "";
  const p = LEGACY[read(OLD)];
  return p ? p[lang === "vi" ? 0 : 1] : "";
};
/* hàng chọn giọng cho một ngôn ngữ trong popup; nhãn đổi được qua .rp-fs-t */
export function row(t, lang, onChange) {
  const r = el("label", "rp-fs-row rp-vp"),
    ic = el("span", "rp-fs-ic"),
    lb = el("span", "rp-fs-t", t(lang === "vi" ? "rp.voiceVi" : lang === "ja" ? "rp.voiceJa" : lang === "ko" ? "rp.voiceKo" : "rp.voiceEn")),
    sel = el("select", "rp-vp-sel");
  ic.append(glyph("voice", 18));
  sel.setAttribute("aria-label", lb.textContent);
  sel.dataset.nounlock = "1";
  sel.append(new Option(t("rp.voiceAuto"), ""), ...LIST(lang).map((v) => new Option(v[1] + " · " + t(v[2] === "f" ? "rp.female" : "rp.male") + (v[3] ? " " + v[3] : ""), v[0])));
  sel.value = chosen(lang);
  sel.onclick = (e) => e.stopPropagation();
  sel.onchange = () => {
    try { sel.value ? localStorage.setItem(K[lang], sel.value) : localStorage.removeItem(K[lang]); localStorage.removeItem(OLD); } catch (e) {}
    onChange && onChange(sel.value);
  };
  r.append(ic, lb, sel);
  return r;
}

/* GIỌNG MÁY của môn đang học (en/ja/ko): người học chọn một giọng cài sẵn trong thiết bị (ví dụ Kyoko, Yuna); "" = tự động. Lưu theo tên giọng (ng-rp-dv-<lang>). */
const DV = (lang) => "ng-rp-dv-" + lang, PFX = { en: "en", ja: "ja", ko: "ko" };
export const chosenDevice = (lang) => (PFX[lang] ? read(DV(lang)) : "");
const sys = () => (typeof speechSynthesis !== "undefined" && speechSynthesis.getVoices ? speechSynthesis.getVoices() || [] : []);
export function deviceRow(t, lang, onChange) {
  const r = el("label", "rp-fs-row rp-vp"),
    ic = el("span", "rp-fs-ic"),
    lb = el("span", "rp-fs-t", t(lang === "ja" ? "rp.voiceJa" : lang === "ko" ? "rp.voiceKo" : "rp.voiceEn")),
    sel = el("select", "rp-vp-sel");
  ic.append(glyph("voice", 18));
  sel.setAttribute("aria-label", lb.textContent);
  sel.dataset.nounlock = "1";
  const fill = () => {   // giọng máy nạp chậm (voiceschanged): điền lại khi có
    const cur = chosenDevice(lang), vs = sys().filter((v) => (v.lang || "").toLowerCase().indexOf(PFX[lang]) === 0);
    sel.replaceChildren(new Option(t("rp.voiceSys"), ""), ...vs.map((v) => new Option(v.name, v.name)));
    sel.value = vs.some((v) => v.name === cur) ? cur : "";
  };
  fill();
  try { speechSynthesis.addEventListener("voiceschanged", fill); } catch (e) {}
  sel.onclick = (e) => e.stopPropagation();
  sel.onchange = () => {
    try { sel.value ? localStorage.setItem(DV(lang), sel.value) : localStorage.removeItem(DV(lang)); } catch (e) {}
    onChange && onChange(sel.value);
  };
  r.append(ic, lb, sel);
  return r;
}
