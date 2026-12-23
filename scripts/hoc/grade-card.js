/* Thẻ "Lớp N" dùng chung cho /hoc/ (kệ lớp) và trang môn: nền màu riêng mỗi lớp, số lớp lớn, 3 hình chủ đề của lớp đó. CSS: landing/hoc/hoc-grade.css.
   g = phần tử grades[] của scripts/hoc/subject-data/<môn>.js; n = số lớp (1-5); lang = vi|en. */
const icon = (n) => `/shared/art/learn/icons/${n}.svg`;
function gradeArt(g, n, lazy) {
  const im = (cls, x) => `<img class="${cls}" src="${icon(x)}" width="64" height="64" alt=""${lazy ? ' loading="lazy" decoding="async"' : ""}>`;
  return `<i class="gi"><em aria-hidden="true">${n}</em>${im("g1", g.ic[0])}${im("g2", g.ic[1])}${im("g3", g.ic[2])}</i>`;
}
const st = (g) => `style="--t1:${g.c[0]};--t2:${g.c[1]}"`;
/* dạng thẻ trong dải (.ui-card) */
const gradeCard = (g, n, lang, href, label, lazy) => `<a class="ui-card gcard" ${st(g)} href="${href}">${gradeArt(g, n, lazy)}<b>${label}</b><small>${g.s[lang]}</small></a>`;
/* dạng ô lưới (.ui-tile) */
const gradeTile = (g, n, href, label) => `<a class="ui-tile gtile" ${st(g)} href="${href}">${gradeArt(g, n, false)}<b>${label}</b></a>`;
module.exports = { gradeCard, gradeTile, gradeArt, icon };
