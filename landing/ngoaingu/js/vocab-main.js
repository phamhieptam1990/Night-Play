/* Trang Từ vựng riêng: nạp chữ động theo data-lang, dựng ô tìm (hero) + thanh bên chủ đề + vùng kết quả. Hỗ trợ ?q= ?lang= ?topic= */
import { mountVocab } from "./vocab/vocab-ui.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
(async () => {
  const main = document.getElementById("vpMain");
  if (!main) return;
  const T = await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json());
  try {
    await mountVocab(main, T, ui, { page: true, searchHost: document.getElementById("vpSearch"), sideHost: document.getElementById("vpSide") });
  } catch (e) {
    main.textContent = T.loading || "";
  }
})();
