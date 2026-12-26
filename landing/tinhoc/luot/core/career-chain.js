/* Dây các công đoạn đã đi: mỗi đốt có dấu (✓ ổn, ! hụt, số = chưa đi) để không phải nhìn màu; chạm đốt nào thì xem và tua về đó. */
import { el } from "./ui.js";

const MARK = { ok: "\u2713", warn: "!", none: "" };
const WORD = { ok: "ổn", warn: "còn hụt", none: "chưa đi" };

/* steps: [{ name, state: "ok"|"warn"|"none" }] */
export function chain(steps, picked, onPick) {
  const box = el("div", { class: "chain", role: "group", "aria-label": "Dây công đoạn đã đi" });
  steps.forEach((s, i) => {
    const b = el("button", { type: "button", class: "bead " + s.state, "data-k": "bead" + i, "aria-pressed": String(i === picked),
      "aria-label": `Công đoạn ${i + 1}, ${s.name}: ${WORD[s.state]}` }, [
      el("i", { "aria-hidden": "true", text: MARK[s.state] || String(i + 1) }),
      el("span", { text: s.name }),
    ]);
    b.addEventListener("click", () => onPick(i));
    box.append(b);
  });
  return box;
}
