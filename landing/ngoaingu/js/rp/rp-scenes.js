/* Bối cảnh học thử: data/roleplay/scenarios.json (id dùng chung với server) + kịch bản cố định dự phòng lấy từ kho tình huống an toàn. */
const FALLBACK = { "cafe-order": "coffee", "new-friend": "event", "lost-toy": "walk", "shop-clothes": "clothes", "ask-way": "walk", "pet-shop": "gift", "school-lunch": "restaurant", "rainy-day": "weekend" };
let cache = null;
export function loadScenes() {
  if (!cache)
    cache = Promise.all([fetch("/ngoaingu/data/roleplay/scenarios.json"), fetch("/ngoaingu/data/situations/en.json")])
      .then((r) => Promise.all(r.map((x) => (x.ok ? x.json() : Promise.reject(new Error("load"))))))
      .then(([sc, sit]) => {
        const by = {};
        sit.list.forEach((x) => (by[x.id] = x));
        return { list: sc.scenarios.map((s) => { const f = by[FALLBACK[s.id]] || sit.list[0]; return { id: s.id, ic: f.ic, t: s.title.vi, te: s.title.en, st: s.descVi || s.situation, ste: s.situation, d: f.d }; }) };
      })
      .catch((e) => {
        cache = null;
        throw e;
      });
  return cache;
}
