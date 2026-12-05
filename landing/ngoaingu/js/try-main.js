/* Trang "Học thử ngay": vào THẲNG màn gọi AI (trò chuyện tự do với bạn Buddy), không màn chọn. Tình huống là tuỳ chọn (nút "Tình huống" trong màn gọi);
   deep link: ?s=<id kho> vào thẳng một tình huống, ?pick=1 mở sẵn danh sách. Khi AI không dùng được: vẫn trong màn gọi, tự chạy một tình huống kịch bản của kho (chế độ cơ bản). */
import { loadScenes, freeSit } from "./rp/rp-scenes.js";
import { loadError } from "./loader.js";
import { chat } from "./rp/rp-chat.js";
import { report } from "./rp/rp-report.js";
import { openPick } from "./rp/rp-pick.js";
import { applyPersona } from "./rp/rp-persona.js";
import { createLocal, pickScript } from "./rp/rp-local.js";
import { aiStatus } from "./rp/rp-list.js";
import { setLevel, startLevel } from "./rp/rp-level.js";
import * as Limit from "./rp/rp-limit.js";
import { openPlan } from "./rp/rp-plan.js";
import { welcome } from "./rp/rp-welcome.js";
import { sync as syncMemory } from "./rp/rp-memory.js";
import { ensure as ensureSession } from "./rp/rp-session.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
/* đang trong khung chat/gọi AI: cập nhật phiên bản (shared/offline.js) KHÔNG được tự tải lại trang giữa cuộc trò chuyện; bản mới nhận ở lần mở trang sau */
document.documentElement.setAttribute("data-np-busy", "");
(async () => {
  const root = document.getElementById("tryApp");
  if (!root) return;
  let T = {};
  try {
    T = await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json());
  } catch (e) {
    root.replaceChildren(loadError("Không tải được dữ liệu.", "Thử lại"));
    return;
  }
  const t = (k, v) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
  document.body.classList.add("tp-focus"); /* chỉ còn khung gọi: ẩn tiêu đề/chân trang (CSS body.tp-focus) */
  const landing = ui === "vi" ? "/ngoaingu/" : "/en/ngoaingu/";
  let cur = null,
    ai = await aiStatus(); /* false = AI chưa bật: chạy chế độ cơ bản ngay, không hỏi gì */
  const stop = () => {
    cur && cur.stop && cur.stop();
    cur = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
  };
  const fresh = () => start({ lang: "en", level: startLevel(), sit: applyPersona(freeSit(t, "buddy")) });
  const pick = () => openPick({ load: loadScenes, t, ui, onPick: (s) => start({ lang: "en", level: startLevel(), sit: applyPersona(s) }) });
  const byId = async (id) => (await loadScenes()).list.find((s) => s.id === id);
  /* chế độ cơ bản (AI chưa bật / lỗi / hết lượt): vẫn ở trong màn gọi, tự chạy một tình huống kịch bản của kho (rp-local.js); đổi tình huống qua menu loa */
  /* lý do vào chế độ cơ bản → câu nói rõ cho người học (trước đây âm thầm chuyển, người dùng tưởng AI hỏng) */
  const WHY = { minutes: "rp.noAiMinutes", time_limit: "rp.noAiMinutes", busy: "rp.noAiBusy", fail: "rp.aiFail" };
  async function runLocal(c, why) {
    stop();
    const d = await loadScenes(),
      sit = c.sit.free ? pickScript(d.list) : c.sit,
      loc = createLocal(sit, t("rp.modelLine"));
    cur = chat(root, {
      ...c,
      sit,
      api: loc.api,
      plan: Limit,   // chế độ cơ bản vẫn hiện chip gói + tờ gói (không đếm giờ)
      notice: WHY[why] ? t(WHY[why]) : undefined,
      t,
      ui,
      onBack: () => (location.href = landing),
      onPick: pick,
      onDone: (rep, st) => report(root, t, c.lang, { ai: null, avg: loc.avg(), lines: st.lines }, sit, ui, fresh),
    });
    if (why === "minutes" || why === "time_limit") setTimeout(() => openPlan({ t, ui, lim: Limit, auto: true }), 700);   // hết phút: mở tờ gói để mua thêm / nâng cấp
  }
  /* switched: AI/người học đổi tình huống ngay trong màn gọi; hạn mức tính theo phút trong cuộc gọi, không theo phiên */
  async function start(c, switched) {
    stop();
    if (ai !== false && Limit.canUse()) {
      cur = chat(root, {
        ...c,
        t,
        ui,
        switched: !!switched,
        limit: Limit,   // đếm phút AI mỗi ngày (rp-limit.js)
        onBack: () => (location.href = landing),
        onPick: pick,
        onSwitch: async (id) => {
          const s = await byId(id);
          s && start({ ...c, sit: applyPersona(s) }, true);
        },
        onFail: (e) => ((ai = false), runLocal(c, e && e.code === "time_limit" ? "time_limit" : e && /rate_limited|session|budget/.test(e.code || "") ? "busy" : "fail")),
        onDone: (rep, st) => (rep && setLevel(rep.level), report(root, t, c.lang, { ai: rep, lines: st.lines }, c.sit, ui, fresh)),
      });
    } else await runLocal(c, ai === false ? undefined : "minutes");
  }
  /* màn chào: tải dữ liệu/giọng (thanh tiến độ thật) trong lúc người học chọn tuổi + tính cách. Luôn hiện; khách cũ chỉ thấy thanh tải rồi tự vào chat. Thêm việc nặng (vd mô hình giọng) = thêm vào tasks. */
  {
    const voices = new Promise((ok) => {
      if (!window.speechSynthesis) return ok();
      const done = () => ok(speechSynthesis.getVoices());
      speechSynthesis.getVoices().length ? done() : (speechSynthesis.addEventListener("voiceschanged", done, { once: true }), setTimeout(done, 1500));
    });
    await welcome({ t, ui, tasks: [{ k: "rp.prepData", p: loadScenes() }, { k: "rp.prepAi", p: aiStatus() }, { k: "rp.prepVoice", p: voices }, { k: "rp.prepMemory", p: syncMemory() }, { k: "rp.prepSession", p: ensureSession() }] });
  }
  const q = new URLSearchParams(location.search),
    want = /^[a-z0-9_-]{1,32}$/.test(q.get("s") || "") ? await byId(q.get("s")).catch(() => null) : null;
  if (want) start({ lang: "en", level: startLevel(), sit: applyPersona(want) });
  else fresh();
  if (q.get("pick") === "1") pick();
})();
