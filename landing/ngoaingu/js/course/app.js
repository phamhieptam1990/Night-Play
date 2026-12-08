/* Điều phối Trung tâm: chọn tuổi lần đầu -> nạp danh mục -> định tuyến theo hash (#<unitId>, #<unitId>/<lessonId|test>) -> hub / chương / trình phát. */
import { loadIndex, loadLevel, LANGS, LEVELS } from "./data.js";
import { hasAge, isKid, chooseAge, setKid } from "./age.js";
import { renderHub } from "./hub.js";
import { renderUnit } from "./unit.js";
import { play } from "./player.js";
import { TRY } from "./lesson-ai.js";
import * as Store from "./store.js";
import { settle } from "./ai-return.js";
import { runExam } from "./exam-run.js";
import { loadError } from "../loader.js";
import { pull } from "./sync.js";
const POS = "ng-course-pos";
const readPos = () => {
  try {
    return JSON.parse(localStorage.getItem(POS) || "null") || {};
  } catch (e) {
    return {};
  }
};
const route = () => {
  const m = decodeURIComponent(location.hash.slice(1)).split("/");
  const ex = m[0] === "exam" && /^([a-z]{2})-([a-z]\d)$/.exec(m[1] || "");
  if (ex) return { exam: true, lang: ex[1], level: ex[2].toUpperCase() };
  const u = /^([a-z]{2})-([a-z]\d)-u\d+$/.exec(m[0] || "");
  return u ? { unit: m[0], what: m[1] || null, lang: u[1], level: u[2].toUpperCase() } : {};
};
export function mount(root, T, ui) {
  const t = (k, v) => String(T[k] != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
  const S = { t, ui, tryPath: TRY[ui], index: null, lang: readPos().lang || "en", level: readPos().level || "A1", course: null, kid: false };
  let tok = 0;
  /* quay về từ hoc-thu: ?u=<unitId> -> mở thẳng chương (hash), bỏ query; cộng XP bài AI vừa học xong */
  try {
    const q = new URLSearchParams(location.search).get("u");
    if (q && /^[a-z]{2}-[a-z]\d-u\d+$/.test(q)) {
      settle();
      history.replaceState(null, "", location.pathname + "#" + q);
    }
  } catch (e) {}
  const go = (h) => {
    if (location.hash === h || (!h && !location.hash)) return render();
    location.hash = h;
    if (!h) history.replaceState(null, "", location.pathname + location.search);
  };
  S.open = (unitId, what) => go("#" + unitId + (what ? "/" + what : ""));
  S.home = () => go("");
  S.pick = (lang, level) => {
    try {
      localStorage.setItem(POS, JSON.stringify({ lang, level }));
    } catch (e) {}
    S.lang = lang;
    S.level = level;
    go("");
  };
  S.toggleMode = () => (setKid(!isKid()), render());
  S.failed = () => root.replaceChildren(loadError(t("loadFail"), t("retry"), () => location.reload()));
  async function render() {
    const my = ++tok;
    if (!hasAge()) return chooseAge(root, t, render);
    S.kid = isKid();
    S.index = S.index || (await loadIndex());
    const r = route(),
      saved = readPos(),
      langs = (S.index && S.index.langs) || {},
      lvOf = (l) => (langs[l] && langs[l].levels) || {},
      ready = (l, v) => !!(lvOf(l)[v] && !lvOf(l)[v].soon && lvOf(l)[v].file);
    let lang = r.lang || S.lang || saved.lang,
      level = r.level || S.level || saved.level || null;
    if (LANGS.indexOf(lang) < 0) lang = "en";
    if (!level || (!ready(lang, level) && !(S.index && lvOf(lang)[level]))) level = LEVELS.find((v) => ready(lang, v)) || "A1";
    S.lang = lang;
    S.level = level;
    root.dataset.courseLang = lang; /* tiếng Hàn: không ngắt giữa một từ (css course.css) */
    const file = ready(lang, level) ? lvOf(lang)[level].file : null;
    S.course = file ? await loadLevel(file) : null;
    if (my !== tok) return;
    document.body.classList.toggle("cs-playing", !!((r.what || r.exam) && S.course));
    document.body.classList.toggle("cs-inner", !!((r.unit || r.exam) && S.course)); /* trong chương/bài: điện thoại ẩn khối tiêu đề lớn */
    window.scrollTo(0, 0);
    if (r.exam && S.course) return runExam(root, { t, ui, lang, level, kid: S.kid, exit: S.home });
    const unit = S.course && r.unit && S.course.units.find((u) => u.id === r.unit),
      idx = unit ? S.course.units.indexOf(unit) : -1;
    if (unit && Store.unlocked(S.course, idx, S.kid)) {
      const lesson = r.what && r.what !== "test" ? unit.lessons.find((l) => l.id === r.what) : null;
      if (r.what === "test" || lesson) {
        return play({
          host: root, unit, lesson, lang, t, ui, kid: S.kid,
          onExit: () => S.open(unit.id),
          onRetry: () => render(),
          next: () => {
            const n = Store.next(S.course, S.kid);
            return n ? () => S.open(n.unit.id, n.test ? "test" : n.lesson.id) : null;
          },
        });
      }
      return renderUnit(root, S, unit);
    }
    renderHub(root, S);
  }
  addEventListener("hashchange", () => render().catch(S.failed));
  /* đã đăng nhập: gộp tiến độ máy chủ rồi vẽ lại nếu máy đổi (không chặn lần vẽ đầu; không vẽ lại giữa bài) */
  const first = render().catch(S.failed);
  pull().then((ch) => ch && !document.body.classList.contains("cs-playing") && render().catch(S.failed)).catch(() => {});
  return first;
}
