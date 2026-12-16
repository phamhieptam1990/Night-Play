/* Màn giới thiệu + màn câu hỏi của Kiểm tra trình độ. Mỗi màn trả { node, acts } (acts = nút ở thanh đáy, vùng ngón cái). Không báo đúng/sai: đây là kiểm tra, không phải luyện. */
import { el, btn, svg, bar, pickLoc } from "./p-ui.js";
import * as A from "../listen/l-audio.js";
const SK = { vocab: "skVocab", grammar: "skGrammar", read: "skRead", listen: "skListen" }, PR = { vocab: "prVocab", grammar: "prGrammar", read: "prRead", listen: "prListen" };
export const skName = (t, s) => t(SK[s] || s);
export function introView(c) {
  const { t } = c, root = el("div", "pc-view pc-intro"), card = el("section", "pc-card"), ul = el("ul", "pc-list");
  card.append(el("h2", "pc-h", t("introT")), el("p", "pc-lead", t("introLead")));
  ["i1", "i2", "i3", "i4"].forEach((k, i) => { const li = el("li"), n = el("span", "pc-n", String(i + 1)); n.setAttribute("aria-hidden", "true"); li.append(n, el("span", "", t(k))); ul.append(li); });
  card.append(ul);
  root.append(card);
  const acts = [], go = btn("pc-b pri", "next", t("start")), sk = el("a", "pc-b sec", t("skip"));
  go.onclick = c.onStart; sk.href = c.hubPath;
  if (c.last) {
    const lr = btn("pc-b sec", "check", t("seeLast"));
    lr.onclick = c.onLast;
    const p = el("p", "pc-last", t("last", { l: c.last.level }));
    card.append(p);
    acts.push(lr);
  }
  acts.push(sk, go);
  return { node: root, acts };
}
export function questionView(c) {
  const { t, ui, run } = c, it = run.items[run.ans.length], n = run.ans.length + 1, m = run.items.length, last = n === m;
  const root = el("div", "pc-view pc-q"), card = el("section", "pc-card pc-qcard"), h = el("div", "pc-qh"), quit = el("button", "pc-quit", t("quit"));
  quit.type = "button";
  quit.onclick = () => { if (window.confirm(t("quitAsk"))) { A.stop(); c.onQuit(); } };
  h.append(el("b", "pc-qn", t("q", { n, m })), el("span", "pc-chip", skName(t, it.skill)), quit);
  card.append(h, bar(n, m, t("q", { n, m })), el("p", "pc-pr", t(PR[it.skill] || "prVocab")));
  if (it.skill === "read" && it.passage) { const p = el("p", "pc-pass", it.passage); p.lang = "en"; card.append(p); }
  const note = el("p", "pc-note"); note.hidden = true; note.setAttribute("role", "status");
  if (it.skill === "listen") {
    const pl = btn("pc-play", "play", t("play")), st = el("span", "pc-pst"); let played = false;
    const lab = () => { pl.querySelector("span").textContent = t(played ? "replay" : "play"); };
    pl.onclick = () => {
      A.stop(); st.textContent = t("playing"); played = true; lab();
      A.say(it.t, { btn: pl, speed: 1, onNoVoice: () => { note.hidden = false; note.textContent = A.canSpeak() ? t("voiceFail") : t("noVoice"); }, onend: () => { st.textContent = ""; } });
    };
    const row = el("div", "pc-prow"); row.append(pl, st);
    st.setAttribute("aria-live", "polite");
    card.append(row, note);
    if (!A.canSpeak()) setTimeout(() => { note.hidden = false; note.textContent = t("noVoice"); }, 0);
  }
  const stem = el("p", "pc-qt", pickLoc(it.q, "en")); stem.lang = "en";
  if (it.skill !== "listen" || !/^(Nghe|Listen)/i.test(stem.textContent)) card.append(stem);
  const list = el("div", "pc-chs"), bs = []; let sel = -1;
  list.setAttribute("role", "group");
  (it.choices || []).forEach((ch, k) => {
    const b = el("button", "pc-ch"), tx = el("span", "pc-chtx", String(ch)), mk = el("span", "pc-mk", "○");
    b.type = "button"; tx.lang = "en"; b.append(mk, tx); b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      sel = k; next.disabled = false;
      bs.forEach((x, j) => { x.setAttribute("aria-pressed", String(j === k)); x.querySelector(".pc-mk").textContent = j === k ? "●" : "○"; x.classList.toggle("on", j === k); });
      b.setAttribute("aria-label", String(ch) + " (" + t("picked") + ")");
    };
    bs.push(b); list.append(b);
  });
  card.append(list);
  root.append(card);
  const dk = btn("pc-b sec", "", t("dontKnow")), next = btn("pc-b pri", "next", t(last ? "seeResult" : "next"));
  next.disabled = true;
  dk.onclick = () => { A.stop(); c.onAnswer(-1); };
  next.onclick = () => { if (sel >= 0) { A.stop(); c.onAnswer(sel); } };
  return { node: root, acts: [dk, next] };
}
