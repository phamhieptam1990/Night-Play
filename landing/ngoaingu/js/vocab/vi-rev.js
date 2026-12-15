/* Tra ngược bằng nghĩa Việt cho từ NGOÀI chủ đề (lớp thứ hai sau topics): chỉ mục data/vocab/vi-rev/<chữ đầu>.json do scripts/ngoaingu/gen-vi-rev.js sinh
   từ bộ CEFR/JLPT/TOPIK (nghĩa bỏ dấu -> "e:từ" | "j:từ" | "k:từ"); nạp 1 mảnh (~10–40 KB) theo chữ đầu của chữ gõ, chỉ khi cần. */
const cache = {};
const part = (k) => {
  const c = /^[a-z]/.test(k) ? k[0] : "_";
  return cache[c] || (cache[c] = fetch("/ngoaingu/data/vocab/vi-rev/" + c + ".json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
};
const LANG = { e: "en", j: "ja", k: "ko" };
/* keys: các dạng đã bỏ dấu cần thử theo thứ tự (cả cụm, rồi bỏ "con/cái/quả…"). Trả [{lang, w}] ≤ max: khớp nguyên cụm trước, rồi khớp đầu cụm (chữ gõ ≥ 3 ký tự) */
export async function viReverse(keys, max, exact) {
  const out = [], seen = new Set(), push = (v) => {
    if (seen.has(v) || out.length >= max) return;
    seen.add(v);
    out.push({ lang: LANG[v[0]], w: v.slice(2) });
  };
  const ks = [...new Set(keys.filter(Boolean))], P = await Promise.all(ks.map(part));
  ks.forEach((k, i) => (P[i][k] || []).forEach(push));
  if (!exact && out.length < max) ks.forEach((k, i) => k.length >= 3 && Object.keys(P[i]).forEach((x) => x.indexOf(k + " ") === 0 && (P[i][x] || []).slice(0, 2).forEach(push)));
  return out;
}
/* tra tiếp từng từ ứng viên bằng chính lookup0 để ra thẻ đầy đủ; trả {list, kind:"reverse", near:[]} hoặc null */
export async function viCards(q, filter, full, cls, lookup0, merge, exact) {
  let s = full;
  while (cls.test(s) && s.replace(cls, "").length > 0) s = s.replace(cls, "");
  const cand = await viReverse([full, s], 6, exact), got = [];
  /* có thẻ Anh khớp thì chỉ giữ thẻ Anh (thẻ Anh đã kèm bản Nhật/Hàn); JA/KO chỉ khi không có từ Anh nào */
  if (cand.some((c) => c.lang === "en") && (!filter || filter === "all")) cand.splice(0, cand.length, ...cand.filter((c) => c.lang === "en"));
  for (const c of cand) {
    if (filter && filter !== "all" && c.lang !== filter) continue;
    const r = await lookup0(c.w, c.lang);
    (r.list || []).filter((e) => e.lang === c.lang && e.w === c.w).slice(0, 1).forEach((e) => got.push(e));
  }
  return got.length ? { list: merge(got), kind: "reverse", near: [] } : null;
}
