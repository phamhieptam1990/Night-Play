/* Cảnh cuối các bài ga tàu: ảnh 9:16, clip, link đố bạn. o: { title, footer, file, dareTitle, dareText, ready(p), lines(p), link(p), portraitExtra? } */
import { openShare } from "./share.js";
import { openSheet, closeSheet } from "./sheet.js";
import { el } from "./ui.js";

export const trainShare = (o) => (api) => {
  const info = () => {
    const p = api.p(), ready = o.ready(p);
    return {
      stage: api.stage, sky: o.sky || ["#8fd3ff", "#fdf3d8", "#b7e59a"], halo: "rgba(255,255,255,.95)", ink: "#123c34", footer: o.footer, file: o.file,
      alt: "Ảnh dọc đoàn tàu của em", notReady: o.notReady, ready, lines: ready ? o.lines(p) : [],
      link: ready ? `${location.origin}${location.pathname}${o.link(p)}` : "", dareTitle: o.dareTitle, dareText: o.dareText,
      portrait: () => { api.scene.hush?.(); api.stage.focus(null); api.stage.frame(api.scene.box, true, 0, 0.98, api.scene.view); },
      restore: () => api.reframe(),
      /* clip: cảnh tự diễn lại (toa lần lượt vào ga) */
      demo: (i) => { if (!i) (api.scene.demo || api.play)(); },
    };
  };
  const go = (kind) => { const kept = info(); closeSheet(); openShare(kind, kept); };
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  const mine = () => [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Đố bạn", () => go("dare"))];
  return { open: () => openSheet(o.title, (body) => body.append(el("div", { class: "acts" }, mine()))) };
};
