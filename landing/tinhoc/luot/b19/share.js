/* Cảnh 7: ảnh 9:16 và clip khu chậu sau bảy ngày, link thách bạn làm luật tốt hơn trên cùng tuần trời đó. */
import { openShare } from "../core/share.js";
import { openSheet, closeSheet } from "../core/sheet.js";
import { el } from "../core/ui.js";

export function setupShare(api) {
  const { bar, stage } = api;
  const score = () => (api.scene.days || []).filter((d) => d.mood === "vui").length;
  function info() {
    const p = api.p, n = score(), rule = `dat < ${p.a} → tuoi(${p.l})` + (p.rain ? ", mưa nghỉ" : "");
    return {
      stage, sky: ["#bfe6ff", "#fff0c8", "#cfeeb0"], halo: "rgba(255,255,255,.95)", ink: "#123c34", footer: "Trạm tưới biết nghĩ · Tin học 10",
      file: "luat-tuoi-cua-to", alt: `Ảnh dọc bảy chậu cây sau một tuần, ${n} trên 7 ngày vui`, notReady: "Thả một tuần trước đã",
      lines: [{ text: `Cây vui ${n}/7 ngày`, color: "#123c34", size: 90, y: 200 }, { text: rule, color: "#7a2f00", size: 54, y: 310, mono: true }],
      link: `${location.origin}${location.pathname}#t=w${p.w}.${n}`,
      dareTitle: "Đố bạn chăm cây giỏi hơn tớ",
      dareText: `Bạn mở link sẽ gặp đúng tuần trời này và tự đặt luật. Cần vui hơn ${n}/7 ngày. Link chỉ chứa số tuần và điểm của bạn.`,
      ready: (api.scene.days || []).length === 7,
      portrait: () => { stage.focus(null); stage.frame(api.scene.box, true, 0, 0.98, api.scene.view); },
      restore: () => api.reframe(),
      demo: (i) => { if (!i) api.play(); },
    };
  }
  let kept = null;
  /* nhớ số liệu lúc bấm: quay clip sẽ chạy lại tuần */
  const go = (kind) => {
    closeSheet();
    kept = info();
    openShare(kind, kept);
  };
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  const mine = () => [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Thách bạn", () => go("dare"))];
  const acts = api.goal()
    ? [act("own", "Tuần của tớ", api.own), act("notes", "Sổ tay", api.notes)]
    : [act("week", "Tuần khác", api.week), act("more", "Khoe vườn", () => openSheet("Khoe vườn", (body) => body.append(el("div", { class: "acts" }, mine()))))];
  bar.append(el("div", { class: "acts" }, acts));
}
