/* Trang Lộ trình 7/30 ngày: nạp chữ động + dữ liệu bài theo ngôn ngữ đang học (en/ja/ko), dựng giao diện. */
import { mount } from "./plan/plan-ui.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
(async () => {
  const root = document.getElementById("planApp");
  if (!root) return;
  const cache = {},
    load = (l) => cache[l] || (cache[l] = fetch("/ngoaingu/data/plans/" + l + ".json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(l))))),
    T = await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json());
  try {
    await mount(root, T, ui, load);
  } catch (e) {
    root.textContent = T.loading || "";
  }
})();
