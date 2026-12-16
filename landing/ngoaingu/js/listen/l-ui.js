/* Phần tử nhỏ dùng chung của Luyện nghe: el(), icon SVG, điều khiển tốc độ, thanh tiến độ, so khớp từ (chép chính tả). */
export function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
const P = {
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', replay: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.8M6.2 7.6C3.6 9.4 2 12 2 12s4 7 10 7c1.7 0 3.2-.5 4.5-1.2"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    head: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.4 1 2.5h6c0-1.1.3-1.8 1-2.5A6 6 0 0 0 12 3z"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
};
export const svg = (k, s) => '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) +
  '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + "</svg>";
export function btn(cls, icon, label, aria) {
  const b = el("button", cls);
  b.type = "button";
  b.innerHTML = (icon ? svg(icon, 20) : "") + (label ? "<span>" + label.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>" : "");
  if (aria) b.setAttribute("aria-label", aria);
  return b;
}
/* tốc độ 0.7 / 1 / 1.2: nhóm nút có aria-pressed + chữ (không chỉ màu) */
export function speedSeg(t, cur, onPick) {
  const g = el("div", "lp-seg"), bs = [];
  g.setAttribute("role", "group");
  g.setAttribute("aria-label", t("speed"));
  [[0.7, "slow"], [1, "normal"], [1.2, "fast"]].forEach(([v, k]) => {
    const b = btn("lp-sp", "", v + "×", t("speed") + " " + t(k) + " " + v + "×");
    b.setAttribute("aria-pressed", String(v === cur));
    b.onclick = () => { bs.forEach((x, i) => x.setAttribute("aria-pressed", String(x === b))); onPick(v); };
    bs.push(b);
    g.append(b);
  });
  return g;
}
export function bar(n, m) {
  const b = el("div", "lp-bar"), i = el("i");
  i.style.width = Math.round((100 * n) / Math.max(1, m)) + "%";
  b.setAttribute("role", "progressbar");
  b.setAttribute("aria-valuemin", "0"); b.setAttribute("aria-valuemax", String(m)); b.setAttribute("aria-valuenow", String(n));
  b.append(i);
  return b;
}
export const pickLoc = (x, ui) => (x && typeof x === "object" ? x[ui] || x.en || x.vi || "" : x == null ? "" : String(x));
/* so khớp từ: trả { words:[{w, ok}], extra:[từ thừa], acc 0..1 } bằng LCS trên từ đã chuẩn hoá */
const norm = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
export function compare(model, typed) {
  const raw = String(model).split(/\s+/).filter(Boolean), A = raw.map((w) => norm(w).join("") || w.toLowerCase()), B = norm(typed);
  const n = A.length, m = B.length, d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = A[i] === B[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const ok = new Array(n).fill(false), used = new Array(m).fill(false);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { ok[i] = true; used[j] = true; i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++;
  }
  return { words: raw.map((w, k) => ({ w, ok: ok[k] })), extra: B.filter((w, k) => !used[k]), acc: n ? ok.filter(Boolean).length / n : 0 };
}
