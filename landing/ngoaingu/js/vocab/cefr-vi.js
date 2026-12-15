/* Bổ sung nghĩa Việt + câu ví dụ (có dịch) cho mục tiếng Anh của Từ điển khi mục đó chưa có nghĩa Việt
   (từ ngoài danh sách chủ đề: "city"…). Nguồn: bộ 5.000 từ CEFR; chỉ mục sinh bởi scripts/ngoaingu/gen-cefr-vi.js, nạp 1 mảnh theo chữ đầu. */
const cache = {};
function part(k) {
  const c = /^[a-z]/.test(k) ? k[0] : "_";
  if (!cache[c]) cache[c] = fetch("/ngoaingu/data/vocab/en-cefr/vi/" + c + ".json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return cache[c];
}
/* bộ tay soạn thêm (vi-extra, scripts/ngoaingu/gen-vi-rev.js): danh từ đời thường không có trong CEFR; nạp 1 mảnh theo chữ đầu */
const xc = {};
const xpart = (k) => {
  const c = /^[a-z]/.test(k) ? k[0] : "_";
  return xc[c] || (xc[c] = fetch("/ngoaingu/data/vocab/vi-extra/lk/" + c + ".json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
};
export async function withCefrVi(list) {
  await Promise.all((list || []).filter((e) => e && e.lang === "en" && !e.vi && e.w).map(async (e) => {
    const k = String(e.w).toLowerCase().trim();
    let m = (await part(k))[k];
    if (!m) { m = (await xpart(k))[k]; if (m) e.viSrc = "soạn tay"; }
    if (!m) return;
    e.vi = m[0];
    if (!e.ex && m[1]) e.ex = m[1];
    if (!e.exvi && m[2] && e.ex === m[1]) e.exvi = m[2];
  }));
  return list;
}
/* gợi ý khi gõ: mục Anh chỉ có định nghĩa Anh → hiện nghĩa Việt CEFR nếu có */
export async function sugCefrVi(out) {
  await Promise.all((out || []).filter((e) => e.lang === "en").map(async (e) => {
    const k = String(e.w).toLowerCase().trim(), m = (await part(k))[k] || (await xpart(k))[k];
    if (m && !/[àáảãạăâđèéẻẽẹêìíỉĩịòóỏõọôơùúủũụưỳýỷỹỵ]/i.test(e.gloss || "")) e.gloss = m[0];
  }));
  return out;
}
