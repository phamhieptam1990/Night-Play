/* SINH landing/ngoaingu/shell.json: danh sách tệp Ngoại Ngữ mà service worker (sw.js) tải sẵn NỀN để dùng được khi mất mạng.
   Gồm: trang html (vi + en), mọi js/css, assets (trừ og/), dữ liệu nhỏ (data/*, trừ dict/ và strokes/ quá nặng — hai thư mục này chỉ lưu khi người dùng mở tới),
   và các tệp /shared/ mà trang Ngoại Ngữ nạp. Chạy: node scripts/ngoaingu/gen-shell.js  (nhớ chạy lại khi thêm/bớt tệp)
   Chỉ nhận tệp git thấy (đã theo dõi hoặc mới, KHÔNG bị .gitignore) và được scripts/build.js đóng vào dist/ → máy có hay không có audio đều ra cùng kết quả.
   Mp3 giọng nằm ở R2 và chỉ lưu khi đã phát (sw.js), tuyệt đối không tải sẵn. */
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const REPO = path.join(__dirname, "..", ".."), ROOT = path.join(REPO, "landing"), SHARED_DIR = path.join(REPO, "shared");
const MAX = 3000;   // quá ngưỡng này là chắc chắn lọt tệp lạ: mỗi mục là một request khi cài service worker
const SKIP_DIR = /\/(og|dict|strokes)\//, SKIP_FILE = /(\/\.|LICENSES\.txt$|\.md$|\.map$)/;
const VOICE = /\/audio\/voice\/(en|vi|ja|ko)\//;   // khớp bộ lọc dist trong scripts/build.js
const fail = (msg) => { console.error("✗ gen-shell: " + msg); process.exit(1); };
const source = (u) => (u.startsWith("/shared/") ? path.join(SHARED_DIR, u.slice(8)) : path.join(ROOT, u.slice(1)));
/* đường dẫn (tính từ gốc repo) git thấy trong các thư mục cho trước */
const seen = new Set(execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "landing/ngoaingu", "landing/en/ngoaingu", "shared"],
  { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 }).split("\0"));
const inDist = (u) => seen.has(path.relative(REPO, source(u)).split(path.sep).join("/")) && !VOICE.test(u) && !/\/\./.test(u) && fs.existsSync(source(u));
const out = new Set();
for (const p of seen) {
  const m = /^landing(\/(?:en\/)?ngoaingu\/.*)$/.exec(p); if (!m) continue;
  const u = m[1];
  if (SKIP_DIR.test(u) || SKIP_FILE.test(u) || /^\/(en\/)?ngoaingu\/review\//.test(u)) continue;   // review: trang nội bộ, không cần offline
  if (u !== "/ngoaingu/shell.json" && inDist(u)) out.add(u);
}
out.add("/ngoaingu/shell.json");
/* tệp /shared/ mà các trang Ngoại Ngữ nhắc tới (src/href) — bỏ qua tệp không có thật */
for (const u of [...out].filter((x) => /\.html$/.test(x))) {
  for (const m of fs.readFileSync(source(u), "utf8").matchAll(/(?:src|href)="(\/shared\/[^"?#]+)/g)) if (inDist(m[1])) out.add(m[1]);
}
for (const s of ["/shared/offline.js", "/shared/inapp-open.js", "/shared/noframe.js", "/shared/guard.js"]) out.add(s);
const list = [...out].sort();
const bad = list.filter((u) => !inDist(u));
if (bad.length) fail(bad.length + " mục không có trong dist: " + bad.slice(0, 10).join(", "));
if (list.length > MAX) fail("danh sách " + list.length + " mục, quá " + MAX + " — kiểm lại tệp lọt vào");
fs.writeFileSync(path.join(ROOT, "ngoaingu", "shell.json"), JSON.stringify(list));
const bytes = list.reduce((a, u) => a + fs.statSync(source(u)).size, 0);
console.log("shell.json:", list.length, "tệp, ~" + (bytes / 1048576).toFixed(1) + " MB (chưa nén)");
