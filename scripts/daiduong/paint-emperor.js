// Cá thiên thần hoàng đế (Pomacanthus imperator): không có bản quét CC đúng loài nên lấy bản quét CC0 cá thiên thần sọc xanh (họ gần),
// vẽ lại ảnh bề mặt theo toạ độ 3D: nền xanh sọc vàng xiên, đuôi vàng, dải mắt đen viền xanh, mõm trắng xanh.
// UV tính lại từ toạ độ đỉnh nên chạy lại trên bản đã vẽ cũng được: TT_TOOLS=<…> node scripts/daiduong/paint-emperor.js [vào.glb] [ảnh-xem-thử.png]
const path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), mo = req('meshoptimizer'), sharp = req('sharp');
const OUT = path.join(__dirname, '..', '..', 'landing', 'dai-duong', 'models', 'ca-thien-than.glb');
const IN = process.argv[2] || OUT, PREVIEW = process.argv[3];
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, m = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t);
  return m(m(hash(X, Y), hash(X + 1, Y), u), m(hash(X, Y + 1), hash(X + 1, Y + 1), u), v);
};
// khoảng cách tới đường gấp khúc [[u,v,nửa-bề-rộng]…] (đơn vị: chiều dài thân); âm = nằm trong dải
function band(u, v, pts) {
  let best = 9;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay, aw] = pts[i - 1], [bx, by, bw] = pts[i], dx = bx - ax, dy = by - ay;
    const t = Math.min(1, Math.max(0, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(u - ax - dx * t, v - ay - dy * t) - (aw + (bw - aw) * t));
  }
  return best;
}
const BLUE = [34, 52, 96], DEEP = [17, 24, 50], YELLOW = [190, 158, 70], TAIL = [200, 148, 52], BLACK = [10, 12, 18], EDGE = [100, 150, 188], SNOUT = [180, 194, 200];
// vảy xếp so le: trả về độ cao 0..1 (mép vảy thấp) tại (u, v)
function scale(u, v) {
  const S = 0.017, y = v / (S * 0.8), row = Math.floor(y), x = u / S + (row & 1) * 0.5;
  return Math.max(0, 1 - 1.7 * Math.hypot(x - Math.floor(x) - 0.32, (y - row - 0.5) * 0.85));
}
const EYE = [0.135, 0.075];
// u: 0 mõm → 1 chót đuôi; v: cao độ so với mắt cá giữa thân, cùng đơn vị chiều dài (dương = lên)
function color(u, v) {
  // đốm sắc tố + vảy: sáng tối nhẹ, đầu và đuôi nhẵn
  const body = sm(0.2, 0.3, u) * sm(0.86, 0.78, u);
  const n = 0.9 + 0.13 * noise(u * 90, v * 90) + 0.12 * (noise(u * 260, v * 260) - 0.5) + body * 0.22 * (scale(u, v) - 0.35);
  let c = mix(BLUE, DEEP, sm(0.45, 0.8, noise(u * 7, v * 9)) * 0.5);
  // sọc vàng mảnh xiên lên phía đuôi, lượn và đứt đoạn không đều
  const s = v - (u - 0.45) * 0.2 + 0.007 * Math.sin(u * 17 + v * 30) + 0.016 * (noise(u * 13, v * 21) - 0.5);
  const f = Math.abs(((s / 0.04) % 1 + 1) % 1 - 0.5) * 2, w = 0.62 + 0.22 * (noise(u * 24, v * 40) - 0.5);
  c = mix(c, YELLOW, sm(w - 0.1, w + 0.14, f) * sm(0.29, 0.36, u) * (0.75 + 0.25 * noise(u * 31, v * 17)));
  c = mix(c, DEEP, sm(0.05, -0.2, v) * sm(0.5, 0.25, u) * 0.6);
  // mảng tối trên vai (sau dải mắt), viền xanh sáng
  const sh = Math.hypot((u - 0.34) / 0.075, (v + 0.045) / 0.11) - 1;
  c = mix(c, EDGE, sm(0.12, 0.04, sh + 0.14 * (noise(u * 34, v * 34) - 0.5))); c = mix(c, DEEP, sm(0.01, -0.07, sh));
  c = mix(c, DEEP, sm(-0.17, -0.22, v) * sm(0.42, 0.5, u) * 0.75);   // vây hậu môn sẫm
  // đầu: nền xanh, mõm trắng xanh
  c = mix(c, [54, 82, 128], sm(0.27, 0.19, u));
  c = mix(c, SNOUT, sm(0.105, 0.075, u) * sm(0.11, 0.06, v));
  // dải mắt đen viền xanh: từ trán qua mắt xuống nắp mang
  const m = band(u, v, [[0.175, 0.19, 0.03], [EYE[0], EYE[1], 0.047], [0.175, -0.015, 0.042], [0.235, -0.085, 0.022]]);
  c = mix(c, EDGE, sm(0.019, 0.012, m)); c = mix(c, BLACK, sm(0.002, -0.004, m));
  // vạch xanh thứ hai sau nắp mang
  c = mix(c, EDGE, sm(0.01, 0.004, band(u, v, [[0.25, 0.14, 0.002], [0.265, 0.03, 0.005], [0.255, -0.1, 0.002]])));
  // đuôi: tia vây toả quạt, mép ngoài nhạt dần
  const ray = Math.abs(Math.sin((v / (u - 0.62)) * 46 + noise(u * 30, v * 30)));
  c = mix(c, mix(TAIL, DEEP, 0.34 * (1 - ray) + 0.12 * sm(0.93, 1, u)), sm(0.77, 0.83, u + 0.025 * (noise(v * 60, u * 8) - 0.5)));
  // mắt: tròng đen, vành mảnh, chấm sáng
  const e = Math.hypot(u - EYE[0], v - EYE[1]);
  c = mix(c, [120, 104, 66], sm(0.03, 0.027, e)); c = mix(c, [2, 3, 8], sm(0.022, 0.019, e));
  c = mix(c, [205, 215, 225], sm(0.0065, 0.004, Math.hypot(u - EYE[0] + 0.007, v - EYE[1] - 0.008)));
  return c.map((x) => Math.min(255, x * n));
}

(async () => {
  await mo.MeshoptDecoder.ready; await mo.MeshoptEncoder.ready;
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': mo.MeshoptDecoder, 'meshopt.encoder': mo.MeshoptEncoder });
  const doc = await io.read(IN), tex = doc.getRoot().listTextures()[0], tris = [], sets = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue;
    const M = node.getWorldMatrix();
    for (const p of mesh.listPrimitives()) {
      const P = p.getAttribute('POSITION'), T = p.getAttribute('TEXCOORD_0'), idx = p.getIndices().getArray(), verts = [];
      for (let i = 0; i < P.getCount(); i++) {
        const a = P.getElement(i, []), w = [0, 1, 2].map((k) => M[k] * a[0] + M[4 + k] * a[1] + M[8 + k] * a[2] + M[12 + k]);
        w.forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
        verts.push({ p: w, t: T.getElement(i, []) });
      }
      sets.push({ verts, acc: T });
      for (let i = 0; i < idx.length; i += 3) tris.push([verts[idx[i]], verts[idx[i + 1]], verts[idx[i + 2]]]);
    }
  }
  const L = hi[0] - lo[0], mid = lo[1] + (hi[1] - lo[1]) * 0.5, uv = (p) => [(p[0] - lo[0]) / L, (p[1] - mid) / L];   // mũi ở -x
  // bỏ hẳn ảnh quét (mảnh UV bị kéo vắt ngang khi giảm tam giác gây lem ở mặt): UV mới = chiếu phẳng nhìn ngang, hai bên giống nhau
  const W = 1024, H = 768, data = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data.set(color((x + 0.5) / W, (0.5 - (y + 0.5) / H) * 0.75).map(Math.round), (y * W + x) * 3);
  for (const set of sets) {
    const arr = new Float32Array(set.verts.length * 2);
    set.verts.forEach((v, i) => { const [u, q] = uv(v.p); v.t = [u, 0.5 - q / 0.75]; arr.set(v.t, i * 2); });
    set.acc.setNormalized(false).setArray(arr);
  }
  // quét tam giác (ảnh xem thử)
  const raster = (pts, w, h, put) => {
    const [a, b, c] = pts, den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-9) return;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = ((b[1] - c[1]) * (x + 0.5 - c[0]) + (c[0] - b[0]) * (y + 0.5 - c[1])) / den;
      const j = ((c[1] - a[1]) * (x + 0.5 - c[0]) + (a[0] - c[0]) * (y + 0.5 - c[1])) / den, k = 1 - i - j;
      if (i >= -0.02 && j >= -0.02 && k >= -0.02) put(x, y, i, j, k);
    }
  };
  if (PREVIEW) {   // ảnh nhìn ngang (mặt +z) để chỉnh hoa văn
    const w = 1000, h = 700, img = Buffer.alloc(w * h * 3, 128), z = new Float32Array(w * h).fill(-1e9);
    for (const t of tris) raster(t.map((v) => { const [u, q] = uv(v.p); return [u * w, h / 2 - q * w]; }), w, h, (x, y, i, j, k) => {
      const d = t[0].p[2] * i + t[1].p[2] * j + t[2].p[2] * k, o = y * w + x; if (d <= z[o]) return; z[o] = d;
      const tx = Math.min(W - 1, Math.max(0, Math.floor((t[0].t[0] * i + t[1].t[0] * j + t[2].t[0] * k) * W)));
      const ty = Math.min(H - 1, Math.max(0, Math.floor((t[0].t[1] * i + t[1].t[1] * j + t[2].t[1] * k) * H)));
      data.copy(img, o * 3, (ty * W + tx) * 3, (ty * W + tx) * 3 + 3);
    });
    await sharp(img, { raw: { width: w, height: h, channels: 3 } }).png().toFile(PREVIEW);
  }
  // bản đồ pháp tuyến từ độ cao vảy (bắt ánh sáng cảnh, hết vẻ nhựa phẳng)
  const nrm = Buffer.alloc(W * H * 3), hgt = (x, y) => { const u = x / W, v = (0.5 - y / H) * 0.75;
    return sm(0.2, 0.3, u) * sm(0.86, 0.78, u) * scale(u, v) * 2.6 + noise(x / 3, y / 3) * 0.5; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = (hgt(x - 1, y) - hgt(x + 1, y)) * 0.5, ny = (hgt(x, y + 1) - hgt(x, y - 1)) * 0.5, l = Math.hypot(nx, ny, 1);
    nrm.set([nx / l, ny / l, 1 / l].map((c) => Math.round(127.5 + 127.5 * c)), (y * W + x) * 3);
  }
  const mat = doc.getRoot().listMaterials()[0], nt = mat.getNormalTexture() || doc.createTexture('vay');
  nt.setImage(await sharp(nrm, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toBuffer()).setMimeType('image/webp');
  mat.setNormalTexture(nt).setNormalScale(0.8).setRoughnessFactor(0.72).setMetallicFactor(0).setMetallicRoughnessTexture(null);
  tex.setImage(await sharp(data, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 86 }).toBuffer()).setMimeType('image/webp');
  await io.write(OUT, doc);
  console.log('ok', OUT);
})();
