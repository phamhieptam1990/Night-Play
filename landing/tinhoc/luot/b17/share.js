/* Cảnh 7: ảnh 9:16 và clip tấm thẻ "em sống được bao nhiêu giây" kèm phép tính; link đố bạn (chỉ mang số tuổi). */
import { openShare } from "../core/share.js";
import { openSheet, closeSheet } from "../core/sheet.js";
import { el } from "../core/ui.js";

export function setupShare(api) {
  const { bar, stage } = api;
  function info() {
    const c = api.scene.card;
    return {
      stage, sky: ["#bfe6ff", "#fff0c8", "#cfeeb0"], halo: "rgba(255,255,255,.95)", ink: "#123c34", footer: "Kho giỏ biến số · Tin học 10",
      file: "the-so-giay", alt: "Ảnh dọc tấm thẻ: số giây đã sống và phép tính", notReady: "Chạy mã in thẻ trước đã",
      lines: c ? [{ text: "Tớ sống được khoảng", color: "#123c34", size: 70, y: 180 }, { text: `${c.giay} giây`, color: "#7a2f00", size: 110, y: 310 },
        { text: `${c.tuoi} * 365 * 86400`, color: "#123c34", size: 56, y: 420, mono: true }] : [],
      link: c ? `${location.origin}${location.pathname}#t=c${c.tuoi}` : "",
      dareTitle: "Đố bạn: mình sống được bao nhiêu giây?",
      dareText: "Bạn mở link sẽ tính số giây của tuổi này bằng ba biến. Link chỉ chứa số tuổi, không có tên hay điểm.",
      ready: !!c,
      portrait: () => { stage.focus(null); stage.frame(api.scene.box, true, 0, 0.98, api.scene.view); },
      restore: () => api.reframe(),
      demo: (i) => { if (!i) api.play(); },
    };
  }
  /* nhớ số liệu lúc bấm: quay clip sẽ chạy lại mã */
  const go = (kind) => { const kept = info(); closeSheet(); openShare(kind, kept); };
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  const mine = () => [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Đố bạn", () => go("dare"))];
  return {
    fill() {
      const acts = [
        act("more", "Khoe thẻ", () => openSheet("Khoe thẻ", (body) => body.append(el("div", { class: "acts" }, mine())))),
        api.goal() ? act("own", "Thẻ của tớ", api.own) : act("notes", "Sổ tay", api.notes),
      ];
      bar.append(el("div", { class: "acts" }, acts));
    },
  };
}
