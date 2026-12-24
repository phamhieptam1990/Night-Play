// Dựng tài nguyên cảnh núi/mây của Bầu Trời vào landing/bau-troi/img/env/:
//  dem-*.png địa hình thật (Terrain Tiles, AWS Open Data: SRTM/GMTED): dem-h = vùng Everest, dem-v = Hoàng Liên Sơn (Fansipan), 16 bit trong R,G, lặp không lộ mép
//  sea.png   độ cao mặt biển mây, lặp được        puffs.png 4 đám mây khối nướng từ mật độ 3D: R = nắng từ phải, G = từ trên, B = từ trái, A = độ đục
// Chạy: node scripts/bautroi/build-terrain.js   (cần mạng cho dem-*.png; ảnh đá/tuyết *.jpg là ảnh Poly Haven CC0 thu nhỏ 512 px, xem docs/BAUTROI-ENV-NGUON.md)
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const OUT = path.join(__dirname, '../../landing/bau-troi/img/env');

const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4), t = Buffer.concat([Buffer.from(type), data]), c = Buffer.alloc(4); len.writeUInt32BE(data.length); c.writeUInt32BE(crc(t));
  return Buffer.concat([len, t, c]); };
function writePNG(file, w, h, ch, px) {
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, ch === 4 ? 6 : ch === 3 ? 2 : 0, 0, 0, 0], 8);
  const raw = Buffer.alloc((w * ch + 1) * h), n = w * ch;
  for (let y = 0; y < h; y++) { raw[y * (n + 1)] = 2; for (let x = 0; x < n; x++) raw[y * (n + 1) + 1 + x] = (px[y * n + x] - (y ? px[(y - 1) * n + x] : 0)) & 255; }
  fs.writeFileSync(path.join(OUT, file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND',
    Buffer.alloc(0))]));
  console.log(file, w, h, fs.statSync(path.join(OUT, file)).size);
}
function readPNG(buf) {
  let o = 8, w = 0, h = 0, ch = 3; const idat = [];
  while (o < buf.length) { const len = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8), d = buf.slice(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ch = d[9] === 6 ? 4 : 3; } else if (type === 'IDAT') idat.push(d); o += 12 + len; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), n = w * ch, px = Buffer.alloc(n * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (n + 1)];
    for (let x = 0; x < n; x++) {
      const a = x >= ch ? px[y * n + x - ch] : 0, b = y ? px[(y - 1) * n + x] : 0, c = y && x >= ch ? px[(y - 1) * n + x - ch] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      px[y * n + x] = (raw[y * (n + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]) & 255;
    }
  }
  return { w, h, ch, px };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- địa hình ----------
const S = 640;
async function region(x0, y0) {
  const N = 768, H = new Float32Array(N * N);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/${x0 + i}/${y0 + j}.png`); if (!r.ok) throw new Error('DEM ' + r.status);
    const t = readPNG(Buffer.from(await r.arrayBuffer()));
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const o = (y * 256 + x) * t.ch; H[(j * 256 + y) * N + i * 256 + x] = t.px[o] * 256 + t.px[o + 1] + t.px[o + 2] / 256 - 32768; }
  }
  const at = (u, v) => { const x = (u - Math.floor(u)) * (N - 1), y = (v - Math.floor(v)) * (N - 1), i = x | 0, j = y | 0, fx = x - i, fy = y - j, i1 = Math.min(N - 1, i + 1), j1 = Math.min(N - 1, j + 1);
    return (H[j * N + i] * (1 - fx) + H[j * N + i1] * fx) * (1 - fy) + (H[j1 * N + i] * (1 - fx) + H[j1 * N + i1] * fx) * fy; };
  // trộn với bản lệch nửa ô ở gần mép để ghép ô không lộ đường nối
  const out = new Float32Array(S * S); let lo = 1e9, hi = -1e9;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, e = Math.min(u, 1 - u, v, 1 - v), k = smooth(0.02, 0.16, e), h = at(u, v) * k + at(u + 0.5, v + 0.5) * (1 - k);
    out[y * S + x] = h; if (h < lo) lo = h; if (h > hi) hi = h;
  }
  console.log('DEM', x0, y0, Math.round(lo), '…', Math.round(hi), 'm');
  return out.map((h) => (h - lo) / (hi - lo));
}
async function dem() {
  for (const [file, x0, y0] of [['dem-h.png', 1517, 857], ['dem-v.png', 1613, 893]]) {
    const h = await region(x0, y0), px = Buffer.alloc(S * S * 3);
    for (let i = 0; i < S * S; i++) { const p = Math.round(h[i] * 65535); px.set([p >> 8, p & 255, 0], i * 3); }
    writePNG(file, S, S, 3, px);
  }
}

// ---------- nhiễu lặp được ----------
const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1440662683) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y, z, p) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), m = (n) => ((n % p) + p) % p;
  const a = m(i), b = m(i + 1), c = m(j), d = m(j + 1), e = m(k), g = m(k + 1), L = (s, t, r) => s + (t - s) * r;
  return L(L(L(hash(a, c, e), hash(b, c, e), u), L(hash(a, d, e), hash(b, d, e), u), v), L(L(hash(a, c, g), hash(b, c, g), u), L(hash(a, d, g), hash(b, d, g), u), v), w);
}
function worley(x, y, p) {
  const i = Math.floor(x), j = Math.floor(y); let best = 9;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = (((i + di) % p) + p) % p, b = (((j + dj) % p) + p) % p;
    const dx = i + di + hash(a, b, 7) - x, dy = j + dj + hash(a, b, 13) - y; best = Math.min(best, dx * dx + dy * dy); }
  return Math.sqrt(best);
}
function sea() {
  const N = 512, H = new Float32Array(N * N); let lo = 9, hi = -9;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, wx = vnoise(u * 8, v * 8, 1, 8) - 0.5, wy = vnoise(u * 8, v * 8, 2, 8) - 0.5;
    let f = 0, a = 0.5; for (let o = 0, p = 4; o < 5; o++, p *= 2) { f += vnoise(u * p + wx, v * p + wy, o + 3, p) * a; a *= 0.52; }
    let dome = 0; a = 0.55; for (let o = 0, p = 6; o < 3; o++, p *= 2) { const w = Math.min(1, worley(u * p + wx * 1.5, v * p + wy * 1.5, p)); dome += (1 - w * w) * a; a *= 0.5; }
    const h = f * 0.65 + dome * f * 0.8; H[y * N + x] = h; lo = Math.min(lo, h); hi = Math.max(hi, h);
  }
  writePNG('sea.png', N, N, 1, Buffer.from(Uint8Array.from(H, (h) => Math.round(((h - lo) / (hi - lo)) * 255))));
}

// ---------- mây khối ----------
function puffs() {
  const G = 112, T = 256, atlas = Buffer.alloc(T * 2 * T * 2 * 4);
  let seed = 19; const rnd = (a, b) => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return a + ((seed >>> 0) / 4294967296) * (b - a); };
  for (let q = 0; q < 4; q++) {
    const blobs = Array.from({ length: 22 }, (_, i) => { const x = i < 4 ? (i - 1.5) * 0.3 : rnd(-0.6, 0.6), r = i < 4 ? rnd(0.3, 0.4) : rnd(0.14, 0.3);
      return [x, i < 4 ? rnd(-0.2, -0.05) : rnd(-0.1, 0.52) * (1 - Math.abs(x) * 1.2), rnd(-0.22, 0.22), r]; });
    const D = new Float32Array(G * G * G), crd = (i) => (i / (G - 1)) * 2 - 1;
    for (let k = 0; k < G; k++) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const x = crd(i), y = crd(j), z = crd(k); let s = 0;
      for (const [bx, by, bz, br] of blobs) { const d = 1 - Math.hypot(x - bx, y - by, z - bz) / br; if (d > s - 0.15) s = Math.max(s, d) + 0.15 * Math.max(0, 1 - Math.abs(s - d) / 0.15) ** 2; }
      s = Math.min(1, s * 1.5);
      if (s <= 0) continue;
      let n = 0, a = 0.5; for (let o = 0, f = 3.2; o < 5; o++, f *= 2.07) { n += vnoise(x * f + q * 9.3, y * f, z * f, 256) * a; a *= 0.55; }
      const base = smooth(-0.55, -0.2, y), edge = 1 - smooth(0.8, 0.98, Math.max(Math.abs(x), Math.abs(y), Math.abs(z)));
      D[(k * G + j) * G + i] = Math.max(0, Math.min(1, (s - (1 - n) * 1.3 + 0.28) * 1.9)) * base * edge;
    }
    const at = (x, y, z) => {
      const fx = (x + 1) * 0.5 * (G - 1), fy = (y + 1) * 0.5 * (G - 1), fz = (z + 1) * 0.5 * (G - 1); if (fx < 0 || fy < 0 || fz < 0 || fx >= G - 1 || fy >= G - 1 || fz >= G - 1) return 0;
      const i = fx | 0, j = fy | 0, k = fz | 0, u = fx - i, v = fy - j, w = fz - k, o = (k * G + j) * G + i, L = (a, b, t) => a + (b - a) * t;
      return L(L(L(D[o], D[o + 1], u), L(D[o + G], D[o + G + 1], u), v), L(L(D[o + G * G], D[o + G * G + 1], u), L(D[o + G * G + G], D[o + G * G + G + 1], u), v), w);
    };
    const LIGHTS = [[0.82, 0.45, 0.35], [0.05, 0.97, 0.22], [-0.82, 0.45, 0.35]];
    for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) {
      const x = ((px + 0.5) / T) * 2 - 1, y = 1 - ((py + 0.5) / T) * 2; let tr = 1; const lit = [0, 0, 0], dz = 2 / 72;
      for (let z = 1 - dz / 2; z > -1 && tr > 0.01; z -= dz) {
        const d = at(x, y, z); if (d <= 0.001) continue;
        const a = 1 - Math.exp(-d * dz * 9);
        LIGHTS.forEach((l, n) => { let od = 0; for (let s = 1; s <= 9; s++) { const t = s * 0.07; od += at(x + l[0] * t, y + l[1] * t, z + l[2] * t); }
          const e = od * 0.07 * 5.5; lit[n] += tr * a * Math.max(Math.exp(-e), 0.55 * Math.exp(-e * 0.22)); });
        tr *= 1 - a;
      }
      const al = 1 - tr, o = ((Math.floor(q / 2) * T + py) * T * 2 + (q % 2) * T + px) * 4;
      atlas.set([...lit.map((v) => Math.round(Math.min(1, al > 0.004 ? v / al : 0.8) * 255)), Math.round(al * 255)], o);
    }
  }
  writePNG('puffs.png', T * 2, T * 2, 4, atlas);
}

(async () => { const only = process.argv[2]; if (!only || only === 'puffs') puffs(); if (!only || only === 'sea') sea(); if (!only || only === 'dem') await dem(); })();
