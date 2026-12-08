/* Đồng bộ tiến độ khoá học với tài khoản (docs/API-NG-EXAM.md: POST /api/ng/course/progress). Im lặng khi lỗi / chưa đăng nhập; không chặn giao diện. */
import { authHeaders } from "../rp/rp-pass.js";
import { mergeProgress } from "./sync-merge.js";
const KEY = "ng-course-v1";
const readLocal = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    return d && typeof d === "object" ? d : {};
  } catch (e) {
    return {};
  }
};
async function post(progress) {
  const h = authHeaders();
  if (!h.authorization) return null;
  try {
    const r = await fetch("/api/ng/course/progress", { method: "POST", headers: { "content-type": "application/json", ...h }, body: JSON.stringify({ progress }) });
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.progress && typeof j.progress === "object" ? j.progress : null;
  } catch (e) {
    return null;
  }
}
/* tải về + gộp vào máy (điểm cao nhất) + đẩy phần máy tốt hơn; trả true nếu máy vừa đổi (để vẽ lại) */
export async function pull() {
  const local = readLocal(),
    srv = await post({}); /* body rỗng = chỉ tải xuống */
  if (!srv) return false;
  const { merged, toPush, changed } = mergeProgress(local, srv);
  if (changed) {
    try {
      localStorage.setItem(KEY, JSON.stringify(merged));
    } catch (e) {}
  }
  if (Object.keys(toPush).length) post(toPush);
  return changed;
}
/* gọi sau khi ghi một bài / bài kiểm tra: đẩy cả bản máy sau 1,5 giây (gộp nhiều lần ghi) */
let timer = 0;
export function pushSoon() {
  if (!authHeaders().authorization) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    const d = readLocal();
    if (Object.keys(d).length) post(d);
  }, 1500);
}
