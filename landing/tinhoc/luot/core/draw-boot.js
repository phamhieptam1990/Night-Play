/* Khởi động một bài xưởng đồ hoạ: khung cảnh (draw-app), sổ tay 3D (chỉ chạy khi mở sổ), bản chữ khi máy không có 3D.
   bootDraw({ id, title, fresh, acts, book(stage), pageOf: [id trang theo cảnh], openText }) */
import { $, el, announce } from "./ui.js";
import { createStage } from "./stage.js";
import { createDrawLesson } from "./draw-app.js";

export function bootDraw({ id, title, fresh, acts, book: makeBook, pageOf, openText }) {
  let stage = null, book = null, app = null;
  try { stage = createStage($("#gl")); } catch (e) {}
  if (stage) book = makeBook(stage);
  else {
    const read = el("button", { type: "button", id: "book", "aria-label": "Đọc bài bằng chữ", "data-k": "book", text: "Aa" });
    read.onclick = openText;
    document.body.append(read);
  }
  const open = (page) => (book ? book.open(page) : openText());
  app = createDrawLesson({ key: "th-luot-" + id, fresh, acts: acts({ openBook: () => open(pageOf[app?.floor] || 0) }), onBook: (end) => open(end ? 0 : pageOf[app.floor]) });
  if (book) {
    book.from(() => pageOf[app.floor]);
    /* sân khấu 3D chỉ vẽ khi sổ mở, đỡ tốn pin lúc chơi */
    new MutationObserver(() => stage.run(document.body.classList.contains("so-on") && !document.hidden))
      .observe(document.body, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", () => setTimeout(() => stage.run(document.body.classList.contains("so-on") && !document.hidden), 0));
  }
  announce(title);
  window.__luot = { stats: stage?.stats || {}, stage, pager: app.pager, book, save: app.state, get floor() { return app.floor; }, ready: true };
  return app;
}
