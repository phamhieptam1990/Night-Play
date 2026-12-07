/* Chọn nội dung xoay vòng theo ngày / tuần, giống nhau với mọi người dùng (không cần server). Hàm thuần + nạp dữ liệu. */
const DAY = 86400000;
/* số ngày (theo lịch địa phương) kể từ 1970-01-01 */
export const dayNo = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
export const dayKey = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
/* tuần ISO: thứ Hai đầu tuần, năm ISO, số tuần */
export function isoWeek(d) {
  const n = dayNo(d),
    mon = n - ((new Date(n * DAY).getUTCDay() + 6) % 7),
    thu = new Date((mon + 3) * DAY),
    y = thu.getUTCFullYear(),
    w = 1 + Math.floor((mon + 3 - Math.floor(Date.UTC(y, 0, 1) / DAY)) / 7);
  return { mon, year: y, week: w };
}
export function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
/* chỉ số trong [0,n): lệch cố định theo ngôn ngữ, mỗi ngày tiến 1 bước nên không lặp trước khi hết vòng */
export const pickIndex = (n, step, lang, salt) => (n ? (step + hash(salt + "|" + lang)) % n : -1);
const get = (u) => fetch(u).then((r) => (r.ok ? r.json() : Promise.reject(new Error(u))));
let topicsP = null;
/* Danh sách phẳng các từ của một ngôn ngữ: {w,r,pos,vi,en,ex,topic} theo thứ tự cố định. */
export async function loadWords(lang) {
  const base = await (topicsP = topicsP || get("/ngoaingu/data/vocab/topics.json"));
  const jk = lang === "en" ? null : await get("/ngoaingu/data/vocab/topics-ja-ko.json");
  const out = [];
  for (const tp of base.topics) {
    const en = tp.words.en || [],
      alt = jk && jk[tp.id] ? jk[tp.id][lang] || [] : [];
    en.forEach((x, i) => {
      if (lang === "en") return out.push({ w: x[0], r: "", pos: x[1], vi: x[2], en: x[0], ex: x[3] || "", topic: tp.id });
      if (!alt[i]) return;
      const p = alt[i].split("|");
      out.push({ w: p[0], r: p[1] || "", pos: x[1], vi: x[2], en: x[0], ex: "", topic: tp.id });
    });
  }
  return out;
}
export const wordOfDay = (list, lang, d) => list[pickIndex(list.length, dayNo(d || new Date()), lang, "w")] || null;
export function sitOfWeek(list, lang, d) {
  const s = list.slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return s[pickIndex(s.length, Math.floor(isoWeek(d || new Date()).mon / 7), lang, "s")] || null;
}
export const loadSits = (lang) => get("/ngoaingu/data/situations/" + lang + ".json").then((j) => j.list || []);
