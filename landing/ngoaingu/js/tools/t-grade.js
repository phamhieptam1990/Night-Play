/* Chấm band: gọi /api/ng/ielts/writing (qua course/ielts-writing-store.js) kèm lỗi LanguageTool (lt), đề tự nhập, ảnh Task 1. Trả {ok, d} | {msg, warn, quota?} (không ném lỗi). */
import * as St from "../course/ielts-writing-store.js";
import { forGrader } from "./t-lt.js";
export const loggedIn = St.loggedIn;
export const quota = St.quota;
export const MIN = St.MIN;
export const wordsOf = St.words;
export async function grade(o) {
  const { tt, ui, task, text, prompt, image, matches } = o, n = St.words(text);
  if (n < 40) return { msg: tt("tooShort", { n }), warn: true };
  const body = { task, essay: text, ui, lt: forGrader(text, matches || []) };
  if (prompt.id) body.promptId = prompt.id; else body.prompt = prompt.text;
  if (task === 1 && image) body.image = image;
  const r = await St.grade(body);
  if (r.d && r.d.quota) var q = r.d.quota;
  if (!r.ok) {
    if (r.code === "rate_limited") return { msg: tt("rateG", { t: (q && q.resetMin) || 30 }), warn: true, quota: q };
    if (r.code === "too_long") return { msg: tt("tooLong"), warn: true };
    if (r.code === "login") return { login: true };
    if (r.code === "bad_image") return { msg: tt("imgBad"), warn: true };
    return { msg: tt(r.code === "net" ? "net" : "err"), warn: true };
  }
  if (r.d.pending) return { msg: tt("pending"), warn: true, quota: q };
  return { ok: true, d: r.d, quota: q, words: n };
}
export const remember = (e) => St.addHistory(e);
