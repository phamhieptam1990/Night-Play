/* Sinh ô thế giới (hình vuông sạch, không chữ) cho lưới "Chọn thế giới" trên mobile: landing/lp/img/tiles/<nhóm>.webp 256x256.
   Vũ Trụ / Titanic / Rubik: cắt cận chủ thể từ ảnh thật (lp/img/worlds, lp/img/titanic). Học Vui / Ngoại Ngữ / Tin học / Game: linh vật SVG có sẵn trên nền gradient riêng của mảng.
   Chạy: node scripts/home/build-tiles.js */
const sharp = require("sharp"), fs = require("fs"), path = require("path");
const L = path.join(__dirname, "..", "..", "landing"), R = path.join(__dirname, "..", ".."), out = path.join(L, "lp/img/tiles"), img = (p) => path.join(L, "lp/img", p);
fs.mkdirSync(out, { recursive: true });
const SZ = 256;
const save = (buf, name) => sharp(buf).webp({ quality: 82 }).toFile(path.join(out, name + ".webp")).then((i) => console.log(name, i.size));
const crop = (file, left, top, side, name) => sharp(file).extract({ left, top, width: side, height: side }).resize(SZ, SZ).toBuffer().then((b) => save(b, name));
const grad = (a, b) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SZ}" height="${SZ}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${SZ}" height="${SZ}" fill="url(#g)"/></svg>`);
let br; // SVG linh vật dùng <style> + var(): librsvg không hiểu, nên dựng bằng Chrome
async function mascot(svgPath, a, b, name, pad = 22) {
  const html = `<body style="margin:0;width:${SZ}px;height:${SZ}px;background:linear-gradient(135deg,${a},${b});display:grid;place-items:center"><img src="file://${svgPath}" style="width:${SZ - pad * 2}px;height:${SZ - pad * 2}px;object-fit:contain">`;
  const tmp = path.join(require("os").tmpdir(), "np-tile-" + name + ".html"); fs.writeFileSync(tmp, html);
  const pg = await br.newPage(); await pg.setViewport({ width: SZ, height: SZ }); await pg.goto("file://" + tmp); await new Promise((r) => setTimeout(r, 400));
  const buf = await pg.screenshot({ type: "png" }); await pg.close(); return save(buf, name);
}
(async () => {
  br = await require("puppeteer-core").launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--allow-file-access-from-files"] });
  await crop(img("worlds/vutru.webp"), 120, 40, 640, "vutru");
  await crop(img("titanic/ngay.webp"), 250, 100, 640, "titanic");   // ban ngày: tàu rõ nét trên biển xanh (bản đêm quá tối ở ô nhỏ)
  await crop(img("worlds/rubik.webp"), 250, 100, 520, "rubik");
  await mascot(path.join(R, "shared/art/mascot-pop-learn-math.svg"), "#ffd45c", "#ff8a3d", "hocvui");
  await mascot(path.join(L, "ngoaingu/assets/rp/buddy.svg"), "#46d39a", "#12908f", "ngoaingu");
  await mascot(path.join(L, "ngoaingu/assets/iso/lap-trinh.svg"), "#4a8bff", "#4b3fc7", "tinhoc");
  await mascot(path.join(R, "shared/art/mascot-pop-con-vat-an-so.svg"), "#ff6fa8", "#8a4bd6", "game");
  await br.close();
})();
