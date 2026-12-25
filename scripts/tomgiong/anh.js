/* Ảnh thật của trại: công thức cắt + chỉnh màu từng ảnh, xuất webp 2 cỡ vào landing/tomgionghuyhoang/img/that/.
   Chạy: NODE_PATH=<thư mục có puppeteer-core> node scripts/tomgiong/anh.js <thư mục ảnh gốc>
   Chỉ cắt khung (bỏ dấu TikTok, chữ chèn, rác ở mép) và chỉnh màu/sáng/nét; không tô xoá, không vẽ thêm, không phóng to.
   Trại gửi ảnh gốc nét hơn: thay tệp cùng tên, sửa lại "cat" [x, y, rộng, cao] theo ảnh mới rồi chạy lại (và build.js). */
"use strict";
const fs = require("fs"), path = require("path");

/* Ảnh cổng buổi tối ám vàng đèn. Biển thật: nền xanh ngọc ngả xanh dương, chữ trắng (đối chiếu ảnh ban ngày).
   Chỉ trong dải biển (y theo ảnh gốc, mép chuyển mềm) đổi màu bằng phép biến đổi tuyến tính khớp các cặp màu [tối đèn, màu thật]:
   giữ nguyên nét chữ, bóng và ánh đèn. */
const BIEN = { y: [163, 374], mem: 5, cap: [
  [[14, 28, 8], [8, 24, 32]], [[38, 78, 28], [14, 80, 96]], [[79, 182, 0], [42, 170, 180]], [[140, 189, 0], [110, 192, 196]],
  [[255, 226, 87], [250, 242, 232]], [[254, 237, 134], [250, 246, 236]], [[255, 255, 245], [255, 254, 250]]
] };
/* ven [trên, phải, dưới, trái]: mép đó ngả nhẹ sang tối trung tính (hợp mọi bộ màu) trước khi tan (ảnh đặt trên nền tối, dùng cùng mo-vien.css).
   can: nhân kênh đỏ/lục/lam (cân trắng); muc: mức kéo đen-trắng (0..1); gamma < 1 làm sáng vùng giữa; bh: độ rực; net: độ làm nét */
const CHUNG = { can: [1, 1, 1], muc: .6, gamma: .97, bh: 1.05, net: .35 };
const ANH = {
  "tom-con-trong-ca": { cat: [0, 40, 720, 915], can: [.97, 1, 1.03], alt: "Ca thuỷ tinh đầy tôm con đang bơi, lớp dưới đáy dày, cầm trên tay ở trại" },
  "tom-con-trong-thau": { cat: [0, 240, 720, 710], can: [1.03, 1.01, .95], alt: "Thau nhựa trắng đựng tôm con li ti rải đều trong nước" },
  "tom-con-trong-ca-2": { cat: [0, 80, 642, 945], can: [.98, 1, 1.03], gamma: .94, alt: "Ca thuỷ tinh có tôm con bơi trong nước trong, thấy rõ từng con" },
  "tom-con-trong-bao": { cat: [0, 0, 1080, 1350], can: [.96, 1, 1.05], alt: "Bao nylon đựng tôm con màu nâu cam, chụp gần" },
  "au-trung-trong-ca": { cat: [0, 150, 1080, 1350], can: [1.01, 1, .98], alt: "Ca thuỷ tinh đựng nước có rất nhiều ấu trùng tôm nhỏ như hạt bụi" },
  "tom-bo-me": { cat: [0, 0, 720, 955], can: [1, 1, .99], net: .45, alt: "Thau tròn lòng trắng đựng nhiều tôm cỡ lớn hơn tôm con" },
  "thung-xop-dong-bao": { cat: [0, 540, 835, 1170], can: [.97, .99, 1.03], gamma: .94, alt: "Các bao tôm đã cột miệng xếp trong thùng xốp trắng" },
  "bo-kenh-trai": { cat: [0, 120, 720, 960], can: [1.02, 1, .99], gamma: .93, bh: 1.08, alt: "Bờ đất cỏ xanh chạy giữa khu che lưới và con kênh, hàng cây phía sau" },
  "cong-trai": { cat: [0, 0, 900, 900], can: [1, 1, 1.02], muc: .35, gamma: .95, bh: 1, ven: [1, 0, 1, 0], noi: 72, bien: BIEN, alt: "Cổng rào lưới và biển xanh chữ trắng Trại Tôm Giống Huy Hoàng, số điện thoại 0376 337 151" },
  /* chân trang: cùng ảnh cổng, không ngả tối mép (ảnh đứng sáng rõ cạnh mảng đậm), không nối thêm */
  "cong-trai-chan": { goc: "cong-trai", cat: [0, 0, 900, 900], can: [1, 1, 1.02], muc: .35, gamma: .95, bh: 1, bien: BIEN, alt: "Cổng trại buổi tối, biển Trại Tôm Giống Huy Hoàng lên đèn, số điện thoại 0376 337 151" }
};
/* đợt 2: ảnh bìa video TikTok của trại (540×960, không dấu chèn). Ảnh có người được dùng (chủ trang đã đồng ý); không ghi tên người. */
Object.assign(ANH, {
  "tt-keo-luoi-bat-tom": { cat: [0, 80, 540, 690], muc: .45, gamma: .97, alt: "Người áo xanh bưng rổ tôm vàng dưới ao, phía sau mấy người đang kéo lưới" },
  "tt-lua-tom-me": { cat: [0, 180, 540, 740], can: [1.01, 1, .98], alt: "Một người ngồi trong bể lót bạt, tay cầm vợt tròn đang lựa tôm" },
  "tt-cong-trai-ban-ngay": { cat: [0, 332, 540, 297], muc: .35, alt: "Cổng Trại Tôm Giống Huy Hoàng ban ngày, đường vào giữa hai bãi cỏ" },
  "tt-khu-tom-me-so-3": { cat: [0, 0, 540, 810], can: [1.02, 1, .97], alt: "Dãy bể lót bạt dài dưới mái lưới, lối đi và đường ống ở giữa" },
  "tt-be-uong-dang-lam": { cat: [0, 90, 540, 870], gamma: .92, alt: "Các bể ương đầy nước dưới mái che, có người đang làm việc" },
  "tt-bao-in-ten-trai": { ven: [1, 1, 1, 1], cat: [0, 0, 540, 760], muc: .4, gamma: 1, alt: "Bao nylon đựng tôm in tên trại Huy Hoàng, số 037.633.7151 và mã QR" },
  "tt-bao-in-ten-trai-2": { cat: [0, 0, 540, 600], muc: .4, alt: "Bao nylon chụp gần, nhiều tôm con bên trong, in số điện thoại và mã QR" },
  "tt-hoang-hon-song": { cat: [6, 200, 534, 700], muc: .3, gamma: .96, bh: 1.02, alt: "Hoàng hôn vàng cam trên sông, hàng cây in bóng hai bên bờ" },
  "tt-duong-vao-trai": { cat: [0, 0, 540, 900], muc: .4, bh: 1, alt: "Đường đất đá dẫn vào khu nhà và bể dưới trời xanh" },
  "tt-mau-tom-con-trong-to": { cat: [0, 180, 540, 720], can: [.98, 1, 1.02], alt: "Tô trắng đựng tôm con đặt trên vợt lưới" },
  "tt-tom-trong-nuoc-can": { cat: [0, 0, 540, 800], alt: "Nhiều tôm trong lớp nước cạn, chụp từ trên xuống" }
});
/* cỡ xuất: bản lớn không vượt nét gốc của khung cắt, bản nhỏ cho điện thoại */
const co = ten => {
  const [, , w, h] = ANH[ten].cat, noi = ANH[ten].noi || 0, rong = [Math.min(w + noi, noi ? 1000 : 900), 440];
  return rong.map(r => ({ w: r, h: Math.round(h * r / (w + noi)) }));
};
module.exports = { ANH, co };

/* chạy trong trang: cắt, thu nhỏ từng nấc, chỉnh màu, làm nét, nén webp tới khi ≤ toiDa byte */
async function xuLy(src, ct, cc, toiDa, ven, bien, noi) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const tao = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  let c = tao(ct[2], ct[3]);
  c.getContext("2d").drawImage(img, ct[0], ct[1], ct[2], ct[3], 0, 0, ct[2], ct[3]);
  if (bien) {
    /* bình phương tối thiểu: ra = M · [r, g, b, 1] */
    const A = [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0, 0, 0]);
    for (const [s, t] of bien.cap) { const v = [...s, 1]; for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) A[i][j] += v[i] * v[j]; for (let k = 0; k < 3; k++) A[i][4 + k] += v[i] * t[k]; } }
    for (let i = 0; i < 4; i++) for (let r = 0; r < 4; r++) if (r !== i) { const f = A[r][i] / A[i][i]; A[r] = A[r].map((x, j) => x - f * A[i][j]); }
    const M = [0, 1, 2].map(k => [0, 1, 2, 3].map(i => A[i][4 + k] / A[i][i]));
    const g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let y = 0; y < c.height; y++) {
      const goc = y + ct[1], m = Math.min(1, Math.max(0, (goc - bien.y[0]) / bien.mem + .5), Math.max(0, (bien.y[1] - goc) / bien.mem + .5));
      if (!m) continue;
      for (let i = y * c.width * 4; i < (y + 1) * c.width * 4; i += 4) {
        const p = [a[i], a[i + 1], a[i + 2]];
        for (let k = 0; k < 3; k++) a[i + k] = p[k] + (M[k][0] * p[0] + M[k][1] * p[1] + M[k][2] * p[2] + M[k][3] - p[k]) * m;
      }
    }
    g.putImageData(d, 0, 0);
  }
  if (noi) {
    /* nối thêm bên phải bằng cách kéo dài cột điểm ảnh cuối (trời, nền biển): để dải tan không ăn vào chữ trên biển */
    const d = tao(c.width + noi, c.height), x = d.getContext("2d");
    x.drawImage(c, 0, 0);
    x.drawImage(c, c.width - 2, 0, 2, c.height, c.width, 0, noi, c.height);
    c = d;
  }
  const ve = (w, h) => { const d = tao(w, h), x = d.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h); c = d; };
  while (c.width / 2 > cc.w) ve(Math.round(c.width / 2), Math.round(c.height / 2));
  if (c.width !== cc.w) ve(cc.w, cc.h);
  const w = c.width, h = c.height, x = c.getContext("2d"), d = x.getImageData(0, 0, w, h), a = d.data;
  /* mức đen/trắng lấy ở 0,4% hai đầu độ sáng */
  const bieu = new Array(256).fill(0);
  for (let i = 0; i < a.length; i += 4) bieu[Math.round(.2126 * a[i] + .7152 * a[i + 1] + .0722 * a[i + 2])]++;
  const moc = tu => { let s = 0, k = tu ? 255 : 0; while ((s += bieu[k]) < w * h * .004) k += tu ? -1 : 1; return k; };
  const den = moc(false) * ct[4], trang = 255 - (255 - moc(true)) * ct[4];
  for (let i = 0; i < a.length; i += 4) {
    const p = [0, 1, 2].map(k => 255 * Math.pow(Math.min(1, Math.max(0, (a[i + k] * ct[5][k] - den) / (trang - den))), ct[6]));
    const l = .2126 * p[0] + .7152 * p[1] + .0722 * p[2];
    for (let k = 0; k < 3; k++) a[i + k] = l + (p[k] - l) * ct[7];
  }
  const goc = new Uint8ClampedArray(a);
  for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) for (let k = 0; k < 3; k++) {
    const i = (y * w + xx) * 4 + k, tb = (goc[i - 4] + goc[i + 4] + goc[i - w * 4] + goc[i + w * 4]) / 4;
    a[i] = goc[i] + (goc[i] - tb) * ct[8];
  }
  if (ven) for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
    const cach = [y / h, 1 - xx / w, 1 - y / h, xx / w];
    let giu = 1;
    for (let k = 0; k < 4; k++) if (ven[k] && cach[k] < .18) { const t = 1 - cach[k] / .18; giu *= 1 - .6 * t * t * (3 - 2 * t); }
    if (giu < 1) for (let k = 0, i = (y * w + xx) * 4; k < 3; k++) a[i + k] = a[i + k] * giu + [14, 26, 28][k] * (1 - giu);
  }
  x.putImageData(d, 0, 0);
  let q = .84, ra = c.toDataURL("image/webp", q);
  while (ra.length * .75 > toiDa && q > .4) ra = c.toDataURL("image/webp", q -= .04);
  return ra.split(",")[1];
}

async function chay(goc) {
  const pp = require("puppeteer-core");
  const ra = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang", "img", "that");
  fs.mkdirSync(ra, { recursive: true });
  const br = await pp.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  try {
    const p = await br.newPage();
    for (const [ten, a] of Object.entries(ANH).filter(([t]) => !process.argv[3] || process.argv[3].split(",").includes(t))) {
      const src = "data:image/jpeg;base64," + fs.readFileSync(path.join(goc, (a.goc || ten) + ".jpg"), "base64");
      const t = { ...CHUNG, ...a };
      for (const cc of co(ten)) {
        const b = Buffer.from(await p.evaluate(xuLy, src, [...t.cat, t.muc, t.can, t.gamma, t.bh, t.net], cc, 119000, t.ven, t.bien, t.noi || 0), "base64");
        fs.writeFileSync(path.join(ra, ten + "-" + cc.w + ".webp"), b);
        console.log(ten + "-" + cc.w + ".webp " + cc.w + "×" + cc.h + " " + Math.round(b.length / 1024) + " KB");
      }
    }
  } finally { await br.close(); }
}
if (require.main === module) {
  if (!process.argv[2]) { console.log("Cách dùng: node scripts/tomgiong/anh.js <thư mục ảnh gốc>"); process.exit(2); }
  chay(path.resolve(process.argv[2]));
}
