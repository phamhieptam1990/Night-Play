/* CÁCH NGHE (menu ⋯ → "Cách nghe"): "Một ngôn ngữ" = Web Speech của trình duyệt (như cũ, miễn phí) | "Đa ngôn ngữ" = Groq Whisper (stt/cloud.js, hiểu câu trộn Việt-Anh-Nhật-Hàn),
   CHỈ người có gói AI. Lưu trên máy (ng-stt-mode). Chưa có gói: hàng bị khoá, bấm mở tờ gói. Đăng ký bộ nghe đám mây vào learn/speech.js (setCloud). */
import { el } from "../learn/ui-parts.js";
import * as Speech from "../learn/speech.js";
import { glyph } from "./rp-glyph.js";
import { post, getJson } from "./rp-api.js";
import { passMinutes } from "./rp-pass.js";
import { listenCloud, supported, isBroken, unlock } from "../stt/cloud.js";
const KEY = "ng-stt-mode";
export const mode = () => {
  try { return localStorage.getItem(KEY) === "multi" ? "multi" : "one"; } catch (e) { return "one"; }
};
const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };
export const canMulti = () => passMinutes() > 0 && supported();
/* ĐỒNG HỒ: số giây đã nghe hôm nay (khớp ngày UTC như server, trần STT_MINUTES_PER_DAY lấy từ stt/status) → hàng menu hiện "còn X phút" */
const UK = "ng-stt-used", day = () => new Date().toISOString().slice(0, 10);
let cap = 15;
getJson("stt/status").then((j) => { if (j && j.minutesPerDay > 0) { cap = j.minutesPerDay; window.dispatchEvent(new Event("ng-stt-used")); } }, () => {});
const used = () => { try { const v = JSON.parse(localStorage.getItem(UK) || "null"); return v && v.d === day() ? +v.s || 0 : 0; } catch (e) { return 0; } };
const addUsed = (sec) => { try { localStorage.setItem(UK, JSON.stringify({ d: day(), s: used() + Math.max(0, sec) })); } catch (e) {} window.dispatchEvent(new Event("ng-stt-used")); };
export const minutesLeft = () => Math.max(0, Math.ceil(cap - used() / 60));
const agreed = () => { try { return localStorage.getItem("ng-stt-consent") === "1"; } catch (e) { return false; } };
let T = null;   // hàm dịch (lấy khi menu dựng hàng Cách nghe)
const askConsent = (t) => agreed() || (window.confirm(t) && (localStorage.setItem("ng-stt-consent", "1"), true));
Speech.setCloud({ on: () => mode() === "multi" && canMulti() && !isBroken(), can: () => canMulti() && !isBroken(),
  ask: () => { try { return askConsent((T ? T("rp.sttConsent") : "Âm thanh được gửi tới dịch vụ nhận dạng giọng nói (không lưu). Đồng ý?")); } catch (e) { return false; } }, unlock, listen: (lang, cb) => listenCloud(lang, cb, post, addUsed) });
/* onLocked(): mở tờ gói khi chưa có gói */
export function row(t, onLocked) {
  T = t;
  const b = el("button", "rp-fs-row rp-as"), ic = el("span", "rp-fs-ic"), lb = el("span", "rp-fs-t", t("rp.sttMode")), v = el("span", "rp-as-v");
  ic.append(glyph("voice", 18));
  b.type = "button";
  b.dataset.nounlock = "1";
  b.setAttribute("role", "switch");
  const paint = () => {
    const locked = passMinutes() <= 0, multi = !locked && mode() === "multi";
    v.textContent = locked ? t("rp.sttNeed") : multi ? t("rp.sttLeft", { n: minutesLeft() }) : t("rp.sttOne");
    b.setAttribute("aria-checked", String(multi));
  };
  b.onclick = (e) => {
    e.stopPropagation();
    if (passMinutes() <= 0) return onLocked && onLocked();
    if (mode() !== "multi" && !agreed()) {   // lần đầu bật: nói rõ âm thanh được gửi tới dịch vụ nhận dạng (Groq), không lưu
      if (!window.confirm(t("rp.sttConsent"))) return;
      try { localStorage.setItem("ng-stt-consent", "1"); } catch (e) {}
    }
    save(mode() === "multi" ? "one" : "multi");
    paint();
  };
  window.addEventListener("ng-stt-used", paint);
  paint();
  b.append(ic, lb, v);
  return b;
}
