/* Huy hiệu cơ bản: điều kiện tính từ tổng đời (ng-activity.tot) + chuỗi ngày; đã nhận thì ghi ngày, không mất. */
import { load, save, dk, units } from "./activity.js";
import { icon } from "../icons.js";
const tot = (a, k) => a.tot[k] || 0;
export const BADGES = [
  { id: "first", ok: (a) => units(a.tot) >= 1 },
  { id: "speak20", ok: (a) => tot(a, "speak") >= 20 },
  { id: "review50", ok: (a) => tot(a, "review") >= 50 },
  { id: "sit5", ok: (a) => tot(a, "sit") >= 5 },
  { id: "plan1", ok: (a) => tot(a, "plan") >= 1 },
  { id: "xp200", ok: (a) => tot(a, "xp") >= 200 },
  { id: "streak3", ok: (a, s) => s >= 3 },
  { id: "streak7", ok: (a, s) => s >= 7 },
  { id: "streak30", ok: (a, s) => s >= 30 },
  { id: "goal", ok: (a) => !!a.goalMet },
];
/* gọi sau mỗi lần ghi hoạt động; streak = chuỗi ngày hiện tại. Trả danh sách id mới nhận */
export function check(streak = 0, goalMet = false) {
  const a = load(),
    fresh = [];
  if (goalMet) a.goalMet = dk();
  BADGES.forEach((b) => {
    if (!a.badges[b.id] && b.ok(a, streak)) {
      a.badges[b.id] = dk();
      fresh.push(b.id);
    }
  });
  if (fresh.length || goalMet) save(a);
  return fresh;
}
/* icon 3D có sẵn (assets/icons); huy hiệu chưa nhận: cùng icon nhưng xám mờ (CSS .rt-badges .off img) */
const ICON = { first: "star", speak20: "mic", review50: "cards", sit5: "speak", plan1: "notebook", xp200: "bolt", streak3: "fire", streak7: "fire", streak30: "fire", goal: "trophy" };
/* hiển thị lưới huy hiệu vào el; T = bảng chuỗi (khoá "badge.<id>" và "badge.<id>.d") */
export function mountBadges(el, T = {}, streak = 0) {
  check(streak);
  const a = load(),
    ul = document.createElement("ul");
  ul.className = "rt-badges";
  BADGES.forEach((b) => {
    const on = !!a.badges[b.id],
      li = document.createElement("li"),
      t = document.createElement("b"),
      d = document.createElement("span");
    li.className = on ? "on" : "off";
    t.textContent = T["badge." + b.id] || b.id;
    d.textContent = T["badge." + b.id + ".d"] || "";
    li.append(icon(ICON[b.id] || "star", 40), t, d);
    ul.appendChild(li);
  });
  el.replaceChildren(ul);
}
