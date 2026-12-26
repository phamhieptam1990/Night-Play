// Giun đất tự dựng: ống đốt chạy theo đường chữ S, đầu nhọn, đuôi thon, đai sinh dục, da ẩm bóng nhẹ. Dài theo trục z (đầu ở -z).
const { req, noise, mix, smooth } = require('./lib.js');
const sharp = req('sharp');
const worm = ({ radius, dorsal, ventral, band, bend = 1 }) => async (doc) => {
  const N = 96, RINGS = N * 4, K = 14, W = 1024, H = 96, px = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = x / W, a = (y / H) * Math.PI * 2, f = (t * N) % 1;
    let c = mix(ventral, dorsal, smooth(-0.55, 0.45, Math.sin(a)));
    c = mix(c, band, smooth(0.27, 0.285, t) * smooth(0.37, 0.355, t));                           // đai sinh dục
    const groove = f < 0.16 || f > 0.9 ? 0.74 : 1, vein = 1 - 0.28 * smooth(0.985, 1, Math.sin(a)) * smooth(0.36, 0.5, t);
    const g = groove * vein * (1 + 0.09 * noise([Math.cos(a) * 9, Math.sin(a) * 9, t * 160], 1));
    px.set(c.map((v) => Math.max(0, Math.min(255, Math.round(v * g)))), (y * W + x) * 3);
  }
  const at = (t) => [0.13 * bend * Math.sin(t * Math.PI * 2.1 + 0.4), 0, t - 0.5];
  const P = [], No = [], U = [], I = [];
  for (let i = 0; i <= RINGS; i++) {
    const t = i / RINGS, c = at(t), a0 = at(Math.max(0, t - 0.002)), a1 = at(Math.min(1, t + 0.002));
    const d = [a1[0] - a0[0], a1[2] - a0[2]], l = Math.hypot(...d), side = [d[1] / l, 0, -d[0] / l];
    let r = radius * (1 - 0.055 * Math.pow(Math.abs(Math.cos(t * N * Math.PI)), 6));
    if (t < 0.11) r *= 0.2 + 0.8 * Math.pow(Math.sin((t / 0.11) * Math.PI / 2), 0.8);
    if (t > 0.8) r *= 0.22 + 0.78 * Math.cos(((t - 0.8) / 0.2) * Math.PI / 2);
    r *= 1 + 0.12 * smooth(0.27, 0.29, t) * smooth(0.37, 0.35, t);
    for (let k = 0; k <= K; k++) {
      const a = (k / K) * Math.PI * 2, n = [side[0] * Math.cos(a), Math.sin(a), side[2] * Math.cos(a)];
      P.push(c[0] + n[0] * r, radius + n[1] * r * 0.92, c[2] + n[2] * r); No.push(...n); U.push(t, k / K);
    }
  }
  for (const [end, ring, dir] of [[0, 0, -1], [1, RINGS, 1]]) {   // bịt hai đầu
    const c = at(end), top = P.length / 3; P.push(c[0], radius, c[2] + dir * radius * 0.25); No.push(0, 0, dir); U.push(end, 0.25);
    for (let k = 0; k < K; k++) { const a = ring * (K + 1) + k; I.push(...(dir < 0 ? [top, a, a + 1] : [top, a + 1, a])); }
  }
  for (let i = 0; i < RINGS; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  // lật chiều tam giác nếu mặt đang quay vào trong
  const v = (j) => P.slice(j * 3, j * 3 + 3), [p, q, s] = [v(I[I.length - 6]), v(I[I.length - 5]), v(I[I.length - 4])];
  const e = q.map((x, i) => x - p[i]), f = s.map((x, i) => x - p[i]), cr = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  if (cr.reduce((o, x, i) => o + x * No[I[I.length - 6] * 3 + i], 0) < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  const buf = doc.createBuffer(), acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const tex = doc.createTexture('skin').setImage(new Uint8Array(await sharp(px, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer())).setMimeType('image/png');
  const mat = doc.createMaterial('skin').setBaseColorTexture(tex).setRoughnessFactor(0.38).setMetallicFactor(0);
  const prim = doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint16Array(I)))
    .setAttribute('POSITION', acc('VEC3', new Float32Array(P))).setAttribute('NORMAL', acc('VEC3', new Float32Array(No))).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(U)));
  doc.createScene('s').addChild(doc.createNode('worm').setMesh(doc.createMesh('worm').addPrimitive(prim)));
};
module.exports = { worm };
