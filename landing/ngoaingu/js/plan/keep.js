/* Giữ chân trên trang Lộ trình: khung "Hôm nay" (chuỗi ngày + vòng mục tiêu + nút Tiếp tục), dải mốc, thẻ hoàn thành lộ trình, nhắc học.
   Dùng lại js/retention/*; không giữ trạng thái riêng. Chuỗi i18n: khoá "k.*" trong js/i18n/{vi,en}.json. */
import * as Store from "./store.js";
import * as Progress from "../learn/progress.js";
import { mountGoalRing } from "../retention/goal.js";
import { mountRemindToggle } from "../retention/remind-ui.js";
import { mountSyncBadge } from "../retention/sync.js";
import * as Speech from "../learn/speech.js";
import { icon } from "../icons.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
export const MILESTONES = { seven: [3, 5, 7], thirty: [7, 14, 21, 30] };
const MS_ICON = ["star", "bolt", "fire", "trophy"];
/* ngày đầu tiên chưa xong (hoặc 0 nếu đã xong hết) */
export const nextDay = (lang, plan, list) => (list.find((d) => !Store.getDay(lang, plan, d.n).done) || { n: 0 }).n;
/* cuộn tới bước đầu tiên chưa xong của ngày đang mở */
export function scrollToTodo(root, lang, plan, n) {
  const st = Store.getDay(lang, plan, n).st,
    k = ["s", "b", "f", "r", "k"].find((x) => !st[x]) || "s",
    sec = root.querySelector('[data-step="' + k + '"]') || root;
  if (sec.scrollIntoView) sec.scrollIntoView({ behavior: "smooth", block: "start" });
}
/* khung "Hôm nay" ở đầu trang */
export function today(c) {
  const { t, T, lang, plan, list, go, root } = c,
    box = el("section", "pk-today"),
    left = el("div", "pk-left"),
    si = Progress.streakInfo(),
    n = nextDay(lang, plan, list),
    goal = el("div", "pk-goal");
  left.appendChild(el("small", "", t("k.today")));
  const st = el("div", "pk-streak" + (si.streak ? " on" : ""));
  st.append(icon("fire", 28), el("b", "", si.streak ? t("k.streak", { n: si.streak }) : t("k.streak0")));
  left.appendChild(st);
  if (si.atRisk) left.appendChild(el("p", "pk-warn", t(si.willFreeze ? "k.freezeAuto" : "k.risk")));
  if (si.streak) left.appendChild(el("p", "pk-freeze" + (si.freezeLeft ? " has" : ""), t(si.freezeLeft ? "k.freezeLeft" : "k.freezeUsed")));
  if (n) {
    const done = Store.stepsDone(Store.getDay(lang, plan, n)),
      b = el("button", "ng-btn go pk-go", done ? t("k.cont", { n, r: 5 - done }) : t("k.start", { n }));
    b.type = "button";
    const parts = b.textContent.split(" · ");   /* "Tiếp tục ngày 1 · còn 3/5 bước": 2 dòng có chủ đích (dòng nhỏ = số bước) */
    if (parts.length === 2) { b.textContent = ""; b.append(el("span", "pk-go-t", parts[0]), el("small", "pk-go-s", parts[1])); }
    b.onclick = () => {
      go(n);
      setTimeout(() => scrollToTodo(root, lang, plan, n), 60);
    };
    const sd = Store.getDay(lang, plan, n).st, ul = el("ul", "pk-steps"); /* mobile: 5 việc của ngày hiện ngay trong thẻ Hôm nay */
    ["s", "b", "f", "r", "k"].forEach((k, i) => {
      const li = el("li", sd[k] ? "on" : "");
      li.append(el("i", "", sd[k] ? "✓" : String(i + 1)), el("span", "", t("p.s" + (i + 1))));
      li.dataset.k = k;   // mobile: bấm một việc = mở ngày đó tại đúng bước
      li.tabIndex = 0;
      li.setAttribute("role", "button");
      li.onclick = li.onkeydown = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        go(n);
        setTimeout(() => (document.querySelector('.m-fs [data-step="' + k + '"]') || root.querySelector('[data-step="' + k + '"]') || root)
          .scrollIntoView({ behavior: "smooth", block: "start" }), 120);   // mobile: ngày mở trong mFs nên tìm cả ngoài root
      };
      ul.appendChild(li);
    });
    left.append(ul, b, el("p", "pk-est", t("k.est", { m: done ? 5 : 8 })));
    if (!si.doneToday) {
      const q = el("button", "ng-btn pk-quick", t("k.quick"));
      q.type = "button";
      q.title = t("k.quickHint");
      q.setAttribute("aria-label", t("k.quick"));
      q.onclick = () => {
        go(n);
        setTimeout(() => (root.querySelector('[data-step="s"]') || root).scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      };
      left.append(q, el("p", "pk-est", t("k.quickHint")));
    }
  } else left.appendChild(el("p", "pk-est", t("k.allDone")));
  mountGoalRing(goal, T);
  box.append(left, goal);
  return box;
}
/* dải mốc 3/7/14/30 ngày */
export function milestones(c) {
  const { t, lang, plan } = c,
    cnt = Store.doneCount(lang, plan),
    w = el("div", "pk-ms");
  w.setAttribute("aria-label", t("k.ms"));
  MILESTONES[plan].forEach((m, i) => {
    const on = cnt >= m,
      li = el("div", "pk-m" + (on ? " on" : ""));
    li.append(icon(MS_ICON[i % MS_ICON.length], 32), el("b", "", t("k.msDay", { n: m })), el("span", "", on ? "✓" : t("k.msLeft", { n: m - cnt })));
    w.appendChild(li);
  });
  return w;
}
const NEXT_LANG = { en: ["ja", "日本語"], ja: ["ko", "한국어"], ko: ["en", "English"] };
/* thẻ khi xong hết lộ trình: gợi ý lộ trình tiếp theo (đổi bằng location.hash, plan-ui đã nghe hashchange) */
export function doneCard(c) {
  const { t, lang, plan } = c,
    w = el("section", "pk-done"),
    row = el("div", "pk-done-b"),
    link = (txt, hash, primary) => {
      const b = el("button", "ng-btn" + (primary ? " go" : ""), txt);
      b.type = "button";
      b.onclick = () => {
        location.hash = hash;
      };
      return b;
    },
    pre = lang === "en" ? "" : lang + "-";
  w.append(icon("trophy", 56), el("h3", "", t("k.finTitle")), el("p", "", t("k.finText")));
  if (plan === "seven") row.appendChild(link(t("k.next30"), "#" + pre + "30-1", true));
  const nl = NEXT_LANG[lang];
  row.appendChild(link(t("k.nextLang", { x: nl[1] }), "#" + nl[0] + "-7-1", plan !== "seven"));
  w.appendChild(row);
  return w;
}
/* thẻ nhắc học (công tắc + chọn giờ; chỉ dùng được khi đã đăng nhập) */
export function remind(c) {
  const w = el("section", "pk-remind"),
    head = el("div", "pk-remind-top"),
    txt = el("div", "pk-remind-t"),
    host = el("div", "pk-remind-h"),
    sync = el("div", "pk-sync"),
    ic = el("span", "pk-remind-ic");
  ic.appendChild(icon("time", 44));
  txt.append(el("h3", "", c.t("k.remindH")), el("p", "", c.t("k.remindP")));
  head.append(ic, txt);
  mountRemindToggle(host, { t: c.t, ui: c.ui });
  mountSyncBadge(sync, { t: c.t, ui: c.ui });
  w.append(head, host, sync);
  return w;
}
/* sau khi bấm Hoàn thành ngày: chạm mốc thì báo; xong hết lộ trình thì cuộn tới thẻ chúc mừng */
export function afterFinish(c) {
  const { t, lang, plan, list, root } = c,
    cnt = Store.doneCount(lang, plan);
  if (cnt >= list.length) {
    const d = root.querySelector(".pk-done");
    if (d && d.scrollIntoView) d.scrollIntoView({ behavior: "smooth", block: "center" });
  } else if (MILESTONES[plan].indexOf(cnt) >= 0) {
    const p = el("div", "pk-pop", t("k.pop", { n: cnt }));
    p.setAttribute("role", "status");
    root.prepend(p);
    setTimeout(() => p.remove(), 4500);
  }
}

/* ôn nhanh 3 câu của ngày trước (nếu có) */
export function review(c) {
  const { t, lang, list, cur } = c,
    prev = list[cur - 2];
  if (!prev || !prev.s || !prev.s.length) return el("span");
  const w = el("details", "pk-rev"),
    ul = el("ul", "pk-rev-l");
  w.open = true;
  w.appendChild(el("summary", "", t("k.reviewH") + " · " + t("k.reviewSub", { n: prev.n })));
  prev.s.slice(0, 3).forEach((x) => {
    const b = el("button", "pk-rev-s"),
      li = el("li");
    b.type = "button";
    b.append(icon("speaker", 20), el("span", "", x[0]));
    b.onclick = () => Speech.speak(x[0], lang, { rate: 0.9 });
    li.append(b, el("small", "", x[1]));
    ul.appendChild(li);
  });
  w.appendChild(ul);
  return w;
}
/* khoá mềm: chỉ mở tới ngày kế tiếp chưa xong; bấm hai lần cùng một ngày khoá thì cho xem (trả true = cho đi) */
let peeked = 0;
export function allowed(c, n) {
  const open = nextDay(c.lang, c.plan, c.list) || c.list.length;
  if (n <= open || peeked === n) return true;
  peeked = n;
  const p = el("div", "pk-pop", c.t("k.lock", { n: open }));
  p.setAttribute("role", "status");
  c.root.prepend(p);
  setTimeout(() => p.remove(), 3500);
  return false;
}
export const isLocked = (c, n) => n > (nextDay(c.lang, c.plan, c.list) || c.list.length);
/* xong bước 1 lần đầu trong ngày: tính giữ chuỗi (học nhanh 3 phút) */
export function quickCredit(c) {
  if (Progress.keepStreak()) {
    const p = el("div", "pk-pop", c.t("k.quickOk"));
    p.setAttribute("role", "status");
    c.root.prepend(p);
    setTimeout(() => p.remove(), 3000);
  }
}
