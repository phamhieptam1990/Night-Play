/* Tiến độ lớp 1, cùng khoá với engine Tin học (th-progress.js): th-progress-lop-1 = { b01: { done: 1 } }. */
const KEY = "th-progress-lop-1";
export const lid = (n) => "b" + String(n).padStart(2, "0");
export function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
export function markDone(n) {
  try {
    const a = load();
    a[lid(n)] = { ...a[lid(n)], done: 1 };
    localStorage.setItem(KEY, JSON.stringify(a));
    localStorage.setItem("th-last", JSON.stringify({ cls: "lop-1", n, t: Date.now() }));
  } catch (e) {}
}
