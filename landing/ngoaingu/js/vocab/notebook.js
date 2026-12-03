/* "Sổ từ của tôi" trong localStorage + hộp Leitner đơn giản (0 mới, 1 quen, 2 nhớ). */
const K = "ng-notebook",
  M = "ng-missing";
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(K) || "[]");
  } catch (e) {
    return [];
  }
};
const save = (a) => {
  try {
    localStorage.setItem(K, JSON.stringify(a));
  } catch (e) {}
};
const id = (e) => e.lang + "|" + e.w;
export const list = () => load();
export const has = (e) => load().some((x) => x.id === id(e));
export function toggle(e) {
  const a = load(),
    i = a.findIndex((x) => x.id === id(e));
  if (i >= 0) {
    a.splice(i, 1);
    save(a);
    return false;
  }
  a.push({
    id: id(e),
    lang: e.lang,
    w: e.w,
    r: e.r || "",
    pos: e.pos || "",
    gloss: e.gloss || "",
    vi: e.vi || "",
    ex: e.ex || "",
    tr: e.tr || null,
    box: 0,
    t: Date.now(),
  });
  save(a);
  return true;
}
export function grade(e, ok) {
  const a = load(),
    x = a.find((y) => y.id === id(e));
  if (x) {
    x.box = ok ? Math.min(2, (x.box || 0) + 1) : 0;
    save(a);
  }
}
export function reportMissing(q) {
  try {
    const a = JSON.parse(localStorage.getItem(M) || "[]");
    if (a.indexOf(q) < 0) a.push(q);
    localStorage.setItem(M, JSON.stringify(a.slice(-100)));
  } catch (e) {}
}
