/* Mục tiêu ngày: chọn mức (số hoạt động/ngày), vòng tiến độ, cảnh báo chuỗi sắp mất, trạng thái đóng băng.
   API: mountGoalRing(el, T) vẽ vào el (tự cập nhật khi tab lấy lại tiêu điểm); goalProgress(). */
import { load, save, today, units, dk } from "./activity.js";
import { h, tr } from "./dom.js";
import * as Progress from "../learn/progress.js";
export const LEVELS = [5, 10, 20, 30];
export function getGoal() {
  const g = load().goal;
  return g && LEVELS.indexOf(g.n) >= 0 ? g.n : 10;
}
export function setGoal(n) {
  const a = load();
  a.goal = { n, t: Date.now() };
  save(a);
}
export function goalProgress() {
  const goal = getGoal(),
    done = units(today());
  return { done, goal, pct: Math.min(1, done / goal), met: done >= goal };
}
const NS = "http://www.w3.org/2000/svg";
function ring(p) {
  const R = 44,
    C = 2 * Math.PI * R,
    s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 100 100");
  s.setAttribute("class", "rt-ring");
  s.setAttribute("role", "img");
  const mk = (cls, off) => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", 50);
    c.setAttribute("cy", 50);
    c.setAttribute("r", R);
    c.setAttribute("class", cls);
    if (off != null) {
      c.setAttribute("stroke-dasharray", C.toFixed(1));
      c.setAttribute("stroke-dashoffset", (C * (1 - off)).toFixed(1));
    }
    return c;
  };
  s.append(mk("rt-ring-bg"), mk("rt-ring-fg" + (p.met ? " met" : ""), p.pct));
  return s;
}
function warn(T) {
  const i = Progress.streakInfo();
  if (!i.streak) return h("p", "rt-note", tr(T, "goal.noStreak"));
  if (i.doneToday) return h("p", "rt-note ok", tr(T, "goal.streakOk", { n: i.streak }));
  const m = h("p", "rt-note warn");
  m.textContent = tr(T, "goal.streakRisk", { n: i.streak }) + (i.willFreeze ? " " + tr(T, "goal.willFreeze") : "");
  return m;
}
export function mountGoalRing(el, T = {}) {
  const draw = () => {
    const p = goalProgress(),
      box = h("div", "rt-goal"),
      mid = h("div", "rt-ring-box"),
      lab = h("div", "rt-ring-lab"),
      side = h("div", "rt-goal-side"),
      lv = h("div", "rt-levels"),
      fz = Progress.streakInfo().freezeLeft;
    mid.append(ring(p));
    lab.append(h("b", "", p.done + "/" + p.goal), h("span", "", tr(T, "goal.unit")));
    mid.appendChild(lab);
    mid.setAttribute("aria-label", tr(T, "goal.ringAria", { a: p.done, b: p.goal }));
    side.append(h("h3", "", p.met ? tr(T, "goal.met") : tr(T, "goal.title")), warn(T));
    lv.setAttribute("role", "group");
    lv.setAttribute("aria-label", tr(T, "goal.pick"));
    LEVELS.forEach((n) => {
      const b = h("button", "rt-lv" + (n === p.goal ? " on" : ""), tr(T, "goal.lv" + n));
      b.type = "button";
      b.setAttribute("aria-pressed", n === p.goal ? "true" : "false");
      b.onclick = () => {
        setGoal(n);
        draw();
      };
      lv.appendChild(b);
    });
    side.append(lv, h("p", "rt-freeze" + (fz ? " has" : ""), tr(T, fz ? "goal.freezeLeft" : "goal.freezeUsed")));
    box.append(mid, side);
    el.replaceChildren(box);
  };
  draw();
  if (!el._rtBound) {
    el._rtBound = true;
    document.addEventListener("visibilitychange", () => !document.hidden && draw());
  }
}
export { dk };
