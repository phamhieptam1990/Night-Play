// Dáng tĩnh (idle/happy/think/talk) + đầu cho Bit (cyber-fox), suy từ cyber-fox.svg đã sinh. Nhúng <style> để dùng làm <img>.
const fs = require("fs");
const path = require("path");
const BASE = ".rpm-waves,.rpm-bubble,.rpm-open,.rpm-hmm,.rpm-mx>*{opacity:0}.rpm-fbrow{opacity:1}";
const POSE = {
  idle: "",
  happy: ".rpm-smile,.rpm-fbrow{opacity:0}.m-big,.m-spark,.m-bul,.m-bur{opacity:1}",
  think: ".rpm-smile{opacity:0}.rpm-hmm,.rpm-bubble{opacity:1}.rpm-look{transform:translate(4px,-3px)}",
  talk: ".rpm-smile{opacity:0}.rpm-open,.rpm-bubble{opacity:1}",
  head: ".rpm-shadow{display:none}",
};
const CODE = (col) => `<path d="M196 20l-8 8 8 8M222 20l8 8-8 8M212 17l-6 22" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
module.exports = function (live, out, id, col) {
  const mk = (name, vb) => {
    let s = live.replace('class="rpm"', 'class="rpm rpm-static"').replace("</title>", `</title>\n<style>${BASE}${POSE[name]}</style>`);
    if (vb) s = s.replace('viewBox="0 0 256 256"', `viewBox="${vb}"`);
    if (name === "talk") s = s.replace(/<circle class="d1"[^>]*>\s*<circle class="d2"[^>]*>\s*<circle class="d3"[^>]*>/, CODE(col));
    return s;
  };
  const w = (n, s) => fs.writeFileSync(path.join(out, id + "-" + n + ".svg"), s);
  ["idle", "happy", "think", "talk"].forEach((n) => w(n, mk(n)));
  w("head", mk("head", "30 14 196 196").replace(".rpm-shadow{display:none}", ".rpm-shadow,.rpm-bubble{display:none}"));
};
