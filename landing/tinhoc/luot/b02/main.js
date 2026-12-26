/* Bài 2: căn nhà thông minh. Sáu cảnh 3D; chữ và nút dùng khung core/draw-app.js, cảnh dựng bằng core/home-*. */
import { $, announce } from "../core/ui.js";
import { createStage } from "../core/stage.js";
import { createDrawLesson } from "../core/draw-app.js";
import { createHome } from "../core/home-kit.js";
import { makeRoom } from "../core/home-room.js";
import { makeTown } from "../core/home-town.js";
import { makeEra, makeScale, makeStairs } from "../core/home-era.js";
import { touchAct, netAct } from "./acts1.js";
import { dayAct, timeAct } from "./acts2.js";
import { valueAct, buildAct } from "./acts3.js";
import { newBook } from "./so/index.js";
import { openText } from "./sotay.js";

const FRESH = { tried: [], wired: [], rule: false, back: false, miss: false, lit: [], era: 0, far: 0, parts: [], stairs: false, rules: [[0, 0], [1, 1]], ran: [] };
const PAGE = ["device", "iot", "fields", "steps", "cmcn", "iot"];
let stage = null, book = null, app = null;
try { stage = createStage($("#gl")); } catch (e) {}
const home = stage ? createHome(stage) : null;
const none = new Proxy(() => none, { get: () => none });
/* không có 3D: vẫn chơi bằng nút và chữ */
const world = home
  ? { home, room: home.add("room", makeRoom), town: home.add("town", makeTown), era: home.add("era", makeEra), scale: home.add("scale", makeScale),
    stairs: home.add("stairs", makeStairs) }
  : { home: { show() {}, pins: fallbackPins, stage: null }, room: none, town: none, era: none, scale: none, stairs: none };
function fallbackPins(list) {
  const host = $("#world");
  let box = host.querySelector(".flat");
  if (!box) { box = document.createElement("div"); box.className = "flat acts-row"; host.append(box); }
  box.textContent = "";
  for (const p of list) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "ch"; b.dataset.k = p.k; b.textContent = p.text; b.style.pointerEvents = "auto"; b.onclick = () => p.tap?.();
    box.append(b);
  }
}
if (stage) book = newBook(stage);
else {
  const read = document.createElement("button");
  read.type = "button"; read.id = "book"; read.dataset.k = "book"; read.textContent = "Aa"; read.setAttribute("aria-label", "Đọc bài bằng chữ"); read.onclick = openText;
  document.body.append(read);
}
const openBook = () => (book ? book.open(PAGE[app.floor]) : openText());
const acts = [touchAct, netAct, dayAct, timeAct, valueAct, buildAct].map((make) => make(world, { openBook }));
app = createDrawLesson({ key: "th-luot-b02", fresh: FRESH, acts, onBook: (end) => (book ? book.open(end ? 0 : PAGE[app.floor]) : openText()) });
if (stage) {
  book.from(() => PAGE[app.floor]);
  /* đóng sổ thì trả máy quay về cảnh đang chơi */
  new MutationObserver(() => { if (!document.body.classList.contains("so-on")) app.render(); })
    .observe(document.body, { attributes: true, attributeFilter: ["class"] });
  stage.run(!document.hidden);
}
announce("Bài 2: thiết bị thông minh và tin học với xã hội");
window.__luot = { stats: stage?.stats || {}, stage, pager: app.pager, book, save: app.state, get floor() { return app.floor; }, ready: true };
