/* Nạp bài theo ngôn ngữ đang học từ data/lessons.<l>.json (mảng -> đối tượng theo "fmt") + tiêu đề tình huống chung. */
const cache = {};
let titles = null;
const BASE = "/ngoaingu/data/";
async function j(u) {
  const r = await fetch(u);
  if (!r.ok) throw new Error(u);
  return r.json();
}
export async function loadTitles() {
  if (!titles) titles = await j(BASE + "situations.json");
  return titles;
}
export async function load(lang) {
  if (cache[lang]) return cache[lang];
  const raw = await j(BASE + "lessons." + lang + ".json"),
    f = raw.fmt;
  raw.situations.forEach((s) => {
    s.items = s.items.map((a) => {
      const o = {};
      f.forEach((k, i) => {
        o[k] = a[i];
      });
      o.alt = o.alt ? o.alt.split("|") : [];
      return o;
    });
  });
  return (cache[lang] = raw);
}
