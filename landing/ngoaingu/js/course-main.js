/* Trang Trung tâm học: nạp chữ giao diện rồi dựng khu học (course/app.js). */
import { loadError } from "./loader.js";
import { mount } from "./course/app.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
(async () => {
  const root = document.getElementById("courseApp");
  if (!root) return;
  let T = {};
  try {
    T = await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json());
    await mount(root, T, ui);
  } catch (e) {
    root.replaceChildren(loadError(T.loadFail || "Không tải được dữ liệu.", T.retry || "Thử lại"));
  }
})();
