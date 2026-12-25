/* Cảnh cuối của xưởng: ảnh 9:16, clip ngắn, link đố bạn. make() trả { ready, lines, link, dareText, dareTitle, alt, file }. */
import { openShare } from "./share.js";
import { openSheet, closeSheet } from "./sheet.js";
import { el } from "./ui.js";

export function fnShare({ footer, title, make, own }) {
  return (api) => {
    const info = () => ({
      stage: api.stage, sky: ["#bfe6ff", "#fff0c8", "#cfeeb0"], halo: "rgba(255,255,255,.95)", ink: "#123c34", footer, notReady: "Chạy máy trước đã",
      ...make(api.env),
      portrait: () => { api.stage.focus(null); api.stage.frame(api.scene.box, true, 0, 0.98, api.scene.view); },
      restore: () => api.reframe(),
      demo: (i) => { if (!i) api.play(); },
    });
    const go = (kind) => { const kept = info(); closeSheet(); openShare(kind, kept); };
    const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
    const mine = () => [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Đố bạn", () => go("dare"))];
    return {
      fill: () => el("div", { class: "acts" }, [
        act("more", title, () => openSheet(title, (body) => body.append(el("div", { class: "acts" }, mine())))),
        api.env.dare ? act("own", "Làm của tớ", own) : act("notes", "Sổ tay", api.notes),
      ]),
    };
  };
}
