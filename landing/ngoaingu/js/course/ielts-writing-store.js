/* Chấm bài IELTS: gọi API + lịch sử bài ở localStorage (tối đa 15 bài) + bản nháp theo đề. Không bao giờ ném lỗi. */
import { authHeaders } from "../rp/rp-pass.js";
const HIST = "ng-iw-hist-v1", DRAFT = "ng-iw-draft-v1", BASE = "/ngoaingu/data/prep/ielts-writing/";
export const loggedIn = () => !!authHeaders().authorization;
export const words = (s) => (String(s).match(/[A-Za-z0-9À-ɏ]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
export const MIN = { 1: 150, 2: 250 };
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const cache = {};
export async function loadBank(task) {
  if (cache[task]) return cache[task];
  try {
    const r = await fetch(BASE + "task" + task + ".json");
    cache[task] = r.ok ? await r.json() : null;
  } catch (e) { cache[task] = null; }
  return cache[task];
}
/* trả {ok:true, d} | {ok:false, code, status} */
export async function grade(body) {
  try {
    const r = await fetch("/api/ng/ielts/writing", { method: "POST", headers: { "content-type": "application/json", ...authHeaders() }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, d: j } : { ok: false, status: r.status, code: j.error || "http", d: j };
  } catch (e) { return { ok: false, status: 0, code: "net" }; }
}
/* hạn mức chấm còn lại {limit,left,resetMin} hoặc null (chưa đăng nhập / lỗi) */
export async function quota() {
  if (!loggedIn()) return null;
  try { const r = await fetch("/api/ng/ielts/quota", { headers: authHeaders() }); return r.ok ? await r.json() : null; } catch (e) { return null; }
}
export const history = () => (Array.isArray(read(HIST)) ? read(HIST) : []);
export function addHistory(e) {
  write(HIST, [{ ...e, id: Date.now().toString(36), at: Date.now() }, ...history()].slice(0, 15));
}
export const clearHistory = () => write(HIST, []);
export const draftOf = (id) => (read(DRAFT) || {})[id] || "";
export function saveDraft(id, text) {
  const d = read(DRAFT) || {};
  if (text) d[id] = text; else delete d[id];
  write(DRAFT, d);
}
