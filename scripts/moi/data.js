/* Nguồn dữ liệu của /moi/: đọc + kiểm landing/moi/launches.json, các hàm ngày/đường dẫn/ảnh dùng chung. */
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./text.js");
const root = path.join(__dirname, "..", "..");
const ORIGIN = "https://nightplay.vn";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtDate = (d, l) => { const [y, m, dd] = d.split("-").map(Number); return l === "vi" ? String(dd).padStart(2, "0") + "/" + String(m).padStart(2, "0") + "/" + y : MONTHS[m - 1].slice(0, 3) + " "
  + dd + ", " + y; };
const fmtMonth = (ym, l) => { const [y, m] = ym.split("-").map(Number); return l === "vi" ? "Tháng " + m + ", " + y : MONTHS[m - 1] + " " + y; };
const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
const isFresh = (x, today) => { const n = daysBetween(x.date, today); return n >= 0 && n <= 14; };
const catOf = (x) => x.type === "app" ? x.cat || "explore" : x.type;   // explore | learn | game | skin
const exists = (f) => fs.existsSync(path.join(root, "landing", f.replace(/^\//, "")));

function load() {
  const L = JSON.parse(fs.readFileSync(path.join(root, "landing", "moi", "launches.json"), "utf8"));
  const ids = new Set(); try { for (const m of fs.readFileSync(path.join(root, "shared", "multi-games.js"),
    "utf8").matchAll(/^\s*"([a-z0-9-]+)":\s*\{\s*portal:\s*"(cozyplay|popplay)"/gm)) ids.add(m[1] + ":" + m[2]); } catch (e) {}
  if (!ids.size) throw new Error("moi: không đọc được shared/multi-games.js");
  const seen = new Set();
  for (const x of L) {
    const w = "moi: mục " + x.id + ": ";
    const app = x.type === "app";   // ra mắt không phải game (vd Ngoại Ngữ): group "app", không có gameId, cta.href là đường dẫn trong site
    for (const k of ["id", "date", "type", "group", "name", "tagline", "body", "image", "og", "cta", "nightPass"]) if (x[k] === undefined) throw new Error(w + "thiếu trường " + k);
    if (!/^[a-z0-9-]+$/.test(x.id) || seen.has(x.id)) throw new Error(w + "id sai/trùng"); seen.add(x.id);
    if (!/^\d{4}-\d\d-\d\d$/.test(x.date)) throw new Error(w + "date phải YYYY-MM-DD");
    if (!app && x.gameId === undefined) throw new Error(w + "thiếu trường gameId");
    if (!["game", "skin", "app"].includes(x.type) || !["cozy", "pop", "app"].includes(x.group) || app !== (x.group === "app")) throw new Error(w + "type/group sai");
    if (x.cat !== undefined && !(app && ["explore", "learn"].includes(x.cat))) throw new Error(w + "cat chỉ dùng cho app: explore | learn");
    for (const k of ["name", "tagline", "body"]) for (const l of ["vi", "en"]) if (!x[k][l]) throw new Error(w + k + "." + l + " rỗng");
    const portal = x.group === "pop" ? "popplay" : "cozyplay";
    if (app) { if (!/^\/[a-z0-9\/-]+\/$/.test(x.cta.href) || !exists(x.cta.href + "index.html")) throw new Error(w + "cta.href phải là đường dẫn trang có thật"); }
    else {
      if (!ids.has(x.gameId + ":" + portal)) throw new Error(w + "gameId " + x.gameId + " không có trong shared/multi-games.js (cổng " + portal + ")");
      if (x.cta.href !== "/" + portal + "/#" + x.gameId) throw new Error(w + "cta.href phải là /" + portal + "/#" + x.gameId);
    }
    for (const f of [x.image, x.og]) if (!exists(f)) throw new Error(w + "thiếu file " + f + " (chạy scripts/cozygame/shots-moi.js)");
    if (x.wide) for (const f of [x.wide, x.wide.replace(/\.webp$/, "-800.webp"), x.wide.replace(/\.webp$/,
      "-320.webp")]) if (!exists(f)) throw new Error(w + "thiếu file " + f + " (chạy shots-moi.js --wide)");
    if (x.clip && !exists(x.clip)) throw new Error(w + "thiếu file " + x.clip + " (chạy scripts/moi/clips.js)");
    x.page = x.type === "game" || x.type === "app" || x.page === true;
  }
  for (let i = 1; i < L.length; i++) if (L[i].date > L[i - 1].date) throw new Error("moi: launches.json phải sắp mới nhất trước (" + L[i].id + ")");
  return L;
}
const pageUrl = (x, l) => ORIGIN + T[l].base + x.id + "/";
const urlOf = (x, l) => x.page ? pageUrl(x, l) : ORIGIN + T[l].base + "#" + x.id;   // mục không có trang riêng thì dùng neo trong danh sách
const href = (x, l) => x.page ? T[l].base + x.id + "/" : x.cta.href;

/* ảnh ngang (hero, thẻ, hàng thời gian); chưa chụp được (không có "wide") thì lùi về ảnh dọc cũ */
function wideImg(x, l, o) {
  const alt = esc(T[l].alt(x.name[l])), load = o.eager ? ' fetchpriority="high"' : ' loading="lazy"';
  if (!x.wide) return `<img class="${o.cls || ""} old" src="${x.image}" width="480" height="624" alt="${alt}"${load} decoding="async">`;
  const sm = x.wide.replace(/\.webp$/, "-800.webp");
  /* hàng dòng thời gian trên điện thoại chỉ rộng 72px: có bản 320 để không tải ảnh 800 */
  const th = x.wide.replace(/\.webp$/, "-320.webp");
  const set = o.big ? ` srcset="${sm} 800w, ${x.wide} 1600w" sizes="${o.sizes}"` : o.thumb ? ` srcset="${th} 320w, ${sm} 800w" sizes="(max-width: 599px) 72px, 148px"` : "";
  return `<img${o.cls ? ` class="${o.cls}"` : ""} src="${sm}"${set} width="800" height="450" alt="${alt}"${load} decoding="async">`;
}
module.exports = { root, ORIGIN, T, esc, fmtDate, fmtMonth, daysBetween, isFresh, catOf, load, pageUrl, urlOf, href, wideImg };
