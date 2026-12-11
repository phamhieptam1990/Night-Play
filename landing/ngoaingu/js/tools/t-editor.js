/* Ô viết có gạch chân lỗi: textarea trong suốt nằm TRÊN một lớp "gương" (cùng chữ, cùng cỡ) vẽ các <mark>. Bấm chữ gạch chân → thẻ gợi ý sửa một chạm.
   Khi gõ, vị trí các lỗi còn lại tự dịch theo (rebase) nên gạch chân không lệch; lỗi bị chạm vào thì bỏ. Bản nháp lưu localStorage (draftKey). */
import { el } from "./t-i18n.js";
import { paint, indexAt, applyFix, kindOf } from "./t-lt.js";
const ran = (a, b) => { let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++; let e = 0;
  while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++; return [s, a.length - e, b.length - e]; };
/* lỗi nằm hoàn toàn trước chỗ sửa: giữ; hoàn toàn sau: dịch; chạm vào: bỏ */
export function rebase(matches, a, b) {
  const [s, ea, eb] = ran(a, b), d = eb - ea;
  return matches.filter((m) => m.offset + m.length <= s || m.offset >= ea).map((m) => (m.offset >= ea ? { ...m, offset: m.offset + d } : m));
}
const load = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
const save = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
const KIND = { spell: "tSpell", grammar: "tGrammar", style: "tStyle", punct: "tPunct" };
export function editor(o) {
  const { tt } = o, root = el("div", "tw-ed"), wrap = el("div", "tw-edw"), mir = el("div", "tw-mir"), ta = el("textarea", "tw-ta");
  const pop = el("div", "tw-pop"), cnt = el("p", "tw-cnt");
  let matches = [], cur = -1, last = "", tmr = 0;
  ta.placeholder = o.placeholder || tt("ph"); ta.spellcheck = false; ta.maxLength = 20000;
  ta.setAttribute("aria-label", o.label || tt("ph")); ta.setAttribute("autocapitalize", "off"); ta.setAttribute("autocorrect", "off");
  mir.setAttribute("aria-hidden", "true"); pop.hidden = true; pop.setAttribute("role", "group");
  cnt.setAttribute("aria-live", "off");
  wrap.append(mir, ta, pop); root.append(wrap, cnt);
  const redraw = () => paint(mir, ta.value, matches);
  const counts = () => {
    const n = (ta.value.match(/[A-Za-z0-9À-ɏ]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
    cnt.textContent = o.jp ? tt("chars", { n: ta.value.length }) : o.min ? tt("wordsMin", { n, m: o.min }) : tt("words", { n });
    cnt.classList.toggle("ok", !!o.min && n >= o.min);
    return n;
  };
  const changed = (quiet) => { redraw(); counts(); save(o.draftKey, ta.value); o.onChange && o.onChange({ text: ta.value, matches, quiet: !!quiet }); };
  const close = () => { pop.hidden = true; cur = -1; mir.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel")); };
  function openAt(i, focus) {
    const m = matches[i];
    if (!m) return close();
    cur = i; pop.replaceChildren();
    mir.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel"));
    const mk = mir.querySelector('mark[data-i="' + i + '"]'); if (mk) mk.classList.add("sel");
    const k = kindOf(m), head = el("p", "tw-pop-h"), x = el("button", "tw-pop-x", "✕");
    head.append(el("b", "tw-pk tw-pk-" + k, tt(KIND[k] || "tOther")), " " + (m.msg || m.short));
    x.type = "button"; x.setAttribute("aria-label", tt("close")); x.onclick = () => { close(); ta.focus(); };
    const row = el("div", "tw-pop-r");
    (m.repl || []).slice(0, 3).forEach((r) => {
      const b = el("button", "tw-fix", r === "" ? "⌫" : r);
      b.type = "button"; b.setAttribute("aria-label", tt("fix") + ": " + (r || "⌫"));
      b.onclick = () => fix(i, r);
      row.append(b);
    });
    if (!row.children.length) row.append(el("span", "tw-nofix", tt("noRepl")));
    const act = el("div", "tw-pop-a"), ig = el("button", "tw-sm", tt("ignore")), nx = el("button", "tw-sm", tt("next") + " ›");
    ig.type = nx.type = "button";
    ig.onclick = () => { matches.splice(i, 1); changed(true); openAt(Math.min(i, matches.length - 1), false); };
    nx.onclick = () => { const j = (i + 1) % matches.length; jump(j); };
    if (matches.length < 2) nx.hidden = true;
    act.append(ig, nx);
    pop.append(x, head, row, act);
    pop.hidden = false;
    const wr = wrap.getBoundingClientRect(), mr = mk && mk.getBoundingClientRect();
    pop.classList.toggle("top", !!mr && mr.top - wr.top > wr.height / 2);   // chữ lỗi ở nửa dưới → thẻ gợi ý lên đỉnh để không che
    if (focus) { const f = pop.querySelector(".tw-fix") || ig; f.focus({ preventScroll: true }); }
  }
  function fix(i, r) {
    const m = matches[i], a = ta.value, res = applyFix(a, m, r);
    matches.splice(i, 1);
    matches = rebase(matches, a, res.text);
    ta.value = res.text; last = res.text;
    ta.setSelectionRange(res.caret, res.caret);
    changed(true);
    const nx = matches.findIndex((x) => x.offset >= res.caret - 1);
    nx >= 0 ? openAt(nx, false) : close();
    ta.focus({ preventScroll: true });
  }
  function jump(i) {
    const m = matches[i]; if (!m) return;
    ta.setSelectionRange(m.offset, m.offset + m.length);
    const mk = mir.querySelector('mark[data-i="' + i + '"]');
    if (mk) { const top = mk.offsetTop; if (top < ta.scrollTop || top > ta.scrollTop + ta.clientHeight - 90) ta.scrollTop = Math.max(0, top - 24); mir.scrollTop = ta.scrollTop; }
    openAt(i, false);
  }
  const atCaret = () => { if (ta.selectionStart !== ta.selectionEnd || !matches.length) return; const i = indexAt(matches, ta.selectionStart); i >= 0 ? openAt(i, false) : close(); };
  ta.addEventListener("input", () => { matches = rebase(matches, last, ta.value); last = ta.value; close(); changed(); clearTimeout(tmr); tmr = setTimeout(() => o.onIdle && o.onIdle(), 1400); });
  ta.addEventListener("scroll", () => { mir.scrollTop = ta.scrollTop; });
  ta.addEventListener("click", atCaret);
  ta.addEventListener("keyup", (e) => { if (e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End") atCaret(); if (e.key === "Escape") close(); });
  root.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pop.hidden) { e.stopPropagation(); close(); ta.focus(); } });
  ta.value = last = o.text != null ? o.text : load(o.draftKey);
  redraw(); counts();
  return {
    root, ta, get text() { return ta.value; }, get matches() { return matches; },
    words: counts, jump, close,
    setText(v) { ta.value = last = v; matches = []; close(); changed(); },
    setMatches(m) { matches = m; last = ta.value; close(); redraw(); },
    clearMatches() { matches = []; close(); redraw(); },
    setJp(v) { o.jp = v; ta.lang = v ? "ja" : "en"; counts(); },
    setMin(v) { o.min = v; counts(); },
  };
}
