/* Sinh chỉ mục NGƯỢC nghĩa Việt -> từ (Anh/Nhật/Hàn) cho Từ điển (js/vocab/vi-rev.js), từ en-cefr + ja-jlpt + ko-topik.
   data/vocab/vi-rev/<a..z|_>.json = { "<nghĩa bỏ dấu>": ["e:school","j:学校","k:학교"] } (mảnh theo chữ đầu của nghĩa; cấp thấp trước; khớp nguyên nghĩa trước).
   Chạy: node scripts/ngoaingu/gen-vi-rev.js */
const fs = require("fs"), path = require("path");
const base = path.join(__dirname, "../../landing/ngoaingu/data/vocab"), out = path.join(base, "vi-rev");
const strip = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/\s+/g, " ").trim();
const SRC = [["e", "en-cefr"], ["j", "ja-jlpt"], ["k", "ko-topik"]];
const map = {}, CLS = /^(con|cai|chiec|qua|trai|cay|bong)\s+/;
/* khóa CÓ DẤU (giữ nguyên chữ, chỉ hạ chữ thường + NFC) để tra ngược khớp nguyên văn trước khi rơi về khóa bỏ dấu */
const raw = (s) => String(s || "").toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();
const CLSR = /^(con|cái|chiếc|quả|trái|cây|bông)\s+/;
/* pri=true (bộ tay soạn everyday, khớp nguyên nghĩa): đứng ĐẦU danh sách khớp nguyên nghĩa, trước nguồn CEFR ("kéo" -> scissors trước pull, "lò vi sóng" -> microwave trước micro) */
const put = (k, v, full, pri) => {
  const o = (map[k] = map[k] || { m: [], f: [], p: [] }), a = pri && full ? o.m : o[full ? "f" : "p"];
  if (a.indexOf(v) < 0) a.push(v);
};
const addx = (k, v, full, pri) => {
  if (!k || k === strip(k)) return;
  put(k, v, full, pri);
  const m = CLSR.exec(k);
  if (m && k.length > m[0].length + 1) addx(k.slice(m[0].length), v, false, pri);
};
const add = (k, v, full, pri) => {
  put(k, v, full, pri);
  const m = CLS.exec(k);   /* "con hải ly" -> thêm khóa trần "hai ly" để "hải ly" cũng ra */
  if (m && k.length > m[0].length + 1) add(k.slice(m[0].length), v, false, pri);
};
SRC.forEach(([t, dir]) => {
  const idx = JSON.parse(fs.readFileSync(path.join(base, dir, "index.json"), "utf8"));
  Object.values(idx.levels).forEach((lv) => lv.shards.forEach((s) => {
    const j = JSON.parse(fs.readFileSync(path.join(base, dir, s.file), "utf8")), rows = Array.isArray(j) ? j : j.words || j.items || [];
    rows.forEach((w) => {
      if (!w.w || !w.vi) return;
      const wd = String(w.w).trim(), v = t + ":" + (t === "e" ? wd.toLowerCase() : wd);
      const rp = String(w.vi).replace(/\([^)]*\)/g, " ").split(/\s*[,;.\/]\s*/).map(raw).filter((p) => p && p.length <= 40 && p.split(" ").length <= 5);
      rp.forEach((p) => { add(strip(p), v, rp.length === 1); addx(p, v, rp.length === 1); });
    });
  }));
});
/* bộ tay soạn thêm (data/vocab/vi-extra/*.json): xếp SAU các nguồn trên; mỗi cách gọi là một khóa "đủ nghĩa"; cũng sinh bảng tra xuôi vi-extra/lk/<chữ đầu>.json = { từ: [nghĩa, ví dụ, dịch] } */
const xdir = path.join(base, "vi-extra"), lk = {};
fs.readdirSync(xdir).filter((f) => /\.json$/.test(f)).forEach((f) => JSON.parse(fs.readFileSync(path.join(xdir, f), "utf8")).items.forEach((it) => {
  it.vi.forEach((v) => { const r = raw(String(v).replace(/\([^)]*\)/g, " ")), p = strip(r); if (p) { add(p, "e:" + it.w, true, true); addx(r, "e:" + it.w, true, true); } });
  const c = /^[a-z]/.test(it.w) ? it.w[0] : "_";
  if (!it.dup) (lk[c] = lk[c] || {})[it.w] = [it.vi.slice(0, 3).join(", "), it.ex, it.exvi];
}));
fs.rmSync(path.join(xdir, "lk"), { recursive: true, force: true });
fs.mkdirSync(path.join(xdir, "lk"));
Object.entries(lk).forEach(([c, m]) => fs.writeFileSync(path.join(xdir, "lk", c + ".json"), JSON.stringify(m)));
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
const parts = {};
let n = 0, tot = 0;
Object.keys(map).sort().forEach((k) => {
  const c = /^[a-z]/.test(k) ? k[0] : "_";
  (parts[c] = parts[c] || {})[k] = map[k].m.concat(map[k].f, map[k].p).filter((x, i, l) => l.indexOf(x) === i).slice(0, 8);
  n++;
});
Object.entries(parts).forEach(([c, m]) => { const s = JSON.stringify(m); tot += s.length; fs.writeFileSync(path.join(out, c + ".json"), s); });
console.log("vi-rev:", n, "khóa,", Object.keys(parts).length, "mảnh,", (tot / 1024).toFixed(0), "KB");
