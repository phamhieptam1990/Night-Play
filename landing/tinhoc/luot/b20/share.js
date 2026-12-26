/* Cảnh cuối: màu hoa, ảnh 9:16, clip, link thách bạn làm lại đúng khu vườn. */
import { openShare } from "../core/share.js";
import { openSheet, closeSheet } from "../core/sheet.js";
import { $, el, announce } from "../core/ui.js";
import { sfx } from "../core/sound.js";
import { FLOWER } from "../core/garden.js";
import { source, LEVELS } from "./levels.js";

const NAMES = ["hồng", "vàng", "tím", "cam"];

export function setupShare(api) {
  const { bar, stage } = api;
  const dots = el("div", { class: "swatches", role: "group", "aria-label": "Màu hoa" });
  const paint = () => [...dots.children].forEach((d, i) => d.setAttribute("aria-pressed", String(i === (api.p?.f | 0))));
  FLOWER.forEach((c, i) => dots.append(el("button", {
    type: "button", class: "sw", style: `--c:${c}`, "aria-label": "Hoa màu " + NAMES[i], "data-k": "color" + i,
    on: { click: () => pick(i) },
  })));
  /* màn chật chỉ còn một chấm: chạm lại chấm đang chọn thì sang màu kế */
  function pick(i) {
    const c = document.body.classList.contains("tight") && i === (api.p.f | 0) ? (i + 1) % FLOWER.length : i;
    api.p.f = c;
    api.keep();
    api.garden.color(c);
    paint();
    dots.children[c].focus({ preventScroll: true });
    sfx.tick();
    announce("Hoa màu " + NAMES[c]);
  }
  /* ảnh 9:16: mây nào chạm vùng tiêu đề và dòng mã thì tạm ẩn, khỏi đè chữ */
  const hidden = [];
  function clearTitle() {
    const canvas = stage.renderer.domElement, edge = canvas.clientHeight * 0.21;
    for (const sky of api.garden.group.children.filter((c) => c.isGroup)) for (const cloud of sky.children) {
      cloud.updateWorldMatrix(true, false);
      const e = cloud.matrixWorld.elements, at = [e[12], e[13], e[14]];
      const top = stage.project(...at)[1] - 0.65 * cloud.scale.y * stage.unit(...at);
      if (cloud.visible && top < edge) { cloud.visible = false; hidden.push(cloud); }
    }
  }
  function info() {
    const p = api.p, head = source(LEVELS[LEVELS.length - 1], p).split("\n")[0];
    return {
      stage, sky: ["#d9c9ff", "#ffd9d0", "#cfe6c4"], halo: "rgba(255,255,255,.9)", ink: "#123c34", footer: "Robot tưới vườn · Tin học 10",
      file: "vuon-cua-to", alt: "Ảnh dọc khu vườn của em, trồng bằng " + head, notReady: "Trồng ít nhất một cây đã",
      lines: [{ text: "Vườn của tớ", color: "#123c34", size: 96, y: 200 }, { text: head, color: "#6a2c8f", size: 62, y: 320, mono: true }],
      link: `${location.origin}${location.pathname}#t=g${p.a}.${p.b}.${p.s}.${p.f | 0}`,
      dareTitle: "Đố bạn trồng lại vườn tớ",
      dareText: "Bạn mở link sẽ thấy các nụ hoa, phải chỉnh range() để trồng đúng những ô đó. Link chỉ chứa ba số và màu hoa.",
      ready: Object.keys(api.garden.group ? planted() : {}).length > 0,
      portrait: () => { api.layout(3); stage.focus(null); stage.frame(api.BOX, true, 0, 0.96, api.VIEW); clearTitle(); },
      restore: () => { hidden.splice(0).forEach((c) => (c.visible = true)); api.reframe(); },
      demo: (i) => { if (!i) api.play(undefined, true); },
    };
  }
  const planted = () => Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, api.garden.state(i)?.planted]).filter(([, v]) => v));
  async function go(kind) {
    closeSheet();
    /* chụp đúng khu vườn mã đang tả: chạy xong đã */
    await api.play(undefined, true);
    if (!openShare(kind, info())) api.say("Trồng ít nhất một cây đã nha.");
  }
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  const mine = [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Thách bạn", () => go("dare"))];
  const theirs = [act("own", "Tới lượt tớ trồng", () => { location.hash = ""; }), act("notes", "Sổ tay", () => api.notes())];
  const more = el("button", { type: "button", class: "act more", "data-k": "more", text: "Khoe vườn" });
  more.onclick = () => openSheet("Khoe vườn", (body) => body.append(el("div", { class: "acts" },
    [act("photo", "Ảnh 9:16", () => go("photo")), act("clip", "Quay clip", () => go("clip")), act("dare", "Thách bạn", () => go("dare"))])));
  if (!api.goal()) bar.classList.add("mine");
  bar.append(dots, el("div", { class: "acts" }, api.goal() ? theirs : mine), ...(api.goal() ? [] : [more]));
  queueMicrotask(paint);
  return { paint };
}
