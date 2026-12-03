/* Trang Từ vựng riêng: nạp chữ động theo data-lang, dựng ô tìm (hero) + thanh bên chủ đề + vùng kết quả. Hỗ trợ ?q= ?lang= ?topic= */
import { loadError } from "./loader.js";
import { mountVocab } from "./vocab/vocab-ui.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
(async () => {
  const main = document.getElementById("vpMain");
  if (!main) return;
  let T = {};
  try {
    T = await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json());
    await mountVocab(main, T, ui, { page: true, searchHost: document.getElementById("vpSearch"), sideHost: document.getElementById("vpSide") });
  } catch (e) {
    main.replaceChildren(
      loadError(
        T.loadFail ||
          (ui === "vi" ? "Không tải được dữ liệu. Hãy kiểm tra mạng rồi thử lại." : "Could not load the data. Check your connection and try again."),
        T.retry || (ui === "vi" ? "Thử lại" : "Try again"),
      ),
    );
  }
})();
