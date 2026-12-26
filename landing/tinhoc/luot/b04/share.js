/* Cảnh cuối: ảnh 9:16, clip vòng đèn, link đố bạn đọc số. */
import { openShare } from "../core/share.js";
import { el } from "../core/ui.js";
import { play as snd } from "./audio.js";
import { BOX7 } from "./st7.js";
import { bin } from "./parts.js";

export function setupShare(api) {
  const { bar, stage } = api;
  function info() {
    const st = api.st(), n = st.num;
    return {
      stage, sky: ["#7a3a62", "#4c2048", "#22102c"], halo: "rgba(24,6,26,.95)", ink: "#ffe9f4", footer: "Kho bi · Tin học 10",
      file: "vong-den-cua-to", alt: "Ảnh dọc vòng tay đèn nhị phân mang số của em", notReady: "Chỉnh số trước đã",
      lines: [{ text: "Số của tớ", color: "#fff0d6", size: 92, y: 150 }, { text: bin(n, 8), color: "#ffd65a", size: 96, y: 260, mono: true }],
      link: `${location.origin}${location.pathname}#t=n${n}`,
      dareTitle: "Đố bạn đọc vòng đèn này",
      dareText: "Bạn mở link chỉ thấy đèn sáng, phải tự đọc ra số. Link có chứa con số đó.",
      ready: n > 0,
      portrait: () => { stage.focus(null); stage.frame(api.box(BOX7), true, 0, 1, api.VIEW); },
      restore: () => api.reframe(),
      demo: (i) => { st.band.pop(i % 8); },
    };
  }
  const go = (kind) => { if (!openShare(kind, info())) { api.say("Chỉnh số khác 0 đã nha."); snd("tick"); } };
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  return () => {
    bar.textContent = "";
    const list = api.st().secret
      ? [act("own", "Tới lượt tớ", () => { location.hash = ""; }), act("notes", "Sổ tay", () => api.notes())]
      : [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Thách bạn", () => go("dare"))];
    bar.append(el("div", { class: "acts" }, list));
    bar.hidden = false;
  };
}
