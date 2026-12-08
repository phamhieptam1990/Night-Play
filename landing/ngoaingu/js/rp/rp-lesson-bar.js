/* Thanh mục tiêu của bài học (dưới thanh đầu màn gọi): mục tiêu + các cụm cần dùng, tích ✓ khi người học nói/gõ đúng cụm. */
import { el } from "../learn/ui-parts.js";
export function goalBar(box, head, lesson, ui, note) {
  const bar = el("div", "rp-lesson"),
    goal = el("p", "rp-lesson-g", lesson.goal[ui] || lesson.goal.en),
    chips = el("div", "rp-lesson-c"),
    map = new Map();
  bar.setAttribute("aria-label", ui === "vi" ? "Mục tiêu bài học" : "Lesson goal");
  bar.setAttribute("role", "group");
  for (const p of lesson.mustUse) {
    const c = el("span", "rp-lesson-chip", p);
    c.lang = "en";
    map.set(p, c);
    chips.append(c);
  }
  bar.append(goal, chips);
  if (note) bar.append(el("p", "rp-lesson-n", note));   // vd: AI đang bận → chế độ cơ bản
  head.after(bar);
  box.classList.add("has-lesson");
  return {
    tick(list) {
      for (const p of list) {
        const c = map.get(p);
        if (c) (c.classList.add("on"), c.setAttribute("aria-label", p + (ui === "vi" ? " (đã dùng)" : " (used)")));
      }
    },
  };
}
