/* Trang "Học thử ngay": chọn bối cảnh → hội thoại AI nhập vai (hoặc kịch bản có sẵn khi AI không dùng được) → kết quả. */
import { loadError } from "./loader.js";
import { setup } from "./rp/rp-setup.js";
import { chat } from "./rp/rp-chat.js";
import { report } from "./rp/rp-report.js";
import { roleplay } from "./plan/roleplay.js";
import { el } from "./learn/ui-parts.js";
import * as Limit from "./rp/rp-limit.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
(async () => {
  const root = document.getElementById("tryApp");
  if (!root) return;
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
  } catch (e) {
    root.replaceChildren(loadError("Không tải được dữ liệu.", "Thử lại"));
    return;
  }
  const t = (k, v) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
  /* vào hội thoại / kết quả: ẩn tiêu đề trang và chân trang, chỉ còn khung trò chuyện (CSS body.tp-focus) */
  const focus = (on) => document.body.classList.toggle("tp-focus", on);
  const home = (first) => {
    focus(false);
    if (window.speechSynthesis) speechSynthesis.cancel();
    setup(root, t, ui, load, start);
    if (first !== true) root.scrollIntoView({ block: "start" }); /* lần mở trang đầu: giữ nguyên, để thấy tiêu đề */
  };
  /* chế độ cơ bản: kịch bản có sẵn của tình huống (plan/roleplay.js), tính điểm bằng luật cục bộ */
  function scripted(c, why) {
    focus(true);
    const w = el("div", "rp-box"),
      bar = el("div", "rp-head"),
      back = el("button", "rp-back", "←");
    back.type = "button";
    back.setAttribute("aria-label", t("rp.other"));
    back.onclick = () => home();
    bar.append(back, el("p", "ng-note rp-mode", why || t("rp.basic")));
    w.appendChild(bar);
    const stage = el("div", "st-stage");
    stage.appendChild(
      roleplay(c.sit.d, t, ui, c.lang, (avg) => {
        const b = el("button", "ng-btn go", t("rp.report"));
        b.type = "button";
        b.onclick = () => (focus(true), report(root, t, c.lang, { ai: null, avg, lines: (c.sit.d || []).filter((x) => x[0] === "B").length }, c.sit, ui, home));
        stage.appendChild(b);
      }),
    );
    w.appendChild(stage);
    root.replaceChildren(w);
    root.scrollIntoView({ block: "start" });
  }
  function start(c) {
    if (!Limit.canUse()) return scripted(c, t("rp.limit", { n: Limit.max }));
    Limit.bump();
    focus(true);
    root.scrollIntoView({ block: "start" });
    chat(root, {
      ...c,
      t,
      ui,
      onBack: () => home(),
      onFail: () => scripted(c, t("rp.aiFail")),
      onDone: (rep, st) => (focus(true), report(root, t, c.lang, { ai: rep, lines: st.lines }, c.sit, ui, home)),
    });
  }
  home(true);
})();
