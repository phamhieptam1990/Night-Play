/* Khởi động khu luyện tập: nạp chữ động theo data-lang, ghép engine + giao diện, nối các nút chọn tiếng/tình huống ở các section tĩnh. */
import { createEngine } from "./learn/engine.js";
import { mount } from "./learn/ui.js";
import * as Lessons from "./learn/lessons.js";
import * as Progress from "./learn/progress.js";
import { loadError } from "./loader.js";
import { mountHome } from "./home/home.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
async function boot() {
  const zone = document.getElementById("hoc");
  if (!zone) return;
  const [T, titles] = await Promise.all([fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json()), Lessons.loadTitles()]);
  mountHome(document.getElementById("home"), T, ui).catch(() => {}); /* chỉ hiện khi đã có tiến độ */
  const E = createEngine();
  mount(zone, E, T, titles, ui);
  const go = () => {
    const g = document.querySelector(".m-panels");
    if (g && document.documentElement.classList.contains("m-app") && window.mApp) {
      window.mApp.select(g, "luyen"); /* khung app: chuyển về panel Luyện (khung luyện nằm ở đó) */
      return;
    }
    zone.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const first = Progress.lastLang();
  await E.setLang(["en", "ja", "ko"].indexOf(first) >= 0 ? first : "en");
  document.querySelectorAll("[data-pick-lang]").forEach((b) =>
    b.addEventListener("click", async () => {
      await E.setLang(b.getAttribute("data-pick-lang"));
      go();
    }),
  );
  document.querySelectorAll("[data-pick-sit]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (!E.state.lang) await E.setLang("en");
      if (!E.state.data) await E.setLang(E.state.lang);
      E.pickSituation(b.getAttribute("data-pick-sit"), 0);
      go();
    }),
  );
}
boot().catch(() => {
  const z = document.getElementById("hoc");
  if (z)
    z.replaceChildren(
      loadError(
        ui === "vi" ? "Không tải được dữ liệu. Hãy kiểm tra mạng rồi thử lại." : "Could not load the data. Check your connection and try again.",
        ui === "vi" ? "Thử lại" : "Try again",
      ),
    );
});
