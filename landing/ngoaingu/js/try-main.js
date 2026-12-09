/* Trang "Học thử ngay": vào THẲNG màn gọi AI (trò chuyện tự do với bạn Bubi), không màn chọn. Tình huống là tuỳ chọn (nút "Tình huống" trong màn gọi);
   deep link: ?s=<id kho> vào thẳng một tình huống, ?pick=1 mở sẵn danh sách. Khi AI không dùng được: vẫn trong màn gọi, tự chạy một tình huống kịch bản của kho (chế độ cơ bản). */
import { loadScenes, freeSit, FREE } from "./rp/rp-scenes.js";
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
import { post, postStream } from "./rp/rp-api.js";
import { withFast, withStats } from "./rp/rp-fast.js";
import { prefetchReply, warmNow } from "./rp/rp-tts-play.js";
import { withIntents } from "./rp/rp-intents.js";
import { withKb } from "./rp/rp-kb.js";
import * as Lesson from "./rp/rp-lesson.js";
import { goalBar } from "./rp/rp-lesson-bar.js";
import { addResult, summarize } from "./rp/rp-lesson-end.js";
import { getAge } from "./rp/rp-age.js";
import * as Dict from "./vocab/dict.js";
import * as Speech from "./learn/speech.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi";
/* Cập nhật phiên bản (shared/offline.js): lúc đang hiện "Đang tải…" / màn chào thì ĐƯỢC tự tải lại bản mới; chỉ khi đã vào cuộc trò chuyện mới đặt cờ data-np-busy
   (không ngắt giữa chừng). Vì vậy vào khung chat luôn lên bản mới nhất trước khi bắt đầu. */
const busy = () => document.documentElement.setAttribute("data-np-busy", "");
/* kiểm tra bản mới NGAY (không đợi 4 giây như mặc định); có bản mới thì offline.js làm tươi cache rồi tự tải lại: ở đây chỉ chờ tối đa ~9 giây để không bắt đầu tải mô hình trước khi trang tải lại */
async function latestFirst() {
  try {
    const p = window.npCheckNow && window.npCheckNow();
    if (p && (await Promise.race([p, new Promise((r) => setTimeout(() => r(false), 3000))]))) await new Promise((r) => setTimeout(r, 9000));
  } catch (e) {}
}
(async () => {
  const root = document.getElementById("tryApp");
  if (!root) return;
  await latestFirst();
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
  /* ← về trang vừa xem nếu tab có lịch sử (không dùng referrer: máy chủ đặt no-referrer); mở thẳng thì về trang chủ Ngoại Ngữ */
  const goBack = () => (history.length > 1 ? history.back() : (location.href = landing));

  /* ngôn ngữ đang luyện (en | ja | ko): đổi được ngay trong cuộc gọi (menu ⋯ → Ngôn ngữ đang luyện), nhớ trên máy */
  let L = "en";
  try {
    const v = localStorage.getItem("ng-rp-lang");
    if (v === "ja" || v === "ko") L = v;
  } catch (e) {}
  const setL = (l) => {
    L = l;
    try {
      localStorage.setItem("ng-rp-lang", l);
    } catch (e) {}
  };
  let cur = null,
    ai = await aiStatus(); /* false = AI chưa bật: chạy chế độ cơ bản ngay, không hỏi gì */
  const stop = () => {
    cur && cur.stop && cur.stop();
    cur = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
  };
  const fresh = () => start({ lang: L, level: startLevel(), sit: applyPersona(freeSit(t, "buddy")) });
  const pick = () => openPick({ load: () => loadScenes(L), t, ui, onPick: (s) => start({ lang: L, level: startLevel(), sit: applyPersona(s) }) });
  const byId = async (id, l) => (await loadScenes(l || L)).list.find((s) => s.id === id);
  /* đổi ngôn ngữ luyện: chạy lại CÙNG tình huống bằng tiếng mới (trò chuyện tự do thì mở lại trò chuyện tự do) */
  const langTo = (c) => async (l) => {
    const s = c.sit.id === FREE ? freeSit(t, "buddy") : await byId(c.sit.id, l).catch(() => null);
    setL(l);
    start({ ...c, lang: l, sit: applyPersona(s || freeSit(t, "buddy")) }, true);
  };
  /* chế độ cơ bản (AI chưa bật / lỗi / hết lượt): vẫn ở trong màn gọi, tự chạy một tình huống kịch bản của kho (rp-local.js); đổi tình huống qua menu loa */
  /* lý do vào chế độ cơ bản → câu nói rõ cho người học (trước đây âm thầm chuyển, người dùng tưởng AI hỏng) */
  const WHY = { minutes: "rp.noAiMinutes", time_limit: "rp.noAiMinutes", busy: "rp.noAiBusy", blocked: "rp.noAiBlocked", fail: "rp.aiFail" };
  async function runLocal(c, why) {
    stop();
    const d = await loadScenes(c.lang),
      sit = c.sit.free ? pickScript(d.list) : c.sit,
      loc = createLocal(sit, t("rp.modelLine"), c.lang),
      LS = c.lesson ? c.ctl || lessonCtl(c) : null;   // bài học mà AI không dùng được: vẫn luyện mẫu câu, chấm theo cụm
    cur = chat(root, {
      ...c,
      sit,
      api: LS ? LS.track(loc.api) : loc.api,
      plan: Limit,   // chế độ cơ bản vẫn hiện chip gói + tờ gói (không đếm giờ)
      notice: WHY[why] ? t(WHY[why]) : undefined,
      t,
      ui,
      onBack: goBack,
      onPick: pick,
      onLang: langTo({ ...c, sit }),   // giữ đúng tình huống kịch bản đang chạy khi đổi ngôn ngữ
      onDone: LS ? () => LS.done(null) : (rep, st) => report(root, t, c.lang, { ai: null, avg: loc.avg(), lines: st.lines }, sit, ui, fresh),
    });
    LS && LS.mount(ui === "vi" ? "AI đang bận — bạn vẫn luyện được các mẫu câu" : "The AI is busy — you can still practise the phrases");
    if (why === "minutes" || why === "time_limit") setTimeout(() => openPlan({ t, ui, lim: Limit, auto: true }), 700);   // hết phút: mở tờ gói để mua thêm / nâng cấp
  }
  /* kho tri thức tại chỗ (rp-kb.js): dạy từ từ bộ từ vựng, từ theo chủ đề, chuyển tình huống từ Kho, và lưu/lấy câu hỏi hay gặp để bớt gọi AI */
  const topicsP = () => (topicsP.p = topicsP.p || fetch("/ngoaingu/data/vocab/topics.json").then((r) => r.json()).then((j) => j.topics));
  const kb = (c) =>
    withKb(
      { post, postStream },
      {
        storage: localStorage,
        topics: topicsP,
        grammar: () => (kb.g = kb.g || fetch("/ngoaingu/data/roleplay/grammar.json").then((r) => r.json()).then((j) => j.list)),
        scene: () => c.sit,
        scenes: async () => (await loadScenes(c.lang)).list,
        word: async (q) => {
          const r = await Dict.lookup(q, "en");
          return r && (r.kind === "exact" || r.kind === "reverse") ? r.list[0] : null;
        },
      },
    );
  /* điều khiển một lần học bài AI: api bọc (opener + {goal,mustUse}), thanh mục tiêu tích cụm, màn kết quả có rubric + nút quay lại (rp-lesson*.js) */
  const lessonCtl = (c) => {
    const { lesson, unitId } = c.lesson,
      trk = c.ctl ? c.ctl.trk : Lesson.track(lesson);   // c.ctl: chạy lại (AI mất) vẫn giữ cụm đã tích
    let bar = null;
    const onSay = (x) => {
      const got = trk.add(x);
      bar && bar.tick(got);
    };
    return {
      trk,
      api: Lesson.wrapApi({ post, postStream }, lesson, lesson.goal.en, onSay, c.lesson.lv),
      track: (base) => Lesson.tracked(base, onSay),   // chế độ cơ bản: giữ kịch bản của kho, chỉ so khớp chip
      mount: (note) => (bar = goalBar(root.querySelector(".rp-box"), root.querySelector(".rp-head"), lesson, ui, note)),
      done(rep) {
        const sum = summarize(trk, rep, lesson);   // vòng tổng + nhận xét theo điểm bài học khi không có báo cáo AI
        report(root, t, c.lang, { ai: rep, avg: sum, lines: trk.lines.length }, c.sit, ui, () => start({ ...c, ctl: undefined }));
        addResult(root, { lesson, unitId, trk, rep, turns: trk.lines.length, ui });
      },
    };
  };
  /* switched: AI/người học đổi tình huống ngay trong màn gọi; hạn mức tính theo phút trong cuộc gọi, không theo phiên */
  async function start(c, switched) {
    stop();
    if (ai !== false && Limit.canUse()) {
      const LS = c.lesson ? lessonCtl(c) : null;   // bài học AI (?lesson=): chỉ AI thật, không đường nhanh/kho tri thức, không đổi tình huống/ngôn ngữ giữa chừng
      cur = chat(root, {
        ...c,
        t,
        ui,
        switched: !!switched,
        api: LS ? LS.api : c.lang === "en" ? withStats(withFast(c.sit, ui, c.level, withIntents(kb(c)), (txt) => prefetchReply(txt, c.lang))) : kb(c),   // đường nhanh, KHÔNG gọi AI: (1) ý định quen thuộc (rp-intents.js), (2) đúng câu kịch bản (rp-fast.js); withStats đếm tỉ lệ trúng
        limit: Limit,   // đếm phút AI mỗi ngày (rp-limit.js)
        onBack: goBack,
        onPick: LS ? undefined : pick,
        onLang: LS ? undefined : langTo(c),
        onSwitch: LS ? undefined : async (id) => {
          const s = await byId(id);
          s && start({ ...c, sit: applyPersona(s) }, true);
        },
        onFail: (e) => ((ai = false), runLocal({ ...c, ctl: LS }, e && (e.code === "time_limit" || e.code === "blocked") ? e.code : e && /rate_limited|session|budget/.test(e.code || "") ? "busy" : "fail")),
        onDone: LS ? (rep) => LS.done(rep) : (rep, st) => (rep && setLevel(rep.level), report(root, t, c.lang, { ai: rep, lines: st.lines }, c.sit, ui, fresh)),
      });
      LS && LS.mount();
    } else await runLocal(c, ai === false ? undefined : "minutes");
  }
  /* bài học AI (?lesson=<id>): bỏ màn chào + chọn tình huống, vào thẳng cuộc gọi đúng ngôn ngữ/nhân vật/tình huống của bài. Chưa chọn tuổi thì vẫn hiện màn chào (cổng tuổi). */
  const q = new URLSearchParams(location.search),
    lessonId = /^[a-z0-9-]{1,32}$/.test(q.get("lesson") || "") ? q.get("lesson") : "",
    LD = lessonId ? await Lesson.load(lessonId) : null;
  const startLesson = async () => {
    const { lesson } = LD,
      base = (await loadScenes(LD.lang).then((d) => d.list.find((x) => x.id === lesson.sit)).catch(() => null)) || freeSit(t, "buddy");
    start({ lang: LD.lang, level: LD.level, sit: { ...base, sc: lesson.persona || base.sc }, lesson: LD });
  };
  if (LD && getAge()) {
    await ensureSession().catch(() => {});
    busy();
    return startLesson();
  }
  /* màn chào: tải dữ liệu/giọng (thanh tiến độ thật) trong lúc người học chọn tuổi + tính cách. Luôn hiện; khách cũ chỉ thấy thanh tải rồi tự vào chat. Thêm việc nặng (vd mô hình giọng) = thêm vào tasks. */
  {
    const voices = new Promise((ok) => {
      if (!window.speechSynthesis) return ok();
      const done = () => ok(speechSynthesis.getVoices());
      speechSynthesis.getVoices().length ? done() : (speechSynthesis.addEventListener("voiceschanged", done, { once: true }), setTimeout(done, 1500));
    });
    await welcome({ t, ui, tasks: [{ k: "rp.prepData", p: loadScenes(L) }, { k: "rp.prepAi", p: aiStatus() }, { k: "rp.prepVoice", p: voices }, { k: "rp.prepFiller", p: warmNow(6, 25000) }, { k: "rp.prepMemory", p: syncMemory() }, { k: "rp.prepSession", p: ensureSession() }] });
  }
  busy();   // đã qua màn chào: từ đây là cuộc trò chuyện, không tự tải lại giữa chừng
  if (LD) return startLesson();   // chưa chọn tuổi: đã qua cổng tuổi ở màn chào, vào bài học
  const want = /^[a-z0-9_-]{1,32}$/.test(q.get("s") || "") ? await byId(q.get("s")).catch(() => null) : null;
  if (want) start({ lang: L, level: startLevel(), sit: applyPersona(want) });
  else fresh();
  if (q.get("pick") === "1") pick();
})();
