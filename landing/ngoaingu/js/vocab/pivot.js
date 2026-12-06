/* Tra chéo Anh–Nhật–Hàn cho từ ngoài chủ đề: ghép qua nghĩa tiếng Anh làm trục bằng chỉ mục data/dict/pv-<chữ>.json
   (do scripts/ngoaingu/build-pivot.js sinh). Kết quả là bản ghép tự động, gắn cờ e.pivot để thẻ ghi nhãn "chưa kiểm chứng". */
const D = "/ngoaingu/data/dict/pv-",
  cache = new Map();
const load = (c) => {
  if (!cache.has(c))
    cache.set(
      c,
      fetch(D + c + ".json")
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({})),
    );
  return cache.get(c);
};
/* nghĩa chính tiếng Anh ngắn của mục từ điển Nhật/Hàn (cùng quy tắc với bộ sinh) */
export function primary(g) {
  let s = String(g || "")
    .split(";")[0]
    .replace(/\([^)]*\)/g, " ")
    .split(",")[0]
    .trim()
    .toLowerCase();
  s = s.replace(/^(to|a|an|the)\s+/, "").replace(/\s+/g, " ");
  return /^[a-z][a-z' -]*$/.test(s) && s.length <= 24 && s.split(" ").length <= 2 ? s : "";
}
export async function withPivot(list) {
  for (const e of list) {
    if (e.src === "topic" || (e.tr && Object.keys(e.tr).length)) continue;
    const key = e.lang === "en" ? String(e.w).toLowerCase().trim() : primary(e.gloss);
    if (!key) continue;
    const row = (await load(/^[a-z]/.test(key) ? key[0] : "_"))[key];
    e.tr = {};
    if (e.lang !== "en") e.tr.en = { w: key, r: "" };
    if (row && e.lang !== "ja" && row[0]) e.tr.ja = { w: row[0], r: row[1] };
    if (row && e.lang !== "ko" && row[2]) e.tr.ko = { w: row[2], r: row[3] };
    e.pivot = Object.keys(e.tr).length > 0;
  }
  return list;
}
/* mục hiển thị khi người học chuyển thẻ sang ngôn ngữ l (các bản còn lại thành ô tương đương) */
export function switchTo(e, l) {
  const x = e.tr && e.tr[l];
  if (!x || l === e.lang) return e;
  const tr = { [e.lang]: { w: e.w, r: e.r || "" } };
  Object.keys(e.tr).forEach((k) => {
    if (k !== l) tr[k] = e.tr[k];
  });
  return {
    lang: l,
    w: x.w,
    r: x.r || "",
    pos: e.pos,
    vi: e.vi,
    ex: "",
    gloss: e.lang === "en" ? e.w : (e.tr.en && e.tr.en.w) || e.gloss || "",
    tr,
    topic: e.topic,
    src: e.src,
    pivot: e.pivot,
  };
}
