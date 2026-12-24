// Dựng thủ tục hai con cá ốc (mô hình minh hoạ, không dùng bản quét): thân đầu tròn to, đuôi dẹt, vây lưng + hậu môn liền tới đuôi,
// vây ngực xoè quạt, mắt nhỏ đen, da hồng nhạt (màu đỉnh). Lưới kín, mũi +x. Chạy: node scripts/daiduong/build-snailfish.js (không cần gói ngoài).
const fs = require('fs'), path = require('path');
const { glb, merge } = require('./glb-write.js');
const OUT = path.join(__dirname, '..', '..', 'landing', 'dai-duong', 'models');

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const lin = (c) => c.map((v) => Math.pow(v / 255, 2.2));
// nội suy mượt (Catmull-Rom) qua các mốc [s, giá trị]; s: 0 = mõm, 1 = chót đuôi
function curve(keys) {
  return (s) => {
    let i = 0; while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
    const [x1, y1] = keys[i], [x2, y2] = keys[i + 1], [x0, y0] = keys[Math.max(0, i - 1)], [x3, y3] = keys[Math.min(keys.length - 1, i + 2)];
    const h = x2 - x1, t = (s - x1) / h, m1 = ((y2 - y0) / (x2 - x0 || 1)) * h, m2 = ((y3 - y1) / (x3 - x1 || 1)) * h, t2 = t * t, t3 = t2 * t;
    return y1 * (2 * t3 - 3 * t2 + 1) + m1 * (t3 - 2 * t2 + t) + y2 * (3 * t2 - 2 * t3) + m2 * (t3 - t2);
  };
}

function fish(o) {
  const top = curve([[0, 0], [0.012, 0.038], [0.05, 0.078], [0.13, 0.112], [0.23, 0.118], [0.36, 0.094], [0.55, 0.062], [0.75, 0.038], [0.92, 0.018], [1, 0]]);
  const bot = curve([[0, 0], [0.012, 0.028], [0.05, 0.057], [0.13, 0.082], [0.24, 0.098], [0.36, 0.082], [0.55, 0.051], [0.75, 0.031], [0.92, 0.015], [1, 0]]);
  const wide = curve([[0, 0], [0.012, 0.042], [0.05, 0.078], [0.13, 0.104], [0.23, 0.098], [0.36, 0.062], [0.55, 0.031], [0.75, 0.017], [0.92, 0.008], [1, 0]]);
  const X = (s) => 0.5 - s, yc = (s) => -0.012 * smooth(0.0, 0.3, s) + 0.012 * smooth(0.55, 1, s);   // đường sống lưng hơi võng
  const finTop = (s) => 0.048 * smooth(0.2, 0.36, s) * (1 - 0.55 * smooth(0.8, 1, s)), finBot = (s) => 0.04 * smooth(0.34, 0.48, s) * (1 - 0.55 * smooth(0.8, 1, s));
  const body = (s, th) => {
    const c = Math.cos(th), n = Math.sin(th), h = (n >= 0 ? top(s) * o.deep : bot(s) * o.deep), w = wide(s) * o.wide;
    return [X(s), yc(s) + h * n, w * Math.sign(c) * Math.pow(Math.abs(c), 0.92)];
  };
  // thân + màng vây: cùng một mặt kín, vây là gờ mỏng kéo dài ở đỉnh và đáy tiết diện
  const NS = 100, NT = 72, pos = [], col = [], idx = [];
  const angle = (j) => { const u = j / NT * Math.PI * 2; return u - 0.17 * Math.sin(2 * u); };   // dồn đỉnh về lưng/bụng để vây mảnh
  const skin = lin(o.skin), belly = lin(o.belly), back = lin(o.back), fin = lin(o.fin), organ = lin(o.organ), dark = lin(o.mouth);
  for (let i = 1; i < NS; i++) {
    const u = i / NS, s = u < 0.5 ? 0.5 * Math.pow(u * 2, 1.45) : 0.5 + (u - 0.5);
    for (let j = 0; j < NT; j++) {
      const th = angle(j), n = Math.sin(th), p = body(s, th), d = Math.abs(Math.atan2(Math.cos(th), Math.abs(n)));
      const blade = Math.exp(-Math.pow(d / 0.2, 4)), fh = (n > 0 ? finTop(s) : finBot(s)) * o.fins;
      const wave = 1 + 0.012 * Math.sin(s * 70) * smooth(0.3, 0.5, s);
      p[1] += Math.sign(n) * fh * blade * wave; p[2] *= 1 - 0.72 * blade * smooth(0.0, 0.02, fh);
      pos.push(p);
      let c = mix(skin, back, smooth(0.45, 1, n) * 0.8); c = mix(c, belly, smooth(0.15, 0.9, -n));
      c = mix(c, organ, Math.exp(-(Math.pow((s - 0.27) / 0.075, 2) + Math.pow((n + 0.42) / 0.33, 2))) * 0.75);   // gan thấp thoáng qua da
      const cheek = Math.exp(-Math.pow((s - 0.205 - 0.035 * n * n) / 0.007, 2)) * smooth(0.82, 0.5, Math.abs(n));
      c = mix(c, dark, cheek * 0.28);                                                                                // nếp mang
      const mouthY = -0.012 - 0.02 * smooth(0.0, 0.085, s);
      c = mix(c, dark, Math.exp(-Math.pow((p[1] - mouthY) / 0.0042, 2)) * smooth(0.092, 0.07, s) * 0.45);             // miệng
      const myo = Math.sin((s + Math.abs(n) * 0.028) * 190) * smooth(0.3, 0.42, s) * smooth(0.9, 0.55, Math.abs(n));
      c = c.map((v) => v * (1 + 0.045 * myo));                                                                        // đốt cơ mờ
      if (blade * fh > 0.001) { const ray = 0.88 + 0.16 * Math.pow(Math.abs(Math.sin(s * 230 + n)), 0.5); c = mix(c, fin.map((v) => v * ray), smooth(0.25, 0.85, blade)); }
      col.push(c);
    }
  }
  const nose = pos.length; pos.push([0.5, yc(0) , 0]); col.push(skin);
  const tail = pos.length; pos.push([X(1) - 0.012, yc(1), 0]); col.push(fin);
  const at = (i, j) => (i - 1) * NT + (j % NT);
  for (let j = 0; j < NT; j++) { idx.push(nose, at(1, j), at(1, j + 1)); idx.push(tail, at(NS - 1, j + 1), at(NS - 1, j)); }
  for (let i = 1; i < NS - 1; i++) for (let j = 0; j < NT; j++) idx.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1));
  for (let f = 0; f < idx.length; f += 3) [idx[f + 1], idx[f + 2]] = [idx[f + 2], idx[f + 1]];   // pháp tuyến quay ra ngoài
  const parts = [{ pos, col, idx }];
  for (const side of [1, -1]) parts.push(pectoral(o, body, side, skin, fin), eye(o, body, side));
  return merge(parts);
}
// vây ngực: quạt mỏng hai mặt, mép lượn theo tia vây, mọc sau đầu, xoè ra sau và xuống dưới
function pectoral(o, body, side, skin, fin) {
  const NA = 36, NR = 12, pos = [], col = [], idx = [], root = body(0.235, side > 0 ? -0.22 : Math.PI + 0.22);
  root[2] -= side * 0.012;
  for (const face of [1, -1]) for (let a = 0; a <= NA; a++) {
    const u = a / NA, ang = 0.42 - u * 1.9, ray = Math.pow(Math.abs(Math.cos(u * Math.PI * 9)), 0.6);
    const len = o.pec * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)) + 0.1 * smooth(0.6, 0.9, u) * ray) * (0.985 + 0.015 * ray);
    for (let r = 0; r <= NR; r++) {
      const k = r / NR, L = len * k, out = Math.sin(k * Math.PI * 0.6) * 0.055 + 0.012 * k;
      const th = face * 0.0016 * (1 - k * 0.85) * Math.sin(Math.PI * Math.min(0.999, u * 0.98 + 0.01));
      const x = root[0] - Math.cos(ang) * L, y = root[1] + Math.sin(ang) * L * 0.92 - 0.02 * (1 - k) * (u - 0.5), z = root[2] + side * (out + th);
      pos.push([x, y, z]);
      const tone = 0.9 + 0.14 * ray;
      col.push(mix(skin, fin, smooth(0.05, 0.6, k)).map((v) => v * (k > 0.1 ? tone : 1)));
    }
  }
  const at = (f, a, r) => f * (NA + 1) * (NR + 1) + a * (NR + 1) + r;
  const quad = (p, q, s, t, flip) => (flip ? idx.push(p, s, q, p, t, s) : idx.push(p, q, s, p, s, t));
  for (let f = 0; f < 2; f++) for (let a = 0; a < NA; a++) for (let r = 0; r < NR; r++) quad(at(f, a, r), at(f, a + 1, r), at(f, a + 1, r + 1), at(f, a, r + 1), (f === 0) === (side > 0));
  for (let a = 0; a < NA; a++) quad(at(0, a, NR), at(0, a + 1, NR), at(1, a + 1, NR), at(1, a, NR), side > 0);   // khép mép ngoài
  for (let r = 0; r < NR; r++) { quad(at(0, 0, r), at(0, 0, r + 1), at(1, 0, r + 1), at(1, 0, r), side > 0); quad(at(0, NA, r), at(0, NA, r + 1), at(1, NA, r + 1), at(1, NA, r), side < 0); }
  return { pos, col, idx };
}
// mắt: chỏm cầu đen nhỏ, viền nhạt, một chấm sáng
function eye(o, body, side) {
  const c = body(0.085, side > 0 ? 0.42 : Math.PI - 0.42), R = 0.0155 * o.eye, pos = [], col = [], idx = [], NA = 20, NB = 14;
  const center = [c[0], c[1], c[2] - side * R * 0.45];
  for (let b = 0; b <= NB; b++) {
    const ph = b / NB * Math.PI;   // cực theo trục ngang (hướng ra ngoài)
    for (let a = 0; a < NA; a++) {
      const th = a / NA * Math.PI * 2, d = [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph) * side];
      pos.push(center.map((v, i) => v + d[i] * R));
      const glint = Math.hypot(d[0] - 0.33, d[1] - 0.45) < 0.24 && d[2] * side > 0;
      col.push(lin(glint ? [200, 214, 224] : ph < 1.02 ? [12, 10, 14] : ph < 1.3 ? [120, 84, 92] : o.skin));
    }
  }
  const at = (b, a) => b * NA + (a % NA);
  for (let b = 0; b < NB; b++) for (let a = 0; a < NA; a++) {
    const q = [at(b, a), at(b + 1, a), at(b + 1, a + 1), at(b, a + 1)];
    if (side > 0) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
  }
  return { pos, col, idx };
}

// màu sRGB; hai loài khác màu và tỉ lệ (Mariana: hồng, đầu to; Kermadec: nhạt ngả tím hơn, thân thon dài hơn)
const KINDS = {
  'ca-oc-mariana': { len: 0.23, deep: 1, wide: 1, fins: 1, pec: 0.15, eye: 1, skin: [224, 166, 170], back: [204, 140, 152], belly: [240, 208, 204], fin: [236, 192, 198],
    organ: [176, 100, 90], mouth: [130, 70, 82] },
  'ca-oc-kermadec': { len: 0.26, deep: 0.86, wide: 0.9, fins: 1.08, pec: 0.135, eye: 1.08, skin: [214, 188, 196], back: [186, 156, 176], belly: [232, 218, 218], fin: [224, 204, 214],
    organ: [166, 116, 112], mouth: [118, 82, 100] }
};
const list = JSON.parse(fs.readFileSync(path.join(OUT, 'models.json'), 'utf8')).filter((m) => !KINDS[m.speciesId]);
for (const [id, o] of Object.entries(KINDS)) {
  const mesh = fish(o), file = id + '-dung.glb', out = glb(mesh);
  fs.writeFileSync(path.join(OUT, file), out.bytes);
  list.push({ speciesId: id, file, procedural: true, tris: mesh.idx.length / 3, sizeKB: Math.round(out.bytes.length / 1024), animations: [], size: out.size, forward: '+x',
    scale: +(o.len / Math.max(...out.size)).toFixed(5), scaleMeters: o.len, title: 'Cá ốc (mô hình minh hoạ dựng theo mô tả)', author: 'NightPlay', license: 'tự dựng', sourceUrl: '' });
  console.log(file, mesh.idx.length / 3, 'tam giác', Math.round(out.bytes.length / 1024), 'KB');
}
fs.writeFileSync(path.join(OUT, 'models.json'), JSON.stringify(list.sort((a, b) => a.speciesId.localeCompare(b.speciesId)), null, 1));
