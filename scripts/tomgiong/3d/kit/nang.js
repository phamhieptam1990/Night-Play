/* Ánh nắng dưới nước cho mảng nền đậm (css/tang-nen.css): chùm tia rộng từ trên trái và vân nắng khúc xạ mờ sát mặt nước.
   Chỉ trắng ngả vàng trên nền trong suốt nên hợp mọi bộ màu; đáy ảnh trong hẳn để chỗ giáp mảng không lộ vệt.
   Chạy: NODE_PATH=<thư mục có puppeteer-core> node scripts/tomgiong/3d/kit/nang.js  (ra img/van/nang-*.webp, có bản lật "-phai") */
"use strict";
const fs = require("fs"), path = require("path");
/* nửa cỡ màn hình: ánh sáng mềm, phóng lên không thấy, tệp nhẹ */
const BAN = { ngang: [800, 500], doc: [420, 684] };
function ve(W, H, lat) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), d = x.createImageData(W, H);
  const kep = v => Math.min(1, Math.max(0, v)), muot = t => { t = kep(t); return t * t * (3 - 2 * t); };
  /* nguồn sáng nằm ngoài khung, phía trên bên trái; mỗi tia: [góc (độ, 0 là ngang), bề rộng, độ sáng] */
  const sx = .02 * W, sy = -.3 * H, doc = H > W;
  const TIA = doc ? [[50, 4.5, .8], [63, 3, .55], [77, 6, 1], [93, 3.5, .5], [104, 4, .35]] : [[16, 3.5, .7], [29, 6, 1], [43, 3, .55], [57, 7, .85], [76, 4, .45]];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const dx = i - sx, dy = j - sy, goc = Math.atan2(dy, dx) * 180 / Math.PI, xa = Math.hypot(dx, dy) / Math.hypot(W, H);
    let tia = 0;
    for (const [g, r, s] of TIA) tia += s * Math.exp(-(((goc - g) / r) ** 2));
    const v = j / H, u = i / W;
    const tat = muot((1.12 - xa) / .9) * muot((.96 - v) / .5);
    const quang = Math.exp(-((u / .5) ** 2) - ((v / .36) ** 2));
    /* vân khúc xạ: hai lớp sóng uốn lẫn nhau, càng sâu càng thưa và nhạt */
    const k = (doc ? 800 : 1600) / W, p = i * k / (38 + 55 * v), q = j * k / (20 + 60 * v);
    const a = Math.sin(p + 1.7 * Math.sin(q * .8 + p * .31)), b = Math.sin(p * .57 - q * 1.13 + 1.9 * Math.sin(p * .43 + 2));
    const van = (1 - Math.min(1, Math.abs(a + b) * .9)) ** 3 * muot((.3 - v) / .3) * (1 - .55 * u);
    let al = .17 * tia * tat + .05 * quang * muot((.96 - v) / .5) + .08 * van;
    /* độ trong làm tròn bậc 2/255: mắt không thấy sọc, webp (nén alpha không mất) nhỏ hẳn */
    al = 2 * Math.round(kep(al) * 127.5);
    const o = (j * W + (lat ? W - 1 - i : i)) * 4;
    d.data[o] = 255; d.data[o + 1] = 249; d.data[o + 2] = 228; d.data[o + 3] = al;
  }
  x.putImageData(d, 0, 0);
  return [.85, .75, .65, .55, .45, .35].map(q => c.toDataURL("image/webp", q).split(",")[1]);
}
(async () => {
  const br = await require("puppeteer-core").launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const ra = path.join(__dirname, "..", "..", "..", "..", "landing", "tomgionghuyhoang", "img", "van");
  try {
    const p = await br.newPage();
    for (const [ten, [w, h]] of Object.entries(BAN)) for (const lat of [false, true]) {
      /* lấy bản chất lượng cao nhất còn ≤ 60 KB */
      const ds = (await p.evaluate(ve, w, h, lat)).map(s => Buffer.from(s, "base64"));
      const b = ds.find(x => x.length <= 60000) || ds[ds.length - 1];
      const tep = "nang-" + ten + (lat ? "-phai" : "") + ".webp";
      fs.writeFileSync(path.join(ra, tep), b);
      console.log(tep + " " + (b.length / 1024).toFixed(1) + " KB");
    }
  } finally { await br.close(); }
})();
