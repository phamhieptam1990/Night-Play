/* Cảnh cuối: ảnh 9:16, clip thẻ chui ra khỏi máy, link đố bạn giải mã tên. */
import { openShare } from "../core/share.js";
import { el } from "../core/ui.js";
import { play as snd } from "./audio.js";
import { BOX8, secretOf } from "./st8.js";

export function setupShare(api) {
  const { bar, stage } = api;
  function info() {
    const st = api.st(), name = st.card.name.trim();
    return {
      stage, sky: ["#2f7d86", "#16535c", "#0c2f36"], halo: "rgba(4,20,25,.95)", ink: "#eafff8", footer: "Trạm phân loại · Tin học 10",
      file: "the-cua-to", alt: "Ảnh dọc thẻ của em, có mã từng chữ trong tên", notReady: "Gõ tên trước đã",
      lines: [{ text: "Thẻ của tớ", color: "#fff6df", size: 92, y: 150 }, { text: "Máy lưu tên tớ bằng số", color: "#7ff0c0", size: 52, y: 240 }],
      link: `${location.origin}${location.pathname}#t=m${secretOf(name)}`,
      dareTitle: "Đố bạn giải mã tên này",
      dareText: "Bạn mở link sẽ chỉ thấy mã số từng chữ, phải gõ ra đúng tên. Link chỉ chứa các con số đó.",
      ready: !!name,
      portrait: () => { stage.focus(null); stage.frame(api.box(BOX8), true, 0, 1, api.VIEW); },
      restore: () => api.reframe(),
      demo: (i) => { if (!i) st.print(); },
    };
  }
  const go = (kind) => { if (!openShare(kind, info())) { api.say("Gõ tên trước đã nha."); snd("boing"); } };
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  return () => {
    bar.textContent = "";
    const list = api.st().guest
      ? [act("own", "Tới lượt tớ làm thẻ", () => { location.hash = ""; }), act("notes", "Sổ tay", () => api.notes())]
      : [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Thách bạn", () => go("dare"))];
    bar.append(el("div", { class: "acts" }, list));
    bar.hidden = false;
  };
}
