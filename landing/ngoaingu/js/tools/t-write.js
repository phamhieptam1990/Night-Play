/* Màn viết + kiểm lỗi (+ chấm band): kind "check" (kiểm lỗi miễn phí en/ja) | "t1" | "t2" (IELTS). Bố cục: [đề] → ô viết cao → trạng thái → thanh đáy (Kiểm lỗi · Chấm band).
   Máy tính: 2 cột (bài viết | lỗi + cách chấm + kết quả). Kết quả: điện thoại mở toàn màn hình (mFs), máy tính hiện ở cột phải. */
import { el } from "./t-i18n.js";
import { editor } from "./t-editor.js";
import { check, kindOf } from "./t-lt.js";
import { promptBlock } from "./t-prompt.js";
import * as G from "./t-grade.js";
import { resultView } from "./t-result.js";
import { loginThen } from "../rp/rp-login.js";
import { openPop } from "../vocab/more-pop.js";
const DRAFT = { check: "ng-tools-draft-check", t1: "ng-tools-draft-t1", t2: "ng-tools-draft-t2" };
export function writeView(o) {
  const { kind, tt, T, ui } = o, task = kind === "t1" ? 1 : kind === "t2" ? 2 : 0;
  const v = el("div", "tw tw-" + kind), main = el("div", "tw-main"), side = el("aside", "tw-side"), bar = el("div", "tw-bar");
  const status = el("p", "tw-status"), issues = el("ul", "tw-issues"), res = el("div", "tw-resbox");
  let lang = "en", checked = false, busy = false, q = null;
  status.setAttribute("role", "status");
  const ed = editor({ tt, draftKey: DRAFT[kind], min: task ? G.MIN[task] : 0, onChange: (e) => { if (checked) say(e.quiet ? (e.matches.length ? tt("found",
    { n: e.matches.length }) : tt("clean")) : tt("stale")); renderIssues(); }, onIdle: () => checked && !busy && doCheck(true) });
  const pb = task ? promptBlock({ tt, task, ui }) : null;
  const say = (t, warn) => { status.textContent = t || ""; status.classList.toggle("warn", !!warn); };
  /* nút */
  const bCheck = el("button", "tw-b tw-b-check", tt("check")), bGrade = el("button", "tw-b tw-b-grade", tt("grade")), bCopy = el("button", "tw-b tw-b-copy", tt("copy"));
  [bCheck, bGrade, bCopy].forEach((b) => (b.type = "button"));
  bCheck.classList.add(task ? "sec" : "pri"); bGrade.classList.add("pri"); bCopy.classList.add("sec");
  bGrade.hidden = !task; bCopy.hidden = !!task;
  const gradeLabel = () => { bGrade.textContent = q ? (q.left > 0 ? tt("gradeLeft", { n: q.left }) : tt("gradeNone")) : tt("grade"); bGrade.disabled = !!q && q.left <= 0; };
  const refreshQuota = async () => { if (task && G.loggedIn()) { q = await G.quota(); gradeLabel(); } };
  /* kiểm lỗi */
  function renderIssues() {
    issues.replaceChildren();
    const txt = ed.text;
    ed.matches.forEach((m, i) => {
      const li = el("li", ""), b = el("button", "tw-is"), k = kindOf(m);
      b.type = "button";
      b.append(el("b", "tw-pk tw-pk-" + k, tt({ spell: "tSpell", grammar: "tGrammar", style: "tStyle", punct: "tPunct" }[k])), el("span", "tw-is-w", txt.slice(m.offset, m.offset + m.length) || "·"),
        el("span", "tw-is-f", m.repl && m.repl.length ? "→ " + (m.repl[0] || "⌫") : ""));
      b.onclick = () => ed.jump(i);
      li.append(b); issues.append(li);
    });
    side.classList.toggle("has-issues", ed.matches.length > 0);
  }
  async function doCheck(silent) {
    const text = ed.text;
    if (!text.trim()) return say(tt("empty"), true);
    busy = true; bCheck.disabled = true; if (!silent) { bCheck.textContent = tt("checking"); say(tt("checking")); }
    const r = await check(text, lang);
    busy = false; bCheck.disabled = false; bCheck.textContent = tt("check");
    if (text !== ed.text) return silent ? undefined : say(tt("stale"));
    if (r.err) return say(tt(r.err === "rate" ? "rate" : r.err === "long" ? "tooLong" : r.err === "empty" ? "empty" : "net"), true);
    if (r.pending) { checked = false; return say(task ? tt("offline") : tt("offlineOnly"), true); }
    checked = true; ed.setMatches(r.matches); renderIssues();
    say(r.matches.length ? tt("found", { n: r.matches.length }) : tt("clean"));
    if (r.matches.length) ed.jump(0);
    return r;
  }
  bCheck.onclick = () => doCheck(false);
  bCopy.onclick = () => { try { navigator.clipboard.writeText(ed.text); } catch (e) {} bCopy.textContent = "✓ " + tt("copied"); setTimeout(() => (bCopy.textContent = tt("copy")), 1600); };
  /* chấm band */
  async function doGrade() {
    if (busy) return;
    const text = ed.text, p = pb && pb.get();
    if (!G.loggedIn()) { say(tt("needLogin"), true); return loginThen({ t: (k, vv) => String((T && T[k]) != null ? T[k] : k).replace(/\{(\w+)\}/g, (m, n) => (vv && vv[n] != null ? vv[n] : "")),
      ui, run: () => { refreshQuota(); doGrade(); }, later: () => {} }); }
    if (!p || (p.text !== undefined && p.text.length < 15)) return say(tt("ownShort"), true);
    if (G.wordsOf(text) < 40) return say(tt("tooShort", { n: G.wordsOf(text) }), true);
    busy = true; bGrade.disabled = bCheck.disabled = true; bGrade.textContent = tt("grading"); say(tt("grading"));
    if (!checked) await doCheck(true);   // lỗi LanguageTool đi kèm bài để AI chấm chính xác hơn; máy kiểm lỗi nghỉ thì bỏ qua
    const r = await G.grade({ tt, ui, task, text, prompt: p, image: p.image, matches: ed.text === text ? ed.matches : [] });
    busy = false; bCheck.disabled = false;
    if (r.quota) q = r.quota; gradeLabel();
    if (r.login) { say(tt("needLogin"), true); return; }
    if (!r.ok) return say(r.msg, r.warn);
    say("");
    G.remember({ task, promptId: p.id || "custom", title: p.title, words: r.words, overall: r.d.overall, essay: text, result: { ...r.d, ok: undefined } });
    showResult(r.d, text);
  }
  function showResult(d, text) {
    const rv = resultView(d, { tt, T, task, essay: text }), again = el("button", "tw-b pri tr-again", tt("again"));
    again.type = "button";
    rv.append(again);
    if (window.mFs && window.mFs.isMobile()) { again.onclick = () => window.mFs.close(); window.mFs.open(rv, { title: tt("result") }); return; }
    again.onclick = () => { res.replaceChildren(); side.classList.remove("has-res"); };
    res.replaceChildren(rv); side.classList.add("has-res"); res.scrollIntoView({ block: "start" });
  }
  bGrade.onclick = doGrade;
  /* lắp */
  if (!task) {
    const seg = el("div", "tw-seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", tt("lang"));
    ["en", "ja"].forEach((l) => {
      const b = el("button", "tw-segb" + (l === lang ? " on" : ""), tt(l));
      b.type = "button"; b.setAttribute("aria-pressed", l === lang);
      b.onclick = () => { lang = l; checked = false; ed.clearMatches(); ed.setJp(l === "ja"); renderIssues(); say(""); [...seg.children].forEach((x, n) => { const on = ["en", "ja"][n] === l;
        x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); };
      seg.append(b);
    });
    main.append(seg);
  } else main.append(pb.root);
  const lt = el("p", "tw-lt"), a = el("a", "", "LanguageTool");
  a.href = "https://languagetool.org"; a.target = "_blank"; a.rel = "noopener";
  lt.append(tt("lt1") + " ", a, " " + tt("lt2") + " " + tt("ltNote"));
  const how = el("details", "tw-how"), sm = el("summary", "", "ⓘ " + tt("howT"));
  how.append(sm, el("p", "", tt("how")), el("p", "", tt("estimate")));
  how.open = !matchMedia("(max-width: 600px)").matches;
  if (task) {   // ⓘ Cách chấm: máy tính nằm ở cột phải; điện thoại gập vào nút ⓘ cạnh ô chọn đề (mở popup đáy)
    const info = el("button", "tw-info", "ⓘ");
    info.type = "button"; info.setAttribute("aria-label", tt("howT"));
    info.onclick = () => { const bx = el("div", "tw-howp"); bx.append(el("p", "", tt("how")), el("p", "", tt("estimate"))); openPop(tt("howT"), bx, info); };
    pb.root.firstChild.append(info);
  }
  main.append(ed.root, status, lt);
  bar.append(bCopy, bCheck, bGrade);
  const ih = el("h3", "tw-ih", tt("issues"));
  side.append(ih, issues, ...(task ? [how] : []), res);
  v.append(main, side, bar);
  gradeLabel(); refreshQuota(); renderIssues();
  if (pb) pb.done.then(() => renderIssues());
  return v;
}
