/* Cảnh cuối của bài 16, 18: ảnh 9:16, clip, link gửi bạn. Cảnh đưa card: { lines, file, alt, title, text, footer, sheet }.
   Link chỉ mang tên câu đố của bài (không tên, không câu trả lời). */
import { openShare } from "./share.js";
import { openSheet, closeSheet } from "./sheet.js";
import { el } from "./ui.js";

export function setupShare(api) {
  const { bar, stage, app } = api;
  let row = null;
  function info() {
    const c = api.scene.card;
    return {
      stage, sky: ["#bfe6ff", "#fff0c8", "#cfeeb0"], halo: "rgba(255,255,255,.95)", ink: "#123c34", footer: c.footer,
      file: c.file, alt: c.alt, notReady: "Chạy xong đã nhé", ready: true,
      lines: c.lines.map((text, i) => ({ text, color: i ? "#7a2f00" : "#123c34", size: i ? 64 : 76, y: 180 + i * 110 })),
      link: `${location.origin}${location.pathname}#t=${app.dare}`, dareTitle: c.title, dareText: c.text,
      portrait: () => { stage.focus(null); stage.frame(api.scene.box, true, 0, 0.98, api.scene.view); },
      restore: () => api.reframe(),
      demo: (i) => { if (!i) api.scene.demo?.(); },
    };
  }
  const go = (kind) => { const kept = info(); closeSheet(); openShare(kind, kept); };
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  const mine = () => [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Gửi link", () => go("dare"))];
  return {
    show() {
      row?.remove();
      row = el("div", { class: "acts io-share" }, [
        act("more", api.scene.card.button, () => openSheet(api.scene.card.button, (body) => body.append(el("div", { class: "acts" }, mine())))),
        act("notes", "Sổ tay", api.notes),
      ]);
      bar.append(row);
      bar.hidden = false;
    },
    hide() {
      row?.remove();
      row = null;
      bar.hidden = !bar.children.length;
    },
  };
}
