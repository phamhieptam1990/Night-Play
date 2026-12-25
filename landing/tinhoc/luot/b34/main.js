/* Bài 34: "Cô căng tin muốn một cái app". Bảy cảnh trên khung core/career-app.js; chọn gì thì cảnh sau thấy đó. */
import { $, say, announce } from "../core/ui.js";
import { createStage } from "../core/stage.js";
import { createCareer } from "../core/career-app.js";
import { FRESH, ROLES } from "./rules.js";
import { makeWorld } from "./world.js";
import { needAct, designAct } from "./acts-need.js";
import { teamAct, testAct } from "./acts-build.js";
import { shipAct } from "./acts-ship.js";
import { chainAct, cardAct } from "./acts-end.js";
import { lessonBook } from "./so/index.js";
import { openText } from "./sotay.js";

const KEY = "th-luot-b34";
let stage = null;
try { stage = createStage($("#gl")); } catch (e) {}

if (!stage) {
  say("Máy này không vẽ được 3D. Đọc bài bằng chữ nha.");
  const read = document.createElement("button");
  read.type = "button"; read.id = "read"; read.className = "nb go"; read.textContent = "Đọc"; read.onclick = openText;
  $("#nav").append(read);
} else {
  const world = makeWorld(stage), book = lessonBook(stage);
  /* link rủ lập đội chỉ mang mã vai */
  const hit = /^#t=(dev|eng|pm|new)$/.exec(location.hash);
  let app = null;
  const openBook = (id) => book.open(typeof id === "string" ? id : 0);
  const restart = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.hash = ""; location.reload(); };
  if (hit) { try { localStorage.removeItem(KEY); } catch (e) {} }
  const acts = [needAct(world), designAct(world), teamAct(world), testAct(world), shipAct(world), chainAct(world),
    cardAct(world, { openBook, restart })];
  const PAGE = ["chain", "chain", "roles", "traits", "chain", "chain", "jobs"];
  app = createCareer({ key: KEY, fresh: FRESH, stage, world, acts, onBook: (end) => book.open(end ? 0 : PAGE[app.floor]) });
  book.from(() => PAGE[app.floor]);
  if (hit) {
    const role = ROLES[hit[1]]?.name;
    setTimeout(() => say(role ? `Bạn nhận vai ${role}. Còn em?` : "Bạn rủ em lập đội làm app!"), 400);
  }
  /* mở sổ thì cảnh bài đứng yên; đóng sổ thì đóng khung lại */
  new MutationObserver(() => { if (!document.body.classList.contains("so-on")) { app.layout(); } })
    .observe(document.body, { attributes: true, attributeFilter: ["class"] });
  addEventListener("hashchange", () => location.reload());
  stage.run(!document.hidden);
  document.fonts?.ready.then(app.layout);
  announce("Bài 34: nghề phát triển phần mềm");
  window.__luot = { stats: stage.stats, pager: app.pager, book, save: app.state, get floor() { return app.floor; }, ready: true };
}
