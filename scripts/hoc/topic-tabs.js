/* "Chủ đề theo lớp" trên trang môn (web >=1200px): thanh chọn lớp (tablist, icon lớp thật) + lưới thẻ chủ đề của lớp đang chọn. Mọi lớp đều có trong HTML (lớp không chọn dùng hidden). JS: landing/hoc/hoc-topic-tabs.js, CSS: landing/hoc/hoc-topic-tabs.css */
const fs = require("fs"), path = require("path"), { sec, head, TX } = require("./web-blocks.js"), { icon } = require("./grade-card.js");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const LES = (() => { const o = {}, w = { LearnPath: { lessons: o } }; new Function("window", fs.readFileSync(path.join(__dirname, "../../learn/content/lessons/index.js"), "utf8"))(w); return o; })();
const nb = (s) => s.replace(/(\d)([–-])(\d)/g, "$1⁠$2⁠$3"); /* không ngắt giữa "0–5" */
function topicTabs(gr, D, l, label, link) {
  const x = TX[l], lb = l === "en" ? (n) => `${n} lessons` : (n) => `${n} bài`;
  const tabs = gr.map((g, i) => `<button type="button" role="tab" class="tt-tab" id="tt-t${g.grade}" aria-controls="tt-p${g.grade}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-g="${g.grade}" style="--t1:${D.grades[g.grade - 1].c[0]};--t2:${D.grades[g.grade - 1].c[1]}"><i aria-hidden="true"><img src="${icon(D.grades[g.grade - 1].ic[0])}" width="32" height="32" alt="" loading="lazy" decoding="async"></i><span>${label} ${g.grade}</span></button>`).join("");
  const panels = gr.map((g, i) => `<div role="tabpanel" class="tt-panel" id="tt-p${g.grade}" aria-labelledby="tt-t${g.grade}"${i ? " hidden" : ""} style="--t1:${D.grades[g.grade - 1].c[0]};--t2:${D.grades[g.grade - 1].c[1]}"><ul class="tt-grid">${g.topics.map((tp, ti) => {
    const n = (LES[tp.id] || {}).n;
    return `<li><a class="tt-card" href="${link(g.grade, tp)}"><i aria-hidden="true">${tp.icon}</i><span class="tt-no">${ti + 1}</span><b>${esc(nb(tp.name))}</b><small>${n ? esc(lb(n)) : ""}</small><span class="tt-go" aria-hidden="true">›</span></a></li>`; }).join("")}</ul></div>`).join("");
  return sec("chu-de", "", head("cd", x.topK, x.topT, x.topS) + `<div class="tt-bar" role="tablist" aria-label="${esc(x.gradeT)}">${tabs}</div>${panels}`);
}
module.exports = { topicTabs };
