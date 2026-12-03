/* Trang Kho tình huống: nạp chữ + dữ liệu theo ngôn ngữ (en/ja/ko), dựng giao diện. */
import { mount } from "./sit/sit-ui.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
(async () => {
  const root = document.getElementById("sitApp");
  if (!root) return;
  const cache = {},
    load = (l) =>
      cache[l] || (cache[l] = fetch("/ngoaingu/data/situations/" + l + ".json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(l))))),
    T = await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json());
  try {
    await mount(root, T, ui, load);
  } catch (e) {
    root.textContent = T.loading || "";
  }
})();
