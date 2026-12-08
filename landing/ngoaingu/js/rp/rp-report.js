/* Màn kết quả phiên: báo cáo AI (scores/mistakes/newWords/better/summary) hoặc điểm trung bình của chế độ kịch bản. */
import { el, ring, confetti } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { row as fontRow } from "./rp-fontsize.js";
const bar = (label, v) => {
  const d = el("div", "ng-bar");
  d.append(el("span", "", label));
  const i = el("i");
  i.style.setProperty("--v", v + "%");
  d.append(i, el("b", "", String(v)));
  return d;
};
/* d: { ai: report|null, avg?: number, lines: number } */
export function report(root, t, lang, d, sit, ui, on) {
  const w = el("div", "rp-report rp-end");   // rp-end: cùng tông màn gọi (rp-end.css); data-sc chọn bảng màu theo bối cảnh
  w.dataset.sc = /^[a-z0-9-]{1,32}$/.test(sit.sc || sit.id) ? sit.sc || sit.id : "buddy";
  const r = d.ai,
    overall = r ? Math.round((r.scores.vocab + r.scores.grammar + r.scores.fluency) / 3) : d.avg || 0;
  w.append(el("h3", "", t("rp.tryDone")), fontRow(t, "end"));
  const top = el("div", "ng-score"),
    side = el("div", "ng-side");
  top.appendChild(ring(overall, t("rp.overall")));
  side.appendChild(el("span", "ng-verdict", t("verdict." + (overall >= 90 ? "a" : overall >= 75 ? "b" : overall >= 60 ? "c" : "d"))));
  side.appendChild(el("small", "", ui === "vi" ? sit.t : sit.te));
  top.appendChild(side);
  w.appendChild(top);
  if (r) {
    const bars = el("div", "ng-bars2");
    bars.append(bar(t("rp.vocab"), r.scores.vocab), bar(t("gra"), r.scores.grammar), bar(t("flu"), r.scores.fluency));
    w.appendChild(bars);
    if (r.summary) w.appendChild(el("p", "rp-sum", r.summary));
    if (r.level) w.appendChild(el("p", "ng-hint rp-est", t("rp.estLevel", { l: r.level })));
    if (r.mistakes.length) {
      const s = el("section", "rp-blk");
      s.appendChild(el("h4", "", t("rp.mist")));
      r.mistakes.forEach((m) => {
        const c = el("div", "rp-mis"),
          a = el("s", "", m.said),
          b = el("b", "", m.better);
        a.lang = b.lang = lang;
        c.append(el("small", "", t("rp.said")), a, b);
        if (m.why) c.appendChild(el("span", "", m.why));
        s.appendChild(c);
      });
      w.appendChild(s);
    }
    if (r.newWords.length) {
      const s = el("section", "rp-blk");
      s.appendChild(el("h4", "", t("rp.newWords")));
      const l = el("div", "rp-words");
      r.newWords.forEach((x) => {
        const c = el("span", "rp-word");
        c.append(el("b", "", x.word), el("small", "", x.vi));
        c.firstChild.lang = lang;
        l.appendChild(c);
      });
      s.appendChild(l);
      w.appendChild(s);
    }
    if (r.better) {
      const s = el("section", "rp-blk rp-best"),
        b = el("b", "", r.better);
      b.lang = lang;
      s.append(el("h4", "", t("rp.better")), b);
      w.appendChild(s);
    }
  } else if (d.avg != null) w.appendChild(el("p", "ng-hint", t("rp.avg") + ": " + overall));
  else w.appendChild(el("p", "ng-hint", t("rp.noReport", { n: d.lines || 0 })));
  w.appendChild(el("p", "ng-est", t("rp.ai")));
  const row = el("div", "ng-actions"),
    again = el("button", "ng-btn", t("rp.playOn")),
    go = el("a", "ng-btn go", t("rp.cta"));
  again.type = "button";
  again.onclick = on;
  go.href = ui === "vi" ? "/ngoaingu/tinh-huong/" : "/en/ngoaingu/situations/";
  row.append(again, go);
  w.appendChild(row);
  document.documentElement.classList.remove("rp-locked");   // chắc chắn mở khoá cuộn cho màn kết quả (đường kết thúc nào cũng vậy)
  root.replaceChildren(w);
  if (overall >= 90) confetti(w);
}
