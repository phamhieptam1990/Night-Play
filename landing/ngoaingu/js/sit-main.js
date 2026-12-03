/* Trang Kho tình huống: nạp chữ + dữ liệu theo ngôn ngữ (en/ja/ko), dựng giao diện. */
import { loadError } from "./loader.js";
import { mount } from "./sit/sit-ui.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
(async () => {
  const root = document.getElementById("sitApp");
  if (!root) return;
  const FAIL =
    ui === "vi"
      ? ["Không tải được dữ liệu. Hãy kiểm tra mạng rồi thử lại.", "Thử lại"]
      : ["Could not load the data. Check your connection and try again.", "Try again"];
  const cache = {},
    load = (l) =>
      cache[l] ||
      (cache[l] = fetch("/ngoaingu/data/situations/" + l + ".json")
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(l))))
        .catch((e) => {
          delete cache[l];
          throw e;
        }));
  let T = {};
  try {
    T = await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json());
    await mount(root, T, ui, load);
  } catch (e) {
    root.replaceChildren(loadError(T.loadFail || FAIL[0], T.retry || FAIL[1]));
  }
})();
