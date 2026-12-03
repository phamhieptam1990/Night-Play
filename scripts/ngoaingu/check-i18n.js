/* So khoá i18n en/vi (chữ tĩnh trang + chữ động khu học). Lỗi nếu lệch. */
const fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, "..", "..");
const pairs = [
  ["scripts/ngoaingu/i18n/vi.json", "scripts/ngoaingu/i18n/en.json"],
  ["landing/ngoaingu/js/i18n/vi.json", "landing/ngoaingu/js/i18n/en.json"],
];
let bad = 0;
for (const [a, b] of pairs) {
  const A = JSON.parse(fs.readFileSync(path.join(root, a), "utf8")),
    B = JSON.parse(fs.readFileSync(path.join(root, b), "utf8"));
  for (const k of Object.keys(A))
    if (!(k in B)) {
      console.log("thiếu ở", b, ":", k);
      bad++;
    }
  for (const k of Object.keys(B))
    if (!(k in A)) {
      console.log("thiếu ở", a, ":", k);
      bad++;
    }
}
console.log(bad ? "✗ " + bad + " khoá lệch" : "✓ i18n en/vi khớp");
process.exit(bad ? 1 : 0);
