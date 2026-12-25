// Đóng gói khung đã mã hoá thành MP4 (H.264) hoặc WebM (VP9). Chỉ một rãnh hình, nhịp khung đều.
const cat = (...a) => { const n = a.reduce((s, x) => s + x.length, 0), out = new Uint8Array(n); let o = 0; for (const x of a) { out.set(x, o); o += x.length; } return out; };
const u32 = (...v) => { const b = new Uint8Array(v.length * 4), d = new DataView(b.buffer); v.forEach((x, i) => d.setUint32(i * 4, x >>> 0)); return b; };
const u16 = (...v) => cat(...v.map((x) => u32(x).subarray(2)));
const str = (s) => new TextEncoder().encode(s);
const box = (type, ...parts) => { const body = cat(...parts); return cat(u32(body.length + 8), str(type), body); };
const full = (type, flags, ...parts) => box(type, u32(flags), ...parts);
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

export function mp4(chunks, avcC, w, h, fps) {
  const n = chunks.length, ftyp = box('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41'));
  const data = cat(...chunks.map((c) => c.data)), mdat = box('mdat', data);
  const moov = (offset) => {
    const avc1 = box('avc1', new Uint8Array(6), u16(1), new Uint8Array(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 0xffff), box('avcC', avcC));
    const keys = chunks.map((c, i) => (c.key ? i + 1 : 0)).filter(Boolean);
    const stbl = box('stbl', full('stsd', 0, u32(1), avc1), full('stts', 0, u32(1, n, 1)), full('stss', 0, u32(keys.length, ...keys)),
      full('stsc', 0, u32(1, 1, n, 1)), full('stsz', 0, u32(0, n, ...chunks.map((c) => c.data.length))), full('stco', 0, u32(1, offset)));
    const minf = box('minf', full('vmhd', 1, new Uint8Array(8)), box('dinf', full('dref', 0, u32(1), full('url ', 1))), stbl);
    const mdia = box('mdia', full('mdhd', 0, u32(0, 0, fps, n), u16(0x55c4, 0)), full('hdlr', 0, u32(0), str('vide'), new Uint8Array(12), str('video\0')), minf);
    const tkhd = full('tkhd', 3, u32(0, 0, 1, 0, n, 0, 0), u16(0, 0, 0, 0), MATRIX, u32(w * 65536, h * 65536));
    return box('moov', full('mvhd', 0, u32(0, 0, fps, n, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, new Uint8Array(24), u32(2)), box('trak', tkhd, mdia));
  };
  // moov đặt trước dữ liệu để phát được ngay khi đang tải
  const size = moov(0).length;
  return cat(ftyp, moov(ftyp.length + size + 8), mdat);
}

const vint = (n) => { let len = 1; while (n >= 2 ** (7 * len) - 1) len++; const b = new Uint8Array(len); let v = n; for (let i = len - 1; i >= 0; i--) { b[i] = v % 256; v = Math.floor(v / 256); } b[0] |= 0x80 >> (len - 1); return b; };
const id = (hex) => Uint8Array.from(hex.match(/../g).map((x) => parseInt(x, 16)));
const el = (hex, ...parts) => { const body = cat(...parts); return cat(id(hex), vint(body.length), body); };
const num = (hex, v) => { const b = []; do { b.unshift(v % 256); v = Math.floor(v / 256); } while (v); return el(hex, Uint8Array.from(b)); };
const f64 = (hex, v) => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, v); return el(hex, b); };

export function webm(chunks, w, h, fps) {
  const ms = (i) => Math.round((i * 1000) / fps);
  const head = el('1a45dfa3', num('4286', 1), num('42f7', 1), num('42f2', 4), num('42f3', 8), el('4282', str('webm')), num('4287', 2), num('4285', 2));
  const info = el('1549a966', num('2ad7b1', 1e6), f64('4489', ms(chunks.length)), el('4d80', str('kit')), el('5741', str('kit')));
  const tracks = el('1654ae6b', el('ae', num('d7', 1), num('73c5', 1), num('83', 1), el('86', str('V_VP9')), el('e0', num('b0', w), num('ba', h))));
  const clusters = [];
  let cur = null;
  chunks.forEach((c, i) => {
    if (c.key) { cur = { at: ms(i), blocks: [] }; clusters.push(cur); }
    const rel = ms(i) - cur.at;
    cur.blocks.push(el('a3', Uint8Array.from([0x81, rel >> 8, rel & 255, c.key ? 0x80 : 0]), c.data));
  });
  return cat(head, el('18538067', info, tracks, ...clusters.map((c) => el('1f43b675', num('e7', c.at), ...c.blocks))));
}
