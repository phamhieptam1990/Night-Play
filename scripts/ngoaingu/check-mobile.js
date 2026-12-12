/* KIỂM LAYOUT MOBILE NGOẠI NGỮ — tự chạy trong scripts/cozygame/check.js (trước mỗi commit), quy tắc: docs/MOBILE-LAYOUT-RULES.md.
   Chạy riêng: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-mobile.js [--quick] [--all]
   - Mặc định chỉ chạy khi có tệp Ngoại Ngữ đổi (git status: landing/ngoaingu, landing/en/ngoaingu, scripts/ngoaingu); --all = luôn chạy.
   - Tự bật server dev (DEV_RELOAD=1) ở cổng riêng nếu chưa có, đo 11 trang × (cỡ DevTools + cỡ THẬT có thanh địa chỉ) × sáng/tối, rồi tắt.
   - --quick: chỉ cỡ thật (375×553, 390×664, 360×600). Thoát mã 1 nếu có lỗi. */
const { spawn, spawnSync, execSync } = require("child_process"), path = require("path"), http = require("http");
const root = path.join(__dirname, "..", ".."), args = process.argv.slice(2);
const PAGES = ["/ngoaingu/", "/ngoaingu/tu-vung/", "/ngoaingu/lo-trinh/", "/ngoaingu/tinh-huong/", "/ngoaingu/hoc/", "/ngoaingu/hoc-cung-ai/",
  "/ngoaingu/goi-ai/", "/ngoaingu/chung-chi/", "/ngoaingu/sap-ra-mat/", "/ngoaingu/nguon-du-lieu/", "/en/ngoaingu/"];
const PORT = +(process.env.NG_MOBILE_PORT || 3117), BASE = "http://localhost:" + PORT;

if (!args.includes("--all")) {
  const dirty = execSync("git status --porcelain -- landing/ngoaingu landing/en/ngoaingu scripts/ngoaingu", { cwd: root }).toString().trim();
  if (!dirty) { console.log("== layout mobile Ngoại Ngữ: không có tệp đổi, bỏ qua (thêm --all để chạy)"); process.exit(0); }
}
const up = () => new Promise((ok) => http.get(BASE + "/ngoaingu/", (r) => { r.resume(); ok(r.statusCode < 500); }).on("error", () => ok(false)));
(async () => {
  let srv = null;
  if (!(await up())) {
    srv = spawn(process.execPath, ["server/server.js"], { cwd: root, env: { ...process.env, DEV_RELOAD: "1", PORT: String(PORT) }, stdio: "ignore" });
    for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 250));
  }
  const tool = path.join(root, "scripts", "check-mobile-layout.js"), env = { ...process.env, BASE };
  const runs = [["--real"]].concat(args.includes("--quick") ? [] : [[]]);
  let bad = 0;
  for (const extra of runs) for (const p of PAGES) {   // từng trang một: tránh quá thời gian, lỗi trang này không che trang khác
    const r = spawnSync(process.execPath, [tool, p, "--theme=both"].concat(extra), { cwd: root, env, stdio: "inherit", timeout: 180000 });
    if (r.status !== 0) bad++;
  }
  if (srv) srv.kill();
  console.log(bad ? "✗ layout mobile Ngoại Ngữ: " + bad + " lượt lỗi — sửa theo docs/MOBILE-LAYOUT-RULES.md" : "✓ layout mobile Ngoại Ngữ đạt");
  process.exit(bad ? 1 : 0);
})();
