/* Bộ nhớ học tập của AI phía trình duyệt (docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md): tóm tắt trình độ / chủ đề / từ mới / lỗi hay gặp, KHÔNG nguyên văn hội thoại.
   Đồng bộ lai: đầu phiên lấy MỘT lần từ server (nếu có gói AI + 13+), các lượt dùng bản trong bộ nhớ trang, cuối phiên server trả bản mới (rp-api.js) để lưu lại.
   Khách / dưới 13: chỉ nằm trên máy (ng-rp-mem), không bao giờ kéo từ server. Hồ sơ do server lọc + ép hình, ở đây chỉ lưu và rút gọn. */
import { authHeaders, isActive, readPass } from "./rp-pass.js";
import { getAge } from "./rp-age.js";

const KEY = "ng-rp-mem";
let cur = null;
const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && typeof v === "object" ? v : null;
  } catch (e) {
    return null;
  }
};
export const get = () => cur || (cur = read());
export function set(p) {
  if (!p || typeof p !== "object") return;
  cur = p;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch (e) {}
}
/* "Quên tất cả" trên máy (xoá bản trên server nằm ở DELETE /api/ngai/memory) */
export function forget() {
  cur = null;
  try {
    localStorage.removeItem(KEY);
  } catch (e) {}
}
/* bản gọn gửi kèm mỗi lượt (≤ ~1.2 KB; trần body server 10 KB); undefined nếu chưa có gì */
export function forSend() {
  const p = get();
  if (!p || (!p.sessions && !(p.topics && p.topics.length))) return undefined;
  const a = (x, n, last) => (Array.isArray(x) ? (last ? x.slice(-n) : x.slice(0, n)) : []);
  return { level: p.level || null, sessions: p.sessions || 0, lastSummary: String(p.lastSummary || "").slice(0, 160), topics: a(p.topics, 4), words: a(p.words, 8, true), mistakes: a(p.mistakes, 3) };
}
/* đầu phiên: người 13+ có gói AI còn hạn thì lấy bản gốc từ server MỘT lần; lỗi/quá 3 s thì dùng bản trên máy. Luôn resolve (không chặn màn chào). */
export function sync() {
  const pass = readPass();
  if (getAge() !== "teen" || !isActive(pass) || !pass.token) return Promise.resolve();
  const ctl = new AbortController(),
    to = setTimeout(() => ctl.abort(), 3000);
  return fetch("/api/ngai/memory", { headers: authHeaders(), signal: ctl.signal })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => j && j.profile && set(j.profile))
    .catch(() => {})
    .finally(() => clearTimeout(to));
}
