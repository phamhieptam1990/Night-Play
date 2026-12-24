// Linh trưởng dựng từ mô hình họ gần. Toạ độ khớp xương đo trên mô hình gốc (đơn vị gốc, đã flatten).
const { noise, lum, mix, smooth } = require('./lib.js'), { nearest, chain } = require('./parts.js'), { replaceTail } = require('./tube.js');
const { snapshot, bake } = require('./bake.js');

// Mô hình gốc voọc xám (langur): mặt quay +z, thân chéo từ hông (0.2,-0.18,-0.18) tới vai (-0.2,-0.28,0).
const LANGUR = [
  ['torso', [0.21, -0.17, -0.18], [-0.2, -0.27, 0], 0.13],
  ...chain('neck', [[-0.22, -0.24, 0.01], [-0.34, -0.15, 0.11]], 0.085),
  ['head', [-0.39, -0.1, 0.16], [-0.39, -0.09, 0.19], 0.125],
  ...chain('uarm', [[-0.27, -0.27, -0.05], [-0.34, -0.5, -0.11]], 0.06), ...chain('uarm', [[-0.17, -0.27, 0.04], [-0.14, -0.5, 0.06]], 0.06),
  ...chain('farm', [[-0.34, -0.5, -0.11], [-0.35, -0.81, -0.06]], 0.045), ...chain('farm', [[-0.14, -0.5, 0.06], [-0.18, -0.81, 0.1]], 0.045),
  ...chain('hand', [[-0.35, -0.83, -0.05], [-0.33, -0.93, 0.02]], 0.055), ...chain('hand', [[-0.18, -0.83, 0.11], [-0.19, -0.93, 0.14]], 0.055),
  ...chain('thigh', [[0.17, -0.22, -0.19], [0.09, -0.5, -0.19]], 0.085), ...chain('thigh', [[0.24, -0.2, -0.12], [0.27, -0.46, -0.03]], 0.085),
  ...chain('shin', [[0.09, -0.5, -0.19], [0.11, -0.8, -0.18]], 0.055), ...chain('shin', [[0.27, -0.46, -0.03], [0.41, -0.76, -0.06]], 0.055),
  ...chain('foot', [[0.11, -0.82, -0.18], [0.02, -0.92, -0.13]], 0.065), ...chain('foot', [[0.41, -0.79, -0.06], [0.33, -0.9, 0.03]], 0.065),
  ...chain('tail', [[0.24, -0.08, -0.24], [0.3, 0.02, -0.23], [0.39, 0.12, -0.27], [0.42, 0.3, -0.3], [0.34, 0.5, -0.3], [0.17, 0.65, -0.28]], 0.05),
  ...chain('tail', [[0.17, 0.65, -0.28], [0.1, 0.8, -0.25], [0.17, 0.91, -0.17], [0.3, 0.9, -0.08], [0.45, 0.85, 0]], 0.05)];
const HEAD = [-0.39, -0.1, 0.17], FACE = [-0.385, -0.095, 0.3];
let grain = 1;   // vân lông: đặt theo từng điểm trước khi lấy màu mảng
const fur = (c, detail, k = 0.75) => c.map((v) => (v * (1 - k + k * detail) + (grain - 1) * 40) * grain);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// pal(info) trả màu mảng lông; info: phần thân, t dọc đoạn, da mặt, vị trí so với đầu...
function langurColor(pal) {
  return (p, orig, detail, soft) => {
    const j = [0, 1, 2].map((i) => p[i] + 0.011 * noise([p[i], p[(i + 1) % 3], p[(i + 2) % 3]], 36) + 0.007 * noise([p[(i + 2) % 3], p[i], p[(i + 1) % 3]], 110));
    grain = 1 + 0.16 * noise([p[0], p[1] * 0.3, p[2]], 150) + 0.1 * noise(p, 45);   // sợi lông chảy dọc
    const n = nearest(LANGUR, j), l = lum(soft), head = n.part === 'head' || (n.part === 'neck' && n.t > 0.55);
    const dx = j[0] - HEAD[0], dy = j[1] - HEAD[1], dz = j[2] - HEAD[2];
    const skin = head && dist(j, FACE) < 0.105 && l < 95, eye = skin && lum(orig) < 40 && j[1] > -0.1;
    return pal({ ...n, p: j, dx, dy, dz, head, skin, eye, pale: l > 140, orig, detail });
  };
}

function douc(o, c) {
  if (o.eye) return o.orig;
  if (o.skin) return fur(c.face, o.detail, 0.5);
  if (o.head) {
    if (o.dy > 0.028 && o.dy < 0.055 && o.dz > 0.05) return fur([30, 28, 30], o.detail);        // dải trán đen
    if (o.dy > 0.045) return fur([118, 112, 104], o.detail);
    if (o.dy < -0.085) return fur(c.collar, o.detail, 0.6);
    if (o.dz > -0.01 && o.dy < 0.02) return fur([234, 228, 214], o.detail, 0.55);                // râu má trắng
    return fur(c.body, o.detail);
  }
  if (o.part === 'neck') return fur(o.p[1] < -0.21 ? c.collar : c.body, o.detail);
  if (o.part === 'tail') return fur(c.tail, o.detail, 0.5);
  if (o.part === 'torso') {
    if (o.t < 0.16 && o.p[1] > -0.2) return fur(c.rump, o.detail, 0.5);
    return fur(mix(c.body, c.belly, smooth(-0.3, -0.4, o.p[1])), o.detail);
  }
  if (o.part === 'uarm') return fur(c.uarm, o.detail);
  if (o.part === 'farm') return fur(o.t > 0.08 ? c.farm : c.uarm, o.detail, 0.6);
  if (o.part === 'thigh') return fur(c.thigh, o.detail);
  if (o.part === 'shin') return fur(c.shin, o.detail);
  return fur([34, 30, 30], o.detail, 0.6);   // bàn tay, bàn chân đen
}

const PAL = {
  'voc-mong-trang': (o) => {
    const black = [30, 29, 33], white = [228, 224, 214];
    if (o.eye) return o.orig;
    if (o.skin) return fur([42, 38, 40], o.detail, 0.6);
    if (o.head) {
      const tuft = o.dy < 0.035 && o.dy > -0.1 && Math.abs(o.dx) > 0.055 && o.dz > -0.07;   // chòm má trắng kéo tới tai
      const chin = o.dy < -0.05 && o.dz > 0.02;
      return fur(tuft || (chin && o.pale) ? [205, 200, 192] : black, o.detail);
    }
    if (o.part === 'torso' && (o.t < 0.3 || (o.t < 0.42 && o.p[1] > -0.33))) return fur(white, o.detail, 0.45);   // "quần đùi" trắng
    if (o.part === 'thigh' && o.t < 0.82) return fur(white, o.detail, 0.45);
    return fur(black, o.detail);
  },
  'voc-cha-va-chan-nau': (o) => douc(o, {
    body: [112, 113, 118], belly: [150, 146, 140], uarm: [74, 74, 80], farm: [222, 219, 210], thigh: [26, 25, 28], shin: [112, 34, 26], tail: [232, 230, 223],
    face: [208, 146, 84], collar: [128, 44, 22], rump: [234, 232, 225] }),
  'voc-cha-va-chan-xam': (o) => douc(o, {
    body: [122, 122, 126], belly: [160, 157, 150], uarm: [92, 92, 96], farm: [128, 128, 131], thigh: [70, 70, 76], shin: [92, 92, 98], tail: [222, 220, 213],
    face: [214, 132, 58], collar: [178, 86, 28], rump: [226, 224, 217] }),
};

// Đuôi voọc: ra sau một đoạn ngắn, vắt sang bên (tránh cành) rồi rủ xuống, cuối hơi cong. back: hướng ra sau, side: hướng sang bên.
const hang = (back, side, drop) => (b) => [[-0.06, 0, 0], [0.09, 0, 0.02], [0.18, 0.15, -0.03], [0.21, 0.33, -0.2], [0.22, 0.4, -0.55],
  [0.22, 0.42, -0.98], [0.26, 0.43, -1.25], [0.35, 0.44, -1.36]].map(([u, v, y]) => [b[0] + back[0] * u + side[0] * v, b[1] + y * drop, b[2] + back[2] * u + side[2] * v]);
const taper = (u, a, b) => a + (b - a) * u;
// đuôi voọc mông trắng rậm nhưng thon; chà vá mảnh, có túm nhỏ ở cuối
const TAIL = {
  'voc-mong-trang': (u) => (u < 0.1 ? taper(u / 0.1, 0.07, 0.062) : taper((u - 0.1) / 0.9, 0.062, 0.02)),
  douc: (u) => (u < 0.1 ? taper(u / 0.1, 0.055, 0.038) : taper((u - 0.1) / 0.9, 0.038, 0.017) + 0.016 * Math.exp(-(((u - 0.93) / 0.05) ** 2))),
};

async function langur(doc, id) {
  const snap = await snapshot(doc);
  const r = replaceTail(doc, snap, { tip: [0.45, 0.85, -0.01], length: 1.75, radius: TAIL[id] || TAIL.douc,
    root: [0.22, -0.11, -0.22], isTail: (p) => nearest(LANGUR, p).part === 'tail', path: hang([0.89, 0, -0.45], [-0.45, 0, -0.89], 1) });
  await bake(doc, snap, langurColor(PAL[id]));
  return r;
}

// Khỉ đuôi dài: cùng chi Macaca; lông bớt cam, ngả xám nâu; đuôi xoắn được thay bằng đuôi dài buông cong.
async function macaque(doc) {
  const FM = [0.34, 0.2, 0.8], snap = await snapshot(doc);
  const r = replaceTail(doc, snap, { tip: [-0.27, 0.72, -0.72], length: 1.66, root: [-0.3, 0.02, -0.5],
    radius: (u) => (u < 0.12 ? taper(u / 0.12, 0.105, 0.07) : taper((u - 0.12) / 0.88, 0.07, 0.028)),
    path: (b) => [[0, 0, 0], [-0.07, 0.06, -0.14], [-0.14, 0.02, -0.27], [-0.2, -0.16, -0.36], [-0.26, -0.56, -0.42], [-0.31, -0.99, -0.46],
      [-0.35, -1.21, -0.58], [-0.37, -1.25, -0.78]].map((q) => q.map((v, i) => v + b[i])) });
  await bake(doc, snap, (p, orig) => {
    const l = lum(orig), k = 1 + 0.08 * noise([p[0], p[1] * 0.3, p[2]], 90);
    let c = mix(orig, [l * 1.02, l * 0.95, l * 0.86], 0.62);
    if (dist(p, FM) < 0.19) c = mix(orig, [l * 1.12, l * 0.93, l * 0.82], 0.25);
    else if (p[2] < -0.55 && p[1] > 0.4) {   // đuôi: nâu xám sẫm hơn thân, có vân sợi
      c = [98, 84, 68].map((v) => v * (1 + 0.2 * noise([p[0] * 3, p[1] * 3, p[2] * 3], 60)));
    }
    return c.map((v) => v * k);
  });
  return r;
}
module.exports = { langur, macaque };
