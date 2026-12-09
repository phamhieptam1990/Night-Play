/* Bộ thẻ tự tạo. Thẻ nằm CHUNG trong sổ từ (localStorage "ng-notebook": cùng lịch SRS, cùng đồng bộ tài khoản, cùng "Ôn hôm nay"),
   chỉ thêm trường: deck (id bộ), note (ghi chú), from (nguồn: custom|lesson|grammar|...), exl (ngôn ngữ của câu ví dụ).
   Danh sách bộ ở khoá riêng "ng-decks" = [{id,name,lang,t}] (đã nằm trong SYNC_KEYS). Xoá bộ ghi bia mộ "deck:<id>" vào ng-notebook-del.
   Trần dung lượng: đồng bộ tài khoản tối đa 200KB cho TẤT CẢ khoá, nên sổ từ chặn ở CAP, cảnh báo từ WARN. */
import * as NB from "./notebook.js";
import { keyOf, LIM } from "./deck-csv.js";
export const CAP = 150 * 1024,
  WARN = 120 * 1024,
  LANGS = ["en", "ja", "ko"],
  DK = "ng-decks";
const readD = () => {
  try {
    const a = JSON.parse(localStorage.getItem(DK) || "[]");
    return Array.isArray(a) ? a.filter((d) => d && d.id && d.name) : [];
  } catch (e) {
    return [];
  }
};
const writeD = (a) => {
  try {
    localStorage.setItem(DK, JSON.stringify(a));
  } catch (e) {}
};
const cut = (s, n) => String(s == null ? "" : s).trim().slice(0, n);
export const idOf = (lang, front) => lang + "|" + cut(front, LIM.front);
export const listDecks = () => readD();
export const getDeck = (id) => readD().find((d) => d.id === id) || null;
export function createDeck(name, lang) {
  name = cut(name, 60);
  if (!name) return null;
  const d = { id: "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, lang: LANGS.includes(lang) ? lang : "en", t: Date.now() };
  writeD(readD().concat(d));
  return d;
}
export function renameDeck(id, name) {
  name = cut(name, 60);
  const a = readD(),
    d = a.find((x) => x.id === id);
  if (!d || !name) return false;
  d.name = name;
  writeD(a);
  return true;
}
export const deckCards = (id) => NB.list().filter((e) => e.deck === id);
export function deleteDeck(id) {
  const n = NB.removeIds(deckCards(id).map((e) => e.id));
  writeD(readD().filter((d) => d.id !== id));
  NB.markDeleted("deck:" + id); // bia mộ: máy khác không làm bộ đã xoá hiện lại
  return n;
}
/* tập khoá "tiền tố" đã có theo ngôn ngữ, để xem trước import báo trùng */
export const haveSet = (lang) => new Set(NB.list().filter((e) => e.lang === lang).map((e) => keyOf(e.w)));
export const usage = () => ({ bytes: NB.bytes(), cap: CAP, warn: NB.bytes() >= WARN, full: NB.bytes() >= CAP });
/* thẻ thô từ dữ liệu người dùng */
export function mk(o) {
  const lang = LANGS.includes(o.lang) ? o.lang : "en",
    w = cut(o.front, LIM.front),
    e = { id: lang + "|" + w, lang, w, vi: cut(o.back, LIM.back), box: 0, ivl: 0, due: Date.now(), t: Date.now() };
  if (o.ex) (e.ex = cut(o.ex, LIM.ex)), (e.exl = o.exl || lang);
  if (o.note) e.note = cut(o.note, LIM.note);
  if (o.r) e.r = cut(o.r, 80);
  if (o.deck) e.deck = o.deck;
  e.from = cut(o.source || "custom", 20);
  return e;
}
/* thêm một thẻ → {ok}|{dup}|{full}|{bad} */
export function addCard(o) {
  const e = mk(o);
  if (!e.w || !e.vi) return { bad: true };
  if (NB.has(e)) return { dup: true, id: e.id };
  if (NB.bytes() + JSON.stringify(e).length + 1 > CAP) return { full: true };
  NB.addRaw([e]);
  return { ok: true, id: e.id, warn: NB.bytes() >= WARN };
}
/* nhập nhiều thẻ vào bộ; cắt khi chạm trần. → {added, skipped(trùng), truncated(số bị cắt vì đầy)} */
export function importCards(deckId, lang, cards) {
  const items = [];
  let room = CAP - NB.bytes(),
    truncated = 0;
  for (const c of cards) {
    const e = mk({ ...c, lang, deck: deckId, source: "import" });
    const sz = JSON.stringify(e).length + 1;
    if (room - sz < 0) truncated++;
    else (room -= sz), items.push(e);
  }
  const added = NB.addRaw(items);
  return { added, skipped: items.length - added, truncated, warn: NB.bytes() >= WARN };
}
/* sửa thẻ: đổi mặt trước = đổi id, giữ nguyên lịch SRS (tạo bản mới, xoá bản cũ có bia mộ) → {ok}|{dup}|{bad} */
export function updateCard(id, f) {
  const old = NB.get(id);
  if (!old) return { bad: true };
  const w = cut(f.front, LIM.front),
    vi = cut(f.back, LIM.back);
  if (!w || !vi) return { bad: true };
  const nid = old.lang + "|" + w;
  if (nid !== id && NB.get(nid)) return { dup: true };
  const set = (x) => {
    x.w = w;
    x.vi = vi;
    x.ex = cut(f.ex, LIM.ex);
    x.note = cut(f.note, LIM.note);
    if (!x.ex) delete x.ex;
    else x.exl = x.exl || x.lang;
    if (!x.note) delete x.note;
    delete x.gloss;
  };
  if (nid === id) return NB.patch(id, set) ? { ok: true } : { bad: true };
  const nx = { ...old, id: nid };
  set(nx);
  NB.removeIds([id]);
  NB.addRaw([nx]);
  return { ok: true };
}
export const removeCard = (id) => NB.removeIds([id]) > 0;
/* xuất: mảng {front,back,ex,note} của bộ (rỗng deckId = thẻ không thuộc bộ nào) */
export const exportRows = (deckId) =>
  NB.list().filter((e) => (e.deck || "") === (deckId || "")).map((e) => ({ front: e.w, back: e.vi || e.gloss || "", ex: e.ex || "", note: e.note || "" }));
