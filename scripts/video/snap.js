/* Chụp vài khung xem nhanh: OUT=ảnh.png node snap.js <cảnh> <lang> t1 t2 … (ghép ngang, thu nhỏ 50%) */
const path = require("path"), fs = require("fs"), os = require("os"), puppeteer = require("puppeteer-core");
(async () => {
  const [id, l, ...ts] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--allow-file-access-from-files"] });
  const p = await b.newPage(); await p.setViewport({ width: 720 * ts.length, height: 1480, deviceScaleFactor: 0.5 });
  const h = ts.map((t) => `<iframe src="file://${path.join(__dirname, "stage.html")}?s=${id}&l=${l}&t=${t}" style="width:720px;height:1480px;border:0;float:left"></iframe>`).join("");
  const f = path.join(os.tmpdir(), "snap-" + process.pid + ".html"); fs.writeFileSync(f, `<body style="margin:0">${h}</body>`);
  await p.goto("file://" + f); await new Promise((r) => setTimeout(r, 2000));
  await p.screenshot({ path: process.env.OUT || "/tmp/snap.png" }); await b.close(); fs.unlinkSync(f);
})();
