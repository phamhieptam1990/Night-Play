/* Thẻ "Luyện thì" TUỲ CHỌN trong mỗi ngày lộ trình tiếng Anh (không tính vào 5 bước): mỗi ngày một thì xoay vòng 7 thì, 3 câu chọn dạng đúng của động từ. */
import { TENSES } from "../vocab/grammar-en.js";
import { QUIZ } from "../vocab/grammar-quiz-en.js";
import { quiz } from "../vocab/grammar-quiz.js";
export function tenseCard(day, lang, t, ui) {
  if (lang !== "en") return null;
  const x = TENSES[(day - 1) % TENSES.length],
    set = QUIZ[x.id];
  if (!set) return null;
  const off = (Math.floor((day - 1) / TENSES.length) * 3) % set.length,
    items = [0, 1, 2].map((i) => set[(off + i) % set.length]),
    c = document.createElement("section"),
    h = document.createElement("h3"),
    p = document.createElement("p");
  c.className = "pl-card pk-tense";
  h.textContent = t("k.tenseH", { x: ui === "en" ? x.n.en : x.n.vi });
  p.className = "pl-hint";
  p.textContent = t("k.tenseP") + " " + x.f;
  c.append(h, p, quiz(items, t, ui));
  return c;
}
