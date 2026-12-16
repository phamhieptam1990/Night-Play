/* Chế độ Chép chính tả: nghe từng câu (tốc độ chọn được, nghe lại), gõ lại, so từng từ (✓ đúng / ✗ thiếu hoặc sai + từ thừa), gợi ý (chữ cái đầu → đáp án). */
import { el, btn, svg, bar, speedSeg, compare } from "./l-ui.js";
import * as A from "./l-audio.js";
const pattern = (s) => s.split(/\s+/).map((w) => w.charAt(0) + w.slice(1).replace(/[A-Za-z0-9]/g, "_")).join(" ");
export function dictView(c) {
  const { L, t } = c, N = L.text.length, root = el("div", "lp-view lp-dict"), accs = [];
  let i = 0;
  const row = el("div", "lp-actrow"), hintB = btn("lp-b sec", "bulb", t("hint")), chk = btn("lp-b pri", "check", t("check")), nxt = btn("lp-b pri", "next", t("dictNext"));
  function line() {
    const ln = L.text[i], card = el("section", "lp-card lp-dcard"), h = el("div", "lp-qh"), listen = btn("lp-play sm", "play", "", t("play"));
    h.append(el("b", "", t("dictLine", { n: i + 1, m: N })));
    const say = () => A.say(ln.t, { btn: listen, speed: c.speed, who: ln.who, onNoVoice: () => { out.textContent = A.canSpeak() ? t("voiceFail") : t("noVoice"); } });
    listen.setAttribute("aria-label", t("replayLine"));
    listen.innerHTML = svg("play", 30);
    listen.onclick = say;
    const top = el("div", "lp-dtop"), ta = el("textarea", "lp-ta"), hint = el("p", "lp-hintx"), out = el("div", "lp-dout");
    top.append(listen, speedSeg(t, c.speed, (v) => { c.speed = v; }));
    ta.rows = 3; ta.placeholder = t("dictPh"); ta.setAttribute("aria-label", t("dictT")); ta.lang = "en";
    ta.setAttribute("autocapitalize", "off"); ta.setAttribute("autocorrect", "off"); ta.spellcheck = false;
    hint.setAttribute("aria-live", "polite"); out.setAttribute("role", "status");
    card.append(h, bar(i + 1, N), top, ta, hint, out);
    root.replaceChildren(card);
    let lvl = 0, done = false;
    const show = (r, given) => {
      done = true; ta.readOnly = true; hint.textContent = "";
      const a = Math.round(100 * r.acc), box = el("div", "lp-diff " + (r.acc === 1 ? "ok" : r.acc >= 0.7 ? "mid" : "bad")), ws = el("p", "lp-dw");
      ws.lang = "en";
      r.words.forEach((x) => ws.append(el("span", "lp-w " + (x.ok ? "ok" : "miss"), (x.ok ? "✓ " : "✗ ") + x.w), document.createTextNode(" ")));
      box.append(el("b", "", given ? t("model") : r.acc === 1 ? "✓ " + t("dictOk") : (r.acc >= 0.7 ? "" : "✗ ") + t(r.acc >= 0.7 ? "dictPart" : "dictBad", { n: a })), ws);
      if (r.extra.length) box.append(el("p", "lp-ex", t("extra") + ": " + r.extra.join(" ")));
      box.append(el("p", "lp-lg", t("legend")));
      out.replaceChildren(box);
      accs[i] = given ? 0 : r.acc;
      row.replaceChildren(nxt); nxt.querySelector("span").textContent = i === N - 1 ? t("dictFinish") : t("dictNext"); nxt.focus({ preventScroll: true });
    };
    hintB.onclick = () => {
      if (done) return;
      if (lvl === 0) { lvl = 1; hint.textContent = t("hint1", { h: pattern(ln.t) }); hintB.querySelector("span").textContent = t("hintAns"); }
      else show(compare(ln.t, ""), true);
    };
    hintB.querySelector("span").textContent = t("hint");
    chk.onclick = () => { if (!done && ta.value.trim()) show(compare(ln.t, ta.value)); else ta.focus(); };
    nxt.onclick = () => (i === N - 1 ? finish() : (i++, line()));
    row.replaceChildren(hintB, chk);
    c.setActs([row]);
  }
  function finish() {
    A.stop();
    const avg = Math.round((100 * accs.reduce((a, b) => a + b, 0)) / N);
    c.save({ dict: avg });
    const card = el("section", "lp-card lp-score"), big = el("p", "lp-big");
    big.append(el("b", "", avg + "%"), el("span", "", t("dictAcc", { n: avg }).replace(/^\d+%\s*/, "")));
    big.setAttribute("aria-label", t("dictAcc", { n: avg }));
    card.append(el("h3", "lp-h", t("dictDone")), big, el("p", "lp-sub", t(avg >= 90 ? "great" : avg >= 60 ? "good" : "tryMore")));
    root.replaceChildren(card);
    const r2 = el("div", "lp-actrow"), q = btn("lp-b sec", "check", t("startQuiz")), l = btn("lp-b sec", "list", t("toList")), ag = btn("lp-b pri", "replay", t("again"));
    q.onclick = () => c.go("quiz"); l.onclick = () => c.toList(); ag.onclick = () => c.go("dict");
    r2.append(ag, q, l);
    c.setActs([r2]);
  }
  line();
  return { node: root, acts: [row] };
}
