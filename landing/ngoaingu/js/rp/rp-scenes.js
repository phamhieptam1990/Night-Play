/* Bối cảnh học thử = KHO TÌNH HUỐNG (data/situations/en.json), nguồn duy nhất, dùng chung với server (server/roleplay-scenes.js).
   data/roleplay/groups.json: tình huống → một nhóm linh vật/nền/gradient có sẵn. Thêm mục đặc biệt "free-chat" (trò chuyện tự do, cần AI). */
export const FREE = "free-chat";
const RANK = { A1: 1, A2: 2, B1: 3, B2: 4 };
const cache = {};
/* lang: ngôn ngữ đang luyện (en | ja | ko): hội thoại mẫu của kho theo đúng tiếng đó */
export function loadScenes(lang) {
  lang = lang === "ja" || lang === "ko" ? lang : "en";
  if (!cache[lang])
    cache[lang] = Promise.all([fetch("/ngoaingu/data/roleplay/groups.json"), fetch("/ngoaingu/data/situations/" + lang + ".json")])
      .then((r) => Promise.all(r.map((x) => (x.ok ? x.json() : Promise.reject(new Error("load"))))))
      .then(([g, sit]) => ({ list: sit.list.map((s) => ({ ...s, sc: g.byId[s.id] || g.byTopic[s.ic] || g.variants[0] })), free: g.free }))
      .catch((e) => {
        cache[lang] = null;
        throw e;
      });
  return cache[lang];
}
/* KHÔNG lọc theo trình độ chọn tay: hiện đủ kho, xếp theo trình độ ước lượng (est, do AI đánh giá lần trước): mức gần người học lên trước (cùng mức thì mức thấp hơn trước);
   chưa có ước lượng (lần đầu) thì mức dễ A1 → A2 → B1. Sắp ổn định: trong cùng mức giữ thứ tự của kho. */
export function sortByLevel(list, est) {
  const r = (x) => RANK[x] || 2,
    d = (s) => (est ? Math.abs(r(s.lv) - r(est)) + (r(s.lv) < r(est) ? 0 : 0.1) : r(s.lv));
  return list.map((s, i) => [s, i]).sort((a, b) => d(a[0]) - d(b[0]) || a[1] - b[1]).map((x) => x[0]);
}
/* mục "Trò chuyện tự do" (không có hội thoại mẫu → không có kịch bản dự phòng) */
export const freeSit = (t, group) => ({ id: FREE, ic: "smalltalk", lv: "", t: t("rp.free"), te: "Free chat", st: t("rp.freeDesc"), ste: "Pick any friendly topic and talk with Buddy.", d: [], tips: [], sc: group || "buddy", free: true });
