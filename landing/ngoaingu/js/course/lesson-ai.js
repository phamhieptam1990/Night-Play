/* Bài "Lớp với giáo viên AI": mục tiêu + từ/mẫu câu phải dùng; mở màn gọi Học thử với ?lesson=<id> (GĐ2 sẽ nhận tham số), quay lại tự đánh dấu xong. */
import { el } from "./parts.js";
import { info } from "./steps.js";
import { loc } from "./data.js";
import { rememberOpen, settle } from "./ai-return.js";
export const TRY = { vi: "/ngoaingu/hoc-cung-ai/", en: "/en/ngoaingu/learn-with-ai/" };
export function aiSteps(L, ctx) {
  const { ui, lang, t } = ctx;
  const screen = (c) => {
    const w = el("div", "cs-ai"),
      goal = el("div", "cs-goal"),
      chips = el("ul", "cs-chips");
    goal.append(el("small", "", t("c.aiGoal")), el("b", "", loc(L.goal, ui)));
    w.append(goal);
    if ((L.mustUse || []).length) {
      w.append(el("small", "cs-lab", t("c.aiMust")));
      L.mustUse.forEach((m) => {
        const li = el("li", "", m);
        li.lang = lang;
        chips.append(li);
      });
      w.append(chips);
    }
    if (L.opener) {
      const o = el("div", "cs-opener");
      o.append(el("small", "", t("c.aiOpener")), el("p", "", L.opener.t), el("span", "", ui === "vi" ? L.opener.vi || "" : ""));
      o.children[1].lang = lang;
      w.append(o);
    }
    if ((L.rubric || []).length) {
      const r = el("ul", "cs-rubric");
      L.rubric.forEach((x) => r.append(el("li", "", loc(x, ui))));
      w.append(el("small", "cs-lab", t("c.aiRubric")), r);
    }
    const open = el("a", "ng-btn go cs-open", t("c.aiOpen"));
    open.href = TRY[ui] + "?lesson=" + encodeURIComponent(L.id);
    open.onclick = () => rememberOpen(L.id);   // mở CÙNG tab; hoc-cung-ai ghi điểm, nút "Quay lại bài học" đưa về chương
    const note = el("p", "cs-note", t("c.aiNote"));
    const n = info(c, [w, open, note], t("c.aiDone"));
    const mark = n.querySelector(".cs-check");
    mark.classList.remove("go");
    mark.style.minHeight = "44px";
    mark.onclick = () => c.done(100);   // phương án phụ: AI không dùng được thì tự đánh dấu
    /* quay lại trang (nút Back, bfcache, chuyển tab) mà hoc-cung-ai đã ghi điểm thì tự hoàn thành */
    const check = () => {
      const r = n.isConnected && settle(L.id);
      if (r) c.done(r.score);
    };
    ["pageshow", "visibilitychange", "storage", "focus"].forEach((ev) => addEventListener(ev, check));
    setTimeout(check, 0);   // quay lại bằng nút Back (trang tải lại, pageshow đã qua)
    return n;
  };
  return [(c) => screen(c)];
}
