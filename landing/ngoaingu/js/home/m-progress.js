/* Điện thoại (≤600px): dải tiến độ gọn trên trang chủ (con vật · vòng mục tiêu · chuỗi · XP) + màn toàn màn hình "Tiến độ" (mFs) kiểu dashboard MỘT màn:
   hero con vật trên bệ kính · 3 ô số · thẻ Tiếp theo · Tuần này (khối ở m-progress-ui.js). Mở được từ mọi trang (hàng "Tiến độ" ở sheet "Tôi", js/m-me.js).
   API: mountStrip(host, ui) · openProgress(). CSS: css/m-progress-v3.css (dải, nạp chung) + css/m-progress-v4.css (màn, nạp khi mở) + popup m-pop.css. */
import { h } from "../retention/dom.js";
import { goalProgress } from "../retention/goal.js";
import { progressOf } from "../retention/xp-tree.js";
import { art } from "../retention/xp-tree-art.js";
import { hasProgress, currentLang } from "./state.js";
import { L, pedestal, miniRing, heroCard, tilesRow, nextCard, weekRow, openGoal, openWeek, extraCards } from "./m-progress-ui.js";
import * as Progress from "../learn/progress.js";
const PATHS = {
  vi: { plan: "/ngoaingu/lo-trinh/", vocab: "/ngoaingu/tu-vung/", sit: "/ngoaingu/tinh-huong/" },
  en: { plan: "/en/ngoaingu/plans/", vocab: "/en/ngoaingu/vocab/", sit: "/en/ngoaingu/situations/" },
};
const CSS = ["retention", "remind", "m-progress-v3", "m-pop", "m-progress-v4"];
const uiLang = () => (document.body.getAttribute("data-lang") === "en" ? "en" : "vi");
const cssOnce = () =>
  Promise.all(CSS.map((n) => new Promise((ok) => {
    const href = "/ngoaingu/css/" + n + ".css";
    if (document.querySelector('link[href^="' + href + '"]')) return ok();
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    l.onload = l.onerror = () => ok();
    document.head.appendChild(l);
  })));
let TP = null;
const loadT = (ui) => (TP = TP || fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json()).catch(() => ({})));
const cell = (cls, val, lab) => {
  const c = h("span", "mp-cell " + cls);
  c.append(h("b", "", val), h("small", "", lab));
  return c;
};
export function mountStrip(host, ui) {
  const t = L[ui] || L.vi, b = h("button", "mp-strip");
  b.type = "button";
  b.setAttribute("aria-label", t.title + ". " + t.open);
  let ped = "";
  const paint = () => {
    const g = goalProgress(), s = Progress.stats(), pic = h("span", "mp-tree"), ringBox = h("span", "mp-ringbox");
    const fig = h("span", "mp-sfig");
    fig.innerHTML = art(progressOf(s.xp).stage).replace(/\bxt(\d)/g, "mpx$1").replace(/<ellipse cx="60" cy="104"[^>]*\/>/, "");
    /* id riêng (mpx): bản ẩn trong .hm-grid trùng id làm hình mất màu; bỏ bãi cát vì đã có bệ kính */
    pic.innerHTML = ped;
    pic.appendChild(fig);
    ringBox.append(miniRing(g), h("em", "", g.done + "/" + g.goal));
    const rc = h("span", "mp-cell mp-c-goal");
    rc.append(ringBox, h("small", "", t.today));
    b.replaceChildren(pic, rc, cell("mp-c-streak", "🔥 " + s.streak, t.streakS), cell("mp-c-xp", "⚡ " + s.xp, "XP"), h("span", "mp-go", "›"));
  };
  paint();
  pedestal().then((x) => { ped = x; paint(); });
  b.addEventListener("click", () => openProgress());
  window.addEventListener("ng:activity", paint);
  host.appendChild(b);
}
export async function openProgress() {
  const ui = uiLang(), lang = currentLang(), tt = L[ui];
  if (!(window.mFs && window.mFs.isMobile())) return;
  const [T, ped] = await Promise.all([loadT(ui), pedestal(), cssOnce()]);
  const P = Object.assign({}, PATHS[ui]), has = hasProgress(), box = h("div", "mp-fs");
  const paint = () => {
    const tiles = tilesRow(T, tt, (from) => openGoal(T, tt, ui, from, paint));
    box.replaceChildren(heroCard(T, tt, has, ped), tiles, nextCard(P, lang, T, tt, has), weekRow(T, tt, (from) => openWeek(T, tt, from)));
    extraCards(box, T, P, ui, lang);
  };
  paint();
  const on = () => box.isConnected && paint();
  window.addEventListener("ng:activity", on);
  window.mFs.open(box, { title: tt.title, onClose: () => window.removeEventListener("ng:activity", on) });
}
