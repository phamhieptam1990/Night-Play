/* Cảnh 8: ảnh 9:16 và clip đường đua của em; link đố bạn (chỉ mang thứ tự ba khối). */
import { openShare } from "../core/share.js";
import { openSheet, closeSheet } from "../core/sheet.js";
import { el } from "../core/ui.js";
import { BLOCKS } from "./levels.js";

export function setupShare(api) {
  const { bar, stage } = api;
  function info() {
    const ord = api.ord(), ready = ord.length === 3;
    return {
      stage, sky: ["#bfe6ff", "#fff0c8", "#cfeeb0"], halo: "rgba(255,255,255,.95)", ink: "#123c34", footer: "Vòi tưới while · Tin học 10",
      file: "duong-dua", alt: "Ảnh dọc đường đua ba khối của em", notReady: "Xếp đủ ba khối trước đã",
      lines: ready ? [{ text: "Đường đua của tớ", color: "#123c34", size: 70, y: 180 },
        { text: [...ord].map((k) => BLOCKS[k].name).join(" → "), color: "#7a2f00", size: 62, y: 290 },
        { text: "Robot dừng ở ô mấy?", color: "#123c34", size: 56, y: 390 }] : [],
      link: ready ? `${location.origin}${location.pathname}#t=r${ord}` : "",
      dareTitle: "Đố bạn: robot dừng ở ô mấy?",
      dareText: "Bạn mở link sẽ thấy ba khối theo thứ tự của bạn chọn, đoán rồi bấm Đua. Link chỉ chứa thứ tự khối.",
      ready,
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
      return el("div", { class: "acts" }, [
        act("more", "Khoe đường", () => openSheet("Khoe đường đua", (body) => body.append(el("div", { class: "acts" }, mine())))),
        api.goal() ? act("own", "Đường của tớ", api.own) : act("notes", "Sổ tay", api.notes),
      ]);
    },
  };
}
