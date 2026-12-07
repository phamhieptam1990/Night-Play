/* Sau mỗi hoạt động: (1) phát window "ng:activity" {due, streak} (gộp, để email nhắc không gửi nhầm), (2) toast khi nhận huy hiệu mới. */
import { dueCount } from "./due.js";
let T = null,
  timer = 0,
  last = { streak: 0 };
const isEn = () => (document.body && document.body.getAttribute("data-lang") === "en") || /^en/i.test(document.documentElement.lang);
async function strings() {
  if (T) return T;
  try {
    T = await fetch("/ngoaingu/js/i18n/" + (isEn() ? "en" : "vi") + ".json").then((r) => r.json());
  } catch (e) {
    T = {};
  }
  return T;
}
function box() {
  let b = document.getElementById("rtToasts");
  if (!b) {
    if (!document.querySelector('link[href$="retention.css"]')) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "/ngoaingu/css/retention.css";
      document.head.appendChild(l);
    }
    b = document.createElement("div");
    b.id = "rtToasts";
    b.className = "rt-toasts";
    b.setAttribute("role", "status");
    b.setAttribute("aria-live", "polite");
    document.body.appendChild(b);
  }
  return b;
}
async function toast(id) {
  const S = await strings(),
    name = S["badge." + id];
  if (!name) return;
  const e = document.createElement("div"),
    b = document.createElement("b"),
    s = document.createElement("span");
  e.className = "rt-toast";
  b.textContent = (S["home.badgeNew"] || "New badge") + ": " + name;
  s.textContent = S["badge." + id + ".d"] || "";
  e.append(b, s);
  box().appendChild(e);
  setTimeout(() => e.classList.add("out"), 4200);
  setTimeout(() => e.remove(), 4800);
}
/* fresh = id huy hiệu mới nhận; streak = chuỗi hiện tại */
export function announce(fresh, streak) {
  last.streak = streak || 0;
  (fresh || []).forEach((id, i) => setTimeout(() => toast(id), i * 700));
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      window.dispatchEvent(new CustomEvent("ng:activity", { detail: { due: dueCount(), streak: last.streak } }));
    } catch (e) {}
  }, 1500);
}
