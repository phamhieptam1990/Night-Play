// Ghép atlas cành lá (có kênh trong) từ ảnh quét lá thật của ambientCG (CC0): 8 ô 512 px, 4 cột x 2 hàng.
// Ô 0 lá rộng, 1 lá thuôn nhiệt đới, 2 lá tim, 3 dây leo, 4 chùm tán dày, 5 một phiến lá lớn, 6 một lá khô, 7 đám lá khô.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const CELL = 512;

async function leaves(sharp, dir) {   // tách từng chiếc lá khỏi tấm ảnh quét theo vùng liền nhau trên mặt nạ
  const files = fs.readdirSync(dir), color = files.find((f) => /_Color\./.test(f)), op = files.find((f) => /_Opacity\./.test(f));
  const W = 1024, rgb = await sharp(path.join(dir, color)).resize(W, W).removeAlpha().raw().toBuffer();
  const a = await sharp(path.join(dir, op)).resize(W, W).extractChannel(0).raw().toBuffer();
  const seen = new Uint8Array(W * W), out = [];
  for (let s = 0; s < W * W; s++) {
    if (seen[s] || a[s] < 128) continue;
    const stack = [s], pts = []; seen[s] = 1; let x0 = W, y0 = W, x1 = 0, y1 = 0;
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i / W) | 0; pts.push(i);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * W && !seen[j] && a[j] >= 128) { seen[j] = 1; stack.push(j); }
    }
    if (pts.length < 2500) continue;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, buf = Buffer.alloc(w * h * 4);
    for (const i of pts) { const k = ((((i / W) | 0) - y0) * w + (i % W) - x0) * 4; buf[k] = rgb[i * 3]; buf[k + 1] = rgb[i * 3 + 1]; buf[k + 2] = rgb[i * 3 + 2]; buf[k + 3] = a[i]; }
    out.push({ buf, w, h, n: pts.length });
  }
  return out.sort((p, q) => q.n - p.n).slice(0, 9);
}

let seed = 7;
const rnd = (a, b) => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a); };
// đặt một chiếc lá: cuống ở (x, y), ngọn hướng theo góc ang (0 = lên trên), dài len px, độ sáng b
async function place(sharp, leaf, x, y, ang, len, b) {
  const k = len / leaf.h, w = Math.max(2, Math.round(leaf.w * k)), h = Math.max(2, Math.round(len));
  const img = await sharp(leaf.buf, { raw: { width: leaf.w, height: leaf.h, channels: 4 } }).resize(w, h).modulate({ brightness: b }).png().toBuffer();
  const rot = await sharp(img).rotate(ang, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
  const r = (ang * Math.PI) / 180, cx = x + Math.sin(r) * h * 0.5, cy = y - Math.cos(r) * h * 0.5;
  const left = Math.round(cx - rot.info.width / 2), top = Math.round(cy - rot.info.height / 2);
  // cắt phần tràn ra ngoài ô
  const sx = Math.max(0, -left), sy = Math.max(0, -top), cw = Math.min(rot.info.width - sx, BIG - Math.max(0, left)), ch = Math.min(rot.info.height - sy, BIG - Math.max(0, top));
  if (cw < 2 || ch < 2) return null;
  return { input: await sharp(rot.data).extract({ left: sx, top: sy, width: cw, height: ch }).png().toBuffer(), left: Math.max(0, left), top: Math.max(0, top) };
}
const twig = (d, w) => `<path d="${d}" stroke="#4a3a22" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
// vẽ trên khung rộng hơn ô (lá chìa ra ngoài không bị cắt thẳng mép) rồi thu về đúng ô
const BIG = 768, OX = 128, OY = 216;
async function cell(sharp, set, plan) {
  const svg = `<svg width="${BIG}" height="${BIG}"><g transform="translate(${OX} ${OY})">${plan.twigs || ''}</g></svg>`, comp = [{ input: Buffer.from(svg), left: 0, top: 0 }];
  for (const [x, y, ang, len, b] of plan.leaves) { const leaf = set[Math.floor(rnd(0, set.length - 0.01))];
    const c = await place(sharp, leaf, x + OX, y + OY, ang, len, b); if (c) comp.push(c); }
  const full = await sharp({ create: { width: BIG, height: BIG, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(comp).png().toBuffer();
  return sharp(full).resize(CELL, CELL).png().toBuffer();
}
// cành con: lá mọc so le dọc một cuống từ đáy ô lên
function sprig(n, len, spread, lean = 0) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const u = i / n, y = 490 - u * 330, x = 256 + lean * u * 120, side = i % 2 ? 1 : -1;
    list.push([x, y, side * rnd(spread * 0.6, spread) + lean * 20, len * rnd(0.8, 1.1) * (1 - u * 0.2), rnd(0.75, 1.1)]);
  }
  list.push([256 + lean * 120, 170, rnd(-12, 12) + lean * 20, len, 1.1]);
  return { twigs: twig(`M256 512 Q ${256 + lean * 40} 340 ${256 + lean * 120} 160`, 9), leaves: list };
}
const cluster = (n, len) => ({ leaves: Array.from({ length: n }, (_, i) => {
  const a = rnd(0, 360), r = Math.sqrt(rnd(0, 1)) * 150, t = (a * Math.PI) / 180;
  return [256 + Math.sin(t) * r, 256 - Math.cos(t) * r, a + rnd(-50, 50), len * rnd(0.6, 1), 0.6 + 0.55 * (i / n)];
}) });
function vine() {
  const list = [];
  for (let i = 0; i < 26; i++) { const y = 10 + i * 19, x = 256 + Math.sin(i * 0.55) * 70; list.push([x, y, (i % 2 ? 1 : -1) * rnd(100, 160), rnd(70, 125), rnd(0.75, 1.1)]); }
  let d = 'M256 0'; for (let i = 1; i <= 26; i++) d += ` L ${(256 + Math.sin(i * 0.55) * 70).toFixed(0)} ${10 + i * 19}`;
  return { twigs: twig(d, 7), leaves: list };
}

async function atlas(sharp, sets, out) {
  const [broad, lance, heart, ivy, dead] = sets;
  const cells = [
    await cell(sharp, broad, sprig(9, 190, 70)), await cell(sharp, lance, sprig(10, 230, 62, 0.3)), await cell(sharp, heart, sprig(7, 200, 75, -0.2)), await cell(sharp, ivy, vine()),
    await cell(sharp, broad, cluster(70, 140)), await cell(sharp, lance, { leaves: [[256, 508, 0, 500, 1]] }), await cell(sharp, dead, { leaves: [[256, 490, 0, 460, 1]] }),
    await cell(sharp, dead, cluster(30, 170))
  ];
  const W = CELL * 4, H = CELL * 2;
  const full = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(cells.map((input, i) => ({ input, left: (i % 4) * CELL, top: ((i / 4) | 0) * CELL }))).raw().toBuffer();
  // loang màu lá ra vùng trong suốt: mipmap không sinh viền đen/trắng quanh lá
  for (let c = 0; c < 8; c++) {
    const ox = (c % 4) * CELL, oy = ((c / 4) | 0) * CELL; let r = 0, g = 0, b = 0, n = 0;
    for (let y = oy; y < oy + CELL; y += 3) for (let x = ox; x < ox + CELL; x += 3) { const k = (y * W + x) * 4; if (full[k + 3] > 200) { r += full[k]; g += full[k + 1]; b += full[k + 2]; n++; } }
    for (let y = oy; y < oy + CELL; y++) for (let x = ox; x < ox + CELL; x++) { const k = (y * W + x) * 4; if (full[k + 3] < 8) { full[k] = r / n; full[k + 1] = g / n; full[k + 2] = b / n; } }
  }
  await sharp(full, { raw: { width: W, height: H, channels: 4 } }).resize(W * 0.75, H * 0.75).webp({ quality: 82, alphaQuality: 80, exact: true }).toFile(out);
}

module.exports = async function buildLeaves(sharp, work, outDir, sets, get) {
  const all = [];
  for (const id of sets) {
    const dir = path.join(work, id);
    if (!fs.existsSync(path.join(dir, 'done'))) {
      fs.mkdirSync(dir, { recursive: true });
      const r = await get(`https://ambientcg.com/get?file=${id}_1K-PNG.zip`); fs.writeFileSync(path.join(dir, 'a.zip'), Buffer.from(await r.arrayBuffer()));
      execFileSync('unzip', ['-oq', 'a.zip'], { cwd: dir }); fs.writeFileSync(path.join(dir, 'done'), '');
    }
    all.push(await leaves(sharp, dir));
  }
  await atlas(sharp, all, path.join(outDir, 'la.webp'));
};
